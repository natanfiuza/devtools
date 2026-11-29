# Relatório — Programa Futuro F3: banco e schema

Data: 2026-11-28
Branch: `feature/futuro-fase-3`
Task: `futuro_fase_3`
Origem: `/grill-with-docs` com o pedido "Pode passar para a fase 3, nova branch criada" (quatro rodadas
de grill; plano aprovado em
`docs/claude-code/plans/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md`).

## 1. Contexto

A F3 do Programa Futuro (ADR-179) é a Onda 3 — "Banco e schema", porte L: três tools de schema, 100%
no navegador, na categoria `sql`, sendo duas sobre um motor de DDL próprio e compartilhado. Nada do
escopo existia: o `sql-formatter@15` só formata e o `@codemirror/lang-sql` só realça; não havia AST de
DDL nem `node-sql-parser` instalado (e nenhuma dependência nova foi aprovada). Esta sessão entrega a
fase inteira: motor DDL, emissores de migration/factory/seeder, geração determinística de dados,
leitor de plano de execução, as três tools, registro, i18n nos cinco idiomas, SEO, testes, ADR-182,
aceite, atualizações de ROADMAP/SPEC/CHANGELOG/glossário, evidência no navegador e este relatório.
Sem commit, push ou deploy.

## 2. Decisões fechadas no grill (2026-11-28, quatro rodadas)

| Tema | Decisão |
| --- | --- |
| Parser DDL | Próprio, sem dependência; tokenizador por dialeto e subconjunto documentado |
| Dialetos | `mysql`, `pgsql`, `sqlsrv`, `sqlite`; `Select` explícito na entrada, governando parser, tipos e nomes |
| Construção não suportada | Gera o que entendeu e lista avisos; `CREATE TABLE` ilegível é erro com linha e não gera saída nova |
| Tipo desconhecido | `// TODO: tipo "<x>" nao suportado` + aviso; o resto da tabela é gerado |
| Idiomas do Laravel | `id()`/`increments()`, `timestamps()`/`timestampsTz()`, `foreignId()->constrained()`, enum/json/uuid/decimal/binary/ip nativos, compassos explícitos |
| Worker | `ddl-to-migration` e `schema-mock-data` acima de 128 KiB; `sql-explain` síncrono |
| Saída do DDL | Uma aba por tabela; migrations com timestamp na ordem topológica de FK (pai primeiro), abas na ordem do DDL |
| Mock | Semente editável (42 inicial) e linhas por tabela (10 inicial), determinístico; FKs em ordem topológica sem desligar constraints; auto-relacionamento e ciclo avisado |
| Saída do mock | Uma aba por tabela com a Factory e a última aba `DemoSeeder` |
| Formato do plano | Detectado pelo conteúdo (JSON, XML ou texto) dentro do dialeto; não reconhecido é erro traduzido |
| Achados | Só estruturais, sem limiar: varredura completa (com o índice disponível e não usado), sort, temporária/materialização e avisos do plano |
| Ações | Exemplo e Copiar nas três; Copiar/Baixar a aba ativa nas duas de schema; Copiar relatório no `sql-explain` |
| ADR | Um `ADR-182` cobrindo parser, tipos, emissores, determinismo, ordem de FK, formatos de plano, worker e registro |

## 3. Entregáveis

