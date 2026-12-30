# Busca Pet - Web

Frontend do Busca Pet, desenvolvido com [Next.js](https://nextjs.org/) (App Router) e [Tailwind CSS](https://tailwindcss.com/).

> A instalação e os pré-requisitos estão no [CONTRIBUTING.md](../../CONTRIBUTING.md), e as convenções do projeto no [README principal](../../README.md).

## Como rodar

A partir da **raiz** do monorepo (depois de `pnpm install` e `pnpm build:shared`):

```bash
pnpm dev:web
```

Ou de dentro desta pasta:

```bash
pnpm dev
```

A aplicação fica disponível em `http://localhost:3000`.

## Scripts

| Script                | O que faz                                        |
| --------------------- | ------------------------------------------------ |
| `pnpm dev`            | Inicia o servidor de desenvolvimento             |
| `pnpm build`          | Gera o build de produção                         |
| `pnpm start`          | Executa o build de produção                      |
| `pnpm eslint:check`   | Verifica o código com o ESLint                   |
| `pnpm eslint:fix`     | Corrige o que o ESLint conseguir automaticamente |
| `pnpm prettier:check` | Verifica a formatação com o Prettier             |
| `pnpm prettier:fix`   | Formata os arquivos com o Prettier               |

## Variáveis de ambiente

Arquivos `.env` não são versionados (apenas o `.env.example`, quando existir).

O frontend ainda não usa variáveis de ambiente.

| Variável | Padrão | Descrição |
| -------- | ------ | --------- |

## Estrutura de arquivos e pastas

```text
apps/web/
├── public/                   # Arquivos estáticos (imagens, avatares, logo)
├── src/
│   ├── app/
│   │   ├── _components/      # Componentes usados apenas na página inicial
│   │   ├── global.css        # Estilos globais (Tailwind)
│   │   ├── layout.tsx        # Layout raiz
│   │   └── page.tsx          # Página inicial (landing page)
│   └── components/           # Componentes reutilizáveis entre páginas
├── .editorconfig             # Configuração do EditorConfig
├── .prettierignore           # Arquivos e pastas ignorados pelo Prettier
├── .prettierrc               # Configuração do Prettier
├── eslint.config.mjs         # Configuração do ESLint
├── next.config.ts            # Configuração do Next.js
├── package.json              # Dependências e scripts do frontend
├── postcss.config.mjs        # Configuração do PostCSS (Tailwind)
├── tsconfig.json             # Configuração do TypeScript
└── vercel.json               # Configuração de deploy na Vercel
```

## Deploy

O deploy é feito na Vercel, com o **Root Directory** apontando para `apps/web`. O [`vercel.json`](./vercel.json) define:

- **install:** instala o pnpm e apenas as dependências do frontend (`--filter buscapet-front...`);
- **build:** gera o `@buscapet/shared` antes de rodar o build do Next.js.
