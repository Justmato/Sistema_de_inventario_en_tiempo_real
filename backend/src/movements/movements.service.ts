import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StockMovement } from './entities/stock-movement.entity';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { Product } from '../products/entities/product.entity';
import { Lot } from '../lots/entities/lot.entity';
import { CreateMovementDto, MovementFilterDto } from './dto/create-movement.dto';
import { MovementType } from '../common/enums';
import { KardexService } from '../kardex/kardex.service';
import { AlertsService } from '../alerts/alerts.service';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../common/enums';
import { RealtimeGateway, RealtimeEvent } from '../realtime/realtime.gateway';
import { RedisService } from '../redis/redis.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class MovementsService {
  constructor(
    @InjectRepository(StockMovement)
    private movementRepo: Repository<StockMovement>,
    @InjectRepository(StockLevel)
    private stockRepo: Repository<StockLevel>,
    @InjectRepository(Lot)
    private lotRepo: Repository<Lot>,
    private dataSource: DataSource,
    private kardexService: KardexService,
    private alertsService: AlertsService,
    private auditService: AuditService,
    private realtime: RealtimeGateway,
    private redis: RedisService,
    private productsService: ProductsService,
  ) {}

  async findAll(filters: MovementFilterDto) {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const qb = this.movementRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.product', 'product')
      .leftJoinAndSelect('m.warehouse', 'warehouse')
      .leftJoinAndSelect('m.targetWarehouse', 'targetWarehouse')
      .leftJoinAndSelect('m.user', 'user')
      .leftJoinAndSelect('m.lot', 'lot')
      .orderBy('m.createdAt', 'DESC');

    if (filters.productId) qb.andWhere('m.productId = :pid', { pid: filters.productId });
    if (filters.warehouseId) qb.andWhere('m.warehouseId = :wid', { wid: filters.warehouseId });
    if (filters.type) qb.andWhere('m.type = :type', { type: filters.type });
    if (filters.from) qb.andWhere('m.createdAt >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('m.createdAt <= :to', { to: filters.to });
    if (filters.search) {
      qb.andWhere(
        '(product.name ILIKE :s OR product.sku ILIKE :s OR m.reference ILIKE :s)',
        { s: `%${filters.search}%` },
      );
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }

  private async getOrCreateStock(productId: string, warehouseId: string): Promise<StockLevel> {
    let stock = await this.stockRepo.findOne({ where: { productId, warehouseId } });
    if (!stock) {
      stock = this.stockRepo.create({ productId, warehouseId, quantity: 0 });
      stock = await this.stockRepo.save(stock);
    }
    return stock;
  }

  async create(dto: CreateMovementDto, userId: string) {
    let productId = dto.productId;

    if (dto.barcode && !productId) {
      const product = await this.productsService.findByBarcode(dto.barcode);
      productId = product.id;
    }

    if (!productId) throw new BadRequestException('productId o barcode requerido');

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const product = await queryRunner.manager.findOne(Product, {
        where: { id: productId, active: true },
      });
      if (!product) throw new NotFoundException('Producto no encontrado');

      const stock = await this.getOrCreateStock(productId, dto.warehouseId);
      const previousStock = Number(stock.quantity);
      let newStock = previousStock;
      const qty = Number(dto.quantity);
      const unitCost = dto.unitCost ?? Number(product.cost);

      switch (dto.type) {
        case MovementType.IN:
          newStock = previousStock + qty;
          if (dto.lotId) {
            const lot = await queryRunner.manager.findOne(Lot, { where: { id: dto.lotId } });
            if (lot) {
              lot.quantity = Number(lot.quantity) + qty;
              await queryRunner.manager.save(lot);
            }
          }
          break;

        case MovementType.OUT:
          if (previousStock < qty) {
            throw new BadRequestException(
              `Stock insuficiente. Disponible: ${previousStock}, solicitado: ${qty}`,
            );
          }
          newStock = previousStock - qty;
          if (dto.lotId) {
            const lot = await queryRunner.manager.findOne(Lot, { where: { id: dto.lotId } });
            if (lot) {
              if (Number(lot.quantity) < qty) {
                throw new BadRequestException('Cantidad insuficiente en el lote');
              }
              lot.quantity = Number(lot.quantity) - qty;
              await queryRunner.manager.save(lot);
            }
          }
          break;

        case MovementType.ADJUSTMENT:
          newStock = qty;
          break;

        case MovementType.TRANSFER:
          if (!dto.targetWarehouseId) {
            throw new BadRequestException('targetWarehouseId requerido para transferencias');
          }
          if (previousStock < qty) {
            throw new BadRequestException('Stock insuficiente para transferencia');
          }
          newStock = previousStock - qty;
          const targetStock = await this.getOrCreateStock(productId, dto.targetWarehouseId);
          targetStock.quantity = Number(targetStock.quantity) + qty;
          await queryRunner.manager.save(targetStock);

          const transferOut = queryRunner.manager.create(StockMovement, {
            type: MovementType.OUT,
            productId,
            warehouseId: dto.warehouseId,
            targetWarehouseId: dto.targetWarehouseId,
            quantity: qty,
            previousStock,
            newStock,
            unitCost,
            reference: dto.reference,
            notes: dto.notes || `Transferencia a almacén destino`,
            userId,
            lotId: dto.lotId,
          });
          const savedOut = await queryRunner.manager.save(transferOut);
          await this.kardexService.createEntry(
            {
              productId,
              warehouseId: dto.warehouseId,
              movementId: savedOut.id,
              type: MovementType.OUT,
              entrada: 0,
              salida: qty,
              saldo: newStock,
              unitCost,
              reference: dto.reference,
            },
            queryRunner.manager,
          );

          const targetPrev = Number(targetStock.quantity) - qty;
          const transferIn = queryRunner.manager.create(StockMovement, {
            type: MovementType.IN,
            productId,
            warehouseId: dto.targetWarehouseId,
            targetWarehouseId: dto.warehouseId,
            quantity: qty,
            previousStock: targetPrev,
            newStock: Number(targetStock.quantity),
            unitCost,
            reference: dto.reference,
            notes: dto.notes || `Transferencia desde almacén origen`,
            userId,
            lotId: dto.lotId,
          });
          const savedIn = await queryRunner.manager.save(transferIn);
          await this.kardexService.createEntry(
            {
              productId,
              warehouseId: dto.targetWarehouseId,
              movementId: savedIn.id,
              type: MovementType.IN,
              entrada: qty,
              salida: 0,
              saldo: Number(targetStock.quantity),
              unitCost,
              reference: dto.reference,
            },
            queryRunner.manager,
          );

          stock.quantity = newStock;
          await queryRunner.manager.save(stock);
          await queryRunner.commitTransaction();

          await this.postMovementHooks(product, dto.warehouseId, dto.targetWarehouseId, savedOut);
          await this.postMovementHooks(product, dto.targetWarehouseId, undefined, savedIn);

          return { out: savedOut, in: savedIn };
        default:
          throw new BadRequestException('Tipo de movimiento inválido');
      }

      stock.quantity = newStock;
      await queryRunner.manager.save(stock);

      const movement = queryRunner.manager.create(StockMovement, {
        type: dto.type,
        productId,
        warehouseId: dto.warehouseId,
        targetWarehouseId: dto.targetWarehouseId,
        quantity: qty,
        previousStock,
        newStock,
        unitCost,
        reference: dto.reference,
        notes: dto.notes,
        userId,
        lotId: dto.lotId,
      });
      const saved = await queryRunner.manager.save(movement);

      const entrada = dto.type === MovementType.IN ? qty : dto.type === MovementType.ADJUSTMENT && newStock > previousStock ? newStock - previousStock : 0;
      const salida = dto.type === MovementType.OUT ? qty : dto.type === MovementType.ADJUSTMENT && newStock < previousStock ? previousStock - newStock : 0;

      await this.kardexService.createEntry(
        {
          productId,
          warehouseId: dto.warehouseId,
          movementId: saved.id,
          type: dto.type,
          entrada: dto.type === MovementType.IN ? qty : entrada,
          salida: dto.type === MovementType.OUT ? qty : salida,
          saldo: newStock,
          unitCost,
          reference: dto.reference,
        },
        queryRunner.manager,
      );

      await queryRunner.commitTransaction();
      await this.postMovementHooks(product, dto.warehouseId, dto.targetWarehouseId, saved);
      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async postMovementHooks(
    product: Product,
    warehouseId: string,
    targetWarehouseId: string | undefined,
    movement: StockMovement,
  ) {
    await this.alertsService.checkStock(product.id, warehouseId, product.minStock);
    if (targetWarehouseId) {
      await this.alertsService.checkStock(product.id, targetWarehouseId, product.minStock);
    }
    await this.auditService.log({
      action: AuditAction.MOVEMENT,
      entity: 'StockMovement',
      entityId: movement.id,
      userId: movement.userId,
      newValues: {
        type: movement.type,
        productId: movement.productId,
        quantity: movement.quantity,
      },
    });
    await this.redis.invalidatePattern('dashboard:*');
    this.realtime.emit(RealtimeEvent.MOVEMENT_CREATED, movement);
    this.realtime.emit(RealtimeEvent.STOCK_UPDATED, {
      productId: product.id,
      warehouseId,
      quantity: movement.newStock,
    });
    this.realtime.emit(RealtimeEvent.DASHBOARD_REFRESH, { timestamp: new Date() });
  }
}
