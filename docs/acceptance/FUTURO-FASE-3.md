# Critérios de aceite — Programa Futuro FASE 3 (Banco e schema)

Gerado em 2026-11-28.
Fonte: `docs/ROADMAP.md` §3.3 (ADR-179), `docs/adr/ADR-182-futuro-fase-3-banco-schema.md`,
levantamento em `docs/survey/20261128_futuro_fase_3_surveyfacts.md` e plano em
`docs/claude-code/plans/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md`.

## Escopo da fase

- **`ddl-to-migration`**: motor de DDL próprio (sem dependência) para MySQL, PostgreSQL, SQL Server e
  SQLite, com tokenizador por dialeto, separação de comandos (`;` e `GO`) e um subconjunto
  documentado de `CREATE TABLE`, `CREATE [UNIQUE] INDEX` e `ALTER TABLE … ADD [CONSTRAINT]`. Uma aba
  por tabela com `Schema::create`, colunas na ordem do DDL, `id()`/`increments()`,
  `timestamps()`/`timestampsTz()`, `foreignId()->constrained()`, enum/json/uuid/decimal/binary/ip
  nativos, PK/unique/index compostos e `onDelete`/`onUpdate`; tipo desconhecido vira `// TODO` com
  aviso e o que o parser não cobre aparece no banner; as migrations recebem timestamp na ordem
  topológica de FK (pai primeiro).
- **`schema-mock-data`**: `Factory` por tabela e `DemoSeeder` determinísticos por semente
  (0–999999999, inicial 42) e linhas por tabela (1–200, inicial 10); PRNG `mulberry32` semeado por
  FNV-1a de `semente:tabela`; valores por tipo e por nome de coluna; unicidade em `unique`/`email`;
  FKs na ordem topológica sem desligar constraints; auto-relacionamento para a linha anterior; aviso
  de ciclo e de singular incerto.
- **`sql-explain`**: formato detectado pelo conteúdo (JSON, XML ou texto) dentro do dialeto
  escolhido, com parsers para MySQL (texto e JSON), PostgreSQL (texto e JSON), SQLite (texto) e SQL
  Server (ShowPlanXML); árvore com tabela, índice, linhas e custo como vieram; achados estruturais
  sem limiar inventado — varredura completa (com o índice que existia e não foi usado), ordenação,
  tabela temporária, materialização e avisos do próprio plano — e relatório de texto para copiar.
- **Registro, i18n e SEO**: três manifestos (`sql`, ordens 180/190/200, ícones `table-properties`,
  `flask-conical` e `gauge`), blocos completos nos cinco idiomas, pins do registro e as três imagens
  OG 1200×1200 (mais o `og-default.png` regenerado).
- **Testes**: motores e telas das três tools (18 arquivos, 156 testes), mais os pins de registro.
- **Documentação**: ADR-182, este aceite, ROADMAP (status e revisão 1.3), SPEC §5/§9, CHANGELOG,
  glossário, levantamento, plano e relatório.
- **Gates reais** e verificação no navegador; **nenhum** commit, push ou deploy.

Fora da fase (decisões já registradas na ADR-182): DDL fora do subconjunto (views, triggers,
procedures, grants, sequences, `CREATE TYPE`, colunas geradas, `CHECK`, partição); detecção
automática de dialeto; `node-sql-parser` ou extensão de parser; edição de nomes na tela; caminho
inverso (migration → DDL); geração de modelos de ORM; conexão com banco ou coleta de plano em tempo
real; otimização automática da consulta; limiar de linhas/custo como achado; desligar constraints no
seeder; download em massa (ZIP); worker no `sql-explain`; dependência nova; migration, rota, config ou
deploy.

## Matriz requisito → implementação → teste → situação

