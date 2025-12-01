import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(userId: string) {
    // Busca usuário
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { id: true, saldo: true },
    });

    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Data de hoje (início e fim)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Início do mês
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Vendas de hoje
    const todaySales = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
        purchaseDate: {
          gte: today,
          lt: tomorrow,
        },
      },
      select: { amount: true },
    });

    const todayReceived = todaySales.reduce(
      (sum, sale) => sum + parseFloat(sale.amount.toString()),
      0,
    );

    // Vendas do mês
    const monthSalesCount = await this.prisma.purchase.count({
      where: {
        productId: { in: productIds },
        status: 'completed',
        purchaseDate: {
          gte: startOfMonth,
        },
      },
    });

    // Saques de hoje (se houver tabela de saques)
    const todayWithdrawals = await this.prisma.solicitacaoCashOut.findMany({
      where: {
        userId,
        dataSolicitacao: {
          gte: today,
          lt: tomorrow,
        },
      },
      select: { valor: true },
    });

    const todayWithdrawn = todayWithdrawals.reduce(
      (sum, withdrawal) => sum + parseFloat(withdrawal.valor.toString()),
      0,
    );

    return {
      balance: parseFloat(user.saldo.toString()),
      todayReceived,
      todayWithdrawn,
      monthSales: monthSalesCount,
    };
  }

  async getRecentSales(userId: string) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true, name: true },
    });

    const productIds = products.map((p) => p.id);

    // Busca vendas recentes
    const sales = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
      include: {
        product: {
          select: { name: true },
        },
        user: {
          select: { name: true, email: true },
        },
      },
      orderBy: { purchaseDate: 'desc' },
      take: 10,
    });

    return sales.map((sale) => ({
      id: sale.id,
      type: 'deposit',
      description: `Venda: ${sale.product.name}`,
      amount: parseFloat(sale.amount.toString()),
      status: sale.status,
      createdAt: sale.purchaseDate,
      customerName: sale.user.name,
      customerEmail: sale.user.email,
    }));
  }

  async getChartData(userId: string) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Últimos 7 dias
    const days = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      // Vendas do dia
      const daySales = await this.prisma.purchase.findMany({
        where: {
          productId: { in: productIds },
          status: 'completed',
          purchaseDate: {
            gte: date,
            lt: nextDate,
          },
        },
        select: { amount: true },
      });

      const total = daySales.reduce(
        (sum, sale) => sum + parseFloat(sale.amount.toString()),
        0,
      );

      days.push({
        date: date.toISOString().split('T')[0],
        revenue: total,
        sales: daySales.length,
      });
    }

    return { days };
  }

  async getPaymentMethods(userId: string) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Busca todas as vendas completadas
    const sales = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
      select: { paymentMethod: true },
    });

    // Conta por método de pagamento
    const methodCounts = sales.reduce((acc, sale) => {
      const method = sale.paymentMethod || 'pix';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = sales.length || 1; // Evita divisão por zero

    // Calcula percentuais
    const methods = Object.entries(methodCounts).map(([method, count]) => ({
      method,
      count,
      percentage: Math.round((count / total) * 100),
    }));

    return methods;
  }
}
