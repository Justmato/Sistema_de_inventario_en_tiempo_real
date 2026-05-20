import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse } from './entities/warehouse.entity';
import { CreateWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../common/enums';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private repo: Repository<Warehouse>,
    private auditService: AuditService,
    private redis: RedisService,
  ) {}

  async findAll() {
    return this.repo.find({
      where: { active: true },
      order: { name: 'ASC' },
      relations: ['stockLevels', 'stockLevels.product'],
    });
  }

  async findById(id: string) {
    const wh = await this.repo.findOne({
      where: { id },
      relations: ['stockLevels', 'stockLevels.product'],
    });
    if (!wh) throw new NotFoundException('Almacén no encontrado');
    return wh;
  }

  async create(dto: CreateWarehouseDto, userId?: string) {
    const exists = await this.repo.findOne({ where: { code: dto.code } });
    if (exists) throw new ConflictException('Código de almacén ya existe');
    const saved = await this.repo.save(this.repo.create(dto));
    await this.auditService.log({
      action: AuditAction.CREATE,
      entity: 'Warehouse',
      entityId: saved.id,
      userId,
      newValues: { code: saved.code, name: saved.name },
    });
    await this.redis.invalidatePattern('dashboard:*');
    return saved;
  }

  async update(id: string, dto: UpdateWarehouseDto, userId?: string) {
    const wh = await this.findById(id);
    Object.assign(wh, dto);
    const saved = await this.repo.save(wh);
    await this.auditService.log({
      action: AuditAction.UPDATE,
      entity: 'Warehouse',
      entityId: id,
      userId,
      newValues: dto as Record<string, unknown>,
    });
    await this.redis.invalidatePattern('dashboard:*');
    return saved;
  }
}