| # | Entregável | Arquivo | Situação |
| --- | --- | --- | --- |
| 1 | Levantamento do grill | `docs/survey/20261128_futuro_fase_3_surveyfacts.md` | criado |
| 2 | Plano da sessão | `docs/plans/feature_futuro-fase-3/20261128_futuro_fase_3_plansfacts.md` | criado |
| 3 | Cópia do plano (CLAUDE.md) | `docs/claude-code/plans/feature_futuro-fase-3/20261128_feature_futuro-fase-3_futuro_fase_3.md` | criado |
| 4 | Motor DDL compartilhado | `resources/js/lib/ddl/` (14 arquivos: tokenize, split, parse, typemap, order, naming, php, fake, highlight, types + `emit/`) | criado |
| 5 | Tool `ddl-to-migration` | `resources/js/tools/ddl-to-migration/` (8 arquivos, Tool.vue com 726 linhas) | criada |
| 6 | Tool `schema-mock-data` | `resources/js/tools/schema-mock-data/` (9 arquivos, Tool.vue com 886 linhas) | criada |
| 7 | Tool `sql-explain` | `resources/js/tools/sql-explain/` (14 arquivos, Tool.vue com 602 linhas) | criada |
| 8 | Registro e i18n | `icons.ts`, `lang/*/tools.php` (5), pins em `tools-registry.test.ts`/`ToolsRegistryTest.php` (23 slugs) | atualizado |
| 9 | SEO | `public/og/{ddl-to-migration,schema-mock-data,sql-explain}.png` (1200×1200) + `og-default.png` | gerado |
| 10 | Dependências | nenhuma; `package.json` e `composer.json` intactos | — |
| 11 | Testes | 18 arquivos novos em `resources/js/__tests__/` + 2 pinos atualizados | criados |
| 12 | ADR | `docs/adr/ADR-182-futuro-fase-3-banco-schema.md` | criado |
| 13 | Aceite | `docs/acceptance/FUTURO-FASE-3.md` | criado |
| 14 | ROADMAP/SPEC/CHANGELOG/glossário | status F3 + revisão 1.3, §5/§9, entrada da fase, 7 termos | atualizados |
| 15 | Evidência | `evidence/` (16 capturas PNG) | criada |

## 4. Implementação

### 4.1 Motor DDL — `resources/js/lib/ddl/`

- **Tokens** (`tokenize.ts`): identificador pelo dialeto (`` ` `` no MySQL, `"` no pg/SQLite, `[ ]` no
  SQL Server), string com `''` escapado, `--`/`/* */` em todos e `#` só no MySQL, `$tag$…$tag$` no pg;
  cada token guarda linha e coluna.
- **Separação** (`split.ts`): `;` fora de string/comentário/`$…$` e a linha `GO` no SQL Server.
- **Parser** (`parse.ts`): `CREATE TABLE [IF NOT EXISTS]`, `CREATE [UNIQUE] INDEX`,
  `ALTER TABLE … ADD [CONSTRAINT]` (PK/unique/FK) e `REFERENCES` inline; prefixo de schema removido
  com aviso; statement fora do subconjunto vira aviso (`unsupported-statement`); tabela ilegível
  devolve `unreadable-table` com a posição.
- **Tipos** (`typemap.ts`): mapa por dialeto para os tipos neutros; desconhecido devolve `null`
  (quem emite transforma em TODO + aviso); afinidade do SQLite só onde o nome diz.
- **Ordem** (`order.ts`): DFS topológico por FK — pai antes de filho; ciclo entre tabelas distintas
  vira aviso e as tabelas do ciclo vão para o fim, na ordem de descoberta.
- **Nomes** (`naming.ts`): singular/Studly por regras (`ies→y`, `ses/xes/zes/ches/shes→es`,
  `people→person`, `children→child`, senão tirar `s`) e `singular-uncertain` quando o nome não segue.
- **Emissores** (`emit/`): `migration.ts` (uma migration por tabela, `Schema::create` com closure
  tipada, todos os idiomas aprovados, TODO para tipo desconhecido), `factory.ts`
  (`Database\Factories`, `$model`, `definition()` com `fake()`, `Parent::factory()` em FK interna e
  `1` + `fk-unmapped` quando a coluna não vira factory) e `seeder.ts` (`DemoSeeder` com ids
  explícitos na ordem topológica).

### 4.2 `ddl-to-migration`

- **Lote** (`lib/generate.ts`): parse → ordem de FK → timestamps (`new Date()` da tela, segundos
  incrementados por tabela) → emissores; é a função pura que a tela e o worker chamam, então os dois
  dão o mesmo resultado.
