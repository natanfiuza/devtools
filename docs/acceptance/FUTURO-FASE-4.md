# Critérios de aceite — Programa Futuro FASE 4 (Cheatsheets)

Gerado em 2026-12-01.
Fonte: `docs/ROADMAP.md` §3.3 (ADR-179), `docs/adr/ADR-183-futuro-fase-4-cheatsheets.md`,
levantamento em `docs/survey/20261130_futuro_fase_4_surveyfacts.md` e plano em
`docs/claude-code/plans/feature_futuro-fase-4/20261130_feature_futuro-fase-4_futuro_fase_4.md`.

## Escopo da fase

- **`cheatsheets`**: referência rápida com cinco grupos — `git`, `sql`, `http`, `shell` e `docker` —,
  118 trechos no total (24/24/24/24/22), todo o conteúdo (títulos, descrições, palavras-chave, notas
  e meta de grupo) nos cinco idiomas. O trecho é fonte única no catálogo PHP; o idioma não o repete.
- **Hub** em `/{locale}/tools/cheatsheets` (rota plana `tools.show`, com `groups` em `ToolProps`):
  grade de cinco cards de grupo e busca global 100% no navegador, com etiqueta do grupo, trecho,
  copiar, contagem, estado vazio e limpar.
- **Uma página por grupo** em `/{locale}/tools/cheatsheets/{grupo}` (rota `tools.cheatsheets.group`,
  registrada **antes** de `tools/{group}/{slug}`; grupo desconhecido é 404 e nunca 500): página
  dedicada, **SSR-safe**, com breadcrumb, título e descrição próprios, navegação entre grupos
  (`aria-current="page"`), busca local, itens com âncora e `scroll-mt`, nota quando há aviso e cópia
  item a item.
- **Emenda à regra de URL plana da ADR-179**, datada e registrada na ADR-183: a exceção vale só para
  as subpáginas de grupo do cheatsheet; as demais tools continuam planas.
- **Categoria nova `reference`** (ícone `book-open`, ordem 210), home com dez chips (nove categorias +
  todas) e 24 cards; chip `reference` com exatamente um card e o chip `sql` continua com cinco.
- **SEO**: title e description próprios por grupo nos cinco idiomas, OG compartilhado
  `og/cheatsheets.png` 1200×1200, `BreadcrumbList` ferramentas → cheatsheets → grupo e 25 URLs de
  grupo (mais o hub) no sitemap com alternates.
- **Testes**: invariantes do catálogo e páginas no Pest (12 testes), busca/hub/grupo no Vitest
  (20 testes em 3 arquivos), pinos de registro e home atualizados.
- **Documentação**: ADR-183, este aceite, ROADMAP (status e revisão 1.4), SPEC §5/§9, CHANGELOG,
  glossário, levantamento, plano e relatório.
- **Gates reais** e verificação no navegador (incluindo SSR); **nenhum** commit, push ou deploy.

Fora da fase (decisões na ADR-183): conteúdo do usuário, trechos executáveis, acompanhamento de versão
de ferramenta externa, OG por grupo, copiar o grupo inteiro, busca no servidor, namespace `cheatsheets`
no payload global, módulos TypeScript por idioma, landing de grupo fora do cheatsheet, dependência
nova, migration, rota adicional, config sensível ou deploy.

## Matriz requisito → implementação → teste → situação

