import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BuyersService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async listBuyers(producerId: number) {
    console.log('🔍 Buscando compradores para produtor ID:', producerId);

    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true, name: true },
    });

    console.log('👤 Produtor encontrado:', producer);

    if (!producer?.userId) {
      console.log('❌ Produtor não encontrado ou sem userId');
      return [];
    }

    console.log('🔍 Buscando compradores com produtos do userId:', producer.userId);

    const buyers = await this.prisma.user.findMany({
      where: {
        purchases: {
          some: {
            product: {
              userId: producer.userId,
            },
          },
        },
      },
      select: {
        id: true,
        userId: true,
        name: true,
        email: true,
        cpfCnpj: true,
        telefone: true,
        hasPassword: true,
        status: true,
        accountStatus: true,
        createdAt: true,
        lastLoginAt: true,
        purchases: {
          where: {
            product: {
              userId: producer.userId,
            },
          },
          select: {
            id: true,
            amount: true,
            purchaseDate: true,
            status: true,
            paymentMethod: true,
            product: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            purchaseDate: 'desc',
          },
        },
        productAccess: {
          where: {
            product: {
              userId: producer.userId,
            },
          },
          select: {
            productId: true,
            grantedAt: true,
            expiresAt: true,
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('✅ Total de compradores encontrados:', buyers.length);
    buyers.forEach((buyer) => {
      console.log(`  - ${buyer.name} (${buyer.email})`);
    });

    // Converte valores Decimal para número
    const buyersWithNumbers = buyers.map((buyer) => ({
      ...buyer,
      purchases: buyer.purchases?.map((purchase) => ({
        ...purchase,
        amount: Number(purchase.amount),
      })),
    }));

    return buyersWithNumbers;
  }

  async getBuyerDetails(producerId: number, buyerId: number) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    const buyer = await this.prisma.user.findFirst({
      where: {
        id: buyerId,
        purchases: {
          some: {
            product: {
              userId: producer.userId,
            },
          },
        },
      },
      select: {
        id: true,
        userId: true,
        clienteId: true,
        name: true,
        email: true,
        cpfCnpj: true,
        telefone: true,
        hasPassword: true,
        status: true,
        accountStatus: true,
        createdAt: true,
        lastLoginAt: true,
        cep: true,
        rua: true,
        cidade: true,
        estado: true,
        bairro: true,
        numeroResidencia: true,
        complemento: true,
        purchases: {
          where: {
            product: {
              userId: producer.userId,
            },
          },
          select: {
            id: true,
            amount: true,
            purchaseDate: true,
            status: true,
            paymentMethod: true,
            paymentGateway: true,
            product: {
              select: {
                id: true,
                name: true,
                image: true,
                category: true,
              },
            },
          },
          orderBy: {
            purchaseDate: 'desc',
          },
        },
        productAccess: {
          where: {
            product: {
              userId: producer.userId,
            },
          },
          select: {
            productId: true,
            grantedAt: true,
            expiresAt: true,
            product: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!buyer) {
      throw new NotFoundException('Comprador não encontrado');
    }

    // Converte valores Decimal para número
    const buyerWithNumbers = {
      ...buyer,
      purchases: buyer.purchases?.map((purchase) => ({
        ...purchase,
        amount: Number(purchase.amount),
      })),
    };

    return buyerWithNumbers;
  }

  async generateMagicLink(producerId: number, buyerId: number) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    const buyer = await this.prisma.user.findFirst({
      where: {
        id: buyerId,
        purchases: {
          some: {
            product: {
              userId: producer.userId,
            },
          },
        },
      },
    });

    if (!buyer) {
      throw new NotFoundException('Comprador não encontrado');
    }

    // Gera token temporário válido por 24 horas
    const magicToken = this.jwt.sign(
      { sub: buyer.id, userId: buyer.userId, type: 'magic_link' },
      { expiresIn: '24h' },
    );

    const magicLink = `${process.env.FRONTEND_URL}/auth/magic-login?token=${magicToken}`;

    return {
      magicToken,
      magicLink,
      expiresIn: 86400, // 24 horas em segundos
      message: 'Magic link gerado com sucesso',
    };
  }

  async setPassword(producerId: number, buyerId: number, password: string) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    const buyer = await this.prisma.user.findFirst({
      where: {
        id: buyerId,
        purchases: {
          some: {
            product: {
              userId: producer.userId,
            },
          },
        },
      },
    });

    if (!buyer) {
      throw new NotFoundException('Comprador não encontrado');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.prisma.user.update({
      where: { id: buyerId },
      data: {
        password: hashedPassword,
        hasPassword: true,
      },
    });

    return { success: true, message: 'Senha definida com sucesso' };
  }

  async toggleStatus(producerId: number, buyerId: number) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    const buyer = await this.prisma.user.findFirst({
      where: {
        id: buyerId,
        purchases: {
          some: {
            product: {
              userId: producer.userId,
            },
          },
        },
      },
    });

    if (!buyer) {
      throw new NotFoundException('Comprador não encontrado');
    }

    await this.prisma.user.update({
      where: { id: buyerId },
      data: {
        status: !buyer.status,
      },
    });

    return { success: true, status: !buyer.status };
  }

  async revokeAccess(producerId: number, buyerId: number, productId: number) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    const access = await this.prisma.productAccess.findFirst({
      where: {
        userId: buyerId,
        productId: productId,
        product: {
          userId: producer.userId,
        },
      },
    });

    if (!access) {
      throw new NotFoundException('Acesso não encontrado');
    }

    await this.prisma.productAccess.delete({
      where: { id: access.id },
    });

    return { success: true, message: 'Acesso revogado com sucesso' };
  }

  async grantAccess(producerId: number, buyerId: number, productId: number) {
    // Busca o userId do produtor
    const producer = await this.prisma.user.findUnique({
      where: { id: producerId },
      select: { userId: true },
    });

    if (!producer?.userId) {
      throw new NotFoundException('Produtor não encontrado');
    }

    // Verifica se o produto pertence ao produtor
    const product = await this.prisma.product.findFirst({
      where: {
        id: productId,
        userId: producer.userId,
      },
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    // Verifica se já tem acesso
    const existingAccess = await this.prisma.productAccess.findFirst({
      where: {
        userId: buyerId,
        productId: productId,
      },
    });

    if (existingAccess) {
      return { success: true, message: 'Usuário já possui acesso a este produto' };
    }

    // Cria acesso
    await this.prisma.productAccess.create({
      data: {
        userId: buyerId,
        productId: productId,
        purchaseId: null, // Acesso manual, sem compra
        grantedAt: new Date(),
        expiresAt: null,
      },
    });

    return { success: true, message: 'Acesso concedido com sucesso' };
  }
}
