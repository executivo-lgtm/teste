# Design Document - Prioridades MVP 28/Nov

## Overview

Este design foca na implementação das funcionalidades CRÍTICAS do MVP da Plenna para o prazo de 28/11. A estratégia é **aproveitar ao máximo o código já implementado** e completar apenas o que falta para ter um sistema funcional end-to-end.

**Princípios de Design:**
1. **Reutilizar código existente** - Backend base, autenticação e integrações já estão prontos
2. **Implementação mínima viável** - Focar em funcionalidade, não em estética
3. **Priorizar fluxo completo** - Criar → Vender → Entregar deve funcionar 100%
4. **Integração real** - Usar Asaas/Pagarme de verdade, não mocks

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (Vue 3)                        │
├─────────────────────────────────────────────────────────────┤
│  Painéis Produtor:                                          │
│  - Dashboard (Início)                                        │
│  - Vendas (Lista + Detalhes)                                │
│  - Produtos (CRUD)                                           │
│  - Ofertas (CRUD)                                            │
│  - Financeiro (Saldo + Saques)                              │
│                                                              │
│  Área Pública:                                               │
│  - Checkout (Compra sem login)                              │
│                                                              │
│  Área Aluno:                                                 │
│  - Minhas Compras                                            │
│  - Visualizar Produto                                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (NestJS)                          │
├─────────────────────────────────────────────────────────────┤
│  Módulos Existentes (✅ Prontos):                           │
│  - AuthModule (login, cadastro, sessões)                    │
│  - CheckoutModule (validação, purchase)                     │
│  - StudentModule (área do aluno)                            │
│  - WebhookModule (receber notificações)                     │
│  - AdquirentesModule (Asaas, Pagarme)                       │
│                                                              │
│  Módulos Novos (🔨 Implementar):                            │
│  - ProductsModule (CRUD produtos)                            │
│  - OffersModule (CRUD ofertas)                              │
│  - PaymentMethodsModule (3 métodos)                         │
│  - DashboardModule (métricas)                               │
│  - FinancialModule (saldo, saques)                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Webhooks
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    ADQUIRENTES                               │
├─────────────────────────────────────────────────────────────┤
│  - Asaas (PIX, Cartão, Assinatura)                         │
│  - Pagarme (PIX, Cartão, Assinatura)                       │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema (Prisma)

**Tabelas Existentes:**
- `User` - Usuários (produtores e alunos)
- `Product` - Produtos digitais
- `CheckoutBuild` - Ofertas/Checkouts
- `CheckoutOrder` - Pedidos/Vendas
- `Transaction` - Transações financeiras
- `Withdrawal` - Saques

**Campos Adicionados:**
- `CheckoutBuild`: `paymentType`, `installments`, `contractMonths`, `discountPercent`, `expiresAt`, `maxUses`, `status`
- `CheckoutOrder`: `paymentMethod`, `installmentCount`, `subscriptionId`

## Components and Interfaces

### Backend Components

#### 1. ProductsModule (✅ JÁ IMPLEMENTADO)

**ProductsService:**
```typescript
- createProduct(userId, productData) // Criar produto
- getProducerProducts(userId) // Listar produtos do produtor
- getProduct(productId, userId) // Obter produto específico
- updateProduct(productId, userId, updateData) // Atualizar produto
- deleteProduct(productId, userId) // Deletar produto
```

**ProductsController:**
```typescript
POST   /products              // Criar produto
GET    /products              // Listar meus produtos
GET    /products/:id          // Obter produto
PUT    /products/:id          // Atualizar produto
DELETE /products/:id          // Deletar produto
```

#### 2. OffersModule (Usar CheckoutBuild existente)

**OffersService:**
```typescript
- createOffer(userId, offerData) // Criar oferta
- getProducerOffers(userId) // Listar ofertas do produtor
- getPublicOffer(offerId) // Obter oferta pública (checkout)
- updateOffer(offerId, userId, updateData) // Atualizar oferta
- deleteOffer(offerId, userId) // Deletar oferta
```

**OffersController:**
```typescript
POST   /products/:id/offers   // Criar oferta para produto
GET    /offers/my             // Listar minhas ofertas
GET    /offers/:id            // Obter oferta pública (sem auth)
PUT    /offers/:id            // Atualizar oferta
DELETE /offers/:id            // Deletar oferta
```

#### 3. PaymentMethodsModule (✅ JÁ IMPLEMENTADO)

