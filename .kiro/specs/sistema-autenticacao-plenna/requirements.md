# Requirements Document

## Introduction

O Sistema de Autenticação da Plenna é responsável por gerenciar todo o ciclo de acesso dos usuários à plataforma, incluindo criação de contas, login, recuperação de senha, ativação de cadastros pendentes e validação de segurança. O sistema deve suportar múltiplos papéis (Aluno e Produtor), validação por múltiplos canais (e-mail, WhatsApp, SMS) e garantir a unicidade de e-mails e telefones na plataforma.

## Glossary

- **Sistema de Autenticação**: O conjunto de funcionalidades responsável por criar, validar e gerenciar o acesso de usuários à Plenna
- **Usuário**: Pessoa que possui ou está criando uma conta na Plenna
- **Conta Ativa**: Conta que passou por todas as validações necessárias e possui senha definida
- **Cadastro Pendente**: Conta criada via convite ou pós-compra que ainda não teve senha definida
- **Painel do Aluno**: Área da plataforma onde o usuário acessa seus cursos e compras
- **Painel do Produtor**: Área da plataforma onde o usuário gerencia produtos, vendas e operações
- **Código de Validação**: Código de 6 dígitos enviado por e-mail, WhatsApp ou SMS para validar identidade
- **Sessão Ativa**: Estado em que o usuário está autenticado na plataforma
- **Mini Overlay**: Caixa modal centralizada que aparece sobre a tela atual para comunicar informações importantes

## Requirements

### Requirement 1

**User Story:** Como usuário, eu quero fazer login na minha conta Plenna, para que eu possa acessar meus painéis e funcionalidades.

#### Acceptance Criteria

1. WHEN o usuário acessa a tela Entrar THEN o Sistema de Autenticação SHALL exibir campos para e-mail ou telefone e senha
2. WHEN o usuário submete credenciais válidas THEN o Sistema de Autenticação SHALL autenticar o usuário e redirecionar para a tela de escolha de painel
3. WHEN o usuário submete e-mail ou telefone não cadastrado THEN o Sistema de Autenticação SHALL exibir mensagem informando que não encontrou conta com esses dados
4. WHEN o usuário submete senha incorreta THEN o Sistema de Autenticação SHALL exibir mensagem informando que a senha está incorreta
5. WHEN a conta não foi utilizada há mais de 15 dias THEN o Sistema de Autenticação SHALL solicitar validação adicional por código antes de permitir acesso

### Requirement 2

**User Story:** Como usuário novo, eu quero criar uma conta na Plenna, para que eu possa começar a usar a plataforma.

#### Acceptance Criteria

1. WHEN o usuário acessa a tela Criar conta THEN o Sistema de Autenticação SHALL exibir formulário com campos para nome completo, e-mail, telefone, senha e confirmar senha
2. WHEN o usuário submete o formulário com dados válidos THEN o Sistema de Autenticação SHALL criar cadastro em andamento e solicitar validação de e-mail
3. WHEN o usuário tenta criar conta com e-mail já cadastrado em conta ativa THEN o Sistema de Autenticação SHALL exibir mensagem informando que já existe conta e oferecer link para login
4. WHEN o usuário tenta criar conta com e-mail de cadastro pendente THEN o Sistema de Autenticação SHALL exibir mini overlay oferecendo conclusão de ativação
5. WHEN o usuário tenta criar conta com telefone já vinculado a outra conta THEN o Sistema de Autenticação SHALL bloquear criação e solicitar outro número

### Requirement 3

**User Story:** Como usuário, eu quero validar meu e-mail e telefone durante o cadastro, para que o sistema confirme minha identidade.

#### Acceptance Criteria

1. WHEN o Sistema de Autenticação envia código de validação THEN o Sistema de Autenticação SHALL gerar código de 6 dígitos com validade temporal
2. WHEN o usuário digita código correto dentro do prazo THEN o Sistema de Autenticação SHALL marcar o canal como verificado
3. WHEN o usuário digita código incorreto THEN o Sistema de Autenticação SHALL exibir mensagem de erro e permitir nova tentativa
4. WHEN o código expira THEN o Sistema de Autenticação SHALL informar expiração e permitir reenvio após 30 segundos
5. WHEN o usuário excede 5 tentativas em 12 horas THEN o Sistema de Autenticação SHALL bloquear temporariamente o acesso e direcionar para suporte

### Requirement 4

**User Story:** Como usuário que esqueceu a senha, eu quero recuperar meu acesso, para que eu possa voltar a usar minha conta.

#### Acceptance Criteria

1. WHEN o usuário acessa Esqueci minha senha THEN o Sistema de Autenticação SHALL exibir opções para receber código por e-mail, WhatsApp ou SMS
2. WHEN o usuário escolhe canal e informa e-mail ou telefone válido de conta ativa THEN o Sistema de Autenticação SHALL enviar código de recuperação
3. WHEN o usuário valida código corretamente THEN o Sistema de Autenticação SHALL permitir definição de nova senha
4. WHEN o usuário tenta recuperar senha de cadastro pendente THEN o Sistema de Autenticação SHALL exibir mini overlay direcionando para ativação de cadastro
5. WHEN o usuário define nova senha com sucesso THEN o Sistema de Autenticação SHALL redirecionar para tela Entrar com e-mail preenchido

