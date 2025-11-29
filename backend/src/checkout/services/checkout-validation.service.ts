import { Injectable } from '@nestjs/common';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface CheckoutData {
  clienteNome: string;
  clienteEmail: string;
  clienteCpf: string;
  clienteTelefone: string;
  productId: number;
  valor: number;
}

@Injectable()
export class CheckoutValidationService {
  /**
   * Valida CPF brasileiro com verificação de dígitos
   * Requirements: 8.2
   */
  validateCpf(cpf: string): ValidationResult {
    const errors: string[] = [];

    if (!cpf || cpf.trim() === '') {
      errors.push('CPF é obrigatório');
      return { isValid: false, errors };
    }

    // Remove caracteres não numéricos
    const cleanCpf = cpf.replace(/\D/g, '');

    // Verifica se tem 11 dígitos
    if (cleanCpf.length !== 11) {
      errors.push('CPF deve conter 11 dígitos');
      return { isValid: false, errors };
    }

    // Verifica se todos os dígitos são iguais (CPF inválido)
    if (/^(\d)\1{10}$/.test(cleanCpf)) {
      errors.push('CPF inválido');
      return { isValid: false, errors };
    }

    // Valida primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCpf.charAt(i)) * (10 - i);
    }
    let remainder = 11 - (sum % 11);
    const digit1 = remainder >= 10 ? 0 : remainder;

    if (digit1 !== parseInt(cleanCpf.charAt(9))) {
      errors.push('CPF inválido');
      return { isValid: false, errors };
    }

    // Valida segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCpf.charAt(i)) * (11 - i);
    }
    remainder = 11 - (sum % 11);
    const digit2 = remainder >= 10 ? 0 : remainder;

    if (digit2 !== parseInt(cleanCpf.charAt(10))) {
      errors.push('CPF inválido');
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Valida nome completo (mínimo 2 palavras)
   * Requirements: 8.4
   */
  validateFullName(name: string): ValidationResult {
    const errors: string[] = [];

    if (!name || name.trim() === '') {
      errors.push('Nome completo é obrigatório');
      return { isValid: false, errors };
    }

    // Remove espaços extras e divide em palavras
    const words = name.trim().split(/\s+/);

    // Verifica se tem pelo menos 2 palavras (nome e sobrenome)
    if (words.length < 2) {
      errors.push('Informe nome e sobrenome');
      return { isValid: false, errors };
    }

    // Verifica se cada palavra tem pelo menos 2 caracteres
    const hasShortWord = words.some(word => word.length < 2);
    if (hasShortWord) {
      errors.push('Nome e sobrenome devem ter pelo menos 2 caracteres cada');
      return { isValid: false, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * Valida todos os dados do checkout
   * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
   */
  validateCheckoutData(data: CheckoutData): ValidationResult {
    const errors: string[] = [];

    // Valida nome completo
    const nameValidation = this.validateFullName(data.clienteNome);
    if (!nameValidation.isValid) {
      errors.push(...nameValidation.errors);
    }

    // Valida email (usando regex simples)
    if (!data.clienteEmail || data.clienteEmail.trim() === '') {
      errors.push('E-mail é obrigatório');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.clienteEmail)) {
      errors.push('Digite um e-mail válido');
    }

    // Valida CPF
    const cpfValidation = this.validateCpf(data.clienteCpf);
    if (!cpfValidation.isValid) {
      errors.push(...cpfValidation.errors);
    }

    // Valida telefone (formato brasileiro)
    if (!data.clienteTelefone || data.clienteTelefone.trim() === '') {
      errors.push('Telefone é obrigatório');
    } else {
      const cleanPhone = data.clienteTelefone.replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        errors.push('Telefone deve ter DDD e número completo');
      }
    }

    // Valida productId
    if (!data.productId || data.productId <= 0) {
      errors.push('Produto inválido');
    }

    // Valida valor
    if (!data.valor || data.valor <= 0) {
      errors.push('Valor inválido');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Formata CPF para exibição (XXX.XXX.XXX-XX)
   */
  formatCpf(cpf: string): string {
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) {
      return cpf;
    }
    return cleanCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Formata telefone para exibição ((XX) XXXXX-XXXX)
   */
  formatPhone(phone: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length === 11) {
      return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleanPhone.length === 10) {
      return cleanPhone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return phone;
  }
}
