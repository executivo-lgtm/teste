# Implementation Plan - Sistema de Autenticação Plenna

- [x] 1. Configurar infraestrutura base do backend



  - Criar migrations Prisma para novos modelos (VerificationCode, Session, PendingRegistration)
  - Atualizar modelo User com campos username, phoneVerified, lastLoginAt e enum UserStatus
  - Criar índices no banco de dados para email, phone e tokens




  - _Requirements: 7.1, 7.2, 10.1_

- [x] 2. Implementar serviços de validação


- [x] 2.1 Criar ValidationService

  - Implementar validateEmail com regex para @ e domínio válido
  - Implementar validatePhone com validação de país, DDD e número
  - Implementar validatePassword com requisitos de complexidade (8+ chars, maiúscula, minúscula, número)
  - Implementar checkEmailUniqueness e checkPhoneUniqueness
  - _Requirements: 8.1, 8.2, 8.3, 7.1, 7.2_

- [x] 2.2 Escrever teste de propriedade para validação de email


  - **Property 16: Email format validation**
  - **Validates: Requirements 8.1**


- [ ] 2.3 Escrever teste de propriedade para validação de telefone
  - **Property 17: Phone format validation**

  - **Validates: Requirements 8.2**

- [x] 2.4 Escrever teste de propriedade para validação de senha






  - **Property 18: Password complexity validation**
  - **Validates: Requirements 8.3**

- [ ] 2.5 Escrever teste de propriedade para confirmação de senha
  - **Property 19: Password confirmation matching**
  - **Validates: Requirements 8.4**



- [x] 3. Implementar serviço de códigos de verificação

- [ ] 3.1 Criar CodeService
  - Implementar generateCode para gerar códigos de 6 dígitos
  - Implementar verifyCode para validar códigos

  - Implementar isCodeExpired para verificar expiração
  - Implementar incrementAttempts e isUserBlocked para controle de tentativas
  - Criar métodos sendCodeByEmail, sendCodeByWhatsApp, sendCodeBySMS (com mocks inicialmente)

  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 9.1, 9.2_

- [ ] 3.2 Escrever teste de propriedade para formato de código
  - **Property 7: Verification code format and expiration**
  - **Validates: Requirements 3.1**

- [ ] 3.3 Escrever teste de propriedade para verificação de código correto
  - **Property 8: Correct code within validity marks channel verified**
  - **Validates: Requirements 3.2**

- [ ] 3.4 Escrever teste de propriedade para código incorreto
  - **Property 9: Incorrect code shows error and allows retry**
  - **Validates: Requirements 3.3**

- [ ] 3.5 Escrever teste de propriedade para cooldown de reenvio
  - **Property 20: Code resend cooldown**
  - **Validates: Requirements 9.3**

- [x] 4. Implementar serviço de sessões





- [ ] 4.1 Criar SessionService
  - Implementar createSession para criar sessões com JWT
  - Implementar getSession para recuperar sessão ativa
  - Implementar updateSession para atualizar lastAccessAt
  - Implementar deleteSession e deleteAllUserSessions para logout
  - Implementar isSessionExpired para validar expiração


  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_


- [ ] 4.2 Escrever teste de propriedade para criação de sessão
  - **Property 22: Session creation on successful login**
  - **Validates: Requirements 10.1**


- [ ] 4.3 Escrever teste de propriedade para persistência de sessão
  - **Property 23: Session persistence during navigation**
  - **Validates: Requirements 10.2**

- [ ] 4.4 Escrever teste de propriedade para logout
  - **Property 24: Logout terminates session**
  - **Validates: Requirements 10.4**

- [ ] 5. Atualizar AuthService com novas funcionalidades
- [ ] 5.1 Implementar lógica de login com validação de 15 dias
  - Verificar lastLoginAt do usuário
  - Se > 15 dias, solicitar validação adicional por código
  - Integrar com CodeService para enviar e verificar código
  - _Requirements: 1.5_

- [ ] 5.2 Escrever teste de propriedade para autenticação bem-sucedida
  - **Property 1: Successful authentication redirects to panel choice**
  - **Validates: Requirements 1.2**

- [ ] 5.3 Escrever teste de propriedade para credenciais inválidas
  - **Property 2: Invalid credentials show appropriate error**
  - **Validates: Requirements 1.3, 1.4**

- [ ] 5.4 Escrever teste de propriedade para validação adicional
  - **Property 3: Inactive accounts trigger additional verification**
  - **Validates: Requirements 1.5**

- [ ] 5.5 Implementar lógica de registro com validação de email e telefone
  - Validar unicidade de email e telefone
  - Criar cadastro em andamento (status PENDING)
  - Enviar código de validação para email
  - Após validar email, enviar código para telefone
  - Após validar telefone, ativar conta (status ACTIVE)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2_

- [ ] 5.6 Escrever teste de propriedade para registro válido
  - **Property 4: Valid registration creates pending account**
  - **Validates: Requirements 2.2**

