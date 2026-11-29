import { node, parseNumber, textOf, type RawPlanNode } from './util';

/**
 * O `EXPLAIN` classico do MySQL: uma tabela de texto com uma linha por
 * acesso.
 *
 * As colunas sao lidas pelo **nome do cabecalho**, e nao pela posicao: versoes
 * diferentes do MySQL acrescentam colunas (`partitions`, `key_len`, `ref`), e
 * a leitura nao pode depender do numero delas. As linhas nao formam arvore;
 * cada uma vira um no de topo, na ordem do plano.
 */

/** `| a | b |` → `['a', 'b']`; o primeiro e o ultimo pedaco sao vazios. */
function cells(line: string): string[] {
    const parts = line.split('|');

    return parts.slice(1, -1).map((part) => part.trim());
}

function headerIndexes(header: string[]): { extra: number } | null {
    const index = (name: string): number =>
        header.findIndex((cell) => cell.toLowerCase() === name);

    // Sem `select_type`/`type` nao e a tabela do EXPLAIN; e outro texto.
    if (index('select_type') < 0 || index('type') < 0) {
        return null;
    }

    return { extra: index('extra') };
}

export function parseMysqlText(source: string): RawPlanNode[] | null {
    const lines = source.split(/\r?\n/);
    const start = lines.findIndex(
        (line) => line.includes('|') && /select_type/i.test(line),
    );

    if (start < 0) {
        return null;
    }

    const header = cells(lines[start] ?? '').map((cell) => cell.toLowerCase());
    const columns = headerIndexes(header);

    if (columns === null) {
        return null;
    }

    const at = (row: string[], name: string): string | undefined => {
        const index = header.indexOf(name);

        return index < 0 ? undefined : row[index];
    };

    const nodes: RawPlanNode[] = [];

    for (const line of lines.slice(start + 1)) {
        if (!line.trim().startsWith('|')) {
            // A tabela termina no `+---+` (ou em qualquer texto depois dela).
            if (nodes.length > 0) {
                break;
            }

            continue;
        }

        const row = cells(line);
        const operation = textOf(at(row, 'select_type'));

        if (operation === undefined) {
            continue;
        }

        const extra: string[] = [];

        for (const part of (textOf(at(row, 'extra')) ?? '').split(';')) {
            const token = part.trim();

            if (token !== '') {
                extra.push(token);
            }
        }

        const filtered = textOf(at(row, 'filtered'));

        if (filtered !== undefined) {
            extra.push(`filtered=${filtered}`);
        }

        const current: RawPlanNode = node({ operation, extra });
        const target = textOf(at(row, 'table'));
        const access = textOf(at(row, 'type'));
        const index = textOf(at(row, 'key'));
        const possible = textOf(at(row, 'possible_keys'));
        const rows = parseNumber(at(row, 'rows'));

        if (target !== undefined) {
            current.target = target;
        }

        if (access !== undefined) {
            current.access = access;
        }

        if (index !== undefined) {
            current.index = index;
        }

        if (possible !== undefined) {
            current.possible = possible;
        }

        if (rows !== undefined) {
            current.rows = rows;
        }

        nodes.push(current);
    }

    return nodes.length > 0 ? nodes : null;
}
