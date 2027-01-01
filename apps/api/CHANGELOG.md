# Changelog - API (apps/api)

Todas as mudanças relevantes deste pacote são registradas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e o versionamento segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

<!--
Modelo de uma nova versão (mova os itens de "Não lançado" para cá ao publicar):

- Major (2.X.X): quebra compatibilidade. No shared, por exemplo, mudar um schema de um jeito que os apps precisem se adaptar.
- Minor (X.3.X): funcionalidade nova.
- Patch (X.X.1): correção.

## [x.y.z] - AAAA-MM-DD

### Adicionado
- Funcionalidades novas.

### Alterado
- Mudanças em funcionalidades existentes.

### Obsoleto
- Funcionalidades que serão removidas em breve.

### Removido
- Funcionalidades removidas.

### Corrigido
- Correções de bugs.

### Segurança
- Correções de vulnerabilidades.
-->

## [Não lançado]

### Adicionado

- Deploy na AWS Lambda (arm64) com Serverless Framework v4, em três ambientes: `dev`, `stg` e `prd`.
- Configuração lida do AWS SSM em runtime, no cold start da Lambda (`src/config/load-ssm-config.ts`), e CORS restrito por stage.
- Prisma 5 e Supabase local (ainda sem models).
- Script `migrate:remote` para aplicar migrações nos ambientes remotos com a URL lida do SSM.
- Validação global com Zod 4.6.7 e nestjs-zod 5.6.0 (`ZodValidationPipe`).
- Documentação de deploy, variáveis de ambiente, migrações e performance em `docs/`.

### Alterado

- Código movido do repositório `busca-pet-back` para `apps/api` no monorepo, com o histórico preservado.
- Dependências gerenciadas pelo workspace pnpm da raiz (lockfile único).
- Commitizen e Commitlint movidos para a raiz do monorepo
- Testes e2e no CI com um PostgreSQL temporário e as migrações aplicadas antes.

### Segurança

- NestJS atualizado para 11.2.15, que traz o `multer` 2.5.0 (corrige advisories de negação de serviço em uploads).