- [ ] 5.7 Escrever teste de propriedade para email duplicado
  - **Property 5: Duplicate email prevents account creation**
  - **Validates: Requirements 2.3, 2.4**

- [ ] 5.8 Escrever teste de propriedade para telefone duplicado
  - **Property 6: Duplicate phone prevents account creation**
  - **Validates: Requirements 2.5**

- [ ] 5.9 Implementar fluxo de recuperação de senha
  - Verificar se email/telefone pertence a conta ativa
  - Se conta pendente, retornar erro específico
  - Enviar código de recuperação pelo canal escolhido
  - Validar código e permitir definição de nova senha
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 5.10 Escrever teste de propriedade para recuperação de senha
  - **Property 10: Password recovery sends code to active accounts**
  - **Validates: Requirements 4.2**

- [ ] 5.11 Escrever teste de propriedade para conta pendente em recuperação
  - **Property 11: Pending accounts redirect to activation**
  - **Validates: Requirements 4.4**

- [ ] 5.12 Escrever teste de propriedade para reset de senha
  - **Property 12: Successful password reset redirects to login**
  - **Validates: Requirements 4.5**

- [ ] 5.13 Implementar fluxo de ativação de cadastro pendente
  - Verificar se cadastro existe e está pendente
  - Permitir definição de senha
  - Ativar conta (status ACTIVE)
  - Criar sessão automática
  - Preservar vínculos de convite se existirem
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 5.14 Escrever teste de propriedade para ativação de conta
  - **Property 13: Account activation enables access**
  - **Validates: Requirements 5.2, 5.4**

- [ ] 5.15 Escrever teste de propriedade para preservação de convite
  - **Property 14: Invite activation preserves class link**
  - **Validates: Requirements 5.5**

- [ ] 6. Criar endpoints no AuthController
- [ ] 6.1 Implementar endpoints de verificação
  - POST /auth/verify-code (verificar código de email/telefone/segurança)
  - POST /auth/resend-code (reenviar código com cooldown)
  - POST /auth/check-email (verificar se email existe)
  - POST /auth/check-phone (verificar se telefone existe)
  - _Requirements: 3.2, 3.3, 9.3, 7.1, 7.2_

- [ ] 6.2 Implementar endpoints de recuperação de senha
  - POST /auth/forgot-password (iniciar recuperação)
  - POST /auth/reset-password (definir nova senha)
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ] 6.3 Implementar endpoint de ativação
  - POST /auth/activate (ativar cadastro pendente)
  - _Requirements: 5.1, 5.2, 5.4_

- [ ] 6.4 Implementar endpoints de sessão
  - GET /auth/session (obter sessão atual)
  - DELETE /auth/session (logout)
  - DELETE /auth/sessions/all (logout de todos dispositivos)
  - _Requirements: 10.1, 10.2, 10.4_

- [ ] 6.5 Atualizar endpoints existentes
  - Atualizar POST /auth/login com lógica de 15 dias e detecção de cadastro pendente
  - Atualizar POST /auth/register com validação de unicidade e fluxo de códigos
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 7. Criar DTOs e validações
  - Criar VerifyCodeDto, ResendCodeDto, ForgotPasswordDto, ResetPasswordDto, ActivateAccountDto
  - Adicionar validações com class-validator
  - Criar tipos de resposta padronizados (ErrorResponse, SuccessResponse)
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 8. Checkpoint - Garantir que todos os testes do backend passam
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Criar componentes reutilizáveis do frontend
- [ ] 9.1 Criar CodeVerificationComponent.vue
  - Input de 6 dígitos para código
  - Contador de 30 segundos para reenvio
  - Botão de reenvio habilitado após cooldown
  - Exibir mensagens de erro (código incorreto, expirado)
  - Props: channel, maskedContact, onVerify, onResend
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 9.3_

- [ ] 9.2 Criar ChannelSelectorComponent.vue
  - Botões para escolher canal (email, WhatsApp, SMS)
  - Input correspondente ao canal escolhido
  - Validação de formato do input
  - Props: onSelectChannel
  - _Requirements: 9.1, 9.2, 9.4_

- [ ] 9.3 Criar MiniOverlay.vue
  - Modal centralizado com backdrop
  - Botão de ação principal
  - Botão X para fechar
  - Props: title, message, actionText, onAction, onClose
  - _Requirements: 2.4, 4.4, 5.3_

- [ ] 10. Atualizar views de autenticação existentes
- [ ] 10.1 Atualizar LoginView.vue
  - Adicionar link "Esqueci minha senha"
  - Implementar detecção de cadastro pendente (exibir MiniOverlay)
  - Implementar fluxo de validação adicional (15 dias) com CodeVerificationComponent
  - Integrar com novos endpoints do backend
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 5.3_

- [ ] 10.2 Escrever teste de propriedade para escolha de painel
  - **Property 15: Panel choice persists in session**
  - **Validates: Requirements 6.5**