| # | Requisito | Implementação | Teste | Tipo | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Motor de DDL próprio, sem dependência: tokenizador por dialeto, string/`$tag$`, comentários e separação por `;`/`GO` | `lib/ddl/{tokenize,split,parse}.ts` | `ddl-tokenize.test.ts`, `ddl-parse.test.ts` | auto | OK |
| 2 | Quatro dialetos e `Select` explícito governando parser, mapa de tipos e nomes dos arquivos | `lib/ddl/parse.ts`, `Tool.vue` das três | `ddl-parse.test.ts`, `ddl-to-migration-tool.test.ts` | auto | OK |
| 3 | `CREATE TABLE`, `CREATE [UNIQUE] INDEX`, `ALTER TABLE … ADD [CONSTRAINT]` e `REFERENCES` inline; não suportado vira aviso; `CREATE TABLE` ilegível é erro com posição | `lib/ddl/parse.ts`, `lib/ddl/types.ts` | `ddl-parse.test.ts`, `ddl-to-migration-tool.test.ts` | auto | OK |
| 4 | Prefixo de schema removido com aviso, tabela repetida ignorada, FK/índice para tabela ausente avisado | `lib/ddl/parse.ts` | `ddl-parse.test.ts` | auto | OK |
| 5 | Tipo desconhecido → `// TODO` + aviso; `DEFAULT` de expressão omitido com aviso | `lib/ddl/typemap.ts`, `lib/ddl/emit/migration.ts` | `ddl-typemap.test.ts`, `ddl-migration.test.ts` | auto | OK |
| 6 | Idiomas do Laravel: `id()`/`increments()`, `timestamps()`/`timestampsTz()`, `foreignId()->constrained()`, nativos, compostos e `onDelete`/`onUpdate` | `lib/ddl/emit/migration.ts` | `ddl-migration.test.ts` | auto | OK |
| 7 | Nome do arquivo com data/hora e timestamps na ordem topológica de FK; abas na ordem do DDL | `lib/ddl/emit/migration.ts`, `tools/ddl-to-migration/lib/generate.ts` | `ddl-migration.test.ts`, `ddl-to-migration-tool.test.ts` | auto | OK |
| 8 | Factory e seeder: `$model`, `definition()`, `Parent::factory()`, id omitido, `DemoSeeder` com ids explícitos e escaping PHP | `lib/ddl/emit/{factory,seeder}.ts` | `ddl-factory.test.ts`, `ddl-seeder.test.ts` | auto | OK |
| 9 | Mock determinístico (semente + DDL + linhas), pools por tipo/nome, unicidade com fallback sufixado | `tools/schema-mock-data/lib/mock.ts`, `lib/ddl/fake.ts` | `mock-generate.test.ts` | auto | OK |
| 10 | Ordem topológica por FK, auto-relacionamento, ciclo avisado e tabelas do ciclo no fim | `lib/ddl/order.ts` | `ddl-order.test.ts`, `ddl-seeder.test.ts` | auto | OK |
| 11 | Singular por regras com aviso quando incerto; Studly do modelo | `lib/ddl/naming.ts` | `mock-naming.test.ts` | auto | OK |
| 12 | Controles de semente e linhas validados com mensagem traduzida | `tools/schema-mock-data/Tool.vue` | `schema-mock-data-tool.test.ts` | auto | OK |
| 13 | Formato do plano pelo conteúdo e lista fechada por dialeto; plano não reconhecido é erro traduzido | `tools/sql-explain/lib/detect.ts` | `explain-detect.test.ts`, `sql-explain-tool.test.ts` | auto | OK |
| 14 | MySQL texto (colunas por nome) e JSON (`nested_loop`, `ordering_operation`, `grouping_operation`, subquery materializada, union) | `lib/parse/{mysqlText,mysqlJson}.ts` | `explain-mysql.test.ts` | auto | OK |
| 15 | PostgreSQL texto (`->`, `cost=… rows=…`) e JSON (`Plan` recursivo) | `lib/parse/{pgText,pgJson}.ts` | `explain-pg.test.ts` | auto | OK |
| 16 | SQLite `QUERY PLAN` (`SCAN`, `SEARCH … USING`, `USE TEMP B-TREE`, co-rotina) | `lib/parse/sqliteQep.ts` | `explain-sqlite.test.ts` | auto | OK |
| 17 | SQL Server ShowPlanXML (`RelOp` por `localName`, `Object`, `Warnings`, namespace) | `lib/parse/sqlserverXml.ts` | `explain-sqlserver.test.ts` | auto | OK |
| 18 | Achados estruturais sem limiar, com tabela e índice disponível na varredura; ids em DFS | `lib/findings.ts`, `lib/parse/util.ts` | `explain-*.test.ts` | auto | OK |
| 19 | Relatório de texto com rótulos traduzidos e números crus; copiar pela tela | `lib/report.ts`, `Tool.vue` | `explain-report.test.ts`, `sql-explain-tool.test.ts` | auto | OK |
| 20 | Telas: dialeto, abas por tabela, avisos, erro com posição, saída defasada, copiar/baixar e arquivo solto | `Tool.vue` das três | `ddl-to-migration-tool.test.ts`, `schema-mock-data-tool.test.ts`, `sql-explain-tool.test.ts` | auto | OK |
| 21 | Worker acima de 128 KiB nas duas de schema, com a mesma função pura; `sql-explain` síncrono | `tools/*/lib/generate.ts`, `*.worker.ts`, `*.workerHost.ts` | testes de tela (FakeWorker); navegador | auto + manual | OK |
| 22 | Registro: manifestos, ícones, categoria e ordem, pins de slug (23 manifestos) | `manifest.json` das três, `icons.ts`, `tools-registry.test.ts`, `ToolsRegistryTest.php` | Pest `ToolsRegistryTest`; `tools-registry.test.ts` | auto | OK |
| 23 | i18n nos cinco idiomas, sem texto fixo | `lang/{en,pt_BR,pt_PT,fr,es}/tools.php` | `*-tool.test.ts`; Pest `TranslationsParityTest` | auto | OK |
| 24 | SEO: OG 1200×1200 das três tools, sitemap e cards | `public/og/{ddl-to-migration,schema-mock-data,sql-explain}.png` | Pest `SeoMetaTest`, `ToolsRegistryTest`; navegador | auto + manual | OK |
| 25 | Privacidade: nada do conteúdo sai do navegador | `Tool.vue` das três (nenhum `fetch`/`axios`) | navegador (performance entries); grep | auto + manual | OK |
| 26 | Sem migration, rota, config, `.env` ou dependência nova | nenhum desses arquivos mudou; `package.json` intacto | `git status`; gates | manual | OK |
| 27 | Nenhuma regressão nas 20 tools anteriores e no resto do site | suíte inteira, `types:check`, `build` | gates abaixo | auto | OK |

