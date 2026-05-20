import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { AlertType } from '../../common/enums';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';

@Entity('alerts')
export class Alert extends BaseEntity {
  @Column({ type: 'enum', enum: AlertType })
  type: AlertType;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id', nullable: true })
  warehouseId: string | null;

  @Column()
  message: string;

  @Column({ type: 'decimal', precision: 14, scale: 4, nullable: true })
  quantity: number | null;

  @Column({ name: 'min_stock', nullable: true })
  minStock: number | null;

  @Column({ default: false })
  read: boolean;

  @Column({ default: true })
  active: boolean;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse | null;
}
