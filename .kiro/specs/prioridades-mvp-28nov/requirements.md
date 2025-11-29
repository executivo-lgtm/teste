# Requirements Document - Prioridades MVP 28/Nov

## Introduction

Este documento define os requisitos CRÍTICOS para o MVP da Plenna que devem estar funcionais até **28 de novembro de 2024** (prazo máximo: 30/nov). O foco é em funcionalidades mínimas viáveis para permitir vendas imediatas e gerar receita.

**Contexto de Negócio:**
- Empresa sem faturamento desde setembro
- Necessidade urgente de retomar vendas
- Integrações com adquirentes (Asaas + Pagarme) já disponíveis
- Backend base já implementado

## Glossary

- **Sistema Plenna**: Plataforma SaaS para criação e venda de infoprodutos digitais
- **Produtor**: Usuário que cria e vende produtos na plataforma
- **Aluno**: Usuário que compra produtos (também chamado de "cliente final")
- **Produto**: Infoproduto digital (curso, mentoria, ebook, etc.)
- **Oferta**: Configuração de venda de um produto com preço e condições específicas
- **Checkout**: Página pública de compra de uma oferta
- **Método de Pagamento**: Forma de cobrança (único, mensal, recorrente)
- **Adquirente**: Gateway de pagamento (Asaas, Pagarme)
- **Painel**: Área administrativa do produtor ou área do aluno

## Requirements

### Requirement 1: Painel Início (Dashboard)

**User Story:** Como produtor, quero visualizar um dashboard com métricas principais do meu negócio, para que eu possa acompanhar o desempenho das minhas vendas rapidamente.

#### Acceptance Criteria

1. WHEN o produtor acessa o painel Início THEN o Sistema Plenna SHALL exibir as métricas de vendas do dia, receita mensal, produtos ativos e alunos ativos
2. WHEN o produtor visualiza o dashboard THEN o Sistema Plenna SHALL listar as 5 vendas mais recentes com status, valor e data
3. WHEN o produtor acessa o painel Início THEN o Sistema Plenna SHALL exibir ações rápidas para criar produto, criar oferta e acessar financeiro
4. WHEN o produtor visualiza o dashboard THEN o Sistema Plenna SHALL mostrar os 3 produtos com mais vendas

### Requirement 2: Painel Vendas (Completo)

**User Story:** Como produtor, quero visualizar todas as minhas vendas com detalhes completos, para que eu possa gerenciar e acompanhar cada transação.

#### Acceptance Criteria

1. WHEN o produtor acessa o painel Vendas THEN o Sistema Plenna SHALL listar todas as vendas com filtros por status, período e produto
2. WHEN o produtor visualiza uma venda THEN o Sistema Plenna SHALL exibir dados do comprador, produto, valor, método de pagamento, status e data
3. WHEN o produtor filtra vendas por status THEN o Sistema Plenna SHALL retornar apenas vendas com o status selecionado (pendente, pago, cancelado, reembolsado)
4. WHEN o produtor exporta vendas THEN o Sistema Plenna SHALL gerar arquivo CSV com todas as vendas filtradas
5. WHEN uma venda é concluída THEN o Sistema Plenna SHALL atualizar automaticamente as métricas do dashboard

### Requirement 3: Painel Produtos (Criar e Gerenciar)

**User Story:** Como produtor, quero criar e gerenciar meus produtos digitais, para que eu possa disponibilizá-los para venda.

#### Acceptance Criteria

1. WHEN o produtor cria um produto THEN o Sistema Plenna SHALL solicitar nome, descrição, categoria, preço base e tipo de entrega (interna ou externa)
2. WHEN o produtor salva um produto THEN o Sistema Plenna SHALL validar campos obrigatórios e armazenar no banco de dados
3. WHEN o produtor lista produtos THEN o Sistema Plenna SHALL exibir todos os produtos com status, vendas e ações de editar/excluir
4. WHEN o produtor edita um produto THEN o Sistema Plenna SHALL permitir alteração de todos os campos exceto vendas já realizadas
5. WHEN o produtor exclui um produto THEN o Sistema Plenna SHALL verificar se não há vendas ativas antes de permitir exclusão

### Requirement 4: Métodos de Venda (3 Modelos Brasileiros)

**User Story:** Como produtor, quero oferecer 3 métodos de pagamento diferentes, para que eu possa atender diferentes perfis de compradores e maximizar conversões.

#### Acceptance Criteria

1. WHEN o produtor cria uma oferta THEN o Sistema Plenna SHALL permitir configurar pagamento único com desconto opcional
2. WHEN o produtor configura pagamento mensal THEN o Sistema Plenna SHALL permitir definir número de parcelas (1-12x) e taxa de juros
3. WHEN o produtor configura recorrente por contrato THEN o Sistema Plenna SHALL permitir definir duração do contrato, valor mensal, taxa de setup e desconto mensal
4. WHEN um comprador visualiza o checkout THEN o Sistema Plenna SHALL exibir os 3 métodos de pagamento com cálculos corretos de valores
5. WHEN um comprador seleciona um método THEN o Sistema Plenna SHALL processar o pagamento na adquirente correspondente (PIX para único, cartão para mensal, assinatura para recorrente)

### Requirement 5: Criar Oferta

