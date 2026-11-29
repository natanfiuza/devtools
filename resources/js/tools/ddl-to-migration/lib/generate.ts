import { emitMigration } from '@/lib/ddl/emit/migration';
import { sortByForeignKeys } from '@/lib/ddl/order';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlWarning } from '@/lib/ddl/types';
import type {
    DdlToMigrationRequest,
    DdlToMigrationResult,
    GeneratedMigration,
} from '../types';

/**
 * O lote de migrations.
 *
 * O parse e a ordem topologica por FK vem antes dos emissores: o **nome do
 * arquivo** leva a data e a hora do navegador, uma tabela por segundo, na ordem
 * em que a migration precisa rodar (pai antes de filho). As **abas** seguem a
 * ordem do DDL, por isso o lote monta os arquivos na ordem do documento e so o
 * timestamp de cada um vem da ordem topologica.
 *
 * A funcao e pura: o relogio chega no pedido, e o worker chama a mesma funcao.
 */

const pad = (value: number): string => String(value).padStart(2, '0');

/** `YYYY_MM_DD_HHMMSS` no fuso do navegador, como no nome das migrations. */
export function stampOf(ms: number): string {
    const date = new Date(ms);

    return [
        date.getFullYear(),
        '_',
        pad(date.getMonth() + 1),
        '_',
        pad(date.getDate()),
        '_',
        pad(date.getHours()),
        pad(date.getMinutes()),
        pad(date.getSeconds()),
    ].join('');
}

export function generateMigrations(
    request: DdlToMigrationRequest,
): DdlToMigrationResult {
    const parsed = parseDdl(request.source, request.dialect);

    if (!parsed.ok) {
        return { ok: false, issue: parsed.issue };
    }

    const document = parsed.document;
    const order = sortByForeignKeys(document.tables);
    const warnings: DdlWarning[] = [...document.warnings];

    // Cada tabela do ciclo avisa uma vez, com as tabelas do ciclo no detalhe:
    // a ordem do documento foi mantida, e a migration pode precisar de uma
    // segunda passada para as constraints.
    for (const cycle of order.cycles) {
        warnings.push({ code: 'fk-cycle', detail: cycle.join(', ') });
    }

    const stamps = new Map<string, string>();

    order.tables.forEach((table, index) => {
        stamps.set(table.name, stampOf(request.nowMs + index * 1000));
    });

    const fallback = stampOf(request.nowMs);

    const files: GeneratedMigration[] = document.tables.map((table) => {
        const emitted = emitMigration(table, {
            dialect: request.dialect,
            timestamp: stamps.get(table.name) ?? fallback,
        });

        warnings.push(...emitted.warnings);

        return {
            table: table.name,
            filename: emitted.filename,
            code: emitted.code,
        };
    });

    return {
        ok: true,
        dialect: request.dialect,
        files,
        warnings,
        tables: document.tables.length,
        columns: document.tables.reduce(
            (total, table) => total + table.columns.length,
            0,
        ),
    };
}
