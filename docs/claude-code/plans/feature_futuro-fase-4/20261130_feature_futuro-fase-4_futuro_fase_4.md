# Programa Futuro — F4: Cheatsheets (hub + páginas por grupo)

## Context

A F4 do Programa Futuro (ADR-179) é a Onda 4 — "Referência", porte S: a tool `cheatsheets`, de
referência rápida com grupos, busca e cópia, em cinco idiomas. Não existe nada dela no código hoje
(só a linha do ROADMAP). O custo real da fase é **conteúdo e tradução**, não motor: não há parser,
worker, dependência nova nem migration.

O grill desta sessão fechou uma decisão que **emenda a regra de URL plana da ADR-179**: o hub fica em
`/{locale}/tools/cheatsheets` e cada grupo ganha uma página própria em
`/{locale}/tools/cheatsheets/{grupo}` — páginas de referência indexáveis de verdade. A emenda precisa
ser registrada em ADR próprio (ADR-183), como o ROADMAP §6 exige para decisões fixas. A branch atual
já é `feature/futuro-fase-4`; a árvore está limpa (só os relatórios do gitpr da F3, pré-existentes).
Data: 2026-11-30. Nada de commit, push ou deploy: o usuário revisa e commita pelo gitpr.

## Decisões fechadas no grill (2026-11-30, três rodadas)

| Tema | Decisão |
| --- | --- |
| Grupos | Cinco: `git`, `sql`, `http`, `shell`, `docker` |
| Profundidade | 20+ itens por grupo (piso de 20; alvo 20–24, ~100–120 itens) |
| Endereçamento | Hub + **uma página por grupo** em `/{locale}/tools/cheatsheets/{grupo}`; âncoras por item (`#item-id`); exceção à URL plana registrada na ADR-183 |
| Cópia | Trecho a trecho, com check no botão e recado na tela; sem copiar grupo inteiro |
| Conteúdo | Catálogo PHP único (ids + trechos) + `lang/{locale}/cheatsheets.php` (títulos, descrições, palavras-chave, notas, meta por grupo); entregue só nas páginas de cheatsheets via ToolProps/controller (ADR-043). Não entra em `config('locales.namespaces')` |
| Item | Título, descrição de uma linha, trecho em bloco de código, palavras-chave para busca e nota opcional (comandos destrutivos) |
| Hub/busca | Hub com cards dos 5 grupos + busca global (resultados com badge do grupo, trecho e copiar); página de grupo com intro, busca local, lista completa e navegação entre grupos |
| SEO | Title/description próprios por grupo em cada idioma; OG compartilhado (`og/cheatsheets.png`); BreadcrumbList (ferramentas → cheatsheets → grupo); 25 URLs de grupo no sitemap |
| Renderização | Página de grupo dedicada, **fora do ClientOnly**, SSR-safe: título, descrição e itens saem no HTML do servidor |
| Categoria | Nova categoria `reference` (chip próprio, ícone `book-open`, order 210); a home passa a ter 10 chips |

## Fatos do levantamento

- **Registro**: 23 tools, maior `order` 200; `ToolCategoryId` tem 8 ids e nenhum é referência. Pinos em
  `tests/Feature/Tools/ToolsRegistryTest.php` (`mvpToolSlugs()` + sitemap) e
  `resources/js/__tests__/tools-registry.test.ts` (`MVP`, `categoryOrder`); a home pina 9 chips
  (`resources/js/__tests__/home.test.ts`) e o chip `sql` com 5 cards.
- **Casca**: `ToolShell` é dois painéis fixos; tools de conteúdo largo (share-text, html-color-picker)
  **não** o usam. O hub do cheatsheets segue o precedente do `share-text/Tool.vue` (div própria,
  `max-w`), não o ToolShell.
- **Grupos/URLs**: ADR-116 criou `group` de manifesto e `/{locale}/tools/{group}/{slug}`; não existe
  landing de grupo (teste `ToolPageTest` pina 404 em `/tools/colors`). Rotas em `routes/web.php`, nesta
  ordem: `tools/share-text/{id}` → `tools/{group}/{slug}` → `tools/{slug}`. Uma rota
  `tools/cheatsheets/{group}` precisa ser registrada **antes** da rota agrupada, como o share-text.
  O hub usa a rota plana existente (`tools/{slug}` com o manifesto `cheatsheets`), sem rota nova.
