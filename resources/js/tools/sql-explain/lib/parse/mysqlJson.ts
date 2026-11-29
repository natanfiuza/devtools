import { node, parseNumber, textOf, type RawPlanNode } from './util';

/**
 * O `EXPLAIN FORMAT=JSON` do MySQL.
 *
 * O JSON nao e uma arvore uniforme: o bloco raiz (`query_block`) pode ter uma
 * tabela, um `nested_loop`, um `ordering_operation`, um `grouping_operation`
 * ou um `union_result`, e cada um guarda o proximo passo. O leitor traduz
 * esses envelopes para nos - `Sort`, `Group`, `Union`, `Nested Loop`,
 * `Materialize` - e deixa a tabela no no de baixo.
 */

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function objects(value: unknown): Json[] {
    return Array.isArray(value) ? value.filter(isObject) : [];
}

function possibleKeys(value: unknown): string | undefined {
    if (Array.isArray(value)) {
        const keys = value.filter(
            (key): key is string => typeof key === 'string' && key !== '',
        );

        return keys.length > 0 ? keys.join(', ') : undefined;
    }

    return textOf(value);
}

function tableNode(table: Json): RawPlanNode {
    const access = textOf(table.access_type);
    const current = node({ operation: access ?? 'table' });

    if (access !== undefined) {
        current.access = access;
    }

    const target = textOf(table.table_name);

    if (target !== undefined) {
        current.target = target;
    }

    const index = textOf(table.key);

    if (index !== undefined) {
        current.index = index;
    }

    const possible = possibleKeys(table.possible_keys);

    if (possible !== undefined) {
        current.possible = possible;
    }

    const rows = parseNumber(table.rows_examined_per_scan);

    if (rows !== undefined) {
        current.rows = rows;
    }

    const cost = isObject(table.cost_info)
        ? parseNumber(table.cost_info.prefix_cost)
        : undefined;

    if (cost !== undefined) {
        current.cost = cost;
    }

    const condition = textOf(table.attached_condition);

    if (condition !== undefined) {
        current.extra.push(condition);
    }

    if (table.using_index === true) {
        current.extra.push('Using index');
    }

    const buffer = textOf(table.using_join_buffer);

    if (buffer !== undefined) {
        current.extra.push(`Using ${buffer}`);
    }

    const subquery = table.materialized_from_subquery;

    if (isObject(subquery)) {
        const materialized = node({ operation: 'Materialize' });

        if (subquery.using_temporary_table === true) {
            materialized.extra.push('Using temporary');
        }

        if (isObject(subquery.query_block)) {
            materialized.children = blockNodes(subquery.query_block);
        }

        current.children.push(materialized);
    }

    return current;
}

/** O que um passo do `nested_loop` ou uma especificacao do `union_result` e. */
function entryNodes(entry: Json): RawPlanNode[] {
    if (isObject(entry.table)) {
        return [tableNode(entry.table)];
    }

    if (isObject(entry.duplicates_removal)) {
        const distinct = node({ operation: 'Distinct' });

        distinct.children = blockNodes(entry.duplicates_removal);

        return [distinct];
    }

    return blockNodes(entry);
}

function blockNodes(block: Json): RawPlanNode[] {
    if (isObject(block.table)) {
        return [tableNode(block.table)];
    }

    if (Array.isArray(block.nested_loop)) {
        const loop = node({ operation: 'Nested Loop' });

        for (const entry of objects(block.nested_loop)) {
            loop.children.push(...entryNodes(entry));
        }

        return [loop];
    }

    if (isObject(block.ordering_operation)) {
        const ordering = block.ordering_operation;
        const sort = node({ operation: 'Sort' });

        if (ordering.using_filesort === true) {
            sort.extra.push('Using filesort');
        }

        sort.children = blockNodes(ordering);

        return [sort];
    }

    if (isObject(block.grouping_operation)) {
        const grouping = block.grouping_operation;
        const group = node({ operation: 'Group' });

        if (grouping.using_temporary_table === true) {
            group.extra.push('Using temporary');
        }

        group.children = blockNodes(grouping);

        return [group];
    }

    if (isObject(block.duplicates_removal)) {
        const distinct = node({ operation: 'Distinct' });

        distinct.children = blockNodes(block.duplicates_removal);

        return [distinct];
    }

    if (isObject(block.union_result)) {
        const result = block.union_result;
        const union = node({ operation: 'Union' });
        const name = textOf(result.table_name);

        if (name !== undefined) {
            union.target = name;
        }

        for (const specification of objects(result.query_specifications)) {
            if (isObject(specification.query_block)) {
                union.children.push(...blockNodes(specification.query_block));
            }
        }

        return [union];
    }

    return [];
}

export function parseMysqlJson(source: string): RawPlanNode[] | null {
    let parsed: unknown;

    try {
        parsed = JSON.parse(source);
    } catch {
        return null;
    }

    const blocks: Json[] = [];

    if (isObject(parsed) && isObject(parsed.query_block)) {
        blocks.push(parsed.query_block);
    } else if (Array.isArray(parsed)) {
        for (const item of parsed) {
            if (isObject(item) && isObject(item.query_block)) {
                blocks.push(item.query_block);
            }
        }
    }

    if (blocks.length === 0) {
        return null;
    }

    const nodes = blocks.flatMap(blockNodes);

    return nodes.length > 0 ? nodes : null;
}