- **Tela** (`Tool.vue`): `Select` de dialeto no cabeçalho da entrada, `FileDropzone` (`.sql`,
  `text/plain`), `CodeEditor` com SQL fixado na montagem (trocar o `Select` não reconstrói a
  linguagem — preserva cursor e desfazer, como no `sql-formatter`), abas por tabela com nome do
  arquivo e `<pre>`, banner de avisos, erro com linha/coluna no rodapé e saída anterior esmaecida com
  «Saída da última entrada válida» quando a nova entrada falha, status tabelas/colunas/avisos,
  Exemplo seguindo o dialeto, Copiar e Baixar a aba ativa; acima de 128 KiB vai ao worker.

### 4.3 `schema-mock-data`

- **Dados** (`lib/mock.ts`, `lib/ddl/fake.ts`): PRNG `mulberry32` semeado por FNV-1a de
  `semente:tabela`, pools neutros por tipo e heurística de nome de coluna, unicidade com retry e
  fallback sufixado, datas determinísticas, valores de `ENUM` respeitados.
- **Tela** (`Tool.vue`): semente (0–999999999, inicial 42) e linhas (1–200, inicial 10) com erro
  traduzido, o mesmo `CodeEditor`/`FileDropzone`, abas por arquivo (Factories + `DemoSeeder`), banner
  de ciclo/FK externa/singular incerto, Copiar/Baixar a aba ativa e worker acima de 128 KiB.

### 4.4 `sql-explain`

- **Detecção** (`lib/detect.ts`): `{` → JSON, `<` → XML, resto → texto, dentro da lista fechada por
  dialeto; não reconhecido devolve `unrecognized-plan`.
- **Parsers** (`lib/parse/`): MySQL texto (colunas por cabeçalho) e JSON (`query_block`,
  `nested_loop`, `ordering_operation`, `grouping_operation`, subquery materializada, union),
  PostgreSQL texto (`->`, `cost=… rows=…`) e JSON (`Plan` recursivo), SQLite (`QUERY PLAN` com
  `SCAN`/`SEARCH…USING`/`USE TEMP B-TREE`/co-rotina) e SQL Server ShowPlanXML (`DOMParser`, `RelOp`
  por `localName`, `Object`, `Warnings`).
- **Achados** (`lib/findings.ts`): varredura completa (com tabela e índice disponível não usado),
  ordenação, temporária, materialização e avisos do próprio plano; ids em DFS; sem limiar.
- **Relatório** (`lib/report.ts`) e **tela** (`Tool.vue`): resumo, lista de nós com tabela/índice/
  rows/cost/extra, achados no banner destrutivo, Copiar relatório; síncrono, com entrada em texto
  simples e Exemplo por dialeto.

### 4.5 Registro, i18n e SEO

- `resources/js/tools/icons.ts`: `TableProperties`, `FlaskConical` e `Gauge` importados e mapeados.
- `lang/{en,pt_BR,pt_PT,fr,es}/tools.php`: blocos completos das três tools (nome, descrição,
  keywords, intro, painéis, dialetos, controles, 12 avisos, erros, status e relatório), 108 chaves
  por idioma; `php -l` verde nos cinco e conjuntos de chaves idênticos.
- Pins: `mvpToolSlugs()` + sitemap no `ToolsRegistryTest` e `MVP` no `tools-registry.test.ts`, agora
  com 23 slugs; `home.test.ts` passou a esperar 5 cards no chip SQL.
- OG: `php artisan seo:og-image` gerou os três PNG 1200×1200 e atualizou `og-default.png`.

## 5. Testes