- **SSR**: ligado em produção (`config/inertia.php`, RUNBOOK, deploy com supervisor) e desligado no dev.
  `tools/Show.vue` põe a tool dentro de `ClientOnly` de propósito; `resolveLayout` dá `PublicLayout` a
  qualquer página cujo nome comece com `tools/`. Logo, `pages/tools/cheatsheets/Group.vue` herda o
  layout público e pode ser renderizada no servidor.
- **i18n**: `HandleInertiaRequests::translations()` envia **todos** os namespaces de
  `config('locales.namespaces')` em toda página. `TranslationsParityTest` testa essa lista **mais**
  `mail`, `passwords`, `validation` (special-case). Adicionar `cheatsheets` só ao special-case dá
  paridade e `trans()` no servidor **sem** mandar o conteúdo ao site inteiro; ele chega via props
  apenas nas páginas da tool. `trans()` funciona independentemente da lista.
- **SEO**: `Seo::pageMeta` despacha por **nome de rota**; `Seo::toolSlug` só cobre `tools.show` /
  `tools.show.grouped`; `Sitemap::entries($name, $params)` monta as 5 variantes + alternates;
  `StructuredData` também despacha por nome de rota. Testes: `SeoMetaTest`, `SitemapTest`,
  `StructuredDataTest`, `ToolsRegistryTest`, `TranslationsParityTest`.
- **OG**: `php artisan seo:og-image` gera `public/og/{slug}.png` 1200×1200 para cada tool `available`.
- **Links**: `useRoutes().localeSlug` é o padrão; `apiDocs`/`badgeforgeDocs` montam a URL à mão.
  Wayfinder gera `resources/js/routes` no build, mas o diretório é gitignored — caminho manual é
  aceitável e evita acoplar a página ao gerador.
- **Busca/cópia**: `normalize()` (NFD, sem acento) é exportado de `@/tools/search`; `useCopyFeedback`
  (recado + fallback "copie na mão") e `useCopyConfirmation` (check de 2 s no botão) já existem.
- **Ícones**: `@lucide/vue` instalado exporta `BookOpen`, `GitBranch`, `Database`, `Globe`, `Terminal`,
  `Container`; `resources/js/tools/icons.ts` mantém o mapa curado dos manifests e o teste PHP o lê.

## Entregáveis e arquivos

### 1. Catálogo e conteúdo no servidor

- `app/Support/Cheatsheets/CheatsheetCatalog.php` — fonte única dos grupos (`git`, `sql`, `http`,
  `shell`, `docker`, nesta ordem) e dos itens: `id` (kebab-case, único global, vira âncora),
  `snippet` (texto puro, uma fonte só — não se repete por idioma). Accessors tipados:
  `groups(): list<string>`, `hasGroup()`, `items(string $group): list<array{id: string, snippet: string}>`,
  `count(string $group): int`, `total(): int`. 20 itens por grupo no mínimo (~100).
- `app/Support/Cheatsheets/CheatsheetContent.php` — monta o payload traduzido para a página ativa:
  `hub(): array{groups: list<group>}` e `group(string $group): array{group: group, groups: nav}`.
  Cada grupo: `id`, `title`, `description`, `items[]` com `id`, `title`, `description`, `keywords`,
  `snippet`, `note` opcional (via `Lang::has`); `nav` com `id`, `title`, `count`. Tudo por `trans()`.
- `app/Http/Controllers/CheatsheetGroupController.php` — invokable; valida o grupo no catálogo (404 se
  não existir) e renderiza `tools/cheatsheets/Group` com `group` + `groups`.
- `routes/web.php` — `Route::get('tools/cheatsheets/{group}', CheatsheetGroupController::class)
  ->where('group', '[a-z][a-z0-9-]*')->name('tools.cheatsheets.group');` **antes** de
  `tools/{group}/{slug}`.
- `app/Support/ToolProps.php` — caso `'cheatsheets' => (object) ['groups' => CheatsheetContent::hub()]`
  (hub só; a página de grupo usa o controller).
- `lang/{en,pt_BR,pt_PT,fr,es}/cheatsheets.php` — conteúdo (não exposto em
  `config('locales.namespaces')`):
  `groups.<id>.title|description|meta.title|meta.description`,
  `groups.<id>.items.<item-id>.title|description|keywords` (+ `note` opcional, presente apenas onde
  cabe aviso). Paridade de chaves entre os 5 idiomas pelo `TranslationsParityTest` (adicionar
  `'cheatsheets'` ao special-case de `allTranslatedNamespaces()`), sem entrar no payload global.
