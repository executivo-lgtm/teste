import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class FinancialService {
  constructor(private prisma: PrismaService) {}

  /**
   * Obter saldo do produtor
   * Requirements: 6.1, 6.5
   */
  async getBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: {
        saldo: true,
        valorSaquePendente: true,
      },
    });

    if (!user) {
      throw new BadRequestException('Usuário não encontrado');
    }

    // Calcular saldo pendente (vendas não liberadas ainda)
    const pendingOrders = await this.prisma.checkoutOrder.findMany({
      where: {
        checkout: { userId },
        status: 'pending',
      },
      select: { valor: true },
    });

    const pendingBalance = pendingOrders.reduce(
      (sum, order) => sum + Number(order.valor),
      0,
    );

    // Calcular total de vendas
    const completedOrders = await this.prisma.checkoutOrder.findMany({
      where: {
        checkout: { userId },
        status: 'completed',
      },
      select: { valor: true },
    });

    const totalSales = completedOrders.reduce(
      (sum, order) => sum + Number(order.valor),
      0,
    );

    return {
      available: user.saldo, // Saldo disponível para saque
      pending: pendingBalance, // Vendas pendentes de confirmação
      withdrawalPending: Number(user.valorSaquePendente), // Saques solicitados
      totalSales, // Total de vendas confirmadas
    };
  }

  /**
   * Listar transações do produtor
   * Requirements: 6.2
   */
  async getTransactions(
    userId: string,
    filters?: {
      type?: string;
      status?: number;
      startDate?: Date;
      endDate?: Date;
    },
  ) {
    const where: any = { userId };

    if (filters?.status !== undefined) {
      where.status = filters.status;
    }

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100, // Limitar a 100 transações
    });

    return transactions.map((t) => ({
      id: t.id,
      amount: Number(t.price),
      status: t.status,
      reference: t.reference,
      date: t.createdAt,
    }));
  }

  /**
   * Solicitar saque
   * Requirements: 6.3
   */
  async requestWithdrawal(
    userId: string,
    data: {
      amount: number;
      pixKey?: string;
      pixKeyType?: string;
    },
  ) {
    // Verificar saldo disponível
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { saldo: true },
    });

    if (!user) {
      throw new BadRequestException('Usuário não encontrado');
    }

    if (user.saldo < data.amount) {
      throw new BadRequestException('Saldo insuficiente');
    }

    // Calcular taxa de saque (exemplo: 2%)
    const taxaCashOut = data.amount * 0.02;
    const valorLiquido = data.amount - taxaCashOut;

    // Criar solicitação de saque
    const withdrawal = await this.prisma.solicitacaoCashOut.create({
      data: {
        userId,
        valor: data.amount,
        valorLiquido,
        taxaCashOut,
        status: 'pending',
        tipoChave: data.pixKeyType || 'cpf',
        chave: data.pixKey || '',
      },
    });

    // Atualizar saldo pendente
    await this.prisma.user.update({
      where: { userId },
      data: {
        valorSaquePendente: {
          increment: data.amount,
        },
        saldo: {
          decrement: data.amount,
        },
      },
    });

    // Criar transação
    await this.prisma.transaction.create({
      data: {
        userId,
        price: data.amount,
        status: 0, // pending
        reference: `Saque ${withdrawal.id}`,
      },
    });

    return {
      id: withdrawal.id,
      amount: Number(withdrawal.valor),
      netAmount: Number(withdrawal.valorLiquido),
      fee: Number(withdrawal.taxaCashOut),
      status: withdrawal.status,
      createdAt: withdrawal.createdAt,
    };
  }

  /**
   * Listar saques do produtor
   * Requirements: 6.4
   */
  async getWithdrawals(userId: string) {
    const withdrawals = await this.prisma.solicitacaoCashOut.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return withdrawals.map((w) => ({
      id: w.id,
      amount: Number(w.valor),
      netAmount: Number(w.valorLiquido),
      fee: Number(w.taxaCashOut),
      status: w.status,
      pixKey: w.chave,
      pixKeyType: w.tipoChave,
      createdAt: w.createdAt,
      processedAt: w.dataPagamento,
    }));
  }

  /**
   * Processar saque (admin)
   * Requirements: 6.4
   */
  async processWithdrawal(withdrawalId: number, approved: boolean) {
    const withdrawal = await this.prisma.solicitacaoCashOut.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new BadRequestException('Saque não encontrado');
    }

    if (withdrawal.status !== 'pending') {
      throw new BadRequestException('Saque já foi processado');
    }

    const newStatus = approved ? 'approved' : 'rejected';

    // Atualizar status do saque
    await this.prisma.solicitacaoCashOut.update({
      where: { id: withdrawalId },
      data: { 
        status: newStatus,
        dataPagamento: approved ? new Date() : null,
      },
    });

    // Se rejeitado, devolver saldo
    if (!approved) {
      await this.prisma.user.update({
        where: { userId: withdrawal.userId },
        data: {
          valorSaquePendente: {
            decrement: Number(withdrawal.valor),
          },
          saldo: {
            increment: Number(withdrawal.valor),
          },
        },
      });
    } else {
      // Se aprovado, apenas decrementar saldo pendente
      await this.prisma.user.update({
        where: { userId: withdrawal.userId },
        data: {
          valorSaquePendente: {
            decrement: Number(withdrawal.valor),
          },
          valorSacado: {
            increment: Number(withdrawal.valor),
          },
        },
      });
    }

    // Atualizar transação
    await this.prisma.transaction.updateMany({
      where: {
        userId: withdrawal.userId,
        reference: `Saque ${withdrawalId}`,
        status: 0,
      },
      data: { status: approved ? 1 : 2 }, // 1 = approved, 2 = rejected
    });

    return {
      id: withdrawal.id,
      status: newStatus,
    };
  }
}
