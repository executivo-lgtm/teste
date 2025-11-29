# Design Document - Sistema de Autenticação Plenna

## Overview

O Sistema de Autenticação da Plenna é um módulo crítico responsável por gerenciar todo o ciclo de vida de acesso dos usuários à plataforma. O sistema implementa autenticação multi-fator, validação por múltiplos canais (e-mail, WhatsApp, SMS), gerenciamento de sessões e suporte a múltiplos papéis (Aluno e Produtor).

O design prioriza segurança, experiência do usuário e flexibilidade, permitindo que usuários criem contas, façam login, recuperem senhas e ativem cadastros pendentes de forma intuitiva e segura.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Vue.js)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Login   │  │  Criar   │  │ Esqueci  │  │ Ativar   │   │
│  │  Screen  │  │  Conta   │  │  Senha   │  │ Cadastro │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   API Gateway (NestJS)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Authentication Controller                   │  │
│  │  - POST /auth/login                                  │  │
│  │  - POST /auth/register                               │  │
│  │  - POST /auth/forgot-password                        │  │
│  │  - POST /auth/activate                               │  │
│  │  - POST /auth/verify-code                            │  │
│  │  - POST /auth/resend-code                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Service Layer (NestJS)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Auth      │  │  Validation  │  │   Session    │     │
│  │   Service    │  │   Service    │  │   Service    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │    Code      │  │    Email     │                        │
│  │   Service    │  │   Service    │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer (Prisma)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    User      │  │ Verification │  │   Session    │     │
│  │    Model     │  │    Code      │  │    Model     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Database (PostgreSQL)                      │
└─────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Separation of Concerns**: Controllers lidam apenas com requisições HTTP, Services contêm lógica de negócio
2. **Stateless Authentication**: Uso de JWT tokens para autenticação stateless
3. **Multi-Channel Validation**: Suporte a validação por e-mail, WhatsApp e SMS através de serviços externos
4. **Session Management**: Sessões armazenadas no banco de dados para controle de acesso e segurança
5. **Password Security**: Uso de bcrypt para hash de senhas com salt automático

## Components and Interfaces

### Frontend Components

#### LoginScreen Component
```typescript
interface LoginScreenProps {
  onSuccess: (user: User, token: string) => void;
  onForgotPassword: () => void;
  onCreateAccount: () => void;
}

interface LoginFormData {
  emailOrPhone: string;
  password: string;
}
```

#### CreateAccountScreen Component
```typescript
interface CreateAccountScreenProps {
  onSuccess: (user: User, token: string) => void;
  onBackToLogin: () => void;
}

interface CreateAccountFormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}
```

#### ForgotPasswordScreen Component
```typescript
interface ForgotPasswordScreenProps {
  onSuccess: () => void;
  onBackToLogin: () => void;
}

interface ForgotPasswordFormData {
  channel: 'email' | 'whatsapp' | 'sms';
  emailOrPhone: string;
}
```

#### CodeVerificationComponent
```typescript
interface CodeVerificationProps {
  channel: 'email' | 'whatsapp' | 'sms';
  maskedContact: string;
  onVerify: (code: string) => Promise<boolean>;
  onResend: () => Promise<void>;
  onChangeChannel: () => void;
}
```

#### PanelChoiceScreen Component
```typescript
interface PanelChoiceScreenProps {
  user: User;
  onChooseStudent: () => void;
  onChooseProducer: () => void;
}
```

### Backend Services

#### AuthService
```typescript
interface AuthService {
  login(emailOrPhone: string, password: string): Promise<LoginResult>;
  register(data: RegisterData): Promise<RegisterResult>;
  forgotPassword(emailOrPhone: string, channel: Channel): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  activateAccount(token: string, password: string): Promise<ActivationResult>;
  verifyCode(userId: string, code: string, type: CodeType): Promise<boolean>;
  resendCode(userId: string, channel: Channel, type: CodeType): Promise<void>;
}

interface LoginResult {
  user: User;
  token: string;
  requiresAdditionalVerification: boolean;
}

interface RegisterResult {
  userId: string;
  requiresEmailVerification: boolean;
  requiresPhoneVerification: boolean;
}
```