| # | Requisito | Implementação | Teste | Tipo | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Cinco grupos na ordem `git`, `sql`, `http`, `shell`, `docker` | `app/Support/Cheatsheets/CheatsheetCatalog.php` | `CheatsheetCatalogTest` | auto | OK |
| 2 | Piso de 20 itens por grupo e mais de 100 no total (entregue 24/24/24/24/22 = 118) | `CheatsheetCatalog.php` | `CheatsheetCatalogTest` | auto | OK |
| 3 | Id kebab-case, único e prefixado pelo grupo; trecho não vazio e sem espaço no fim | `CheatsheetCatalog.php` | `CheatsheetCatalogTest` | auto | OK |
| 4 | Título, descrição e palavras-chave de todo item nos cinco idiomas; nota só onde há aviso | `lang/{en,pt_BR,pt_PT,fr,es}/cheatsheets.php` | `CheatsheetCatalogTest`, `CheatsheetPagesTest` | auto | OK |
| 5 | Sem chave órfã de item nem grupo traduzido fora do catálogo; paridade entre idiomas | `lang/*/cheatsheets.php` | `CheatsheetCatalogTest`, `TranslationsParityTest` | auto | OK |
| 6 | Namespace `cheatsheets` fora de `locales.namespaces` (não vai ao payload global) | `config/locales.php` intacto, `CheatsheetContent`, `ToolProps` | `CheatsheetCatalogTest` | auto | OK |
| 7 | `CheatsheetContent::hub()` manda os cinco grupos com todos os itens; `group()` manda o grupo e a navegação | `app/Support/Cheatsheets/CheatsheetContent.php` | `CheatsheetPagesTest` | auto | OK |
| 8 | Hub pela rota plana `tools.show` com `groups` em `ToolProps` | `app/Support/ToolProps.php`, `routes/web.php` | `CheatsheetPagesTest` | auto | OK |
| 9 | Rota de grupo registrada antes de `tools/{group}/{slug}`; grupo desconhecido 404, nunca 500 | `routes/web.php`, `app/Http/Controllers/CheatsheetGroupController.php` | `CheatsheetPagesTest` | auto | OK |
| 10 | Busca local: `normalize`, tokens em AND, ranking título-prefixo > título > palavras-chave > descrição > trecho, empate estável, vazio devolve o catálogo | `resources/js/tools/cheatsheets/lib/search.ts` | `cheatsheets-search.test.ts` | auto | OK |
| 11 | Hub: cinco cards com link, busca global com etiqueta do grupo, contagem, estado vazio, limpar e cópia | `resources/js/tools/cheatsheets/Tool.vue`, `components/GroupCard.vue`, `components/ItemCard.vue` | `cheatsheets-tool.test.ts` | auto | OK |
| 12 | Página de grupo: breadcrumb, h1, descrição, navegação `aria-current`, itens com âncora e `scroll-mt`, contagem e estado vazio | `resources/js/pages/tools/cheatsheets/Group.vue`, `components/GroupNav.vue` | `cheatsheets-group.test.ts` | auto | OK |
| 13 | Cópia trecho a trecho: check de 2 s, recado `aria-live`, fallback "copie na mão" e `aria-label` traduzido com o título | `components/ItemCard.vue`, hooks `useCopyFeedback`/`useCopyConfirmation` | `cheatsheets-tool.test.ts`, `cheatsheets-group.test.ts` | auto | OK |
| 14 | Links hub → âncora do grupo e entre grupos, montados a partir do slug do locale | `resources/js/tools/cheatsheets/lib/links.ts`, `lib/groups.ts` | testes das duas telas | auto | OK |
| 15 | Categoria `reference` (ícone `book-open`, ordem 210), dez chips e 24 cards; chip `reference` com 1 e `sql` com 5 | `resources/js/tools/{types,categories,icons}.ts` | `home.test.ts`, `tools-registry.test.ts` | auto | OK |
| 16 | Registro com 24 slugs de tool; pinos PHP e Vitest atualizados | `resources/js/tools/cheatsheets/manifest.json` | `ToolsRegistryTest`, `tools-registry.test.ts` | auto | OK |
| 17 | Todo texto visível via i18n nos cinco idiomas, sem texto fixo | `lang/*/tools.php`, `lang/*/cheatsheets.php` | `TranslationsParityTest`, testes Vitest | auto | OK |
| 18 | Meta própria por grupo em cada idioma (title, description, og:title, og:description) | `app/Support/Seo.php` | `SeoMetaTest` | auto | OK |
| 19 | OG compartilhado `og/cheatsheets.png` 1200×1200 usado no hub e nos grupos | `Seo::toolSlug()`, `php artisan seo:og-image` | `SeoMetaTest`, navegador | auto + manual | OK |
| 20 | `BreadcrumbList` ferramentas → cheatsheets → grupo no HTML | `app/Support/StructuredData.php` | `StructuredDataTest` | auto | OK |
| 21 | Sitemap com o hub e as 25 URLs de grupo, com alternates | `app/Support/Sitemap.php` | `SitemapTest` | auto | OK |
| 22 | Tool 100% no navegador: zero requisição depois de digitar/buscar | `Tool.vue`, `Group.vue` (sem `fetch`/`axios`) | navegador (performance entries) | manual | OK |
| 23 | Página de grupo fora do `ClientOnly`, SSR-safe (sem `window` no setup) | `pages/tools/cheatsheets/Group.vue` | `build:ssr`; HTML do servidor | auto + manual | OK |
| 24 | Sem migration, rota adicional fora do escopo, config sensível, dependência ou `.env` | nenhum desses arquivos mudou; `package.json` intacto | `git status`; gates | manual | OK |
| 25 | Nenhuma regressão nas 23 tools anteriores e no resto do site | suíte inteira, `types:check`, `build` | gates abaixo | auto | OK |
| 26 | Documentação da fase (ADR, aceite, ROADMAP, SPEC, CHANGELOG, glossário) | `docs/adr/ADR-183…`, `docs/acceptance/FUTURO-FASE-4.md`, `docs/ROADMAP.md`, `docs/SPEC.md`, `CHANGELOG.md`, `docs/glossario.md` | conferência manual | manual | OK |

