import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FinancialService } from './financial.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('financial')
@Controller('financial')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FinancialController {
  constructor(private financialService: FinancialService) {}

  /**
   * Obter saldo do produtor
   * Requirements: 6.1
   */
  @Get('balance')
  @ApiOperation({ summary: 'Obter saldo' })
  async getBalance(@CurrentUser() user: any) {
    return this.financialService.getBalance(user.userId);
  }

  /**
   * Listar transações
   * Requirements: 6.2
   */
  @Get('transactions')
  @ApiOperation({ summary: 'Listar transações' })
  async getTransactions(
    @CurrentUser() user: any,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filters: any = {};
    
    if (type) filters.type = type;
    if (status) filters.status = status;
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);

    return this.financialService.getTransactions(user.userId, filters);
  }

  /**
   * Solicitar saque
   * Requirements: 6.3
   */
  @Post('withdrawals')
  @ApiOperation({ summary: 'Solicitar saque' })
  async requestWithdrawal(
    @CurrentUser() user: any,
    @Body() data: {
      amount: number;
      pixKey?: string;
      pixKeyType?: string;
    },
  ) {
    return this.financialService.requestWithdrawal(user.userId, data);
  }

  /**
   * Listar saques
   * Requirements: 6.4
   */
  @Get('withdrawals')
  @ApiOperation({ summary: 'Listar saques' })
  async getWithdrawals(@CurrentUser() user: any) {
    return this.financialService.getWithdrawals(user.userId);
  }
}
