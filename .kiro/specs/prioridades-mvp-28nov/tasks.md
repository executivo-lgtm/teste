# Implementation Plan - Prioridades MVP 28/Nov

## 🎯 Objetivo

Implementar funcionalidades CRÍTICAS para permitir vendas até 28/11. Foco em **reutilizar código existente** e completar apenas o essencial.

## ✅ O que JÁ está pronto (não mexer)

- Backend: Auth, Checkout, Student, Webhook, Adquirentes
- Frontend: CheckoutPublicView, StudentAreaView, ProducerSalesView
- Database: Schema base, migrations
- Integrações: Asaas e Pagarme funcionando

## 🔨 O que precisa ser implementado

---

## FASE 1: Backend Core (DIA 1)

### - [ ] 1. Implementar DashboardModule

- [ ] 1.1 Criar DashboardService com métodos de métricas
  - Implementar `getProducerMetrics(userId)` - retorna vendas hoje, receita mensal, produtos ativos, alunos ativos
  - Implementar `getRecentSales(userId, limit)` - retorna últimas N vendas
  - Implementar `getTopProducts(userId, limit)` - retorna produtos mais vendidos
  - Implementar `getSalesChart(userId, period)` - retorna dados para gráfico (placeholder)
  - _Requirements: 1.1, 1.2, 1.4, 10.4_

- [ ] 1.2 Criar DashboardController com endpoints
  - Endpoint `GET /dashboard/metrics` - retorna métricas principais
  - Endpoint `GET /dashboard/recent-sales` - retorna vendas recentes
  - Endpoint `GET /dashboard/top-products` - retorna top produtos
  - Endpoint `GET /dashboard/sales-chart` - retorna dados do gráfico
  - Adicionar guard JWT para proteger rotas
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 1.3 Criar DashboardModule e registrar no AppModule
  - Criar arquivo `dashboard.module.ts`
  - Importar PrismaModule
  - Exportar DashboardService
  - Registrar no AppModule
  - _Requirements: 1.1_

### - [ ] 2. Implementar FinancialModule

- [ ] 2.1 Criar FinancialService com lógica de saldo e saques
  - Implementar `getBalance(userId)` - calcula saldo disponível e pendente
  - Implementar `getTransactions(userId, filters)` - lista transações com filtros
  - Implementar `requestWithdrawal(userId, amount, bankData)` - cria solicitação de saque
  - Implementar `getWithdrawals(userId)` - lista saques do produtor
  - Implementar validação de saldo disponível
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 2.2 Criar FinancialController com endpoints
  - Endpoint `GET /financial/balance` - retorna saldo
  - Endpoint `GET /financial/transactions` - lista transações
  - Endpoint `POST /financial/withdrawals` - solicita saque
  - Endpoint `GET /financial/withdrawals` - lista saques
  - Adicionar guard JWT para proteger rotas
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 2.3 Criar FinancialModule e registrar no AppModule
  - Criar arquivo `financial.module.ts`
  - Importar PrismaModule
  - Exportar FinancialService
  - Registrar no AppModule
  - _Requirements: 6.1_

### - [ ] 3. Atualizar CheckoutController para usar PaymentMethods

- [ ] 3.1 Modificar endpoint de compra para aceitar método de pagamento
  - Atualizar `POST /checkout/:id/purchase` para receber `paymentMethod` no body
  - Validar que paymentMethod é 'single', 'monthly' ou 'contract'
  - Passar paymentMethod para PurchaseService
  - _Requirements: 4.5, 9.3_

- [ ] 3.2 Atualizar PurchaseService para processar método selecionado
  - Modificar `createPurchaseWithMethod` para usar PaymentMethodsService
  - Garantir que cálculos estão corretos para cada método
  - Retornar detalhes do método no response
  - _Requirements: 4.5, 7.1, 7.2, 7.3_

### - [ ] 4. Adicionar endpoint público para obter métodos de pagamento

- [ ] 4.1 Criar endpoint GET /offers/:id/payment-methods
  - Endpoint público (sem autenticação)
  - Retorna os 3 métodos calculados para a oferta
  - Usar PaymentMethodsService.calculatePaymentMethods
  - _Requirements: 4.4_

