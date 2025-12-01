import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CheckoutService } from './checkout.service';
import { PurchaseService } from './services/purchase.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(
    private checkoutService: CheckoutService,
    private purchaseService: PurchaseService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Criar checkout' })
  @ApiBearerAuth()
  create(@CurrentUser() user: any, @Body() dto: any) {
    return this.checkoutService.createCheckout(user.userId, dto);
  }

  @Get('public/:id')
  @ApiOperation({ summary: 'Obter checkout público' })
  async getPublic(@Param('id') id: string) {
    return this.checkoutService.getCheckout(id);
  }

  @Get('test')
  @ApiOperation({ summary: 'Teste de conexão' })
  test() {
    return { message: 'Checkout module working', timestamp: new Date().toISOString() };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter checkout' })
  get(@Param('id') id: string) {
    return this.checkoutService.getCheckout(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: 'Listar checkouts' })
  @ApiBearerAuth()
  list(@CurrentUser() user: any) {
    return this.checkoutService.listCheckouts(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  @ApiOperation({ summary: 'Atualizar checkout' })
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() dto: any) {
    return this.checkoutService.updateCheckout(parseInt(id), dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Deletar checkout' })
  @ApiBearerAuth()
  delete(@Param('id') id: string) {
    return this.checkoutService.deleteCheckout(parseInt(id));
  }

  @Post(':id/order')
  @ApiOperation({ summary: 'Criar pedido' })
  createOrder(@Param('id') id: string, @Body() dto: any) {
    return this.checkoutService.createOrder(parseInt(id), dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/depoimento')
  @ApiOperation({ summary: 'Adicionar depoimento' })
  @ApiBearerAuth()
  addDepoimento(@Param('id') id: string, @Body() dto: any) {
    return this.checkoutService.addDepoimento(parseInt(id), dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/bump')
  @ApiOperation({ summary: 'Adicionar order bump' })
  @ApiBearerAuth()
  addBump(@Param('id') id: string, @Body() dto: any) {
    return this.checkoutService.addOrderBump(parseInt(id), dto);
  }

  /**
   * Criar compra pública com método de pagamento
   * Requirements: 4.5, 7.1, 7.2, 7.3, 9.1, 9.3
   */
  @Post(':id/purchase')
  @ApiOperation({ summary: 'Criar compra pública' })
  async createPurchase(
    @Param('id') id: string,
    @Body()
    purchaseData: {
      paymentMethod?: 'single' | 'monthly' | 'contract';
      clienteNome: string;
      clienteEmail: string;
      clienteCpf: string;
      clienteTelefone: string;
      valor?: number;
      gateway?: string;
    },
  ) {
    // Criar compra com valor enviado ou será calculado pelo service
    const result = await this.purchaseService.createPurchase({
      clienteNome: purchaseData.clienteNome,
      clienteEmail: purchaseData.clienteEmail,
      clienteCpf: purchaseData.clienteCpf,
      clienteTelefone: purchaseData.clienteTelefone,
      productId: parseInt(id),
      valor: purchaseData.valor || 0,
    });

    const gateway = (purchaseData.gateway || 'asaas') as 'asaas' | 'pagarme';
    const pixPayment = await this.purchaseService.generatePixPayment(
      result.orderId,
      gateway,
    );

    return {
      orderId: result.orderId,
      product: result.product,
      pixPayment,
      paymentMethod: purchaseData.paymentMethod || 'single',
    };
  }

  /**
   * Verificar status de pagamento
   * Requirements: 1.1, 1.3, 1.4
   */
  @Get(':id/payment-status')
  @ApiOperation({ summary: 'Verificar status de pagamento' })
  async checkPaymentStatus(@Param('id') orderId: string) {
    return this.purchaseService.checkOrderPaymentStatus(parseInt(orderId));
  }

  /**
   * Buscar dados salvos do usuário para preencher checkout
   */
  @UseGuards(JwtAuthGuard)
  @Get('user/saved-data')
  @ApiOperation({ summary: 'Buscar dados salvos do usuário' })
  @ApiBearerAuth()
  async getSavedUserData(@CurrentUser() user: any) {
    return this.purchaseService.getUserSavedData(user.id);
  }
}

@ApiTags('offers')
@Controller('offers')
export class OffersPublicController {
  constructor(private checkoutService: CheckoutService) {}

  /**
   * Obter métodos de pagamento de uma oferta (público)
   * Requirements: 4.4
   */
  @Get(':id/payment-methods')
  @ApiOperation({ summary: 'Obter métodos de pagamento da oferta' })
  async getPaymentMethods(@Param('id') offerId: string) {
    // Buscar oferta
    const offer = await this.checkoutService.getCheckout(offerId);

    if (!offer) {
      return { error: 'Oferta não encontrada' };
    }

    const basePrice = Number(offer.produtoValor);

    // Calcular os 3 métodos de pagamento
    const methods = {
      single: this.calculateSinglePayment(basePrice, offer),
      monthly: this.calculateMonthlyPayment(basePrice, offer),
      contract: this.calculateContractPayment(basePrice, offer),
    };

    return methods;
  }

  private calculateSinglePayment(basePrice: number, offer: any) {
    const discountPercent = offer.discountPercent || 10; // 10% desconto padrão
    const finalPrice = basePrice * (1 - discountPercent / 100);

    return {
      type: 'single',
      originalPrice: basePrice,
      finalPrice: Math.round(finalPrice * 100) / 100,
      discount: Math.round((basePrice - finalPrice) * 100) / 100,
      discountPercent,
      description: `À vista com ${discountPercent}% de desconto`,
    };
  }

  private calculateMonthlyPayment(basePrice: number, offer: any) {
    const installments = offer.installments || 12;
    const interestRate = 0; // Sem juros

    const monthlyValue = basePrice / installments;
    const totalValue = basePrice;

    return {
      type: 'monthly',
      originalPrice: basePrice,
      monthlyValue: Math.round(monthlyValue * 100) / 100,
      totalValue: Math.round(totalValue * 100) / 100,
      installments,
      interestRate,
      description: `${installments}x de R$ ${monthlyValue.toFixed(2)} sem juros`,
    };
  }

  private calculateContractPayment(basePrice: number, offer: any) {
    const contractMonths = offer.contractMonths || 12;
    const setupFee = 0;
    const monthlyDiscount = 5; // 5% desconto mensal

    const monthlyPrice = basePrice * (1 - monthlyDiscount / 100);
    const totalContract = monthlyPrice * contractMonths + setupFee;
    const totalSavings = basePrice * contractMonths - totalContract;

    return {
      type: 'contract',
      originalPrice: basePrice,
      monthlyPrice: Math.round(monthlyPrice * 100) / 100,
      contractMonths,
      setupFee,
      totalContract: Math.round(totalContract * 100) / 100,
      totalSavings: Math.round(totalSavings * 100) / 100,
      monthlyDiscount,
      description: `Contrato ${contractMonths} meses - R$ ${monthlyPrice.toFixed(2)}/mês`,
    };
  }
}