# @buscapet/shared

Pacote interno com schemas ([Zod](https://zod.dev/)), DTOs e tipos compartilhados entre a web e a api, para que as duas pontas usem as mesmas regras de validação.

## Build

Os apps importam o código compilado em `dist/`, então o pacote precisa ser gerado antes de rodar ou testar qualquer app:

```bash
# a partir da raiz
pnpm build:shared

# ou, de dentro desta pasta, recompilando a cada alteração
pnpm dev
```

## Como adicionar um schema

1. Crie o arquivo do schema, agrupado por domínio:

   ```ts
   // src/users/register-user.schema.ts
   import { z } from 'zod';

   export const registerUserSchema = z.object({
     email: z.email(),
     password: z.string().min(8),
   });

   export type RegisterUserDto = z.infer<typeof registerUserSchema>;
   ```

2. Exporte-o no ponto de entrada `src/index.ts`:

   ```ts
   export * from './users/register-user.schema';
   ```

3. Gere o build novamente (`pnpm build:shared`).

## Como usar nos apps

O pacote já está declarado como dependência (`"@buscapet/shared": "workspace:*"`) na web e na api:

```ts
import { registerUserSchema, type RegisterUserDto } from '@buscapet/shared';
```
