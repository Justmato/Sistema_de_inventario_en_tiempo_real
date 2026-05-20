import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';

@Entity('stock_levels')
@Unique(['productId', 'warehouseId'])
export class StockLevel extends BaseEntity {
  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: string;

  @Column({ type: 'decimal', precision: 14, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 14, scale: 4, default: 0, name: 'reserved_quantity' })
  reservedQuantity: number;

  @ManyToOne(() => Product, (p) => p.stockLevels, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Warehouse, (w) => w.stockLevels, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  get available(): number {
    return Number(this.quantity) - Number(this.reservedQuantity);
  }
}