### - [ ] 5. Checkpoint - Testar Backend

- Testar criação de produto via Postman/Insomnia
- Testar criação de oferta via Postman/Insomnia
- Testar cálculo de métodos de pagamento
- Testar endpoints de dashboard
- Testar endpoints financeiros
- Verificar se não há erros de compilação

---

## FASE 2: Frontend Painéis (DIA 2)

### - [ ] 6. Implementar DashboardHomeView

- [ ] 6.1 Criar componente DashboardHomeView.vue
  - Criar estrutura básica com grid de métricas
  - Adicionar 4 cards de métricas (vendas hoje, receita mensal, produtos ativos, alunos)
  - Adicionar seção de vendas recentes (últimas 5)
  - Adicionar seção de ações rápidas (botões)
  - Adicionar seção de produtos em destaque (top 3)
  - Adicionar placeholder para gráfico
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 6.2 Integrar com API do dashboard
  - Criar método `loadDashboardData()` que chama `/dashboard/metrics`
  - Criar método para carregar vendas recentes
  - Criar método para carregar top produtos
  - Adicionar loading states
  - Adicionar error handling
  - _Requirements: 1.1, 1.2, 1.4_

- [ ] 6.3 Adicionar rota no router
  - Adicionar rota `/produtor/inicio` ou `/produtor/dashboard`
  - Configurar como rota protegida (requiresAuth)
  - Definir como rota padrão após login de produtor
  - _Requirements: 1.1_

### - [ ] 7. Implementar ProductsView

- [ ] 7.1 Criar componente ProductsView.vue
  - Criar tabela de produtos com colunas: nome, categoria, preço, status, vendas, ações
  - Adicionar botão "Criar Produto"
  - Adicionar ações: editar, excluir, criar oferta
  - Adicionar estados de loading e empty state
  - _Requirements: 3.3, 3.4, 3.5_

- [ ] 7.2 Criar modal ProductForm.vue
  - Formulário com campos: nome, descrição, categoria, preço, tipo de entrega
  - Validação de campos obrigatórios
  - Modo criar e editar
  - Integração com API POST /products e PUT /products/:id
  - _Requirements: 3.1, 3.2, 3.4_

- [ ] 7.3 Integrar com API de produtos
  - Método `loadProducts()` - GET /products
  - Método `createProduct(data)` - POST /products
  - Método `updateProduct(id, data)` - PUT /products/:id
  - Método `deleteProduct(id)` - DELETE /products/:id com confirmação
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 7.4 Adicionar rota no router
  - Adicionar rota `/produtor/produtos`
  - Configurar como rota protegida
  - Adicionar link no menu lateral
  - _Requirements: 3.3_

### - [ ] 8. Implementar OffersView

- [ ] 8.1 Criar componente OffersView.vue
  - Criar tabela de ofertas com colunas: nome, produto, preço, métodos, status, vendas, link, ações
  - Adicionar botão "Criar Oferta"
  - Adicionar ações: editar, excluir, copiar link
  - Adicionar estados de loading e empty state
  - _Requirements: 5.4_

- [ ] 8.2 Criar modal OfferForm.vue
  - Formulário com campos: produto (select), nome, descrição, preço, preço original
  - Seção para configurar método único (desconto %)
  - Seção para configurar método mensal (parcelas, juros)
  - Seção para configurar método recorrente (meses, taxa setup, desconto mensal)
  - Campo data de expiração (opcional)
  - Validação de campos
  - _Requirements: 5.1, 5.2_

- [ ] 8.3 Integrar com API de ofertas
  - Método `loadOffers()` - GET /offers/my
  - Método `createOffer(data)` - POST /products/:id/offers
  - Método `updateOffer(id, data)` - PUT /offers/:id
  - Método `deleteOffer(id)` - DELETE /offers/:id com confirmação
  - Método `copyCheckoutLink(offer)` - copia URL pública
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 8.4 Adicionar rota no router
  - Adicionar rota `/produtor/ofertas`
  - Configurar como rota protegida
  - Adicionar link no menu lateral
  - _Requirements: 5.4_

