import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { KardexEntry } from './entities/kardex-entry.entity';
import { MovementType } from '../common/enums';

@Injectable()
export class KardexService {
  constructor(
    @InjectRepository(KardexEntry)
    private repo: Repository<KardexEntry>,
  ) {}

  async createEntry(
    data: {
      productId: string;
      warehouseId: string;
      movementId: string;
      type: MovementType;
      entrada: number;
      salida: number;
      saldo: number;
      unitCost: number;
      reference?: string;
    },
    manager?: EntityManager,
  ) {
    const repo = manager ? manager.getRepository(KardexEntry) : this.repo;
    const entry = repo.create({
      ...data,
      totalValue: Number(data.saldo) * Number(data.unitCost),
    });
    return repo.save(entry);
  }

  async findByProduct(
    productId: string,
    filters: { warehouseId?: string; from?: string; to?: string; page?: number; limit?: number },
  ) {
    const page = filters.page || 1;
    const limit = filters.limit || 100;
    const qb = this.repo
      .createQueryBuilder('k')
      .leftJoinAndSelect('k.warehouse', 'warehouse')
      .where('k.productId = :productId', { productId })
      .orderBy('k.createdAt', 'ASC');

    if (filters.warehouseId) {
      qb.andWhere('k.warehouseId = :wid', { wid: filters.warehouseId });
    }
    if (filters.from) qb.andWhere('k.createdAt >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('k.createdAt <= :to', { to: filters.to });

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }
}