## Resultados reais dos gates (2026-11-28)

<!-- Preenchido na etapa 8 com a saída real dos comandos; nenhum número é estimado. -->

| Gate | Comando | Resultado |
| --- | --- | --- |
| Testes da fase | `npx vitest run ddl- mock- explain- sql-explain schema-mock-data --maxWorkers=2` | **18 arquivos, 156 testes passaram**, exit 0, 44,3 s |
| Formatação PHP | `vendor/bin/pint --parallel --test` | passou, exit 0 |
| Análise estática PHP | `vendor/bin/phpstan analyse` | **0 erros** |
| Suíte PHP | `php artisan test` | **1.857 testes, 1.855 passaram, 2 pulados, 35.443 asserções, 204 s**, 1 deprecação pré-existente |
| Suíte JS | `npx vitest run`, em shards com `--maxWorkers=2` | **202 arquivos, 2.374 testes, 0 falhas** — shards: 68/803, 67/802, 67/769 |
| Tipos | `npm run types:check` | exit 0 |
| Formatação | `npm run format:check` | falha do baseline pré-existente (**258 arquivos**, nenhum da F3); cada arquivo da F3 passa no `prettier --check` |
| Lint | `npm run lint:check` | **0 erros**, 1.774 avisos (classe pré-existente) |
| Build | `npm run build` | exit 0 em 23,18 s; chunks de worker `27,38 kB` e `31,74 kB`; manifesto com as três `Tool.vue` |

## Verificação no navegador (Playwright)

<!-- Preenchido na etapa 8 com as observações reais; capturas em evidence/. -->

Verificação a executar com o Chromium do Playwright contra o build servido local, URLs com o slug de
locale (`/pt-br/...`):

