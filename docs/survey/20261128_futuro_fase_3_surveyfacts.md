# Levantamento — Programa Futuro F3: banco e schema

Data: 2026-11-28
Branch: `feature/futuro-fase-3` (base `56a6d3e`; árvore limpa além do
`.gitpr/reports/pr_desc/feature-futuro-fase-2_20261127134843_PR_DESC.md` pré-existente)
Origem: `/grill-with-docs` com o pedido "Pode passar para a fase 3, nova branch criada"
Fonte: `docs/ROADMAP.md` §3.2/§3.3 (ADR-179), `docs/SPEC.md` §5/§9, código do repositório.

## 1. Contexto da tarefa

A F3 do Programa Futuro é a Onda 3 — "Banco e schema", porte L: `ddl-to-migration`,
`schema-mock-data` e `sql-explain`, três tools 100% no navegador na categoria `sql`, com um parser
de DDL próprio compartilhado pelas duas primeiras. Nada disso existe hoje: o `sql-formatter@15` só
formata, o `@codemirror/lang-sql` só realça e `node-sql-parser` não está instalado nem é dependência
aprovada.

Fora da fase (já no roadmap): editar migrations aplicadas, introspecção de banco real, importar
schema de arquivo `.sql` do servidor, gerar dados respeitando regras de negócio, recomendar índices
ou reescrever SQL, novos dialetos além dos quatro da SPEC.

## 2. Rodadas do grill (2026-11-28)

### Rodada 1 — parser, dialetos, worker, saída

| Questão | Decisão |
| --- | --- |
| Parser de DDL | Próprio, sem dependência; subconjunto documentado por dialeto |
| Dialetos | Os quatro da SPEC: `mysql`, `pgsql`, `sqlsrv`, `sqlite` |
| Worker | `ddl-to-migration` e `schema-mock-data` acima de 128 KiB (padrão das tools existentes); `sql-explain` síncrono |
| Saída do `ddl-to-migration` | Uma aba por tabela |

### Rodada 2 — seleção de dialeto, construção não suportada, tipo desconhecido, convenções

| Questão | Decisão |
| --- | --- |
| Escolha do dialeto | `Select` explícito no cabeçalho de entrada, MySQL inicial visível; o mesmo Select governa parser, mapa de tipos e nomes dos arquivos |
| Construção não suportada | Gera o que entendeu e lista avisos (tabela + trecho); `CREATE TABLE` ilegível é erro com linha e não gera saída |
| Tipo desconhecido | Linha comentada `// TODO: tipo "<x>" nao suportado` + aviso; o resto da tabela é gerado |
| Convenções do Blueprint | Idiomas Laravel: `id()`/`increments()`, `timestamps()`, `foreign()->references()->on()` ou `constrained()`, enum/json/uuid/decimal nativos, PK/unique/index compostos explícitos |

### Rodada 3 — mock, ordem de FK, formato do plano, achados

| Questão | Decisão |
| --- | --- |
| Geração do mock | Semente editável (42 inicial) e linhas por tabela editáveis (10 inicial), determinística (DDL + semente + linhas = mesma saída); pools neutros por tipo e nome de coluna; valor único em `unique`/`email` |
| FKs do mock | Ordem topológica, constraints **não** desligadas; auto-relacionamento aponta para linha anterior (ou a própria, se obrigatória e primeira); ciclo obrigatório entre tabelas distintas gera aviso e as tabelas do ciclo vão para o fim |
| Formato do plano | Detectado pelo conteúdo (`{` → JSON, `<` → XML, resto → texto), depois do dialeto escolhido; plano não reconhecido é erro com chave traduzida |
| Achados do `sql-explain` | Só estruturais, sem limiar inventado: varredura completa (apontando quando índice existia e não foi usado), sort/filesort, temporária/materialização e avisos do próprio plano; `rows`/`cost`/`filtered` como vieram |

### Rodada 4 — saída do mock, ações, datas, nomes revisáveis

| Questão | Decisão |
| --- | --- |
| Saída do `schema-mock-data` | Uma aba por tabela com a Factory + última aba `DemoSeeder` |
| Ações | Exemplo e Copiar nas três; Copiar e Baixar a aba ativa nas duas de schema; no `sql-explain`, Copiar relatório; sem download em massa |
| Nomes e datas | Migration com data/hora do navegador e segundos incrementados por tabela; `<Modelo>Factory.php` e `DemoSeeder.php`; singular por regras simples com aviso quando incerto |
| Nomes revisáveis | Sem edição na tela: os nomes vêm do DDL e o código gerado é a superfície de revisão (interpretação registrada na ADR-182) |