| Arquivo | Cobre |
| --- | --- |
| `ddl-tokenize.test.ts` | aspas por dialeto, comentários, strings, `$tag$`, `GO`, posições |
| `ddl-parse.test.ts` | fixtures dos quatro dialetos, FKs inline e por `ALTER TABLE`, índices, erros com linha, não suportados, prefixo de schema |
| `ddl-typemap.test.ts` | mapa por dialeto, unknown → `null`, casos ambíguos |
| `ddl-migration.test.ts` | texto exato do PHP (MySQL e pg), `id()`/`timestamps()`/`constrained()`, filename fixo, TODO |
| `ddl-factory.test.ts` | texto exato, `definition()`, `Parent::factory()`, `fk-unmapped` |
| `ddl-seeder.test.ts` | ordem topológica, ids, auto-relacionamento, ciclo, escaping PHP |
| `ddl-order.test.ts` | DFS topológico, ciclo, ordem de descoberta |
| `mock-generate.test.ts` | determinismo, unicidade, pools por nome, semente/linhas, limites |
| `mock-naming.test.ts` | singular/Studly e incertos (`status`, `people`) |
| `explain-detect.test.ts` | detecção de formato por dialeto e plano não reconhecido |
| `explain-mysql.test.ts` | texto e JSON, achados (ALL, key NULL, filesort, temporary) |
| `explain-pg.test.ts` | texto e JSON, `Seq Scan`, `Sort`, `Materialize` |
| `explain-sqlite.test.ts` | query plan, `SCAN`/`SEARCH`/`USE TEMP B-TREE` |
| `explain-sqlserver.test.ts` | XML com namespace, scans/seeks, `Warnings` |
| `explain-report.test.ts` | relatório de texto |
| `ddl-to-migration-tool.test.ts` | dialeto, abas, avisos, erro, copiar/baixar, exemplo, worker, i18n |
| `schema-mock-data-tool.test.ts` | semente/linhas, abas, seeder, avisos, copiar/baixar, worker, i18n |
| `sql-explain-tool.test.ts` | formatos, achados, erro, copiar relatório, i18n |

Medido em 2026-11-28: **18 arquivos, 156 testes, 0 falhas** (44,3 s). Os testes de motor usam dados
fixos e saída PHP exata em `String.raw`; os de tela usam o `CodeEditor` stub,
`createI18nInstance()` + `applyTranslations`, espera de debounce e `FakeWorker`.

## 6. Evidência no navegador

Chromium real do Playwright contra `php artisan serve` em `127.0.0.1:8123`, build de produção, URLs
com o slug de locale (`/pt-br/...`). Capturas em
`docs/claude-code/reports/feature_futuro-fase-3/evidence/`:

| Arquivo | Conteúdo |
| --- | --- |
| `ddl-mysql-exemplo-orders.png` | exemplo MySQL com 3 abas e a migration de `orders` |
| `ddl-avisos-view-geometry.png` | `CREATE VIEW` e `GEOMETRY` avisados, TODO no código |
| `ddl-pgsql-exemplo-posts.png` | pg: FK por `ALTER TABLE` e `CREATE INDEX` aplicados |
| `ddl-sqlsrv-dbo-identity.png` | `[dbo].[Orders]` com aviso de prefixo e `IDENTITY` |
| `ddl-sqlite-autoincrement.png` | `INTEGER PRIMARY KEY AUTOINCREMENT` → `increments('id')` |
| `ddl-erro-linha-e-saida-defasada.png` | DDL inválido com linha/coluna e saída anterior esmaecida |
| `ddl-worker-169kb.png` | 169 kB de DDL (5.001 colunas) gerado pelo worker |
| `mock-seeder-semente-42.png` | `DemoSeeder` com semente 42 e 10 linhas, em ordem de FK |
| `mock-ciclo-fk.png` | ciclo entre duas tabelas avisado |
| `mock-worker-169kb.png` | 169 kB no mock: Factory + seeder pelo worker |
| `mock-fr.png` | a tela do mock em francês |
| `explain-mysql-texto.png` | plano MySQL em texto com achados |
| `explain-mysql-json.png` | plano MySQL em JSON |
| `explain-sqlsrv-xml.png` | ShowPlanXML do SQL Server |
| `ddl-mobile-abas.png` | 390×844 com as abas «Seu DDL»/«Migrations» |
| `ddl-tema-escuro.png` | tema escuro (`html.dark`) |

Resultados observados:

- **MySQL**: exemplo gera `customers`/`orders`/`order_items`; `orders` com `id()`,
  `foreignId('customer_id')->constrained()->cascadeOnDelete()`, `enum(...)->default('pending')`,
  `decimal(10,2)` e `timestamps()`; status `Tabelas: 3 · Colunas: 17`.