## Resultados reais dos gates (2026-12-01)

<!-- Preenchido com a saída real dos comandos; nenhum número é estimado. -->

| Gate | Comando | Resultado |
| --- | --- | --- |
| Testes da fase (Pest) | `php artisan test --filter=Cheatsheet` | **15 testes passaram, 3.436 asserções** |
| Testes da fase (Vitest) | `npx vitest run cheatsheets-search cheatsheets-tool cheatsheets-group` | **3 arquivos, 20 testes passaram** |
| Formatação PHP | `vendor/bin/pint --parallel --test` | passou, exit 0 |
| Análise estática PHP | `vendor/bin/phpstan analyse` | **0 erros** |
| Suíte PHP | `php artisan test` | **1.872 testes, 1.870 passaram, 2 pulados, 41.196 asserções, 173,6 s**, 1 deprecação pré-existente |
| Suíte JS | `npx vitest run`, em shards com `--maxWorkers=2` | **205 arquivos, 2.395 testes, 0 falhas** — shards: 69/815, 68/804, 68/776 |
| Tipos | `npm run types:check` | exit 0 (Wayfinder + vue-tsc sem erro) |
| Formatação | `npm run format:check` | falha do baseline pré-existente (**301 arquivos**, nenhum da F4); todos os arquivos da F4 passam no `prettier --check` |
| Lint | `npm run lint:check` | **0 erros**, 2.128 avisos (classe pré-existente; os arquivos da F4 têm 2 avisos `one-component-per-file` no mock de teste) |
| Build | `npm run build` | exit 0 em 12,04 s; 4.577 módulos transformados |
| Build SSR | `npm run build:ssr` | exit 0; cliente 12,10 s e SSR 12,16 s, `bootstrap/ssr/ssr.js` com 625.530 bytes |
| Imagem OG | `php artisan seo:og-image` | `public/og/cheatsheets.png` **1200×1200** |

## Verificação no navegador (Playwright)

Verificação com o Chromium do Playwright contra o build servido local (`php artisan serve` com
`INERTIA_SSR_ENABLED=true` e o processo de SSR), URLs com o slug de locale (`/pt-br/...`); capturas em
`evidence/`.

