# Estratégia de Implementação - Sistema de Autenticação Plenna

## Análise da Estrutura Atual

### Backend (NestJS)

**Estrutura Existente:**
```
backend/src/
├── auth/
│   ├── auth.controller.ts (POST /auth/login, /auth/register)
│   ├── auth.service.ts (login, register básicos)
│   ├── auth.module.ts
│   ├── dto/ (LoginDto, RegisterDto)
│   └── strategies/ (JwtStrategy)
├── users/
│   ├── users.service.ts (findById, updateProfile, balance)
│   └── users.controller.ts
└── common/
    ├── prisma/prisma.service.ts
    ├── guards/
    └── decorators/
```

**Tecnologias:**
- NestJS 10.3.0
- Prisma 5.8.0 (PostgreSQL)
- JWT (@nestjs/jwt 10.2.0)
- bcrypt 5.1.1
- Passport (@nestjs/passport 10.0.3)

**Modelo User Atual (Prisma):**
- ✅ Campos básicos: id, name, email, password, telefone
- ✅ emailVerifiedAt (já existe!)
- ✅ status (boolean)
- ✅ cpfCnpj, dataNascimento
- ❌ Falta: username, phoneVerified, lastLoginAt
- ❌ Falta: status enum ('active' | 'pending' | 'blocked')

### Frontend (Vue.js)

**Estrutura Existente:**
```
frontend/src/
├── views/auth/
│   ├── LoginView.vue (login básico)
│   └── RegisterView.vue (registro básico)
├── stores/
│   └── auth.js (Pinia store com login/register/logout)
├── router/
│   └── index.js (guards de autenticação)
└── services/
    └── api.js (axios configurado)
```

**Tecnologias:**
- Vue 3 (Composition API)
- Pinia (state management)
- Vue Router
- Axios
- Tailwind CSS

**Funcionalidades Atuais:**
- ✅ Login básico (email/username + senha)
- ✅ Registro básico (name, email, telefone, cpfCnpj, senha)
- ✅ Validação de email
- ✅ Máscaras de telefone e CPF
- ✅ Guards de rota
- ❌ Falta: Validação por código (email/WhatsApp/SMS)
- ❌ Falta: Esqueci minha senha
- ❌ Falta: Ativação de cadastro pendente
- ❌ Falta: Escolha de painel (Aluno/Produtor)
- ❌ Falta: Validação de 15 dias

## Gap Analysis (O que precisa ser implementado)

### Backend - Novos Componentes

#### 1. Novos Modelos Prisma
```prisma
model VerificationCode {
  id         String   @id @default(uuid())
  userId     String
  code       String
  type       String   // 'email' | 'phone' | 'password_reset' | 'security'
  channel    String   // 'email' | 'whatsapp' | 'sms'
  attempts   Int      @default(0)
  expiresAt  DateTime
  verifiedAt DateTime?
  createdAt  DateTime @default(now())
  
  user       User     @relation(fields: [userId], references: [userId])
  
  @@map("verification_codes")
}

model Session {
  id           String   @id @default(uuid())
  userId       String
  token        String   @unique
  panel        String   // 'student' | 'producer'
  lastAccessAt DateTime @default(now())
  expiresAt    DateTime
  createdAt    DateTime @default(now())
  
  user         User     @relation(fields: [userId], references: [userId])
  
  @@map("sessions")
}

model PendingRegistration {
  id        String    @id @default(uuid())
  email     String    @unique
  phone     String?
  source    String    // 'invite' | 'purchase' | 'direct'
  sourceId  String?
  createdAt DateTime  @default(now())
  expiresAt DateTime
  
  @@map("pending_registrations")
}
```

#### 2. Alterações no Model User
```prisma
model User {
  // Adicionar campos:
  username         String?   @unique
  phoneVerified    Boolean   @default(false)
  lastLoginAt      DateTime?
  
  // Alterar status de Boolean para Enum:
  status           UserStatus @default(PENDING)
  
  // Novas relações:
  verificationCodes VerificationCode[]
  sessions          Session[]
}

enum UserStatus {
  ACTIVE
  PENDING
  BLOCKED
}
```

#### 3. Novos Services

**CodeService** (`backend/src/auth/services/code.service.ts`)
- generateCode(): string
- sendCodeByEmail(email, code): Promise<void>
- sendCodeByWhatsApp(phone, code): Promise<void>
- sendCodeBySMS(phone, code): Promise<void>
- verifyCode(userId, code): Promise<boolean>
- incrementAttempts(userId): Promise<number>
- isUserBlocked(userId): Promise<boolean>

**ValidationService** (`backend/src/auth/services/validation.service.ts`)
- validateEmail(email): ValidationResult
- validatePhone(phone): ValidationResult
- validatePassword(password): ValidationResult
- checkEmailUniqueness(email): Promise<boolean>
- checkPhoneUniqueness(phone): Promise<boolean>