- **Avisos**: `CREATE VIEW` → «Comando não suportado: view»; `GEOMETRY` → «Tipo "GEOMETRY" de
  places.area não suportado: a coluna saiu comentada» com `// TODO` no código.
- **PostgreSQL**: `ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY` vira
  `unsignedInteger('user_id')->constrained()->cascadeOnDelete()` e `CREATE INDEX` vira
  `$table->index(['user_id'], 'posts_user_idx')`; `serial` → `increments()`, `timestamptz` →
  `timestampTz()`.
- **SQL Server**: `[dbo].[Orders]` → `Schema::create('Orders', …)` com «Prefixo de schema removido de
  Orders: dbo»; `INT IDENTITY(1,1)` → `increments('Id')`. **SQLite**:
  `INTEGER PRIMARY KEY AUTOINCREMENT` → `increments('id')`.
- **DDL inválido**: «Linha 1, coluna 1: Não consegui ler o CREATE TABLE de broken.» no rodapé, a
  saída anterior marcada «Saída da última entrada válida» e esmaecida, nenhuma aba nova.
- **Mock**: 42→43 muda os valores e 43→42 devolve byte a byte a mesma saída; ciclo entre `alpha` e
  `beta` → «Ciclo de chaves estrangeiras: alpha, beta»; o seeder insere pai antes de filho.
- **`sql-explain`**: MySQL texto (varredura com `PRIMARY` não usado + ordenação), MySQL JSON
  (`query_block`), PostgreSQL texto (Nested Loop/Seq Scan/Index Scan) e JSON (`Plan`), SQLite
  (SCAN/SEARCH/USE TEMP B-TREE) e SQL Server XML (Nested Loops/Clustered Index Scan/Index Seek);
  «Copiar relatório» grava título, nós e achados traduzidos; plano inválido mostra o erro traduzido.
- **Worker**: 168.997 bytes no `ddl-to-migration` (1 tabela, 5.001 colunas, saída de 294.297 bytes) e
  no `schema-mock-data` (`BigFactory.php` + `DemoSeeder.php`, 10 linhas) — o caminho acima de
  128 KiB funciona no build de produção.
- **Mobile**: as abas do `ToolShell` mostram entrada e saída certas a 390×844.
- **Cinco idiomas**: títulos servidos em `en`, `pt-br`, `pt-pt`, `fr` e `es`; no `fr`, a tela do mock
  mostra «Données d'exemple», «Graine», «Ouvrir un fichier».
- **Tema escuro**: `html.dark` e a tela inteira acompanha.
- **Privacidade**: depois de digitar, `performance.getEntriesByType('resource')` voltou **vazio** —
  nenhuma requisição `fetch`/`xhr`/`beacon` (nem estática).
- **Sitemap/OG**: `/sitemap.xml` lista as três URLs; os três OG medem 1200×1200.

## 7. Gates reais

| Gate | Comando | Resultado |
| --- | --- | --- |
| Formatação PHP | `vendor/bin/pint --parallel --test` | verde, exit 0 |
| Análise estática PHP | `vendor/bin/phpstan analyse` | 0 erros, exit 0 |
| Suíte PHP | `php artisan test` | 1857 testes, 1855 passaram, 2 skipped, 35443 asserções, exit 0, 204 s (1 deprecação pré-existente) |
| Suíte JS | `npx vitest run` em três shards com `--maxWorkers=2` | 202 arquivos, 2374 testes, 0 falhas (68/803, 67/802, 67/769) |
| Tipos | `npm run types:check` | exit 0 |
| Formatação | `npm run format:check` | exit 1 em **258 arquivos pré-existentes**; **nenhum da F3** (cada arquivo da F3 passa no `prettier --check`) |
| Lint | `npm run lint:check` | exit 0, 0 erros, 1774 avisos (classe pré-existente) |
| Build | `npm run build` | exit 0, `✓ built in 23.18s`; chunks de worker 27,38 kB e 31,74 kB; manifesto com as três `Tool.vue` |

