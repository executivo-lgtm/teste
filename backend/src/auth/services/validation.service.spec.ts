import { Test, TestingModule } from '@nestjs/testing';
import { ValidationService } from './validation.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as fc from 'fast-check';

describe('ValidationService', () => {
  let service: ValidationService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ValidationService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ValidationService>(ValidationService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('Property 16: Email format validation', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 16: Email format validation
     * Validates: Requirements 8.1
     * 
     * For any string submitted as email, the system should validate it contains @ symbol and valid domain format.
     */
    it('should validate that all valid emails pass validation', () => {
      fc.assert(
        fc.property(fc.emailAddress(), (email) => {
          const result = service.validateEmail(email);
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should validate that strings without @ fail validation', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => !s.includes('@') && s.trim() !== ''),
          (invalidEmail) => {
            const result = service.validateEmail(invalidEmail);
            expect(result.isValid).toBe(false);
            expect(result.errors.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that empty strings fail validation', () => {
      const result = service.validateEmail('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('E-mail é obrigatório');
    });

    it('should validate that strings with @ but no domain fail validation', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => s.trim() !== '').map(s => s + '@'),
          (invalidEmail) => {
            const result = service.validateEmail(invalidEmail);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Digite um e-mail válido');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 17: Phone format validation', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 17: Phone format validation
     * Validates: Requirements 8.2
     * 
     * For any string submitted as phone, the system should validate it contains country code, area code, and number in correct format.
     */
    it('should validate that valid Brazilian phone numbers pass validation', () => {
      // Generator para telefones brasileiros válidos
      const validPhoneGenerator = fc.tuple(
        fc.constantFrom('55', ''), // código país opcional
        fc.integer({ min: 11, max: 99 }), // DDD
        fc.integer({ min: 900000000, max: 999999999 }) // número com 9 dígitos
      ).map(([country, ddd, number]) => `${country}${ddd}${number}`);

      fc.assert(
        fc.property(validPhoneGenerator, (phone) => {
          const result = service.validatePhone(phone);
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should validate that phones with formatting characters pass validation', () => {
      const formattedPhoneGenerator = fc.tuple(
        fc.integer({ min: 11, max: 99 }),
        fc.integer({ min: 90000, max: 99999 }),
        fc.integer({ min: 1000, max: 9999 })
      ).map(([ddd, first, second]) => `(${ddd}) ${first}-${second}`);

      fc.assert(
        fc.property(formattedPhoneGenerator, (phone) => {
          const result = service.validatePhone(phone);
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should validate that phones with less than 10 digits fail validation', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 999999999 }).map(n => n.toString()),
          (shortPhone) => {
            const result = service.validatePhone(shortPhone);
            expect(result.isValid).toBe(false);
            expect(result.errors.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that empty strings fail validation', () => {
      const result = service.validatePhone('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Telefone é obrigatório');
    });
  });

  describe('Property 18: Password complexity validation', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 18: Password complexity validation
     * Validates: Requirements 8.3
     * 
     * For any string submitted as password, the system should validate it has minimum 8 characters including uppercase, lowercase, and numbers.
     */
    it('should validate that passwords meeting all requirements pass validation', () => {
      // Generator para senhas válidas
      const validPasswordGenerator = fc.tuple(
        fc.string({ minLength: 1 }).filter(s => /[A-Z]/.test(s)), // pelo menos uma maiúscula
        fc.string({ minLength: 1 }).filter(s => /[a-z]/.test(s)), // pelo menos uma minúscula
        fc.integer({ min: 0, max: 9 }), // pelo menos um número
        fc.string({ minLength: 5 }) // caracteres adicionais para completar 8+
      ).map(([upper, lower, num, extra]) => {
        const password = upper + lower + num + extra;
        return password.length >= 8 ? password : password + 'Aa1Extra';
      });

      fc.assert(
        fc.property(validPasswordGenerator, (password) => {
          const result = service.validatePassword(password);
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should validate that passwords with less than 8 characters fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 7 }), // Garante que não seja vazia
          (shortPassword) => {
            const result = service.validatePassword(shortPassword);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Senha deve ter no mínimo 8 caracteres');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that passwords without uppercase fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 8 }).filter(s => !/[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s)),
          (noUpperPassword) => {
            const result = service.validatePassword(noUpperPassword);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Senha deve conter pelo menos uma letra maiúscula');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should validate that passwords without lowercase fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 8 }).filter(s => /[A-Z]/.test(s) && !/[a-z]/.test(s) && /[0-9]/.test(s)),
          (noLowerPassword) => {
            const result = service.validatePassword(noLowerPassword);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Senha deve conter pelo menos uma letra minúscula');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should validate that passwords without numbers fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 8 }).filter(s => /[A-Z]/.test(s) && /[a-z]/.test(s) && !/[0-9]/.test(s)),
          (noNumberPassword) => {
            const result = service.validatePassword(noNumberPassword);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Senha deve conter pelo menos um número');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should validate that empty strings fail validation', () => {
      const result = service.validatePassword('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Senha é obrigatória');
    });
  });

  describe('Property 19: Password confirmation matching', () => {
    /**
     * Feature: sistema-autenticacao-plenna, Property 19: Password confirmation matching
     * Validates: Requirements 8.4
     * 
     * For any password and confirmation pair, the system should validate they are identical before accepting.
     */
    it('should validate that identical passwords pass validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1 }),
          (password) => {
            const result = service.validatePasswordConfirmation(password, password);
            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that different passwords fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1 }),
          fc.string({ minLength: 1 }),
          (password1, password2) => {
            fc.pre(password1 !== password2); // Precondição: senhas devem ser diferentes
            const result = service.validatePasswordConfirmation(password1, password2);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('As senhas digitadas não conferem');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that even small differences fail validation', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 2 }),
          (password) => {
            // Modifica um caractere da senha
            const modified = password.slice(0, -1) + (password.slice(-1) === 'a' ? 'b' : 'a');
            const result = service.validatePasswordConfirmation(password, modified);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('As senhas digitadas não conferem');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Email and Phone Uniqueness', () => {
    it('should return false when email already exists', async () => {
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue({ email: 'test@test.com' } as any);

      const result = await service.checkEmailUniqueness('test@test.com');
      expect(result).toBe(false);
    });

    it('should return true when email does not exist', async () => {
      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue(null);

      const result = await service.checkEmailUniqueness('new@test.com');
      expect(result).toBe(true);
    });

    it('should return false when phone already exists', async () => {
      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue({ telefone: '11999999999' } as any);

      const result = await service.checkPhoneUniqueness('11999999999');
      expect(result).toBe(false);
    });

    it('should return true when phone does not exist', async () => {
      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(null);

      const result = await service.checkPhoneUniqueness('11888888888');
      expect(result).toBe(true);
    });
  });
});
