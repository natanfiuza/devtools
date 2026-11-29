# ADR-182 — F3 do Programa Futuro: banco e schema
Data: 2026-11-28
Status: Aceito

## Contexto

A F3 do Programa Futuro (ADR-179) entrega três tools 100% de cliente — `ddl-to-migration`,
`schema-mock-data` e `sql-explain` — na Onda 3 "Banco e schema", o maior porte do programa. As duas
primeiras compartilham um motor de DDL próprio; a terceira lê planos de execução. Nenhuma delas fala
com servidor, banco ou API.

O roadmap deixou em aberto o parser (dependência ou próprio), os dialetos, como escolher o dialeto,
o que fazer com construção não suportada, o mapa de tipos, as convenções do Blueprint, o worker, a
saída de cada tool, o determinismo do mock, a ordem das FKs, o formato do plano e a definição de
"achado". As decisões abaixo foram fechadas no grill de 2026-11-28 (quatro rodadas, registradas em
`docs/survey/20261128_futuro_fase_3_surveyfacts.md`) e não reabrem decisão de produto.

Fatos do levantamento que pesaram:

- não há parser SQL/DDL no projeto: o `sql-formatter@15` só formata, o `@codemirror/lang-sql` só
  realça, e o `node-sql-parser` não está instalado nem é dependência aprovada;
- a infra de cliente cobre as três telas: `ToolShell` com `paneLabels`, `ToolActionBar`/`ToolButton`,
  `CodeEditor` (com `extensions`), `FileDropzone`, `components/ui/{select,tabs,input}`, `lib/file`,
  `lib/download`, `lib/clipboard`, `lib/bytes`, `useCopyFeedback`, `useFileError` e o worker
  (`lib/worker/client.ts` + `serve.ts`);
- o caminho de worker já tem precedente e guarda (`typeof Worker === 'undefined'`): o
  `data-format-converter` e o `diff` (F1) usam o mesmo limite de 128 KiB;
- o registro exige manifesto, ícone, categoria, i18n nos cinco idiomas, OG 1200×1200 e os pins de
  `ToolsRegistryTest`/`tools-registry.test.ts` na mesma etapa;
- o jsdom dos testes **não** tem `Worker`: a tela precisa rodar na thread principal sem diferença de
  resultado, e é isso que os testes de tela exercitam.

## Decisão

### Motor de DDL compartilhado — `resources/js/lib/ddl/`

- **Parser próprio, sem dependência**. O motor tokeniza por dialeto (`tokenize.ts`), fatia os
  comandos (`split.ts`), monta a árvore (`parse.ts`) e emite PHP (`emit/`). O código compartilhado
  vive em `@/lib` (precedente `@/lib/json/parse`); nenhuma tool importa a outra.
- **Quatro dialetos**: `mysql`, `pgsql`, `sqlsrv` e `sqlite`, os mesmos da SPEC. O `Select` visível no
  cabeçalho de entrada (MySQL inicial) governa parser, mapa de tipos e nome dos arquivos; no
  `sql-explain` ele define o plano esperado. Não há detecção automática de dialeto.
- **Tokenizador por dialeto**: identificador entre crases no MySQL, aspas duplas no pg/sqlite e
  colchetes no SQL Server; strings com `''` escapado; `--` e `/* */` em todos, `#` no MySQL; strings
  `$tag$…$tag$` no pg; `;` fora de string/comentário/`$…$` separa comandos, e a linha `GO` separa no
  SQL Server. Aspas, comentário ou identificador sem fechamento são **erro com linha e coluna**
  (`unterminated-string`, `unterminated-comment`, `unterminated-identifier`).
- **Subconjunto documentado por dialeto**: `CREATE TABLE [IF NOT EXISTS]`, `CREATE [UNIQUE] INDEX`,
  `ALTER TABLE … ADD [CONSTRAINT]` (PK, UNIQUE e FK — o formato dos dumps pg/sqlsrv) e `REFERENCES`
  inline (pg/sqlite). Outros comandos (view, trigger, procedure, grant, sequence, `CREATE TYPE`) viram
  aviso `unsupported-statement`; coluna gerada, `CHECK`, partição e opções não cobertas viram
  `unsupported-construct`. `CREATE TABLE` ilegível é erro com posição e **não** gera saída.
