# Design Document - Fluxo de Compra e Área do Aluno

## Overview

O Fluxo de Compra e Área do Aluno é um sistema completo que permite a venda de produtos digitais sem necessidade de autenticação prévia. O sistema gerencia todo o ciclo desde a visualização do produto, passando pelo checkout, processamento de pagamento via PIX, criação automática de contas, até o acesso aos produtos comprados na área do aluno.

O design prioriza conversão (checkout sem fricção), automação (criação de contas e vínculos automáticos) e experiência do usuário (acesso simples aos produtos comprados).

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Vue.js)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Produto  │  │ Checkout │  │  Área    │  │Dashboard │   │
│  │ Público  │  │  Público │  │  Aluno   │  │ Produtor │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   API Gateway (NestJS)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Products Controller (público)                       │  │
│  │  Checkout Controller (público)                       │  │
│  │  Student Controller (autenticado)                    │  │
│  │  Webhook Controller (público com validação)          │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Service Layer (NestJS)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Purchase   │  │   Student    │  │   Webhook    │     │
│  │   Service    │  │   Service    │  │   Service    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │   Payment    │  │    Email     │                        │
│  │   Service    │  │   Service    │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              External Services                               │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │    Asaas     │  │   Pagarme    │                        │
│  │   Gateway    │  │   Gateway    │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer (Prisma)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Order     │  │   Purchase   │  │    User      │     │
│  │    Model     │  │    Model     │  │    Model     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

1. **Checkout Público**: Não requer autenticação para maximizar conversão
2. **Criação Automática de Contas**: Reduz fricção no processo de compra
3. **Webhook-Driven**: Processamento assíncrono de pagamentos via webhooks
4. **Dual Gateway**: Suporte a Asaas e Pagarme para redundância
5. **Vínculo Produto-Usuário**: Tabela dedicada para gerenciar acessos

## Components and Interfaces

### Frontend Components

#### ProductPublicPage Component
```typescript
interface ProductPublicPageProps {
  userId: string;
  productId: number;
}

interface ProductData {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  salesUrl: string;
}
```

#### CheckoutForm Component
```typescript
interface CheckoutFormProps {
  product: ProductData;
  onSubmit: (data: CheckoutData) => Promise<void>;
}

interface CheckoutData {
  clienteNome: string;
  clienteEmail: string;
  clienteCpf: string;
  clienteTelefone: string;
  productId: number;
  valor: number;
}
```

#### StudentArea Component
```typescript
interface StudentAreaProps {
  user: User;
}

interface PurchasedProduct {
  id: number;
  productId: number;
  productName: string;
  productImage: string;
  purchaseDate: Date;
  amount: number;
  accessUrl: string;
}
```

### Backend Services

#### PurchaseService
```typescript
interface PurchaseService {
  createPurchase(orderData: OrderData): Promise<Purchase>;
  generatePixPayment(purchase: Purchase, gateway: Gateway): Promise<PixPayment>;
  confirmPayment(purchaseId: string, webhookData: WebhookData): Promise<void>;
  linkProductToUser(userId: number, productId: number, purchaseData: PurchaseData): Promise<ProductAccess>;
  getUserPurchases(userId: number): Promise<Purchase[]>;
}

interface OrderData {
  clienteNome: string;
  clienteEmail: string;
  clienteCpf: string;
  clienteTelefone: string;
  productId: number;
  valor: number;
}

interface PixPayment {
  qrCode: string;
  qrCodeImage: string;
  paymentCode: string;
  expiresAt: Date;
}
```

#### StudentService
```typescript
interface StudentService {
  getStudentProducts(userId: number): Promise<ProductAccess[]>;
  checkProductAccess(userId: number, productId: number): Promise<boolean>;
  getProductContent(userId: number, productId: number): Promise<ProductContent>;
}

interface ProductAccess {
  id: number;
  userId: number;
  productId: number;
  purchaseDate: Date;
  amount: number;
  paymentMethod: string;
  product: Product;
}
```

