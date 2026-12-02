# Survey — Programa Futuro F4: cheatsheets

Data: 2026-11-30
Branch: `feature/futuro-fase-4`
Task: `futuro_fase_4`

## Contexto da tarefa

A F4 do Programa Futuro (ADR-179, ROADMAP v1.3) é a Onda 4 — "Referência": a tool
`cheatsheets`, de referência rápida com grupos, busca e cópia, em cinco idiomas
(en, pt_BR, pt_PT, fr, es). O ROADMAP lista o slug `cheatsheets`, porte S, sem biblioteca
candidata e sem integração externa; fora de escopo conteúdo de usuário, trechos executáveis e
acompanhamento de versão de ferramenta externa. O custo real da fase é conteúdo e tradução.

A regra fixa da ADR-179/ROADMAP §1 diz que a URL de tool é sempre plana
(`/{locale}/tools/{slug}`) e que um agrupamento só existe com hub de verdade, exigindo ADR
próprio. O grill desta sessão aprovou exatamente esse formato para o cheatsheets: hub em
`/tools/cheatsheets` + subpáginas por grupo em `/tools/cheatsheets/{grupo}`, a ser registrado
em ADR-183 como emenda datada à ADR-179.

## Decisões das rodadas de grill

### Rodada 1

| Pergunta | Resposta |
| --- | --- |
| Quais grupos na primeira entrega | Git, SQL, HTTP, Shell, Docker |
| Profundidade por grupo | 20+ itens por grupo |
| Endereçamento | Hub + página por grupo |
| Granularidade da cópia | Trecho a trecho |

### Rodada 2

| Pergunta | Resposta |
| --- | --- |
| Onde mora o conteúdo | Catálogo PHP + i18n por página |
| Anatomia do item | Título + descrição + trecho + nota |
| Hub | Cards dos grupos + busca global |
| SEO | Meta por grupo + OG da tool + BreadcrumbList |

### Rodada 3

| Pergunta | Resposta |
| --- | --- |
| Categoria | Nova categoria "Reference" |
| Renderização da página de grupo | Página dedicada com SSR |

## Relatório de fatos levantados

### Registro de tools

- 23 tools registradas hoje; maior `order` é 200 (`layout-harmonizer`). `ToolCategoryId` tem 8
  ids (`json, sql, encode, security, time, text, badges, colors`) e nenhum de referência.
- A descoberta é por `resources/js/tools/{slug}/{manifest.json,Tool.vue}`; a página genérica é
  `resources/js/pages/tools/Show.vue`, com breadcrumb "Ferramentas → tool" e a tool dentro de
  `ClientOnly`.
- Pinos do registro: `tests/Feature/Tools/ToolsRegistryTest.php` (`mvpToolSlugs()` e assert do
  sitemap, ambos com a lista dos 23 slugs), `resources/js/__tests__/tools-registry.test.ts`
  (`MVP`, `categoryOrder`, caminho de cada tool) e `resources/js/__tests__/home.test.ts` (9
  chips da home; o chip `sql` com 5 cards).
- `resources/js/tools/icons.ts` é um mapa curado nome→componente; o teste PHP lê o arquivo do
  disco e exige que todo ícone de manifesto exista nele.

### Casca e layout

- `ToolShell` é dois painéis fixos (entrada/saída) e não serve para conteúdo largo; as tools
  `share-text` e `html-color-picker` montam a própria casca. O hub do cheatsheets segue esse
  precedente.
- `resolveLayout()` em `resources/js/lib/inertiaApp.ts` dá `PublicLayout` a toda página cujo
  nome começa com `tools/`; qualquer página em `pages/tools/cheatsheets/` herda o layout
  público.

### Rotas e grupos

- ADR-116 criou o campo `group` de manifesto e a rota `/{locale}/tools/{group}/{slug}`
  (`tools.show.grouped`). Não existe landing de grupo; `ToolPageTest` pina 404 em
  `/{locale}/tools/colors`.
- Ordem das rotas em `routes/web.php`: `tools/share-text/{id}` → `tools/{group}/{slug}` →
  `tools/{slug}`. Uma rota `tools/cheatsheets/{group}` precisa ser declarada antes da rota
  agrupada para não ser capturada por ela.
- O hub usa a rota plana existente com o manifesto `cheatsheets`; não precisa de rota nova.

### SSR e Inertia

- SSR implementado e ligado em produção (`config/inertia.php`, `INERTIA_SSR_ENABLED`, build
  `--ssr`, supervisor no deploy, fallback gracioso); desligado localmente.
- `tools/Show.vue` envolve a tool em `ClientOnly`, então o conteúdo de tools não é SSR'd. Uma
  página de grupo dedicada, fora do ClientOnly, entrega título, descrição e itens no HTML do
  servidor — requisito de "páginas de referência indexáveis".

### i18n

- `config/locales.php` define `namespaces`, e `HandleInertiaRequests::translations()` envia
  todos eles em toda página Inertia. Um namespace `cheatsheets` com 100+ itens inflaria o
  payload de todo o site; por isso o conteúdo não entra na lista de namespaces.
- `TranslationsParityTest` compara os namespaces configurados mais os especiais `mail`,
  `passwords` e `validation`; exigir paridade do `cheatsheets` é adicioná-lo a essa lista
  especial. `trans()` no servidor funciona independentemente da exposição.
- O teste de escaping (`@` e `|`) percorre só os namespaces configurados; o conteúdo do
  cheatsheets chega como prop e é exibido por interpolação simples, sem `$t`.

### SEO, sitemap e imagem social

- `Seo::pageMeta()` despacha por nome de rota; `Seo::toolSlug()` cobre `tools.show`,
  `tools.show.grouped` e os sistemas de cores. Canonical/hreflang são montados a partir do nome
  da rota e dos parâmetros.
- `Sitemap::urls()` parte de `PAGES` e de `Tools::available()`; `entries($name, $params)` monta
  as 5 variantes de idioma com alternates e x-default.
- `StructuredData` também despacha por rota (home → Organization/WebSite; tools →
  SoftwareApplication + BreadcrumbList).
- `php artisan seo:og-image` gera `public/og/{slug}.png` 1200×1200 por tool disponível.

### Busca e cópia

- `normalize()` é exportado de `resources/js/tools/search.ts` (NFD, sem diacríticos,
  minúsculas) e já é usado pela busca de tools.
- `useCopyFeedback()` (recado global, fallback "copie na mão") e `useCopyConfirmation()` (check
  de 2 s no botão) estão prontos em `resources/js/composables/`.

### Build e ferramentas

- Wayfinder gera `resources/js/routes`, `actions` e `wayfinder` no build; os diretórios são
  gitignored. `apiDocs`/`badgeforgeDocs` montam URLs à mão via `useRoutes().localeSlug`, padrão
  aceito para a página de grupo.
- `@lucide/vue` instalado exporta `BookOpen` e os ícones de grupo (`GitBranch`, `Database`,
  `Globe`, `Terminal`, `Container`), hoje não usados.
