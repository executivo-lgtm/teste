import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AsaasService } from '../../adquirentes/services/asaas.service';
import { CheckoutValidationService, CheckoutData } from './checkout-validation.service';
import { AuthService } from '../../auth/auth.service';

export interface PixPayment {
  qrCode: string;
  qrCodeImage: string;
  paymentCode: string;
  expiresAt: Date;
}

export interface PurchaseData {
  amount: number;
  paymentMethod: string;
  paymentGateway: string;
}

@Injectable()
export class PurchaseService {
  private readonly logger = new Logger(PurchaseService.name);

  constructor(
    private prisma: PrismaService,
    private asaasService: AsaasService,
    private validationService: CheckoutValidationService,
    private authService: AuthService,
  ) {}

  /**
   * Cria uma compra (order + purchase)
   * Requirements: 1.3
   */
  async createPurchase(checkoutData: CheckoutData) {
    // Valida dados do checkout
    const validation = this.validationService.validateCheckoutData(checkoutData);
    if (!validation.isValid) {
      throw new BadRequestException({
        message: 'Dados inválidos',
        errors: validation.errors,
      });
    }

    // Busca o produto
    const product = await this.prisma.product.findUnique({
      where: { id: checkoutData.productId },
      include: { user: true },
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    if (product.status !== 'active') {
      throw new BadRequestException('Produto não disponível para venda');
    }

    // Busca o checkout build do produto
    const checkoutBuild = await this.prisma.checkoutBuild.findFirst({
      where: { 
        userId: product.userId,
        status: true,
      },
    });

    if (!checkoutBuild) {
      throw new NotFoundException('Checkout não configurado para este produto');
    }

    // Cria a order
    const order = await this.prisma.checkoutOrder.create({
      data: {
        checkoutId: checkoutBuild.id,
        clienteNome: checkoutData.clienteNome,
        clienteEmail: checkoutData.clienteEmail,
        clienteCpf: checkoutData.clienteCpf,
        clienteTelefone: checkoutData.clienteTelefone,
        valor: checkoutData.valor,
        status: 'pending',
      },
    });

    this.logger.log(`Order criada: ${order.id} para produto ${product.id}`);

    return {
      orderId: order.id,
      product,
      order,
    };
  }

  /**
   * Gera pagamento PIX através do gateway
   * Requirements: 1.4
   */
  async generatePixPayment(orderId: number, gateway: 'asaas' | 'pagarme' = 'asaas'): Promise<PixPayment> {
    const order = await this.prisma.checkoutOrder.findUnique({
      where: { id: orderId },
      include: {
        checkout: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order não encontrada');
    }

    // Busca configuração do gateway do usuário
    const adquirente = await this.prisma.adquirente.findFirst({
      where: {
        referencia: gateway,
        status: true,
      },
    });

    if (!adquirente || !adquirente.config) {
      throw new BadRequestException(`Gateway ${gateway} não configurado`);
    }

    const config = adquirente.config as any;
    const apiKey = config.apiKey || config.api_key;

    if (!apiKey) {
      throw new BadRequestException('API Key não configurada');
    }

    // Gera PIX no Asaas
    if (gateway === 'asaas') {
      const pixResult = await this.asaasService.createPixPayment({
        value: parseFloat(order.valor.toString()),
        description: `Compra - Order #${order.id}`,
        externalReference: order.id.toString(),
        apiKey,
      });

      if (!pixResult.success) {
        throw new BadRequestException(pixResult.error || 'Erro ao gerar PIX');
      }

      // Atualiza order com dados do PIX
      await this.prisma.checkoutOrder.update({
        where: { id: orderId },
        data: {
          qrCode: pixResult.pixCode,
          qrCodeImage: pixResult.qrCodeImage,
          paymentCode: pixResult.paymentId,
          gateway: 'asaas',
          idTransaction: pixResult.paymentId,
        },
      });

      return {
        qrCode: pixResult.pixCode,
        qrCodeImage: pixResult.qrCodeImage,
        paymentCode: pixResult.paymentId,
        expiresAt: new Date(pixResult.expiresAt),
      };
    }

    // TODO: Implementar Pagarme quando necessário
    throw new BadRequestException('Gateway não suportado');
  }

  /**
   * Confirma pagamento e vincula produto ao usuário
   * Requirements: 3.1, 3.2, 3.3
   */
  async confirmPayment(orderId: number, webhookData: any): Promise<void> {
    const order = await this.prisma.checkoutOrder.findUnique({
      where: { id: orderId },
      include: {
        checkout: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order não encontrada');
    }

    // Busca ou cria usuário usando AuthService
    const user = await this.authService.createAccountFromPurchase({
      name: order.clienteNome,
      email: order.clienteEmail,
      phone: order.clienteTelefone,
      cpf: order.clienteCpf,
    });

    this.logger.log(`Usuário vinculado à compra: ${user.id}`);

    // Busca o produto do checkout
    const checkoutBuild = await this.prisma.checkoutBuild.findUnique({
      where: { id: order.checkoutId },
      include: { user: { include: { products: true } } },
    });

    // Pega o primeiro produto do produtor (simplificado)
    const product = checkoutBuild?.user.products[0];

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    // Cria o registro de Purchase
    const purchase = await this.prisma.purchase.create({
      data: {
        userId: user.id,
        productId: product.id,
        orderId: order.id,
        amount: order.valor,
        paymentMethod: 'pix',
        paymentGateway: order.gateway || 'asaas',
        status: 'completed',
        purchaseDate: new Date(),
      },
    });

    // Vincula produto ao usuário (ProductAccess)
    await this.linkProductToUser(user.id, product.id, {
      amount: parseFloat(order.valor.toString()),
      paymentMethod: 'pix',
      paymentGateway: order.gateway || 'asaas',
    });

    // Atualiza status da order
    await this.prisma.checkoutOrder.update({
      where: { id: orderId },
      data: { status: 'completed' },
    });

    this.logger.log(`Pagamento confirmado para order ${orderId}, produto ${product.id} vinculado ao usuário ${user.id}`);
  }

  /**
   * Vincula produto ao usuário
   * Requirements: 3.1, 3.2, 3.4
   */
  async linkProductToUser(
    userId: number,
    productId: number,
    purchaseData: PurchaseData,
  ) {
    // Verifica se já existe vínculo
    const existingAccess = await this.prisma.productAccess.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existingAccess) {
      this.logger.warn(`Usuário ${userId} já possui acesso ao produto ${productId}`);
      return existingAccess;
    }

    // Busca a purchase mais recente
    const purchase = await this.prisma.purchase.findFirst({
      where: { userId, productId },
      orderBy: { createdAt: 'desc' },
    });

    if (!purchase) {
      throw new NotFoundException('Purchase não encontrada');
    }

    // Cria o vínculo
    const productAccess = await this.prisma.productAccess.create({
      data: {
        userId,
        productId,
        purchaseId: purchase.id,
        grantedAt: new Date(),
        expiresAt: null, // Acesso vitalício
      },
    });

    this.logger.log(`Produto ${productId} vinculado ao usuário ${userId}`);
    return productAccess;
  }

  /**
   * Lista compras de um usuário
   * Requirements: 4.1
   */
  async getUserPurchases(userId: number) {
    return await this.prisma.purchase.findMany({
      where: { userId },
      include: {
        product: true,
        order: true,
      },
      orderBy: { purchaseDate: 'desc' },
    });
  }

  /**
   * Verifica status de pagamento de uma order
   */
  async checkOrderPaymentStatus(orderId: number) {
    const order = await this.prisma.checkoutOrder.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order não encontrada');
    }

    if (!order.idTransaction || !order.gateway) {
      return { status: order.status, paid: false };
    }

    // Busca configuração do gateway
    const adquirente = await this.prisma.adquirente.findFirst({
      where: { referencia: order.gateway, status: true },
    });

    if (!adquirente || !adquirente.config) {
      return { status: order.status, paid: order.status === 'completed' };
    }

    const config = adquirente.config as any;
    const apiKey = config.apiKey || config.api_key;

    // Consulta status no gateway
    if (order.gateway === 'asaas') {
      const result = await this.asaasService.checkPaymentStatus(order.idTransaction, apiKey);
      
      if (result.success && result.paid && order.status === 'pending') {
        // Pagamento foi confirmado, processar
        await this.confirmPayment(orderId, {});
      }

      return result;
    }

    return { status: order.status, paid: order.status === 'completed' };
  }
}
