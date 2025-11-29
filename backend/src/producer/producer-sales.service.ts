import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ProducerSalesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Lista vendas dos produtos do produtor
   * Requirements: 7.1, 7.2
   */
  async getProducerSales(userId: string, filters?: { status?: string }) {
    // Busca produtos do produtor
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Busca purchases dos produtos
    const whereClause: any = {
      productId: { in: productIds },
    };

    if (filters?.status) {
      whereClause.status = filters.status;
    }

    const purchases = await this.prisma.purchase.findMany({
      where: whereClause,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        order: {
          select: {
            id: true,
            clienteNome: true,
            clienteEmail: true,
            clienteCpf: true,
            clienteTelefone: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: { purchaseDate: 'desc' },
    });

    return purchases.map((purchase) => ({
      id: purchase.id,
      product: purchase.product,
      buyer: {
        name: purchase.order.clienteNome,
        email: purchase.order.clienteEmail,
        cpf: purchase.order.clienteCpf,
        phone: purchase.order.clienteTelefone,
      },
      amount: purchase.amount,
      paymentMethod: purchase.paymentMethod,
      paymentGateway: purchase.paymentGateway,
      status: purchase.status,
      purchaseDate: purchase.purchaseDate,
      orderStatus: purchase.order.status,
    }));
  }

  /**
   * Retorna detalhes de uma venda específica
   * Requirements: 7.4
   */
  async getSaleDetails(userId: string, purchaseId: string) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id: purchaseId },
      include: {
        product: {
          include: {
            user: {
              select: {
                id: true,
                userId: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            telefone: true,
            cpfCnpj: true,
          },
        },
        order: true,
        productAccess: true,
      },
    });

    if (!purchase) {
      return null;
    }

    // Verifica se o produtor é dono do produto
    if (purchase.product.user.userId !== userId) {
      return null;
    }

    return {
      id: purchase.id,
      product: {
        id: purchase.product.id,
        name: purchase.product.name,
        price: purchase.product.price,
      },
      buyer: {
        id: purchase.user.id,
        name: purchase.user.name,
        email: purchase.user.email,
        phone: purchase.user.telefone,
        cpf: purchase.user.cpfCnpj,
      },
      order: purchase.order,
      amount: purchase.amount,
      paymentMethod: purchase.paymentMethod,
      paymentGateway: purchase.paymentGateway,
      status: purchase.status,
      purchaseDate: purchase.purchaseDate,
      productAccess: purchase.productAccess,
    };
  }

  /**
   * Retorna métricas e estatísticas de vendas
   * Requirements: 7.5
   */
  async getSalesStats(userId: string) {
    // Busca produtos do produtor
    const products = await this.prisma.product.findMany({
      where: { userId },
      select: { id: true },
    });

    const productIds = products.map((p) => p.id);

    // Busca todas as purchases
    const purchases = await this.prisma.purchase.findMany({
      where: { productId: { in: productIds } },
    });

    // Calcula métricas
    const totalSales = purchases.length;
    const completedSales = purchases.filter((p) => p.status === 'completed').length;
    const pendingSales = purchases.filter((p) => p.status === 'pending').length;
    const failedSales = purchases.filter((p) => p.status === 'failed').length;

    const totalRevenue = purchases
      .filter((p) => p.status === 'completed')
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

    // Vendas por produto
    const salesByProduct = productIds.map((productId) => {
      const productPurchases = purchases.filter((p) => p.productId === productId);
      const revenue = productPurchases
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

      return {
        productId,
        totalSales: productPurchases.length,
        completedSales: productPurchases.filter((p) => p.status === 'completed').length,
        revenue,
      };
    });

    return {
      totalSales,
      completedSales,
      pendingSales,
      failedSales,
      totalRevenue,
      salesByProduct,
    };
  }

  /**
   * Filtra vendas por status
   * Requirements: 7.3
   */
  async filterByStatus(userId: string, status: string) {
    return this.getProducerSales(userId, { status });
  }
}
