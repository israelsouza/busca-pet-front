const fs = require('fs');
const path = require('path');

// When deploying to AWS Lambda Graviton (arm64) from an x64 machine,
// native binaries need to be present at the exact paths searched by runtime engines.
// 1. @node-rs/argon2 looks for ./argon2.linux-arm64-gnu.node next to index.js.
// 2. Prisma Client looks for libquery_engine-linux-arm64-openssl-3.0.x.so.node
//    in /var/task/prisma or in .prisma/client.
//
// In the pnpm workspace the real packages live in the virtual store of the workspace root
// (<root>/node_modules/.pnpm); apps/api/node_modules only holds symlinks to them.

const API_DIR = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(API_DIR, '../..');
const PNPM_STORES = [path.join(WORKSPACE_ROOT, 'node_modules/.pnpm'), path.join(API_DIR, 'node_modules/.pnpm')].filter((dir) =>
  fs.existsSync(dir),
);

const ARGON2_BINARY = 'argon2.linux-arm64-gnu.node';
const PRISMA_ENGINE = 'libquery_engine-linux-arm64-openssl-3.0.x.so.node';

function findFile(baseDir, fileName) {
  if (!fs.existsSync(baseDir)) return null;
  for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
    const fullPath = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(fullPath, fileName);
      if (found) return found;
    } else if (entry.name === fileName) {
      return fullPath;
    }
  }
  return null;
}

/** Package directories inside the pnpm stores whose folder name starts with `prefix`. */
function storeDirs(prefix) {
  return PNPM_STORES.flatMap((store) =>
    fs
      .readdirSync(store)
      .filter((dir) => dir.startsWith(prefix))
      .map((dir) => path.join(store, dir)),
  );
}

function findInStore(prefix, fileName) {
  for (const dir of storeDirs(prefix)) {
    const found = findFile(dir, fileName);
    if (found) return found;
  }
  return null;
}

function prepareArgon2() {
  const binary = findInStore('@node-rs+argon2-linux-arm64-gnu@', ARGON2_BINARY);
  if (!binary) {
    console.warn(`[build] ${ARGON2_BINARY} not found: check supportedArchitectures in pnpm-workspace.yaml.`);
    return;
  }

  const targets = new Set(
    storeDirs('@node-rs+argon2@')
      .map((dir) => path.join(dir, 'node_modules/@node-rs/argon2'))
      .filter((dir) => fs.existsSync(dir)),
  );
  const apiLink = path.join(API_DIR, 'node_modules/@node-rs/argon2');
  if (fs.existsSync(apiLink)) targets.add(fs.realpathSync(apiLink));

  for (const target of targets) {
    const targetPath = path.join(target, ARGON2_BINARY);
    if (!fs.existsSync(targetPath)) {
      fs.copyFileSync(binary, targetPath);
      console.log(`[build] Prepared ARM64 argon2 binding in ${target}`);
    }
  }
}

function preparePrismaEngine() {
  const targetPath = path.join(API_DIR, 'prisma', PRISMA_ENGINE);

  // Engine do client gerado para a versão instalada (node_modules/.prisma/client, ao lado do
  // @prisma/client), e não a primeira encontrada no store, que pode ser de uma versão antiga.
  const clientLink = path.join(API_DIR, 'node_modules/@prisma/client');
  const engine = fs.existsSync(clientLink) ? path.join(fs.realpathSync(clientLink), '../../.prisma/client', PRISMA_ENGINE) : null;

  if (!engine || !fs.existsSync(engine)) {
    // Sem client gerado (ex.: schema ainda sem models): não empacota uma engine antiga por engano.
    if (fs.existsSync(targetPath)) fs.rmSync(targetPath);
    console.warn(`[build] ${PRISMA_ENGINE} not found: run "pnpm prisma generate" first.`);
    return;
  }

  // Sempre sobrescreve: a cópia em prisma/ precisa acompanhar a versão instalada do Prisma.
  fs.copyFileSync(engine, targetPath);
  console.log(`[build] Prepared Prisma ARM64 engine in ${path.dirname(targetPath)}`);
}

try {
  prepareArgon2();
  preparePrismaEngine();
} catch (error) {
  // Non-fatal: the local build still works; only the arm64 package would be incomplete.
  console.warn('[build] Could not prepare ARM64 bindings:', error);
}
