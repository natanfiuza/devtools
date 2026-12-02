/**
 * Tipos do cheatsheet (F4, ADR-183).
 *
 * O payload vem pronto do servidor (`CheatsheetContent`): o catalogo entrega o
 * `id` e o `snippet`, e o i18n entrega titulo, descricao, palavras-chave e a
 * nota opcional. A pagina nao le `lang/` nem monta texto: so exibe.
 */

/** Um item de referencia: o trecho e o texto que o visitante copia. */
export interface CheatItem {
    /** Kebab-case, unico no catalogo; e a ancora do item (`#git-rebase`). */
    id: string;
    title: string;
    description: string;
    /** Palavras-chave da busca, separadas por espaco. */
    keywords: string;
    snippet: string;
    /** Aviso de comando destrutivo; so existe onde ha o que avisar. */
    note?: string;
}

/** Um grupo de cheatsheet, como o hub e a pagina de grupo recebem. */
export interface CheatGroup {
    id: string;
    title: string;
    description: string;
    items: CheatItem[];
}

/** Entrada da navegacao entre grupos (pagina de grupo). */
export interface CheatGroupNav {
    id: string;
    title: string;
    count: number;
}

/** Item achado pela busca, com o grupo de origem e o posto do ranking. */
export interface CheatMatch {
    group: CheatGroup;
    item: CheatItem;
    /** Menor e melhor: 0 titulo-comeca, 1 titulo, 2 palavras-chave, 3 descricao, 4 trecho. */
    rank: number;
}