#### WebhookService
```typescript
interface WebhookService {
  processAsaasWebhook(payload: any, signature: string): Promise<void>;
  processPagarmeWebhook(payload: any, signature: string): Promise<void>;
  validateWebhookSignature(payload: any, signature: string, gateway: Gateway): boolean;
  handlePaymentApproved(orderData: OrderData): Promise<void>;
  handlePaymentFailed(orderData: OrderData): Promise<void>;
}
```

## Data Models

### Purchase Model (novo)
```typescript
interface Purchase {
  id: string;
  userId: number;
  productId: number;
  orderId: number;
  amount: number;
  paymentMethod: string; // 'pix', 'credit_card', etc
  paymentGateway: string; // 'asaas', 'pagarme'
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  purchaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### ProductAccess Model (novo)
```typescript
interface ProductAccess {
  id: number;
  userId: number;
  productId: number;
  purchaseId: string;
  grantedAt: Date;
  expiresAt: Date | null; // null = acesso vitalício
  createdAt: Date;
}
```

### CheckoutOrder Model (existente - atualizar)
```typescript
interface CheckoutOrder {
  id: number;
  checkoutId: number;
  idTransaction: string | null;
  paymentCode: string | null;
  clienteNome: string;
  clienteEmail: string;
  clienteCpf: string;
  clienteTelefone: string;
  valor: number;
  status: string; // 'pending', 'completed', 'failed'
  qrCode: string | null; // adicionar
  qrCodeImage: string | null; // adicionar
  gateway: string | null; // adicionar: 'asaas' | 'pagarme'
  createdAt: Date;
  updatedAt: Date;
}
```

### User Model (atualizar)
```typescript
interface User {
  // ... campos existentes
  hasPassword: boolean; // adicionar: indica se usuário definiu senha
  purchaseOrigin: boolean; // adicionar: indica se conta foi criada via compra
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid checkout data creates pending order
*For any* valid checkout data (nome, email, CPF, telefone, productId, valor), submitting the checkout form should create an order with status "pending".
**Validates: Requirements 1.3**

### Property 2: Order creation generates PIX payment
*For any* order created, the system should generate PIX payment data including qrCode, qrCodeImage, and paymentCode.
**Validates: Requirements 1.4**

### Property 3: PIX payment response contains required fields
*For any* PIX payment generated, the response should contain qrCode, qrCodeImage, paymentCode, and expiresAt.
**Validates: Requirements 1.5**

### Property 4: Payment confirmation creates account for new email
*For any* payment confirmation where email doesn't exist, the system should create a new user account with status "ACTIVE".
**Validates: Requirements 2.1**

### Property 5: Payment confirmation reuses existing account
*For any* payment confirmation where email already exists, the system should not create duplicate account.
**Validates: Requirements 2.2**

### Property 6: Auto-created account uses checkout data
*For any* account created via purchase, user data (nome, email, telefone, CPF) should match the checkout data.
**Validates: Requirements 2.3**

### Property 7: Auto-created account allows passwordless access
*For any* account created via purchase, the hasPassword flag should be false and purchaseOrigin should be true.
**Validates: Requirements 2.4**

### Property 8: Purchase origin is recorded
*For any* account created via purchase, a PendingRegistration record with source "purchase" should be created.
**Validates: Requirements 2.5**

### Property 9: Approved payment creates product link
*For any* webhook with payment approved status, the system should create a ProductAccess record linking user to product.
**Validates: Requirements 3.1**

### Property 10: Product link includes purchase metadata
*For any* ProductAccess created, it should include purchaseDate, amount, and paymentMethod.
**Validates: Requirements 3.2, 3.4**

### Property 11: Product link completes order
*For any* ProductAccess created, the corresponding order status should be updated to "completed".
**Validates: Requirements 3.3**

### Property 12: Duplicate product links are prevented
*For any* attempt to link a product already linked to a user, the system should not create duplicate ProductAccess.
**Validates: Requirements 3.5**

### Property 13: Student area shows all linked products
*For any* user with ProductAccess records, the student area should return all linked products.
**Validates: Requirements 4.1**

### Property 14: Product list contains required fields
*For any* product in student area, the response should include name, image, purchaseDate, and accessUrl.
**Validates: Requirements 4.2**

### Property 15: Unauthenticated access redirects to login
*For any* request to student area without valid session, the system should return 401 and redirect to login.
**Validates: Requirements 4.5**

### Property 16: Asaas webhook validates signature
*For any* Asaas webhook received, the system should validate signature before processing.
**Validates: Requirements 5.1**

### Property 17: Pagarme webhook validates signature
*For any* Pagarme webhook received, the system should validate signature before processing.
**Validates: Requirements 5.2**

### Property 18: Approved payment event completes order
*For any* webhook event with type "payment.approved", the system should update order to "completed" and create product link.
**Validates: Requirements 5.3**

### Property 19: Failed payment event marks order failed
*For any* webhook event with type "payment.failed", the system should update order status to "failed".
**Validates: Requirements 5.4**

### Property 20: Webhook errors are logged
*For any* webhook processing error, the system should log error details and return appropriate HTTP status.
**Validates: Requirements 5.5**

### Property 21: Passwordless login offers alternatives
*For any* login attempt with email that has hasPassword=false, the system should offer password creation or magic link.
**Validates: Requirements 6.2**

### Property 22: First password definition updates account
*For any* first-time password definition, the system should update hasPassword to true and allow normal login.
**Validates: Requirements 6.3**

### Property 23: Producer sees only own product orders
*For any* producer accessing sales dashboard, the system should return only orders for their products.
**Validates: Requirements 7.1**

### Property 24: Sales list contains required fields
*For any* order in producer's sales list, it should include buyer name, product, amount, status, and date.
**Validates: Requirements 7.2**

### Property 25: Status filter returns matching orders
*For any* status filter applied, all returned orders should have the specified status.
**Validates: Requirements 7.3**

### Property 26: Sales metrics are calculated correctly
*For any* set of orders, revenue and sales count metrics should match the sum and count of completed orders.
**Validates: Requirements 7.5**

### Property 27: CPF validation checks format and digits
*For any* CPF string, validation should verify 11 digits and correct check digits.
**Validates: Requirements 8.2**

### Property 28: Full name validation requires two words
*For any* name string, validation should verify it contains at least first and last name.
**Validates: Requirements 8.4**

### Property 29: Validation errors return specific messages
*For any* validation failure, the system should return field-specific error message.
**Validates: Requirements 8.5**

### Property 30: Payment confirmation sends buyer email
*For any* payment confirmed, the system should send confirmation email to buyer's email address.
**Validates: Requirements 9.1**

### Property 31: Confirmation email includes access link
*For any* confirmation email sent, it should contain a link to access purchased products.
**Validates: Requirements 9.2**

### Property 32: Sale notification sent to producer
*For any* completed sale, the system should send notification email to product owner.
**Validates: Requirements 9.3**

### Property 33: Passwordless buyer gets access instructions
*For any* buyer with hasPassword=false, confirmation email should include first-access instructions.
**Validates: Requirements 9.4**

### Property 34: Failed email sends are logged and retried
*For any* email send failure, the system should log error and schedule retry.
**Validates: Requirements 9.5**

### Property 35: Orders include audit metadata
*For any* order created, it should include timestamp, IP address, and complete buyer data.
**Validates: Requirements 10.1**

### Property 36: Order status changes are tracked
*For any* order status change, the system should create history record with old status, new status, and timestamp.
**Validates: Requirements 10.2**

### Property 37: Webhook payloads are logged
*For any* webhook processed, the complete payload should be logged for audit purposes.
**Validates: Requirements 10.4**

### Property 38: Errors include full context
*For any* error that occurs, the log should include stack trace, request context, and user information.
**Validates: Requirements 10.5**

## Error Handling

### Error Categories

1. **Validation Errors**: Invalid CPF, email, phone, or name format
2. **Business Logic Errors**: Duplicate purchase, product not found, insufficient permissions
3. **Payment Gateway Errors**: PIX generation failure, webhook validation failure
4. **External Service Errors**: Email delivery failure, gateway timeout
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

### Specific Error Scenarios

#### Checkout Errors
- `VALIDATION_CPF_INVALID`: CPF format or check digits invalid
- `VALIDATION_NAME_INCOMPLETE`: Name must include first and last name
- `PRODUCT_NOT_FOUND`: Product ID doesn't exist
- `PRODUCT_UNAVAILABLE`: Product is not active for sale

#### Payment Errors
- `PAYMENT_GENERATION_FAILED`: Failed to generate PIX with gateway
- `PAYMENT_EXPIRED`: PIX code has expired
- `GATEWAY_TIMEOUT`: Payment gateway didn't respond in time
- `GATEWAY_ERROR`: Payment gateway returned error

#### Webhook Errors
- `WEBHOOK_INVALID_SIGNATURE`: Signature validation failed
- `WEBHOOK_INVALID_PAYLOAD`: Payload format is invalid
- `ORDER_NOT_FOUND`: Order referenced in webhook doesn't exist
- `DUPLICATE_WEBHOOK`: Webhook already processed (idempotency)

## Testing Strategy

### Unit Testing

Unit tests will verify specific behaviors:

1. **Validation Functions**
   - CPF format and check digit validation
   - Full name validation (first + last name)
   - Checkout data completeness

2. **Business Logic**
   - Order creation with correct status
   - Product linking without duplicates
   - Account creation vs reuse logic

3. **Webhook Processing**
   - Signature validation for each gateway
   - Event type routing
   - Idempotency handling

### Property-Based Testing

Property-based tests will use **fast-check** library with minimum 100 iterations per test.

Each test will be tagged with: `**Feature: fluxo-compra-aluno, Property {number}: {property_text}**`

**Key Generators Needed**:
- `validCpfGenerator`: Generates valid CPF with correct check digits
- `invalidCpfGenerator`: Generates invalid CPFs
- `fullNameGenerator`: Generates names with first and last name
- `checkoutDataGenerator`: Generates complete checkout data
- `webhookPayloadGenerator`: Generates webhook payloads for each gateway

### Integration Testing

Integration tests will verify end-to-end flows:

1. **Complete Purchase Flow**
   - Access product → Fill checkout → Generate PIX → Confirm payment → Access product

2. **Account Creation Flow**
   - New email purchase → Account created → Product linked → Login without password

3. **Webhook Processing Flow**
   - Receive webhook → Validate → Update order → Link product → Send emails

## Security Considerations

1. **Webhook Validation**: Signature verification for all webhooks
2. **Public Endpoints**: Rate limiting on checkout and product pages
3. **PII Protection**: CPF and personal data encrypted at rest
4. **Access Control**: Users can only access their own purchased products
5. **Payment Security**: No credit card data stored, only gateway references
6. **Audit Trail**: Complete logging of all purchase and access events

## Performance Considerations

1. **Database Indexing**: Index on userId, productId, email, CPF
2. **Caching**: Cache product data for public pages
3. **Async Processing**: Webhook processing done asynchronously
4. **Email Queue**: Email sending via queue to avoid blocking
5. **Gateway Timeout**: 30-second timeout for payment generation

## Future Enhancements

1. **Multiple Payment Methods**: Credit card, boleto, international payments
2. **Subscription Products**: Recurring payments and access management
3. **Affiliate System**: Commission tracking for product sales
4. **Product Bundles**: Sell multiple products together
5. **Access Expiration**: Time-limited access to products
6. **Refund Management**: Automated refund processing and access revocation
