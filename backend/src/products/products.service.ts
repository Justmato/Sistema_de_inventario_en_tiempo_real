import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto, UpdateProductDto, ProductFilterDto } from './dto/product.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../common/enums';
import { RealtimeGateway, RealtimeEvent } from '../realtime/realtime.gateway';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private repo: Repository<Product>,
    private auditService: AuditService,
    private realtime: RealtimeGateway,
    private redis: RedisService,
  ) {}

  async findAll(filters: ProductFilterDto) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.stockLevels', 'sl')
      .leftJoinAndSelect('sl.warehouse', 'w')
      .where('p.active = true');

    if (filters.search) {
      qb.andWhere(
        '(p.name ILIKE :s OR p.sku ILIKE :s OR p.barcode ILIKE :s)',
        { s: `%${filters.search}%` },
      );
    }
    if (filters.category) qb.andWhere('p.category = :cat', { cat: filters.category });
    if (filters.warehouseId) {
      qb.andWhere('sl.warehouseId = :wid', { wid: filters.warehouseId });
    }
    if (filters.lowStock) {
      qb.andWhere('sl.quantity <= p.minStock');
    }

    const [data, total] = await qb
      .orderBy('p.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: data.map((p) => ({
        ...p,
        totalStock: p.stockLevels?.reduce((s, l) => s + Number(l.quantity), 0) || 0,
      })),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const product = await this.repo.findOne({
      where: { id },
      relations: ['stockLevels', 'stockLevels.warehouse', 'lots'],
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async findByBarcode(barcode: string) {
    const product = await this.repo.findOne({
      where: { barcode, active: true },
      relations: ['stockLevels', 'stockLevels.warehouse'],
    });
    if (!product) throw new NotFoundException(`Producto con código ${barcode} no encontrado`);
    return product;
  }

  async findBySku(sku: string) {
    return this.repo.findOne({ where: { sku, active: true } });
  }

  async create(dto: CreateProductDto, userId?: string) {
    const existing = await this.repo.findOne({
      where: [{ sku: dto.sku }, ...(dto.barcode ? [{ barcode: dto.barcode }] : [])],
    });
    if (existing) throw new ConflictException('SKU o código de barras ya existe');

    const product = this.repo.create(dto);
    const saved = await this.repo.save(product);
    await this.auditService.log({
      action: AuditAction.CREATE,
      entity: 'Product',
      entityId: saved.id,
      userId,
      newValues: { sku: saved.sku, name: saved.name },
    });
    await this.redis.invalidatePattern('dashboard:*');
    this.realtime.emit(RealtimeEvent.PRODUCT_UPDATED, saved);
    return saved;
  }

  async update(id: string, dto: UpdateProductDto, userId?: string) {
    const product = await this.findById(id);
    const oldValues = { name: product.name, minStock: product.minStock };
    Object.assign(product, dto);
    const saved = await this.repo.save(product);
    await this.auditService.log({
      action: AuditAction.UPDATE,
      entity: 'Product',
      entityId: id,
      userId,
      oldValues,
      newValues: dto as Record<string, unknown>,
    });
    await this.redis.invalidatePattern('dashboard:*');
    this.realtime.emit(RealtimeEvent.PRODUCT_UPDATED, saved);
    return saved;
  }

  async getCategories() {
    const result = await this.repo
      .createQueryBuilder('p')
      .select('DISTINCT p.category', 'category')
      .where('p.category IS NOT NULL')
      .getRawMany();
    return result.map((r) => r.category).filter(Boolean);
  }
}