Fronteira esgotada: nenhuma decisão de produto nova; as demais escolhas são de implementação e vão
para o ADR-182.

## 3. Relatório de fatos levantados

### Infra reusada sem mudança

- `ToolShell` (`splitKey`, `paneLabels`, slots, abas mobile), `CodeEditor` (`extensions` só na
  montagem, `error` com posição, `testid`), `FileDropzone`, `ToolActionBar`/`ToolButton`,
  `components/ui/{select,tabs,input}`, `lib/file` (`acceptsFile`, `acceptAttribute`,
  `readTextFile`), `lib/download` (`downloadText`), `lib/clipboard`, `useCopyFeedback`,
  `useFileError`, `lib/bytes`.
- Worker: `lib/worker/client.ts` (`createWorkerClient(spawn, run)` → `{ run, thread, dispose }`) e
  `lib/worker/serve.ts`; cada tool tem `<nome>.worker.ts` + `<nome>.workerHost.ts` com guarda
  `typeof Worker === 'undefined'`; testes injetam `FakeWorker`; limite `128 * 1024` no `Tool.vue`.
- Sem import entre tools: código compartilhado vive em `@/lib` (precedente `@/lib/json/parse`). O
  parser DDL dos dois tools vai para `resources/js/lib/ddl/`.
- O `ToolShell` é de dois painéis por contrato; nenhum componente compartilhado muda.

### Dependências e ambiente

- `@codemirror/lang-sql` 6.10 e `sql-formatter@15.9` instalados; nenhum AST/parser.
- O mapa de highlighters da `sql-formatter/lib/dialects.ts` é local e **não** será importado; os
  novos tools têm o próprio mapa em `lib/ddl/highlight.ts`.
- Ícones `TableProperties`, `FlaskConical` e `Gauge` exportados pelo `@lucide/vue`; entram no mapa
  de `icons.ts`.
- Sem lib de faker, de datas ou parser de XML além do `DOMParser` do navegador (jsdom nos testes).

### Registro, i18n, SEO e pins

- 20 manifestos hoje (maior `order` 170); categoria `sql` existe; as três entram com 180/190/200.
- Pins: `tests/Feature/Tools/ToolsRegistryTest.php` (`mvpToolSlugs()` e sitemap) e
  `resources/js/__tests__/tools-registry.test.ts` (`MVP`).
- i18n: `lang/{en,pt_BR,pt_PT,fr,es}/tools.php`, paridade por `TranslationsParityTest`;
  compilação estrita por `i18n-messages.test.ts`.
- SEO: `php artisan seo:og-image` gera `public/og/<slug>.png` 1200×1200, exigido por `SeoMetaTest`.
- Prettier: os arquivos da fase precisam ser Prettier-clean; o baseline pré-existente não muda.

### Convenções de código gerado

- Migrations: classe anônima, `up(): void`/`down(): void`, `Schema::create` com closure tipada,
  `Schema::dropIfExists`, 4 espaços, sem `declare(strict_types=1)`.
- Factories: `Database\Factories`, `@extends Factory<Modelo>`, `protected $model` e
  `definition(): array`.
- Seeders: `Database\Seeders`, `run(): void`, `DB::table(...)->insert([...])`.

### Documentação

- ADR livre: **182**; template em `ADR-180`/`ADR-181`. Aceite: `docs/acceptance/FUTURO-FASE-2.md`.
- ROADMAP: §3.2 (status da F3), §7 (revisão 1.3), `Versão: 1.3`. SPEC §5 (`### Futuro`) e §9
  (bullet do Programa Futuro). CHANGELOG no topo. Glossário no fim, sem acentos.
- Artefatos: `docs/survey/`, `docs/plans/feature_futuro-fase-3/`, cópia em
  `docs/claude-code/plans/feature_futuro-fase-3/`, relatório em `docs/claude-code/reports/`.

### Restrições em vigor

- Nenhum commit, push ou deploy; o usuário commita pelo gitpr.
- Nenhuma dependência nova (qualquer necessidade para e volta ao usuário).
- Nada do conteúdo digitado sai do navegador nem vai para log; strings visíveis só por i18n nos
  cinco idiomas.
- Migrations retrocompatíveis; a fase não cria migration (tools só de cliente).
