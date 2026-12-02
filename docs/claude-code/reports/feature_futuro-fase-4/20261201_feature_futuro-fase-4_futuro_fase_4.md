# Relatório — Programa Futuro F4: cheatsheets

- **Branch**: `feature/futuro-fase-4`
- **Data**: 2026-12-01 (grill e plano em 2026-11-30)
- **Fase**: F4 do Programa Futuro (Onda 4 "Referência", porte S) — tool `cheatsheets`
- **Status**: implementada, gates executados e evidência de navegador colhida; **sem commit, push ou deploy**
  (o usuário revisa e commita pelo gitpr)
- **Decisão estruturante**: ADR-183, com emenda datada à regra de URL plana da ADR-179

## Contexto e decisões

O roadmap deixava em aberto grupos, profundidade, endereçamento, forma do conteúdo, busca e o que é
indexável. O grill de 2026-11-30 (três rodadas, registrado em
`docs/survey/20261130_futuro_fase_4_surveyfacts.md`) fechou:

- cinco grupos — `git`, `sql`, `http`, `shell`, `docker` — com piso de 20 itens (entregue: 24/24/24/24/22,
  **118** no total);
- hub plano em `/{locale}/tools/cheatsheets` e **uma página por grupo** em
  `/{locale}/tools/cheatsheets/{grupo}`, SSR-safe, com âncoras por item — a exceção à URL plana da
  ADR-179 foi registrada como emenda datada (ADR-183);
- conteúdo: catálogo PHP único (ids + trechos, fonte única) e `lang/{locale}/cheatsheets.php`
  (títulos, descrições, palavras-chave, notas e meta), entregue só nas páginas da tool — o namespace
  **não** entra em `config('locales.namespaces')`;
- busca 100% no navegador (`normalize`, tokens AND, ranking e empate estável) e cópia trecho a trecho
  com check de 2 s, recado `aria-live` e fallback "copie na mão";
- SEO: meta própria por grupo, OG compartilhado, `BreadcrumbList` e 25 URLs de grupo no sitemap;
- categoria nova `reference` (home com dez chips e 24 cards).

## Entregas

### Servidor

- `app/Support/Cheatsheets/CheatsheetCatalog.php` — grupos e itens (id, trecho), contagem e total.
- `app/Support/Cheatsheets/CheatsheetContent.php` — `hub()` (cinco grupos com todos os itens) e
  `group($g)` (grupo + navegação), tudo por `trans()`.
- `app/Http/Controllers/CheatsheetGroupController.php` e rota `tools.cheatsheets.group`
  (`/{locale}/tools/cheatsheets/{group}`), registrada **antes** de `tools/{group}/{slug}`; grupo
  desconhecido 404.
- `app/Support/ToolProps.php` — hub recebe `groups` por prop.
- `lang/{en,pt_BR,pt_PT,fr,es}/cheatsheets.php` — conteúdo completo nos cinco idiomas.
- `Seo.php`, `Sitemap.php`, `StructuredData.php` — meta por grupo, OG compartilhado, BreadcrumbList e
  entradas de sitemap; `public/og/cheatsheets.png` 1200×1200 regenerado por `seo:og-image`.

### Cliente

- `resources/js/tools/cheatsheets/Tool.vue` — hub: busca global, cards dos grupos, resultados com
  etiqueta do grupo, contagem, vazio, limpar e copiar.
- `components/{ItemCard,GroupCard,GroupNav}.vue` — item com âncora, `<pre><code>` e cópia; card de
  grupo; navegação com `aria-current`.
- `lib/{types,search,links,groups}.ts` — tipos, busca ranqueada, montagem de URLs e ícones.
- `resources/js/pages/tools/cheatsheets/Group.vue` — página de grupo fora do `ClientOnly`, sem
  `window` no setup (SSR-safe): breadcrumb, header, nav, busca local, itens e estado vazio.
