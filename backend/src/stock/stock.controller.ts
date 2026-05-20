import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { StockService } from './stock.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Stock')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('stock')
export class StockController {
  constructor(private stockService: StockService) {}

  @Get()
  findAll(
    @Query('warehouseId') warehouseId?: string,
    @Query('lowStock') lowStock?: string,
  ) {
    return this.stockService.findAll({
      warehouseId,
      lowStock: lowStock === 'true',
    });
  }
}
