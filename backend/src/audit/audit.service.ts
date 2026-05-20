import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { AuditAction } from '../common/enums';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private repo: Repository<AuditLog>,
  ) {}

  async log(params: {
    action: AuditAction;
    entity: string;
    entityId?: string;
    userId?: string;
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    ip?: string;
    userAgent?: string;
  }) {
    const log = this.repo.create(params);
    return this.repo.save(log);
  }

  async findAll(filters: {
    page?: number;
    limit?: number;
    entity?: string;
    action?: AuditAction;
    userId?: string;
    from?: string;
    to?: string;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const qb = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.user', 'user')
      .orderBy('a.createdAt', 'DESC');

    if (filters.entity) qb.andWhere('a.entity = :entity', { entity: filters.entity });
    if (filters.action) qb.andWhere('a.action = :action', { action: filters.action });
    if (filters.userId) qb.andWhere('a.userId = :userId', { userId: filters.userId });
    if (filters.from) qb.andWhere('a.createdAt >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('a.createdAt <= :to', { to: filters.to });

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }
}