- Categoria `reference` em `types.ts`/`categories.ts`/`icons.ts`; pins PHP e Vitest atualizados.

### Testes e documentação

- Pest: `tests/Feature/Cheatsheets/{CheatsheetCatalogTest,CheatsheetPagesTest}.php`, além de
  `ToolsRegistryTest`, `TranslationsParityTest`, `SitemapTest`, `SeoMetaTest` e `StructuredDataTest`
  atualizados/estendidos.
- Vitest: `cheatsheets-search.test.ts`, `cheatsheets-tool.test.ts`, `cheatsheets-group.test.ts`;
  `home.test.ts` e `tools-registry.test.ts` atualizados.
- `docs/adr/ADR-183-futuro-fase-4-cheatsheets.md`, `docs/acceptance/FUTURO-FASE-4.md`,
  `docs/ROADMAP.md` (1.4), `docs/SPEC.md` (§5/§9), `CHANGELOG.md` e `docs/glossario.md`
  (`Cheatsheet`, `Grupo de cheatsheet`, `Trecho`).

## Gates (resultados reais, 2026-12-01)

| Gate | Comando | Resultado |
| --- | --- | --- |
| Testes da fase (Pest) | `php artisan test --filter=Cheatsheet` | 15 testes passaram, 3.436 asserções |
| Testes da fase (Vitest) | `npx vitest run cheatsheets-search cheatsheets-tool cheatsheets-group --maxWorkers=2` | 3 arquivos, 20 testes passaram |
| Formatação PHP | `vendor/bin/pint --parallel --test` | passou |
| Análise estática | `vendor/bin/phpstan analyse --no-progress` | 0 erros |
| Suíte PHP | `php artisan test` | 1.872 testes, 1.870 passaram, 2 pulados, 41.196 asserções, 173,6 s, 1 deprecação pré-existente |
| Suíte JS | `npx vitest run --maxWorkers=2 --shard=1/3` (e 2/3, 3/3) | 205 arquivos, 2.395 testes, 0 falhas (69/815, 68/804, 68/776) |
| Tipos | `npm run types:check` | exit 0 (Wayfinder + vue-tsc) |
| Formatação | `npm run format:check` | baseline pré-existente: 301 arquivos, **nenhum da F4**; arquivos da F4 limpos no `prettier --check` |
| Lint | `npm run lint:check` | 0 erros, 2.128 avisos (classe pré-existente) |
| Build | `npm run build` | exit 0, 12,04 s, 4.577 módulos |
| Build SSR | `npm run build:ssr` | exit 0; cliente 12,10 s, SSR 12,16 s |
| Imagem OG | `php artisan seo:og-image` | `public/og/cheatsheets.png` 1200×1200 |

Observação: a regra de indentação do ESLint e a formatação do Prettier divergem nos templates Vue; o
projeto trata Prettier como formatação e ESLint com avisos. Os arquivos da F4 ficaram formatados pelo
Prettier e mantêm só 2 avisos `one-component-per-file` no mock de teste.

## Evidência no navegador (Playwright)

Build servido com `php artisan serve` e `INERTIA_SSR_ENABLED=true`, com `node bootstrap/ssr/ssr.js`.
Capturas em `docs/claude-code/reports/feature_futuro-fase-4/evidence/`:

- `hub-five-groups.png` — cinco cards com `24/24/24/24/22`.
- `hub-search-rebase.png` — `rebase` → `git-rebase` (Git); `hub-search-indice.png` — `índice`
  (com acento) → `sql-create-index` (SQL).
- `hub-copiar-trecho.png` — cópia do trecho, recado «Trecho copiado» e `aria-label` traduzido.
- `hub-sem-resultados.png` — `kubernetes` → estado vazio; limpar devolveu os 5 cards.
- `grupo-git-ancora.png` — `/git#git-rebase` abriu no item (96 px do topo), 24 itens, nav com
  `aria-current`, breadcrumb e título próprios.
