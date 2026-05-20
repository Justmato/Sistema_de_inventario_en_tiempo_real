import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { StockMovement } from '../movements/entities/stock-movement.entity';
import { Warehouse } from '../warehouses/entities/warehouse.entity';
import { Alert } from '../alerts/entities/alert.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Product, StockLevel, StockMovement, Warehouse, Alert])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