### - [ ] 9. Implementar FinancialView

- [ ] 9.1 Criar componente FinancialView.vue
  - Criar 3 cards de saldo: disponível, pendente, total
  - Adicionar tabela de transações com filtros
  - Adicionar botão "Solicitar Saque"
  - Adicionar tabela de histórico de saques
  - _Requirements: 6.1, 6.2, 6.4_

- [ ] 9.2 Criar modal WithdrawalForm.vue
  - Formulário com campo valor
  - Validação de saldo disponível
  - Campos de dados bancários (se não cadastrados)
  - Confirmação antes de enviar
  - _Requirements: 6.3_

- [ ] 9.3 Integrar com API financeira
  - Método `loadBalance()` - GET /financial/balance
  - Método `loadTransactions(filters)` - GET /financial/transactions
  - Método `requestWithdrawal(data)` - POST /financial/withdrawals
  - Método `loadWithdrawals()` - GET /financial/withdrawals
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 9.4 Adicionar rota no router
  - Adicionar rota `/produtor/financeiro`
  - Configurar como rota protegida
  - Adicionar link no menu lateral
  - _Requirements: 6.1_

### - [ ] 10. Melhorar ProducerSalesView

- [ ] 10.1 Adicionar filtros na view de vendas
  - Filtro por status (todos, pendente, pago, cancelado, reembolsado)
  - Filtro por período (hoje, semana, mês, personalizado)
  - Filtro por produto (select com todos os produtos)
  - Botão "Limpar Filtros"
  - _Requirements: 2.1, 2.3_

- [ ] 10.2 Adicionar exportação CSV
  - Botão "Exportar CSV"
  - Gerar CSV com vendas filtradas
  - Incluir todas as colunas relevantes
  - Download automático
  - _Requirements: 2.4_

- [ ] 10.3 Melhorar visualização de detalhes
  - Modal com todos os detalhes da venda
  - Dados do comprador
  - Dados do produto
  - Dados do pagamento
  - Histórico de status
  - _Requirements: 2.2_

### - [ ] 11. Checkpoint - Testar Frontend Painéis

- Testar navegação entre painéis
- Testar criação de produto
- Testar criação de oferta
- Testar visualização de vendas
- Testar filtros de vendas
- Testar painel financeiro
- Verificar se não há erros no console

---

## FASE 3: Checkout e Integração (DIA 3)

### - [ ] 12. Atualizar CheckoutPublicView para 3 métodos

- [ ] 12.1 Adicionar seleção de método de pagamento
  - Criar componente PaymentMethodSelector.vue
  - 3 cards clicáveis: Pagamento Único, Mensal, Recorrente
  - Destacar método selecionado
  - Exibir detalhes de cada método (desconto, parcelas, etc.)
  - _Requirements: 4.4, 9.3_

- [ ] 12.2 Carregar métodos de pagamento da API
  - Chamar GET /offers/:id/payment-methods ao carregar checkout
  - Armazenar métodos no state
  - Exibir cálculos corretos para cada método
  - _Requirements: 4.4_

- [ ] 12.3 Atualizar formulário de compra
  - Adicionar campo hidden com método selecionado
  - Enviar paymentMethod no POST /checkout/:id/purchase
  - Exibir valor final correto baseado no método
  - _Requirements: 4.5, 9.3_

- [ ] 12.4 Atualizar página de confirmação
  - Exibir detalhes do método escolhido
  - Exibir QR Code para PIX (método único)
  - Exibir instruções para cartão (método mensal)
  - Exibir detalhes da assinatura (método recorrente)
  - _Requirements: 4.5, 7.1, 7.2, 7.3_

### - [ ] 13. Testar fluxo completo de compra

