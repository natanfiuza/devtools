import type { FlatPlanNode, PlanNode } from '../types';

/**
 * O no antes da numeracao: os leitores montam a arvore e o `parsePlan` numera
 * em profundidade, para a tela nao depender da ordem de construcao.
 */
export interface RawPlanNode {
    operation: string;
    target?: string;
    access?: string;
    index?: string;
    possible?: string;
    rows?: number;
    cost?: number;
    extra: string[];
    warnings: string[];
    children: RawPlanNode[];
}

export function node(
    partial: Partial<RawPlanNode> & { operation: string },
): RawPlanNode {
    return {
        extra: [],
        warnings: [],
        children: [],
        ...partial,
    };
}

/** Numero de um campo que veio como numero no JSON ou como texto (`"1.20"`). */
export function parseNumber(value: unknown): number | undefined {
    if (typeof value === 'number') {
        return Number.isFinite(value) ? value : undefined;
    }

    if (typeof value !== 'string') {
        return undefined;
    }

    const trimmed = value.trim();

    if (trimmed === '') {
        return undefined;
    }

    const parsed = Number(trimmed);

    return Number.isFinite(parsed) ? parsed : undefined;
}

/** Texto limpo de um campo: vazio e `NULL` do MySQL viram `undefined`. */
export function textOf(value: unknown): string | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }

    const trimmed = value.trim();

    return trimmed === '' || trimmed.toUpperCase() === 'NULL'
        ? undefined
        : trimmed;
}

/** Numera os nos em profundidade, na ordem em que a tela os le. */
export function numberNodes(nodes: RawPlanNode[]): PlanNode[] {
    let next = 1;

    function walk(list: RawPlanNode[]): PlanNode[] {
        return list.map((current) => {
            const numbered: PlanNode = {
                id: next,
                operation: current.operation,
                extra: current.extra,
                warnings: current.warnings,
                children: [],
            };

            next += 1;

            if (current.target !== undefined) {
                numbered.target = current.target;
            }

            if (current.access !== undefined) {
                numbered.access = current.access;
            }

            if (current.index !== undefined) {
                numbered.index = current.index;
            }

            if (current.possible !== undefined) {
                numbered.possible = current.possible;
            }

            if (current.rows !== undefined) {
                numbered.rows = current.rows;
            }

            if (current.cost !== undefined) {
                numbered.cost = current.cost;
            }

            numbered.children = walk(current.children);

            return numbered;
        });
    }

    return walk(nodes);
}

/** A arvore achatada para a tela, com a profundidade de cada no. */
export function flattenNodes(
    nodes: PlanNode[],
    depth = 0,
    list: FlatPlanNode[] = [],
): FlatPlanNode[] {
    for (const current of nodes) {
        list.push({ node: current, depth });
        flattenNodes(current.children, depth + 1, list);
    }

    return list;
}

/** Os avisos do proprio plano, na ordem em que aparecem na arvore. */
export function collectWarnings(nodes: PlanNode[]): string[] {
    return flattenNodes(nodes).flatMap((flat) => flat.node.warnings);
}