#### ValidationService
```typescript
interface ValidationService {
  validateEmail(email: string): ValidationResult;
  validatePhone(phone: string): ValidationResult;
  validatePassword(password: string): ValidationResult;
  checkEmailUniqueness(email: string): Promise<boolean>;
  checkPhoneUniqueness(phone: string): Promise<boolean>;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
```

#### CodeService
```typescript
interface CodeService {
  generateCode(): string;
  sendCode(contact: string, code: string, channel: Channel): Promise<void>;
  verifyCode(userId: string, code: string): Promise<boolean>;
  isCodeExpired(createdAt: Date): boolean;
  incrementAttempts(userId: string): Promise<number>;
  isUserBlocked(userId: string): Promise<boolean>;
}
```

#### SessionService
```typescript
interface SessionService {
  createSession(userId: string, panel: Panel): Promise<Session>;
  getSession(sessionId: string): Promise<Session | null>;
  updateSession(sessionId: string, data: Partial<Session>): Promise<Session>;
  deleteSession(sessionId: string): Promise<void>;
  deleteAllUserSessions(userId: string): Promise<void>;
  isSessionExpired(session: Session): boolean;
}

interface Session {
  id: string;
  userId: string;
  panel: 'student' | 'producer';
  createdAt: Date;
  lastAccessAt: Date;
  expiresAt: Date;
}
```

## Data Models