- [ ] 13.1 Testar compra com pagamento único (PIX)
  - Criar produto e oferta com desconto
  - Acessar checkout público
  - Selecionar método único
  - Finalizar compra
  - Verificar QR Code gerado
  - Simular pagamento no sandbox Asaas
  - Verificar webhook recebido
  - Verificar status atualizado para "pago"
  - Verificar acesso liberado na área do aluno
  - _Requirements: 4.1, 4.5, 7.1, 8.1, 9.1, 9.4, 9.5_

- [ ] 13.2 Testar compra com pagamento mensal (Cartão)
  - Criar oferta com parcelamento 3x
  - Acessar checkout público
  - Selecionar método mensal
  - Finalizar compra com dados de cartão
  - Verificar processamento na adquirente
  - Verificar webhook recebido
  - Verificar status atualizado
  - Verificar acesso liberado
  - _Requirements: 4.2, 4.5, 7.2, 8.1, 9.1, 9.4, 9.5_

- [ ] 13.3 Testar compra com recorrente (Assinatura)
  - Criar oferta com contrato 12 meses
  - Acessar checkout público
  - Selecionar método recorrente
  - Finalizar compra
  - Verificar assinatura criada na adquirente
  - Verificar webhook recebido
  - Verificar status atualizado
  - Verificar acesso liberado
  - _Requirements: 4.3, 4.5, 7.3, 8.1, 9.1, 9.4, 9.5_

### - [ ] 14. Ajustar webhooks e notificações

- [ ] 14.1 Verificar WebhookService processa todos os eventos
  - Confirmar que webhook de pagamento confirmado atualiza order
  - Confirmar que webhook de cancelamento remove acesso
  - Confirmar que webhook de assinatura cria cobrança recorrente
  - Adicionar logs detalhados de todos os webhooks
  - _Requirements: 7.4, 7.5_

- [ ] 14.2 Implementar atualização de saldo após pagamento
  - Quando webhook confirma pagamento, atualizar saldo do produtor
  - Criar transaction record
  - Atualizar balance disponível
  - _Requirements: 6.5_

- [ ] 14.3 Implementar notificações por email
  - Email para comprador após compra (com acesso)
  - Email para produtor após venda
  - Email para comprador após pagamento confirmado
  - Email para produtor após saque solicitado
  - _Requirements: 9.5_

### - [ ] 15. Checkpoint - Testar Integração Completa

- Criar produto → Criar oferta → Comprar (3 métodos) → Verificar acesso
- Verificar webhooks funcionando
- Verificar saldo atualizado
- Verificar vendas aparecendo no painel
- Verificar métricas do dashboard atualizadas
- Verificar emails enviados

---

## FASE 4: Ajustes Finais e Deploy (DIA 4)

### - [ ] 16. Correções de bugs e melhorias de UX

- [ ] 16.1 Revisar e corrigir bugs encontrados nos testes
  - Listar todos os bugs encontrados
  - Priorizar por criticidade
  - Corrigir bugs críticos primeiro
  - Testar correções

- [ ] 16.2 Melhorias de UX básicas
  - Adicionar loading spinners em todas as ações
  - Adicionar mensagens de sucesso/erro claras
  - Adicionar confirmações antes de ações destrutivas
  - Melhorar mensagens de validação
  - _Requirements: Todos_

- [ ] 16.3 Adicionar tratamento de erros robusto
  - Try-catch em todas as chamadas de API
  - Mensagens de erro user-friendly
  - Fallbacks para quando API falhar
  - Logs de erros no console (dev) e Sentry (prod)

### - [ ] 17. Testes manuais completos

- [ ] 17.1 Testar fluxo do produtor
  - [ ] Login como produtor
  - [ ] Visualizar dashboard
  - [ ] Criar produto
  - [ ] Editar produto
  - [ ] Criar oferta com 3 métodos
  - [ ] Editar oferta
  - [ ] Copiar link do checkout
  - [ ] Visualizar vendas
  - [ ] Filtrar vendas
  - [ ] Exportar vendas CSV
  - [ ] Visualizar financeiro
  - [ ] Solicitar saque

