// Opções extras do esbuild para o build do Serverless (build.esbuild.configFile no serverless.yml).
// As opções do serverless.yml têm prioridade sobre as devolvidas aqui.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

// O esbuild não emite o `emitDecoratorMetadata`, e o omite sem avisar. O Nest depende desses metadados
// para injetar dependências pelo tipo do construtor e para o ZodValidationPipe descobrir o DTO de
// `@Body() dto: MeuDto`. Sem eles, a injeção chega `undefined` e a validação é pulada só na Lambda.
// Este plugin compila com o TypeScript os arquivos do projeto que usam decorators, emitindo os
// metadados; o esbuild continua fazendo o bundle, os aliases e o resto.
const DECORATOR = /@[A-Za-z_$][\w$]*\s*\(/;

const decoratorMetadataPlugin = {
  name: 'decorator-metadata',
  setup(build) {
    build.onLoad({ filter: /\.ts$/ }, async (args) => {
      if (args.path.includes(`${path.sep}node_modules${path.sep}`)) return undefined;

      const source = await readFile(args.path, 'utf8');
      if (!DECORATOR.test(source)) return undefined;

      const { outputText } = ts.transpileModule(source, {
        fileName: args.path,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2023,
          experimentalDecorators: true,
          emitDecoratorMetadata: true,
          esModuleInterop: true,
          inlineSourceMap: true,
          inlineSources: true,
        },
      });

      return { contents: outputText, loader: 'js', resolveDir: path.dirname(args.path) };
    });
  },
};

export default () => ({
  plugins: [decoratorMetadataPlugin],
});
