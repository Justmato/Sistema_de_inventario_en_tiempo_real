import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert } from './entities/alert.entity';
import { AlertType } from '../common/enums';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { Product } from '../products/entities/product.entity';
import { RealtimeGateway, RealtimeEvent } from '../realtime/realtime.gateway';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(Alert)
    private alertRepo: Repository<Alert>,
    @InjectRepository(StockLevel)
    private stockRepo: Repository<StockLevel>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    private realtime: RealtimeGateway,
  ) {}

  async checkStock(productId: string, warehouseId: string, minStock: number) {
    const stock = await this.stockRepo.findOne({ where: { productId, warehouseId } });
    const qty = Number(stock?.quantity || 0);

    await this.alertRepo.update(
      { productId, warehouseId, active: true },
      { active: false },
    );

    if (qty <= 0) {
      return this.createAlert({
        type: AlertType.OUT_OF_STOCK,
        productId,
        warehouseId,
        message: 'Producto sin stock',
        quantity: qty,
        minStock,
      });
    }

    if (qty <= minStock) {
      return this.createAlert({
        type: AlertType.LOW_STOCK,
        productId,
        warehouseId,
        message: `Stock bajo: ${qty} unidades (mínimo: ${minStock})`,
        quantity: qty,
        minStock,
      });
    }
  }

  private async createAlert(data: Partial<Alert>) {
    const product = await this.productRepo.findOne({ where: { id: data.productId } });
    const alert = this.alertRepo.create({
      ...data,
      message: data.message || `Alerta de stock para ${product?.name}`,
    });
    const saved = await this.alertRepo.save(alert);
    const full = await this.alertRepo.findOne({
      where: { id: saved.id },
      relations: ['product', 'warehouse'],
    });
    this.realtime.emit(RealtimeEvent.ALERT_CREATED, full);
    return saved;
  }

  async findAll(activeOnly = true) {
    const qb = this.alertRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.product', 'product')
      .leftJoinAndSelect('a.warehouse', 'warehouse')
      .orderBy('a.createdAt', 'DESC');

    if (activeOnly) qb.where('a.active = true');
    return qb.getMany();
  }

  async markAsRead(id: string) {
    await this.alertRepo.update(id, { read: true });
    this.realtime.emit(RealtimeEvent.ALERT_RESOLVED, { id });
    return { success: true };
  }

  async dismiss(id: string) {
    await this.alertRepo.update(id, { active: false, read: true });
    this.realtime.emit(RealtimeEvent.ALERT_RESOLVED, { id });
    return { success: true };
  }

  async getUnreadCount() {
    return this.alertRepo.count({ where: { read: false, active: true } });
  }
}
