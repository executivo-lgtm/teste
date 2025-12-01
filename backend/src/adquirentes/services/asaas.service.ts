import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class AsaasService {
  private readonly logger = new Logger(AsaasService.name);
  private readonly baseUrl = 'https://www.asaas.com/api/v3';

  constructor(private prisma: PrismaService) {}

  /**
   * Busca ou cria um customer no Asaas
   */
  async getOrCreateCustomer(data: {
    name: string;
    email: string;
    cpfCnpj: string;
    phone?: string;
    apiKey: string;
  }): Promise<{ success: boolean; customerId?: string; error?: string }> {
    try {
      // 1. Buscar customer existente por CPF/CNPJ
      const searchResponse = await axios.get(
        `${this.baseUrl}/customers`,
        {
          params: {
            cpfCnpj: data.cpfCnpj,
          },
          headers: {
            'access_token': data.apiKey,
          },
        }
      );

      // Se encontrou, retorna o ID
      if (searchResponse.data.data && searchResponse.data.data.length > 0) {
        const existingCustomer = searchResponse.data.data[0];
        this.logger.log(`Customer existente encontrado: ${existingCustomer.id}`);
        return {
          success: true,
          customerId: existingCustomer.id,
        };
      }

      // 2. Se não encontrou, criar novo customer
      this.logger.log(`Criando novo customer no Asaas para CPF: ${data.cpfCnpj}`);
      
      const createResponse = await axios.post(
        `${this.baseUrl}/customers`,
        {
          name: data.name,
          email: data.email,
          cpfCnpj: data.cpfCnpj,
          mobilePhone: data.phone,
        },
        {
          headers: {
            'access_token': data.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      this.logger.log(`Customer criado no Asaas: ${createResponse.data.id}`);
      
      return {
        success: true,
        customerId: createResponse.data.id,
      };
    } catch (error) {
      this.logger.error('Erro ao buscar/criar customer no Asaas:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.errors?.[0]?.description || 'Erro ao criar customer',
      };
    }
  }

  async createPixPayment(data: {
    value: number;
    description: string;
    externalReference: string;
    customerName: string;
    customerEmail: string;
    customerCpf: string;
    customerPhone?: string;
    apiKey: string;
  }) {
    try {
      // 1. Buscar ou criar customer no Asaas
      const customerResult = await this.getOrCreateCustomer({
        name: data.customerName,
        email: data.customerEmail,
        cpfCnpj: data.customerCpf,
        phone: data.customerPhone,
        apiKey: data.apiKey,
      });

      if (!customerResult.success || !customerResult.customerId) {
        return {
          success: false,
          error: customerResult.error || 'Erro ao criar customer',
        };
      }

      // 2. Criar cobrança PIX vinculada ao customer
      const response = await axios.post(
        `${this.baseUrl}/payments`,
        {
          customer: customerResult.customerId,
          billingType: 'PIX',
          value: data.value,
          description: data.description,
          externalReference: data.externalReference,
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +1 dia
        },
        {
          headers: {
            'access_token': data.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      const paymentId = response.data.id;
      this.logger.log(`Cobrança criada no Asaas: ${paymentId}`);

      // 3. Buscar QR Code do PIX (pode levar alguns segundos para gerar)
      let pixData = null;
      let attempts = 0;
      const maxAttempts = 5;

      while (!pixData && attempts < maxAttempts) {
        try {
          const pixResponse = await axios.get(
            `${this.baseUrl}/payments/${paymentId}/pixQrCode`,
            {
              headers: { 'access_token': data.apiKey },
            }
          );

          if (pixResponse.data.payload && pixResponse.data.encodedImage) {
            pixData = {
              payload: pixResponse.data.payload,
              encodedImage: pixResponse.data.encodedImage,
            };
            this.logger.log(`QR Code PIX obtido com sucesso`);
          } else {
            // Aguardar 1 segundo antes de tentar novamente
            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts++;
          }
        } catch (error) {
          this.logger.warn(`Tentativa ${attempts + 1} de obter QR Code falhou`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          attempts++;
        }
      }

      if (!pixData) {
        this.logger.error('Não foi possível obter o QR Code do PIX após várias tentativas');
        return {
          success: false,
          error: 'QR Code PIX não disponível. Tente novamente em alguns segundos.',
        };
      }

      return {
        success: true,
        paymentId: paymentId,
        customerId: customerResult.customerId,
        pixCode: pixData.payload,
        qrCodeImage: `data:image/png;base64,${pixData.encodedImage}`,
        expiresAt: response.data.dueDate,
      };
    } catch (error) {
      this.logger.error('Erro ao criar pagamento PIX no Asaas:', error.response?.data);
      return {
        success: false,
        error: error.response?.data?.errors?.[0]?.description || 'Erro interno',
      };
    }
  }

  async checkPaymentStatus(paymentId: string, apiKey: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/payments/${paymentId}`, {
        headers: { 'access_token': apiKey },
      });

      return {
        success: true,
        status: response.data.status,
        paid: response.data.status === 'RECEIVED',
      };
    } catch (error) {
      this.logger.error('Erro ao consultar status no Asaas:', error.response?.data);
      return { success: false };
    }
  }

  async createPixTransfer(data: {
    value: number;
    pixKey: string;
    description: string;
    apiKey: string;
  }) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transfers`,
        {
          value: data.value,
          pixAddressKey: data.pixKey,
          description: data.description,
        },
        {
          headers: {
            'access_token': data.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        transferId: response.data.id,
        status: response.data.status,
      };
    } catch (error) {
      this.logger.error('Erro ao criar transferência PIX no Asaas:', error.response?.data);
      return { success: false, error: error.response?.data?.errors?.[0]?.description || 'Erro interno' };
    }
  }
}