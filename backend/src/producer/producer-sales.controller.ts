import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProducerSalesService } from './producer-sales.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('producer')
@Controller('producer/sales')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProducerSalesController {
  constructor(private producerSalesService: ProducerSalesService) {}

  /**
   * Listar vendas do produtor
   * Requirements: 7.1, 7.2, 7.3
   */
  @Get()
  @ApiOperation({ summary: 'Listar vendas' })
  async getSales(@CurrentUser() user: any, @Query('status') status?: string) {
    return this.producerSalesService.getProducerSales(user.userId, { status });
  }

  /**
   * Obter detalhes de uma venda
   * Requirements: 7.4
   */
  @Get(':id')
  @ApiOperation({ summary: 'Detalhes da venda' })
  async getSaleDetails(@CurrentUser() user: any, @Param('id') purchaseId: string) {
    return this.producerSalesService.getSaleDetails(user.userId, purchaseId);
  }

  /**
   * Obter métricas de vendas
   * Requirements: 7.5
   */
  @Get('stats/overview')
  @ApiOperation({ summary: 'Métricas de vendas' })
  async getSalesStats(@CurrentUser() user: any) {
    return this.producerSalesService.getSalesStats(user.userId);
  }
}
