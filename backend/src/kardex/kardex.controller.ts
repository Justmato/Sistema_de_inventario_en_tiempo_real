import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { KardexService } from './kardex.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Kardex')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('kardex')
export class KardexController {
  constructor(private kardexService: KardexService) {}

  @Get('product/:productId')
  findByProduct(
    @Param('productId') productId: string,
    @Query('warehouseId') warehouseId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.kardexService.findByProduct(productId, { warehouseId, from, to, page, limit });
  }
}
