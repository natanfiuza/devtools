import { flattenNodes } from './parse/util';
import type { FlatPlanNode, PlanDocument } from './types';

/**
 * O relatorio de texto que a pessoa copia.
 *
 * O motor nao tem idioma: a tela entrega o titulo, os rotulos e as linhas dos
 * achados ja traduzidos (o mesmo padrao do relatorio do `cron-explainer`). O
 * que vem do plano - operacao, tabela, indice, linhas, custo - sai cru.
 */

export interface ReportLabels {
    /** O titulo completo, com dialeto e formato, montado pela tela. */
    title: string;
    nodes: string;
    findings: string;
    /** O recado de "nenhum achado", ja traduzido. */
    none: string;
    /** Cada achado em uma linha, ja traduzido pela tela. */
    findingLines: string[];
}

function nodeLine(flat: FlatPlanNode): string {
    const { node, depth } = flat;
    const parts = [node.operation];

    if (node.target !== undefined) {
        parts.push(`[${node.target}]`);
    }

    if (node.index !== undefined) {
        parts.push(`(${node.index})`);
    }

    if (node.access !== undefined && node.access !== node.operation) {
        parts.push(node.access);
    }

    if (node.rows !== undefined) {
        parts.push(`rows=${node.rows}`);
    }

    if (node.cost !== undefined) {
        parts.push(`cost=${node.cost}`);
    }

    return `${'  '.repeat(depth)}- ${parts.join(' ')}`;
}

export function buildReport(
    document: PlanDocument,
    labels: ReportLabels,
): string {
    const lines: string[] = [labels.title, '', `${labels.nodes}:`];

    for (const flat of flattenNodes(document.nodes)) {
        lines.push(nodeLine(flat));
    }

    lines.push('', `${labels.findings}:`);

    if (labels.findingLines.length === 0) {
        lines.push(`- ${labels.none}`);
    } else {
        for (const finding of labels.findingLines) {
            lines.push(`- ${finding}`);
        }
    }

    return lines.join('\n');
}
