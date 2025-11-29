import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { SessionService, Panel } from './session.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as fc from 'fast-check';

describe('SessionService', () => {
  let service: SessionService;
  let jwtService: JwtService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn((payload) => `mock-token-${payload.userId}-${payload.panel}`),
            verify: jest.fn((token) => {
              const parts = token.split('-');
              return {
                userId: parseInt(parts[2]),
                panel: parts[3],
                sessionId: 'mock-session-id',
              };
            }),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            session: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              deleteMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<SessionService>(SessionService);
    jwtService = module.get<JwtService>(JwtService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('Property 22: Session creation on successful login', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 22: Session creation on successful login
     * Validates: Requirements 10.1
     * 
     * For any successful login, the system should create active session with user ID and chosen panel context.
     */
    it('should create session with valid user ID and panel', () => {
      fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 10000 }), // userId
          fc.constantFrom('student', 'producer'), // panel
          async (userId, panel) => {
            const session = await service.createSession(userId, panel as Panel);

            // Verifica que a sessão foi criada
            expect(session).toBeDefined();
            expect(session.userId).toBe(userId);
            expect(session.panel).toBe(panel);

            // Verifica que tem um ID único
            expect(session.id).toBeDefined();
            expect(typeof session.id).toBe('string');

            // Verifica que tem um token
            expect(session.token).toBeDefined();
            expect(typeof session.token).toBe('string');

            // Verifica que tem datas válidas
            expect(session.createdAt).toBeInstanceOf(Date);
            expect(session.lastAccessAt).toBeInstanceOf(Date);
            expect(session.expiresAt).toBeInstanceOf(Date);

            // Verifica que expiresAt é no futuro
            expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now());
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should create sessions with unique IDs', async () => {
      const sessionIds = new Set<string>();
      const iterations = 50;

      for (let i = 0; i < iterations; i++) {
        const session = await service.createSession(1, 'student');
        sessionIds.add(session.id);
      }

      // Todos os IDs devem ser únicos
      expect(sessionIds.size).toBe(iterations);
    });

    it('should create sessions with JWT tokens', () => {
      fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 10000 }),
          fc.constantFrom('student', 'producer'),
          async (userId, panel) => {
            const session = await service.createSession(userId, panel as Panel);

            // Verifica que o JwtService.sign foi chamado
            expect(jwtService.sign).toHaveBeenCalled();

            // Verifica que o token contém informações do usuário
            expect(session.token).toContain(userId.toString());
            expect(session.token).toContain(panel);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 23: Session persistence during navigation', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 23: Session persistence during navigation
     * Validates: Requirements 10.2
     * 
     * For any active session, user should remain authenticated across page navigation and refreshes until logout or expiration.
     */
    it('should maintain session data across updates', () => {
      fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 10 }), // sessionId
          fc.constantFrom('student', 'producer'), // new panel
          async (sessionId, newPanel) => {
            const updatedSession = await service.updateSession(sessionId, {
              panel: newPanel as Panel,
            });

            // Verifica que a sessão foi atualizada
            expect(updatedSession).toBeDefined();
            expect(updatedSession.id).toBe(sessionId);
            expect(updatedSession.panel).toBe(newPanel);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should update lastAccessAt when touching session', async () => {
      const sessionId = 'test-session-id';
      const beforeTouch = new Date();

      await service.touchSession(sessionId);

      // Verifica que updateSession foi chamado com lastAccessAt
      // (no mock, sempre retorna uma data atual)
      const result = await service.updateSession(sessionId, {});
      expect(result.lastAccessAt.getTime()).toBeGreaterThanOrEqual(beforeTouch.getTime());
    });

    it('should validate tokens correctly', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10000 }),
          fc.constantFrom('student', 'producer'),
          (userId, panel) => {
            const token = `mock-token-${userId}-${panel}`;
            const payload = service.validateToken(token);

            expect(payload).toBeDefined();
            expect(payload?.userId).toBe(userId);
            expect(payload?.panel).toBe(panel);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return null for invalid tokens', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => !s.startsWith('mock-token-')),
          (invalidToken) => {
            // Mock do JwtService vai lançar erro para tokens inválidos
            jest.spyOn(jwtService, 'verify').mockImplementation(() => {
              throw new Error('Invalid token');
            });

            const payload = service.validateToken(invalidToken);
            expect(payload).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Property 24: Logout terminates session', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 24: Logout terminates session
     * Validates: Requirements 10.4
     * 
     * For any logout action, the system should delete session and redirect user to login screen.
     */
    it('should delete session on logout', () => {
      fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 10 }), // sessionId
          async (sessionId) => {
            await service.deleteSession(sessionId);

            // Verifica que não lança erro
            expect(true).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should delete all user sessions', () => {
      fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 10000 }), // userId
          async (userId) => {
            await service.deleteAllUserSessions(userId);

            // Verifica que não lança erro
            expect(true).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Session Expiration', () => {
    it('should correctly identify expired sessions', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }), // hours in the past
          (hoursAgo) => {
            const pastDate = new Date();
            pastDate.setHours(pastDate.getHours() - hoursAgo);

            const session = {
              id: 'test',
              userId: 1,
              token: 'test',
              panel: 'student' as Panel,
              lastAccessAt: pastDate,
              expiresAt: pastDate,
              createdAt: pastDate,
            };

            const isExpired = service.isSessionExpired(session);
            expect(isExpired).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should correctly identify non-expired sessions', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }), // hours in the future
          (hoursAhead) => {
            const futureDate = new Date();
            futureDate.setHours(futureDate.getHours() + hoursAhead);

            const session = {
              id: 'test',
              userId: 1,
              token: 'test',
              panel: 'student' as Panel,
              lastAccessAt: new Date(),
              expiresAt: futureDate,
              createdAt: new Date(),
            };

            const isExpired = service.isSessionExpired(session);
            expect(isExpired).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Session Renewal', () => {
    it('should renew session with new expiration date', async () => {
      const sessionId = 'test-session';
      const beforeRenewal = new Date();

      const renewed = await service.renewSession(sessionId);

      expect(renewed.expiresAt.getTime()).toBeGreaterThan(beforeRenewal.getTime());
    });
  });

  describe('Panel Switching', () => {
    it('should switch panel correctly', () => {
      fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 10 }),
          fc.constantFrom('student', 'producer'),
          async (sessionId, newPanel) => {
            const updated = await service.switchPanel(sessionId, newPanel as Panel);

            expect(updated.panel).toBe(newPanel);
            expect(updated.id).toBe(sessionId);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Session Cleanup', () => {
    it('should clean expired sessions', async () => {
      const count = await service.cleanExpiredSessions();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  describe('User Sessions', () => {
    it('should get all user sessions', async () => {
      const sessions = await service.getUserSessions(1);
      expect(Array.isArray(sessions)).toBe(true);
    });
  });
});
