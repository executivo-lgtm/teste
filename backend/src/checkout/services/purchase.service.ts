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
    let checkoutBuild = await this.prisma.checkoutBuild.findFirst({
      where: { 
        userId: product.userId,
        status: true,
      },
    });

    // Se não existir, cria automaticamente
    if (!checkoutBuild) {
      this.logger.log(`Criando checkout automaticamente para usuário ${product.userId}`);
      
      // Gera um ID único para o checkout
      const idUnico = `checkout-${product.userId}-${Date.now()}`;
      
      checkoutBuild = await this.prisma.checkoutBuild.create({
        data: {
          idUnico,
          userId: product.userId,
          produtoName: product.name,
          produtoValor: product.price.toString(),
          produtoDescricao: product.description || 'Produto disponível para compra',
          produtoImage: product.image || null,
          status: true,
        },
      });

      this.logger.log(`Checkout criado automaticamente: ${checkoutBuild.id}`);
    }

    // Usa o valor enviado ou o preço do produto
    const valorFinal = checkoutData.valor > 0 ? checkoutData.valor : parseFloat(product.price.toString());

    // Cria a order
    const order = await this.prisma.checkoutOrder.create({
      data: {
        checkoutId: checkoutBuild.id,
        clienteNome: checkoutData.clienteNome,
        clienteEmail: checkoutData.clienteEmail,
        clienteCpf: checkoutData.clienteCpf,
        clienteTelefone: checkoutData.clienteTelefone,
        valor: valorFinal,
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

    // Busca configuração do gateway
    let adquirente = await this.prisma.adquirente.findFirst({
      where: {
        referencia: gateway,
        status: true,
      },
    });

    // Se não existir, cria automaticamente com a API key do .env
    if (!adquirente) {
      this.logger.log(`Criando gateway ${gateway} automaticamente`);
      
      const apiKey = gateway === 'asaas' 
        ? process.env.ASAAS_API_KEY || process.env.ASAAS_API_KEY_PROD
        : process.env.PAGARME_API_KEY || process.env.PAGARME_API_KEY_PROD;

      if (!apiKey) {
        throw new BadRequestException(`API Key do ${gateway} não encontrada no .env`);
      }

      adquirente = await this.prisma.adquirente.create({
        data: {
          referencia: gateway,
          nome: gateway === 'asaas' ? 'Asaas' : 'Pagar.me',
          status: true,
          config: {
            apiKey,
            environment: process.env[`${gateway.toUpperCase()}_ENVIRONMENT`] || 'production',
          },
        },
      });

      this.logger.log(`Gateway ${gateway} criado automaticamente: ${adquirente.id}`);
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
        customerName: order.clienteNome,
        customerEmail: order.clienteEmail,
        customerCpf: order.clienteCpf,
        customerPhone: order.clienteTelefone,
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

      this.logger.log(`PIX gerado com sucesso. Customer Asaas: ${pixResult.customerId}`);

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

    // Atualiza dados do usuário com informações da compra (para reutilização futura)
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        name: order.clienteNome,
        telefone: order.clienteTelefone,
        cpfCnpj: order.clienteCpf,
      },
    });

    this.logger.log(`Usuário vinculado à compra: ${user.id} - Dados atualizados`);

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

    // Calcula valor líquido para o produtor (após comissão de afiliação se houver)
    const saleValue = parseFloat(order.valor.toString());
    let producerAmount = saleValue;
    let affiliateCommissionAmount = 0;

    // Processa comissão de afiliação se o produto tiver afiliação habilitada
    if (product.affiliateEnabled && product.affiliateCommission) {
      const commissionResult = await this.processAffiliateCommission(
        product,
        checkoutBuild.user,
        order.valor,
      );
      if (commissionResult) {
        affiliateCommissionAmount = commissionResult.commissionAmount;
        producerAmount = saleValue - affiliateCommissionAmount;
      }
    }

    // Credita valor da venda no saldo do produtor
    await this.prisma.user.update({
      where: { id: checkoutBuild.user.id },
      data: {
        saldo: {
          increment: producerAmount,
        },
      },
    });

    this.logger.log(
      `Venda creditada: Produtor ${checkoutBuild.user.name} recebeu R$ ${producerAmount.toFixed(2)} (Venda: R$ ${saleValue.toFixed(2)}, Comissão afiliado: R$ ${affiliateCommissionAmount.toFixed(2)})`,
    );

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

  /**
   * Processa comissão de afiliação para o indicador
   * Retorna o valor da comissão processada
   */
  private async processAffiliateCommission(
    product: any,
    seller: any,
    saleAmount: any,
  ): Promise<{ commissionAmount: number } | null> {
    try {
      // Verifica se o produto tem afiliação habilitada
      if (!product.affiliateEnabled || !product.affiliateCommission) {
        this.logger.log('Produto sem afiliação habilitada');
        return null;
      }

      // Busca o vendedor (produtor que vendeu)
      const sellerUser = await this.prisma.user.findUnique({
        where: { userId: seller.userId },
        select: {
          id: true,
          userId: true,
          name: true,
          email: true,
          indicadorRef: true,
          codeRef: true,
        },
      });

      // Verifica se o vendedor tem um indicador
      if (!sellerUser?.indicadorRef) {
        this.logger.log('Vendedor não tem indicador');
        return null;
      }

      // Busca o indicador
      const indicador = await this.prisma.user.findUnique({
        where: { codeRef: sellerUser.indicadorRef },
        select: {
          id: true,
          userId: true,
          name: true,
          email: true,
          saldo: true,
        },
      });

      if (!indicador) {
        this.logger.log('Indicador não encontrado');
        return null;
      }

      // Calcula comissão
      const saleValue = parseFloat(saleAmount.toString());
      const commissionRate = parseFloat(product.affiliateCommission.toString());
      const commissionAmount = (saleValue * commissionRate) / 100;

      this.logger.log(
        `Calculando comissão: Venda R$ ${saleValue} x ${commissionRate}% = R$ ${commissionAmount}`,
      );

      // Adiciona comissão ao saldo do indicador
      await this.prisma.user.update({
        where: { id: indicador.id },
        data: {
          saldo: {
            increment: commissionAmount,
          },
        },
      });

      // Atualiza estatísticas de referral
      await this.prisma.referral.update({
        where: { userId: indicador.userId },
        data: {
          totalEarnings: {
            increment: commissionAmount,
          },
        },
      });

      // Registra a venda de referral
      const referral = await this.prisma.referral.findUnique({
        where: { userId: indicador.userId },
      });

      if (referral) {
        await this.prisma.referralSale.create({
          data: {
            referralId: referral.id,
            producerName: sellerUser.name,
            producerEmail: sellerUser.email,
            origin: product.name,
            saleValue: saleValue,
            commission: commissionAmount,
          },
        });
      }

      this.logger.log(
        `Comissão de R$ ${commissionAmount} creditada para ${indicador.name} (${indicador.email})`,
      );

      return { commissionAmount };
    } catch (error) {
      this.logger.error('Erro ao processar comissão de afiliação:', error);
      // Não lança erro para não bloquear a compra
      return null;
    }
  }

  /**
   * Busca dados salvos do usuário para preencher checkout automaticamente
   */
  async getUserSavedData(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        telefone: true,
        cpfCnpj: true,
      },
    });

    if (!user) {
      return null;
    }

    // Retorna dados formatados para o checkout
    return {
      clienteNome: user.name || '',
      clienteEmail: user.email || '',
      clienteTelefone: user.telefone || '',
      clienteCpf: user.cpfCnpj || '',
      hasSavedData: !!(user.name && user.email && user.telefone && user.cpfCnpj),
    };
  }
}