- **Nada é descartado em silêncio**: prefixo de schema (`dbo.`, `public.`) é removido com
  `schema-prefix-stripped`; tabela repetida é ignorada com `duplicate-table`; FK ou índice para
  tabela fora do DDL vira `unknown-table`. O motor devolve códigos e dados crus; a tela fraseia.
- **Tipo desconhecido**: o mapa (`typemap.ts`) devolve `null`, a coluna vira comentário
  `// TODO: tipo "<x>" nao suportado` e sai o aviso `type-unsupported`; o resto da tabela é gerado.
  `DEFAULT` que não é literal (nem `CURRENT_TIMESTAMP`/`now()`, que viram `useCurrent()`) é omitido com
  `default-expression-skipped`.
- **Convenções do Laravel** (`emit/migration.ts`): auto-incremento no menor idioma — `id()` para o
  `id` big, senão `increments`/`bigIncrements`/`mediumIncrements`/`smallIncrements`/`tinyIncrements`;
  o par `created_at`+`updated_at` com o mesmo tipo (e fuso) vira `timestamps()`/`timestampsTz()` na
  posição do primeiro dos dois; FK segue `foreignId(...)->constrained()` (ou `->constrained('tabela')`
  quando o nome da coluna não deriva da tabela, e `unsigned*Integer` + `foreign()->references()->on()`
  quando não é para `id`); enum, json, uuid, decimal, binary e ip têm o método nativo; PK/unique/index
  compostos saem como `primary`/`unique`/`index` depois das colunas; `onDelete`/`onUpdate` viram os
  atalhos (`cascadeOnDelete`, `nullOnDelete`, `restrictOnDelete` e equivalentes de update).
- **Diferença registrada**: `timestamps()` cria as colunas nullable, mesmo quando o DDL as declarava
  `NOT NULL`. O idioma do Laravel vence, e a diferença fica visível no código gerado.
- **Nomes revisáveis**: não há edição na tela; os nomes vêm do DDL e o código gerado é a superfície de
  revisão (com aviso quando o singular é incerto).
- **Ordem de FK** (`order.ts`): topológica por DFS, pai antes do filho. As migrations recebem
  timestamps **incrementados** nessa ordem (o primeiro leva `new Date()`, os seguintes somam segundos),
  o que deixa o rollback correto e o seed válido com as constraints ligadas. As abas seguem a ordem do
  DDL. Auto-relacionamento não é ciclo; ciclo entre tabelas distintas vira `fk-cycle` e as tabelas do
  ciclo vão para o fim, na ordem do documento.

### `ddl-to-migration`

- **Uma aba por tabela**, com o nome do arquivo (`YYYY_MM_DD_HHMMSS_create_<tabela>_table.php`), o
  código em `<pre>` e as ações Copiar/Baixar sobre a aba ativa. Exemplo por dialeto, copiar e baixar
  usam a mesma fonte.
- **Banner** de avisos (com tabela e trecho) e erro com posição; status com tabelas, colunas e avisos.
- **Worker acima de 128 KiB**: a mesma função pura (`lib/generate.ts`, parse → ordem → timestamps →
  emissores) roda na thread abaixo do limite e no worker acima; o resultado é idêntico.
- **Realce fixo na montagem**: o `CodeEditor` recebe a gramática do dialeto ao montar e não a
  reconstrói ao trocar o `Select` — trocar de dialeto preserva cursor e histórico de desfazer, e a
  troca vale para o parser na hora (mesma decisão e motivo do `sql-formatter`).

### `schema-mock-data`