### User Model
```typescript
interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string; // hashed
  emailVerified: boolean;
  phoneVerified: boolean;
  status: 'active' | 'pending' | 'blocked';
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### VerificationCode Model
```typescript
interface VerificationCode {
  id: string;
  userId: string;
  code: string;
  type: 'email' | 'phone' | 'password_reset' | 'security';
  channel: 'email' | 'whatsapp' | 'sms';
  attempts: number;
  expiresAt: Date;
  verifiedAt: Date | null;
  createdAt: Date;
}
```

### Session Model
```typescript
interface Session {
  id: string;
  userId: string;
  token: string;
  panel: 'student' | 'producer';
  lastAccessAt: Date;
  expiresAt: Date;
  createdAt: Date;
}
```

### PendingRegistration Model
```typescript
interface PendingRegistration {
  id: string;
  email: string;
  phone: string | null;
  source: 'invite' | 'purchase' | 'direct';
  sourceId: string | null; // ID do convite ou compra
  createdAt: Date;
  expiresAt: Date;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Successful authentication redirects to panel choice
*For any* user with valid credentials, when they submit login form, the system should authenticate and redirect to panel choice screen.
**Validates: Requirements 1.2**

### Property 2: Invalid credentials show appropriate error
*For any* non-existent email/phone or incorrect password, the system should display specific error message without revealing which field is wrong for security.
**Validates: Requirements 1.3, 1.4**

### Property 3: Inactive accounts trigger additional verification
*For any* account with last access > 15 days ago, login should require additional code verification before granting access.
**Validates: Requirements 1.5**

### Property 4: Valid registration creates pending account
*For any* valid registration data (unique email, unique phone, valid password), the system should create pending account and request email verification.
**Validates: Requirements 2.2**

### Property 5: Duplicate email prevents account creation
*For any* email already registered (active or pending), attempting to create new account should block creation and show appropriate message or overlay.
**Validates: Requirements 2.3, 2.4**

### Property 6: Duplicate phone prevents account creation
*For any* phone number already linked to another account, the system should block account creation and request different number.
**Validates: Requirements 2.5**

### Property 7: Verification code format and expiration
*For any* verification code generated, it should be exactly 6 digits and have temporal validity that expires after configured time.
**Validates: Requirements 3.1**

### Property 8: Correct code within validity marks channel verified
*For any* valid code submitted before expiration, the system should mark the corresponding channel (email or phone) as verified.
**Validates: Requirements 3.2**

### Property 9: Incorrect code shows error and allows retry
*For any* incorrect verification code, the system should display error message and allow user to try again without losing progress.
**Validates: Requirements 3.3**

### Property 10: Password recovery sends code to active accounts
*For any* active account, choosing recovery channel and submitting valid email/phone should send recovery code to selected channel.
**Validates: Requirements 4.2**

### Property 11: Pending accounts redirect to activation
*For any* pending registration (from invite or purchase), attempting password recovery should show overlay directing to account activation instead of sending recovery code.
**Validates: Requirements 4.4**

### Property 12: Successful password reset redirects to login
*For any* valid new password after code verification, the system should update password and redirect to login screen with email pre-filled.
**Validates: Requirements 4.5**

### Property 13: Account activation enables access
*For any* pending account, defining valid password should activate account, create session, and redirect to panel choice.
**Validates: Requirements 5.2, 5.4**

### Property 14: Invite activation preserves class link
*For any* pending registration from accepted invite, completing activation should maintain the link to the invited class/group.
**Validates: Requirements 5.5**

### Property 15: Panel choice persists in session
*For any* panel choice (student or producer), the system should store this context in session and maintain it across navigation and page refreshes.
**Validates: Requirements 6.5**

### Property 16: Email format validation
*For any* string submitted as email, the system should validate it contains @ symbol and valid domain format.
**Validates: Requirements 8.1**

### Property 17: Phone format validation
*For any* string submitted as phone, the system should validate it contains country code, area code, and number in correct format.
**Validates: Requirements 8.2**

### Property 18: Password complexity validation
*For any* string submitted as password, the system should validate it has minimum 8 characters including uppercase, lowercase, and numbers.
**Validates: Requirements 8.3**

### Property 19: Password confirmation matching
*For any* password and confirmation pair, the system should validate they are identical before accepting.
**Validates: Requirements 8.4**

### Property 20: Code resend cooldown
*For any* code resend request, the system should enforce 30-second cooldown before allowing new code generation.
**Validates: Requirements 9.3**

### Property 21: Channel switching preserves progress
*For any* verification in progress, switching between email/WhatsApp/SMS channels should not lose user's progress in the flow.
**Validates: Requirements 9.4**

### Property 22: Session creation on successful login
*For any* successful login, the system should create active session with user ID and chosen panel context.
**Validates: Requirements 10.1**

### Property 23: Session persistence during navigation
*For any* active session, user should remain authenticated across page navigation and refreshes until logout or expiration.
**Validates: Requirements 10.2**

### Property 24: Logout terminates session
*For any* logout action, the system should delete session and redirect user to login screen.
**Validates: Requirements 10.4**

## Error Handling

### Error Categories

1. **Validation Errors**: Invalid format, missing required fields
2. **Business Logic Errors**: Duplicate email/phone, pending activation, blocked account
3. **Authentication Errors**: Invalid credentials, expired session, insufficient permissions
4. **External Service Errors**: Email/SMS delivery failures, timeout
5. **System Errors**: Database connection, unexpected exceptions

### Error Response Format

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    field?: string;
    details?: any;
  };
}
```

### Error Handling Strategy

1. **Client-Side Validation**: Immediate feedback for format errors
2. **Server-Side Validation**: Final validation before processing
3. **Graceful Degradation**: Fallback mechanisms for external service failures
4. **User-Friendly Messages**: Clear, actionable error messages in Portuguese
5. **Security**: Never reveal sensitive information in error messages (e.g., "email or password incorrect" instead of "email not found")

### Specific Error Scenarios

#### Login Errors
- `AUTH_INVALID_CREDENTIALS`: Email/phone or password incorrect
- `AUTH_ACCOUNT_PENDING`: Account needs activation
- `AUTH_ACCOUNT_BLOCKED`: Account temporarily blocked
- `AUTH_ADDITIONAL_VERIFICATION_REQUIRED`: Need code verification (15-day rule)

#### Registration Errors
- `VALIDATION_EMAIL_INVALID`: Email format invalid
- `VALIDATION_PHONE_INVALID`: Phone format invalid
- `VALIDATION_PASSWORD_WEAK`: Password doesn't meet requirements
- `BUSINESS_EMAIL_EXISTS`: Email already registered
- `BUSINESS_PHONE_EXISTS`: Phone already linked to account
- `BUSINESS_PENDING_ACTIVATION`: Account pending, redirect to activation

#### Code Verification Errors
- `CODE_INVALID`: Code doesn't match
- `CODE_EXPIRED`: Code expired, need to resend
- `CODE_MAX_ATTEMPTS`: Too many attempts, account blocked
- `CODE_RESEND_COOLDOWN`: Must wait before resending

## Testing Strategy

### Unit Testing

Unit tests will verify specific behaviors and edge cases:

1. **Validation Functions**
   - Test email format validation with valid and invalid emails
   - Test phone format validation with various formats
   - Test password strength validation

2. **Business Logic**
   - Test uniqueness checks for email and phone
   - Test pending account detection
   - Test session expiration logic

3. **Code Generation**
   - Test 6-digit code generation
   - Test code expiration calculation
   - Test attempt counting

### Property-Based Testing

Property-based tests will verify universal properties across many inputs using **fast-check** library for TypeScript/JavaScript.

Each property-based test will:
- Run minimum 100 iterations with random inputs
- Be tagged with format: `**Feature: sistema-autenticacao-plenna, Property {number}: {property_text}**`
- Test one correctness property from the design document

**Configuration**:
```typescript
import * as fc from 'fast-check';

