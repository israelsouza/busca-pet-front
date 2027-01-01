# Contribuindo com o Busca Pet

Este guia reúne tudo o que é necessário para preparar o ambiente e rodar o projeto localmente.

## Sumário

- [Pré-requisitos](#pré-requisitos)
- [Como iniciar o projeto](#como-iniciar-o-projeto)
- [Padrão de commits](#padrão-de-commits)

## Pré-requisitos

- [nvm](https://github.com/nvm-sh/nvm) (ou outro gerenciador de versões do Node.js)
- Node.js na versão do arquivo [`.nvmrc`](./.nvmrc)
- pnpm na versão definida em `packageManager` no [`package.json`](./package.json) (instalado automaticamente via Corepack)
- Docker, para a api: o Supabase local (PostgreSQL) roda em containers

## Como iniciar o projeto

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/israelsouza/busca-pet-front.git
   cd busca-pet-front
   ```

2. Utilize a mesma versão do Node.js especificada no arquivo `.nvmrc`:

   ```bash
   nvm use

   # caso não tenha a versão instalada, utilize:
   nvm install
   ```

3. Habilite o Corepack, que instala a versão correta do pnpm:

   ```bash
   corepack enable
   ```

4. Instale as dependências de todo o monorepo (a partir da raiz):

   ```bash
   pnpm install
   ```

5. Gere o build do pacote compartilhado. A web e a api importam o `dist/` dele, então esse passo é obrigatório antes de rodar qualquer app (e sempre que o `packages/shared` mudar):

   ```bash
   pnpm build:shared
   ```

6. Prepare o banco local da api (Supabase via Docker) e o `.env` dela:

   ```bash
   cp apps/api/.env.example apps/api/.env
   pnpm --filter backend-buscapet exec supabase start
   pnpm --filter backend-buscapet exec supabase status
   ```

   Na saída do `supabase status`, use o **`DB URL`** (porta `54322`) em `DATABASE_URL` e `DIRECT_DATABASE_URL` no `apps/api/.env`. Não use a porta `54321`, que é a API REST do Supabase. Os demais campos estão descritos no próprio `.env.example`. Depois, aplique as migrações:

   ```bash
   pnpm --filter backend-buscapet exec prisma migrate dev
   ```

   O painel do Supabase fica em `http://127.0.0.1:54323`. O `.env` da api é só para o ambiente local: os ambientes remotos leem a configuração do AWS SSM (veja [`apps/api/docs/environment_vars.md`](./apps/api/docs/environment_vars.md)).

7. Inicie o ambiente de desenvolvimento a partir da raiz:

   ```bash
   # web, api e shared juntos (recompila o shared a cada alteração)
   pnpm dev

   # ou apenas um app
   pnpm dev:web   # frontend (Next.js) - http://localhost:3000
   pnpm dev:api   # backend (NestJS)   - http://localhost:3001
   ```

   > Pela raiz, a API sempre sobe na porta `3001`, para não conflitar com a web na `3000`.

## Padrão de commits

O projeto segue o [Conventional Commits](https://www.conventionalcommits.org/pt-br/), validado pelo Commitlint (os commits das PRs são verificados no CI).

```text
<tipo>(<escopo opcional>): <descrição>

ex.: feat(web): add pet registration form
     fix(api): handle bootstrap errors
```

Tipos mais usados: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `build`, `ci`, `chore`.

Para montar a mensagem de forma guiada (Commitizen), rode a partir da raiz:

```bash
pnpm commit   # verifica a formatação de todos os pacotes com o Prettier e abre o assistente de commit
```

O Commitlint e o Commitizen ficam configurados apenas na raiz (`commitlint.config.js` e `package.json`), já que um mesmo commit pode alterar mais de um app.
