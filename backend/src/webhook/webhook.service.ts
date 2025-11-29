import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { PurchaseService } from '../checkout/services/purchase.service';
import * as crypto from 'crypto';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private prisma: PrismaService,
    private purchaseService: PurchaseService,
  ) {}

  /**
   * Processa webhook do Asaas
   * Requirements: 5.1, 5.3, 5.4, 5.5
   */
  async processAsaasWebhook(payload: any, signature?: string) {
    try {
      this.logger.log('Webhook Asaas recebido');
      this.logger.debug(JSON.stringify(payload, null, 2));

      // Valida assinatura se fornecida
      if (signature) {
        const isValid = await this.validateAsaasSignature(payload, signature);
        if (!isValid) {
          this.logger.error('Assinatura inválida do webhook Asaas');
          throw new BadRequestException('Assinatura inválida');
        }
      }

      const { event, payment } = payload;

      if (!payment || !payment.externalReference) {
        this.logger.warn('Webhook sem externalReference');
        return { success: false, message: 'ExternalReference não encontrado' };
      }

      const orderId = parseInt(payment.externalReference);

      // Processa evento baseado no tipo
      switch (event) {
        case 'PAYMENT_RECEIVED':
        case 'PAYMENT_CONFIRMED':
          await this.handlePaymentApproved(orderId, payload);
          break;

        case 'PAYMENT_OVERDUE':
        case 'PAYMENT_DELETED':
          await this.handlePaymentFailed(orderId, payload);
          break;

        default:
          this.logger.log(`Evento não processado: ${event}`);
      }

      return { success: true };
    } catch (error) {
      this.logger.error('Erro ao processar webhook Asaas', error.stack);
      throw error;
    }
  }

  /**
   * Processa webhook do Pagarme
   * Requirements: 5.2, 5.3, 5.4, 5.5
   */
  async processPagarmeWebhook(payload: any, signature?: string) {
    try {
      this.logger.log('Webhook Pagarme recebido');
      this.logger.debug(JSON.stringify(payload, null, 2));

      // Valida assinatura se fornecida
      if (signature) {
        const isValid = await this.validatePagarmeSignature(payload, signature);
        if (!isValid) {
          this.logger.error('Assinatura inválida do webhook Pagarme');
          throw new BadRequestException('Assinatura inválida');
        }
      }

      const { type, data } = payload;

      if (!data || !data.code) {
        this.logger.warn('Webhook sem código de referência');
        return { success: false, message: 'Código de referência não encontrado' };
      }

      // Busca order pelo código de pagamento
      const order = await this.prisma.checkoutOrder.findFirst({
        where: { paymentCode: data.code },
      });

      if (!order) {
        this.logger.warn(`Order não encontrada para código: ${data.code}`);
        return { success: false, message: 'Order não encontrada' };
      }

      // Processa evento baseado no tipo
      switch (type) {
        case 'order.paid':
        case 'charge.paid':
          await this.handlePaymentApproved(order.id, payload);
          break;

        case 'order.payment_failed':
        case 'charge.refunded':
          await this.handlePaymentFailed(order.id, payload);
          break;

        default:
          this.logger.log(`Evento não processado: ${type}`);
      }

      return { success: true };
    } catch (error) {
      this.logger.error('Erro ao processar webhook Pagarme', error.stack);
      throw error;
    }
  }

  /**
   * Valida assinatura do webhook Asaas
   * Requirements: 5.1
   */
  private async validateAsaasSignature(payload: any, signature: string): Promise<boolean> {
    try {
      // Busca configuração do Asaas
      const adquirente = await this.prisma.adquirente.findFirst({
        where: { referencia: 'asaas', status: true },
      });

      if (!adquirente || !adquirente.config) {
        this.logger.warn('Configuração Asaas não encontrada');
        return false;
      }

      const config = adquirente.config as any;
      const webhookSecret = config.webhookSecret || config.webhook_secret;

      if (!webhookSecret) {
        this.logger.warn('Webhook secret não configurado para Asaas');
        return true; // Permite sem validação se não configurado
      }

      // Gera hash esperado
      const payloadString = JSON.stringify(payload);
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(payloadString)
        .digest('hex');

      return signature === expectedSignature;
    } catch (error) {
      this.logger.error('Erro ao validar assinatura Asaas', error.stack);
      return false;
    }
  }

  /**
   * Valida assinatura do webhook Pagarme
   * Requirements: 5.2
   */
  private async validatePagarmeSignature(payload: any, signature: string): Promise<boolean> {
    try {
      // Busca configuração do Pagarme
      const adquirente = await this.prisma.adquirente.findFirst({
        where: { referencia: 'pagarme', status: true },
      });

      if (!adquirente || !adquirente.config) {
        this.logger.warn('Configuração Pagarme não encontrada');
        return false;
      }

      const config = adquirente.config as any;
      const webhookSecret = config.webhookSecret || config.webhook_secret;

      if (!webhookSecret) {
        this.logger.warn('Webhook secret não configurado para Pagarme');
        return true; // Permite sem validação se não configurado
      }

      // Gera hash esperado
      const payloadString = JSON.stringify(payload);
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(payloadString)
        .digest('hex');

      return signature === expectedSignature;
    } catch (error) {
      this.logger.error('Erro ao validar assinatura Pagarme', error.stack);
      return false;
    }
  }

  /**
   * Processa pagamento aprovado
   * Requirements: 5.3
   */
  private async handlePaymentApproved(orderId: number, webhookData: any) {
    try {
      this.logger.log(`Processando pagamento aprovado para order ${orderId}`);

      // Verifica se order já foi processada
      const order = await this.prisma.checkoutOrder.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        this.logger.warn(`Order ${orderId} não encontrada`);
        return;
      }

      if (order.status === 'completed') {
        this.logger.log(`Order ${orderId} já foi processada`);
        return;
      }

      // Confirma pagamento e vincula produto
      await this.purchaseService.confirmPayment(orderId, webhookData);

      this.logger.log(`Pagamento aprovado processado com sucesso para order ${orderId}`);
    } catch (error) {
      this.logger.error(`Erro ao processar pagamento aprovado para order ${orderId}`, error.stack);
      throw error;
    }
  }

  /**
   * Processa pagamento falho
   * Requirements: 5.4
   */
  private async handlePaymentFailed(orderId: number, webhookData: any) {
    try {
      this.logger.log(`Processando pagamento falho para order ${orderId}`);

      // Atualiza status da order
      await this.prisma.checkoutOrder.update({
        where: { id: orderId },
        data: { status: 'failed' },
      });

      this.logger.log(`Pagamento falho processado para order ${orderId}`);
    } catch (error) {
      this.logger.error(`Erro ao processar pagamento falho para order ${orderId}`, error.stack);
      throw error;
    }
  }
}
