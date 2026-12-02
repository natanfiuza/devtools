import { describe, expect, it } from 'vitest';
import { searchCheats } from '@/tools/cheatsheets/lib/search';
import type { CheatGroup, CheatItem } from '@/tools/cheatsheets/lib/types';

/**
 * A busca do cheatsheet (F4, ADR-183).
 *
 * Ela roda no navegador sobre o payload do servidor: normaliza como a busca de
 * tools (sem acento, minusculo), exige todos os tokens (AND) e ordena pelo
 * melhor campo em que algum token casou. Consulta vazia devolve o catalogo
 * inteiro na ordem original.
 */

function item(
    id: string,
    title: string,
    extra: Partial<CheatItem> = {},
): CheatItem {
    return {
        id,
        title,
        description: '',
        keywords: '',
        snippet: '',
        ...extra,
    };
}

const git: CheatGroup = {
    id: 'git',
    title: 'Git',
    description: '',
    items: [
        item('git-rebase', 'Reescrever a base da rama', {
            description: 'Reaplica os commits em cima de outra base.',
            keywords: 'rebase historia commits',
            snippet: 'git rebase main',
        }),
        item('git-status', 'Ver o estado do repositorio', {
            description: 'Mostra o indice e os arquivos alterados.',
            keywords: 'indice arquivos status',
            snippet: 'git status',
        }),
    ],
};

const sql: CheatGroup = {
    id: 'sql',
    title: 'SQL',
    description: '',
    items: [
        item('sql-select', 'Selecionar linhas', {
            description: 'Le colunas de uma tabela com filtro.',
            keywords: 'select leitura consulta',
            snippet: 'SELECT * FROM tabela WHERE id = 1;',
        }),
        item('sql-rebase', 'Rebase sem dor', {
            // Existe so para provar que o posto desempata entre grupos.
            description: 'Item de mentira para o ranking.',
            keywords: 'rebase commits',
            snippet: '-- nada',
        }),
    ],
};

const groups = [git, sql];

function idsOf(query: string): string[] {
    return searchCheats(groups, query).map((match) => match.item.id);
}

describe('busca do cheatsheet', () => {
    it('devolve o catalogo inteiro, na ordem, quando a consulta esta vazia', () => {
        const matches = searchCheats(groups, '   ');

        expect(matches.map((match) => match.item.id)).toEqual([
            'git-rebase',
            'git-status',
            'sql-select',
            'sql-rebase',
        ]);
        expect(matches.every((match) => match.rank === 0)).toBe(true);
    });

    it('ignora acento e caixa', () => {
        expect(idsOf('REPOSITORIO')).toEqual(['git-status']);
        expect(idsOf('índice')).toEqual(['git-status']);
        expect(idsOf('índice')).toEqual(idsOf('indice'));
    });

    it('exige todos os tokens da consulta (AND)', () => {
        expect(idsOf('git rebase')).toEqual(['git-rebase']);
        expect(idsOf('rebase main')).toEqual(['git-rebase']);
        expect(idsOf('rebase tabela')).toEqual([]);
    });

    it('rankeia titulo-comeca antes de titulo, palavra-chave, descricao e trecho', () => {
        // "rebase" e inicio de titulo do sql-rebase, palavra-chave do
        // git-rebase e trecho de ambos: o SQL vem primeiro pelo posto.
        expect(idsOf('rebase')).toEqual(['sql-rebase', 'git-rebase']);

        // "leitura" so existe na palavra-chave do select.
        expect(idsOf('leitura')).toEqual(['sql-select']);

        // "indice" so na descricao e nas palavras-chave do git-status.
        expect(idsOf('indice')).toEqual(['git-status']);

        // "WHERE" so no trecho.
        expect(idsOf('where')).toEqual(['sql-select']);
    });

    it('mantem a ordem do catalogo entre itens empatados', () => {
        // Os dois casam por palavra-chave, com o mesmo posto.
        expect(idsOf('commits rebase')).toEqual(['git-rebase', 'sql-rebase']);
    });

    it('devolve vazio quando nada casa', () => {
        expect(searchCheats(groups, 'kubernetes')).toEqual([]);
    });

    it('traz o grupo de origem junto com o item', () => {
        const [match] = searchCheats(groups, 'select');

        expect(match?.group.id).toBe('sql');
        expect(match?.item.title).toBe('Selecionar linhas');
    });
});