- `tests/Feature/Cheatsheets/CheatsheetCatalogTest.php` — invariantes: grupos exatos e na ordem; ≥20
  itens por grupo; ids únicos e no formato; trechos não vazios e sem espaço à direita; todo item tem
  título/descrição/palavras-chave nos 5 idiomas; toda chave de item nos lang files corresponde a um
  item do catálogo (sem órfãs); `cheatsheets` **não** está em `config('locales.namespaces')`.
- `tests/Feature/Cheatsheets/CheatsheetPagesTest.php` — hub 200 nos 5 idiomas com 5 grupos em
  `toolProps`; cada grupo 200 nos 5 idiomas com os itens; grupo desconhecido 404; a rota de grupo
  vence a rota agrupada de tools; a página não é noindex.

### 2. Frontend

- `resources/js/tools/cheatsheets/manifest.json` — `available`, `reference`, `book-open`, order 210,
  keywords `cheatsheet, reference, git, sql, http, shell, docker, commands`.
- `resources/js/tools/cheatsheets/Tool.vue` — **hub**, casca própria (sem ToolShell): busca global,
  grade de cards (5 grupos, título, descrição, contagem, ícone) e, com consulta, lista de resultados
  com badge do grupo, trecho e copiar; recado `aria-live`; links para as páginas de grupo com âncora
  do item. Recebe `groups` por prop (ToolProps). Sem requisição ao servidor.
- `resources/js/tools/cheatsheets/lib/types.ts` — `CheatItem`, `CheatGroup`, `CheatGroupNav`,
  `CheatMatch`.
- `resources/js/tools/cheatsheets/lib/search.ts` — reusa `normalize` de `@/tools/search`; tokens AND;
  ranqueia título-prefixo > título > palavras-chave > descrição > trecho; helper de filtro por grupo;
  consulta vazia = lista inteira.
- `resources/js/tools/cheatsheets/lib/links.ts` — `groupPath(localeSlug, id)` e `itemHref` (âncora).
- `resources/js/tools/cheatsheets/components/ItemCard.vue` — `<article :id>` com `<h3>`, descrição,
  `<pre><code tabindex="0">`, nota opcional (ícone de atenção), botão de copiar com
  `useCopyConfirmation`, `aria-label` traduzido com o título; variante com link para o grupo/âncora.
- `resources/js/tools/cheatsheets/components/GroupCard.vue` e `GroupNav.vue` — card do hub e chips de
  navegação entre grupos (`aria-current="page"`).
- `resources/js/pages/tools/cheatsheets/Group.vue` — página **SSR-safe** (sem `window` no setup):
  `<PageHead />`, breadcrumb (Ferramentas → Cheatsheets → grupo), header da página, `GroupNav`, busca
  local, lista de `ItemCard` com âncoras, contagem e estado vazio; `PublicLayout` pelo prefixo
  `tools/` do `resolveLayout`.
- Categoria: `resources/js/tools/types.ts` (`'reference'`), `resources/js/tools/categories.ts`
  (`{ id: 'reference', icon: 'book-open' }` depois de `text`), `resources/js/tools/icons.ts`
  (`BookOpen` + chave `book-open`).
- i18n de casca em `lang/*/tools.php`: `tools.categories.reference` e bloco `tools.cheatsheets`
  (name, description, keywords, intro, busca, contagem, sem resultados, copiar item, nota, nav,
  hub). Ações genéricas reusam `tools.ui.*`; nenhum texto fixo.

### 3. SEO, registro e sitemap

- `Seo::pageMeta` — caso `'tools.cheatsheets.group'` lendo
  `cheatsheets.groups.<grupo>.meta.title|description` (guarda de grupo inválido).
- `Seo::toolSlug` — mapear a rota de grupo para `cheatsheets` (OG compartilhado). Canonical/hreflang
  continuam automáticos (troca só o primeiro segmento).
- `StructuredData` — caso `'tools.cheatsheets.group'` com `BreadcrumbList` (ferramentas → cheatsheets
  → grupo).
