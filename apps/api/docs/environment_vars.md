# Variáveis de ambiente e segredos (SSM)

A API roda em dois modos, e cada um lê a configuração de um lugar:

| Modo                                    | Entrada         | De onde vêm as variáveis                                   |
| --------------------------------------- | --------------- | ---------------------------------------------------------- |
| Local (`pnpm dev`, `start:dev`, testes) | `src/main.ts`   | `apps/api/.env` (copiado do `.env.example`)                |
| Lambda (`dev`, `stg`, `prd`)            | `src/lambda.ts` | **AWS SSM Parameter Store**, lido em runtime no cold start |

Não existe `.env` para os ambientes remotos. O deploy não lê nem grava nenhum segredo: a configuração da Lambda guarda só `STAGE` e `SSM_PREFIX`, e a função busca o resto no SSM quando sobe (`src/config/load-ssm-config.ts`).

## Variáveis definidas no `serverless.yml`

| Nome         | Valor                 | Descrição                                  |
| ------------ | --------------------- | ------------------------------------------ |
| `STAGE`      | `dev` / `stg` / `prd` | Ambiente da função                         |
| `SSM_PREFIX` | `/buscapet/<stage>`   | Pasta do SSM com os parâmetros do ambiente |
| `LOG_LEVEL`  | `params:` por stage   | `debug` no `dev`, `info` nos demais        |

## Parâmetros no SSM

Todos ficam em `/buscapet/<stage>/<grupo>/<nome>`. No cold start, a Lambda lê a pasta inteira e converte cada caminho no nome da variável:

| Parâmetro (relativo ao prefixo) | Variável                    | Tipo           | Obrigatório  | Descrição                                                                                                    |
| ------------------------------- | --------------------------- | -------------- | ------------ | ------------------------------------------------------------------------------------------------------------ |
| `database/url`                  | `DATABASE_URL`              | `SecureString` | sim          | Postgres do Supabase pelo **transaction pooler** (porta 6543), usado pela API                                |
| `database/direct-url`           | `DIRECT_DATABASE_URL`       | `SecureString` | sim          | Postgres pela **conexão direta** (porta 5432), usado nas migrações                                           |
| `auth/jwt-secret`               | `JWT_SECRET`                | `SecureString` | quando usado | Segredo de assinatura dos JWT                                                                                |
| `supabase/url`                  | `SUPABASE_URL`              | `String`       | quando usado | URL REST do projeto Supabase                                                                                 |
| `supabase/anon-key`             | `SUPABASE_ANON_KEY`         | `String`       | quando usado | Chave pública (role `anon`)                                                                                  |
| `supabase/service-role-key`     | `SUPABASE_SERVICE_ROLE_KEY` | `SecureString` | quando usado | Chave que ignora o RLS: uso exclusivo do backend                                                             |
| `app/base-url`                  | `API_BASE_URL`              | `String`       | quando usado | URL pública da API com o prefixo `/api` (ex.: `https://<id>.execute-api.us-east-1.amazonaws.com/api`)        |
| `app/cors-origin`               | `CORS_ORIGIN`               | `String`       | stg e prd    | Origens aceitas pelo CORS, separadas por vírgula (ex.: domínio da Vercel). Sem ela, qualquer origem é aceita |

- Se faltar um parâmetro obrigatório, a função não sobe. O log do CloudWatch lista o que falta, com o caminho completo.
- "Quando usado": o parâmetro já tem nome reservado, mas só vira obrigatório quando o código passar a usá-lo. Nesse momento, acrescente a variável em `REQUIRED_ENV_VARS` (`src/config/load-ssm-config.ts`).
- Um parâmetro novo, fora da tabela, vira variável sem mudar o código: `app/log-level` → `APP_LOG_LEVEL`.
- Na `DATABASE_URL` do pooler, inclua `?pgbouncer=true&connection_limit=1`. O `pgbouncer=true` desliga os prepared statements, que o modo transaction não suporta. O `connection_limit=1` evita que cada instância da Lambda abra várias conexões.

## Comandos úteis (AWS CLI)

Antes de usar, autentique-se com `aws sso login --profile buscapet` e exporte `AWS_PROFILE=buscapet`. Veja o [guia de deploy](deploy.md).

Criar ou alterar um parâmetro. O `read -s` pede o valor sem mostrá-lo e sem deixá-lo no histórico do shell:

```bash
read -s -p "Valor: " VALOR && echo
aws ssm put-parameter --name /buscapet/<stage>/<grupo>/<nome> --type SecureString --value "$VALOR" --overwrite
unset VALOR
```

> Para parâmetros não secretos (`supabase/url`, `supabase/anon-key`, `app/*`), use `--type String`.

Ler um parâmetro específico:

```bash
aws ssm get-parameter --name /buscapet/<stage>/<grupo>/<nome> --with-decryption --query Parameter.Value --output text
```

Listar os parâmetros de um ambiente (só os nomes, sem os valores):

```bash
aws ssm get-parameters-by-path --path /buscapet/<stage> --recursive --query 'Parameters[].Name'
```

### Pelo console

**Systems Manager → Parameter Store → Create parameter**. Use o nome completo (`/buscapet/<stage>/<grupo>/<nome>`) e o tipo da tabela acima. Para `SecureString`, mantenha a chave KMS padrão (`alias/aws/ssm`), que é a única que a Lambda tem permissão de usar.

## Aplicar um parâmetro alterado

Depois de alterar um valor, a Lambda só o lê no próximo cold start: as instâncias já quentes continuam com o valor antigo. Para aplicar na hora, force instâncias novas mudando a configuração da função:

```bash
aws lambda update-function-configuration --function-name backend-buscapet-<stage>-api \
  --description "NestJS HTTP API Handler ($(date +%s))" --profile buscapet
aws lambda wait function-updated --function-name backend-buscapet-<stage>-api --profile buscapet
```

Mudar a descrição não altera nada no comportamento da função, mas obriga a AWS a trocar as instâncias. Um novo `deploy:<stage>` não serve para isso: sem mudança no código nem na configuração, o Serverless pula o deploy ("No changes to deploy").

## Desenvolvimento local

Copie o `.env.example` para `.env` e preencha com os dados do Supabase local, como descrito no [CONTRIBUTING.md](../../../CONTRIBUTING.md). Esse arquivo é o único `.env` da API e nunca deve conter valores de `dev`, `stg` ou `prd`.
