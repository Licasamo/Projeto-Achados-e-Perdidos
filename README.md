# Achados & Perdidos do Campus — API REST + Interface Web

Projeto desenvolvido para a disciplina **Desenvolvimento de API's** (OAT2 – Parte B, Sistemas de Informação — UNEX, 4º semestre, Prof. Ramon da Paixão Muricy).

## Sobre o Projeto

O **Achados & Perdidos do Campus** é uma aplicação completa (back-end em Node.js + Express, banco de dados PostgreSQL em nuvem e front-end Mobile-first com HTML, CSS e JavaScript puro) para registrar objetos perdidos ou encontrados na faculdade e controlar a devolução ao dono.

### Regras de Negócio Implementadas

- **Validação de entradas (`400 Bad Request`)**: IDs numéricos positivos, campos obrigatórios preenchidos, datas no formato `AAAA-MM-DD`, chaves estrangeiras existentes e status válidos (`perdido`, `encontrado`, `devolvido`).
- **Bloqueio de edição/redevolução (`409 Conflict`)**: Um item cujo status já seja `devolvido` não pode ser editado (`PUT /api/itens/:id`) nem devolvido novamente (`PATCH /api/itens/:id/devolver`).
- **Integridade referencial (`409 Conflict`)**: Não é possível excluir uma categoria (`DELETE /api/categorias/:id`) ou local (`DELETE /api/locais/:id`) que possua itens vinculados, evitando erro interno `500`.
- **Nomes únicos (`409 Conflict`)**: Categorias e locais duplicados retornam status `409`.
- **Filtros por Query String**: `GET /api/itens?status=encontrado&categoria=4` funciona com ambos os filtros combinados, apenas um ou nenhum.

---

## Estrutura do Projeto

```text
achados-perdidos-api/
├── public/
│   ├── index.html      # Estrutura semântica Mobile-first
│   ├── style.css       # Estilização responsiva (cards, filtros e modais)
│   └── app.js          # Consumo da API via fetch() e manipulação do DOM
├── .env                # Variáveis locais reais (ignorado pelo Git)
├── .env.example        # Modelo de variáveis de ambiente
├── .gitignore          # Ignora node_modules/ e .env
├── package.json        # Dependências e scripts de execução
├── schema.sql          # Script SQL de criação das tabelas e dados iniciais
├── server.js           # Servidor Express, conexão PostgreSQL e todas as rotas
├── testes.http         # Coleção de testes HTTP para REST Client (VS Code)
└── README.md           # Documentação do projeto
```

---

## Instalação e Execução

### 1. Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- Uma conta gratuita no **Supabase** ou **Neon** (PostgreSQL em nuvem)

### 2. Configurar o Banco de Dados em Nuvem (Supabase ou Neon)

1. Crie um projeto no Supabase ou Neon.
2. Abra o **SQL Editor** do painel e execute todo o conteúdo do arquivo [`schema.sql`](./schema.sql).
3. Copie a **Connection String** (URI PostgreSQL) do seu banco.

### 3. Configurar Variáveis de Ambiente

Crie ou edite o arquivo `.env` na raiz do projeto (baseado no `.env.example`):

```env
PORT=3000
DATABASE_URL=postgresql://usuario:senha@host:5432/postgres
```

### 4. Instalar Dependências e Iniciar o Servidor

```bash
npm install
npm start
```

Acesse a interface web em: `http://localhost:3000`

---

## Tabela de Endpoints da API

Base URL: `http://localhost:3000`

### Categorias (`/api/categorias`)

