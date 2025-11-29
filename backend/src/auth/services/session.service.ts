import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

export type Panel = 'student' | 'producer';

export interface Session {
  id: string;
  userId: number;
  token: string;
  panel: Panel;
  lastAccessAt: Date;
  expiresAt: Date;
  createdAt: Date;
}

export interface SessionPayload {
  userId: number;
  panel: Panel;
  sessionId: string;
}

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly SESSION_DURATION_HOURS = 24 * 7; // 7 dias

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Cria uma nova sessão para o usuário
   * Requirements: 10.1
   */
  async createSession(userId: number, panel: Panel): Promise<Session> {
    const sessionId = uuidv4();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.SESSION_DURATION_HOURS * 60 * 60 * 1000);

    // Cria payload do JWT
    const payload: SessionPayload = {
      userId,
      panel,
      sessionId,
    };

    // Gera token JWT
    const token = this.jwtService.sign(payload);

    const session = await this.prisma.session.create({
      data: {
        id: sessionId,
        userId,
        token,
        panel,
        expiresAt,
      },
    });

    this.logger.log(`Sessão criada para usuário ${userId}, painel ${panel}`);
    return session as Session;
  }

  /**
   * Obtém uma sessão pelo ID
   * Requirements: 10.2
   */
  async getSession(sessionId: string): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
    });

    return session as Session | null;
  }

  /**
   * Obtém uma sessão pelo token JWT
   * Requirements: 10.2
   */
  async getSessionByToken(token: string): Promise<Session | null> {
    try {
      // Verifica e decodifica o token
      const payload = this.jwtService.verify<SessionPayload>(token);

      // Busca a sessão no banco
      const session = await this.getSession(payload.sessionId);

      if (!session) {
        return null;
      }

      // Verifica se a sessão expirou
      if (this.isSessionExpired(session)) {
        await this.deleteSession(session.id);
        return null;
      }

      return session;
    } catch (error) {
      this.logger.warn(`Token inválido ou expirado: ${error.message}`);
      return null;
    }
  }

  /**
   * Atualiza o lastAccessAt de uma sessão
   * Requirements: 10.2
   */
  async updateSession(
    sessionId: string,
    data: Partial<Omit<Session, 'id' | 'userId' | 'createdAt'>>,
  ): Promise<Session> {
    const session = await this.prisma.session.update({
      where: { id: sessionId },
      data,
    });

    return session as Session;
  }

  /**
   * Atualiza o lastAccessAt de uma sessão (para manter sessão ativa)
   * Requirements: 10.2
   */
  async touchSession(sessionId: string): Promise<void> {
    await this.updateSession(sessionId, {
      lastAccessAt: new Date(),
    });
  }

  /**
   * Deleta uma sessão (logout)
   * Requirements: 10.4
   */
  async deleteSession(sessionId: string): Promise<void> {
    await this.prisma.session.delete({
      where: { id: sessionId },
    });

    this.logger.log(`Sessão ${sessionId} deletada`);
  }

  /**
   * Deleta todas as sessões de um usuário
   * Requirements: 10.4
   */
  async deleteAllUserSessions(userId: number): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { userId },
    });

    this.logger.log(`Todas as sessões do usuário ${userId} foram deletadas`);
  }

  /**
   * Verifica se uma sessão expirou
   * Requirements: 10.5
   */
  isSessionExpired(session: Session): boolean {
    const now = new Date();
    return now > session.expiresAt;
  }

  /**
   * Valida um token JWT e retorna o payload
   */
  validateToken(token: string): SessionPayload | null {
    try {
      return this.jwtService.verify<SessionPayload>(token);
    } catch (error) {
      this.logger.warn(`Token inválido: ${error.message}`);
      return null;
    }
  }

  /**
   * Obtém todas as sessões ativas de um usuário
   */
  async getUserSessions(userId: number): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      where: { userId },
      orderBy: { lastAccessAt: 'desc' },
    });

    // Filtra sessões expiradas
    return sessions.filter(session => !this.isSessionExpired(session as Session)) as Session[];
  }

  /**
   * Limpa sessões expiradas do banco (job de limpeza)
   */
  async cleanExpiredSessions(): Promise<number> {
    const result = await this.prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    this.logger.log(`${result.count} sessões expiradas foram removidas`);
    return result.count;
  }

  /**
   * Renova uma sessão (estende o tempo de expiração)
   */
  async renewSession(sessionId: string): Promise<Session> {
    const newExpiresAt = new Date();
    newExpiresAt.setHours(newExpiresAt.getHours() + this.SESSION_DURATION_HOURS);

    return await this.updateSession(sessionId, {
      expiresAt: newExpiresAt,
      lastAccessAt: new Date(),
    });
  }

  /**
   * Troca o painel de uma sessão existente
   * Requirements: 6.3
   */
  async switchPanel(sessionId: string, newPanel: Panel): Promise<Session> {
    return await this.updateSession(sessionId, {
      panel: newPanel,
      lastAccessAt: new Date(),
    });
  }
}
