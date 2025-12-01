import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getOverview(userId: string) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Total de vendas
    const totalSales = await this.prisma.purchase.count({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
    });

    // Receita total
    const sales = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
      select: { amount: true },
    });

    const totalRevenue = sales.reduce(
      (sum, sale) => sum + parseFloat(sale.amount.toString()),
      0,
    );

    // Total de compradores únicos
    const uniqueBuyers = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
      distinct: ['userId'],
      select: { userId: true },
    });

    // Afiliados ativos (indicados que criaram produtos)
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { codeRef: true },
    });

    const affiliates = await this.prisma.user.count({
      where: {
        indicadorRef: user.codeRef,
      },
    });

    return {
      sales: {
        value: totalRevenue,
        count: totalSales,
      },
      subscriptions: {
        value: 0,
        count: 0,
      },
      affiliates: {
        value: affiliates,
        count: affiliates,
      },
      engagement: {
        value: uniqueBuyers.length,
        count: uniqueBuyers.length,
      },
    };
  }

  async getTopProducts(userId: string, limit: number) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true, name: true },
    });

    const productStats = await Promise.all(
      products.map(async (product) => {
        const sales = await this.prisma.purchase.findMany({
          where: {
            productId: product.id,
            status: 'completed',
          },
          select: { amount: true },
        });

        const revenue = sales.reduce(
          (sum, sale) => sum + parseFloat(sale.amount.toString()),
          0,
        );

        return {
          id: product.id,
          name: product.name,
          sales: sales.length,
          revenue,
          growth: 0, // Pode calcular comparando com período anterior
        };
      }),
    );

    // Ordena por receita e pega os top
    return productStats
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  async getRecentActivity(userId: string) {
    // Busca produtos do usuário
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true, name: true },
    });

    const productIds = products.map((p) => p.id);

    // Busca vendas recentes
    const recentSales = await this.prisma.purchase.findMany({
      where: {
        productId: { in: productIds },
        status: 'completed',
      },
      include: {
        product: {
          select: { name: true },
        },
        user: {
          select: { name: true },
        },
      },
      orderBy: { purchaseDate: 'desc' },
      take: 10,
    });

    return recentSales.map((sale) => ({
      id: sale.id,
      description: `${sale.user.name} comprou ${sale.product.name}`,
      date: sale.purchaseDate,
      value: `R$ ${parseFloat(sale.amount.toString()).toFixed(2)}`,
      icon: 'ShoppingCartIcon',
    }));
  }

  async getChartData(
    userId: string, 
    period: string,
    productId?: string,
    category?: string
  ) {
    // Busca produtos do usuário
    let productIds: number[];
    
    if (productId) {
      // Se um produto específico foi selecionado
      productIds = [parseInt(productId)];
    } else {
      // Busca todos os produtos do usuário
      const products = await this.prisma.product.findMany({
        where: { userId },
        select: { id: true },
      });
      productIds = products.map((p) => p.id);
    }

    // Define período
    let months: number;
    switch (period) {
      case '7d':
        months = 1;
        break;
      case '30d':
        months = 1;
        break;
      case '90d':
        months = 3;
        break;
      case '12m':
        months = 12;
        break;
      default:
        months = 12;
    }

    const data = [];
    const today = new Date();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const nextDate = new Date(date.getFullYear(), date.getMonth() + 1, 1);

      // Monta where condition
      const whereCondition: any = {
        productId: { in: productIds },
        status: 'completed',
        purchaseDate: {
          gte: date,
          lt: nextDate,
        },
      };

      // Vendas do mês
      const monthSales = await this.prisma.purchase.findMany({
        where: whereCondition,
        select: { amount: true, userId: true },
      });

      const revenue = monthSales.reduce(
        (sum, sale) => sum + parseFloat(sale.amount.toString()),
        0,
      );

      // Conta usuários únicos
      const uniqueUsers = new Set(monthSales.map(s => s.userId)).size;
      
      // Calcula conversão (vendas / usuários únicos)
      const conversion = uniqueUsers > 0 ? (monthSales.length / uniqueUsers) * 100 : 0;

      data.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short' }),
        sales: monthSales.length,
        revenue,
        users: uniqueUsers,
        conversion: parseFloat(conversion.toFixed(2)),
      });
    }

    return data;
  }
}