| Método | Rota | Descrição | Exemplo de Corpo (Body) | Exemplo de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/categorias` | Lista todas as categorias ordenadas por nome (`200`) | — | `[{"id": 1, "nome": "Eletrônicos"}]` |
| `GET` | `/api/categorias/:id` | Busca uma categoria pelo ID (`200`, `400`, `404`) | — | `{"id": 1, "nome": "Eletrônicos"}` |
| `POST` | `/api/categorias` | Cadastra uma nova categoria (`201`, `400`, `409`) | `{"nome": "Materiais Escolares"}` | `{"id": 5, "nome": "Materiais Escolares"}` |
| `PUT` | `/api/categorias/:id` | Atualiza o nome de uma categoria (`200`, `400`, `404`, `409`) | `{"nome": "Livros e Cadernos"}` | `{"id": 5, "nome": "Livros e Cadernos"}` |
| `DELETE` | `/api/categorias/:id` | Remove categoria sem itens vinculados (`204`, `400`, `404`, `409`) | — | *(Sem conteúdo — Status 204)* |

### Locais (`/api/locais`)

| Método | Rota | Descrição | Exemplo de Corpo (Body) | Exemplo de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/locais` | Lista todos os locais ordenados por nome (`200`) | — | `[{"id": 1, "nome": "Biblioteca"}]` |
| `GET` | `/api/locais/:id` | Busca um local pelo ID (`200`, `400`, `404`) | — | `{"id": 1, "nome": "Biblioteca"}` |
| `POST` | `/api/locais` | Cadastra um novo local (`201`, `400`, `409`) | `{"nome": "Auditório Principal"}` | `{"id": 6, "nome": "Auditório Principal"}` |
| `PUT` | `/api/locais/:id` | Atualiza o nome de um local (`200`, `400`, `404`, `409`) | `{"nome": "Auditório Bloco C"}` | `{"id": 6, "nome": "Auditório Bloco C"}` |
| `DELETE` | `/api/locais/:id` | Remove local sem itens vinculados (`204`, `400`, `404`, `409`) | — | *(Sem conteúdo — Status 204)* |

### Itens (`/api/itens`)

| Método | Rota | Descrição | Exemplo de Corpo (Body) | Exemplo de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/itens` | Lista itens com filtros opcionais `?status=...&categoria=...&local=...` (`200`, `400`) | — | `[{"id": 1, "descricao": "Garrafa azul", "categoria_nome": "Chaves e Garrafas", "local_nome": "Cantina", "status": "encontrado"}]` |
| `GET` | `/api/itens/:id` | Busca um item específico pelo ID (`200`, `400`, `404`) | — | `{"id": 1, "descricao": "Garrafa azul", "categoria_id": 4, "categoria_nome": "Chaves e Garrafas", "local_id": 3, "local_nome": "Cantina", "data_registro": "2026-11-28", "status": "encontrado", "retirado_por": null, "data_devolucao": null}` |
| `POST` | `/api/itens` | Cadastra um item perdido ou encontrado (`201`, `400`) | `{"descricao": "Garrafa térmica azul", "categoria_id": 4, "local_id": 3, "status": "encontrado"}` | `{"id": 1, "descricao": "Garrafa térmica azul", "status": "encontrado", ...}` |
| `PUT` | `/api/itens/:id` | Atualiza dados de um item não devolvido (`200`, `400`, `404`, `409`) | `{"descricao": "Garrafa térmica 500ml", "categoria_id": 4, "local_id": 4, "status": "encontrado"}` | `{"id": 1, "descricao": "Garrafa térmica 500ml", ...}` |
| `PATCH` | `/api/itens/:id/devolver` | Registra a devolução, salvando `retirado_por` e `data_devolucao` (`200`, `400`, `404`, `409`) | `{"retirado_por": "Mariana Costa"}` | `{"id": 1, "status": "devolvido", "retirado_por": "Mariana Costa", "data_devolucao": "2026-11-28T20:10:00.000Z"}` |
| `DELETE` | `/api/itens/:id` | Remove um item do banco de dados (`204`, `400`, `404`) | — | *(Sem conteúdo — Status 204)* |

---

## Testando a API pelo VS Code

1. Instale a extensão **REST Client** (`humao.rest-client`) no VS Code.
2. Com o servidor rodando (`npm start`), abra o arquivo [`testes.http`](./testes.http).
3. Clique em **Send Request** acima de cada bloco para testar os retornos `200`, `201`, `204`, `400`, `404` e `409`.