- `grupo-busca-local-nota.png` — busca local `reset` → 1 item, nota «Atenção: Destrutivo…».
- `hub-mobile-390.png`, `grupo-mobile-390.png` — 390×844 sem overflow do conteúdo (hub e grupo
  medem 375/375 no `main`).
- `hub-tema-escuro.png` — `class="dark"` no `html`, fundo `rgb(11, 12, 15)`.
- `grupo-es.png` — página em espanhol; os cinco idiomas foram conferidos pelo título próprio.
- `home-chip-reference.png` — dez chips, chip «Referência» filtra exatamente 1 card.

Outras verificações:

- grupo desconhecido (`nao-existe`) → **404**, sem 500;
- **zero requisições** depois de digitar na busca do hub e na busca local do grupo (`performance`
  zerado antes; 0 entradas de recurso);
- **SSR**: HTML de `/pt-br/tools/cheatsheets/git` veio com `<h1>Git</h1>`, a navegação e 24
  `<article data-test="cheatsheet-item">` renderizados no servidor; o hub segue em `ClientOnly` como as
  demais tools;
- `/sitemap.xml`: 30 blocos de URL do cheatsheet (25 de grupo + 5 do hub), com alternates; meta
  description própria, `og:image` `og/cheatsheets.png?v=2` e `BreadcrumbList` com 3 itens;
- home com 10 chips e 24 cards, incluindo `tool-card-cheatsheets`.

## Desvios e correções

| ID | Achado | Correção |
| --- | --- | --- |
| D1 | `Tools::findForUrl()` exige dois argumentos; `Seo`/`StructuredData` chamavam com um e estouravam | `Tools::findForUrl('cheatsheets', null)` nas duas chamadas |
| D2 | Teste da nota esperava texto sem o espaço do template | Asserções separadas em `ATENCAO` e `DESTRUTIVO` |
| D3 | Grill/plano de 2026-11-30 e fechamento em 2026-12-01 | Datas reais registradas; artefatos do grill mantêm a data de produção |
| D4 | `routes/web.php` fora da ordem de imports do Pint | Imports reordenados; `pint --test` passou |
| D5 | Grade de itens estourava a largura no mobile (artigo 411 px em viewport 375) por item de grade sem `min-w-0` | `min-w-0` no `article` do `ItemCard.vue`; medido de novo: artigo 343 px e conteúdo 375/375 |
| D6 | 6 arquivos da F4 falhavam no `prettier --check` | `prettier --write` só nos arquivos da F4; baseline de 301 arquivos intocado |

## Pendências

| ID | Pendência | Gravidade | Ação |
| --- | --- | --- | --- |
| P1 | `format:check` falha em 301 arquivos pré-existentes, fora da F4 | baixa | limpeza em task própria |
| P2 | `lint:check` mantém 2.128 avisos da classe pré-existente | baixa | task própria de limpeza |
| P3 | Hub carrega os 118 itens no payload (busca global sem servidor) | baixa | reavaliar só se crescer muito |
| P4 | Cabeçalho do site estoura 44 px na horizontal em 390 px (reproduz em `sql-formatter`, fora da F4) | baixa | corrigir o cabeçalho em task própria |

## Deploy e rollback

- Sem migration, sem job, sem comando de worker e sem `.env`: a fase é catálogo, conteúdo i18n, rota
  de leitura, telas, imagens OG e testes. O deploy do cron publica os assets novos e o sitemap passa a
  listar as 25 URLs de grupo.
- Nada é persistido; o rollback é voltar a release anterior — hub e páginas de grupo somem junto com o
  código, sem estado a migrar.

## Git

Nada foi commitado, empurrado ou implantado. O `git status` tem só os arquivos da F4 e os artefatos do
grill/plano/relatório; `package.json` e `composer.json` não mudaram. O próximo passo é a revisão do
usuário e o commit/PR pelo gitpr.
