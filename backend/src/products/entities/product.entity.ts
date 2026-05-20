import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { StockLevel } from '../../stock/entities/stock-level.entity';
import { Lot } from '../../lots/entities/lot.entity';
import { StockMovement } from '../../movements/entities/stock-movement.entity';
import { KardexEntry } from '../../kardex/entities/kardex-entry.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column({ unique: true })
  @Index()
  sku: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true, unique: true })
  @Index()
  barcode: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  unit: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  cost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'sale_price' })
  salePrice: number;

  @Column({ name: 'min_stock', default: 10 })
  minStock: number;

  @Column({ name: 'max_stock', nullable: true })
  maxStock: number | null;

  @Column({ default: true })
  active: boolean;

  @Column({ nullable: true })
  image: string;

  @OneToMany(() => StockLevel, (s) => s.product)
  stockLevels: StockLevel[];

  @OneToMany(() => Lot, (l) => l.product)
  lots: Lot[];

  @OneToMany(() => StockMovement, (m) => m.product)
  movements: StockMovement[];

  @OneToMany(() => KardexEntry, (k) => k.product)
  kardexEntries: KardexEntry[];
}
