import { type SSMClient } from '@aws-sdk/client-ssm';
import { REQUIRED_ENV_VARS, SSM_PARAMETER_ENV_NAMES, loadSsmConfig, toEnvName } from './load-ssm-config';

type Page = { Parameters: { Name: string; Value: string }[]; NextToken?: string };

const fakeClient = (pages: Page[]) => {
  const send = jest.fn();
  pages.forEach((page) => send.mockResolvedValueOnce(page));
  return { client: { send } as unknown as SSMClient, send };
};

const param = (prefix: string, path: string) => ({ Name: `${prefix}/${path}`, Value: `valor-${path}` });

const allRequired = (prefix: string) =>
  Object.entries(SSM_PARAMETER_ENV_NAMES)
    .filter(([, envName]) => REQUIRED_ENV_VARS.includes(envName))
    .map(([path]) => param(prefix, path));

describe('loadSsmConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, SSM_PREFIX: '/buscapet/dev', STAGE: 'dev' };
    for (const name of Object.values(SSM_PARAMETER_ENV_NAMES)) delete process.env[name];
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('preenche process.env com os parâmetros do prefixo', async () => {
    const { client } = fakeClient([{ Parameters: [...allRequired('/buscapet/dev'), param('/buscapet/dev', 'app/cors-origin')] }]);

    await loadSsmConfig(client);

    expect(process.env.CORS_ORIGIN).toBe('valor-app/cors-origin');
  });

  it('percorre todas as páginas do GetParametersByPath', async () => {
    const { client, send } = fakeClient([
      { Parameters: [param('/buscapet/dev', 'app/cors-origin')], NextToken: 'pagina-2' },
      { Parameters: allRequired('/buscapet/dev') },
    ]);

    await loadSsmConfig(client);

    expect(send).toHaveBeenCalledTimes(2);
    expect(process.env.CORS_ORIGIN).toBeDefined();
  });

  it('falha listando os parâmetros obrigatórios ausentes', async () => {
    const { client } = fakeClient([{ Parameters: [param('/buscapet/dev', 'database/url')] }]);

    await expect(loadSsmConfig(client)).rejects.toThrow('DIRECT_DATABASE_URL (/buscapet/dev/database/direct-url)');
  });

  it('exige app/cors-origin em prd', async () => {
    process.env.SSM_PREFIX = '/buscapet/prd';
    process.env.STAGE = 'prd';
    const { client } = fakeClient([{ Parameters: allRequired('/buscapet/prd') }]);

    await expect(loadSsmConfig(client)).rejects.toThrow('CORS_ORIGIN (/buscapet/prd/app/cors-origin)');
  });

  it('falha quando SSM_PREFIX não está definido', async () => {
    delete process.env.SSM_PREFIX;
    const { client } = fakeClient([]);

    await expect(loadSsmConfig(client)).rejects.toThrow('SSM_PREFIX');
  });
});

describe('toEnvName', () => {
  it('usa o nome definido no mapa', () => {
    expect(toEnvName('database/direct-url')).toBe('DIRECT_DATABASE_URL');
  });

  it('converte caminhos fora do mapa', () => {
    expect(toEnvName('app/log-level')).toBe('APP_LOG_LEVEL');
  });

  it('ignora propriedades herdadas do objeto do mapa', () => {
    expect(toEnvName('constructor')).toBe('CONSTRUCTOR');
  });
});