| Verificação | Resultado observado |
| --- | --- |
| Hub com cinco cards | Cinco cards com contagem `24/24/24/24/22` e links `/pt-br/tools/cheatsheets/{grupo}`. Captura `hub-five-groups.png` |
| Busca global `rebase` → Git e `índice` → SQL | `rebase` → 1 resultado `git-rebase` (grupo Git); `índice` (com acento) → `sql-create-index` (grupo SQL); `commit` no hub → 17 itens. Capturas `hub-search-rebase.png`, `hub-search-indice.png` |
| Copiar mostra check e recado | O clique copiou o trecho (o clipboard do navegador devolveu valor) e o recado `role="status"` apareceu: «Trecho copiado»; o `aria-label` é «Copiar o trecho “Criar um índice”». Captura `hub-copiar-trecho.png` |
| Sem resultados tem estado vazio e limpar restaura o hub | `kubernetes` → «Nada corresponde a “kubernetes”. Tente outro termo.», 0 itens; limpar devolveu os 5 cards e o campo vazio. Captura `hub-sem-resultados.png` |
| Página de grupo com 20+ itens, busca local, navegação e âncora vinda do hub | `/pt-br/tools/cheatsheets/git#git-rebase` abriu com o item a 96 px do topo, 24 itens, nav com `aria-current="page"` em Git (24), breadcrumb Ferramentas → Cheatsheets → Git e título «Cheatsheet de Git: os comandos do dia a dia». A busca local `reset` → 1 item com a nota «Atenção: Destrutivo: o trabalho não commitado se perde. Use git stash antes.». Capturas `grupo-git-ancora.png`, `grupo-busca-local-nota.png` |
| Grupo desconhecido responde 404 | `/pt-br/tools/cheatsheets/nao-existe` → **404** («Página não encontrada»), sem 500 |
| Mobile (390×844) sem overflow horizontal | O conteúdo do cheatsheet cabe na largura (hub: `main` 375/375; grupo: 375/375 depois da correção D5). O cabeçalho do site ainda estoura 44 px nesse viewport, **também nas páginas fora da F4** (`sql-formatter` mede o mesmo 419 px) — pré-existente, registrado em P4. Capturas `hub-mobile-390.png`, `grupo-mobile-390.png` |
| Tema escuro | «Tema → Escuro» pôs `class="dark"` no `html`, fundo `rgb(11, 12, 15)`. Captura `hub-tema-escuro.png` |
| Cinco idiomas | Títulos por grupo: `en` «HTTP cheat sheet: methods, status codes and headers», `pt-br` «Cheatsheet de HTTP: métodos, códigos de status e cabeçalhos», `pt-pt` «Cheatsheet de HTTP: métodos, estados e cabeçalhos», `fr` «Cheatsheet HTTP : méthodes, statuts et en-têtes», `es` «Cheatsheet de HTTP: métodos, estados y cabeceras». Captura `grupo-es.png` |
| Rede: zero requisição depois de digitar/buscar | `performance.clearResourceTimings()` antes de digitar; depois da busca local no grupo e da busca global no hub, **0 entradas de recurso** (nenhum `fetch`/`xhr`/`beacon`) |
| SSR com os itens no HTML do servidor (resultado real) | Com `INERTIA_SSR_ENABLED=true` e `node bootstrap/ssr/ssr.js`, o HTML de `/pt-br/tools/cheatsheets/git` veio com `<h1>Git</h1>`, a navegação e **24** `<article data-test="cheatsheet-item">` no servidor; o hub segue em `ClientOnly` como as demais tools (cards só depois da hidratação) |
| Home e categoria | Dez chips (`all` + 9 categorias), chip «Referência» presente, 24 cards de tool (incluindo `tool-card-cheatsheets`); o chip «Referência» filtra para exatamente 1 card. Captura `home-chip-reference.png` |
| Sitemap, meta e breadcrumb | `/sitemap.xml`: 30 blocos de URL do cheatsheet — 25 de grupo + 5 do hub — com alternates; meta description própria por grupo e `og:image` `og/cheatsheets.png?v=2`; `BreadcrumbList` com Ferramentas → Cheatsheets → grupo |

## Checklist manual

Executar depois do deploy candidato (ou build local servido); marcar cada item.

1. Abrir `/{locale}/tools/cheatsheets` nos cinco idiomas: cinco cards, contagem por grupo e busca.
2. Buscar `rebase` no hub: resultados de Git (e de outros grupos quando houver), cada um com etiqueta
   do grupo e link para a âncora; buscar `índice` e `index` e conferir a normalização sem acento.
3. Copiar um trecho do resultado: o botão mostra o check e o recado aparece; conferir o texto no
   clipboard.
4. Buscar algo inexistente (`kubernetes`): estado vazio com a consulta e botão de limpar.
5. Abrir um grupo pelo card e por um resultado: breadcrumb Ferramentas → Cheatsheets → grupo, título
   e descrição próprios, navegação entre os cinco grupos com o aberto marcado.
6. Na página de grupo, filtrar pela busca local e conferir a contagem; conferir a nota nos itens
   destrutivos (ex.: `git reset --hard`).
