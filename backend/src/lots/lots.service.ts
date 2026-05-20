import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lot } from './entities/lot.entity';
import { CreateLotDto } from './dto/lot.dto';

@Injectable()
export class LotsService {
  constructor(
    @InjectRepository(Lot)
    private repo: Repository<Lot>,
  ) {}

  async findAll(filters?: { productId?: string; warehouseId?: string }) {
    const qb = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.product', 'product')
      .leftJoinAndSelect('l.warehouse', 'warehouse')
      .where('l.active = true')
      .orderBy('l.expiryDate', 'ASC', 'NULLS LAST');

    if (filters?.productId) qb.andWhere('l.productId = :pid', { pid: filters.productId });
    if (filters?.warehouseId) qb.andWhere('l.warehouseId = :wid', { wid: filters.warehouseId });

    return qb.getMany();
  }

  async findById(id: string) {
    const lot = await this.repo.findOne({
      where: { id },
      relations: ['product', 'warehouse'],
    });
    if (!lot) throw new NotFoundException('Lote no encontrado');
    return lot;
  }

  async create(dto: CreateLotDto) {
    const lot = this.repo.create({
      ...dto,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
      manufactureDate: dto.manufactureDate ? new Date(dto.manufactureDate) : null,
    });
    return this.repo.save(lot);
  }
}