**User Story:** Como produtor, quero criar ofertas personalizadas para meus produtos, para que eu possa fazer promoções e vendas direcionadas.

#### Acceptance Criteria

1. WHEN o produtor cria uma oferta THEN o Sistema Plenna SHALL associar a oferta a um produto existente
2. WHEN o produtor configura uma oferta THEN o Sistema Plenna SHALL permitir definir nome, descrição, preço, preço original, métodos de pagamento habilitados e data de expiração
3. WHEN o produtor salva uma oferta THEN o Sistema Plenna SHALL gerar um ID único e URL pública de checkout
4. WHEN o produtor lista ofertas THEN o Sistema Plenna SHALL exibir todas as ofertas com status, vendas e link do checkout
5. WHEN uma oferta expira THEN o Sistema Plenna SHALL desativar automaticamente o checkout público

### Requirement 6: Painel Financeiro

**User Story:** Como produtor, quero visualizar minha situação financeira e solicitar saques, para que eu possa gerenciar meus recebimentos.

#### Acceptance Criteria

1. WHEN o produtor acessa o painel Financeiro THEN o Sistema Plenna SHALL exibir saldo disponível, saldo pendente e total de vendas
2. WHEN o produtor visualiza transações THEN o Sistema Plenna SHALL listar todas as transações com tipo, valor, data e status
3. WHEN o produtor solicita um saque THEN o Sistema Plenna SHALL validar saldo disponível e dados bancários cadastrados
4. WHEN um saque é solicitado THEN o Sistema Plenna SHALL criar registro de saque com status pendente e notificar administrador
5. WHEN um pagamento é confirmado pela adquirente THEN o Sistema Plenna SHALL atualizar saldo disponível do produtor

### Requirement 7: Integração com Adquirentes (Asaas + Pagarme)

**User Story:** Como sistema, quero processar pagamentos através das adquirentes integradas, para que as vendas sejam concluídas com segurança.

#### Acceptance Criteria

1. WHEN uma compra é finalizada com pagamento único THEN o Sistema Plenna SHALL gerar cobrança PIX via Asaas ou Pagarme
2. WHEN uma compra é finalizada com pagamento mensal THEN o Sistema Plenna SHALL processar cartão de crédito parcelado via adquirente
3. WHEN uma compra é finalizada com recorrente THEN o Sistema Plenna SHALL criar assinatura na adquirente com cobrança mensal automática
4. WHEN a adquirente confirma um pagamento THEN o Sistema Plenna SHALL receber webhook e atualizar status da venda
5. WHEN a adquirente notifica cancelamento THEN o Sistema Plenna SHALL atualizar status e remover acesso do aluno ao produto

### Requirement 8: Entrega de Produto

**User Story:** Como aluno, quero acessar automaticamente o produto após a compra, para que eu possa consumir o conteúdo imediatamente.

#### Acceptance Criteria

1. WHEN um pagamento é confirmado THEN o Sistema Plenna SHALL liberar acesso do aluno ao produto automaticamente
2. WHEN o aluno acessa "Minhas Compras" THEN o Sistema Plenna SHALL listar todos os produtos comprados com status de acesso
3. WHEN o aluno clica em um produto THEN o Sistema Plenna SHALL redirecionar para área de membros interna ou URL externa configurada
4. WHEN o produto tem entrega interna THEN o Sistema Plenna SHALL exibir conteúdo (vídeos, PDFs, links) na área de membros
5. WHEN o produto tem entrega externa THEN o Sistema Plenna SHALL redirecionar para URL configurada pelo produtor

### Requirement 9: Fluxo de Compra Público (Checkout)

**User Story:** Como comprador, quero finalizar uma compra sem precisar criar conta previamente, para que o processo seja rápido e simples.

#### Acceptance Criteria

1. WHEN um comprador acessa URL de checkout THEN o Sistema Plenna SHALL exibir página pública com detalhes da oferta
2. WHEN o comprador preenche dados THEN o Sistema Plenna SHALL validar nome, email, CPF e telefone
3. WHEN o comprador seleciona método de pagamento THEN o Sistema Plenna SHALL calcular e exibir valor final correto
4. WHEN o comprador finaliza compra THEN o Sistema Plenna SHALL criar conta automaticamente com status "pendente de ativação"
5. WHEN a compra é confirmada THEN o Sistema Plenna SHALL enviar email com acesso e instruções para definir senha

### Requirement 10: Vendas Visíveis em Tempo Real

**User Story:** Como produtor, quero ver minhas vendas atualizadas em tempo real, para que eu possa acompanhar o desempenho imediatamente.

#### Acceptance Criteria

1. WHEN uma venda é concluída THEN o Sistema Plenna SHALL atualizar dashboard do produtor em até 30 segundos
2. WHEN o produtor está no painel Vendas THEN o Sistema Plenna SHALL exibir notificação visual de novas vendas
3. WHEN uma venda muda de status THEN o Sistema Plenna SHALL atualizar a lista de vendas automaticamente
4. WHEN o produtor acessa métricas THEN o Sistema Plenna SHALL calcular valores em tempo real do banco de dados
5. WHEN múltiplas vendas ocorrem simultaneamente THEN o Sistema Plenna SHALL processar todas sem perda de dados
