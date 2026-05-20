import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('stats')
  getStats() {
    return this.dashboardService.getStats();
  }

  @Get('chart')
  getChart(@Query('days') days?: number) {
    return this.dashboardService.getMovementChart(days || 7);
  }

  @Get('top-products')
  getTopProducts(@Query('limit') limit?: number) {
    return this.dashboardService.getTopProducts(limit || 10);
  }

  @Get('warehouses')
  getWarehouses() {
    return this.dashboardService.getWarehouseDistribution();
  }

  @Get('recent-movements')
  getRecent(@Query('limit') limit?: number) {
    return this.dashboardService.getRecentMovements(limit || 10);
  }
}
