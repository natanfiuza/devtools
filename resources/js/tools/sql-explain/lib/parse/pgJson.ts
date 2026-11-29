import { node, parseNumber, textOf, type RawPlanNode } from './util';

/**
 * O `EXPLAIN (FORMAT JSON)` do PostgreSQL.
 *
 * O JSON ja e a arvore: cada objeto `Plan` tem tipo, relacao, indice, custo e
 * um `Plans` com os filhos. As condicoes (`Filter`, `Index Cond`, `Sort Key`)
 * entram em `extra`, na ordem conhecida, sem interpretacao.
 */

type Json = Record<string, unknown>;

/** As chaves de detalhe que a tela mostra, na ordem em que fazem sentido. */
const DETAIL_KEYS = [
    'Filter',
    'Index Cond',
    'Recheck Cond',
    'Hash Cond',
    'Merge Cond',
    'Join Filter',
    'Sort Key',
    'Sort Method',
    'Group Key',
    'Presorted Key',
    'Rows Removed by Filter',
];

function isObject(value: unknown): value is Json {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function detail(value: unknown): string | undefined {
    if (typeof value === 'string') {
        return textOf(value);
    }

    if (Array.isArray(value)) {
        const parts = value.filter(
            (part): part is string => typeof part === 'string',
        );

        return parts.length > 0 ? parts.join(', ') : undefined;
    }

    return undefined;
}

function planNode(plan: Json): RawPlanNode {
    const operation = textOf(plan['Node Type']) ?? 'Plan';
    const current = node({ operation });
    const target = textOf(plan['Relation Name']) ?? textOf(plan.Alias);
    const index = textOf(plan['Index Name']);
    const rows = parseNumber(plan['Plan Rows']);
    const cost = parseNumber(plan['Total Cost']);

    if (target !== undefined) {
        current.target = target;
    }

    if (index !== undefined) {
        current.index = index;
    }

    if (rows !== undefined) {
        current.rows = rows;
    }

    if (cost !== undefined) {
        current.cost = cost;
    }

    for (const key of DETAIL_KEYS) {
        const value = detail(plan[key]);

        if (value !== undefined) {
            current.extra.push(`${key}: ${value}`);
        }
    }

    if (Array.isArray(plan.Plans)) {
        current.children = plan.Plans.filter(isObject).map(planNode);
    }

    return current;
}

export function parsePgJson(source: string): RawPlanNode[] | null {
    let parsed: unknown;

    try {
        parsed = JSON.parse(source);
    } catch {
        return null;
    }

    const entries: Json[] = Array.isArray(parsed)
        ? parsed.filter(isObject)
        : isObject(parsed)
          ? [parsed]
          : [];

    const nodes = entries
        .filter((entry) => isObject(entry.Plan))
        .map((entry) => planNode(entry.Plan as Json));

    return nodes.length > 0 ? nodes : null;
}
