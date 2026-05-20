import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockLevel } from './entities/stock-level.entity';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(StockLevel)
    private repo: Repository<StockLevel>,
  ) {}

  async findAll(filters?: { warehouseId?: string; lowStock?: boolean }) {
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.product', 'product')
      .leftJoinAndSelect('s.warehouse', 'warehouse')
      .where('product.active = true');

    if (filters?.warehouseId) {
      qb.andWhere('s.warehouseId = :wid', { wid: filters.warehouseId });
    }
    if (filters?.lowStock) {
      qb.andWhere('s.quantity <= product.minStock');
    }

    return qb.orderBy('product.name', 'ASC').getMany();
  }
}