- **Determinístico**: PRNG `mulberry32` semeado por um hash FNV-1a de `semente:tabela`; a mesma
  semente, o mesmo DDL e o mesmo número de linhas dão sempre a mesma saída. Semente **0–999999999**
  (inicial 42) e linhas por tabela **1–200** (inicial 10), ambas editáveis e validadas com mensagem
  traduzida.
- **Valores por tipo e por nome**: o tipo neutro decide a forma e a heurística de nome de coluna
  (`lib/ddl/fake.ts`) decide o papel (email, name, city, country, phone, url, slug, title, status,
  username, password, token); colunas `unique`/`email` recebem valor único com retry e fallback
  sufixado; enum sorteia os valores declarados; datas vêm de uma base determinística.
- **FKs na ordem topológica**, sem desligar constraints. Auto-relacionamento aponta para uma linha
  anterior (ou para a própria, se for obrigatória e a primeira); ciclo obrigatório entre tabelas
  distintas gera aviso na tela e as tabelas do ciclo vão para o fim.
- **Saída**: uma `Factory` por tabela em `Database\Factories` (`$model`, `definition()` com `fake()`,
  FK com `Parent::factory()`, id auto-incremento omitido, `created_at`/`updated_at` com `now()`) e uma
  aba final `DemoSeeder` em `Database\Seeders` com um `DB::table(...)->insert(...)` por tabela na
  ordem topológica e ids explícitos. FK para tabela fora do DDL é avisada no parse
  (`fk-missing-table`), e a coluna que não consegue virar `Parent::factory()` (FK que não é
  `<tabela>_id → id`, inclusive para tabela ausente) vira valor `1` com `fk-unmapped`.
- **Singular incerto avisa**: as regras (`ies→y`, `ses/xes/zes/ches/shes→es`, irregulares como
  `people→person`, senão tirar o `s`) não são um infletor; `status`, `data`, `media` e afins mantêm o
  nome e geram `singular-uncertain`. Melhor um nome revisável do que um erro silencioso.
- **Worker acima de 128 KiB**, com a mesma função pura (`lib/generate.ts`) na tela e no worker.

### `sql-explain`

- **Formato pelo conteúdo, depois do dialeto**: `{` → JSON, `<` → XML, o resto → texto; cada dialeto
  tem uma lista fechada (MySQL texto/JSON, pg texto/JSON, SQLite texto, SQL Server XML). Plano fora
  da lista ou fora do shape vira erro traduzido (`unrecognized-plan`), nunca uma leitura inventada.
- **Síncrono**: um plano é texto de KiB; não há worker.
- **Parsers por dialeto/formato**: tabela do MySQL lida pelos **nomes** das colunas (não pela
  posição), `query_block` do JSON do MySQL com `nested_loop`, `ordering_operation`,
  `grouping_operation`, `materialized_from_subquery` e `union_result`, árvore `->` do pg (texto) e o
  `Plan` recursivo (JSON), árvore `|--SCAN`/`SEARCH` do SQLite e `RelOp` do ShowPlanXML do SQL Server
  (busca por `localName` e `Object`/`Warnings` do próprio subárvore). Os nós recebem id em DFS e a
  árvore é exibida em ordem de árvore.
- **Achados só estruturais, sem limiar inventado**: varredura completa (MySQL `type=ALL`, pg
  `Seq Scan`, SQLite `SCAN`, SQL Server `Table Scan`/`Index Scan`), sort (`Sort`, `Using filesort`),
  temporária (`Using temporary`, `USE TEMP B-TREE`, `Spool`) e materialização (`Materialize`), mais os
  avisos do próprio plano (`plan-warning`). O achado de varredura carrega a tabela e, quando o plano
  informar, o índice que existia e não foi usado — o que evita um segundo achado duplicado.
  `rows`/`cost`/`filtered` saem como vieram.
- **Relatório de texto para copiar**: título, árvore e achados. O motor não tem idioma: a tela injeta
  os rótulos traduzidos (precedente `cron-explainer`); a operação, a tabela e o índice saem crus.
- **Sem gramática no editor**: o conteúdo pode ser texto, JSON ou XML; o `CodeEditor` fica com texto
  simples.

