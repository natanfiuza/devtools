import { emitFactory } from '@/lib/ddl/emit/factory';
import { emitSeeder } from '@/lib/ddl/emit/seeder';
import { sortByForeignKeys } from '@/lib/ddl/order';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlWarning } from '@/lib/ddl/types';
import type {
    GeneratedMockFile,
    SchemaMockDataRequest,
    SchemaMockDataResult,
} from '../types';
import { mockRows } from './mock';

/**
 * O lote de uma entrada de DDL: uma Factory por tabela e o seeder no fim.
 *
 * A funcao e pura e e a mesma na tela e no worker. A ordem das abas segue o
 * DDL (o que a pessoa escreveu); a ordem das factories e a mesma, e a ordem dos
 * inserts do seeder e a **topologica**: o pai entra antes do filho, e a FK
 * aponta para um id que ja existe.
 *
 * Avisos repetidos saem uma vez so: o mock e a factory avisam do mesmo tipo
 * desconhecido, e a tela nao precisa dizer duas vezes.
 */

function warningKey(warning: DdlWarning): string {
    return [
        warning.code,
        warning.table ?? '',
        warning.column ?? '',
        warning.detail ?? '',
    ].join('|');
}

function dedupe(warnings: DdlWarning[]): DdlWarning[] {
    const seen = new Set<string>();
    const unique: DdlWarning[] = [];

    for (const warning of warnings) {
        const key = warningKey(warning);

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        unique.push(warning);
    }

    return unique;
}

export function generateMockData(
    request: SchemaMockDataRequest,
): SchemaMockDataResult {
    const parsed = parseDdl(request.source, request.dialect);

    if (!parsed.ok) {
        return { ok: false, issue: parsed.issue };
    }

    const document = parsed.document;
    const order = sortByForeignKeys(document.tables);
    const mock = mockRows(document, order.tables, {
        seed: request.seed,
        rows: request.rows,
    });

    const warnings = [...document.warnings, ...mock.warnings];
    const files: GeneratedMockFile[] = [];

    for (const table of document.tables) {
        const factory = emitFactory(table, { document });

        files.push({ filename: factory.filename, code: factory.code });
        warnings.push(...factory.warnings);
    }

    // Sem tabela nao ha o que semear: um `DemoSeeder` vazio seria so ruido na
    // tela, e o painel de saida explica que nao veio `CREATE TABLE`.
    if (mock.tables.length > 0) {
        const seeder = emitSeeder(mock.tables, { cycles: order.cycles });

        files.push({ filename: seeder.filename, code: seeder.code });
        warnings.push(...seeder.warnings);
    }

    const columns = document.tables.reduce(
        (total, table) => total + table.columns.length,
        0,
    );

    return {
        ok: true,
        dialect: request.dialect,
        files,
        warnings: dedupe(warnings),
        tables: document.tables.length,
        columns,
        rows: mock.rows,
    };
}
