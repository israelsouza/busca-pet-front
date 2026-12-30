#!/usr/bin/env node
// Roda as migrações do Prisma em um ambiente remoto (dev | stg | prd).
//
// A connection string direta (porta 5432) é lida do SSM na hora e passada só para o
// processo do Prisma: não vai para arquivo, histórico do shell nem saída do terminal.
//
// Uso (a partir da raiz do monorepo, após `aws sso login --profile buscapet`):
//   AWS_PROFILE=buscapet pnpm --filter backend-buscapet migrate:remote <stage> [comando]
// comando: deploy (padrão) | status

const { execFileSync, spawnSync } = require('child_process');
const path = require('path');

const STAGES = ['dev', 'stg', 'prd'];
const COMMANDS = ['deploy', 'status'];
const [stage, command = 'deploy'] = process.argv.slice(2);

if (!STAGES.includes(stage) || !COMMANDS.includes(command)) {
  console.error(`Uso: migrate:remote <${STAGES.join('|')}> [${COMMANDS.join('|')}]`);
  process.exit(1);
}

const parameter = `/buscapet/${stage}/database/direct-url`;
let directUrl;

try {
  directUrl = execFileSync(
    'aws',
    ['ssm', 'get-parameter', '--name', parameter, '--with-decryption', '--query', 'Parameter.Value', '--output', 'text'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  ).trim();
} catch {
  console.error(`[migrate:remote] Não foi possível ler ${parameter}. A sessão do "aws sso login" está ativa?`);
  process.exit(1);
}

console.log(`[migrate:remote] prisma migrate ${command} em "${stage}" (${parameter})`);

const result = spawnSync('prisma', ['migrate', command], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit',
  shell: process.platform === 'win32',
  // O schema usa url=DATABASE_URL e directUrl=DIRECT_DATABASE_URL; a migração só precisa da direta.
  env: { ...process.env, DATABASE_URL: directUrl, DIRECT_DATABASE_URL: directUrl },
});

process.exit(result.status ?? 1);
