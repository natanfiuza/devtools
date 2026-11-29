import { describe, expect, it } from 'vitest';
import { parsePlan } from '@/tools/sql-explain/lib/detect';
import type { PlanDocument, PlanNode } from '@/tools/sql-explain/lib/types';

/**
 * O `EXPLAIN QUERY PLAN` do SQLite.
 *
 * A arvore e desenhada com `|--` e `` `-- ``; `SCAN` e a varredura, `SEARCH`
 * usa indice quando ha `USING INDEX`, e `USE TEMP B-TREE` e a ordenacao ou o
 * agrupamento em memoria.
 */

function documento(sql: string): PlanDocument {
    const result = parsePlan(sql, 'sqlite');

    if (!result.ok) {
        throw new Error(
            `o plano nao foi lido: ${JSON.stringify(result.issue)}`,
        );
    }

    return result.document;
}

describe('EXPLAIN QUERY PLAN do SQLite', () => {
    it('le SCAN, SEARCH com indice e a arvore temporaria', () => {
        const document = documento(`QUERY PLAN
|--SCAN TABLE users
|--SEARCH TABLE orders USING INDEX idx_orders_user_id (user_id=?)
\`--USE TEMP B-TREE FOR ORDER BY`);

        expect(document.format).toBe('text');
        expect(document.nodes).toHaveLength(3);

        const [scan, search, temporary] = document.nodes;

        expect(scan).toEqual({
            id: 1,
            operation: 'SCAN',
            target: 'users',
            extra: [],
            warnings: [],
            children: [],
        });
        expect(search?.operation).toBe('SEARCH');
        expect(search?.target).toBe('orders');
        expect(search?.index).toBe('idx_orders_user_id');
        expect(search?.extra).toEqual(['(user_id=?)']);
        expect(temporary?.operation).toBe('USE TEMP B-TREE');
        expect(temporary?.extra).toEqual(['FOR ORDER BY']);

        expect(document.findings).toEqual([
            { code: 'full-scan', nodeId: 1, detail: 'users' },
            { code: 'temporary', nodeId: 3 },
        ]);
    });

    it('le o aninhamento de uma co-rotina', () => {
        const document = documento(`QUERY PLAN
|--CO-ROUTINE 1
|  \`--SCAN TABLE users
\`--SCAN SUBQUERY 1`);
        const root = document.nodes[0] as PlanNode;

        expect(root.operation).toBe('CO-ROUTINE');
        expect(root.children).toHaveLength(1);
        expect(root.children[0]?.target).toBe('users');
        expect(document.nodes[1]?.target).toBe('SUBQUERY 1');
        expect(document.nodes[1]?.id).toBe(3);
    });

    it('le a busca pela chave primaria', () => {
        const document = documento(`QUERY PLAN
\`--SEARCH users USING INTEGER PRIMARY KEY (rowid=?)`);
        const root = document.nodes[0] as PlanNode;

        expect(root.operation).toBe('SEARCH');
        expect(root.target).toBe('users');
        expect(root.index).toBeUndefined();
        expect(root.extra).toEqual(['USING INTEGER PRIMARY KEY (rowid=?)']);
        expect(document.findings).toEqual([]);
    });

    it('recusa um texto que nao e um plano', () => {
        const result = parsePlan('CREATE TABLE users (id INT);', 'sqlite');

        expect(result.ok).toBe(false);
    });
});
