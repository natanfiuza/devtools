import { describe, expect, it } from 'vitest';
import { detectPlanFormat, parsePlan } from '@/tools/sql-explain/lib/detect';

/**
 * A escolha do leitor.
 *
 * O formato vem do conteudo e o dialeto diz o que ele espera: o plano de outro
 * banco e um erro traduzido, e nao uma arvore adivinhada.
 */

const MYSQL_TEXT = String.raw`+----+-------------+-------+------+---------------+------+---------+------+------+----------+-------+
| id | select_type | table | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra |
+----+-------------+-------+------+---------------+------+---------+------+------+----------+-------+
|  1 | SIMPLE      | users | ALL  | PRIMARY       | NULL | NULL    | NULL |   10 |   100.00 | NULL  |
+----+-------------+-------+------+---------------+------+---------+------+------+----------+-------+`;

const PG_JSON = JSON.stringify([
    {
        Plan: {
            'Node Type': 'Seq Scan',
            'Relation Name': 'users',
            'Plan Rows': 10,
            'Total Cost': 1.1,
        },
    },
]);

const SQLSERVER_XML = `<ShowPlanXML xmlns="http://schemas.microsoft.com/sqlserver/2004/07/showplan">
  <BatchSequence><Batch><Statements><StmtSimple><QueryPlan>
    <RelOp PhysicalOp="Table Scan" EstimateRows="5">
      <TableScan><Object Table="[users]" /></TableScan>
    </RelOp>
  </QueryPlan></StmtSimple></Statements></Batch></BatchSequence>
</ShowPlanXML>`;

describe('detectPlanFormat', () => {
    it('le o formato pelo primeiro caractere', () => {
        expect(detectPlanFormat('  {"query_block": {}}')).toBe('json');
        expect(detectPlanFormat('[{ "Plan": {} }]')).toBe('json');
        expect(detectPlanFormat('  <ShowPlanXML />')).toBe('xml');
        expect(detectPlanFormat(MYSQL_TEXT)).toBe('text');
    });

    it('texto vazio nao tem formato', () => {
        expect(detectPlanFormat('')).toBeNull();
        expect(detectPlanFormat('  \n ')).toBeNull();
    });
});

describe('parsePlan', () => {
    it('le o plano de texto do MySQL', () => {
        const result = parsePlan(MYSQL_TEXT, 'mysql');

        expect(result.ok).toBe(true);

        if (!result.ok) {
            return;
        }

        expect(result.document.format).toBe('text');
        expect(result.document.dialect).toBe('mysql');
        expect(result.document.nodes).toHaveLength(1);
        expect(result.document.findings).toEqual([
            {
                code: 'full-scan',
                nodeId: 1,
                detail: 'users',
                available: 'PRIMARY',
            },
        ]);
    });

    it('le o plano JSON do PostgreSQL', () => {
        const result = parsePlan(PG_JSON, 'pgsql');

        expect(result.ok).toBe(true);

        if (!result.ok) {
            return;
        }

        expect(result.document.format).toBe('json');
        expect(result.document.nodes[0]?.operation).toBe('Seq Scan');
    });

    it('le o XML do SQL Server', () => {
        const result = parsePlan(SQLSERVER_XML, 'sqlsrv');

        expect(result.ok).toBe(true);

        if (!result.ok) {
            return;
        }

        expect(result.document.format).toBe('xml');
        expect(result.document.nodes[0]?.operation).toBe('Table Scan');
    });

    it('recusa o formato que o dialeto nao produz', () => {
        const sqlite = parsePlan(PG_JSON, 'sqlite');
        const sqlsrv = parsePlan(MYSQL_TEXT, 'sqlsrv');
        const mysql = parsePlan(SQLSERVER_XML, 'mysql');

        expect(sqlite.ok).toBe(false);
        expect(sqlsrv.ok).toBe(false);
        expect(mysql.ok).toBe(false);

        if (sqlite.ok || sqlsrv.ok || mysql.ok) {
            return;
        }

        expect(sqlite.issue).toEqual({
            code: 'unrecognized-plan',
            dialect: 'sqlite',
            format: 'json',
        });
        expect(sqlsrv.issue.format).toBe('text');
        expect(mysql.issue.format).toBe('xml');
    });

    it('recusa um texto que nao e daquele banco', () => {
        const result = parsePlan(MYSQL_TEXT, 'sqlite');

        expect(result.ok).toBe(false);

        if (!result.ok) {
            expect(result.issue).toEqual({
                code: 'unrecognized-plan',
                dialect: 'sqlite',
                format: 'text',
            });
        }
    });

    it('recusa JSON quebrado e texto vazio', () => {
        const broken = parsePlan('{"query_block": ', 'mysql');
        const empty = parsePlan('', 'mysql');

        expect(broken.ok).toBe(false);
        expect(empty.ok).toBe(false);

        if (!broken.ok) {
            expect(broken.issue.format).toBe('json');
        }

        if (!empty.ok) {
            expect(empty.issue.format).toBeUndefined();
        }
    });

    it('recusa JSON valido que nao e um plano', () => {
        const result = parsePlan('{"hello": "world"}', 'mysql');

        expect(result.ok).toBe(false);
    });
});