- [ ] 17.2 Testar fluxo do comprador
  - [ ] Acessar checkout público
  - [ ] Visualizar 3 métodos de pagamento
  - [ ] Comprar com método único (PIX)
  - [ ] Comprar com método mensal (Cartão)
  - [ ] Comprar com método recorrente (Assinatura)
  - [ ] Receber email de confirmação
  - [ ] Acessar área do aluno
  - [ ] Visualizar produto comprado
  - [ ] Acessar conteúdo do produto

- [ ] 17.3 Testar fluxo de webhooks
  - [ ] Simular pagamento confirmado
  - [ ] Verificar status atualizado
  - [ ] Verificar saldo atualizado
  - [ ] Verificar acesso liberado
  - [ ] Simular cancelamento
  - [ ] Verificar acesso removido

### - [ ] 18. Preparar para deploy em produção

- [ ] 18.1 Configurar variáveis de ambiente de produção
  - Configurar DATABASE_URL de produção
  - Configurar chaves de API das adquirentes (produção)
  - Configurar URLs de webhook
  - Configurar SMTP para emails
  - Configurar domínio e CORS

- [ ] 18.2 Executar migrations no banco de produção
  - Backup do banco antes de migrar
  - Executar `npx prisma migrate deploy`
  - Verificar schema atualizado
  - Testar conexão

- [ ] 18.3 Build e deploy do backend
  - Executar `npm run build` no backend
  - Fazer upload para servidor/AWS
  - Reiniciar serviço
  - Verificar logs de inicialização
  - Testar health check

- [ ] 18.4 Build e deploy do frontend
  - Executar `npm run build` no frontend
  - Fazer upload para S3/CloudFront ou servidor
  - Invalidar cache do CloudFront
  - Verificar site carregando
  - Testar rotas

### - [ ] 19. Testes em produção

- [ ] 19.1 Smoke tests em produção
  - [ ] Login funciona
  - [ ] Dashboard carrega
  - [ ] Criar produto funciona
  - [ ] Criar oferta funciona
  - [ ] Checkout público abre
  - [ ] Compra de teste funciona (sandbox)

- [ ] 19.2 Configurar monitoramento
  - Configurar logs centralizados
  - Configurar alertas de erro
  - Configurar monitoramento de uptime
  - Configurar dashboard de métricas

### - [ ] 20. Documentação e handoff

- [ ] 20.1 Documentar funcionalidades implementadas
  - Criar guia rápido para produtores
  - Documentar fluxo de criação de produto/oferta
  - Documentar métodos de pagamento
  - Documentar como solicitar saque

- [ ] 20.2 Documentar pontos de atenção
  - Listar funcionalidades que ficaram de fora
  - Listar melhorias futuras
  - Listar bugs conhecidos (se houver)
  - Listar limitações atuais

---

## 📊 Resumo de Prioridades

**CRÍTICO (Deve funcionar 100%):**
- ✅ Criar produto
- ✅ Criar oferta com 3 métodos
- ✅ Checkout público funcional
- ✅ Compra com PIX, Cartão e Assinatura
- ✅ Webhooks atualizando status
- ✅ Acesso do aluno ao produto
- ✅ Dashboard com métricas
- ✅ Painel de vendas
- ✅ Painel financeiro

**IMPORTANTE (Deve ter, mas pode ser simples):**
- Filtros de vendas
- Exportação CSV
- Solicitar saque
- Emails de notificação

**DESEJÁVEL (Pode ficar para depois):**
- Gráficos bonitos no dashboard
- Área de membros completa
- Upload de vídeos/PDFs
- Relatórios avançados
- Integrações extras

## 🎯 Critérios de Sucesso

**MVP está pronto quando:**
1. ✅ Produtor consegue criar produto
2. ✅ Produtor consegue criar oferta
3. ✅ Comprador consegue comprar (3 métodos)
4. ✅ Pagamento é processado na adquirente
5. ✅ Webhook atualiza status
6. ✅ Aluno consegue acessar produto
7. ✅ Produtor vê venda no painel
8. ✅ Produtor vê saldo no financeiro
9. ✅ Produtor consegue solicitar saque
10. ✅ Sistema está em produção e funcionando

**Prazo:** 28/11 (sexta) - máximo 30/11 (domingo)