**SessionService** (`backend/src/auth/services/session.service.ts`)
- createSession(userId, panel): Promise<Session>
- getSession(sessionId): Promise<Session>
- updateSession(sessionId, data): Promise<Session>
- deleteSession(sessionId): Promise<void>
- deleteAllUserSessions(userId): Promise<void>

#### 4. Novos Endpoints (AuthController)

```typescript
// Já existem:
POST /auth/login
POST /auth/register

// Novos:
POST /auth/verify-code          // Verificar código
POST /auth/resend-code          // Reenviar código
POST /auth/forgot-password      // Iniciar recuperação
POST /auth/reset-password       // Definir nova senha
POST /auth/activate             // Ativar cadastro pendente
POST /auth/check-email          // Verificar se email existe
POST /auth/check-phone          // Verificar se telefone existe
GET  /auth/session              // Obter sessão atual
DELETE /auth/session            // Logout
DELETE /auth/sessions/all       // Logout de todos dispositivos
```

#### 5. Integrações Externas

**Email Service** (já pode existir, verificar)
- Usar serviço de email existente ou criar novo
- Templates para códigos de verificação

**WhatsApp/SMS Service** (novo)
- Integração com Twilio, AWS SNS ou similar
- Envio de códigos por WhatsApp e SMS

### Frontend - Novos Componentes

#### 1. Novas Views

**ForgotPasswordView.vue** (`frontend/src/views/auth/ForgotPasswordView.vue`)
- Escolha de canal (email/WhatsApp/SMS)
- Input de email ou telefone
- Fluxo de verificação de código
- Definição de nova senha

**ActivateAccountView.vue** (`frontend/src/views/auth/ActivateAccountView.vue`)
- Definição de senha para cadastros pendentes
- Redirecionamento para escolha de painel

**PanelChoiceView.vue** (`frontend/src/views/auth/PanelChoiceView.vue`)
- Escolha entre Painel do Aluno e Painel do Produtor
- Cards visuais para cada opção

#### 2. Novos Componentes Reutilizáveis

**CodeVerificationComponent.vue** (`frontend/src/components/auth/CodeVerification.vue`)
- Input de código de 6 dígitos
- Contador de 30 segundos
- Botão de reenvio
- Mensagens de erro
- Usado em: registro, login (15 dias), esqueci senha

**ChannelSelectorComponent.vue** (`frontend/src/components/auth/ChannelSelector.vue`)
- Botões para escolher canal (email/WhatsApp/SMS)
- Input correspondente ao canal escolhido
- Usado em: esqueci senha, reenvio de código

**MiniOverlay.vue** (`frontend/src/components/auth/MiniOverlay.vue`)
- Modal centralizado para mensagens importantes
- Usado para: cadastro pendente, redirecionamentos

#### 3. Atualizações em Views Existentes

**LoginView.vue**
- ✅ Já tem: campos email/senha, validação básica
- ➕ Adicionar: link "Esqueci minha senha"
- ➕ Adicionar: fluxo de validação adicional (15 dias)
- ➕ Adicionar: detecção de cadastro pendente (mini overlay)

**RegisterView.vue**
- ✅ Já tem: campos básicos, validações
- ➕ Adicionar: fluxo de validação de email (código)
- ➕ Adicionar: fluxo de validação de telefone (código)
- ➕ Adicionar: verificação de email/telefone duplicado
- ➕ Adicionar: detecção de cadastro pendente (mini overlay)

#### 4. Atualizações no Store (Pinia)

**auth.js**
```javascript
// Adicionar actions:
- verifyCode(userId, code, type)
- resendCode(userId, channel, type)
- forgotPassword(emailOrPhone, channel)
- resetPassword(token, newPassword)
- activateAccount(token, password)
- checkEmailExists(email)
- checkPhoneExists(phone)
- choosePanel(panel) // 'student' | 'producer'
- logoutAllDevices()

// Adicionar state:
- panel: 'student' | 'producer' | null
- pendingVerification: { userId, type, channel }
- requiresAdditionalVerification: boolean
```

#### 5. Novas Rotas

```javascript
// Adicionar ao router:
{
  path: '/forgot-password',
  name: 'forgot-password',
  component: ForgotPasswordView,
  meta: { guest: true }
},
{
  path: '/activate/:token',
  name: 'activate-account',
  component: ActivateAccountView,
  meta: { guest: true }
},
{
  path: '/choose-panel',
  name: 'choose-panel',
  component: PanelChoiceView,
  meta: { requiresAuth: true }
}
```

## Estratégia de Implementação Incremental

