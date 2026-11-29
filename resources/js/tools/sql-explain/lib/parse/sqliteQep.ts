import { node, type RawPlanNode } from './util';

/**
 * O `EXPLAIN QUERY PLAN` do SQLite.
 *
 * A saida e uma arvore desenhada com `|--` e `` `-- ``: cada tres colunas de
 * recuo e um nivel. As linhas falam em `SCAN` (varredura), `SEARCH` (acesso
 * pelo indice, quando ha `USING INDEX`) e `USE TEMP B-TREE`, que e a ordenacao
 * ou o agrupamento temporario.
 */

const PLAN_LINE =
    /^[|` ]*(?:--\s*)?(?:SCAN|SEARCH|USE TEMP B-TREE|CO-ROUTINE|MULTI-INDEX|MERGE|MULTIPLEXER)\b/;

interface Frame {
    depth: number;
    node: RawPlanNode;
}

function parseScan(text: string): RawPlanNode | null {
    const match = /^(SCAN|SEARCH)\s+(.+)$/.exec(text);

    if (match === null) {
        return null;
    }

    const operation = match[1] ?? 'SCAN';
    let rest = (match[2] ?? '').trim();

    if (rest.startsWith('TABLE ')) {
        rest = rest.slice('TABLE '.length);
    }

    const space = rest.indexOf(' ');
    let target = space < 0 ? rest : rest.slice(0, space);

    rest = space < 0 ? '' : rest.slice(space + 1).trim();

    // `SCAN SUBQUERY 1` e `SCAN CONSTANT ROW`: o alvo e a frase inteira.
    if (space >= 0 && (target === 'SUBQUERY' || target === 'CONSTANT')) {
        target = `${target} ${rest}`;
        rest = '';
    }

    const current = node({ operation });

    if (target !== '') {
        current.target = target;
    }

    const using = /^USING\s+(.+)$/.exec(rest);

    if (using === null) {
        if (rest !== '') {
            current.extra.push(rest);
        }

        return current;
    }

    let tail = using[1] ?? '';

    if (tail.startsWith('INTEGER PRIMARY KEY')) {
        current.extra.push(`USING ${tail}`);

        return current;
    }

    if (tail.startsWith('COVERING ')) {
        tail = tail.slice('COVERING '.length);
    }

    const index = /^INDEX\s+(\S+)\s*(.*)$/.exec(tail);

    if (index === null) {
        current.extra.push(`USING ${using[1]}`);

        return current;
    }

    current.index = index[1];

    if ((index[2] ?? '') !== '') {
        current.extra.push((index[2] ?? '').trim());
    }

    return current;
}

function parseLine(text: string): RawPlanNode {
    if (text.startsWith('USE TEMP B-TREE')) {
        const current = node({ operation: 'USE TEMP B-TREE' });
        const rest = text.slice('USE TEMP B-TREE'.length).trim();

        if (rest !== '') {
            current.extra.push(rest);
        }

        return current;
    }

    const scan = parseScan(text);

    if (scan !== null) {
        return scan;
    }

    // `CO-ROUTINE 1`, `MULTI-INDEX OR`: o primeiro pedaco e a operacao.
    const tokens = text.split(/\s+/);
    const current = node({ operation: tokens[0] ?? text });

    if (tokens[1] !== undefined) {
        current.target = tokens[1];
    }

    if (tokens.length > 2) {
        current.extra.push(tokens.slice(2).join(' '));
    }

    return current;
}

export function parseSqliteQep(source: string): RawPlanNode[] | null {
    const roots: RawPlanNode[] = [];
    let frames: Frame[] = [];
    let sawPlan = false;

    for (const raw of source.split(/\r?\n/)) {
        const line = raw.replace(/\s+$/, '');

        if (line.trim() === '' || /^QUERY PLAN\s*$/i.test(line)) {
            continue;
        }

        if (!PLAN_LINE.test(line)) {
            continue;
        }

        sawPlan = true;

        const cleaned = line
            .replace(/^[|` ]*/, '')
            .replace(/^--\s*/, '')
            .trim();

        if (cleaned === '') {
            continue;
        }

        const current = parseLine(cleaned);
        const separator = line.indexOf('--');
        const depth = separator < 0 ? 1 : Math.floor((separator - 1) / 3) + 1;

        frames = frames.filter((frame) => frame.depth < depth);

        const parent = frames[frames.length - 1];

        if (parent === undefined) {
            roots.push(current);
        } else {
            parent.node.children.push(current);
        }

        frames.push({ depth, node: current });
    }

    return sawPlan && roots.length > 0 ? roots : null;
}
