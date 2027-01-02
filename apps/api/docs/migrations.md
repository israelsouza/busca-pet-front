# Guia de Migrações com Prisma e Supabase

Este documento descreve o processo de criação e aplicação de migrações de banco de dados (schema Postgres) utilizando **Prisma** e **Supabase** no desenvolvimento local e no ambiente remoto hospedado.

---

## 1. Fluxo de Trabalho (Workflow)

O fluxo de desenvolvimento é dividido em duas etapas: criar a migração no ambiente local e aplicá-la no banco de dados na nuvem.

### Etapa A: Criar e Testar a Migração Localmente

1. Edite os modelos de dados no arquivo `prisma/schema.prisma`.
2. Execute o comando de migração local (apontando para o seu banco Docker/Supabase CLI local):
   ```bash
   pnpm prisma migrate dev --name <nome_da_alteracao>
   ```
   _Exemplo:_
   ```bash
   pnpm prisma migrate dev --name cria_tabela_pets
   ```
3. O Prisma gerará automaticamente os arquivos de migração SQL dentro da pasta `prisma/migrations/` e aplicará as alterações no banco de dados local.

---

### Etapa B: Aplicar as Migrações nos ambientes remotos (dev, stg, prd)

As migrações são aplicadas manualmente, a partir do PC, **antes** do deploy do ambiente (veja o [guia de deploy](deploy.md)). A URL de conexão é lida do SSM na hora: não fica em `.env`, no histórico do shell nem na saída do terminal.

1. Autentique-se na AWS:
   ```bash
   aws sso login --profile buscapet
   ```
2. A partir da raiz do monorepo, rode o script com o ambiente:
   ```bash
   AWS_PROFILE=buscapet pnpm --filter backend-buscapet migrate:remote <dev|stg|prd>
   ```
3. Confira se o banco está em dia:
   ```bash
   AWS_PROFILE=buscapet pnpm --filter backend-buscapet migrate:remote <dev|stg|prd> status
   ```

O script (`scripts/migrate-remote.js`) lê `/buscapet/<stage>/database/direct-url` e roda `prisma migrate deploy` (ou `status`) com essa URL. O comando equivalente, sem o script:

```bash
DIRECT_DATABASE_URL=$(aws ssm get-parameter --profile buscapet --name /buscapet/<stage>/database/direct-url \
  --with-decryption --query Parameter.Value --output text) \
DATABASE_URL=$DIRECT_DATABASE_URL \
pnpm --filter backend-buscapet exec prisma migrate deploy
```

> ⚠️ **Atenção:** Para `prisma migrate deploy`, utilize a **Direct Connection** (porta `5432`). **Não** utilize o Transaction Pooler (porta `6543`): o PgBouncer/Supavisor em modo transaction não suporta os comandos de sessão que o Prisma Migrate executa, o que pode fazer a migração travar ou falhar.

---

## 2. Tipos de Conexão no Supabase (Porta 5432 vs 6543)

| Porta    | Nome                               | Aplicação                                                                                                                      |
| :------- | :--------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| **5432** | **Direct Connection**              | Conexão direta com o PostgreSQL. Usada para alterações diretas de banco.                                                       |
| **6543** | **Transaction Pooler (PgBouncer)** | **Recomendado para AWS Lambda.** Gerencia conexões concorrentes em picos de tráfego, evitando estouro de conexões do Postgres. |
