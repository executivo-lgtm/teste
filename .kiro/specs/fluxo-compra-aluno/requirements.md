# Requirements Document

## Introduction

O Fluxo de Compra e Área do Aluno da Plenna permite que usuários não autenticados comprem produtos através de um checkout público, gerando pagamento via PIX. Após a confirmação do pagamento, o sistema cria automaticamente uma conta para o comprador (se não existir) e vincula o produto comprado, liberando acesso na área do aluno. Este fluxo é similar ao utilizado por plataformas como Hotmart e Hubla.

## Glossary

- **Checkout Público**: Página de compra acessível sem autenticação onde o usuário pode adquirir produtos
- **Comprador**: Pessoa que está realizando uma compra, podendo ou não ter conta na Plenna
- **Aluno**: Usuário que possui produtos comprados e acessa a área de membros
- **Produtor**: Usuário que cria e vende produtos na plataforma
- **Order**: Pedido de compra criado quando o usuário inicia o processo de pagamento
- **PIX**: Método de pagamento instantâneo brasileiro
- **Webhook**: Notificação automática enviada pelo gateway de pagamento quando o status muda
- **Vínculo Produto-Usuário**: Relação que indica que um usuário tem acesso a um produto específico
- **Gateway de Pagamento**: Serviço externo (Asaas ou Pagarme) que processa pagamentos

## Requirements

### Requirement 1

**User Story:** Como comprador não autenticado, eu quero acessar a página de um produto e realizar a compra, para que eu possa adquirir o conteúdo sem precisar criar conta previamente.

#### Acceptance Criteria

1. WHEN o comprador acessa a URL pública do produto THEN o Sistema SHALL exibir a página do produto com informações e formulário de compra
2. WHEN o comprador preenche dados válidos (nome, email, CPF, telefone) THEN o Sistema SHALL validar os dados antes de prosseguir
3. WHEN o comprador submete o formulário de compra THEN o Sistema SHALL criar uma order com status "pending"
4. WHEN a order é criada THEN o Sistema SHALL gerar código PIX através do gateway de pagamento
5. WHEN o código PIX é gerado THEN o Sistema SHALL exibir QR Code e código copiável para o comprador

### Requirement 2

**User Story:** Como sistema, eu quero criar automaticamente uma conta para compradores novos, para que eles tenham acesso aos produtos comprados sem fricção.

#### Acceptance Criteria

1. WHEN o pagamento é confirmado e o email não existe no sistema THEN o Sistema SHALL criar nova conta com status "ACTIVE"
2. WHEN o pagamento é confirmado e o email já existe THEN o Sistema SHALL usar a conta existente
3. WHEN a conta é criada automaticamente THEN o Sistema SHALL usar os dados fornecidos no checkout (nome, email, telefone, CPF)
4. WHEN a conta é criada automaticamente THEN o Sistema SHALL definir senha temporária ou permitir acesso sem senha
5. WHEN a conta é criada THEN o Sistema SHALL registrar a origem como "purchase" no PendingRegistration

### Requirement 3

**User Story:** Como sistema, eu quero vincular produtos aos usuários após pagamento confirmado, para que os alunos tenham acesso ao conteúdo comprado.

#### Acceptance Criteria

1. WHEN o webhook confirma pagamento aprovado THEN o Sistema SHALL vincular o produto ao usuário
2. WHEN o produto é vinculado THEN o Sistema SHALL criar registro na tabela de vínculos com data de compra
3. WHEN o produto é vinculado THEN o Sistema SHALL atualizar status da order para "completed"
4. WHEN o vínculo é criado THEN o Sistema SHALL registrar valor pago e método de pagamento
5. WHEN o usuário já possui o produto THEN o Sistema SHALL evitar duplicação de vínculo

### Requirement 4

**User Story:** Como aluno, eu quero acessar uma área dedicada com meus produtos comprados, para que eu possa visualizar e acessar o conteúdo que adquiri.

#### Acceptance Criteria

1. WHEN o aluno acessa /aluno/meus-cursos THEN o Sistema SHALL exibir lista de todos os produtos vinculados
2. WHEN a lista é exibida THEN o Sistema SHALL mostrar nome, imagem, data de compra e botão de acesso para cada produto
3. WHEN o aluno clica em um produto THEN o Sistema SHALL redirecionar para a área de conteúdo do produto
4. WHEN o aluno não possui produtos THEN o Sistema SHALL exibir mensagem informativa e sugestão de produtos
5. WHEN o aluno acessa a área THEN o Sistema SHALL verificar autenticação e redirecionar para login se necessário

