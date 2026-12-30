# Changelog - API (apps/api)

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

### Alterado

- Código movido do repositório `busca-pet-back` para `apps/api` no monorepo, com o histórico preservado.
- Dependências gerenciadas pelo workspace pnpm da raiz (lockfile único).
- Commitizen e Commitlint movidos para a raiz do monorepo

### Segurança

- NestJS atualizado para 11.2.15, que traz o `multer` 2.5.0 (corrige advisories de negação de serviço em uploads).
