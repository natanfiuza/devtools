# Programa Futuro — F3: Banco e schema (`ddl-to-migration`, `schema-mock-data`, `sql-explain`)

## Context

A F3 do Programa Futuro (ADR-179) é a Onda 3 — "Banco e schema", porte L: três tools de schema,
100% no navegador, na categoria `sql`, com um parser de DDL próprio compartilhado por duas delas.
Hoje não existe parser de DDL no cliente nem no servidor: o `sql-formatter@15` só formata e o
`@codemirror/lang-sql` só realça; `node-sql-parser` não está instalado e não é dependência aprovada.
A branch `feature/futuro-fase-3` está criada e a árvore limpa (fora o relatório `.gitpr` da F2,
pré-existente). Esta sessão entrega a fase inteira — parser, type maps, emissores, as três tools,
registro, i18n nos cinco idiomas, SEO, testes, ADR-182, aceite, ROADMAP/SPEC/CHANGELOG/glossário,
evidência no navegador e relatório — **sem commit, push ou deploy**. Data: 2026-11-28.

## Decisões fechadas no grill (2026-11-28, quatro rodadas)

| Tema | Decisão |
| --- | --- |
| Parser DDL | Próprio, sem dependência; subconjunto documentado por dialeto |
| Dialetos | Os quatro da SPEC: `mysql`, `pgsql`, `sqlsrv`, `sqlite` |
| Escolha do dialeto | `Select` explícito no cabeçalho de entrada, com MySQL inicial visível; o mesmo Select governa parser, mapa de tipos e nome dos arquivos; no `sql-explain` define o plano esperado |
| Construção não suportada | Gera o que entendeu e lista avisos (tabela + trecho); `CREATE TABLE` ilegível é erro com linha e não gera saída |
| Tipo desconhecido | Linha comentada `// TODO: tipo "<x>" nao suportado` + aviso; o resto da tabela é gerado |
| Convenções do Blueprint | Idiomas Laravel: `id()`/`increments()`, `timestamps()`, `foreign()->references()->on()` ou `constrained()`, enum/json/uuid/decimal nativos, PK/unique/index compostos explícitos |
| Worker | `ddl-to-migration` e `schema-mock-data` acima de 128 KiB (mesmo limite e padrão das tools existentes); `sql-explain` síncrono |
| Saída do `ddl-to-migration` | Uma aba por tabela |
| Geração do mock | Semente editável (42 inicial) e linhas por tabela editáveis (10 inicial), ambas visíveis; determinística (DDL + semente + linhas = mesma saída); pools neutros por tipo e nome de coluna; valor único em `unique`/`email` |
| FKs do mock | Ordem topológica, constraints **não** desligadas; auto-relacionamento aponta para linha anterior (ou a própria, se obrigatória e primeira); ciclo obrigatório entre tabelas distintas gera aviso e as tabelas do ciclo vão para o fim |
| Saída do `schema-mock-data` | Uma aba por tabela com a Factory + última aba `DemoSeeder` |
| Formato do plano | Detectado pelo conteúdo (`{` → JSON, `<` → XML, resto → texto), depois do dialeto escolhido; plano não reconhecido é erro com chave traduzida |
| Achados do `sql-explain` | Só estruturais, sem limiar inventado: varredura completa (apontando quando um índice existia e não foi usado), sort/filesort, temporária/materialização e avisos do próprio plano; `rows`/`cost`/`filtered` como vieram |
| Ações | Exemplo e Copiar nas três; Copiar e Baixar a aba ativa nas duas de schema; no `sql-explain`, Copiar relatório; sem download em massa |
| Nomes e datas | Migration com data/hora do navegador e segundos incrementados por tabela; `<Modelo>Factory.php` e `DemoSeeder.php`; singular por regras simples com aviso quando incerto (`status`, `people`) |
| Ordem dos arquivos | Timestamps das migrations na ordem topológica de FK (pai antes do filho, o que também deixa o rollback correto); as abas seguem a ordem do DDL; ciclo entre tabelas distintas gera aviso e mantém a ordem do documento |
| Nomes revisáveis | Sem edição na tela: os nomes vêm do DDL e o código gerado é a superfície de revisão (interpretação registrada na ADR-182 para a linha do ROADMAP) |

## Fatos do levantamento

