import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../common/prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto, referralCode?: string) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const userId = `USR${Date.now()}`;
    const clienteId = `CLI${Date.now()}`;
    
    // Gera código de referência único para o novo usuário
    const codeRef = `REF${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // Verifica se há código de indicação válido
    let indicadorRef = null;
    if (referralCode) {
      const indicador = await this.prisma.user.findUnique({
        where: { codeRef: referralCode },
      });
      
      if (indicador) {
        indicadorRef = referralCode;
        
        // Atualiza contador de indicações do indicador
        await this.prisma.referral.upsert({
          where: { userId: indicador.userId },
          create: {
            userId: indicador.userId,
            referralLink: referralCode,
            totalReferrals: 1,
            totalEarnings: 0,
          },
          update: {
            totalReferrals: { increment: 1 },
          },
        });
      }
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        userId,
        clienteId,
        telefone: dto.telefone,
        cpfCnpj: dto.cpfCnpj,
        hasPassword: true,
        purchaseOrigin: indicadorRef ? true : false, // Se veio de indicação = comprador
        permission: indicadorRef ? 'buyer' : 'producer', // Indicado = buyer, sem indicação = producer
        accountStatus: 'ACTIVE', // Já ativo
        status: true,
        codeRef, // Código de referência do novo usuário
        indicadorRef, // Código do indicador (se houver)
      },
    });

    // Cria registro de referral para o novo usuário
    await this.prisma.referral.create({
      data: {
        userId: user.userId,
        referralLink: codeRef,
        totalReferrals: 0,
        totalEarnings: 0,
      },
    });

    const token = this.jwt.sign({ sub: user.id, userId: user.userId });
    return { user: this.sanitizeUser(user), token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.login }, { username: dto.login }] },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Verifica se a conta tem senha
    if (!user.hasPassword) {
      // Retorna informação especial para contas sem senha
      return {
        requiresPasswordSetup: true,
        userId: user.id,
        email: user.email,
        message: 'Esta conta foi criada através de uma compra e ainda não possui senha. Por favor, defina uma senha ou use o link mágico enviado por email.',
      };
    }

    // Login normal com senha
    if (!(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.banido) throw new UnauthorizedException('Usuário banido');
    if (!user.status) throw new UnauthorizedException('Conta não ativada');

    const token = this.jwt.sign({ sub: user.id, userId: user.userId });
    return { user: this.sanitizeUser(user), token };
  }

  /**
   * Cria conta automaticamente a partir de uma compra
   * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5
   */
  async createAccountFromPurchase(purchaseData: {
    name: string;
    email: string;
    phone?: string;
    cpf?: string;
  }) {
    // Verifica se email já existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: purchaseData.email },
    });

    if (existingUser) {
      // Reutiliza conta existente
      return existingUser;
    }

    // Cria nova conta
    const userId = `USR${Date.now()}`;
    const clienteId = `CLI${Date.now()}`;

    const user = await this.prisma.user.create({
      data: {
        name: purchaseData.name,
        email: purchaseData.email,
        password: '', // Sem senha inicialmente
        userId,
        clienteId,
        telefone: purchaseData.phone,
        cpfCnpj: purchaseData.cpf,
        hasPassword: false,
        purchaseOrigin: true,
        accountStatus: 'ACTIVE',
        status: true,
      },
    });

    // Cria registro de cadastro pendente
    await this.prisma.pendingRegistration.create({
      data: {
        email: purchaseData.email,
        phone: purchaseData.phone,
        source: 'purchase',
        sourceId: user.id.toString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 dias
      },
    });

    return user;
  }

  /**
   * Define a primeira senha para contas sem senha
   * Requirements: 6.3
   */
  async setFirstPassword(userId: number, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    if (user.hasPassword) {
      throw new UnauthorizedException('Esta conta já possui senha');
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Atualiza usuário
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        hasPassword: true,
      },
    });

    // Gera token de autenticação
    const token = this.jwt.sign({ sub: updatedUser.id, userId: updatedUser.userId });

    return {
      user: this.sanitizeUser(updatedUser),
      token,
      message: 'Senha definida com sucesso',
    };
  }

  /**
   * Verifica se uma conta tem senha
   * Requirements: 6.1, 6.2
   */
  async checkHasPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        hasPassword: true,
        purchaseOrigin: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    return {
      hasPassword: user.hasPassword,
      purchaseOrigin: user.purchaseOrigin,
      requiresPasswordSetup: !user.hasPassword,
    };
  }

  /**
   * Gera um magic link para login sem senha
   * Requirements: 6.2
   */
  async generateMagicLink(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    if (!user.hasPassword) {
      // Gera token temporário válido por 1 hora
      const magicToken = this.jwt.sign(
        { sub: user.id, userId: user.userId, type: 'magic_link' },
        { expiresIn: '1h' },
      );

      return {
        magicToken,
        expiresIn: 3600, // 1 hora em segundos
        message: 'Magic link gerado com sucesso',
      };
    }

    throw new UnauthorizedException('Esta conta já possui senha. Use o login normal.');
  }

  /**
   * Faz login usando magic link
   * Requirements: 6.2
   */
  async loginWithMagicLink(magicToken: string) {
    try {
      const decoded = this.jwt.verify(magicToken);

      if (decoded.type !== 'magic_link') {
        throw new UnauthorizedException('Token inválido');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: decoded.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      // Gera novo token de sessão
      const token = this.jwt.sign({ sub: user.id, userId: user.userId });

      return {
        user: this.sanitizeUser(user),
        token,
      };
    } catch (error) {
      throw new UnauthorizedException('Magic link inválido ou expirado');
    }
  }

  private sanitizeUser(user: any) {
    const { password, ...result } = user;
    return result;
  }
}
