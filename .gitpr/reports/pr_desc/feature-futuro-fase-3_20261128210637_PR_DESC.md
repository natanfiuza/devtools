# 🚀 Sugestão de Pull Request

**Mensagem de Commit Recomendada:**
```text
feat: adiciona ferramentas de DDL, mock data e leitor de planos
```

---

## 🎯 Resumo

Amplia a categoria SQL do devtools de duas para cinco ferramentas, entregando `ddl-to-migration`, `schema-mock-data` e `sql-explain`. A mudança nasce da necessidade de reaproveitar o mesmo conhecimento de DDL em vários produtos: em vez de duplicar parsers por ferramenta, foi criado um motor compartilhado (`resources/js/lib/ddl/`) que normaliza DDL de MySQL, PostgreSQL, SQL Server e SQLite em um vocabulário neutro e, a partir dele, emite migrations, factories/seeders e diagnósticos de planos de execução. O resultado é determinístico (PRNG semeado, timestamps derivados de `nowMs` enviado pelo cliente), traduzido nos 5 locales suportados e coberto por testes unitários e de integração, reduzindo o risco de regressão no núcleo de parsing/emissão.

## 🛠️ Mudanças Técnicas

- Cria a biblioteca compartilhada `resources/js/lib/ddl/`: `types.ts` (vocabulário neutro, códigos de aviso/erro e dialetos) e `typemap.ts` (tradução de tipos crus para tipo neutro, com precisão/escala, `ENUM`, `UNSIGNED`, `WITH TIME ZONE`, `AUTO_INCREMENT`/`SERIAL`/`IDENTITY` e fallback por afinidade restrito ao SQLite).
- Implementa tokenizador e parser multi-dialeto com aspas (backtick, aspas duplas, colchetes), comentários, `$tag$` do Postgres, E-strings/N-strings, separador `GO` do SQL Server, `CREATE TABLE`/`CREATE INDEX`/`ALTER TABLE`, constraints PK/unique/FK, defaults e colunas geradas, emitindo avisos para construções não suportadas.
- Adiciona ordenação topológica por FK com detecção de ciclos (auto-relacionamento não é ciclo; FK externa ignorada) e heurísticas de nomes (singular/plural, StudlyCase, `tableForColumn`).
- Entrega a tool `ddl-to-migration`: migration Laravel por tabela, timestamps sequenciais a partir de `nowMs`, `foreignId()->constrained()`, ações referenciais, PK composta, enum, índices nomeados e substituição de tipos sem mapeamento por `TODO` + aviso.
- Entrega a tool `schema-mock-data`: Factory por tabela e `DemoSeeder`, com PRNG `mulberry32` semeado por FNV-1a de `semente:tabela`, pools por categoria de coluna, respeito a `UNIQUE`, FKs apontando para ids já gerados e deduplicação de avisos.
- Entrega a tool `sql-explain`: detecção de formato por conteúdo combinada ao dialeto, parsers para EXPLAIN texto/JSON de MySQL e PostgreSQL, `EXPLAIN QUERY PLAN` do SQLite e ShowPlan XML do SQL Server, normalização em `PlanNode` e achados estruturais (full scan com índice disponível, sort, temporário, materialização), além de relatório copiável.
- Padroniza as três telas com worker dedicado via `createWorkerClient`, limiar de 128 KiB, debounce de 200 ms, estado de saída defasada (`stale`) e mensagens derivadas de códigos traduzidos.
- Adiciona i18n completo e paralelo em `lang/{en,es,fr,pt_BR,pt_PT}/tools.php` para os blocos `ddl-to-migration`, `schema-mock-data` e `sql-explain`.
- Registra as ferramentas em `manifest.json` (ordens 180/190/200, ícones `table-properties`, `flask-conical`, `gauge`), atualiza `tools/icons.ts` e ajusta `ToolsRegistryTest` e os testes da home.
- Inclui suíte de testes: unitários de tokenização, parse, ordenação, migration, factory, seeder e typemap; integração do componente DDL (~682 linhas) cobrindo estado inicial, dialetos, avisos, erros com posição, saída defasada, limite de bytes, abas, copiar/baixar e dropzone; testes de detecção/parsing dos planos e de geração determinística de mock.
- Atualiza documentação: `CHANGELOG.md`, `docs/SPEC.md`, `docs/ROADMAP.md`, `docs/glossario.md`, `docs/acceptance/FUTURO-FASE-3.md`, ADR-182, planos e relatórios da fase, além de `sample.txt` das tools.

## ⚠️ Impacto/Avisos

- **Sem migrações de banco de dados, sem novas variáveis de ambiente e sem novas dependências de runtime.**
- **Artefatos indevidos versionados:** 22 snapshots `.playwright-mcp/page-2026-11-28T*.yml` foram commitados por engano (árvores de acessibilidade geradas em sessões E2E). Não têm impacto em runtime, mas poluem o repositório — recomenda-se removê-los e adicionar `.playwright-mcp/` ao `.gitignore` antes do merge.
- **Processamento assíncrono em worker:** as três ferramentas executam em worker dedicado com debounce de 200 ms; entradas acima de 128 KiB são rejeitadas, comportamento que deve ser comunicado aos usuários.
- **DDL não mapeado gera código incompleto por design:** tipos sem emissor produzem `TODO` + aviso na migration, exigindo revisão manual em dialetos exóticos.
- **Risco de negócio baixo:** a entrega é aditiva (novas rotas/componentes, strings i18n e testes), sem alteração de contratos existentes.

close #181

---

[![GitPR](https://devtools.natanfiuza.dev.br/api/badges/static/GitPR/0_errors_%C2%B7_20_warnings.svg?color=yellow&logo=gitpr)](https://gitpr.natanfiuza.dev.br/)