- **Infra reusada sem mudança**: `ToolShell` (`splitKey`, `paneLabels`, slots, abas mobile),
  `CodeEditor` (`extensions`, `error`, `testid`), `FileDropzone`, `ToolActionBar`/`ToolButton`,
  `components/ui/{select,tabs,input}`, `lib/file` (`acceptsFile`, `acceptAttribute`, `readTextFile`),
  `lib/download` (`downloadText`), `lib/clipboard`, `useCopyFeedback`, `useFileError`, `lib/bytes`.
- **Worker**: `lib/worker/client.ts` (`createWorkerClient(spawn, run)` → `{ run, thread, dispose }`) e
  `lib/worker/serve.ts`; cada tool tem `<nome>.worker.ts` + `<nome>.workerHost.ts` com guarda
  `typeof Worker === 'undefined'`; testes injetam `FakeWorker`; limite `128 * 1024` no `Tool.vue`.
- **Sem import entre tools**: código compartilhado vive em `@/lib` (precedente `@/lib/json/parse`).
  O parser DDL dos dois tools vai para `resources/js/lib/ddl/`.
- **SQL**: `@codemirror/lang-sql` 6.10 e `sql-formatter@15.9` instalados; nenhum AST/parser. O mapa
  de highlighters de `tools/sql-formatter/lib/dialects.ts` é local daquela tool e **não** será
  importado; os novos tools têm o próprio mapa em `lib/ddl/highlight.ts`.
- **Registro**: 20 slugs hoje, maior `order` = 170; as três entram em `sql` com 180/190/200;
  ícones disponíveis no lucide instalado (`TableProperties`, `FlaskConical`, `Gauge`).
- **Pins**: `tests/Feature/Tools/ToolsRegistryTest.php` (`mvpToolSlugs()` + sitemap) e
  `resources/js/__tests__/tools-registry.test.ts` (`MVP`) mudam juntos.
- **i18n/SEO**: blocos em `lang/{en,pt_BR,pt_PT,fr,es}/tools.php`; paridade por
  `TranslationsParityTest`; `php artisan seo:og-image` gera `public/og/<slug>.png` 1200×1200 exigido
  por `SeoMetaTest`.
- **Convenções de código gerado** (migrations/factories do repo): 4 espaços, sem
  `declare(strict_types=1)`, classe anônima, `up(): void`/`down(): void`, `Schema::create` com closure
  tipada, `Schema::dropIfExists`; factory em `Database\Factories` com `@extends Factory<Modelo>`,
  `protected $model` e `definition(): array`.
- **Testes**: motores puros com texto gerado fixado por `toBe`/`String.raw`; telas com `EditorStub`
  local, `createI18nInstance()` + `applyTranslations`, debounce ~260 ms, botões por rótulo, clipboard
  redefinido e download por âncora; jsdom não tem `Worker` (fallback na thread principal).
- **Docs**: ADR livre = **182**; templates `ADR-180/181` e `docs/acceptance/FUTURO-FASE-2.md`;
  ROADMAP §3.2/§7 (revisão 1.3), SPEC §5/§9, CHANGELOG no topo, glossário no fim.

## Entregáveis e arquivos

### 1. Motor DDL compartilhado — `resources/js/lib/ddl/`

- `types.ts` — `DdlDialect = 'mysql'|'pgsql'|'sqlsrv'|'sqlite'`; AST (`DdlDocument`, `DdlTable`,
  `DdlColumn`, `DdlIndex`, `DdlForeignKey`); `DdlIssue { code; line; column?; table? }`;
  `DdlWarning { code; table?; column?; detail? }` (motores devolvem códigos e dados crus; a tela
  traduz); tipos neutros (`NeutralType`) com parâmetros.
- `tokenize.ts` — `tokenize(source, dialect)`; identificador por dialeto (`` ` `` no MySQL, `"` em
  pgsql/sqlite, `[ ]` no SQL Server), strings com `''` escapado, `--`/`/* */` em todos e `#` no
  MySQL, strings `$tag$…$tag$` no pgsql; tokens com linha/coluna.
- `split.ts` — `splitStatements(tokens, dialect)`: `;` fora de string/comentário/`$…$`, e linha
  `GO` como separador no SQL Server.
