import { describe, expect, it } from 'vitest';
import { sortByForeignKeys } from '@/lib/ddl/order';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlTable } from '@/lib/ddl/types';

/**
 * A ordem topologica por FK: pai antes de filho, auto-relacionamento nao e
 * ciclo, e um ciclo entre tabelas distintas e reportado com as tabelas no fim.
 */

function tablesOf(source: string): DdlTable[] {
    const result = parseDdl(source, 'mysql');

    if (!result.ok) {
        throw new Error(`parse falhou: ${result.issue.code}`);
    }

    return result.document.tables;
}

const FK = (name: string, column: string, table: string) => `
CREATE TABLE \`${name}\` (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ${column} BIGINT UNSIGNED NOT NULL,
    CONSTRAINT \`${name}_fk\` FOREIGN KEY (${column}) REFERENCES \`${table}\` (id)
);`;

describe('ordem topologica por FK', () => {
    it('coloca o pai antes do filho mesmo quando o DDL vem ao contrario', () => {
        const order = sortByForeignKeys(
            tablesOf(
                `${FK('posts', 'user_id', 'users')}${FK('users', 'manager_id', 'users')}`,
            ),
        );

        expect(order.tables.map((table) => table.name)).toEqual([
            'users',
            'posts',
        ]);
        expect(order.cycles).toEqual([]);
    });

    it('nao trata auto-relacionamento como ciclo', () => {
        const order = sortByForeignKeys(
            tablesOf(`${FK('users', 'manager_id', 'users')}`),
        );

        expect(order.tables.map((table) => table.name)).toEqual(['users']);
        expect(order.cycles).toEqual([]);
    });

    it('reporta o ciclo entre tabelas distintas e manda as tabelas para o fim', () => {
        const order = sortByForeignKeys(
            tablesOf(
                `${FK('a', 'b_id', 'b')}${FK('b', 'a_id', 'a')}${FK('c', 'a_id', 'a')}`,
            ),
        );

        expect(order.tables.map((table) => table.name)).toEqual([
            'c',
            'a',
            'b',
        ]);
        expect(order.cycles).toEqual([['a', 'b']]);
    });

    it('ignora FK para tabela fora do DDL', () => {
        const order = sortByForeignKeys(
            tablesOf(`${FK('posts', 'tenant_id', 'tenants')}`),
        );

        expect(order.tables.map((table) => table.name)).toEqual(['posts']);
        expect(order.cycles).toEqual([]);
    });
});