| Verificação | Resultado observado |
| --- | --- |
| DDL MySQL de exemplo | Exemplo carrega 3 tabelas; abas `customers`/`orders`/`order_items`; `orders` sai com `$table->id()`, `foreignId('customer_id')->constrained()->cascadeOnDelete()`, `enum(...)->default('pending')`, `decimal(10,2)`, `timestamps()` e `index(...)`; status `Tabelas: 3 · Colunas: 17`. Captura `ddl-mysql-exemplo-orders.png` |
| Avisos (`CREATE VIEW`, `geometry`) | `CREATE VIEW` → «Comando não suportado: view»; `GEOMETRY` → «Tipo "GEOMETRY" de places.area não suportado: a coluna saiu comentada» e `// TODO` no código; status `Avisos: 2`. Captura `ddl-avisos-view-geometry.png` |
| DDL PostgreSQL com `ALTER TABLE … ADD CONSTRAINT` e `CREATE INDEX` | O `ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY` vira `unsignedInteger('user_id')->constrained()->cascadeOnDelete()` e o `CREATE INDEX` vira `$table->index(['user_id'], 'posts_user_idx')`; `serial` → `increments()`, `timestamptz` → `timestampTz()`. Captura `ddl-pgsql-exemplo-posts.png` |
| SQL Server (`[dbo]`, `IDENTITY`) e SQLite (`AUTOINCREMENT`) | `[dbo].[Orders]` → `Schema::create('Orders', …)` com aviso «Prefixo de schema removido de Orders: dbo»; `INT IDENTITY(1,1)` → `increments('Id')`; `DATETIME2` → `dateTime`. SQLite: `INTEGER PRIMARY KEY AUTOINCREMENT` → `increments('id')`. Capturas `ddl-sqlsrv-dbo-identity.png`, `ddl-sqlite-autoincrement.png` |
| DDL inválido | `CREATE TABLE broken (` sem fechar mostra «Linha 1, coluna 1: Não consegui ler o CREATE TABLE de broken.», a saída anterior fica marcada «Saída da última entrada válida» e esmaecida; nenhuma aba nova. Captura `ddl-erro-linha-e-saida-defasada.png` |
| Mock: semente 42/10 repetida, semente alterada, ciclo | Com 42/10 o `DemoSeeder` insere `customers`, `orders` e `order_items` nessa ordem; 42→43 muda os valores e 43→42 devolve byte a byte a mesma saída. Ciclo obrigatório entre `alpha` e `beta` → «Ciclo de chaves estrangeiras: alpha, beta» (e aviso de singular incerto). Capturas `mock-seeder-semente-42.png`, `mock-ciclo-fk.png` |
| `sql-explain` nos quatro dialetos e nos três formatos | MySQL texto (2 nós, varredura + ordenação com índice `PRIMARY` não usado), MySQL JSON (`query_block`, 1 nó, varredura com `PRIMARY`), PostgreSQL texto (Nested Loop/Seq Scan/Index Scan) e JSON (`Plan`), SQLite (SCAN/SEARCH/USE TEMP B-TREE) e SQL Server XML (Nested Loops/Clustered Index Scan/Index Seek). Capturas `explain-mysql-texto.png`, `explain-mysql-json.png`, `explain-sqlsrv-xml.png` |
| Copiar relatório do plano | «Copiar relatório» grava o texto traduzido: título «Plano de execução do MySQL (Texto)», nós com tabela/índice/rows e os dois achados |
| Mobile (390×844) | O `ToolShell` vira abas «Seu DDL»/«Migrations»; a saída aparece na segunda aba. Captura `ddl-mobile-abas.png` |
| Cinco idiomas | Títulos servidos em `en`, `pt-br`, `pt-pt`, `fr` e `es` (ex.: `DDL vers migration`, `DDL a migración`); no `fr`, a tela do mock mostra «Données d'exemple», «Graine», «Ouvrir un fichier». Captura `mock-fr.png` |
| Tema escuro | «Tema → Escuro» põe `class="dark"` no `html` e a tela inteira acompanha. Captura `ddl-tema-escuro.png` |
| Rede: zero requisição depois de digitar | `performance.clearResourceTimings()` antes de digitar; após a geração, **0 entradas de recurso** e nenhuma requisição `fetch`/`xhr`/`beacon` |
| Worker acima de 128 KiB | 168.997 bytes no `ddl-to-migration` → 1 tabela/5.001 colunas, saída de 294.297 bytes; no `schema-mock-data` → `BigFactory.php` + `DemoSeeder.php`, 10 linhas. Capturas `ddl-worker-169kb.png`, `mock-worker-169kb.png` |
| Sitemap e OG | `/sitemap.xml` lista `pt-br/tools/ddl-to-migration`, `pt-br/tools/schema-mock-data` e `pt-br/tools/sql-explain`; as três imagens em `public/og/` são **1200×1200** |

## Checklist manual

Executar depois do deploy candidato (ou build local servido); marcar cada item.

1. Abrir `/{locale}/tools/ddl-to-migration` nos cinco idiomas: nome, descrição, exemplo e rótulos
   traduzidos; o card da home e o sitemap listam a tool.
2. Carregar o exemplo MySQL: uma aba por tabela, `id()`, `timestamps()`, `foreignId()->constrained()`
   e os índices; conferir o nome dos arquivos e o status (tabelas/colunas/avisos).
3. Colar um DDL com `CREATE VIEW` e uma coluna `geometry`: os avisos aparecem e o tipo virou TODO no
   código gerado.
