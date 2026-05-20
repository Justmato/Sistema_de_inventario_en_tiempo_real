import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockMovement } from './entities/stock-movement.entity';
import { StockLevel } from '../stock/entities/stock-level.entity';
import { Lot } from '../lots/entities/lot.entity';
import { MovementsService } from './movements.service';
import { MovementsController } from './movements.controller';
import { KardexModule } from '../kardex/kardex.module';
import { AlertsModule } from '../alerts/alerts.module';
import { AuditModule } from '../audit/audit.module';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StockMovement, StockLevel, Lot]),
    KardexModule,
    AlertsModule,
    AuditModule,
    ProductsModule,
  ],
  providers: [MovementsService],
  controllers: [MovementsController],
  exports: [MovementsService],
})
export class MovementsModule {}
