import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

@Injectable()
export class ValidationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Valida formato de e-mail
   * Requirements: 8.1
   */
  validateEmail(email: string): ValidationResult {
    const errors: string[] = [];

    if (!email || email.trim() === '') {
      errors.push('E-mail é obrigatório');
      return { isValid: false, errors };
    }

    // Regex para validar e-mail: deve ter @ e domínio válido
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      errors.push('Digite um e-mail válido');
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Valida formato de telefone brasileiro
   * Requirements: 8.2
   */
  validatePhone(phone: string): ValidationResult {
    const errors: string[] = [];

    if (!phone || phone.trim() === '') {
      errors.push('Telefone é obrigatório');
      return { isValid: false, errors };
    }

    // Remove caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');

    // Valida formato brasileiro: código país (55) + DDD (2 dígitos) + número (8 ou 9 dígitos)
    // Exemplos válidos: 5511999999999, 11999999999, (11) 99999-9999
    const phoneRegex = /^(?:55)?(?:\d{2})(?:\d{8,9})$/;

    if (!phoneRegex.test(cleanPhone)) {
      errors.push('Digite um telefone válido');
      return { isValid: false, errors };
    }

    // Verifica se tem pelo menos 10 dígitos (DDD + número)
    if (cleanPhone.length < 10) {
      errors.push('Telefone deve ter DDD e número completo');
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Valida complexidade de senha
   * Requirements: 8.3
   */
  validatePassword(password: string): ValidationResult {
    const errors: string[] = [];

    if (!password || password.trim() === '') {
      errors.push('Senha é obrigatória');
      return { isValid: false, errors };
    }

    // Mínimo 8 caracteres
    if (password.length < 8) {
      errors.push('Senha deve ter no mínimo 8 caracteres');
    }

    // Pelo menos uma letra maiúscula
    if (!/[A-Z]/.test(password)) {
      errors.push('Senha deve conter pelo menos uma letra maiúscula');
    }

    // Pelo menos uma letra minúscula
    if (!/[a-z]/.test(password)) {
      errors.push('Senha deve conter pelo menos uma letra minúscula');
    }

    // Pelo menos um número
    if (!/[0-9]/.test(password)) {
      errors.push('Senha deve conter pelo menos um número');
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Valida se confirmação de senha é idêntica
   * Requirements: 8.4
   */
  validatePasswordConfirmation(password: string, confirmPassword: string): ValidationResult {
    const errors: string[] = [];

    if (password !== confirmPassword) {
      errors.push('As senhas digitadas não conferem');
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Verifica se e-mail já existe (conta ativa ou pendente)
   * Requirements: 7.1
   */
  async checkEmailUniqueness(email: string): Promise<boolean> {
    // Verifica em usuários ativos
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return false; // E-mail já existe
    }

    // Verifica em cadastros pendentes
    const pendingRegistration = await this.prisma.pendingRegistration.findUnique({
      where: { email },
    });
    
    if (pendingRegistration) {
      return false; // E-mail já existe em cadastro pendente
    }

    return true; // E-mail disponível
  }

  /**
   * Verifica se telefone já está vinculado a outra conta
   * Requirements: 7.2
   */
  async checkPhoneUniqueness(phone: string): Promise<boolean> {
    // Remove caracteres não numéricos para comparação
    const cleanPhone = phone.replace(/\D/g, '');

    // Busca usuários com telefone similar
    const existingUser = await this.prisma.user.findFirst({
      where: {
        telefone: {
          contains: cleanPhone.slice(-9), // Últimos 9 dígitos (número sem DDD)
        },
      },
    });

    if (existingUser) {
      return false; // Telefone já vinculado
    }

    return true; // Telefone disponível
  }

  /**
   * Valida todos os campos de um formulário de registro
   */
  async validateRegistrationData(data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }): Promise<ValidationResult> {
    const errors: string[] = [];

    // Valida nome
    if (!data.fullName || data.fullName.trim() === '') {
      errors.push('Nome completo é obrigatório');
    }

    // Valida e-mail
    const emailValidation = this.validateEmail(data.email);
    if (!emailValidation.isValid) {
      errors.push(...emailValidation.errors);
    } else {
      // Verifica unicidade
      const emailUnique = await this.checkEmailUniqueness(data.email);
      if (!emailUnique) {
        errors.push('Este e-mail já está cadastrado');
      }
    }

    // Valida telefone
    const phoneValidation = this.validatePhone(data.phone);
    if (!phoneValidation.isValid) {
      errors.push(...phoneValidation.errors);
    } else {
      // Verifica unicidade
      const phoneUnique = await this.checkPhoneUniqueness(data.phone);
      if (!phoneUnique) {
        errors.push('Este telefone já está vinculado a outra conta');
      }
    }

    // Valida senha
    const passwordValidation = this.validatePassword(data.password);
    if (!passwordValidation.isValid) {
      errors.push(...passwordValidation.errors);
    }

    // Valida confirmação de senha
    const confirmValidation = this.validatePasswordConfirmation(
      data.password,
      data.confirmPassword,
    );
    if (!confirmValidation.isValid) {
      errors.push(...confirmValidation.errors);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
