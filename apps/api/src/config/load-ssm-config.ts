import { GetParametersByPathCommand, SSMClient, type Parameter } from '@aws-sdk/client-ssm';

/**
 * Parâmetros do SSM com nome de variável definido explicitamente.
 * A chave é o caminho relativo ao prefixo (`/buscapet/<stage>/`).
 */
export const SSM_PARAMETER_ENV_NAMES: Readonly<Record<string, string>> = {
  'database/url': 'DATABASE_URL',
  'database/direct-url': 'DIRECT_DATABASE_URL',
  'auth/jwt-secret': 'JWT_SECRET',
  'supabase/url': 'SUPABASE_URL',
  'supabase/anon-key': 'SUPABASE_ANON_KEY',
  'supabase/service-role-key': 'SUPABASE_SERVICE_ROLE_KEY',
  'app/base-url': 'API_BASE_URL',
  'app/cors-origin': 'CORS_ORIGIN',
};

/**
 * Variáveis sem as quais a API não deve subir.
 * Ao passar a usar um parâmetro novo no código (ex.: JWT_SECRET), acrescente-o aqui.
 */
export const REQUIRED_ENV_VARS: readonly string[] = ['DATABASE_URL', 'DIRECT_DATABASE_URL'];

/** Stages em que a origem do CORS precisa ser restrita (o `app/cors-origin` vira obrigatório). */
export const STAGES_REQUIRING_CORS: readonly string[] = ['stg', 'prd'];

/**
 * Converte o caminho relativo do parâmetro no nome da variável de ambiente.
 * Caminhos fora do mapa viram MAIÚSCULAS com `_` (ex.: `app/log-level` → `APP_LOG_LEVEL`),
 * então um parâmetro novo pode ser criado no SSM sem mudar o código.
 */
export function toEnvName(relativePath: string): string {
  // Object.hasOwn: evita pegar propriedades herdadas (ex.: 'constructor') como se fossem do mapa.
  return Object.hasOwn(SSM_PARAMETER_ENV_NAMES, relativePath)
    ? SSM_PARAMETER_ENV_NAMES[relativePath]
    : relativePath.replace(/[/-]/g, '_').toUpperCase();
}

async function fetchParametersByPath(client: SSMClient, path: string): Promise<Parameter[]> {
  const parameters: Parameter[] = [];
  let nextToken: string | undefined;

  do {
    const page = await client.send(
      new GetParametersByPathCommand({
        Path: path,
        Recursive: true,
        WithDecryption: true,
        NextToken: nextToken,
      }),
    );
    parameters.push(...(page.Parameters ?? []));
    nextToken = page.NextToken;
  } while (nextToken);

  return parameters;
}

/**
 * Lê todos os parâmetros de `SSM_PREFIX` (ex.: `/buscapet/prd`) e os coloca em `process.env`.
 *
 * Deve ser chamado uma única vez, no cold start da Lambda, antes de criar o app Nest.
 * Os valores nunca passam pelo deploy: a configuração da função guarda só o prefixo.
 */
export async function loadSsmConfig(client: SSMClient = new SSMClient({})): Promise<void> {
  const prefix = process.env.SSM_PREFIX?.replace(/\/+$/, '');

  if (!prefix) {
    throw new Error('[SSM] A variável SSM_PREFIX não está definida (ex.: /buscapet/prd).');
  }

  const parameters = await fetchParametersByPath(client, prefix);

  for (const { Name, Value } of parameters) {
    if (!Name || Value === undefined) continue;
    process.env[toEnvName(Name.slice(prefix.length + 1))] = Value;
  }

  const required = STAGES_REQUIRING_CORS.includes(process.env.STAGE ?? '') ? [...REQUIRED_ENV_VARS, 'CORS_ORIGIN'] : REQUIRED_ENV_VARS;

  const missing = required
    .filter((name) => !process.env[name])
    .map((name) => {
      const path = Object.keys(SSM_PARAMETER_ENV_NAMES).find((key) => SSM_PARAMETER_ENV_NAMES[key] === name);
      return path ? `${name} (${prefix}/${path})` : name;
    });

  if (missing.length > 0) {
    throw new Error(`[SSM] Parâmetros obrigatórios ausentes: ${missing.join(', ')}.`);
  }
}
