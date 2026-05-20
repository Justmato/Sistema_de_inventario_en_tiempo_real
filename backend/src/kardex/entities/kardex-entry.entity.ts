import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { MovementType } from '../../common/enums';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';

@Entity('kardex_entries')
export class KardexEntry extends BaseEntity {
  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ name: 'movement_id' })
  movementId: string;

  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  @Column({ type: 'decimal', precision: 14, scale: 4, default: 0 })
  entrada: number;

  @Column({ type: 'decimal', precision: 14, scale: 4, default: 0 })
  salida: number;

  @Column({ type: 'decimal', precision: 14, scale: 4 })
  saldo: number;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 12, scale: 2, default: 0 })
  unitCost: number;

  @Column({ name: 'total_value', type: 'decimal', precision: 14, scale: 2, default: 0 })
  totalValue: number;

  @Column({ nullable: true })
  reference: string;

  @ManyToOne(() => Product, (p) => p.kardexEntries)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;
}