4. Trocar para PostgreSQL, SQL Server e SQLite e conferir `ALTER TABLE … ADD CONSTRAINT`,
   `[dbo]`/`IDENTITY` e `AUTOINCREMENT`.
5. Colar um DDL inválido (aspas sem par): erro com linha e coluna, sem saída.
6. Abrir `/{locale}/tools/schema-mock-data`, gerar com semente 42 e 10 linhas, copiar a Factory de
   uma tabela; repetir e conferir que a saída é idêntica; mudar a semente e conferir que muda.
7. Conferir o `DemoSeeder`: ordem das tabelas (pai antes do filho), ids explícitos e
   `Parent::factory()` nas Factories.
8. Colar um DDL com ciclo obrigatório entre duas tabelas e conferir o aviso e a posição das tabelas.
9. Abrir `/{locale}/tools/sql-explain` e carregar o exemplo de cada dialeto: árvore, resumo,
   achados e status; copiar o relatório e conferir título, nós e achados.
10. Colar um plano MySQL em JSON e um inválido: o JSON é lido e o inválido mostra o erro traduzido
    com a saída anterior marcada como defasada.
11. Mobile nas três telas: abas do `ToolShell` mostram entrada e saída certas.
12. Tema escuro e claro; as 20 tools anteriores sem mudança de comportamento.

## Desvios registrados e correções

| ID | Achado | Correção |
| --- | --- | --- |
| D1 | `home.test.ts` esperava 2 cards na categoria SQL; com as três tools novas o chip passou a 5 | Expectativas atualizadas para os cinco cards, na ordem do registro (F3 fazia parte do escopo) |
| D2 | Helpers de teste devolviam `DOMWrapper<Element>`, mas `wrapper.get()` devolve `Omit<DOMWrapper<Element>, 'exists'>` (TS2740 no `types:check`) | Tipo de retorno dos helpers ajustado; helper sem uso removido |
| D3 | `lint:check` acusou `aba`/`Built` sem uso e `prefer-const` no `typemap` | Símbolos removidos e destructuring reorganizado; 0 erros |
| D4 | Arquivos da F3 não passavam no Prettier (quebras de import e formatação) | `prettier --write` só nos arquivos da F3; o baseline de `format:check` segue igual |
| D5 | A ADR-182 afirmava que o código `fk-external` era produzido; o `grep` mostrou que só existia no tipo e no i18n | ADR corrigida: FK fora do DDL vira aviso de parse (`fk-missing-table`) e coluna que não vira `Parent::factory()` vira `1` com `fk-unmapped` |

## Pendências

| ID | Pendência | Gravidade | Impacto | Evidência | Ação |
| --- | --- | --- | --- | --- | --- |
| P1 | `format:check` falha em 258 arquivos pré-existentes, fora da F3 | baixa | nenhum; gate da fase conferido arquivo a arquivo | saída de `npm run format:check` | limpeza de formatação em task própria |
| P2 | `lint:check` mantém 1.774 avisos da classe pré-existente | baixa | nenhum; 0 erros | saída de `npm run lint:check` | task própria de limpeza |
| P3 | Singularização heurística pode marcar nomes comuns como incertos (`alpha`, `beta`) | baixa | aviso na tela, nunca nome silenciosamente errado | captura `mock-ciclo-fk.png` | ampliar regras se aparecer caso real |

## Deploy e rollback

- **Deploy**: caminho normal do cron (RUNBOOK §2). Não há migration, job, comando nem `.env`: as três
  tools são só código de cliente, i18n, manifestos e imagens OG. O deploy publica os assets novos e o
  sitemap passa a listar as três URLs.
- **Nenhum dado novo**: nada é persistido; desinstalar a superfície não deixa resíduo em banco ou
  storage.
- **Rollback**: voltar a release anterior; as tools somem do catálogo e do sitemap junto com o código.
  Não há estado a migrar de volta.
- **Desligar sem rollback**: não há flag; como não há dependência de servidor, o caminho é a release.

## Decisões não aprovadas (para o pedido)

Nenhuma decisão de produto precisou ser reaberta. As escolhas que o roadmap deixou em aberto (parser e
subconjunto por dialeto, mapa de tipos, idiomas do Laravel, determinismo e ordem de FK do mock,
formatos de plano e definição de achado, worker) foram fechadas no grill de 2026-11-28 e estão na
ADR-182; o aceite não acrescentou decisão nova.