### Fase 1: Infraestrutura Base (Backend)
1. Criar migrations Prisma para novos modelos
2. Implementar ValidationService
3. Implementar CodeService (sem integrações externas ainda - mock)
4. Implementar SessionService
5. Atualizar AuthService com novas funcionalidades

### Fase 2: Endpoints Backend
1. Adicionar novos endpoints no AuthController
2. Criar DTOs para novos endpoints
3. Adicionar validações com class-validator
4. Implementar tratamento de erros específicos

### Fase 3: Frontend - Componentes Base
1. Criar CodeVerificationComponent
2. Criar ChannelSelectorComponent
3. Criar MiniOverlay
4. Atualizar auth store com novas actions

### Fase 4: Frontend - Fluxos Principais
1. Atualizar LoginView (validação 15 dias, cadastro pendente)
2. Atualizar RegisterView (validação email/telefone)
3. Criar ForgotPasswordView
4. Criar ActivateAccountView
5. Criar PanelChoiceView

### Fase 5: Integrações Externas
1. Integrar serviço de email real
2. Integrar WhatsApp (Twilio/AWS)
3. Integrar SMS (Twilio/AWS)

### Fase 6: Testes
1. Testes unitários (backend services)
2. Testes de propriedade (fast-check)
3. Testes de integração (fluxos completos)
4. Testes E2E (frontend + backend)

## Compatibilidade com Sistema Existente

### Migração Gradual

**Usuários Existentes:**
- Usuários com `status = true` → migrar para `status = 'ACTIVE'`
- Usuários com `status = false` → migrar para `status = 'PENDING'`
- Adicionar `emailVerified = true` para usuários ativos existentes
- Adicionar `phoneVerified = false` (podem verificar depois)

**Endpoints Existentes:**
- Manter `/auth/login` e `/auth/register` funcionando
- Adicionar lógica de detecção de cadastro pendente
- Adicionar lógica de validação de 15 dias

**Frontend Existente:**
- Manter LoginView e RegisterView funcionando
- Adicionar novos fluxos de forma progressiva
- Não quebrar funcionalidade atual

## Considerações de Segurança

1. **Códigos de Verificação:**
   - Gerar códigos aleatórios de 6 dígitos
   - Expiração de 10 minutos
   - Máximo 5 tentativas por 12 horas
   - Armazenar hash do código (não texto plano)

2. **Senhas:**
   - Continuar usando bcrypt (já implementado)
   - Validar complexidade (8+ chars, maiúscula, minúscula, número)
   - Nunca retornar senha em responses

3. **Sessões:**
   - JWT com expiração curta (1 hora)
   - Refresh tokens (7 dias)
   - Invalidar sessões antigas ao trocar senha

4. **Rate Limiting:**
   - Limitar tentativas de login
   - Limitar envio de códigos
   - Limitar criação de contas por IP

## Próximos Passos

1. **Revisar e aprovar esta estratégia**
2. **Criar migration Prisma para novos modelos**
3. **Implementar services backend (Fase 1)**
4. **Criar endpoints backend (Fase 2)**
5. **Implementar componentes frontend (Fase 3)**
6. **Implementar views frontend (Fase 4)**
7. **Integrar serviços externos (Fase 5)**
8. **Escrever testes (Fase 6)**

## Estimativa de Esforço

- **Fase 1 (Backend Base):** 3-4 dias
- **Fase 2 (Endpoints):** 2-3 dias
- **Fase 3 (Componentes Frontend):** 2-3 dias
- **Fase 4 (Views Frontend):** 3-4 dias
- **Fase 5 (Integrações):** 2-3 dias
- **Fase 6 (Testes):** 3-4 dias

**Total estimado:** 15-21 dias de desenvolvimento

## Riscos e Mitigações

**Risco 1:** Quebrar autenticação existente
- **Mitigação:** Manter endpoints atuais funcionando, adicionar novos em paralelo

**Risco 2:** Custos de SMS/WhatsApp
- **Mitigação:** Implementar com mocks primeiro, adicionar integrações reais depois

**Risco 3:** Complexidade de migração de dados
- **Mitigação:** Criar scripts de migração testados, fazer backup antes

**Risco 4:** UX confusa com múltiplos fluxos
- **Mitigação:** Seguir exatamente as especificações do documento, testar com usuários

## Conclusão

A implementação do Sistema de Autenticação completo da Plenna é viável e pode ser feita de forma incremental sem quebrar o sistema existente. A estratégia proposta permite:

1. ✅ Manter funcionalidade atual
2. ✅ Adicionar novos recursos progressivamente
3. ✅ Testar cada fase antes de avançar
4. ✅ Migrar usuários existentes sem perda de dados
5. ✅ Seguir as especificações detalhadas do documento

**Recomendação:** Começar pela Fase 1 (Backend Base) e validar cada fase antes de prosseguir.
