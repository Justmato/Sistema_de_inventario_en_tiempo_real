import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { MovementType } from '../../common/enums';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';
import { User } from '../../users/entities/user.entity';
import { Lot } from '../../lots/entities/lot.entity';

@Entity('stock_movements')
export class StockMovement extends BaseEntity {
  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ name: 'target_warehouse_id', nullable: true })
  targetWarehouseId: string | null;

  @Column({ type: 'decimal', precision: 14, scale: 4 })
  quantity: number;

  @Column({ name: 'previous_stock', type: 'decimal', precision: 14, scale: 4 })
  previousStock: number;

  @Column({ name: 'new_stock', type: 'decimal', precision: 14, scale: 4 })
  newStock: number;

  @Column({ name: 'unit_cost', type: 'decimal', precision: 12, scale: 2, default: 0 })
  unitCost: number;

  @Column({ nullable: true })
  reference: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'lot_id', nullable: true })
  lotId: string | null;

  @ManyToOne(() => Product, (p) => p.movements)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse, (w) => w.movements)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'target_warehouse_id' })
  targetWarehouse: Warehouse | null;

  @ManyToOne(() => User, (u) => u.movements)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Lot, { nullable: true })
  @JoinColumn({ name: 'lot_id' })
  lot: Lot | null;
}
