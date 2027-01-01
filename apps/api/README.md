# Busca Pet - API

Backend do Busca Pet, desenvolvido com [NestJS](https://nestjs.com/).

> A instalação e os pré-requisitos estão no [CONTRIBUTING.md](../../CONTRIBUTING.md), e as convenções do projeto no [README principal](../../README.md).

## Como rodar

A partir da **raiz** do monorepo (depois de `pnpm install` e `pnpm build:shared`):

```bash
pnpm dev:api
```

Ou de dentro desta pasta:

```bash
pnpm start:dev
```

Pela raiz, a API sobe em `http://localhost:3001` (porta definida no script `dev:api`, para não conflitar com a web). Rodando de dentro desta pasta, a porta padrão é a `3000`; para trocar:

```bash
PORT=3001 pnpm start:dev
```

## Scripts

| Script                                 | O que faz                                                                        |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm start`                           | Inicia a aplicação                                                               |
| `pnpm start:dev`                       | Inicia em modo watch                                                             |
| `pnpm start:debug`                     | Inicia em modo watch com debugger                                                |
| `pnpm start:prod`                      | Executa o build gerado em `dist/`                                                |
| `pnpm build`                           | Gera o build em `dist/`                                                          |
| `pnpm test`                            | Roda os testes unitários (`src/**/*.spec.ts`)                                    |
| `pnpm test:watch`                      | Roda os testes unitários em modo watch                                           |
| `pnpm test:cov`                        | Roda os testes com relatório de cobertura                                        |
| `pnpm test:e2e`                        | Roda os testes end-to-end (`test/`)                                              |
| `pnpm eslint:check`                    | Verifica o código com o ESLint                                                   |
| `pnpm eslint:fix`                      | Corrige o que o ESLint conseguir automaticamente                                 |
| `pnpm prettier:check`                  | Verifica a formatação com o Prettier                                             |
| `pnpm prettier:format`                 | Formata os arquivos com o Prettier                                               |
| `pnpm migrate:remote <stage> [status]` | Aplica (ou confere) as migrações em `dev`, `stg` ou `prd`, com a URL lida do SSM |
| `pnpm deploy:<stage>`                  | Build e deploy na AWS Lambda (`dev`, `stg` ou `prd`)                             |

## Variáveis de ambiente

Localmente, a API lê o `apps/api/.env` (copiado do [`.env.example`](.env.example), veja o [CONTRIBUTING.md](../../CONTRIBUTING.md)). Nos ambientes remotos não existe `.env`: a Lambda lê os parâmetros do AWS SSM no cold start. A lista completa está em [docs/environment_vars.md](docs/environment_vars.md).

| Variável | Padrão | Descrição                                                          |
| -------- | ------ | ------------------------------------------------------------------ |
| `PORT`   | `3000` | Porta em que a API escuta (`3001` quando iniciada pelo `pnpm dev`) |

## Documentação

- [Deploy na AWS Lambda](docs/deploy.md)
- [Variáveis de ambiente e parâmetros do SSM](docs/environment_vars.md)
- [Migrações com Prisma e Supabase](docs/migrations.md)
- [Performance: melhorias futuras de cold start](docs/performance.md)

## Estrutura de arquivos e pastas

```text
apps/api/
├── docs/                     # Deploy, variáveis de ambiente, migrações e performance
├── prisma/                   # Schema do banco (PostgreSQL)
├── scripts/                  # Binários arm64 (prebuild) e migrações remotas
├── src/
│   ├── app/                  # Bootstrap da aplicação (local e Lambda)
│   ├── config/               # Leitura dos parâmetros do SSM no cold start da Lambda
│   ├── app.controller.ts     # Controlador principal
│   ├── app.controller.spec.ts # Teste unitário do controlador
│   ├── app.module.ts         # Módulo principal da aplicação
│   ├── app.service.ts        # Serviço principal
│   ├── lambda.ts             # Ponto de entrada na AWS Lambda
│   └── main.ts               # Ponto de entrada local
├── supabase/                 # Configuração do Supabase CLI local
├── test/                     # Testes end-to-end
├── .env.example              # Modelo do .env local
├── .editorconfig             # Configuração do EditorConfig
├── .prettierignore           # Arquivos e pastas ignorados pelo Prettier
├── .prettierrc               # Configuração do Prettier
├── eslint.config.mjs         # Configuração do ESLint
├── nest-cli.json             # Configuração do NestJS CLI
├── package.json              # Dependências e scripts da API
├── serverless.yml            # Infraestrutura da Lambda (Serverless Framework v4)
├── tsconfig.build.json       # Configuração do TypeScript para build
└── tsconfig.json             # Configuração do TypeScript
```

## Hospedagem

AWS Lambda (arm64) atrás de um API Gateway HTTP API, publicada manualmente com o Serverless Framework v4 em três ambientes: `dev`, `stg` e `prd`. O passo a passo está em [docs/deploy.md](docs/deploy.md).