- `Sitemap::urls()` — após as tools, uma entrada por grupo via
  `entries('tools.cheatsheets.group', ['group' => $id])` (25 URLs); o hub entra sozinho por
  `Tools::available()`.
- `php artisan seo:og-image` → `public/og/cheatsheets.png` 1200×1200.
- Pinos: `mvpToolSlugs()`/`Sitemap` PHP com 24 slugs; `MVP`/`categoryOrder` no Vitest; home com 10
  chips e 24 cards (o chip `sql` continua 5).

### 4. Testes Vitest (`resources/js/__tests__/`)

| Arquivo | Cobre |
| --- | --- |
| `cheatsheets-search.test.ts` | normalização, AND de tokens, ranking, acento, busca por trecho, vazio |
| `cheatsheets-tool.test.ts` | hub: 5 cards/links, busca global com badge do grupo, copiar (sucesso e fallback), sem resultados, contagem, i18n |
| `cheatsheets-group.test.ts` | página: header, breadcrumb, nav, 20+ itens, âncoras, busca local, copiar, nota, estado vazio |
| `tools-registry.test.ts` | atualizado: 24 slugs, `reference`, ícone |
| `home.test.ts` | atualizado: 10 chips, 24 cards, chip `sql` com 5 |

Padrão F1–F3: `createI18nInstance()` + `applyTranslations`, clipboard redefinido, props fixas, sem
worker (nenhum caminho grande).

### 5. Documentação

- `docs/adr/ADR-183-futuro-fase-4-cheatsheets.md` — contexto, decisão (5 grupos/20+, hub + subpáginas
  por grupo, catálogo PHP + i18n por página, busca/cópia, SEO, categoria `reference`), **emenda
  explícita à ADR-179**: a URL plana deixa de valer apenas para as subpáginas de grupo do
  cheatsheets, com o porquê; consequências (25 URLs, 24 tools, payload); alternativas descartadas
  (página única com âncoras, `?grupo=`, namespace i18n global, módulos TS por idioma, OG por grupo).
- `docs/acceptance/FUTURO-FASE-4.md` — matriz requisito → implementação → teste, gates reais,
  evidência de navegador, checklist de i18n/SEO/registro, desvios, pendências, deploy/rollback (sem
  migration).
- `docs/ROADMAP.md` — F4 `concluída em 2026-11-30 ([aceite](…))`; `Versão: 1.4`; linha de revisão;
  emenda datada na regra de URL plana (§1) e na subseção F4 (§3.3) apontando a ADR-183.
- `docs/SPEC.md` §5/§9 — frase da F4 no padrão das fases anteriores.
- `CHANGELOG.md` — `## Programa Futuro F4: cheatsheets - 2026-11-30`.
- `docs/glossario.md` — `Cheatsheet`, `Grupo de cheatsheet` (distinto de `Grupo de tool`), `Trecho`
  de referência (ADR-183), no estilo sem acento do arquivo.
- Artefatos do grill (salvos na Etapa 0, porque o plan mode só permite editar este plano):
  `docs/survey/20261130_futuro_fase_4_surveyfacts.md` e
  `docs/plans/feature_futuro-fase-4/20261130_futuro_fase_4_plansfacts.md`; cópia em
  `docs/claude-code/plans/feature_futuro-fase-4/20261130_feature_futuro-fase-4_futuro_fase_4.md`;
  relatório em `docs/claude-code/reports/feature_futuro-fase-4/20261130_feature_futuro-fase-4_futuro_fase_4.md`
  com capturas em `evidence/`.

## Etapas

| # | Conteúdo | Verificação |
| --- | --- | --- |
| 0 | Confirmar `feature/futuro-fase-4`; salvar surveyfacts, plansfacts e cópia do plano; baseline dos gates | `git branch --show-current`; arquivos no lugar |
| 1 | Catálogo, serviço de conteúdo, rota/controller, ToolProps, página de grupo vazia + testes de estrutura | `php artisan test --filter=Cheatsheet` |
| 2 | Conteúdo dos 5 grupos (20+ cada) + traduções nos 5 idiomas (etapa mais longa) | `CheatsheetCatalogTest` verde |
| 3 | Hub: Tool.vue, busca, cards, item/copiar + testes Vitest | `npx vitest run cheatsheets-tool cheatsheets-search` |
| 4 | Página de grupo: breadcrumb, nav, âncoras, busca local + testes | `npx vitest run cheatsheets-group` |
| 5 | Categoria `reference`, registro, i18n de casca, SEO/Sitemap/StructuredData, OG | `php artisan test --filter='ToolsRegistry|Sitemap|SeoMeta|StructuredData'`; `npx vitest run tools-registry home` |
| 6 | ADR-183, aceite, ROADMAP/SPEC/CHANGELOG/glossário | links, datas e emenda conferidos |
| 7 | Gates finais, evidência no navegador (incl. SSR), relatório e parada | resultados reais no aceite/relatório |

