# ADR-183 — F4 do Programa Futuro: cheatsheets
Data: 2026-12-01
Status: Aceito

## Contexto

A F4 do Programa Futuro (ADR-179) entrega a tool `cheatsheets`, da Onda 4 "Referência", porte S: uma
referência rápida com grupos, busca e cópia, em cinco idiomas. O roadmap diz que o custo real da fase
é conteúdo e tradução, não código, e deixa em aberto os grupos, a profundidade, o endereçamento das
páginas, a forma da busca e o que é indexável.

O grill desta fase (2026-11-30, três rodadas, registrado em
`docs/survey/20261130_futuro_fase_4_surveyfacts.md`) fechou uma decisão que **emenda a regra de URL
plana da ADR-179**: o hub continua em `/{locale}/tools/cheatsheets` e cada grupo ganha uma página
própria em `/{locale}/tools/cheatsheets/{grupo}`, com âncoras por item. A emenda está registrada
neste ADR porque o roadmap §6 exige ADR para mexer em decisão fixa.

Fatos do levantamento que pesaram:

- a ADR-179 §"Registro e URL" fixa URL plana `/{locale}/tools/{slug}`, sem `group`; a ADR-116 já criou
  `group` de manifesto e a rota `/{locale}/tools/{group}/{slug}`, sem landing de grupo;
- o roteador já tem precedente de rota específica antes da agrupada (`tools/share-text/{id}`);
- `tools/Show.vue` põe a tool dentro de `ClientOnly`, mas o SSR está ligado em produção e
  `resolveLayout` dá `PublicLayout` a qualquer página cujo nome comece com `tools/`;
- `HandleInertiaRequests::translations()` envia todo namespace de `config('locales.namespaces')` em
  toda página (ADR-043); conteúdo grande de uma tool não pode entrar nessa lista;
- a busca de tools (`normalize`, sem acento) e a cópia (`useCopyFeedback`/`useCopyConfirmation`)
  existem e são reusadas sem mudança;
- não há biblioteca de conteúdo, parser, worker nem dependência aprovada para esta fase.

## Decisão

### Endereçamento — emenda à ADR-179

- **Hub plano**: `/{locale}/tools/cheatsheets` usa a rota existente `tools.show`, resolve o manifesto e
  recebe o conteúdo por `ToolProps` (`groups`), como qualquer tool.
- **Uma página por grupo**: `/{locale}/tools/cheatsheets/{grupo}` é a rota `tools.cheatsheets.group`
  (controller próprio, `{grupo}` validado no catálogo com 404), registrada **antes** de
  `tools/{group}/{slug}`. Âncoras por item (`#git-rebase`) fecham o link entre hub e grupo.
- **Emenda explícita**: a URL plana da ADR-179 continua valendo para tools; a exceção é só para as
  subpáginas de grupo do cheatsheet, datada de 2026-11-30, porque são páginas de referência com
  conteúdo próprio por grupo — title, description e os itens no HTML — e não um parâmetro da mesma
  página. Sem a emenda, o roadmap contradiria a implementação.

### Grupos e profundidade

- **Cinco grupos, nesta ordem**: `git`, `sql`, `http`, `shell`, `docker`.
- **Piso de 20 itens por grupo** (entregue: 24/24/24/24/22, 118 no total; o teste falha abaixo do
  piso e abaixo de 100 no total). Cada item: `id` kebab-case, único e prefixado pelo grupo (é a
  âncora), título, descrição de uma linha, palavras-chave, trecho e nota opcional.

### Conteúdo e tradução

- **Catálogo PHP único** (`CheatsheetCatalog`): grupos, ids e trechos. O trecho é texto puro e existe
  uma vez só, fora dos idiomas.
- **`lang/{locale}/cheatsheets.php`**: título, descrição, palavras-chave e nota de cada item, mais
  `title`/`description`/`meta.title`/`meta.description` de cada grupo. Paridade de chaves garantida
  pelo `TranslationsParityTest` (namespace no special-case) e por um teste próprio que compara as
  chaves com o catálogo, sem órfãs nem faltas.
- **Entrega só nas páginas da tool**: o namespace **não** entra em `config('locales.namespaces')`;
  sai por `ToolProps` (hub) e pelo controller (grupo). Um teste prende essa regra.