### Telas, registro e limites

- **Casca comum**: `ToolShell` com `splitKey` e rótulos de painel, `Select` de dialeto no cabeçalho de
  entrada, `FileDropzone` (`.sql`; no `sql-explain`, `.txt`, `.json`, `.xml` e `.sql`), Exemplo por
  dialeto, Copiar (e Baixar a aba ativa nas duas de schema; Copiar relatório no `sql-explain`), Limpar
  e a saída defasada quando o texto muda sem resultado.
- **Registro**: as três em `sql`, ordens 180/190/200, ícones `table-properties`, `flask-conical` e
  `gauge`.
- **Limite de entrada**: o do shell (`maxInputBytes`); acima dele a tela recusa com a mensagem que já
  existe. Acima de 128 KiB, as duas tools de schema usam o worker.
- **Sem dependência nova**: nenhum pacote entra nesta fase.

## Consequências

- Duas tools dividem um motor de DDL testado uma vez; corrigir um dialeto corrige as duas, e o
  vocabulário (tipos neutros, ordem de FK, nomes de modelo) fica num lugar só.
- O que o motor não cobre aparece como aviso ou erro nomeado: nenhum `CREATE TABLE` vira migration
  pela metade em silêncio, e nenhum tipo desconhecido some da saída.
- O mock é reproduzível: a mesma semente reconstrói os mesmos dados, o que serve a testes e a demos
  sem guardar arquivo gerado.
- O seed sai com as constraints ligadas e na ordem topológica; um ciclo obrigatório é o único caso que
  não pode ser resolvido por ordenação e é avisado.
- O relatório do plano é honesto por construção: os achados descrevem o que o plano mostra, sem
  sugerir tuning que os números não sustentam.
- Limitações registradas: DDL fora do subconjunto (views, triggers, procedures, grants, sequences,
  `CREATE TYPE`, colunas geradas, `CHECK`, partição); sem edição de nomes na tela; `timestamps()`
  nullable; planos fora dos formatos listados; sem coleta em banco nem otimização automática.
- Alterar o subconjunto do DDL, o mapa de tipos, as convenções de emissão, o determinismo do mock, a
  regra de ciclo, os formatos de plano ou a definição de achado exige emenda a esta ADR.

## Alternativas descartadas

- **`node-sql-parser` ou extensão de parser SQL**: dependência nova para um subconjunto que o projeto
  define, com shapes por dialeto que ainda exigiriam tradução; o motor próprio é menor, testável e não
  entra no bundle sem controle.
- **Parser só de MySQL**: os dumps reais do projeto e do público misturam pg, SQL Server e SQLite; um
  parser por dialeto com um AST neutro cobre os quatro sem quatro motores.
- **Detecção automática de dialeto**: adivinhar erra em DDL simples e esconde a escolha; o `Select`
  visível é previsível e governa também o mapa de tipos.
- **Desligar as FKs no seeder**: é o atalho comum, mas esconde a ordem e cria dado que não valida com
  as constraints ligadas; a ordenação topológica mostra o problema em vez de contorná-lo.
- **Ciclo como erro**: um ciclo obrigatório é DDL válido em muitos sistemas; avisar e colocar as
  tabelas no fim mantém a saída utilizável.
- **Limiar de linhas/custo para "achado grave"**: nenhum número seria defensável sem o contexto do
  banco; os achados ficam estruturais e os números saem crus.
- **Edição de nomes na tela**: mais estado e mais caminho para o nome editado divergir do código;
  os nomes vêm do DDL e o código gerado é a revisão.
- **Download em massa (ZIP)**: mais uma ação para manter sem uso real; Copiar/Baixar a aba ativa cobre
  o fluxo de colar no projeto.
- **Worker no `sql-explain`**: os planos são KiB; o custo de bundle não se paga.
- **Gramática SQL no editor do `sql-explain`**: o conteúdo pode ser JSON ou XML; a gramática atrapalha
  mais do que ajuda.
