# Plano de execução — Programa Futuro F4: cheatsheets

Data do grill: 2026-11-30
Branch: `feature/futuro-fase-4`
Task: `futuro_fase_4`

## Objetivo

Entregar a F4 do Programa Futuro: a tool `cheatsheets` com cinco grupos (Git, SQL, HTTP, Shell,
Docker), 20+ itens por grupo, busca local e global, cópia trecho a trecho e conteúdo nos cinco
idiomas. Hub em `/{locale}/tools/cheatsheets`; cada grupo com página própria indexável em
`/{locale}/tools/cheatsheets/{grupo}` (exceção à URL plana da ADR-179, registrada na ADR-183).

## Decisões

1. Cinco grupos, 20+ itens cada (piso 20; alvo ~100–120 no total).
2. Hub + uma página por grupo, com âncoras por item (`#item-id`).
3. Cópia trecho a trecho, com check no botão e recado na tela.
4. Conteúdo em catálogo PHP único (ids + trechos, fonte única) + `lang/{locale}/cheatsheets.php`
   (títulos, descrições, palavras-chave, notas e meta por grupo), entregue só nas páginas da tool
   via ToolProps/controller. Fora de `config('locales.namespaces')`.
5. Item: título, descrição de uma linha, trecho em bloco de código, palavras-chave e nota
   opcional para comandos destrutivos.
6. Hub com cards dos grupos e busca global; página de grupo com intro, busca local, lista
   completa e navegação entre grupos.
7. SEO por grupo (title/description), OG compartilhado (`og/cheatsheets.png`), BreadcrumbList e
   25 URLs de grupo no sitemap.
8. Página de grupo dedicada, fora do ClientOnly, SSR-safe.
9. Nova categoria `reference` (order 210, ícone `book-open`); home com 10 chips.

## Etapas

| # | Conteúdo | Verificação |
| --- | --- | --- |
| 0 | Salvar surveyfacts/plansfacts e cópia do plano | arquivos no lugar |
| 1 | Catálogo PHP com os 5 grupos e 100+ itens (ids + trechos) | testes de invariante |
| 2 | Traduções `cheatsheets` nos 5 idiomas | `CheatsheetCatalogTest` |
| 3 | Serviço de conteúdo, rota/controller, ToolProps, página de grupo base, testes PHP | `CheatsheetPagesTest` |
| 4 | Hub: Tool.vue, busca global, cards, item/copiar, manifest | Vitest do hub |
| 5 | Página de grupo: breadcrumb, nav, âncoras, busca local | Vitest da página |
| 6 | Categoria `reference`, registro, i18n de casca, SEO/Sitemap/StructuredData, OG | testes de registro/SEO |
| 7 | ADR-183, aceite, ROADMAP/SPEC/CHANGELOG/glossário | docs conferidos |
| 8 | Gates finais, evidência no navegador, relatório e parada | resultados reais |

## Arquivos

Servidor: `app/Support/Cheatsheets/CheatsheetCatalog.php`,
`app/Support/Cheatsheets/CheatsheetContent.php`, `app/Http/Controllers/CheatsheetGroupController.php`,
`routes/web.php`, `app/Support/ToolProps.php`, `app/Support/Seo.php`, `app/Support/Sitemap.php`,
`app/Support/StructuredData.php`, `lang/{en,pt_BR,pt_PT,fr,es}/cheatsheets.php`,
`lang/*/tools.php`.

Frontend: `resources/js/tools/cheatsheets/{manifest.json,Tool.vue}`,
`resources/js/tools/cheatsheets/lib/{types,search,links}.ts`,
`resources/js/tools/cheatsheets/components/{ItemCard,GroupCard,GroupNav}.vue`,
`resources/js/pages/tools/cheatsheets/Group.vue`, `resources/js/tools/{types,categories,icons}.ts`.

Testes: `tests/Feature/Cheatsheets/{CheatsheetCatalogTest,CheatsheetPagesTest}.php`,
`tests/Feature/{Tools/ToolsRegistryTest,SitemapTest,SeoMetaTest,StructuredDataTest,TranslationsParityTest}.php`,
`resources/js/__tests__/{cheatsheets-search,cheatsheets-tool,cheatsheets-group,tools-registry,home}.test.ts`.

Docs: `docs/adr/ADR-183-futuro-fase-4-cheatsheets.md`, `docs/acceptance/FUTURO-FASE-4.md`,
`docs/ROADMAP.md`, `docs/SPEC.md`, `CHANGELOG.md`, `docs/glossario.md`.

## Critérios de aceite

- 5 grupos, 20+ itens cada, ids únicos, trechos de fonte única, conteúdo completo nos 5 idiomas,
  sem chave órfã e sem namespace exposto globalmente.
- Hub e 5 páginas de grupo respondem 200 nos 5 idiomas; grupo inválido responde 404.
- Busca (global e local) insensível a acento, multi-token e com estado vazio.
- Cópia com check e recado; fallback de cópia.
- Meta própria por grupo, OG compartilhado, BreadcrumbList, sitemap com as 25 URLs de grupo.
- Gates: PHP (Pint/PHPStan/Pest), Vitest em shards, tipos, lint, build e build:ssr.
- Evidência de navegador registrada no aceite/relatório, com resultado real do SSR local.

## Restrições

- Nunca commit, push ou deploy; o usuário revisa e commita pelo gitpr.
- Sem migration, dependência nova ou configuração sensível.
- Toda string visível via i18n (5 idiomas); nada fixo na tela.
- Tool 100% no navegador depois de carregada; nenhuma requisição ao servidor.
