import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StockMovement } from '../movements/entities/stock-movement.entity';
import { KardexEntry } from '../kardex/entities/kardex-entry.entity';
import { Product } from '../products/entities/product.entity';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';

@Module({
  imports: [TypeOrmModule.forFeature([StockMovement, KardexEntry, Product])],
  providers: [ExportService],
  controllers: [ExportController],
})
export class ExportModule {}
