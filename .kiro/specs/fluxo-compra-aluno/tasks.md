# Implementation Plan - Fluxo de Compra e Área do Aluno

- [x] 1. Criar modelos e migrations do banco de dados





  - Criar migration para tabela Purchase
  - Criar migration para tabela ProductAccess  
  - Atualizar tabela CheckoutOrder com campos qrCode, qrCodeImage, gateway


  - Atualizar tabela User com campos hasPassword e purchaseOrigin
  - Criar índices para performance (userId, productId, email, CPF)








  - _Requirements: 2.1, 2.4, 3.1, 3.2_

- [ ] 2. Implementar validações específicas de checkout
- [ ] 2.1 Criar CheckoutValidationService
  - Implementar validateCpf com verificação de dígitos
  - Implementar validateFullName (mínimo 2 palavras)
  - Implementar validateCheckoutData completo

  - _Requirements: 8.2, 8.4, 8.5_


- [ ]* 2.2 Escrever teste de propriedade para validação de CPF
  - **Property 27: CPF validation checks format and digits**



  - **Validates: Requirements 8.2**

- [ ]* 2.3 Escrever teste de propriedade para validação de nome completo
  - **Property 28: Full name validation requires two words**
  - **Validates: Requirements 8.4**

- [ ]* 2.4 Escrever teste de propriedade para mensagens de erro
  - **Property 29: Validation errors return specific messages**
  - **Validates: Requirements 8.5**

- [ ] 3. Implementar PurchaseService
- [ ] 3.1 Criar PurchaseService base
  - Implementar createPurchase (cria order e purchase)
  - Implementar generatePixPayment (integra com gateways)
  - Implementar confirmPayment (processa confirmação)
  - Implementar linkProductToUser (cria ProductAccess)
  - Implementar getUserPurchases (lista compras do usuário)
  - _Requirements: 1.3, 1.4, 3.1, 3.2_

- [ ]* 3.2 Escrever teste de propriedade para criação de order
  - **Property 1: Valid checkout data creates pending order**
  - **Validates: Requirements 1.3**

- [ ]* 3.3 Escrever teste de propriedade para geração de PIX
  - **Property 2: Order creation generates PIX payment**
  - **Validates: Requirements 1.4**

- [x]* 3.4 Escrever teste de propriedade para resposta PIX





  - **Property 3: PIX payment response contains required fields**
  - **Validates: Requirements 1.5**

- [ ]* 3.5 Escrever teste de propriedade para vínculo de produto
  - **Property 9: Approved payment creates product link**
  - **Validates: Requirements 3.1**

- [ ]* 3.6 Escrever teste de propriedade para metadados do vínculo
  - **Property 10: Product link includes purchase metadata**
  - **Validates: Requirements 3.2, 3.4**

- [ ]* 3.7 Escrever teste de propriedade para conclusão de order
  - **Property 11: Product link completes order**
  - **Validates: Requirements 3.3**

- [ ]* 3.8 Escrever teste de propriedade para prevenção de duplicatas
  - **Property 12: Duplicate product links are prevented**
  - **Validates: Requirements 3.5**

- [ ] 4. Implementar lógica de criação automática de contas
- [ ] 4.1 Adicionar método createAccountFromPurchase no AuthService
  - Verificar se email já existe
  - Criar conta com status ACTIVE se não existir
  - Usar dados do checkout (nome, email, telefone, CPF)




  - Marcar hasPassword=false e purchaseOrigin=true
  - Criar registro PendingRegistration com source="purchase"
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ]* 4.2 Escrever teste de propriedade para criação de conta nova
  - **Property 4: Payment confirmation creates account for new email**
  - **Validates: Requirements 2.1**

- [ ]* 4.3 Escrever teste de propriedade para reutilização de conta
  - **Property 5: Payment confirmation reuses existing account**
  - **Validates: Requirements 2.2**

- [ ]* 4.4 Escrever teste de propriedade para dados da conta
  - **Property 6: Auto-created account uses checkout data**
  - **Validates: Requirements 2.3**






- [ ]* 4.5 Escrever teste de propriedade para acesso sem senha
  - **Property 7: Auto-created account allows passwordless access**
  - **Validates: Requirements 2.4**

- [ ]* 4.6 Escrever teste de propriedade para origem da compra
  - **Property 8: Purchase origin is recorded**
  - **Validates: Requirements 2.5**

- [ ] 5. Implementar StudentService
- [ ] 5.1 Criar StudentService
  - Implementar getStudentProducts (lista produtos do aluno)
  - Implementar checkProductAccess (verifica se tem acesso)
  - Implementar getProductContent (retorna conteúdo do produto)
  - _Requirements: 4.1, 4.2_

- [ ]* 5.2 Escrever teste de propriedade para listagem de produtos
  - **Property 13: Student area shows all linked products**
  - **Validates: Requirements 4.1**

- [ ]* 5.3 Escrever teste de propriedade para campos obrigatórios
  - **Property 14: Product list contains required fields**
  - **Validates: Requirements 4.2**

