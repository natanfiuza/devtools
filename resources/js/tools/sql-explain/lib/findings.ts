import type { DdlDialect } from '@/lib/ddl/types';
import type { PlanFinding, PlanNode } from './types';

/**
 * Os achados estruturais de um plano.
 *
 * A regra e so o que o plano diz: varredura completa, ordenacao, tabela
 * temporaria/materializacao e aviso do proprio banco. Nao ha limiar de linhas
 * nem estimativa inventada - as linhas e o custo aparecem crus no no, e a
 * pessoa decide o que eles significam para a consulta dela.
 *
 * A varredura completa carrega, quando o banco informa, o indice **que existia
 * e nao foi usado**: e a diferenca entre "varreu" e "varreu sem usar o indice".
 */

const SCAN_OPERATIONS: Record<DdlDialect, (operation: string) => boolean> = {
    mysql: () => false,
    pgsql: (operation) => operation.endsWith('Seq Scan'),
    sqlite: (operation) => operation === 'SCAN',
    sqlsrv: (operation) =>
        operation === 'Table Scan' || operation.endsWith('Index Scan'),
};

function isFullScan(dialect: DdlDialect, node: PlanNode): boolean {
    if (dialect === 'mysql') {
        return node.access === 'ALL';
    }

    return SCAN_OPERATIONS[dialect](node.operation);
}

function isSort(node: PlanNode): boolean {
    return node.operation === 'Sort' || node.extra.includes('Using filesort');
}

function isTemporary(node: PlanNode): boolean {
    return (
        node.extra.includes('Using temporary') ||
        node.operation === 'USE TEMP B-TREE' ||
        node.operation.includes('Spool')
    );
}

function isMaterialization(node: PlanNode): boolean {
    return node.operation.includes('Materialize');
}

export function findingsOf(
    dialect: DdlDialect,
    nodes: PlanNode[],
): PlanFinding[] {
    const findings: PlanFinding[] = [];

    function walk(list: PlanNode[]): void {
        for (const node of list) {
            if (isFullScan(dialect, node)) {
                const finding: PlanFinding = {
                    code: 'full-scan',
                    nodeId: node.id,
                };

                if (node.target !== undefined) {
                    finding.detail = node.target;
                }

                if (node.possible !== undefined) {
                    finding.available = node.possible;
                }

                findings.push(finding);
            }

            if (isSort(node)) {
                findings.push({ code: 'sort', nodeId: node.id });
            }

            if (isTemporary(node)) {
                findings.push({ code: 'temporary', nodeId: node.id });
            }

            if (isMaterialization(node)) {
                findings.push({ code: 'materialization', nodeId: node.id });
            }

            for (const warning of node.warnings) {
                findings.push({
                    code: 'plan-warning',
                    nodeId: node.id,
                    detail: warning,
                });
            }

            walk(node.children);
        }
    }

    walk(nodes);

    return findings;
}