- **Payload**: `CheatsheetContent::hub()` manda os cinco grupos com todos os itens (a busca global roda
  no navegador); `group()` manda o grupo aberto e a navegação com id, título e contagem.

### Busca e cópia

- **Busca 100% local**, sobre o payload: `normalize` da busca de tools (NFD, sem acento, minúsculo),
  tokens em **AND**, ranking título-começa > título > palavras-chave > descrição > trecho, empate
  mantém a ordem do catálogo. Consulta vazia devolve o catálogo inteiro.
- **Hub**: sem consulta, cards dos grupos (ícone, título, descrição, contagem); com consulta, os itens
  de todos os grupos, cada um com a etiqueta da origem e link para a âncora do grupo.
- **Página de grupo**: navegação entre grupos (`aria-current="page"`), busca local, lista completa dos
  itens com âncora e `scroll-mt`, contagem e estado vazio.
- **Cópia trecho a trecho**, com `useCopyFeedback` (recado e fallback "copie na mão") e
  `useCopyConfirmation` (check de 2 s), `aria-label` traduzido com o título do item. Não há copiar
  grupo inteiro.

### Renderização

- **Página de grupo dedicada, SSR-safe**: fora do `ClientOnly`, sem `window` no setup; título,
  descrição e itens saem no HTML do servidor. O hub segue a rota genérica `tools.show` com a casca de
  `Show.vue`, como as demais tools.

### Categoria, registro e SEO

- **Categoria nova `reference`** (ícone `book-open`, ordem 210), depois de `text`; a home passa a ter
  dez chips (nove categorias + "todas") e 24 cards.
- **Registro**: 24 slugs; pins PHP (`ToolsRegistryTest`) e Vitest (`MVP`, categorias) atualizados.
- **Meta própria por grupo** nos cinco idiomas (`Seo::pageMeta` pela rota `tools.cheatsheets.group`),
  OG compartilhado `og/cheatsheets.png` 1200×1200 (`Seo::toolSlug` mapeia a rota para o hub) e
  `BreadcrumbList` ferramentas → cheatsheets → grupo (`StructuredData`).
- **Sitemap**: o hub entra pelo registro; cada grupo entra por `Sitemap::entries()` — 25 URLs de grupo
  com alternates, mais a do hub em cada idioma.

## Consequências

- As 25 páginas de grupo são indexáveis de verdade: cada uma tem título e descrição próprios e os
  itens no HTML do servidor, sem depender do SSR do Inertia estar no ar.
- O conteúdo das 118 entradas vive num lugar só (ids e trechos no catálogo; traduções nos cinco
  `lang/`), e os testes de invariante são a trava contra id órfão, chave faltando ou tradução parcial.
- A tool não faz nenhuma requisição: busca e cópia rodam no navegador, e o payload é estático por
  página.
- O payload do hub carrega os 118 itens (~ centenas de KB de texto) numa única página; é o preço da
  busca global sem servidor. A página de grupo carrega só o grupo aberto e a navegação.
- A exceção de URL é restrita: qualquer outra tool continua plana, e uma landing de grupo fora do
  cheatsheet exigiria nova decisão.
- Alterar os grupos, o piso de itens, o endereçamento, a forma do payload, a entrega fora de
  `locales.namespaces`, a regra de busca ou o mapeamento de SEO exige emenda a esta ADR.

## Alternativas descartadas

- **Página única com âncoras** (`/tools/cheatsheets#git`): uma URL só, title único e nenhuma página
  por grupo — o oposto do "páginas de referência indexáveis" que o roadmap pede.
- **`?grupo=` na mesma página**: esconde o grupo da URL, do roteador e do sitemap; com SSR, o conteúdo
  dependeria da query sem ganho.
- **Namespace `cheatsheets` no payload global**: mandaria 118 itens traduzidos a toda página do site
  (ADR-043), mesmo onde ninguém abre o cheatsheet.
- **Módulos TypeScript por idioma**: o conteúdo passaria a viver no frontend, traduzir viraria editar
  código e o servidor perderia a meta por grupo.
- **Busca no servidor**: a tool é de referência; round-trip por tecla, índice no banco e endpoint novo
  sem necessidade.
- **OG por grupo**: 25 imagens quase iguais para o mesmo card; a do hub cobre todos.
- **Copiar o grupo inteiro**: um bloco de 24 trechos não é o que se cola num terminal; a cópia item a
  item é o fluxo real.