**PaymentMethodsService:**
```typescript
- calculatePaymentMethods(basePrice, offer) // Calcular 3 métodos
- processPayment(orderData) // Processar pagamento
- processSinglePayment() // PIX
- processMonthlyPayment() // Cartão parcelado
- processContractPayment() // Assinatura recorrente
```

**Métodos de Pagamento:**

1. **Pagamento Único (PIX)**
   - Desconto opcional
   - Pagamento à vista
   - Gateway: Asaas PIX

2. **Pagamento Mensal (Cartão)**
   - Parcelamento 1-12x
   - Com ou sem juros
   - Gateway: Asaas/Pagarme Cartão

3. **Recorrente por Contrato (Assinatura)**
   - Duração definida (ex: 12 meses)
   - Taxa de setup opcional
   - Desconto mensal
   - Gateway: Asaas Subscription

#### 4. DashboardModule (Novo)

**DashboardService:**
```typescript
- getProducerMetrics(userId) // Métricas principais
- getRecentSales(userId, limit) // Vendas recentes
- getTopProducts(userId, limit) // Produtos mais vendidos
- getSalesChart(userId, period) // Dados para gráfico
```

**DashboardController:**
```typescript
GET /dashboard/metrics        // Métricas do dashboard
GET /dashboard/recent-sales   // Vendas recentes
GET /dashboard/top-products   // Top produtos
GET /dashboard/sales-chart    // Dados do gráfico
```

#### 5. FinancialModule (Novo)

**FinancialService:**
```typescript
- getBalance(userId) // Saldo disponível e pendente
- getTransactions(userId, filters) // Listar transações
- requestWithdrawal(userId, amount, bankData) // Solicitar saque
- getWithdrawals(userId) // Listar saques
- processWithdrawal(withdrawalId) // Processar saque (admin)
```

**FinancialController:**
```typescript
GET  /financial/balance       // Saldo
GET  /financial/transactions  // Transações
POST /financial/withdrawals   // Solicitar saque
GET  /financial/withdrawals   // Listar saques
```

### Frontend Components

#### 1. Painel Início (DashboardHomeView.vue)

**Componentes:**
- MetricsCards (4 cards: vendas hoje, receita mensal, produtos ativos, alunos)
- RecentSalesList (últimas 5 vendas)
- QuickActions (botões: criar produto, criar oferta, financeiro)
- TopProducts (3 produtos mais vendidos)
- SalesChart (gráfico últimos 30 dias - placeholder)

**APIs Usadas:**
- `GET /dashboard/metrics`
- `GET /dashboard/recent-sales`
- `GET /dashboard/top-products`

#### 2. Painel Vendas (ProducerSalesView.vue - ✅ JÁ EXISTE)

**Melhorias Necessárias:**
- Adicionar filtros por status
- Adicionar filtro por período
- Adicionar filtro por produto
- Adicionar exportação CSV
- Melhorar visualização de detalhes

**APIs Usadas:**
- `GET /producer/sales` (já existe)
- `GET /producer/sales/stats` (já existe)

#### 3. Painel Produtos (ProductsView.vue - Novo)

**Componentes:**
- ProductsList (tabela com produtos)
- ProductForm (modal criar/editar)
- ProductActions (editar, excluir, criar oferta)

**APIs Usadas:**
- `GET /products`
- `POST /products`
- `PUT /products/:id`
- `DELETE /products/:id`

#### 4. Painel Ofertas (OffersView.vue - Novo)

**Componentes:**
- OffersList (tabela com ofertas)
- OfferForm (modal criar/editar com 3 métodos)
- OfferActions (editar, excluir, copiar link)

**APIs Usadas:**
- `GET /offers/my`
- `POST /products/:id/offers`
- `PUT /offers/:id`
- `DELETE /offers/:id`

#### 5. Painel Financeiro (FinancialView.vue - Novo)

**Componentes:**
- BalanceCards (saldo disponível, pendente, total)
- TransactionsList (lista de transações)
- WithdrawalForm (solicitar saque)
- WithdrawalsList (histórico de saques)

**APIs Usadas:**
- `GET /financial/balance`
- `GET /financial/transactions`
- `POST /financial/withdrawals`
- `GET /financial/withdrawals`

#### 6. Checkout Público (CheckoutPublicView.vue - ✅ JÁ EXISTE)

