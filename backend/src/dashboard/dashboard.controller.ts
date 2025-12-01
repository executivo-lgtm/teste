import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Obter estatísticas do dashboard' })
  async getStats(@CurrentUser() user: any) {
    return this.dashboardService.getStats(user.userId);
  }

  @Get('recent-sales')
  @ApiOperation({ summary: 'Obter vendas recentes' })
  async getRecentSales(@CurrentUser() user: any) {
    return this.dashboardService.getRecentSales(user.userId);
  }

  @Get('chart-data')
  @ApiOperation({ summary: 'Obter dados para gráficos' })
  async getChartData(@CurrentUser() user: any) {
    return this.dashboardService.getChartData(user.userId);
  }

  @Get('payment-methods')
  @ApiOperation({ summary: 'Obter estatísticas de métodos de pagamento' })
  async getPaymentMethods(@CurrentUser() user: any) {
    return this.dashboardService.getPaymentMethods(user.userId);
  }
}
