import { describe, expect, it } from 'vitest';
import { parsePlan } from '@/tools/sql-explain/lib/detect';
import { buildReport } from '@/tools/sql-explain/lib/report';
import type { PlanDocument } from '@/tools/sql-explain/lib/types';

/**
 * O relatorio que a pessoa copia.
 *
 * O motor nao tem idioma: a tela entrega o titulo, os rotulos e os achados ja
 * traduzidos. O que veio do plano - operacao, tabela, indice, linhas, custo -
 * sai cru, na mesma arvore da tela.
 */

function documento(
    sql: string,
    dialect: 'sqlite' | 'mysql' | 'pgsql',
): PlanDocument {
    const result = parsePlan(sql, dialect);

    if (!result.ok) {
        throw new Error(
            `o plano nao foi lido: ${JSON.stringify(result.issue)}`,
        );
    }

    return result.document;
}

describe('buildReport', () => {
    it('monta o relatorio com os achados traduzidos pela tela', () => {
        const document = documento(
            `QUERY PLAN
|--SCAN TABLE users
|--SEARCH TABLE orders USING INDEX idx_orders_user_id (user_id=?)
\`--USE TEMP B-TREE FOR ORDER BY`,
            'sqlite',
        );
        const report = buildReport(document, {
            title: 'PLANO SQLITE',
            nodes: 'NOS',
            findings: 'ACHADOS',
            none: 'NENHUM',
            findingLines: ['VARREDURA users', 'TEMPORARIA'],
        });

        expect(report).toBe(
            [
                'PLANO SQLITE',
                '',
                'NOS:',
                '- SCAN [users]',
                '- SEARCH [orders] (idx_orders_user_id)',
                '- USE TEMP B-TREE',
                '',
                'ACHADOS:',
                '- VARREDURA users',
                '- TEMPORARIA',
            ].join('\n'),
        );
    });

    it('escreve "nenhum" quando nao ha achado', () => {
        const document = documento(
            `QUERY PLAN
\`--SEARCH users USING INTEGER PRIMARY KEY (rowid=?)`,
            'sqlite',
        );
        const report = buildReport(document, {
            title: 'PLANO',
            nodes: 'NOS',
            findings: 'ACHADOS',
            none: 'NENHUM',
            findingLines: [],
        });

        expect(report).toBe(
            [
                'PLANO',
                '',
                'NOS:',
                '- SEARCH [users]',
                '',
                'ACHADOS:',
                '- NENHUM',
            ].join('\n'),
        );
    });

    it('indenta os filhos e mostra linhas e custo', () => {
        const document = documento(
            ` Sort  (cost=1.10..1.12 rows=10 width=8)
   ->  Seq Scan on users  (cost=0.00..1.10 rows=10 width=8)`,
            'pgsql',
        );
        const report = buildReport(document, {
            title: 'PLANO',
            nodes: 'NOS',
            findings: 'ACHADOS',
            none: 'NENHUM',
            findingLines: [],
        });

        expect(report).toContain('- Sort rows=10 cost=1.12');
        expect(report).toContain('  - Seq Scan [users] rows=10 cost=1.1');
    });

    it('mostra o tipo de acesso quando ele difere da operacao', () => {
        const document = documento(
            String.raw`+----+-------------+-------+------+----------+------+---------+------+------+----------+-------+
| id | select_type | table | type | possible | key  | key_len | ref  | rows | filtered | Extra |
+----+-------------+-------+------+----------+------+---------+------+------+----------+-------+
|  1 | SIMPLE      | users | ALL  | PRIMARY  | NULL | NULL    | NULL |   10 |   100.00 | NULL  |
+----+-------------+-------+------+----------+------+---------+------+------+----------+-------+`,
            'mysql',
        );
        const report = buildReport(document, {
            title: 'PLANO',
            nodes: 'NOS',
            findings: 'ACHADOS',
            none: 'NENHUM',
            findingLines: [],
        });

        expect(report).toContain('- SIMPLE [users] ALL rows=10');
    });
});