**Melhorias Necessárias:**
- Adicionar seleção de método de pagamento (3 opções)
- Exibir cálculos corretos para cada método
- Integrar com PaymentMethodsService

**APIs Usadas:**
- `GET /offers/:id` (obter oferta pública)
- `POST /checkout/:id/purchase` (finalizar compra)

#### 7. Área do Aluno (StudentAreaView.vue - ✅ JÁ EXISTE)

**Componentes Existentes:**
- Lista de produtos comprados
- Acesso ao conteúdo

**Nenhuma alteração necessária**

## Data Models

### Product (Existente)
```typescript
{
  id: number
  userId: string
  name: string
  description: string
  price: Decimal
  category: string
  image?: string
  salesUrl?: string
  deliveryType: 'internal' | 'external'
  deliveryUrl?: string
  status: 'active' | 'inactive'
  createdAt: DateTime
  updatedAt: DateTime
}
```

### CheckoutBuild (Oferta - Atualizado)
```typescript
{
  id: number
  userId: string
  productId?: number
  produtoName: string
  produtoDescricao: string
  produtoValor: Decimal
  produtoDeValor?: Decimal
  paymentType?: 'single' | 'monthly' | 'contract'
  installments?: number
  contractMonths?: number
  discountPercent?: Decimal
  expiresAt?: DateTime
  maxUses?: number
  status: 'active' | 'inactive' | 'expired'
  idUnico: string
  createdAt: DateTime
  updatedAt: DateTime
}
```

