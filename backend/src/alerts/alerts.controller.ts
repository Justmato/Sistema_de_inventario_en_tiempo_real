import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Alertas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Get()
  findAll(@Query('all') all?: string) {
    return this.alertsService.findAll(all !== 'true');
  }

  @Get('count')
  getCount() {
    return this.alertsService.getUnreadCount();
  }

  @Patch(':id/read')
  markRead(@Param('id') id: string) {
    return this.alertsService.markAsRead(id);
  }

  @Patch(':id/dismiss')
  dismiss(@Param('id') id: string) {
    return this.alertsService.dismiss(id);
  }
}
