import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Obter visão geral dos relatórios' })
  async getOverview(@CurrentUser() user: any) {
    return this.reportsService.getOverview(user.userId);
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Obter produtos mais vendidos' })
  async getTopProducts(
    @CurrentUser() user: any,
    @Query('limit') limit?: number,
  ) {
    return this.reportsService.getTopProducts(user.userId, limit || 5);
  }

  @Get('recent-activity')
  @ApiOperation({ summary: 'Obter atividade recente' })
  async getRecentActivity(@CurrentUser() user: any) {
    return this.reportsService.getRecentActivity(user.userId);
  }

  @Get('chart-data')
  @ApiOperation({ summary: 'Obter dados para gráfico de evolução' })
  async getChartData(
    @CurrentUser() user: any,
    @Query('period') period?: string,
    @Query('product') product?: string,
    @Query('category') category?: string,
  ) {
    return this.reportsService.getChartData(
      user.userId, 
      period || '12m',
      product,
      category
    );
  }
}
