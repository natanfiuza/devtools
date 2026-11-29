import type { DdlTable } from './types';

/**
 * A ordem topologica por FK.
 *
 * Pai antes de filho e o que deixa a migration rodar com as constraints
 * ligadas e o rollback na ordem certa; no seed, e o que permite inserir com os
 * FKs validos. Auto-relacionamento nao conta como ciclo (a linha aponta para
 * outra linha da mesma tabela). Um ciclo entre tabelas distintas e reportado:
 * quem chama decide avisar, e as tabelas do ciclo vao para o fim na ordem do
 * documento.
 */

export interface TableOrder {
    tables: DdlTable[];
    /** Cada ciclo como os nomes encontrados na busca, na ordem da pilha. */
    cycles: string[][];
}

export function sortByForeignKeys(tables: DdlTable[]): TableOrder {
    const byName = new Map(tables.map((table) => [table.name, table]));
    const cyclic = new Set<string>();
    const cycles: string[][] = [];
    const seenCycles = new Set<string>();
    const state = new Map<string, 'visiting' | 'done'>();
    const stack: string[] = [];

    const recordCycle = (from: string): void => {
        const start = stack.indexOf(from);

        if (start === -1) {
            return;
        }

        const members = stack.slice(start);
        const key = [...members].sort().join('|');

        if (seenCycles.has(key)) {
            return;
        }

        seenCycles.add(key);
        cycles.push(members);

        for (const name of members) {
            cyclic.add(name);
        }
    };

    const mark = (table: DdlTable): void => {
        if (state.has(table.name)) {
            return;
        }

        state.set(table.name, 'visiting');
        stack.push(table.name);

        for (const foreign of table.foreignKeys) {
            if (foreign.table === table.name) {
                continue;
            }

            const parent = byName.get(foreign.table);

            if (parent === undefined) {
                continue;
            }

            if (state.get(parent.name) === 'visiting') {
                recordCycle(parent.name);

                continue;
            }

            mark(parent);
        }

        stack.pop();
        state.set(table.name, 'done');
    };

    for (const table of tables) {
        mark(table);
    }

    const ordered: DdlTable[] = [];
    const finished = new Set<string>();

    const place = (table: DdlTable): void => {
        if (finished.has(table.name) || cyclic.has(table.name)) {
            return;
        }

        finished.add(table.name);

        for (const foreign of table.foreignKeys) {
            const parent = byName.get(foreign.table);

            // O ciclo foi quebrado; a tabela do ciclo e posicionada depois.
            if (parent === undefined || cyclic.has(parent.name)) {
                continue;
            }

            place(parent);
        }

        ordered.push(table);
    };

    for (const table of tables) {
        place(table);
    }

    for (const table of tables) {
        if (cyclic.has(table.name) && !finished.has(table.name)) {
            finished.add(table.name);
            ordered.push(table);
        }
    }

    return { tables: ordered, cycles };
}
