import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ExportService } from './export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Exportación')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('export')
export class ExportController {
  constructor(private exportService: ExportService) {}

  @Get('movements/excel')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  async movementsExcel(
    @Res() res: Response,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    const buffer = await this.exportService.exportMovementsExcel({ from, to, warehouseId });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=movimientos.xlsx');
    res.send(buffer);
  }

  @Get('movements/pdf')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  async movementsPdf(
    @Res() res: Response,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    const buffer = await this.exportService.exportMovementsPdf({ from, to, warehouseId });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=movimientos.pdf');
    res.send(buffer);
  }

  @Get('kardex/:productId/excel')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.VIEWER)
  async kardexExcel(
    @Res() res: Response,
    @Param('productId') productId: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    const buffer = await this.exportService.exportKardexExcel(productId, warehouseId);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=kardex-${productId}.xlsx`);
    res.send(buffer);
  }
}
