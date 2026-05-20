import { Entity, Column, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../common/entities/base.entity';
import { UserRole } from '../../common/enums';
import { StockMovement } from '../../movements/entities/stock-movement.entity';
import { AuditLog } from '../../audit/entities/audit-log.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.OPERATOR })
  role: UserRole;

  @Column({ default: true })
  active: boolean;

  @Column({ name: 'last_login', nullable: true })
  lastLogin: Date | null;

  @OneToMany(() => StockMovement, (m) => m.user)
  movements: StockMovement[];

  @OneToMany(() => AuditLog, (a) => a.user)
  auditLogs: AuditLog[];

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
