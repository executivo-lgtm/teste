import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: any, userId: string) {
    return this.prisma.product.create({
      data: {
        ...createProductDto,
        userId,
        price: parseFloat(createProductDto.price),
        affiliateCommission: parseFloat(createProductDto.affiliateCommission || 0),
        affiliateRecurringCommission: parseFloat(createProductDto.affiliateRecurringCommission || 0)
      }
    });
  }

  async findAll(userId: string) {
    return this.prisma.product.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        partners: true,
        affiliates: { include: { user: { select: { name: true, email: true } } } }
      }
    });
  }

  async findPublicProduct(userId: string, productId: number) {
    const product = await this.prisma.product.findFirst({
      where: { 
        id: productId,
        userId,
        status: 'active'
      }
    });

    if (!product) {
      throw new Error('Produto não encontrado');
    }

    const seller = await this.prisma.user.findUnique({
      where: { userId },
      select: { name: true, email: true }
    });

    return { product, seller };
  }

  async getMarketplace(currentUserId: number) {
    // Busca todos os produtos ativos, exceto os que o usuário já comprou
    const products = await this.prisma.product.findMany({
      where: {
        status: 'active',
        // Exclui produtos que o usuário já tem acesso
        NOT: {
          productAccess: {
            some: {
              userId: currentUserId,
            },
          },
        },
      },
      select: {
        id: true,
        userId: true,
        name: true,
        description: true,
        category: true,
        price: true,
        image: true,
        salesUrl: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Converte Decimal para número
    return products.map((product) => ({
      ...product,
      price: Number(product.price),
    }));
  }

  async update(id: number, updateProductDto: any, userId: string) {
    // Verifica se o produto pertence ao usuário
    const product = await this.prisma.product.findFirst({
      where: { id, userId },
    });

    if (!product) {
      throw new Error('Produto não encontrado ou você não tem permissão para editá-lo');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...updateProductDto,
        price: parseFloat(updateProductDto.price),
        affiliateCommission: parseFloat(updateProductDto.affiliateCommission || 0),
        affiliateRecurringCommission: parseFloat(updateProductDto.affiliateRecurringCommission || 0),
      },
    });
  }
}