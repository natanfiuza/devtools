import { node, parseNumber, type RawPlanNode } from './util';

/**
 * O `EXPLAIN` de texto do PostgreSQL.
 *
 * A arvore vem indentada: o no raiz nao tem seta, os filhos comecam em `->` e
 * cada nivel desloca seis colunas. As linhas de detalhe (`Filter:`,
 * `Sort Key:`) nao tem seta e ficam logo abaixo do no a que pertencem; elas
 * entram em `extra`, sem interpretacao.
 */

const NODE_LINE = /^( *)(?:->\s+)?(.+?)\s+\(cost=([^)]*)\)/;

const SKIP_LINE =
    /^\s*$|^QUERY PLAN\s*$|^-+\s*$|^\(\d+ rows?\)\s*$|^(?:Planning|Execution) Time:/;

interface Frame {
    depth: number;
    node: RawPlanNode;
}

function descriptionOf(text: string): {
    operation: string;
    target?: string;
    index?: string;
} {
    const tokens = text.trim().split(/\s+/);
    const using = tokens.indexOf('using');
    const on = tokens.indexOf('on');
    const cut = [using, on].filter((index) => index > 0);
    const end = cut.length > 0 ? Math.min(...cut) : tokens.length;
    const operation = tokens.slice(0, end).join(' ');
    const result: { operation: string; target?: string; index?: string } = {
        operation: operation === '' ? text.trim() : operation,
    };

    if (using > 0 && tokens[using + 1] !== undefined) {
        result.index = tokens[using + 1];
    }

    if (on > 0 && tokens[on + 1] !== undefined) {
        result.target = tokens[on + 1];
    }

    return result;
}

export function parsePgText(source: string): RawPlanNode[] | null {
    const roots: RawPlanNode[] = [];
    let frames: Frame[] = [];

    for (const line of source.split(/\r?\n/)) {
        if (SKIP_LINE.test(line)) {
            continue;
        }

        const match = NODE_LINE.exec(line);

        if (match === null) {
            // Detalhe do ultimo no (`Filter:`, `Sort Key:`, `Hash Cond:`).
            const detail = line.trim();

            if (detail !== '' && frames.length > 0) {
                frames[frames.length - 1]?.node.extra.push(detail);
            }

            continue;
        }

        const indent = match[1] ?? '';
        const description = descriptionOf(match[2] ?? '');
        const cost = match[3] ?? '';
        const current = node({ operation: description.operation });

        if (description.target !== undefined) {
            current.target = description.target;
        }

        if (description.index !== undefined) {
            current.index = description.index;
        }

        const total = /[\d.]+\.\.([\d.]+)/.exec(cost);

        if (total !== null) {
            current.cost = parseNumber(total[1]);
        }

        const rows = /rows=(\d+)/.exec(cost);

        if (rows !== null) {
            current.rows = parseNumber(rows[1]);
        }

        const arrow = indent === '' ? -1 : line.indexOf('->', indent.length);
        const depth = arrow < 0 ? 0 : Math.floor((arrow + 3) / 6);

        frames = frames.filter((frame) => frame.depth < depth);

        const parent = frames[frames.length - 1];

        if (parent === undefined) {
            roots.push(current);
        } else {
            parent.node.children.push(current);
        }

        frames.push({ depth, node: current });
    }

    return roots.length > 0 ? roots : null;
}