- `parse.ts` — `parseDdl(source, dialect): DdlDocument`; aceita `CREATE TABLE [IF NOT EXISTS]`,
  `CREATE [UNIQUE] INDEX`, `ALTER TABLE … ADD [CONSTRAINT]` (PK/UNIQUE/FK — formato comum de dumps
  pg/sqlsrv) e REFERENCES inline (pg/sqlite); qualquer outro statement (view, trigger, procedure,
  grant, sequence, `CREATE TYPE`) vira aviso `unsupported-statement`. Coluna gerada, `CHECK`,
  partição e opções não cobertas viram `unsupported-construct`. Prefixo de schema (`dbo.`,
  `public.`) é removido com aviso `schema-prefix-stripped`. Subconjunto por dialeto documentado na
  ADR-182 (MySQL: backtick/`ENGINE`/`AUTO_INCREMENT`/`UNSIGNED`/`ENUM`/`KEY` inline; pg: `SERIAL`,
  `GENERATED … AS IDENTITY`, casts triviais em DEFAULT; SQL Server: `IDENTITY(1,1)`, `NVARCHAR`,
  `GO`, constraints nomeadas; SQLite: `INTEGER PRIMARY KEY AUTOINCREMENT`, afinidade).
- `typemap.ts` — `mapType(dialect, raw)`: tipo neutro ou `null` (desconhecido → TODO + aviso).
  Cobre números (com unsigned/identity), `boolean/bit`, `char/varchar/nchar/nvarchar` →
  string(n)/text, `text/clob/ntext`, `decimal/numeric/money`, `float/double/real`, `date`,
  `time`, `datetime/datetime2`, `timestamp`, `timestamptz/datetimeoffset`, `enum`, `json/jsonb`,
  `uuid/uniqueidentifier`, `binary/blob/varbinary/bytea`, `inet/ip`. Casos ambíguos (bare
  `NUMERIC`, `SQLITE` sem tamanho) ficam no mapa padrão do Laravel e registrados na ADR.
- `highlight.ts` — mapa dialeto → `sql({ dialect })` do CodeMirror (cópia mínima do mapa da
  `sql-formatter`, sem import cruzado).
- `php.ts` — `phpString(value)` para aspas simples e `phpValue`/`indent` compartilhados pelos
  emissores.

### 2. Emissores — `resources/js/lib/ddl/emit/`

- `migration.ts` — `emitMigration(table, { timestamp, doc })` → `{ filename, code }`. Classe
  anônima; `up()` com `Schema::create('tabela', function (Blueprint $table): void { … })`; colunas
  na ordem do DDL com os idiomas aprovados (`id()`/`increments()`/`bigIncrements()` conforme PK e
  tamanho; `timestamps()`/`timestampsTz()` quando `created_at`+`updated_at` casam;
  `foreignId(...)->constrained()` quando a convenção `<singular>_id → id` casa, senão
  `unsignedBigInteger` + `foreign()->references()->on()`; `nullable`, `default` literal,
  enum/json/uuid/decimal/ip nativos; onDelete/onUpdate → `cascadeOnDelete`/`nullOnDelete`/
  `restrictOnDelete` e equivalentes de update; PK/unique/index compostos após as colunas; default
  de expressão não prevista vira `default-expression-skipped`). `down()` com
  `Schema::dropIfExists('tabela')`. Nome `YYYY_MM_DD_HHMMSS_create_<tabela>_table.php`; quem
  monta o lote (`generate.ts`) passa o timestamp de cada tabela a partir de `new Date()` na tela e
  da ordem topológica de FK (pai primeiro, ciclo no fim), enquanto as abas preservam a ordem do
  DDL; os testes passam timestamps fixos e não dependem do dia.
- `factory.ts` — `emitFactory(table)`: `<Modelo>Factory` em `Database\Factories`, `$model`,
  `definition()` com `fake()` por tipo/nome (email, name, city, phone, url, uuid, boolean,
  números, datas), `unique()` em colunas `unique`, `Parent::factory()` em FK cuja tabela está no
  DDL (senão valor `1` + aviso `fk-external`), `id` auto-incremento omitido, `created_at`/
  `updated_at` com `now()`.
- `seeder.ts` — `emitSeeder(doc, mockData)`: `DemoSeeder` em `Database\Seeders`; um
  `DB::table('<tabela>')->insert([...])` por tabela na ordem topológica; ids explícitos; valores
  com `phpValue`; aviso de ciclo no cabeçalho em comentário **e** na tela.

