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

| Script                 | O que faz                                        |
| ---------------------- | ------------------------------------------------ |
| `pnpm start`           | Inicia a aplicação                               |
| `pnpm start:dev`       | Inicia em modo watch                             |
| `pnpm start:debug`     | Inicia em modo watch com debugger                |
| `pnpm start:prod`      | Executa o build gerado em `dist/`                |
| `pnpm build`           | Gera o build em `dist/`                          |
| `pnpm test`            | Roda os testes unitários (`src/**/*.spec.ts`)    |
| `pnpm test:watch`      | Roda os testes unitários em modo watch           |
| `pnpm test:cov`        | Roda os testes com relatório de cobertura        |
| `pnpm test:e2e`        | Roda os testes end-to-end (`test/`)              |
| `pnpm eslint:check`    | Verifica o código com o ESLint                   |
| `pnpm eslint:fix`      | Corrige o que o ESLint conseguir automaticamente |
| `pnpm prettier:check`  | Verifica a formatação com o Prettier             |
| `pnpm prettier:format` | Formata os arquivos com o Prettier               |

## Variáveis de ambiente

Arquivos `.env` não são versionados (apenas o `.env.example`, quando existir).

| Variável | Padrão | Descrição                                                          |
| -------- | ------ | ------------------------------------------------------------------ |
| `PORT`   | `3000` | Porta em que a API escuta (`3001` quando iniciada pelo `pnpm dev`) |

## Estrutura de arquivos e pastas

```text
apps/api/
├── src/
│   ├── main.ts               # Ponto de entrada da aplicação NestJS
│   ├── app.module.ts         # Módulo principal da aplicação
│   ├── app.controller.ts     # Controlador principal
│   ├── app.controller.spec.ts # Teste unitário do controlador
│   └── app.service.ts        # Serviço principal
├── test/                     # Testes end-to-end
├── .editorconfig             # Configuração do EditorConfig
├── .prettierignore           # Arquivos e pastas ignorados pelo Prettier
├── .prettierrc               # Configuração do Prettier
├── eslint.config.mjs         # Configuração do ESLint
├── nest-cli.json             # Configuração do NestJS CLI
├── package.json              # Dependências e scripts da API
├── tsconfig.build.json       # Configuração do TypeScript para build
└── tsconfig.json             # Configuração do TypeScript
```

## Hospedagem

A API será hospedada na AWS (em breve).