- [ ]* 5.4 Escrever teste de propriedade para controle de acesso
  - **Property 15: Unauthenticated access redirects to login**
  - **Validates: Requirements 4.5**

- [x] 6. Implementar WebhookService




- [ ] 6.1 Criar WebhookService
  - Implementar processAsaasWebhook
  - Implementar processPagarmeWebhook
  - Implementar validateWebhookSignature para cada gateway
  - Implementar handlePaymentApproved
  - Implementar handlePaymentFailed
  - Adicionar logging completo de payloads
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ]* 6.2 Escrever teste de propriedade para validação Asaas
  - **Property 16: Asaas webhook validates signature**
  - **Validates: Requirements 5.1**





- [ ]* 6.3 Escrever teste de propriedade para validação Pagarme
  - **Property 17: Pagarme webhook validates signature**


  - **Validates: Requirements 5.2**

- [ ]* 6.4 Escrever teste de propriedade para pagamento aprovado
  - **Property 18: Approved payment event completes order**


  - **Validates: Requirements 5.3**

- [ ]* 6.5 Escrever teste de propriedade para pagamento falho
  - **Property 19: Failed payment event marks order failed**


  - **Validates: Requirements 5.4**

- [x]* 6.6 Escrever teste de propriedade para logging de erros


  - **Property 20: Webhook errors are logged**

  - **Validates: Requirements 5.5**

- [ ]* 6.7 Escrever teste de propriedade para logging de payloads
  - **Property 37: Webhook payloads are logged**
  - **Validates: Requirements 10.4**

- [ ] 7. Implementar fluxo de login sem senha
- [ ] 7.1 Atualizar AuthService para suportar login sem senha
  - Detectar contas com hasPassword=false
  - Oferecer opção de criar senha ou magic link
  - Implementar definição de primeira senha
  - Atualizar hasPassword para true após definir senha
  - _Requirements: 6.1, 6.2, 6.3_

- [ ]* 7.2 Escrever teste de propriedade para alternativas sem senha
  - **Property 21: Passwordless login offers alternatives**
  - **Validates: Requirements 6.2**

- [ ]* 7.3 Escrever teste de propriedade para primeira senha
  - **Property 22: First password definition updates account**
  - **Validates: Requirements 6.3**

- [ ] 8. Criar controllers e endpoints
- [ ] 8.1 Atualizar CheckoutController
  - POST /checkout/:id/purchase (criar compra pública)
  - GET /checkout/:id/payment-status (verificar status)
  - _Requirements: 1.1, 1.3, 1.4_

- [ ] 8.2 Criar StudentController
  - GET /student/products (listar produtos do aluno)
  - GET /student/products/:id (acessar produto específico)
  - GET /student/products/:id/content (obter conteúdo)
  - _Requirements: 4.1, 4.2, 4.3_

- [ ] 8.3 Atualizar WebhookController
  - POST /webhook/asaas (processar webhook Asaas)
  - POST /webhook/pagarme (processar webhook Pagarme)
  - Adicionar validação de assinatura
  - _Requirements: 5.1, 5.2_

- [ ] 8.4 Criar ProducerSalesController
  - GET /producer/sales (listar vendas)
  - GET /producer/sales/:id (detalhes da venda)
  - GET /producer/sales/stats (métricas)
  - _Requirements: 7.1, 7.2, 7.5_

- [ ] 9. Implementar dashboard de vendas do produtor
- [ ] 9.1 Criar ProducerSalesService
  - Implementar getProducerSales (lista vendas do produtor)
  - Implementar getSaleDetails (detalhes de uma venda)
  - Implementar getSalesStats (métricas e relatórios)
  - Implementar filterByStatus (filtrar por status)
  - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [ ]* 9.2 Escrever teste de propriedade para isolamento de vendas
  - **Property 23: Producer sees only own product orders**
  - **Validates: Requirements 7.1**

- [ ]* 9.3 Escrever teste de propriedade para campos de venda
  - **Property 24: Sales list contains required fields**
  - **Validates: Requirements 7.2**

- [ ]* 9.4 Escrever teste de propriedade para filtro de status
  - **Property 25: Status filter returns matching orders**
  - **Validates: Requirements 7.3**

- [ ]* 9.5 Escrever teste de propriedade para métricas
  - **Property 26: Sales metrics are calculated correctly**
  - **Validates: Requirements 7.5**

- [ ] 10. Implementar sistema de notificações por email
- [ ] 10.1 Criar EmailNotificationService
  - Implementar sendPurchaseConfirmation (email para comprador)
  - Implementar sendSaleNotification (email para produtor)
  - Implementar sendFirstAccessInstructions (para contas sem senha)
  - Adicionar retry logic para falhas
  - Criar templates de email
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ]* 10.2 Escrever teste de propriedade para email de confirmação
  - **Property 30: Payment confirmation sends buyer email**
  - **Validates: Requirements 9.1**

