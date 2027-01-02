# Performance: melhorias futuras de cold start

Hoje o cold start da Lambda fica entre 3 e 5 s: Node 24 + NestJS + Prisma 5 em 512 MB, mais a leitura do SSM. Quando a instância está quente, as requisições não pagam esse custo. As opções abaixo estão em ordem aproximada de custo-benefício. Nenhuma foi aplicada ainda.

| Opção                                                                           | Ganho esperado                                     | Custo / esforço                                       | Observações                                                                   |
| ------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| Aumentar `memorySize` (ex.: 1024 MB)                                            | grande: a CPU da Lambda cresce junto com a memória | preço por ms dobra, mas cada execução fica mais curta | o mais simples; medir antes e depois no CloudWatch (`Init Duration`)          |
| Prisma ≥ 6.16 sem a engine Rust (`engineType = "client"` + driver adapter `pg`) | médio: sem carregar a engine nativa (~15 MB)       | migração de versão do Prisma                          | elimina os `binaryTargets` e a parte do Prisma no `prepare-arm64-bindings.js` |
| Bundle menor (`minify: true`, revisar `external`, `sourcemap` só em `dev`)      | pequeno a médio                                    | baixo                                                 | menos código para o Node carregar e compilar                                  |
| Lazy loading de módulos do Nest (`LazyModuleLoader`)                            | pequeno a médio                                    | médio: muda a estrutura dos módulos                   | só compensa quando houver muitos módulos pesados                              |
| Provisioned concurrency em `prd`                                                | elimina o cold start das instâncias provisionadas  | cobrado por hora, mesmo sem tráfego                   | só faz sentido com tráfego constante; pode ser agendada para horários de pico |

## Como medir

- No CloudWatch Logs, a linha `REPORT` do cold start traz o `Init Duration`.
- Para forçar um cold start, altere a configuração da função (ex.: a descrição), como em [variáveis de ambiente](environment_vars.md#aplicar-um-parâmetro-alterado). Um deploy sem mudanças é pulado pelo Serverless.
- Compare sempre na mesma região e com o mesmo `memorySize`.
