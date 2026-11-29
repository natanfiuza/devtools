import { describe, expect, it } from 'vitest';
import { parsePlan } from '@/tools/sql-explain/lib/detect';
import type { PlanDocument, PlanNode } from '@/tools/sql-explain/lib/types';

/**
 * Os dois planos do PostgreSQL: a arvore de texto e o JSON.
 *
 * No texto o recuo diz a profundidade (seis colunas por nivel) e as linhas sem
 * seta sao detalhes do no anterior; no JSON o `Plans` ja e a arvore. Em ambos
 * `Seq Scan` e a varredura completa, e `Sort`/`Materialize` sao os achados de
 * ordenacao e materializacao.
 */

function documento(sql: string): PlanDocument {
    const result = parsePlan(sql, 'pgsql');

    if (!result.ok) {
        throw new Error(
            `o plano nao foi lido: ${JSON.stringify(result.issue)}`,
        );
    }

    return result.document;
}

const TEXTO = ` Nested Loop  (cost=0.29..12.75 rows=20 width=40)
   ->  Seq Scan on users  (cost=0.00..1.50 rows=50 width=8)
         Filter: (active = true)
   ->  Index Scan using orders_user_id_index on orders  (cost=0.29..0.47 rows=1 width=32)
         Index Cond: (user_id = users.id)
         Filter: (total > 100)`;

describe('EXPLAIN de texto do PostgreSQL', () => {
    it('le a arvore pela indentacao e os detalhes do no', () => {
        const document = documento(TEXTO);
        const root = document.nodes[0] as PlanNode;

        expect(root.operation).toBe('Nested Loop');
        expect(root.rows).toBe(20);
        expect(root.cost).toBe(12.75);
        expect(root.children).toHaveLength(2);

        const [scan, index] = root.children;

        expect(scan).toEqual({
            id: 2,
            operation: 'Seq Scan',
            target: 'users',
            rows: 50,
            cost: 1.5,
            extra: ['Filter: (active = true)'],
            warnings: [],
            children: [],
        });

        expect(index?.operation).toBe('Index Scan');
        expect(index?.target).toBe('orders');
        expect(index?.index).toBe('orders_user_id_index');
        expect(index?.extra).toEqual([
            'Index Cond: (user_id = users.id)',
            'Filter: (total > 100)',
        ]);
    });

    it('aponta a varredura completa e a ordenacao', () => {
        const document = documento(TEXTO);

        expect(document.findings).toEqual([
            { code: 'full-scan', nodeId: 2, detail: 'users' },
        ]);
    });

    it('le Hash, Materialize e os netos na profundidade certa', () => {
        const document =
            documento(` Hash Join  (cost=1.05..2.25 rows=10 width=40)
   ->  Hash  (cost=1.05..1.05 rows=5 width=8)
         ->  Seq Scan on orders  (cost=0.00..1.05 rows=5 width=8)
   ->  Materialize  (cost=0.00..1.10 rows=10 width=8)
         ->  Seq Scan on users  (cost=0.00..1.10 rows=10 width=8)`);
        const root = document.nodes[0] as PlanNode;
        const hash = root.children[0] as PlanNode;

        expect(hash.operation).toBe('Hash');
        expect(hash.children[0]?.target).toBe('orders');
        expect(root.children[1]?.operation).toBe('Materialize');
        expect(root.children[1]?.children[0]?.target).toBe('users');
        expect(document.findings).toEqual([
            { code: 'full-scan', nodeId: 3, detail: 'orders' },
            { code: 'materialization', nodeId: 4 },
            { code: 'full-scan', nodeId: 5, detail: 'users' },
        ]);
    });

    it('le Sort e a Sort Key', () => {
        const document = documento(` Sort  (cost=1.10..1.12 rows=10 width=8)
   Sort Key: users.name
   ->  Seq Scan on users  (cost=0.00..1.10 rows=10 width=8)`);
        const sort = document.nodes[0] as PlanNode;

        expect(sort.operation).toBe('Sort');
        expect(sort.extra).toEqual(['Sort Key: users.name']);
        expect(document.findings).toEqual([
            { code: 'sort', nodeId: 1 },
            { code: 'full-scan', nodeId: 2, detail: 'users' },
        ]);
    });
});

describe('EXPLAIN (FORMAT JSON) do PostgreSQL', () => {
    it('le o Plans recursivo, relacao, indice e detalhes', () => {
        const json = JSON.stringify([
            {
                Plan: {
                    'Node Type': 'Hash Join',
                    'Total Cost': 2.25,
                    'Plan Rows': 10,
                    'Hash Cond': '(o.user_id = u.id)',
                    Plans: [
                        {
                            'Node Type': 'Seq Scan',
                            'Relation Name': 'users',
                            Alias: 'u',
                            'Total Cost': 1.1,
                            'Plan Rows': 10,
                            Filter: '(u.active = true)',
                        },
                        {
                            'Node Type': 'Sort',
                            'Total Cost': 1,
                            'Plan Rows': 5,
                            'Sort Key': ['o.created_at DESC'],
                            Plans: [
                                {
                                    'Node Type': 'Index Scan',
                                    'Relation Name': 'orders',
                                    'Index Name': 'idx_orders_user_id',
                                    'Total Cost': 0.47,
                                    'Plan Rows': 2,
                                },
                            ],
                        },
                    ],
                },
            },
        ]);
        const document = documento(json);
        const root = document.nodes[0] as PlanNode;

        expect(document.format).toBe('json');
        expect(root.operation).toBe('Hash Join');
        expect(root.extra).toEqual(['Hash Cond: (o.user_id = u.id)']);
        expect(root.children[0]?.target).toBe('users');
        expect(root.children[0]?.extra).toEqual(['Filter: (u.active = true)']);
        expect(root.children[1]?.extra).toEqual([
            'Sort Key: o.created_at DESC',
        ]);
        expect(root.children[1]?.children[0]?.index).toBe('idx_orders_user_id');
        expect(document.findings).toEqual([
            { code: 'full-scan', nodeId: 2, detail: 'users' },
            { code: 'sort', nodeId: 3 },
        ]);
    });
});
