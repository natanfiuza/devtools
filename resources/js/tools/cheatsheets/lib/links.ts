/**
 * URLs do cheatsheet (F4, ADR-183).
 *
 * A pagina de grupo mora fora do registro de tools (`/{locale}/tools/cheatsheets/
 * {grupo}`), entao a URL e montada a mao - o mesmo padrao de `apiDocs` e
 * `badgeforgeDocs`, e o que evita acoplar a tool ao Wayfinder, cujo diretorio
 * e gitignored.
 */

/** O hub da tool: rota plana normal, sem grupo. */
export function hubPath(localeSlug: string): string {
    return `/${localeSlug}/tools/cheatsheets`;
}

/** A pagina de um grupo (ex.: `/pt-br/tools/cheatsheets/git`). */
export function groupPath(localeSlug: string, group: string): string {
    return `${hubPath(localeSlug)}/${group}`;
}

/** A pagina do grupo com a ancora do item (`#git-rebase`). */
export function itemHref(
    localeSlug: string,
    group: string,
    itemId: string,
): string {
    return `${groupPath(localeSlug, group)}#${itemId}`;
}