### 3. `schema-mock-data` — geração de dados

- `resources/js/tools/schema-mock-data/lib/mock.ts` — PRNG determinístico (mulberry32 + hash
  FNV-1a de `semente + tabela`), pools neutros por tipo e heurística de nome de coluna
  (`email`, `name`, `city`, `country`, `phone`, `url`, `slug`, `title`, `status`), unicidade com
  retry e fallback sufixado, datas fixas a partir de uma base determinística, valores de enum.
- `lib/order.ts` — `sortByForeignKeys(tables)`: ordem topológica por DFS; auto-relacionamento
  (linha *i* aponta para linha anterior; se obrigatória na primeira, para a própria); ciclo entre
  tabelas distintas → `fk-cycle` e tabelas do ciclo no fim, na ordem de descoberta.
- `lib/naming.ts` — singular/studly com regras (`ies→y`, `ses/xes/zes/ches/shes→es`, `people→
  person`, `children→child`, senão tirar `s`) e `singular-uncertain` para nomes que não seguem as
  regras (`status`, `data`, `media`); tabela sem nome singular confiável mantém o nome e avisa.
- Validação dos controles: semente 0–999999999 e linhas 1–200, com mensagem traduzida.

### 4. `sql-explain` — `resources/js/tools/sql-explain/lib/`

- `types.ts` — `PlanNode { id; operation; target?; access?; index?; rows?; cost?; extra: string[];
  warnings: string[]; children: PlanNode[] }`, `PlanFinding { code; nodeId; detail? }`,
  `PlanDocument { dialect; format; nodes; findings; warnings }`.
- `detect.ts` — `detectPlanFormat(text)` (`json`/`xml`/`text` com trim) e
  `parsePlan(text, dialect): PlanDocument`; plano não reconhecido → `DdlIssue`-like
  `{ code: 'unrecognized-plan' }`.
- `parse/mysqlText.ts` — tabela `+----+`/`|` com colunas `id/select_type/table/type/possible_keys/
  key/rows/filtered/Extra`; `NULL` preservado.
- `parse/mysqlJson.ts` — `query_block` e descendentes (`nested_loop`, `ordering_operation`,
  `grouping_operation`, `materialized_from_subquery`, `union_result`), campos `access_type`,
  `key`, `rows_examined_per_scan`, `filtered`, `using_filesort`, `using_temporary_table`.
- `parse/pgText.ts` — linhas com `->`, nó raiz sem seta, `(cost=… rows=… width=…)`, `on <tabela>`,
  `using <índice>`, `Filter:`/`Sort Key:` em `extra`.
- `parse/pgJson.ts` — objeto `Plan` recursivo (`Node Type`, `Relation Name`, `Index Name`,
  `Total Cost`, `Plan Rows`, `Filter`, `Sort Key`, filhos).
- `parse/sqliteQep.ts` — árvore `|--SCAN TABLE`/`|--SEARCH TABLE … USING INDEX`/`USE TEMP B-TREE`.
- `parse/sqlserverXml.ts` — `DOMParser` com `text/xml`; `RelOp` por `localName`
  (namespace do ShowPlan), `PhysicalOp/LogicalOp/EstimateRows/EstimateIO/EstimateCPU`, nomes de
  objeto em `IndexScan`/`TableScan`/`IndexSeek`, `<Warnings>`.
- `findings.ts` — `full-scan` (MySQL `type=ALL`, pg `Seq Scan`, SQLite `SCAN TABLE`, SQL Server
  `Table Scan`/`Clustered Index Scan` sem seek; o achado carrega se havia índice disponível e não
  foi usado, em vez de duplicar com um segundo achado), `sort` (`Using filesort`, `Sort`),
  `temporary` (`Using temporary`, `USE TEMP B-TREE`, `Spool`), `materialization` (`Materialize`,
  subquery materializada), `plan-warning` (avisos do próprio plano); sem limiar de linhas.
- `report.ts` — relatório de texto para copiar: dialeto/formato, resumo, nós e achados com
  tabela/índice/rows/cost crus.

### 5. Telas

