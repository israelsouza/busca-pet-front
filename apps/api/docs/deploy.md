# Deploy da API (AWS Lambda + Serverless Framework)

A API é publicada como **uma única função Lambda** (NestJS via `@vendia/serverless-express`) atrás de um **API Gateway HTTP API**. A ferramenta usada é o Serverless Framework v4. Todo deploy é **manual, feito do PC**. O CI só roda lint, testes, commitlint e dependency review, e não tem acesso à AWS.

## Ambientes

| Stage | Origem do código | Banco                     | Quando                                 |
| ----- | ---------------- | ------------------------- | -------------------------------------- |
| local | qualquer branch  | Supabase local (Docker)   | desenvolvimento do dia a dia           |
| `dev` | feature branch   | projeto Supabase de `dev` | validar uma feature na AWS antes do PR |
| `stg` | `develop`        | projeto Supabase de `stg` | após o merge na `develop`              |
| `prd` | `main`           | projeto Supabase de `prd` | após o merge na `main`                 |

Cada stage tem os próprios parâmetros em `/buscapet/<stage>/...` no SSM (veja [variáveis de ambiente](environment_vars.md)), a própria Lambda e a própria URL.

## Pré-requisitos (uma vez por máquina)

1. **AWS CLI v2** com um perfil SSO (IAM Identity Center). As credenciais são temporárias e não ficam gravadas em disco como access keys fixas:
   ```bash
   aws configure sso --profile buscapet
   ```
2. **Conta no Serverless Framework**, exigida pela v4:
   ```bash
   pnpm --filter backend-buscapet exec serverless login
   ```
3. **Parâmetros do ambiente criados no SSM.** Confira com:
   ```bash
   aws ssm get-parameters-by-path --path /buscapet/<stage> --recursive --query 'Parameters[].Name' --profile buscapet
   ```

## Passo a passo do deploy

Sempre a partir da raiz do monorepo e na branch correspondente ao stage (tabela acima).

```bash
# 1. Login (a sessão dura algumas horas)
aws sso login --profile buscapet
export AWS_PROFILE=buscapet

# 2. Dependências e pacote compartilhado
pnpm install --frozen-lockfile
pnpm build:shared

# 3. Migrações ANTES do código novo (o código pode depender das colunas novas)
pnpm --filter backend-buscapet migrate:remote <stage>

# 4. Deploy
pnpm --filter backend-buscapet deploy:<stage>

# 5. Conferência
curl https://<id>.execute-api.us-east-1.amazonaws.com/api/<rota>
```

O `deploy:<stage>` roda `pnpm build`, cujo `prebuild` (`scripts/prepare-arm64-bindings.js`) copia os binários nativos linux-arm64 do argon2 e do Prisma. Em seguida roda `serverless deploy --stage <stage>`, que empacota com esbuild e publica via CloudFormation.

Para só gerar o pacote, sem publicar (útil para inspecionar o zip em `.serverless/`):

```bash
pnpm --filter backend-buscapet exec serverless package --stage dev
```

### Primeiro deploy de um stage

1. Antes do deploy, crie os parâmetros obrigatórios (`database/url` e `database/direct-url`) e, em `stg` e `prd`, o `app/cors-origin` com o domínio do front. Sem eles, a função não sobe.
2. Rode as migrações e o deploy normalmente.
3. Parâmetros que dependem da URL da API (como `app/base-url`, quando o código usar) só podem ser criados depois do primeiro deploy, com a URL que ele mostrar. Crie-os e force um cold start, como descrito em [variáveis de ambiente](environment_vars.md#aplicar-um-parâmetro-alterado).

### Logs

```bash
pnpm --filter backend-buscapet exec serverless logs --function api --stage <stage> --tail
```

Ou pelo console: **CloudWatch → Log groups → `/aws/lambda/backend-buscapet-<stage>-api`**. A retenção é de 7 dias.

### Remover um stage

```bash
pnpm --filter backend-buscapet exec serverless remove --stage dev
```

Remove a Lambda, a API e os logs. Os parâmetros do SSM e o banco não são apagados.

## Permissões

- **Lambda** (`provider.iam` no `serverless.yml`): `ssm:GetParametersByPath` somente em `/buscapet/<stage>` e `kms:Decrypt` somente via SSM. A função de `dev` não consegue ler os segredos de `prd`.
- **Quem faz o deploy** (perfil SSO): precisa de CloudFormation, Lambda, API Gateway, IAM (para a role da função), S3 (bucket de deploy do Serverless), CloudWatch Logs e, para migrações e manutenção, `ssm:GetParameter`/`PutParameter` em `/buscapet/*`.

## Decisões e motivos

| #   | Decisão                                                       | Prós                                                                                                                                                                                                   | Contras                                                                               |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| 1   | Lambda + HTTP API v2 via Serverless v4                        | paga por uso; sem servidor para manter                                                                                                                                                                 | cold start de 3–5 s; Serverless v4 exige login; teto de 30 s por requisição           |
| 2   | Nest inteiro em uma função, com handler em cache              | simples; reaproveita o app enquanto a instância está quente                                                                                                                                            | todas as rotas dividem memória e cold start                                           |
| 3   | `arm64` (Graviton), 512 MB, logs com 7 dias                   | ~20% mais barato                                                                                                                                                                                       | binários nativos precisam do `prepare-arm64-bindings.js` no deploy a partir de PC x64 |
| 4   | esbuild com externals; Prisma 5.22 com `binaryTargets`        | pacote pequeno                                                                                                                                                                                         | lista de externals frágil; engine nativa (veja [performance](performance.md))         |
| 5   | **Segredos lidos do SSM em runtime**                          | o valor não passa pelo deploy, CloudFormation, S3 nem `.serverless/`; trocar um segredo não exige build                                                                                                | um `GetParametersByPath` a mais no cold start (~50–100 ms)                            |
| 6   | **Sem `.env` para ambientes remotos**                         | nenhum segredo de stg/prd no disco; sem risco de usar o arquivo errado                                                                                                                                 | criar os parâmetros exige a CLI ou o console                                          |
| 7   | Deploy manual com `aws sso login`                             | credenciais temporárias; nenhum segredo no GitHub                                                                                                                                                      | depende de quem faz o deploy seguir o passo a passo                                   |
| 8   | Migrações com a URL lida do SSM na hora                       | senha fora do histórico do shell                                                                                                                                                                       | precisa da sessão SSO ativa                                                           |
| 9   | Pooler (6543) no runtime, conexão direta (5432) nas migrações | correto para Lambda, que abre muitas conexões curtas                                                                                                                                                   | exige `?pgbouncer=true&connection_limit=1` na `DATABASE_URL`                          |
| 10  | CORS restrito por stage (`app/cors-origin`)                   | no navegador, só as origens configuradas conseguem ler as respostas. Não é autenticação: clientes fora do navegador ignoram o CORS, e rotas protegidas precisam de autenticação e autorização próprias | um parâmetro a mais por ambiente                                                      |