7. Abrir `/{locale}/tools/cheatsheets/nao-existe`: 404.
8. Conferir o título da aba e a imagem OG em cada grupo (compartilhada com o hub).
9. `/sitemap.xml`: hub e 25 URLs de grupo com alternates nos cinco idiomas.
10. Mobile 390×844 nas duas telas: sem overflow horizontal; tema escuro acompanha.
11. Conferir o `data-page` do hub: `groups` com 118 itens e nenhuma string fixa; o restante do site
    não recebe o namespace `cheatsheets`.
12. As 23 tools anteriores e a home (dez chips, 24 cards) sem mudança de comportamento.

## Desvios registrados e correções

| ID | Achado | Correção |
| --- | --- | --- |
| D1 | `Tools::findForUrl()` exige os dois argumentos; `Seo` e `StructuredData` chamavam com um só e estouravam `ArgumentCountError` | Chamadas ajustadas para `Tools::findForUrl('cheatsheets', null)`; suíte afetada verde |
| D2 | Teste da nota esperava `ATENCAO:DESTRUTIVO`, mas o template separa os nós com espaço | Asserções divididas em `toContain('ATENCAO')` e `toContain('DESTRUTIVO')` |
| D3 | Fase aberta em 2026-11-30 (grill e plano) e fechada em 2026-12-01 | Datas reais registradas: ADR-183 com 2026-12-01 e referência ao grill de 2026-11-30; artefatos do grill mantêm a data de produção |
| D4 | `routes/web.php` fora da ordem de imports do Pint (`CheatsheetGroupController` depois de `CheckoutController`) | Imports reordenados; `pint --test` passou |
| D5 | A grade de itens estourava a largura no mobile (artigo a 411 px em viewport de 375) porque o item de grade não encolhia abaixo do `min-content` do `<pre>` | `min-w-0` no `article` do `ItemCard.vue`; medido de novo: artigo 343 px, `main` 375/375, zero overflow do conteúdo nas duas telas |
| D6 | Arquivos da F4 falhavam no `prettier --check` (6 arquivos) | `prettier --write` só nos arquivos da F4; o baseline de `format:check` segue com 301 arquivos pré-existentes e nenhum da F4 |

## Pendências

| ID | Pendência | Gravidade | Impacto | Evidência | Ação |
| --- | --- | --- | --- | --- | --- |
| P1 | `format:check` falha em arquivos pré-existentes, fora da F4 | baixa | nenhum; gate da fase conferido arquivo a arquivo | saída de `npm run format:check` | limpeza de formatação em task própria |
| P2 | `lint:check` mantém avisos da classe pré-existente | baixa | nenhum; 0 erros | saída de `npm run lint:check` | task própria de limpeza |
| P3 | O hub carrega os 118 itens no payload (busca global sem servidor) | baixa | alguns KB de HTML na página do hub; a página de grupo carrega só o grupo | `CheatsheetPagesTest`; navegador | reavaliar só se o payload crescer muito |
| P4 | O cabeçalho do site estoura 44 px na horizontal em 390 px de viewport | baixa | pré-existente: reproduz em `sql-formatter` (419 px de `scrollWidth`), fora da F4; o conteúdo do cheatsheet cabe na largura | medição no navegador em 390×844 | corrigir o cabeçalho em task própria |

## Deploy e rollback

- **Deploy**: caminho normal do cron (RUNBOOK §2). Não há migration, job, comando novo de worker nem
  `.env`: a fase é catálogo, conteúdo i18n, rota de leitura, telas, imagens OG e testes. O deploy
  publica os assets novos e o sitemap passa a listar as 25 URLs de grupo.
- **Dados**: nada é persistido; desinstalar a superfície não deixa resíduo em banco ou storage.
- **Rollback**: voltar a release anterior; hub e páginas de grupo somem do catálogo e do sitemap junto
  com o código. Não há estado a migrar de volta.
- **Desligar sem rollback**: não há flag; como não há estado nem dependência de servidor, o caminho é a
  release.

## Decisões não aprovadas (para o pedido)

Nenhuma decisão de produto precisou ser reaberta. As escolhas que o roadmap deixou em aberto (grupos e
profundidade, endereçamento hub + página por grupo, forma do conteúdo, busca e cópia, SEO e categoria)
foram fechadas no grill de 2026-11-30 e estão na ADR-183; o aceite não acrescentou decisão nova — a
emenda à URL plana foi aprovada no plano, antes da implementação.