- `resources/js/tools/ddl-to-migration/Tool.vue` — prop `maxInputBytes` (a página `tools/Show.vue`
  já entrega a todas as tools); `ToolShell splitKey="ddl-to-migration"`; cabeçalho da entrada com
  `Select` de dialeto, `FileDropzone` (`.sql`, `text/plain`) e Exemplo; `CodeEditor` com highlight
  SQL do dialeto **na montagem**, sem reconstruir a linguagem ao trocar o Select (mesma decisão e
  mesmo motivo do `sql-formatter`: preservar cursor e histórico de desfazer; a troca vale para o
  parser na hora); saída com `Tabs` (uma por tabela) sobre `<pre>` + nome
  do arquivo, com a aba ativa recuada para a primeira quando o conjunto de tabelas muda; banner
  destrutivo de avisos e erro com linha; Exemplo/Copiar/Baixar aba ativa (desabilitados sem aba);
  status com tabelas/colunas/avisos. Acima de 128 KiB a geração vai para o worker; abaixo, a mesma
  função pura roda na thread (padrão de `data-format-converter`, `client.run` só no ramo grande).
  `sample.txt` (MySQL) + `lib/samples.ts` (um DDL por dialeto; o Exemplo segue o Select);
  `lib/generate.ts` monta o lote (parse → ordem de FK → timestamps → emissores) e é a função que o
  worker chama, para a tela e o worker darem o mesmo resultado.
- `resources/js/tools/schema-mock-data/Tool.vue` — mesma casca; controles de semente e linhas
  (`Input` numérico com rótulo e erro); saída em abas: `<Modelo>Factory` por tabela + `DemoSeeder`;
  banner com ciclo, FK externa e singular incerto; Copiar/Baixar aba ativa; worker acima de 128 KiB.
  `lib/generate.ts` (parse → ordem de FK → dados → emissores) é a função pura compartilhada pela
  tela e pelo worker; `sample.txt` + `lib/samples.ts` como no `ddl-to-migration`.
- `resources/js/tools/sql-explain/Tool.vue` — casca; entrada em texto simples (sem gramática, pois o
  conteúdo pode ser texto/JSON/XML), dialeto no cabeçalho, `FileDropzone` (`.txt`, `.json`, `.xml`,
  `.sql`) e Exemplo por dialeto; saída com resumo, lista/árvore de nós (operação, tabela, índice,
  rows, cost, extra) e achados com o mesmo banner destrutivo; Copiar relatório; status
  (nós/achados) ou erro traduzido; síncrono.

### 6. Registro, i18n e SEO

- `manifest.json` das três — `available`, `sql`, ordens **180/190/200**, ícones
  `table-properties`/`flask-conical`/`gauge`, keywords (`ddl`, `sql`, `migration`, `schema`;
  `mock`, `factory`, `seeder`, `fake`; `explain`, `query plan`, `performance`).
- `resources/js/tools/icons.ts`: importar/registrar `TableProperties`, `FlaskConical`, `Gauge`.
- `lang/{en,pt_BR,pt_PT,fr,es}/tools.php`: blocos completos `tools.ddl-to-migration.*`,
  `tools.schema-mock-data.*`, `tools.sql-explain.*` — nome, descrição, keywords, intro, dialetos,
  rótulos de painel, controles, abas, avisos por código (com placeholders de tabela/coluna/tipo),
  erros por código, status e empty states. Ações, estados de erro/tamanho e o contador de bytes
  reutilizam `tools.ui.*` (como as tools anteriores); nenhum texto fixo.
- Pins: `mvpToolSlugs()` e `MVP` com os três no fim; sitemap do PHP cobre as três URLs.
- `php artisan seo:og-image` → `public/og/{ddl-to-migration,schema-mock-data,sql-explain}.png`
  1200×1200 (+ `og-default.png` atualizado).

### 7. Testes (Vitest, `resources/js/__tests__/`)

