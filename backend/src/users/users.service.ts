import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '../common/enums';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../common/enums';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private auditService: AuditService,
  ) {}

  async findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async findAll() {
    const users = await this.repo.find({ order: { createdAt: 'DESC' } });
    return users.map(({ password, ...u }) => u);
  }

  async create(dto: CreateUserDto, actorId?: string) {
    const exists = await this.findByEmail(dto.email);
    if (exists) throw new ConflictException('El email ya está registrado');

    const user = this.repo.create({
      ...dto,
      password: await bcrypt.hash(dto.password, 10),
      role: dto.role || UserRole.OPERATOR,
    });
    const saved = await this.repo.save(user);
    await this.auditService.log({
      action: AuditAction.CREATE,
      entity: 'User',
      entityId: saved.id,
      userId: actorId,
      newValues: { email: saved.email, role: saved.role },
    });
    const { password, ...result } = saved;
    return result;
  }

  async update(id: string, dto: UpdateUserDto, actorId?: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const oldValues = { email: user.email, role: user.role, active: user.active };
    if (dto.password) dto.password = await bcrypt.hash(dto.password, 10);
    Object.assign(user, dto);
    const saved = await this.repo.save(user);

    await this.auditService.log({
      action: AuditAction.UPDATE,
      entity: 'User',
      entityId: id,
      userId: actorId,
      oldValues,
      newValues: { email: saved.email, role: saved.role, active: saved.active },
    });
    const { password, ...result } = saved;
    return result;
  }

  async updateLastLogin(id: string) {
    await this.repo.update(id, { lastLogin: new Date() });
  }
}
