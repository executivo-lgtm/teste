import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

export type CodeType = 'email' | 'phone' | 'password_reset' | 'security';
export type Channel = 'email' | 'whatsapp' | 'sms';

@Injectable()
export class CodeService {
  private readonly logger = new Logger(CodeService.name);
  private readonly CODE_EXPIRATION_MINUTES = 10;
  private readonly MAX_ATTEMPTS = 5;
  private readonly BLOCK_DURATION_HOURS = 12;

  constructor(private prisma: PrismaService) {}

  /**
   * Gera um código de 6 dígitos
   * Requirements: 3.1
   */
  generateCode(): string {
    // Gera número aleatório de 6 dígitos (100000 a 999999)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    return code;
  }

  /**
   * Cria e armazena um código de verificação no banco
   * Requirements: 3.1, 9.2
   */
  async createVerificationCode(
    userId: number,
    type: CodeType,
    channel: Channel,
  ): Promise<string> {
    const code = this.generateCode();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.CODE_EXPIRATION_MINUTES);

    await this.prisma.verificationCode.create({
      data: {
        userId,
        code,
        type,
        channel,
        expiresAt,
      },
    });

    this.logger.log(`Código gerado para usuário ${userId}, tipo ${type}, canal ${channel}`);
    return code;
  }

  /**
   * Envia código por e-mail
   * Requirements: 9.2
   */
  async sendCodeByEmail(email: string, code: string): Promise<void> {
    // TODO: Integrar com serviço de e-mail real (Tarefa 14.1)
    this.logger.log(`[MOCK] Enviando código ${code} para e-mail ${email}`);
    
    // Simula envio de e-mail
    console.log(`
      ========================================
      📧 E-MAIL DE VERIFICAÇÃO
      ========================================
      Para: ${email}
      Assunto: Seu código de verificação Plenna
      
      Seu código de verificação é: ${code}
      
      Este código expira em ${this.CODE_EXPIRATION_MINUTES} minutos.
      ========================================
    `);
  }

  /**
   * Envia código por WhatsApp
   * Requirements: 9.2
   */
  async sendCodeByWhatsApp(phone: string, code: string): Promise<void> {
    // TODO: Integrar com Twilio/AWS SNS (Tarefa 14.2)
    this.logger.log(`[MOCK] Enviando código ${code} para WhatsApp ${phone}`);
    
    // Simula envio de WhatsApp
    console.log(`
      ========================================
      📱 MENSAGEM WHATSAPP
      ========================================
      Para: ${phone}
      
      Plenna: Seu código de verificação é ${code}
      
      Válido por ${this.CODE_EXPIRATION_MINUTES} minutos.
      ========================================
    `);
  }

  /**
   * Envia código por SMS
   * Requirements: 9.2
   */
  async sendCodeBySMS(phone: string, code: string): Promise<void> {
    // TODO: Integrar com Twilio/AWS SNS (Tarefa 14.2)
    this.logger.log(`[MOCK] Enviando código ${code} para SMS ${phone}`);
    
    // Simula envio de SMS
    console.log(`
      ========================================
      💬 SMS
      ========================================
      Para: ${phone}
      
      Plenna: Código ${code}
      Válido por ${this.CODE_EXPIRATION_MINUTES} min.
      ========================================
    `);
  }

  /**
   * Envia código pelo canal especificado
   * Requirements: 9.1, 9.2
   */
  async sendCode(
    contact: string,
    code: string,
    channel: Channel,
  ): Promise<void> {
    switch (channel) {
      case 'email':
        await this.sendCodeByEmail(contact, code);
        break;
      case 'whatsapp':
        await this.sendCodeByWhatsApp(contact, code);
        break;
      case 'sms':
        await this.sendCodeBySMS(contact, code);
        break;
      default:
        throw new Error(`Canal inválido: ${channel}`);
    }
  }

  /**
   * Verifica se um código é válido
   * Requirements: 3.2, 3.3
   */
  async verifyCode(
    userId: number,
    code: string,
    type: CodeType,
  ): Promise<boolean> {
    const verificationCode = await this.prisma.verificationCode.findFirst({
      where: {
        userId,
        code,
        type,
        verifiedAt: null, // Ainda não foi verificado
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!verificationCode) {
      return false; // Código não encontrado
    }

    // Verifica se o código expirou
    if (this.isCodeExpired(verificationCode.createdAt)) {
      return false; // Código expirado
    }

    // Marca o código como verificado
    await this.prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { verifiedAt: new Date() },
    });

    this.logger.log(`Código verificado para usuário ${userId}, tipo ${type}`);
    return true;
  }

  /**
   * Verifica se um código expirou
   * Requirements: 3.4
   */
  isCodeExpired(createdAt: Date): boolean {
    const now = new Date();
    const expirationTime = new Date(createdAt);
    expirationTime.setMinutes(expirationTime.getMinutes() + this.CODE_EXPIRATION_MINUTES);
    
    return now > expirationTime;
  }

  /**
   * Incrementa o contador de tentativas de um usuário
   * Requirements: 3.5
   */
  async incrementAttempts(userId: number, type: CodeType): Promise<number> {
    const latestCode = await this.prisma.verificationCode.findFirst({
      where: {
        userId,
        type,
        verifiedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!latestCode) {
      return 0;
    }

    const updated = await this.prisma.verificationCode.update({
      where: { id: latestCode.id },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    this.logger.log(`Tentativas incrementadas para usuário ${userId}, tipo ${type}: ${updated.attempts}`);
    return updated.attempts;
  }

  /**
   * Verifica se um usuário está bloqueado por excesso de tentativas
   * Requirements: 3.5
   */
  async isUserBlocked(userId: number, type: CodeType): Promise<boolean> {
    const recentCodes = await this.prisma.verificationCode.findMany({
      where: {
        userId,
        type,
        createdAt: {
          gte: new Date(Date.now() - this.BLOCK_DURATION_HOURS * 60 * 60 * 1000),
        },
      },
    });

    // Soma todas as tentativas nas últimas 12 horas
    const totalAttempts = recentCodes.reduce((sum, code) => sum + code.attempts, 0);

    const isBlocked = totalAttempts >= this.MAX_ATTEMPTS;
    
    if (isBlocked) {
      this.logger.warn(`Usuário ${userId} bloqueado por excesso de tentativas (${totalAttempts}/${this.MAX_ATTEMPTS})`);
    }

    return isBlocked;
  }

  /**
   * Obtém o código mais recente de um usuário
   */
  async getLatestCode(userId: number, type: CodeType) {
    return await this.prisma.verificationCode.findFirst({
      where: {
        userId,
        type,
        verifiedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Verifica se pode reenviar código (cooldown de 30 segundos)
   * Requirements: 9.3
   */
  async canResendCode(userId: number, type: CodeType): Promise<boolean> {
    const latestCode = await this.getLatestCode(userId, type);
    
    if (!latestCode) {
      return true; // Não há código anterior, pode enviar
    }

    const now = new Date();
    const cooldownSeconds = 30;
    const timeSinceLastCode = (now.getTime() - new Date(latestCode.createdAt).getTime()) / 1000;

    return timeSinceLastCode >= cooldownSeconds;
  }

  /**
   * Mascara um contato para exibição (segurança)
   * Requirements: 9.5
   */
  maskContact(contact: string, type: 'email' | 'phone'): string {
    if (type === 'email') {
      const [username, domain] = contact.split('@');
      if (username.length <= 2) {
        return `${username[0]}***@${domain}`;
      }
      return `${username.slice(0, 2)}***@${domain}`;
    } else {
      // Telefone: mostra apenas os últimos 4 dígitos
      const cleanPhone = contact.replace(/\D/g, '');
      return `***${cleanPhone.slice(-4)}`;
    }
  }
}
