# Projeto - Busca Pet

O buscapet surgiu de um projeto acadêmico, o intuito de refazer esse projeto do zero é puramente experimental, visando aprimorar minhas habilidades em desenvolvimento web e explorar novas tecnologias e práticas de desenvolvimento.

## Sumário

- [Descrição](#descrição)
- [Áreas do Projeto](#áreas-do-projeto)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Como rodar o projeto](#como-rodar-o-projeto)
- [Scripts disponíveis](#scripts-disponíveis)
- [Estrutura de arquivos e pastas](#estrutura-de-arquivos-e-pastas)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Estratégia de branching (Git)](#estratégia-de-branching-git)
- [Deploy](#deploy)
- [Documentação e diagramas](#documentação-e-diagramas)
- [Licença](#licença)

## Descrição

O Busca Pet é uma aplicação web desenvolvida para ajudar na localização de animais de estimação perdidos. A plataforma permite que usuários registrem informações sobre seus pets desaparecidos, incluindo fotos, descrições e locais onde foram vistos pela última vez. Outros usuários podem visualizar esses registros e ajudar na busca compartilhando informações ou reportando avistamentos.

## Áreas do Projeto

| Área           | Antes     | Agora                                 |
| -------------- | --------- | ------------------------------------- |
| Frontend       | React     | Next.js                               |
| Backend        | Node.js   | NestJS                                |
| Banco de Dados | Oracle    | PostgreSQL                            |
| Autenticação   | JWT       | OAuth2 + JWT (login por e-mail)       |
| Hospedagem     | N/A - N/A | Vercel (web) - AWS (api)              |

## Tecnologias Utilizadas

| Tecnologia/Área        | Antes    | Agora                                  |
| ---------------------- | -------- | -------------------------------------- |
| Gerenciador de pacotes | NPM      | pnpm                                   |
| Estilização            | CSS Puro | Tailwind CSS                           |
| Validação/Tipos        | N/A      | Zod 
| Testes                 | N/A      | Jest 
| Qualidade de Código    | N/A      | ESLint + Prettier + editorconfig       |
| Commits                | N/A      | Commitlint + Commitizen                |

## Como rodar o projeto

Os pré-requisitos, o passo a passo de instalação e o padrão de commits estão no [CONTRIBUTING.md](./CONTRIBUTING.md).

## Scripts disponíveis

Scripts da raiz (rodam em todo o monorepo):

| Script              | O que faz                                      |
| ------------------- | ---------------------------------------------- |
| `pnpm dev`          | Inicia shared, web e api juntos (watch)        |
| `pnpm dev:web`      | Inicia o frontend na porta 3000                |
| `pnpm dev:api`      | Inicia a API em modo watch na porta 3001       |
| `pnpm dev:shared`   | Recompila o `@buscapet/shared` a cada alteração |
| `pnpm build`        | Gera o build de todos os pacotes               |
| `pnpm build:shared` | Gera o build apenas do `@buscapet/shared`      |
| `pnpm test`         | Roda os testes dos pacotes que possuem testes  |
| `pnpm commit`       | Verifica a formatação e abre o assistente de commit |

Os scripts específicos de cada app (lint, prettier, testes etc.) estão nos READMEs de cada um:

- [apps/web](./apps/web/README.md)
- [apps/api](./apps/api/README.md)
- [packages/shared](./packages/shared/README.md)

## Estrutura de arquivos e pastas

```text
buscapet/
├── .github/
│   └── workflows/          # Workflows do CI (lint, testes, commitlint, dependências)
├── apps/
│   ├── api/                # Backend (NestJS)
│   └── web/                # Frontend (Next.js)
├── packages/
│   └── shared/             # Schemas (Zod), DTOs e tipos compartilhados
├── docs/                   # Diagramas e documentação do fluxo do sistema
├── .gitignore              # Arquivos e pastas ignorados pelo Git
├── .nvmrc                  # Versão do Node.js utilizada no projeto
├── commitlint.config.js    # Regras do Commitlint (padrão de commits)
├── CONTRIBUTING.md         # Instalação do ambiente e padrão de commits
├── LICENSE                 # Licença do projeto
├── package.json            # Scripts da raiz e versão do pnpm
├── pnpm-lock.yaml          # Versões exatas das dependências (todo o monorepo)
├── pnpm-workspace.yaml     # Definição dos pacotes do workspace e overrides
└── README.md               # Documentação do projeto
```

## Variáveis de ambiente

Cada app documenta as próprias variáveis:

- [apps/web](./apps/web/README.md#variáveis-de-ambiente)
- [apps/api](./apps/api/README.md#variáveis-de-ambiente)

## Estratégia de branching (Git)

- `main`: Branch principal contendo o código estável e pronto para produção.
- `develop`: Branch de desenvolvimento onde novas funcionalidades são integradas antes de serem mescladas na `main`.
- `feature/nome-da-feature`: Branches para desenvolvimento de novas funcionalidades específicas.
- `hotfix/nome-do-hotfix`: Branches para correções rápidas de bugs na branch `main`.
- `release/nome-da-release`: Branches para preparar uma nova versão para produção, incluindo testes e ajustes finais.

## Deploy

- **Web:** Vercel, configurado em [`apps/web/vercel.json`](./apps/web/vercel.json). A instalação filtra apenas o frontend e suas dependências, e o build gera o `@buscapet/shared` antes do Next.js.
- **API:** AWS (em breve).

## Documentação e diagramas

Os diagramas de atividades, classes, banco de dados e visão geral ficam em [`docs/`](./docs/README.md).

## Observações

- O projeto está em constante evolução, e novas funcionalidades podem ser adicionadas no futuro.
- Feedbacks e contribuições são bem-vindos!

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE).