### Requirement 5

**User Story:** Como usuário com cadastro pendente, eu quero ativar minha conta, para que eu possa definir senha e acessar a plataforma.

#### Acceptance Criteria

1. WHEN o usuário acessa link de ativação de cadastro pendente THEN o Sistema de Autenticação SHALL exibir tela para definição de senha
2. WHEN o usuário define senha válida THEN o Sistema de Autenticação SHALL ativar a conta e fazer login automático
3. WHEN o usuário tenta fazer login com cadastro pendente THEN o Sistema de Autenticação SHALL exibir mini overlay oferecendo conclusão de ativação
4. WHEN o usuário conclui ativação THEN o Sistema de Autenticação SHALL redirecionar para tela de escolha de painel
5. WHEN o cadastro pendente é de convite aceito THEN o Sistema de Autenticação SHALL manter vínculo com turma após ativação

### Requirement 6

**User Story:** Como usuário autenticado, eu quero escolher entre Painel do Aluno e Painel do Produtor, para que eu possa acessar a área adequada às minhas necessidades.

#### Acceptance Criteria

1. WHEN o usuário completa autenticação com sucesso THEN o Sistema de Autenticação SHALL exibir tela de escolha de painel
2. WHEN o usuário escolhe Acessar minhas compras THEN o Sistema de Autenticação SHALL redirecionar para Painel do Aluno na tela Minhas Compras
3. WHEN o usuário escolhe Acessar como parceiro THEN o Sistema de Autenticação SHALL redirecionar para Painel do Produtor na tela Início
4. WHEN o usuário já está logado e acessa rota de login THEN o Sistema de Autenticação SHALL redirecionar direto para escolha de painel
5. WHILE o usuário mantém sessão ativa THEN o Sistema de Autenticação SHALL manter o painel escolhido em atualizações e navegação

### Requirement 7

**User Story:** Como sistema, eu quero garantir unicidade de e-mails e telefones, para que não haja duplicação de contas na plataforma.

#### Acceptance Criteria

1. WHEN o Sistema de Autenticação valida novo cadastro THEN o Sistema de Autenticação SHALL verificar se e-mail já existe em conta ativa ou pendente
2. WHEN o Sistema de Autenticação valida novo cadastro THEN o Sistema de Autenticação SHALL verificar se telefone já está vinculado a outra conta
3. WHEN e-mail ou telefone já existe THEN o Sistema de Autenticação SHALL bloquear criação de nova conta e informar usuário
4. WHEN usuário altera e-mail ou telefone THEN o Sistema de Autenticação SHALL validar unicidade antes de confirmar alteração
5. WHEN validação de unicidade falha THEN o Sistema de Autenticação SHALL exibir mensagem específica indicando o conflito

### Requirement 8

**User Story:** Como sistema, eu quero validar formato e complexidade de dados de entrada, para que apenas informações válidas sejam aceitas.

#### Acceptance Criteria

1. WHEN o usuário informa e-mail THEN o Sistema de Autenticação SHALL validar formato com @ e domínio válido
2. WHEN o usuário informa telefone THEN o Sistema de Autenticação SHALL validar formato com país, DDD e número
3. WHEN o usuário define senha THEN o Sistema de Autenticação SHALL validar mínimo 8 caracteres com letras maiúsculas, minúsculas e números
4. WHEN o usuário confirma senha THEN o Sistema de Autenticação SHALL validar que confirmação é idêntica à senha
5. WHEN validação de formato falha THEN o Sistema de Autenticação SHALL exibir mensagem específica abaixo do campo correspondente

### Requirement 9

**User Story:** Como usuário, eu quero receber códigos de validação por múltiplos canais, para que eu possa escolher o método mais conveniente.

#### Acceptance Criteria

1. WHEN o Sistema de Autenticação precisa validar identidade THEN o Sistema de Autenticação SHALL oferecer opções de e-mail, WhatsApp e SMS
2. WHEN o usuário escolhe canal THEN o Sistema de Autenticação SHALL enviar código de 6 dígitos para o canal selecionado
3. WHEN o usuário solicita reenvio de código THEN o Sistema de Autenticação SHALL aguardar 30 segundos antes de permitir novo envio
4. WHEN o usuário troca de canal THEN o Sistema de Autenticação SHALL permitir escolha de outro método sem perder progresso
5. WHEN código é enviado THEN o Sistema de Autenticação SHALL exibir mensagem confirmando envio com canal mascarado

### Requirement 10

**User Story:** Como sistema, eu quero gerenciar sessões de usuários, para que o acesso seja mantido de forma segura e consistente.

#### Acceptance Criteria

1. WHEN o usuário faz login com sucesso THEN o Sistema de Autenticação SHALL criar sessão ativa
2. WHILE sessão está ativa THEN o Sistema de Autenticação SHALL manter usuário autenticado em navegação e atualizações
3. WHEN o usuário escolhe painel THEN o Sistema de Autenticação SHALL armazenar contexto de painel na sessão
4. WHEN o usuário sai da conta THEN o Sistema de Autenticação SHALL encerrar sessão e redirecionar para tela de login
5. WHEN sessão expira THEN o Sistema de Autenticação SHALL redirecionar usuário para tela de login ao próximo acesso