- [ ]* 10.3 Escrever teste de propriedade para link de acesso
  - **Property 31: Confirmation email includes access link**
  - **Validates: Requirements 9.2**

- [ ]* 10.4 Escrever teste de propriedade para notificação ao produtor
  - **Property 32: Sale notification sent to producer**
  - **Validates: Requirements 9.3**

- [ ]* 10.5 Escrever teste de propriedade para instruções sem senha
  - **Property 33: Passwordless buyer gets access instructions**
  - **Validates: Requirements 9.4**

- [ ]* 10.6 Escrever teste de propriedade para retry de email
  - **Property 34: Failed email sends are logged and retried**
  - **Validates: Requirements 9.5**

- [ ] 11. Implementar sistema de auditoria e logging
- [ ] 11.1 Criar AuditService
  - Implementar logOrderCreation (registra criação de order)
  - Implementar logStatusChange (registra mudanças de status)
  - Implementar logWebhookProcessing (registra webhooks)
  - Implementar logError (registra erros com contexto)
  - _Requirements: 10.1, 10.2, 10.4, 10.5_

- [ ]* 11.2 Escrever teste de propriedade para metadados de order
  - **Property 35: Orders include audit metadata**
  - **Validates: Requirements 10.1**

- [ ]* 11.3 Escrever teste de propriedade para histórico de status
  - **Property 36: Order status changes are tracked**
  - **Validates: Requirements 10.2**

- [ ]* 11.4 Escrever teste de propriedade para contexto de erros
  - **Property 38: Errors include full context**
  - **Validates: Requirements 10.5**

- [ ] 12. Checkpoint - Garantir que todos os testes do backend passam
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Criar página pública de produto (frontend)
- [ ] 13.1 Criar ProductPublicPage.vue
  - Exibir informações do produto
  - Renderizar formulário de checkout
  - Integrar com CheckoutForm component
  - _Requirements: 1.1_

- [ ] 13.2 Criar CheckoutForm.vue
  - Campos: nome, email, CPF, telefone
  - Validação em tempo real
  - Submissão e exibição de PIX
  - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [ ] 13.3 Criar PixPayment.vue
  - Exibir QR Code
  - Exibir código copiável
  - Polling de status de pagamento
  - _Requirements: 1.5_

- [ ] 14. Criar área do aluno (frontend)
- [ ] 14.1 Criar StudentArea.vue
  - Listar produtos comprados
  - Exibir cards com nome, imagem, data
  - Botão de acesso para cada produto
  - Mensagem quando não há produtos
  - _Requirements: 4.1, 4.2, 4.4_

- [ ] 14.2 Criar StudentProductCard.vue
  - Exibir informações do produto
  - Botão de acesso
  - Data de compra
  - _Requirements: 4.2_

- [ ] 14.3 Adicionar rota /aluno/meus-cursos
  - Configurar rota protegida
  - Adicionar guard de autenticação
  - _Requirements: 4.1, 4.5_

- [ ] 15. Criar dashboard de vendas do produtor (frontend)
- [ ] 15.1 Criar ProducerSales.vue
  - Listar vendas dos produtos
  - Filtros por status
  - Exibir métricas
  - _Requirements: 7.1, 7.2, 7.3, 7.5_

- [ ] 15.2 Criar SaleDetailsModal.vue
  - Exibir detalhes completos da venda
  - Informações do comprador
  - Status e histórico
  - _Requirements: 7.4_

- [ ] 16. Implementar fluxo de login sem senha (frontend)
- [ ] 16.1 Atualizar LoginView.vue
  - Detectar contas sem senha
  - Exibir opções (criar senha ou magic link)
  - Fluxo de primeira senha
  - _Requirements: 6.1, 6.2, 6.3_

- [ ] 16.2 Criar SetPasswordModal.vue
  - Formulário de definição de senha
  - Validação de complexidade
  - Confirmação de senha
  - _Requirements: 6.3_

- [ ] 17. Integrar com gateways de pagamento
- [ ] 17.1 Atualizar AsaasService
  - Implementar geração de PIX
  - Implementar validação de webhook
  - Adicionar tratamento de erros
  - _Requirements: 1.4, 5.1_

- [ ] 17.2 Atualizar PagarmeService
  - Implementar geração de PIX
  - Implementar validação de webhook
  - Adicionar tratamento de erros
  - _Requirements: 1.4, 5.2_

- [ ] 18. Implementar sistema de retry e resiliência
  - Adicionar retry para chamadas de gateway
  - Implementar circuit breaker
  - Adicionar fallback entre gateways
  - Queue para processamento de webhooks
  - _Requirements: 5.5, 9.5_

- [ ] 19. Adicionar rate limiting e segurança
  - Rate limiting em endpoints públicos
  - Validação de CORS
  - Sanitização de inputs
  - Proteção contra CSRF
  - _Requirements: 1.1, 5.1, 5.2_

- [ ] 20. Checkpoint final - Garantir que todos os testes passam
  - Ensure all tests pass, ask the user if questions arise.
