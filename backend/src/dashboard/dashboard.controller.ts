import {
  Controller,
  Get,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  /**
   * Obter métricas principais do dashboard
   * Requirements: 1.1, 10.4
   */
  @Get('metrics')
  @ApiOperation({ summary: 'Obter métricas do dashboard' })
  async getMetrics(@CurrentUser() user: any) {
    return this.dashboardService.getProducerMetrics(user.userId);
  }

  /**
   * Obter vendas recentes
   * Requirements: 1.2
   */
  @Get('recent-sales')
  @ApiOperation({ summary: 'Obter vendas recentes' })
  async getRecentSales(
    @CurrentUser() user: any,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.dashboardService.getRecentSales(user.userId, limit || 5);
  }

  /**
   * Obter produtos mais vendidos
   * Requirements: 1.4
   */
  @Get('top-products')
  @ApiOperation({ summary: 'Obter produtos mais vendidos' })
  async getTopProducts(
    @CurrentUser() user: any,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.dashboardService.getTopProducts(user.userId, limit || 3);
  }

  /**
   * Obter dados para gráfico de vendas
   * Requirements: 1.1
   */
  @Get('sales-chart')
  @ApiOperation({ summary: 'Obter dados do gráfico de vendas' })
  async getSalesChart(
    @CurrentUser() user: any,
    @Query('period') period?: 'week' | 'month',
  ) {
    return this.dashboardService.getSalesChart(user.userId, period || 'month');
  }
}