### Requirement 5

**User Story:** Como sistema, eu quero processar webhooks dos gateways de pagamento, para que o status das compras seja atualizado automaticamente.

#### Acceptance Criteria

1. WHEN o webhook do Asaas é recebido THEN o Sistema SHALL validar assinatura e processar evento
2. WHEN o webhook do Pagarme é recebido THEN o Sistema SHALL validar assinatura e processar evento
3. WHEN o evento é "payment.approved" THEN o Sistema SHALL atualizar order para "completed" e vincular produto
4. WHEN o evento é "payment.failed" THEN o Sistema SHALL atualizar order para "failed"
5. WHEN o webhook falha THEN o Sistema SHALL registrar erro em log e retornar status apropriado

### Requirement 6

**User Story:** Como aluno, eu quero fazer login com meu email para acessar meus produtos, para que eu possa entrar na plataforma mesmo sem ter criado senha.

#### Acceptance Criteria

1. WHEN o aluno tenta fazer login com email de compra THEN o Sistema SHALL verificar se possui senha definida
2. WHEN o aluno não possui senha definida THEN o Sistema SHALL oferecer opção de definir senha ou enviar link de acesso
3. WHEN o aluno define senha pela primeira vez THEN o Sistema SHALL atualizar conta e permitir login normal
4. WHEN o aluno faz login com sucesso THEN o Sistema SHALL redirecionar para área do aluno
5. WHEN o aluno escolhe painel THEN o Sistema SHALL permitir acesso tanto como Aluno quanto como Produtor (se aplicável)

### Requirement 7

**User Story:** Como produtor, eu quero visualizar as vendas dos meus produtos, para que eu possa acompanhar o desempenho e gerenciar compradores.

#### Acceptance Criteria

1. WHEN o produtor acessa dashboard de vendas THEN o Sistema SHALL exibir lista de orders dos seus produtos
2. WHEN a lista é exibida THEN o Sistema SHALL mostrar nome do comprador, produto, valor, status e data
3. WHEN o produtor filtra por status THEN o Sistema SHALL exibir apenas orders com status selecionado
4. WHEN o produtor clica em uma venda THEN o Sistema SHALL exibir detalhes completos da transação
5. WHEN o produtor acessa relatórios THEN o Sistema SHALL exibir métricas de vendas e faturamento

### Requirement 8

**User Story:** Como sistema, eu quero validar dados do comprador no checkout, para que apenas informações válidas sejam aceitas.

#### Acceptance Criteria

1. WHEN o comprador informa email THEN o Sistema SHALL validar formato de email
2. WHEN o comprador informa CPF THEN o Sistema SHALL validar formato e dígitos verificadores
3. WHEN o comprador informa telefone THEN o Sistema SHALL validar formato brasileiro com DDD
4. WHEN o comprador informa nome THEN o Sistema SHALL validar que contém nome e sobrenome
5. WHEN validação falha THEN o Sistema SHALL exibir mensagem específica no campo correspondente

### Requirement 9

**User Story:** Como sistema, eu quero enviar notificações por email após eventos importantes, para que compradores e produtores sejam informados.

#### Acceptance Criteria

1. WHEN o pagamento é confirmado THEN o Sistema SHALL enviar email de confirmação para o comprador
2. WHEN o email de confirmação é enviado THEN o Sistema SHALL incluir link de acesso aos produtos
3. WHEN uma venda é realizada THEN o Sistema SHALL enviar notificação para o produtor
4. WHEN o comprador não possui senha THEN o Sistema SHALL incluir instruções de primeiro acesso no email
5. WHEN o envio de email falha THEN o Sistema SHALL registrar erro e tentar reenvio

### Requirement 10

**User Story:** Como sistema, eu quero registrar todas as transações e vínculos, para que haja rastreabilidade e auditoria completa.

#### Acceptance Criteria

1. WHEN uma order é criada THEN o Sistema SHALL registrar timestamp, IP e dados do comprador
2. WHEN o status da order muda THEN o Sistema SHALL registrar histórico de mudanças
3. WHEN um produto é vinculado THEN o Sistema SHALL registrar data, valor e método de pagamento
4. WHEN um webhook é processado THEN o Sistema SHALL registrar payload completo em log
5. WHEN ocorre erro no processo THEN o Sistema SHALL registrar stack trace e contexto completo
