import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByUserId(userId: string) {
    return this.prisma.user.findUnique({ where: { userId } });
  }

  async updateProfile(userId: string, data: any) {
    return this.prisma.user.update({
      where: { userId },
      data,
    });
  }

  async getBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { saldo: true },
    });
    return { balance: Number(user?.saldo || 0) };
  }

  async updateBalance(userId: string, amount: number) {
    return this.prisma.user.update({
      where: { userId },
      data: { saldo: { increment: amount } },
    });
  }

  async getIndicados(userId: string) {
    // Busca o código de referência do usuário
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { codeRef: true },
    });

    if (!user?.codeRef) {
      return [];
    }

    // Busca todos os usuários indicados por este código
    const indicados = await this.prisma.user.findMany({
      where: {
        indicadorRef: user.codeRef,
      },
      select: {
        id: true,
        userId: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        permission: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return indicados;
  }

  async getReferralStats(userId: string) {
    // Busca o referral do usuário
    const referral = await this.prisma.referral.findUnique({
      where: { userId },
      include: {
        referralSales: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!referral) {
      return {
        sales: [],
        totalEarnings: 0,
      };
    }

    // Formata as vendas para o frontend
    const sales = referral.referralSales.map((sale) => ({
      id: sale.id,
      date: sale.createdAt,
      producer: {
        name: sale.producerName,
        email: sale.producerEmail,
      },
      origin: sale.origin,
      saleValue: Number(sale.saleValue),
      commission: Number(sale.commission),
    }));

    return {
      sales,
      totalEarnings: Number(referral.totalEarnings),
    };
  }
}
