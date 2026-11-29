import { describe, expect, it } from 'vitest';
import { parsePlan } from '@/tools/sql-explain/lib/detect';
import type { PlanDocument, PlanNode } from '@/tools/sql-explain/lib/types';

/**
 * Os dois planos do MySQL: a tabela de texto e o JSON.
 *
 * O texto tem uma linha por acesso e nao forma arvore; o JSON tem envelopes
 * (`nested_loop`, `ordering_operation`, `materialized_from_subquery`) que o
 * leitor traduz em nos. As colunas do texto sao lidas pelo **nome**, entao uma
 * versao com colunas a mais nao muda a leitura.
 */

function documento(sql: string, dialect: 'mysql' = 'mysql'): PlanDocument {
    const result = parsePlan(sql, dialect);

    if (!result.ok) {
        throw new Error(
            `o plano nao foi lido: ${JSON.stringify(result.issue)}`,
        );
    }

    return result.document;
}

function operacoes(node: PlanNode): string[] {
    return [node.operation, ...node.children.flatMap(operacoes)];
}

const TEXTO = String.raw`+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+---------------------------------+
| id | select_type | table  | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra                           |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+---------------------------------+
|  1 | SIMPLE      | users  | NULL       | ALL  | PRIMARY       | NULL | NULL    | NULL |   50 |   100.00 | NULL                            |
|  1 | SIMPLE      | orders | NULL       | ref  | idx_user      | idx  | 8       | u.id |  200 |    50.00 | Using where; Using filesort     |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+---------------------------------+`;

describe('EXPLAIN de texto do MySQL', () => {
    it('le uma linha por acesso, pelo nome das colunas', () => {
        const document = documento(TEXTO);

        expect(document.format).toBe('text');
        expect(document.nodes).toHaveLength(2);

        const [users, orders] = document.nodes;

        expect(users).toEqual({
            id: 1,
            operation: 'SIMPLE',
            target: 'users',
            access: 'ALL',
            possible: 'PRIMARY',
            rows: 50,
            extra: ['filtered=100.00'],
            warnings: [],
            children: [],
        });

        expect(orders?.target).toBe('orders');
        expect(orders?.access).toBe('ref');
        expect(orders?.index).toBe('idx');
        expect(orders?.possible).toBe('idx_user');
        expect(orders?.rows).toBe(200);
        expect(orders?.extra).toEqual([
            'Using where',
            'Using filesort',
            'filtered=50.00',
        ]);
    });

    it('aponta a varredura completa com o indice que existia', () => {
        const document = documento(TEXTO);

        expect(document.findings).toEqual([
            {
                code: 'full-scan',
                nodeId: 1,
                detail: 'users',
                available: 'PRIMARY',
            },
            { code: 'sort', nodeId: 2 },
        ]);
        expect(document.warnings).toEqual([]);
    });
});

describe('EXPLAIN FORMAT=JSON do MySQL', () => {
    it('volta o nested_loop em arvore, com ids em profundidade', () => {
        const json = JSON.stringify({
            query_block: {
                select_id: 1,
                nested_loop: [
                    {
                        table: {
                            table_name: 'users',
                            access_type: 'ALL',
                            possible_keys: ['PRIMARY'],
                            rows_examined_per_scan: 10,
                            cost_info: { prefix_cost: '1.25' },
                        },
                    },
                    {
                        table: {
                            table_name: 'orders',
                            access_type: 'ref',
                            key: 'idx_user',
                            rows_examined_per_scan: 2,
                            attached_condition:
                                '(`shop`.`orders`.`user_id` = `shop`.`users`.`id`)',
                            cost_info: { prefix_cost: '2.50' },
                        },
                    },
                ],
            },
        });
        const document = documento(json);

        expect(document.format).toBe('json');
        expect(document.nodes).toHaveLength(1);

        const [loop] = document.nodes;

        expect(loop?.operation).toBe('Nested Loop');
        expect(loop?.children.map((child) => child.operation)).toEqual([
            'ALL',
            'ref',
        ]);
        expect(loop?.children.map((child) => child.id)).toEqual([2, 3]);
        expect(loop?.children[0]?.possible).toBe('PRIMARY');
        expect(loop?.children[0]?.cost).toBe(1.25);
        expect(loop?.children[0]?.rows).toBe(10);
        expect(loop?.children[1]?.index).toBe('idx_user');
        expect(loop?.children[1]?.extra).toEqual([
            '(`shop`.`orders`.`user_id` = `shop`.`users`.`id`)',
        ]);
    });

    it('traduz ordenacao e agrupamento em Sort e Group', () => {
        const json = JSON.stringify({
            query_block: {
                ordering_operation: {
                    using_filesort: true,
                    grouping_operation: {
                        using_temporary_table: true,
                        table: {
                            table_name: 'orders',
                            access_type: 'ALL',
                        },
                    },
                },
            },
        });
        const document = documento(json);

        expect(operacoes(document.nodes[0] as PlanNode)).toEqual([
            'Sort',
            'Group',
            'ALL',
        ]);
        expect(document.findings).toEqual([
            { code: 'sort', nodeId: 1 },
            { code: 'temporary', nodeId: 2 },
            { code: 'full-scan', nodeId: 3, detail: 'orders' },
        ]);
    });

    it('mostra a subconsulta materializada como filho', () => {
        const json = JSON.stringify({
            query_block: {
                table: {
                    table_name: '<subquery2>',
                    access_type: 'ALL',
                    materialized_from_subquery: {
                        using_temporary_table: true,
                        query_block: {
                            select_id: 2,
                            table: {
                                table_name: 'orders',
                                access_type: 'ALL',
                            },
                        },
                    },
                },
            },
        });
        const document = documento(json);
        const root = document.nodes[0] as PlanNode;

        expect(root.target).toBe('<subquery2>');
        expect(root.children.map((child) => child.operation)).toEqual([
            'Materialize',
        ]);
        expect(root.children[0]?.children[0]?.target).toBe('orders');
        expect(document.findings.map((finding) => finding.code)).toEqual([
            'full-scan',
            'temporary',
            'materialization',
            'full-scan',
        ]);
    });

    it('volta o union_result com uma especificacao por select', () => {
        const json = JSON.stringify({
            query_block: {
                union_result: {
                    table_name: '<union1,2>',
                    query_specifications: [
                        {
                            query_block: {
                                table: {
                                    table_name: 'users',
                                    access_type: 'ALL',
                                },
                            },
                        },
                        {
                            query_block: {
                                table: {
                                    table_name: 'admins',
                                    access_type: 'ALL',
                                },
                            },
                        },
                    ],
                },
            },
        });
        const document = documento(json);
        const root = document.nodes[0] as PlanNode;

        expect(root.operation).toBe('Union');
        expect(root.target).toBe('<union1,2>');
        expect(root.children.map((child) => child.target)).toEqual([
            'users',
            'admins',
        ]);
    });
});