| Arquivo | Cobre |
| --- | --- |
| `ddl-tokenize.test.ts` | aspas por dialeto, comentários, strings, `$tag$`, `GO`, posições |
| `ddl-parse.test.ts` | fixtures dos quatro dialetos, FKs inline e por `ALTER TABLE`, índices, erros com linha, construtores não suportados |
| `ddl-typemap.test.ts` | mapa por dialeto, unknown → null, casos ambíguos |
| `ddl-migration.test.ts` | texto exato do PHP (MySQL e pg), `id()`/`timestamps()`/`constrained()`, filename com relógio fixo, TODO de tipo desconhecido |
| `ddl-factory.test.ts` | texto exato, `definition()`, FK `Parent::factory()`, avisos |
| `ddl-seeder.test.ts` | ordem topológica, ids, auto-relacionamento, ciclo, escaping PHP |
| `mock-generate.test.ts` | determinismo, unicidade, pools por nome, semente/linhas, limites |
| `mock-naming.test.ts` | singular/studly, incertos |
| `explain-detect.test.ts` | detecção de formato e plano não reconhecido |
| `explain-mysql.test.ts` | texto e JSON, achados (ALL, key NULL, filesort, temporary) |
| `explain-pg.test.ts` | texto e JSON, `Seq Scan`, `Sort`, `Materialize` |
| `explain-sqlite.test.ts` | query plan, `SCAN`/`SEARCH`/`USE TEMP B-TREE` |
| `explain-sqlserver.test.ts` | XML mínimo, scans, `Warnings` |
| `explain-report.test.ts` | relatório de texto |
| `ddl-to-migration-tool.test.ts` | dialeto, abas, avisos, erro, copiar/baixar, exemplo, worker, i18n |
| `schema-mock-data-tool.test.ts` | semente/linhas, abas, seeder, avisos, copiar/baixar, worker, i18n |
| `sql-explain-tool.test.ts` | formatos, achados, erro, copiar relatório, i18n |
| `tools-registry.test.ts` | atualizado: 23 slugs e pinos |

Padrão F1/F2: motores com dados fixos e saída PHP exata em `String.raw`; telas com `EditorStub`,
`createI18nInstance()`, espera de debounce, clipboard e âncora de download; `FakeWorker` nos dois
tools com worker. Regressão das 20 tools anteriores pela suíte inteira.

### 8. Documentação

- `docs/adr/ADR-182-futuro-fase-3-banco-schema.md` — contexto, decisões (parser próprio e
  subconjunto por dialeto, type maps, idiomas do Blueprint, determinismo do mock, ordem de FK,
  formatos de plano, worker), consequências e alternativas descartadas (`node-sql-parser`,
  parser MySQL-only, desligar FKs no seeder, limiar de linhas, edição de nomes na tela, download
  em massa).
- `docs/acceptance/FUTURO-FASE-3.md` — matriz requisito → implementação → teste, gates reais,
  evidência de navegador, checklist manual, desvios, pendências, deploy/rollback (sem migration).
- `docs/ROADMAP.md` — F3 → `concluída em 2026-11-28 ([aceite](…))`; `Versão: 1.3` e linha de
  revisão `1.3 | 2026-11-28 | F3 concluída… | ADR-182`.
- `docs/SPEC.md` §5 (`### Futuro`) e §9 (bullet do programa) — frase da F3 no padrão das anteriores.
- `CHANGELOG.md` — `## Programa Futuro F3: banco e schema - 2026-11-28` com "Adicionado".
- `docs/glossario.md` — `DDL`, `Migracao`, `Factory`, `Seeder`, `Plano de execucao`, `EXPLAIN`
  (estilo sem acento do arquivo; `Dialeto` já existe).
- Artefatos: `docs/survey/20261128_futuro_fase_3_surveyfacts.md`,
  `docs/plans/feature_futuro-fase-3/20261128_futuro_fase_3_plansfacts.md`, cópia em
  `docs/claude-code/plans/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md` e
  relatório em `docs/claude-code/reports/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md`
  com as capturas em `evidence/`.

## Etapas

| # | Conteúdo | Verificação |
| --- | --- | --- |
| 0 | Confirmar `feature/futuro-fase-3`; salvar surveyfacts, plansfacts e cópia do plano | `git branch --show-current`; arquivos no lugar |
| 1 | Motor DDL (`types`, `tokenize`, `split`, `parse`, `php`) + testes | `npx vitest run ddl-tokenize ddl-parse` |
| 2 | Type map + emissores de migration/factory/seeder + testes | `npx vitest run ddl-typemap ddl-migration ddl-factory ddl-seeder` |
| 3 | `ddl-to-migration` (tela, manifest, exemplo, worker) + testes | `npx vitest run ddl-to-migration` |
| 4 | Motor e tela do `schema-mock-data` (mock, ordem, naming, tela, worker) + testes | `npx vitest run mock- schema-mock-data` |
| 5 | `sql-explain` (parsers, achados, relatório, tela) + testes | `npx vitest run explain- sql-explain` |
| 6 | Ícones, i18n dos 5 idiomas, pins do registro, OG | `php artisan test --filter=ToolsRegistry`; `npx vitest run tools-registry`; `SeoMetaTest` |
| 7 | ADR-182, aceite, ROADMAP/SPEC/CHANGELOG/glossário | links e datas conferidos |
| 8 | Gates finais, evidência no navegador, relatório e parada | resultados reais no aceite/relatório |