- [ ] 10.3 Atualizar RegisterView.vue
  - Adicionar validação de unicidade de email e telefone em tempo real
  - Implementar fluxo de validação de email com CodeVerificationComponent
  - Implementar fluxo de validação de telefone com CodeVerificationComponent
  - Implementar detecção de cadastro pendente (exibir MiniOverlay)
  - Redirecionar para escolha de painel após registro completo
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 6.1_

- [ ] 10.4 Escrever teste de propriedade para troca de canal
  - **Property 21: Channel switching preserves progress**
  - **Validates: Requirements 9.4**

- [ ] 11. Criar novas views de autenticação
- [ ] 11.1 Criar ForgotPasswordView.vue
  - Implementar ChannelSelectorComponent para escolha de canal
  - Implementar CodeVerificationComponent para validação
  - Implementar formulário de nova senha
  - Validar complexidade da senha
  - Redirecionar para login após sucesso
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 11.2 Criar ActivateAccountView.vue
  - Receber token de ativação via rota
  - Exibir formulário de definição de senha
  - Validar complexidade da senha
  - Ativar conta e fazer login automático
  - Redirecionar para escolha de painel
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 11.3 Criar PanelChoiceView.vue
  - Exibir dois cards: "Acessar minhas compras" e "Acessar como parceiro"
  - Card de Aluno redireciona para /student/purchases
  - Card de Produtor redireciona para /producer/dashboard
  - Armazenar escolha no store e sessão
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 12. Atualizar store Pinia (auth.js)
- [ ] 12.1 Adicionar state para novos fluxos
  - Adicionar panel: 'student' | 'producer' | null
  - Adicionar pendingVerification: { userId, type, channel }
  - Adicionar requiresAdditionalVerification: boolean
  - _Requirements: 6.3, 6.5, 10.3_

- [ ] 12.2 Adicionar actions para novos fluxos
  - Implementar verifyCode(userId, code, type)
  - Implementar resendCode(userId, channel, type)
  - Implementar forgotPassword(emailOrPhone, channel)
  - Implementar resetPassword(token, newPassword)
  - Implementar activateAccount(token, password)
  - Implementar checkEmailExists(email)
  - Implementar checkPhoneExists(phone)
  - Implementar choosePanel(panel)
  - Implementar logoutAllDevices()
  - _Requirements: 3.2, 3.4, 4.1, 4.5, 5.2, 6.2, 6.3, 7.1, 7.2, 10.4_

- [ ] 13. Atualizar rotas do Vue Router
  - Adicionar rota /forgot-password (guest only)
  - Adicionar rota /activate/:token (guest only)
  - Adicionar rota /choose-panel (requires auth)
  - Atualizar guards para redirecionar para /choose-panel após login/registro
  - _Requirements: 4.1, 5.1, 6.1_

- [ ] 14. Implementar integração com serviços externos
- [ ] 14.1 Configurar serviço de email
  - Integrar com serviço de email existente ou criar novo
  - Criar templates para códigos de verificação
  - Criar template para recuperação de senha
  - Criar template para ativação de conta
  - _Requirements: 3.1, 4.2, 9.2, 9.5_

- [ ] 14.2 Configurar serviço de WhatsApp/SMS
  - Integrar com Twilio, AWS SNS ou similar
  - Implementar envio de códigos por WhatsApp
  - Implementar envio de códigos por SMS
  - Adicionar tratamento de erros de envio
  - _Requirements: 3.1, 9.1, 9.2_

- [ ] 15. Criar script de migração de dados
  - Migrar usuários com status=true para status='ACTIVE'
  - Migrar usuários com status=false para status='PENDING'
  - Adicionar emailVerified=true para usuários ativos
  - Adicionar phoneVerified=false para todos usuários
  - Adicionar lastLoginAt=null para usuários sem histórico
  - _Requirements: 7.1, 7.2_

- [ ] 16. Implementar tratamento de erros padronizado
  - Criar ErrorResponse interface
  - Criar códigos de erro específicos (AUTH_INVALID_CREDENTIALS, BUSINESS_EMAIL_EXISTS, etc.)
  - Implementar ExceptionFilter global
  - Adicionar mensagens de erro em português
  - _Requirements: 1.3, 1.4, 2.3, 2.4, 2.5, 3.3, 3.4, 3.5, 8.5_

- [ ] 17. Adicionar rate limiting e segurança
  - Implementar rate limiting para login (máx 5 tentativas por minuto)
  - Implementar rate limiting para envio de códigos (máx 3 por hora)
  - Implementar rate limiting para criação de contas (máx 3 por IP por dia)
  - Adicionar CORS configurado para domínios conhecidos
  - Adicionar helmet para headers de segurança
  - _Requirements: 3.5_

- [ ] 18. Checkpoint final - Garantir que todos os testes passam
  - Ensure all tests pass, ask the user if questions arise.