import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { StockMovement } from '../movements/entities/stock-movement.entity';
import { Warehouse } from '../warehouses/entities/warehouse.entity';
import { Alert } from '../alerts/entities/alert.entity';
import { MovementType } from '../common/enums';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(StockLevel) private stockRepo: Repository<StockLevel>,
    @InjectRepository(StockMovement) private movementRepo: Repository<StockMovement>,
    @InjectRepository(Warehouse) private warehouseRepo: Repository<Warehouse>,
    @InjectRepository(Alert) private alertRepo: Repository<Alert>,
    private redis: RedisService,
  ) {}

  async getStats() {
    const cached = await this.redis.get<Record<string, unknown>>('dashboard:stats');
    if (cached) return cached;

    const [
      totalProducts,
      totalWarehouses,
      stockValue,
      lowStockCount,
      activeAlerts,
      todayMovements,
    ] = await Promise.all([
      this.productRepo.count({ where: { active: true } }),
      this.warehouseRepo.count({ where: { active: true } }),
      this.stockRepo
        .createQueryBuilder('s')
        .leftJoin('s.product', 'p')
        .select('COALESCE(SUM(s.quantity * p.cost), 0)', 'value')
        .getRawOne(),
      this.stockRepo
        .createQueryBuilder('s')
        .leftJoin('s.product', 'p')
        .where('s.quantity <= p.minStock')
        .andWhere('p.active = true')
        .getCount(),
      this.alertRepo.count({ where: { active: true, read: false } }),
      this.movementRepo
        .createQueryBuilder('m')
        .where('m.createdAt >= CURRENT_DATE')
        .getCount(),
    ]);

    const stats = {
      totalProducts,
      totalWarehouses,
      inventoryValue: Number(stockValue?.value || 0),
      lowStockCount,
      activeAlerts,
      todayMovements,
      updatedAt: new Date(),
    };

    await this.redis.set('dashboard:stats', stats, 60);
    return stats;
  }

  async getMovementChart(days = 7) {
    const cacheKey = `dashboard:chart:${days}`;
    const cached = await this.redis.get<unknown>(cacheKey);
    if (cached) return cached;

    const result = await this.movementRepo
      .createQueryBuilder('m')
      .select("DATE(m.created_at)", 'date')
      .addSelect('m.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(m.quantity)', 'quantity')
      .where(`m.created_at >= CURRENT_DATE - INTERVAL '${days} days'`)
      .groupBy("DATE(m.created_at)")
      .addGroupBy('m.type')
      .orderBy('date', 'ASC')
      .getRawMany();

    await this.redis.set(cacheKey, result, 120);
    return result;
  }

  async getTopProducts(limit = 10) {
    return this.movementRepo
      .createQueryBuilder('m')
      .leftJoin('m.product', 'p')
      .select('p.id', 'productId')
      .addSelect('p.name', 'name')
      .addSelect('p.sku', 'sku')
      .addSelect('SUM(m.quantity)', 'totalMoved')
      .where('m.type = :type', { type: MovementType.OUT })
      .andWhere('m.createdAt >= CURRENT_DATE - INTERVAL \'30 days\'')
      .groupBy('p.id')
      .addGroupBy('p.name')
      .addGroupBy('p.sku')
      .orderBy('"totalMoved"', 'DESC')
      .limit(limit)
      .getRawMany();
  }

  async getWarehouseDistribution() {
    return this.stockRepo
      .createQueryBuilder('s')
      .leftJoin('s.warehouse', 'w')
      .leftJoin('s.product', 'p')
      .select('w.id', 'warehouseId')
      .addSelect('w.name', 'warehouseName')
      .addSelect('COUNT(DISTINCT s.productId)', 'productCount')
      .addSelect('SUM(s.quantity)', 'totalQuantity')
      .addSelect('SUM(s.quantity * p.cost)', 'totalValue')
      .groupBy('w.id')
      .addGroupBy('w.name')
      .getRawMany();
  }

  async getRecentMovements(limit = 10) {
    return this.movementRepo.find({
      relations: ['product', 'warehouse', 'user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
