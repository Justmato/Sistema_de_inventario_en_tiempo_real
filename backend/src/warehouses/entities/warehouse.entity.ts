import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { StockLevel } from '../../stock/entities/stock-level.entity';
import { Lot } from '../../lots/entities/lot.entity';
import { StockMovement } from '../../movements/entities/stock-movement.entity';

@Entity('warehouses')
export class Warehouse extends BaseEntity {
  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ default: true })
  active: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

  @OneToMany(() => StockLevel, (s) => s.warehouse)
  stockLevels: StockLevel[];

  @OneToMany(() => Lot, (l) => l.warehouse)
  lots: Lot[];

  @OneToMany(() => StockMovement, (m) => m.warehouse)
  movements: StockMovement[];
}