## Verificação

1. **Gates**: `composer test` (Pint/PHPStan; suíte Pest via `php artisan test`, ciente do timeout de
   300 s), Vitest em shards com `--maxWorkers=2` (máquina de pouca RAM, precedente F1/F2),
   `npm run types:check`, `npm run format:check` (baseline pré-existente; nenhum arquivo da F3 pode
   aparecer), `npm run lint:check` (0 erros), `npm run build`. Resultados reais, sem inventar.
2. **Navegador (Playwright, build servido)**: DDL MySQL de exemplo gera uma aba por tabela com
   `id()`, `timestamps()` e `constrained()` corretos; um `CREATE VIEW` e um tipo `geometry` mostram
   avisos (TODO no código); DDL pg com `ALTER TABLE … ADD CONSTRAINT` e `CREATE INDEX` anexa FK e
   índice; SQL Server com `[dbo]`/`IDENTITY` e SQLite com `AUTOINCREMENT` conferidos; DDL inválido
   mostra erro com linha e nenhuma saída; mock com semente 42/10 repetido dá a mesma saída, mudar a
   semente muda os valores, o seeder sai em ordem de FK e um ciclo mostra o aviso; `sql-explain`
   com MySQL texto e JSON, pg texto/JSON, SQLite e SQL Server XML mostra nós e achados e o copiar
   do relatório; mobile com abas; tema escuro; cinco idiomas; **zero** requisição não estática
   depois de digitar.
3. **Registro/SEO**: 23 manifestos, sitemap com as três URLs, OG 1200×1200, `SeoMetaTest`,
   `ToolsRegistryTest` e `TranslationsParityTest` verdes.
4. **Escopo de git**: só tools novas, `lib/ddl`, ícones, i18n, testes, `public/og` e docs — sem
   migration, rota, config, `.env` ou mudança em componente compartilhado.
5. **Parada**: nenhum commit, push ou deploy; o usuário revisa e commita pelo gitpr.

## Riscos

- **Splitter de statements**: `;` dentro de string/comentário/`$tag$` e `GO` no SQL Server não podem
  partir o comando; testes com dumps reais curtos por dialeto.
- **Aspas do MySQL**: `"…"` é string por padrão (não identificador); o tokenizador segue o dialeto.
- **XML do SQL Server no jsdom**: `DOMParser` com namespace do ShowPlan; buscar por `localName`
  (não por seletor com namespace) e cobrir com fixture mínima nos testes.
- **Determinismo x relógio**: o emissor recebe o timestamp já calculado pelo lote; a tela passa
  `new Date()` e incrementa segundos, e os testes passam timestamps fixos, sem depender do dia.
- **Singularização**: heurística inglesa pode errar (`status`, `people`); incerteza sempre vira
  aviso, nunca nome silenciosamente errado.
- **`timestamps()`**: o idioma do Laravel cria colunas nullable; o DDL original pode ser NOT NULL.
  Diferença registrada na ADR e visível no código gerado.
- **FKs por `ALTER TABLE`**: dumps pg/sqlsrv separam as FKs; anexar sem apagar a tabela e com aviso
  quando a tabela referida não está no DDL.
- **Worker**: payload só com strings/objetos planos; a fonte inteira vai e volta, sem funções.
- **Dumps grandes**: parsing em O(n) com limites de feedback; acima de 128 KiB no worker; sem
  `RangeError` de pilha no parser.
- **Dívida pré-existente**: `format:check` continua com o baseline; os arquivos da F3 seguem o
  Prettier e não entram na lista do gate.
- **Sem dependência nova**: qualquer necessidade de pacote (parser, faker, XML) para e volta ao
  usuário; nada entra sem ADR aprovado.
