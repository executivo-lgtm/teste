import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class StudentService {
  constructor(private prisma: PrismaService) {}

  /**
   * Lista todos os produtos que o aluno tem acesso
   * Requirements: 4.1, 4.2
   */
  async getStudentProducts(userId: number) {
    const productAccess = await this.prisma.productAccess.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        purchase: {
          select: {
            purchaseDate: true,
            amount: true,
            status: true,
          },
        },
      },
      orderBy: { grantedAt: 'desc' },
    });

    return productAccess.map((access) => ({
      id: access.product.id,
      name: access.product.name,
      description: access.product.description,
      image: access.product.image,
      category: access.product.category,
      producer: {
        id: access.product.user.id,
        name: access.product.user.name,
      },
      purchaseDate: access.purchase.purchaseDate,
      amount: access.purchase.amount,
      grantedAt: access.grantedAt,
      expiresAt: access.expiresAt,
    }));
  }

  /**
   * Verifica se o aluno tem acesso a um produto específico
   * Requirements: 4.2
   */
  async checkProductAccess(userId: number, productId: number): Promise<boolean> {
    const access = await this.prisma.productAccess.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (!access) {
      return false;
    }

    // Verifica se o acesso expirou
    if (access.expiresAt && access.expiresAt < new Date()) {
      return false;
    }

    return true;
  }

  /**
   * Retorna o conteúdo de um produto (se o aluno tiver acesso)
   * Requirements: 4.2, 4.3
   */
  async getProductContent(userId: number, productId: number) {
    // Verifica acesso
    const hasAccess = await this.checkProductAccess(userId, productId);

    if (!hasAccess) {
      throw new ForbiddenException('Você não tem acesso a este produto');
    }

    // Busca o produto completo
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      image: product.image,
      salesUrl: product.salesUrl,
      producer: product.user,
      // Aqui você pode adicionar mais campos específicos do conteúdo
      // como módulos, aulas, materiais, etc.
    };
  }

  /**
   * Busca detalhes de um produto específico do aluno
   * Requirements: 4.2
   */
  async getStudentProduct(userId: number, productId: number) {
    const access = await this.prisma.productAccess.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      include: {
        product: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
        purchase: {
          select: {
            purchaseDate: true,
            amount: true,
            status: true,
            paymentMethod: true,
          },
        },
      },
    });

    if (!access) {
      throw new NotFoundException('Produto não encontrado ou você não tem acesso');
    }

    return {
      id: access.product.id,
      name: access.product.name,
      description: access.product.description,
      image: access.product.image,
      category: access.product.category,
      salesUrl: access.product.salesUrl,
      producer: access.product.user,
      purchase: {
        date: access.purchase.purchaseDate,
        amount: access.purchase.amount,
        status: access.purchase.status,
        paymentMethod: access.purchase.paymentMethod,
      },
      access: {
        grantedAt: access.grantedAt,
        expiresAt: access.expiresAt,
      },
    };
  }
}