// Example property test configuration
fc.assert(
  fc.property(
    fc.emailAddress(), // generator for valid emails
    fc.string({ minLength: 8 }), // generator for passwords
    (email, password) => {
      // Test property
    }
  ),
  { numRuns: 100 } // minimum 100 iterations
);
```

**Key Generators Needed**:
- `validEmailGenerator`: Generates valid email addresses
- `invalidEmailGenerator`: Generates invalid email strings
- `validPhoneGenerator`: Generates valid phone numbers
- `validPasswordGenerator`: Generates passwords meeting requirements
- `invalidPasswordGenerator`: Generates weak passwords
- `userGenerator`: Generates complete user objects
- `codeGenerator`: Generates 6-digit codes

**Property Test Examples**:

1. **Email Validation Property**
   - Generate random strings
   - Verify only valid emails pass validation
   - Verify invalid emails fail with appropriate message

2. **Uniqueness Property**
   - Create user with random email
   - Attempt to create another user with same email
   - Verify second creation is blocked

3. **Session Persistence Property**
   - Create session with random user and panel
   - Simulate page refresh
   - Verify session data is maintained

### Integration Testing

Integration tests will verify end-to-end flows:

1. **Complete Registration Flow**
   - Submit registration → Verify email → Verify phone → Choose panel

2. **Login with Additional Verification**
   - Login with old account → Receive code → Verify code → Access panel

3. **Password Recovery Flow**
   - Request recovery → Receive code → Verify code → Set new password → Login

4. **Pending Activation Flow**
   - Create pending registration → Attempt login → Redirect to activation → Complete activation

### Test Coverage Goals

- Unit Tests: 80%+ code coverage
- Property Tests: All 24 correctness properties implemented
- Integration Tests: All major user flows covered
- Edge Cases: Limits, timeouts, concurrent requests

## Security Considerations

1. **Password Storage**: bcrypt with automatic salt generation
2. **JWT Tokens**: Short-lived access tokens (1 hour), refresh tokens (7 days)
3. **Rate Limiting**: Prevent brute force attacks on login and code verification
4. **Code Expiration**: Verification codes expire after 10 minutes
5. **Attempt Limiting**: Max 5 code attempts per 12 hours
6. **Session Security**: Secure, httpOnly cookies for session tokens
7. **HTTPS Only**: All authentication endpoints require HTTPS
8. **Input Sanitization**: Prevent SQL injection and XSS attacks
9. **CORS Configuration**: Restrict origins to known domains
10. **Audit Logging**: Log all authentication events for security monitoring

## Performance Considerations

1. **Database Indexing**: Index on email, phone, session tokens
2. **Caching**: Cache validation rules and frequently accessed user data
3. **Async Operations**: Email/SMS sending done asynchronously
4. **Connection Pooling**: Efficient database connection management
5. **Code Cleanup**: Scheduled job to delete expired codes and sessions

## Future Enhancements

1. **OAuth Integration**: Google, Facebook, Apple Sign-In
2. **Biometric Authentication**: Fingerprint, Face ID support
3. **Two-Factor Authentication**: Optional 2FA for enhanced security
4. **Magic Links**: Passwordless login via email
5. **Account Recovery**: Additional recovery options (security questions, backup codes)
6. **Device Management**: View and manage logged-in devices
7. **Login History**: Show recent login attempts and locations