Observações: a suíte Pest foi rodada por `php artisan test` (mesmo comando do script) por causa do
timeout de 300 s do Composer; o Vitest foi dividido em shards por RAM, como nas fases anteriores.

## 8. Desvios e correções

| ID | Achado | Correção |
| --- | --- | --- |
| D1 | `home.test.ts` esperava 2 cards no chip SQL; com as três tools novas passou a 5 | Expectativas atualizadas para os cinco cards, na ordem do registro |
| D2 | Helpers de teste devolviam `DOMWrapper<Element>`, mas `wrapper.get()` devolve `Omit<DOMWrapper<Element>, 'exists'>` (TS2740) | Tipo de retorno ajustado; helper sem uso removido |
| D3 | `lint:check` acusou `aba`/`Built` sem uso e `prefer-const` no `typemap` | Símbolos removidos e destructuring reorganizado; 0 erros |
| D4 | Arquivos da F3 não passavam no Prettier | `prettier --write` só nos arquivos da F3; baseline intacto |
| D5 | A ADR-182 afirmava que `fk-external` era produzido; só existia no tipo e no i18n | ADR corrigida: FK fora do DDL vira `fk-missing-table` no parse e coluna sem factory vira `1` com `fk-unmapped` |
| D6 | Nenhum desvio de escopo: `ToolShell`, `ToolActionBar`, `ToolButton`, `CodeEditor`, `FileDropzone`, `lib/file`, `lib/download`, clipboard e composables usados sem mudança | — |

## 9. Riscos e pendências

| ID | Pendência | Gravidade | Impacto | Ação |
| --- | --- | --- | --- | --- |
| P1 | `format:check` falha em 258 arquivos pré-existentes | Baixa | Gate não fica verde; os arquivos da F3 passam | Reformatação em massa num trabalho separado |
| P2 | 1774 avisos de lint (classe pré-existente) | Baixa | Gate sem erros | Ajuste de template num trabalho separado |
| P3 | Singularização heurística marca nomes comuns como incertos (`alpha`, `beta`) | Baixa | Aviso na tela, nunca nome silenciosamente errado | Ampliar regras se aparecer caso real |
| P4 | A saída defasada permanece visível (esmaecida) depois de um erro de parse | Baixa | Comportamento aprovado; o texto atual não tem saída nova, e o recado «Saída da última entrada válida» deixa claro | Sem ação; registrado na ADR-182 |
| P5 | `.playwright-mcp/` não está no `.gitignore` | Baixa | Risco de commit acidental de evidência | Decidir num trabalho separado; cópias úteis estão no relatório |

Riscos residuais: o splitter cobre string/comentário/`$tag$` e `GO`, coberto por testes com dumps
curtos dos quatro dialetos; o XML do SQL Server é lido por `localName`, com fixture mínima nos testes;
o determinismo do mock usa PRNG próprio e datas fixas (não olha o relógio); o timestamp da migration
vem de quem monta o lote, e os testes passam timestamps fixos.

## 10. Verificação de git e parada

- Branch atual: `feature/futuro-fase-3` (criada pelo usuário; o agente não cria, não commita, não faz
  push nem deploy).
- A árvore contém só o escopo da fase: `lib/ddl/` (com `emit/`), as três pastas de tool, 18 testes,
  `icons.ts`, os cinco `lang/*/tools.php`, os dois pins de registro, os três OG (+ `og-default.png`),
  ADR-182, aceite, ROADMAP/SPEC/CHANGELOG/glossário e os artefatos de survey/plano/relatório. Fora do
  escopo há um `.gitpr/reports/pr_desc/feature-futuro-fase-2_*.md` não rastreado de sessão anterior e
  o scratch do `.playwright-mcp/`.
- **Nenhum commit, push ou deploy foi feito.** O usuário revisa e commita pelo gitpr.

Próximo passo sugerido: revisar o diff, rodar `git add` dos caminhos acima (deixando de fora o
`.playwright-mcp/` e o arquivo do `.gitpr/`) e abrir o PR pelo gitpr.
