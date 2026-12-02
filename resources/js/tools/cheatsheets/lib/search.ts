import { normalize } from '@/tools/search';
import type { CheatGroup, CheatItem, CheatMatch } from './types';

/**
 * Busca local do cheatsheet (F4, ADR-183).
 *
 * Toda a busca roda no navegador, sobre o payload que o servidor mandou: a
 * pagina nao faz requisicao nenhuma. A normalizacao e a mesma da busca de
 * tools (`normalize` de `@/tools/search`): sem acento, minusculo. Multi-token
 * e AND - todos os termos precisam aparecer no item -, e o posto e o melhor
 * campo em que algum deles casou, na ordem titulo-comeca > titulo >
 * palavras-chave > descricao > trecho.
 */

/** Divide a consulta em tokens normalizados ("git reset" -> ["git", "reset"]). */
function tokensOf(query: string): string[] {
    return normalize(query)
        .split(/\s+/)
        .filter((token) => token !== '');
}

/** Onde o token casou neste item; `-1` e "nao casou". */
function rankOf(item: CheatItem, token: string): number {
    const title = normalize(item.title);

    if (title.startsWith(token)) {
        return 0;
    }

    if (title.includes(token)) {
        return 1;
    }

    if (normalize(item.keywords).includes(token)) {
        return 2;
    }

    if (normalize(item.description).includes(token)) {
        return 3;
    }

    return normalize(item.snippet).includes(token) ? 4 : -1;
}

/** Posto do item para a consulta inteira: AND entre tokens, melhor posto. */
function matchRank(item: CheatItem, tokens: string[]): number {
    let best = 0;

    for (const token of tokens) {
        const rank = rankOf(item, token);

        if (rank === -1) {
            return -1;
        }

        best = Math.max(best, rank);
    }

    return best;
}

/**
 * Filtra os itens dos grupos e ordena pelo posto.
 *
 * Consulta vazia devolve tudo na ordem do catalogo (a pagina de grupo mostra a
 * lista inteira; o hub troca a lista pelos cards). O desempate preserva a
 * ordem dos grupos e dos itens, entao a lista nao "pula" entre digitacoes.
 */
export function searchCheats(
    groups: CheatGroup[],
    query: string,
): CheatMatch[] {
    const tokens = tokensOf(query);
    const matches: CheatMatch[] = [];

    for (const group of groups) {
        for (const item of group.items) {
            const rank = tokens.length === 0 ? 0 : matchRank(item, tokens);

            if (rank !== -1) {
                matches.push({ group, item, rank });
            }
        }
    }

    if (tokens.length === 0) {
        return matches;
    }

    // Array.prototype.sort e estavel: empatados mantem a ordem do catalogo.
    return matches.sort((a, b) => a.rank - b.rank);
}
