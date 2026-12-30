# Changelog - Web (apps/web)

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

- `vercel.json` com install e build pelo workspace pnpm.

### Alterado

- Código movido para `apps/web` no monorepo, com o histórico preservado.
- Gerenciador de pacotes trocado de yarn para pnpm.
- `@eslint/js` declarado como dependência de desenvolvimento (antes era usado sem estar declarado).
- `next-env.d.ts` deixou de ser versionado, por ser gerado pelo Next.
- Commitizen e Commitlint movidos para a raiz do monorepo

### Segurança

- Next.js atualizado de 16.2.6 para 16.5.3 (corrige advisories críticos, entre eles execução remota de código na Image Optimization API).