## Verificação

1. **Conteúdo**: ≥20 itens por grupo, 100+ no total, ids únicos, trechos de uma fonte só, títulos e
   descrições não vazios nos 5 idiomas; nenhuma chave órfã.
2. **Gates**: `composer test` (Pint/PHPStan; suite Pest via `php artisan test`, ciente do timeout de
   300 s), Vitest em shards com `--maxWorkers=2`, `npm run types:check`, `npm run format:check`
   (baseline pré-existente; nenhum arquivo da F4 na lista), `npm run lint:check` (0 erros),
   `npm run build` e `npm run build:ssr`, `php artisan seo:og-image`.
3. **Navegador (Playwright, build servido)**: hub com 5 cards; busca global por `rebase` acha Git e
   por `índice`/`index` acha SQL; copiar mostra check e recado; sem resultados tem estado vazio;
   página de grupo com 20+ itens, busca local, navegação entre grupos, âncora vinda do hub; grupo
   desconhecido 404; mobile 390×844 sem overflow; tema escuro; os 5 idiomas; zero requisição não
   estática depois de digitar/buscar.
4. **SSR**: com `INERTIA_SSR_ENABLED=true` e o processo de SSR local, a página de grupo sai com os
   itens no HTML do servidor (senão o aceite registra o resultado real, sem inventar).
5. **SEO**: `/sitemap.xml` com hub + 25 URLs de grupo e alternates; meta própria por grupo nos 5
   idiomas; OG `cheatsheets.png` 1200×1200 usado no hub e nos grupos; BreadcrumbList no HTML;
   `SeoMetaTest`, `SitemapTest`, `StructuredDataTest` verdes.
6. **Escopo de git**: catálogo/serviço/controller/rota, tool, página, categoria, i18n, testes, OG e
   docs — sem migration, dependência, config sensível ou requisição de servidor a partir da tool.
7. **Parada**: sem commit, push ou deploy; o usuário revisa e commita pelo gitpr.

## Riscos

- **Volume/deriva de conteúdo**: 100+ itens × 5 idiomas. Os testes de invariante (ids, chaves
  completas, sem órfãs, trecho de fonte única) são a trava; traduzir sem mudar ids.
- **Rota de grupo x rota agrupada**: registrar antes de `tools/{group}/{slug}` e cobrir com teste
  (grupo válido 200, inválido 404, tools agrupadas existentes intactas).
- **Payload global**: `cheatsheets` fica fora de `config('locales.namespaces')`; um teste impede o
  reexpoio acidental. O conteúdo chega só no `data-page` das páginas de cheatsheets.
- **SSR**: componentes sem `window` no setup; `useCopyFeedback`/`useCopyConfirmation` só tocam o
  navegador dentro dos handlers. `build:ssr` é gate.
- **Paridade i18n**: adicionar `cheatsheets` ao special-case do `TranslationsParityTest`; não expor.
- **PHPStan**: arrays do catálogo e do payload têm shapes anotados; o controller devolve 404 antes de
  montar o conteúdo.
- **SitemapTest** acessa toda URL listada: a rota de grupo precisa responder 200 nos 5 idiomas e falhar
  fechado (404) para grupo inválido, nunca 500.
- **Home/registro**: 24 slugs, 10 chips, `categoryOrder` com `reference`; atualizar os pinos PHP e
  Vitest na mesma etapa.
- **Âncoras**: ids estáveis e únicos; `scroll-mt` para o header; links do hub apontam para o grupo.
- **Sem dependência nova**: busca é própria e normaliza com `normalize` existente. Qualquer
  necessidade de pacote para a fase volta ao usuário.
- **ADR**: sem a emenda explícita na ADR-183, o ROADMAP continua contradizendo a rota nova; a emenda é
  parte do aceite, não um detalhe de documentação.