### CheckoutOrder (Venda - Existente)
```typescript
{
  id: number
  checkoutId: number
  clienteNome: string
  clienteEmail: string
  clienteCpf: string
  clienteTelefone: string
  valor: Decimal
  paymentCode: string
  status: 'pending' | 'completed' | 'cancelled' | 'refunded'
  gateway: 'asaas' | 'pagarme'
  idTransaction?: string
  qrCode?: string
  qrCodeImage?: string
  createdAt: DateTime
  updatedAt: DateTime
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Product creation increases product count
*For any* producer and valid product data, creating a product should increase the producer's product count by exactly one.
**Validates: Requirements 3.1, 3.2**

### Property 2: Offer must reference existing product
*For any* offer creation attempt, the offer should only be created if the referenced product exists and belongs to the producer.
**Validates: Requirements 5.1**

### Property 3: Payment method calculations are consistent
*For any* offer with base price P, the sum of all installments in monthly payment should equal the total value, and contract total should equal (monthly price × months) + setup fee.
**Validates: Requirements 4.2, 4.3, 4.4**

### Property 4: Checkout displays all enabled payment methods
*For any* public checkout page, if an offer has multiple payment methods enabled, all enabled methods should be displayed with correct calculations.
**Validates: Requirements 4.4**

### Property 5: Completed payment grants product access
*For any* completed payment (status = 'completed'), the buyer should have access to the purchased product in their "Minhas Compras" area.
**Validates: Requirements 8.1, 8.2**

### Property 6: Dashboard metrics match database state
*For any* producer dashboard, the displayed metrics (sales count, revenue, active products) should match the actual counts from the database at query time.
**Validates: Requirements 1.1, 10.4**

### Property 7: Expired offers are not accessible
*For any* offer with expiresAt date in the past, attempting to access the public checkout should result in an error.
**Validates: Requirements 5.5**

### Property 8: Withdrawal amount cannot exceed available balance
*For any* withdrawal request, the requested amount should be less than or equal to the producer's available balance.
**Validates: Requirements 6.3**

### Property 9: Webhook updates order status correctly
*For any* webhook received from adquirente with payment confirmation, the corresponding order status should be updated to 'completed' and balance should be credited.
**Validates: Requirements 7.4, 6.5**

### Property 10: Product deletion is blocked if sales exist
*For any* product with at least one completed sale, attempting to delete the product should be rejected.
**Validates: Requirements 3.5**

## Error Handling

### Backend Error Handling

**Validation Errors (400):**
- Campos obrigatórios faltando
- Formato inválido (CPF, email, telefone)
- Valores negativos ou zero

**Authorization Errors (403):**
- Tentativa de acessar/editar recurso de outro usuário
- Tentativa de deletar produto com vendas

**Not Found Errors (404):**
- Produto não encontrado
- Oferta não encontrada
- Venda não encontrada

**Business Logic Errors (422):**
- Saldo insuficiente para saque
- Oferta expirada
- Produto inativo

**Gateway Errors (502):**
- Falha na comunicação com Asaas/Pagarme
- Timeout na adquirente
- Resposta inválida da adquirente

### Frontend Error Handling

**User-Friendly Messages:**
- Erros de validação: mostrar campo específico
- Erros de autorização: redirecionar para login
- Erros de gateway: "Erro ao processar pagamento, tente novamente"
- Erros de rede: "Sem conexão, verifique sua internet"

**Retry Logic:**
- Requisições GET: retry automático 2x
- Requisições POST/PUT: não fazer retry automático
- Webhooks: retry exponencial (1s, 2s, 4s, 8s)

## Testing Strategy

### Unit Tests

**Backend:**
- Testar cálculos de métodos de pagamento
- Testar validações de dados
- Testar regras de negócio (saldo, expiração, etc.)

**Frontend:**
- Testar formatação de valores
- Testar validação de formulários
- Testar cálculos de totais

### Integration Tests

**Fluxo Completo:**
1. Criar produto → Criar oferta → Comprar → Verificar acesso
2. Webhook → Atualizar status → Atualizar saldo
3. Solicitar saque → Verificar saldo atualizado

**Testes com Adquirentes:**
- Usar ambiente de sandbox
- Testar PIX, Cartão e Assinatura
- Testar webhooks de confirmação e cancelamento

### Manual Testing Checklist

**Antes do Deploy:**
- [ ] Criar produto funciona
- [ ] Criar oferta com 3 métodos funciona
- [ ] Checkout exibe métodos corretamente
- [ ] Compra com PIX funciona
- [ ] Compra com cartão funciona
- [ ] Compra com assinatura funciona
- [ ] Webhook atualiza status
- [ ] Aluno vê produto em "Minhas Compras"
- [ ] Dashboard exibe métricas corretas
- [ ] Painel vendas lista todas as vendas
- [ ] Painel financeiro exibe saldo correto
- [ ] Solicitar saque funciona

## Implementation Notes

### Priorização de Implementação

**FASE 1 - Backend Core (Dia 1):**
1. ✅ ProductsModule (JÁ FEITO)
2. ✅ PaymentMethodsModule (JÁ FEITO)
3. 🔨 DashboardModule
4. 🔨 FinancialModule
5. 🔨 Atualizar CheckoutController para usar PaymentMethods

**FASE 2 - Frontend Painéis (Dia 2):**
1. 🔨 DashboardHomeView
2. 🔨 ProductsView
3. 🔨 OffersView
4. 🔨 FinancialView
5. 🔨 Melhorar ProducerSalesView (filtros)

**FASE 3 - Checkout e Integração (Dia 3):**
1. 🔨 Atualizar CheckoutPublicView (3 métodos)
2. 🔨 Testar fluxo completo
3. 🔨 Ajustar webhooks
4. 🔨 Testes com adquirentes

**FASE 4 - Ajustes Finais (Dia 4):**
1. 🔨 Correções de bugs
2. 🔨 Melhorias de UX
3. 🔨 Testes manuais completos
4. 🔨 Deploy para produção

### Decisões Técnicas

**Reutilizar ao Máximo:**
- Não reescrever autenticação
- Não reescrever integrações
- Não reescrever área do aluno
- Focar apenas no que falta

**Simplicidade:**
- Usar componentes Vue simples
- Evitar bibliotecas extras
- CSS inline ou Tailwind existente
- Sem gráficos complexos (placeholder OK)

**Funcionalidade > Estética:**
- Tabelas simples são OK
- Formulários básicos são OK
- Foco em funcionar, não em ser bonito
- Melhorias visuais podem vir depois

### Riscos e Mitigações

**Risco 1: Integrações com adquirentes falharem**
- Mitigação: Testar em sandbox primeiro
- Mitigação: Ter logs detalhados
- Mitigação: Suporte direto com Asaas/Pagarme

**Risco 2: Webhooks não chegarem**
- Mitigação: Implementar polling como fallback
- Mitigação: Logs de todos os webhooks recebidos
- Mitigação: Interface manual para atualizar status

**Risco 3: Performance com muitas vendas**
- Mitigação: Paginação em todas as listas
- Mitigação: Índices no banco de dados
- Mitigação: Cache de métricas do dashboard

**Risco 4: Bugs em produção**
- Mitigação: Testes manuais completos antes do deploy
- Mitigação: Deploy gradual (testar com 1 produto primeiro)
- Mitigação: Rollback rápido se necessário
