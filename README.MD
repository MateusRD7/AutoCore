# AutoCore

Sistema web completo para gestão de oficinas mecânicas. O AutoCore centraliza estoque, catálogo de serviços, cadastro de veículos, vendas, movimentações, usuários, configurações e backup em uma única aplicação.

O projeto é composto por uma interface React e uma API REST em Node.js/Express, persistindo dados localmente em SQLite por meio do `sql.js`.

## Sumário

- [Recursos](#recursos)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como executar](#como-executar)
- [Acesso inicial](#acesso-inicial)
- [Uso da aplicação](#uso-da-aplicação)
- [Autenticação e permissões](#autenticação-e-permissões)
- [API REST](#api-rest)
- [Modelo de dados](#modelo-de-dados)
- [Configuração e variáveis de ambiente](#configuração-e-variáveis-de-ambiente)
- [Backup](#backup)
- [Scripts disponíveis](#scripts-disponíveis)
- [Notas para produção](#notas-para-produção)

## Recursos

- Autenticação com JWT e senhas protegidas com bcrypt.
- Perfis de administrador e funcionário.
- Dashboard com vendas do dia, faturamento, últimas vendas e alertas de estoque.
- Cadastro e gestão de produtos, com preço de custo, preço de venda, fornecedor e estoque mínimo.
- Alerta de estoque baixo e baixa automática de produtos em vendas.
- Catálogo de serviços com valor de mão de obra e tempo estimado.
- Registro de vendas de produtos, serviços ou ambos, com descontos e formas de pagamento.
- Cancelamento de vendas com devolução automática dos itens ao estoque.
- Cadastro de veículos, busca e histórico de vendas por veículo.
- Controle de entrada e saída de veículos, incluindo quilometragem e ordem de serviço.
- Serviços avulsos por veículo, com finalização em uma venda pré-preenchida.
- Histórico de vendas com filtros por texto e período.
- Gestão de usuários, ativação/desativação e alteração de senha.
- Configuração do nome e do tipo da oficina (carros ou motos).
- Exportação do banco SQLite e dos dados em JSON.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, Axios e CSS puro |
| Backend | Node.js, Express 4, CORS |
| Banco de dados | SQLite via sql.js |
| Segurança | JSON Web Token (JWT) e bcryptjs |
| Utilitários | jsPDF, jsPDF-AutoTable e UUID |

## Arquitetura

```text
Navegador
   │
   ├── React + Vite (porta 5173)
   │       │
   │       └── proxy /api e /health
   │
   └── Express API (porta 3000)
           │
           ├── routes       definição dos endpoints
           ├── controllers  HTTP: entrada e resposta
           ├── services     regras de negócio
           ├── models       consultas SQL
           └── SQLite       backend/src/database/oficina.db
```

O backend segue a separação `routes → controllers → services → models`. Os serviços concentram validações e regras críticas, como atualização do estoque e cancelamento de vendas; os models fazem o acesso ao banco.

## Estrutura do projeto

```text
AutoCore/
├── backend/
│   ├── package.json
│   └── src/
│       ├── server.js               # Inicialização do Express
│       ├── routes/                 # Endpoints da API
│       ├── controllers/            # Controladores HTTP
│       ├── services/               # Regras de negócio
│       ├── models/                 # Acesso a dados
│       ├── middlewares/            # Autenticação e erros
│       ├── database/               # Schema, conexão e arquivo SQLite
│       └── utils/                  # Helpers de banco
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── pages/                  # Telas da aplicação
│       ├── components/             # Layout, toast e loading
│       ├── hooks/                  # Contextos de auth e configurações
│       ├── services/api.js         # Cliente HTTP centralizado
│       └── styles/global.css
└── README.MD
```

## Como executar

### Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior

### Instalação

Em dois terminais, instale as dependências e inicie cada aplicação:

```bash
# terminal 1
cd backend
npm install
npm start
```

```bash
# terminal 2
cd frontend
npm install
npm run dev
```

Depois, acesse:

| Serviço | Endereço |
| --- | --- |
| Aplicação web | http://localhost:5173 |
| API | http://localhost:3000/api |
| Health check | http://localhost:3000/health |

O Vite encaminha requisições para `/api` e `/health` ao backend local. Para apontar o frontend para outra API, defina `VITE_API_URL` antes de iniciar ou gerar o build.

## Acesso inicial

Na primeira execução, o backend cria automaticamente o banco, as configurações padrão e o usuário administrador abaixo.

| E-mail | Senha | Perfil |
| --- | --- | --- |
| `admin@oficina.com` | `admin123` | Administrador |

> Altere a senha e o segredo JWT antes de disponibilizar o sistema em produção.

## Uso da aplicação

### Dashboard

Apresenta o resumo operacional do dia: total de vendas, faturamento, produtos abaixo do estoque mínimo e as vendas recentes.

### Vendas

Uma nova venda pode conter produtos, serviços ou ambos. A tela calcula subtotal, desconto e total, permite informar cliente, telefone, veículo, observações e forma de pagamento (`pix`, `cash`, `credit_card` ou `debit_card`).

Ao confirmar uma venda com produtos, o estoque é baixado. Ao cancelar uma venda, os produtos são devolvidos ao estoque e a venda passa para o estado cancelado.

### Estoque e serviços

- **Estoque:** cadastra produtos com categoria, marca, fornecedor, preços, quantidade e mínimo de estoque. A listagem pode destacar somente itens com estoque baixo.
- **Serviços:** mantém o catálogo usado nas vendas, contendo nome, descrição, horas estimadas e valor da mão de obra.

### Veículos e ordem de serviço

Cada veículo possui placa única, dados do proprietário, movimentações de entrada/saída, histórico de vendas e serviços vinculados. Serviços registrados no veículo podem ser finalizados: o sistema prepara uma nova venda com esses itens e com o veículo já associado.

### Administração

Administradores podem gerenciar usuários, alterar o nome/tipo da oficina e gerar cópias de segurança. A navegação oculta essas áreas para funcionários.

## Autenticação e permissões

O login retorna um JWT. O frontend o armazena no `localStorage` e o envia automaticamente em todas as chamadas autenticadas:

```http
Authorization: Bearer <token>
```

Os tokens expiram em 8 horas. Se a API responder `401`, o frontend remove a sessão local e redireciona para `/login`.

| Perfil | Permissões |
| --- | --- |
| `admin` | Acesso completo, incluindo usuários, configurações e exportações. |
| `employee` | Operação de vendas, produtos, serviços e veículos; sem configurações e backup. |

O cadastro público cria usuários com o papel `employee` por padrão.

## API REST

Base local: `http://localhost:3000/api`

Com exceção de login e cadastro, os endpoints exigem token JWT. Endpoints marcados como **Admin** exigem ainda o perfil `admin`.

### Autenticação e usuários

| Método | Endpoint | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/auth/login` | Público | Autentica e retorna token/sessão. |
| POST | `/auth/register` | Público | Cria um funcionário. |
| GET | `/auth/me` | Autenticado | Retorna o usuário da sessão. |
| GET | `/users` | Autenticado | Lista usuários. |
| GET | `/users/:id` | Autenticado | Busca um usuário. |
| PUT | `/users/:id` | Autenticado | Atualiza dados do usuário. |
| PATCH | `/users/:id/password` | Autenticado | Altera senha. |
| DELETE | `/users/:id` | Admin | Remove um usuário. |

### Produtos e serviços

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/products?active=true` | Lista produtos; use `active=false` para incluir inativos. |
| GET | `/products/low-stock` | Lista itens abaixo do estoque mínimo. |
| GET | `/products/:id` | Busca produto. |
| POST | `/products` | Cria produto. |
| PUT | `/products/:id` | Atualiza produto. |
| DELETE | `/products/:id` | Remove produto. |
| GET | `/services?active=true` | Lista serviços. |
| GET | `/services/:id` | Busca serviço. |
| POST | `/services` | Cria serviço. |
| PUT | `/services/:id` | Atualiza serviço. |
| DELETE | `/services/:id` | Remove serviço. |

### Vendas

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/sales` | Lista vendas. Aceita `search`, `startDate`, `endDate`, `limit` e `offset`. |
| GET | `/sales/dashboard` | Retorna os dados do dashboard. |
| GET | `/sales/sale-id/:saleId` | Busca pelo identificador, como `VENDA-0001`. |
| GET | `/sales/:id` | Busca por ID interno. |
| POST | `/sales` | Registra uma venda. |
| POST | `/sales/:id/cancel` | Cancela uma venda e repõe o estoque dos produtos. |

Exemplo de criação de venda:

```json
{
  "items": [
    { "item_type": "product", "product_id": 1, "quantity": 2 },
    { "item_type": "service", "service_id": 3, "quantity": 1 }
  ],
  "payment_method": "pix",
  "discount": 10,
  "client_name": "Maria Silva",
  "client_phone": "(00) 00000-0000",
  "vehicle_id": 1,
  "notes": "Retirar no fim do dia"
}
```

Os valores dos itens são obtidos no backend a partir do produto ou serviço cadastrado. A API determina o tipo da venda (`product`, `service` ou `mixed`), calcula totais e atribui o usuário logado.

### Veículos

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/vehicles?search=` | Lista ou busca veículos. |
| GET | `/vehicles/:id` | Busca veículo. |
| POST | `/vehicles` | Cria veículo. |
| PUT | `/vehicles/:id` | Atualiza veículo. |
| DELETE | `/vehicles/:id` | Remove veículo. |
| GET | `/vehicles/:id/movements` | Lista entradas e saídas. |
| POST | `/vehicles/:id/movements` | Registra entrada ou saída. |
| GET | `/vehicles/:id/history` | Retorna as vendas do veículo. |
| GET | `/vehicles/:id/services` | Lista serviços do veículo. |
| POST | `/vehicles/:id/services` | Adiciona serviço ao veículo. |
| PUT | `/vehicles/:id/services/:serviceId` | Atualiza serviço do veículo. |
| DELETE | `/vehicles/:id/services/:serviceId` | Exclui serviço do veículo. |
| POST | `/vehicles/:id/finalize-services` | Converte serviços pendentes em venda. |

Um registro de movimentação aceita, entre outros, `type` (`entry` ou `exit`), `description`, `service_order` e `mileage`.

### Configurações e relatórios

| Método | Endpoint | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | `/settings` | Admin | Lista configurações. |
| PUT | `/settings` | Admin | Atualiza configurações. |
| GET | `/reports/export-db` | Admin | Faz download do arquivo SQLite. |
| GET | `/reports/export-json` | Admin | Exporta os dados em JSON. |

As chaves usadas pela interface incluem `workshop_name` e `workshop_type`; os valores de tipo são `car` e `motorcycle`.

## Modelo de dados

| Tabela | Finalidade |
| --- | --- |
| `users` | Usuários, perfil, status e senha com hash. |
| `products` | Produtos, preços e controle de estoque. |
| `services` | Catálogo de serviços e mão de obra. |
| `vehicles` | Veículos e dados de seus proprietários. |
| `sales` | Cabeçalho de venda, pagamento, totais, cliente e veículo. |
| `sale_items` | Produtos e serviços pertencentes a cada venda. |
| `vehicle_movements` | Entrada e saída dos veículos. |
| `vehicle_services` | Serviços/ordens vinculados a veículos. |
| `settings` | Configurações em pares chave/valor. |

Relações importantes:

- Uma venda pertence a um usuário e pode pertencer a um veículo.
- Uma venda possui vários itens.
- Itens de venda apontam para um produto ou um serviço.
- Um veículo possui várias movimentações e serviços vinculados.
- Serviços de veículo pendentes podem resultar em uma venda.

## Configuração e variáveis de ambiente

O backend lê opcionalmente `backend/.env` sem dependência adicional. Valores suportados:

```env
PORT=3000
JWT_SECRET=troque-por-um-segredo-forte
DB_PATH=./src/database/oficina.db
```

No frontend, use `VITE_API_URL` quando a API não estiver no mesmo host ou quando o proxy do Vite não estiver em uso:

```env
VITE_API_URL=https://sua-api.exemplo.com/api
```

## Backup

Em **Configurações**, um administrador pode:

1. Baixar o banco SQLite completo (`.db`), apropriado para restauração integral.
2. Exportar todas as tabelas em JSON, útil para auditoria, migração ou integração.

O arquivo de banco padrão fica em `backend/src/database/oficina.db`. Trate-o como dado operacional: mantenha cópias periódicas e nunca o versione com informações reais de clientes.

## Scripts disponíveis

### Backend

| Comando | Descrição |
| --- | --- |
| `npm start` | Inicia a API Express. |
| `npm run dev` | Inicia a API (atualmente equivalente a `npm start`). |

### Frontend

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o Vite em desenvolvimento. |
| `npm run build` | Gera a versão de produção em `dist`. |
| `npm run preview` | Serve localmente o build gerado. |
| `npm run lint` | Executa o oxlint. |

## Notas para produção

- Defina um `JWT_SECRET` longo, exclusivo e mantido fora do controle de versão.
- Altere ou remova o usuário padrão antes de expor a aplicação.
- Restrinja o CORS aos domínios autorizados; no estado atual ele está aberto para desenvolvimento.
- Faça backups regulares do arquivo SQLite.
- Sirva o frontend por HTTPS e configure `VITE_API_URL` para a URL pública da API quando necessário.

---

Projeto educacional de gestão de oficina desenvolvido com React, Express e SQLite.
