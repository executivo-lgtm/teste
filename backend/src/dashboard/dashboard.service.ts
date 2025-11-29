import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Obter métricas principais do produtor
   * Requirements: 1.1, 10.4
   */
  async getProducerMetrics(userId: string) {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Vendas hoje
    const salesToday = await this.prisma.checkoutOrder.count({
      where: {
        checkout: { userId },
        status: 'completed',
        createdAt: { gte: startOfDay },
      },
    });

    // Receita mensal
    const monthlyOrders = await this.prisma.checkoutOrder.findMany({
      where: {
        checkout: { userId },
        status: 'completed',
        createdAt: { gte: startOfMonth },
      },
      select: { valor: true },
    });
    const monthlyRevenue = monthlyOrders.reduce(
      (sum, order) => sum + Number(order.valor),
      0,
    );

    // Produtos ativos
    const activeProducts = await this.prisma.product.count({
      where: {
        userId,
        status: 'active',
      },
    });

    // Alunos ativos (compradores únicos com acesso ativo)
    const activeStudents = await this.prisma.checkoutOrder.groupBy({
      by: ['clienteEmail'],
      where: {
        checkout: { userId },
        status: 'completed',
      },
    });

    return {
      salesToday,
      monthlyRevenue,
      activeProducts,
      activeStudents: activeStudents.length,
    };
  }

  /**
   * Obter vendas recentes
   * Requirements: 1.2
   */
  async getRecentSales(userId: string, limit: number = 5) {
    const orders = await this.prisma.checkoutOrder.findMany({
      where: {
        checkout: { userId },
      },
      include: {
        checkout: {
          select: {
            id: true,
            produtoName: true,
            produtoImage: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return orders.map((order) => ({
      id: order.id,
      product: {
        id: order.checkout.id,
        name: order.checkout.produtoName,
        image: order.checkout.produtoImage,
      },
      buyer: {
        name: order.clienteNome,
        email: order.clienteEmail,
      },
      amount: Number(order.valor),
      status: order.status,
      purchaseDate: order.createdAt,
    }));
  }

  /**
   * Obter produtos mais vendidos
   * Requirements: 1.4
   */
  async getTopProducts(userId: string, limit: number = 3) {
    // Agrupar vendas por produto
    const salesByProduct = await this.prisma.checkoutOrder.groupBy({
      by: ['checkoutId'],
      where: {
        checkout: { userId },
        status: 'completed',
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: limit,
    });

    // Buscar detalhes dos produtos
    const topProducts = await Promise.all(
      salesByProduct.map(async (sale) => {
        const checkout = await this.prisma.checkoutBuild.findUnique({
          where: { id: sale.checkoutId },
          select: {
            id: true,
            produtoName: true,
            produtoImage: true,
          },
        });

        return {
          id: checkout?.id,
          name: checkout?.produtoName,
          image: checkout?.produtoImage,
          salesCount: sale._count.id,
        };
      }),
    );

    return topProducts;
  }

  /**
   * Obter dados para gráfico de vendas
   * Requirements: 1.1 (placeholder)
   */
  async getSalesChart(userId: string, period: 'week' | 'month' = 'month') {
    const now = new Date();
    const daysBack = period === 'week' ? 7 : 30;
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - daysBack);

    // Buscar vendas no período
    const orders = await this.prisma.checkoutOrder.findMany({
      where: {
        checkout: { userId },
        status: 'completed',
        createdAt: { gte: startDate },
      },
      select: {
        createdAt: true,
        valor: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Agrupar por dia
    const salesByDay = new Map<string, number>();
    
    for (let i = 0; i < daysBack; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateKey = date.toISOString().split('T')[0];
      salesByDay.set(dateKey, 0);
    }

    orders.forEach((order) => {
      const dateKey = order.createdAt.toISOString().split('T')[0];
      const currentValue = salesByDay.get(dateKey) || 0;
      salesByDay.set(dateKey, currentValue + Number(order.valor));
    });

    // Converter para array
    const chartData = Array.from(salesByDay.entries()).map(([date, value]) => ({
      date,
      value,
    }));

    return {
      period,
      data: chartData,
    };
  }
}
