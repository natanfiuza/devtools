import { codeLines, indent, phpString, phpValue, type PhpScalar } from '../php';
import type { EmittedFile } from './common';
import type { DdlWarning } from '../types';

/**
 * O emissor do seeder de demonstracao.
 *
 * Os dados chegam prontos e na ordem topologica; o emissor so escreve as
 * linhas com os ids explicitos. O ciclo de FK vira comentario no arquivo **e**
 * aviso na tela: a ordem mandou as tabelas do ciclo para o fim, e inserir
 * pode precisar da constraint desligada.
 */

export interface SeedRow {
    [column: string]: PhpScalar;
}

export interface SeedTable {
    table: string;
    rows: SeedRow[];
}

export interface SeederOptions {
    /** Ciclos de FK detectados pela ordenacao. */
    cycles?: string[][];
}

function rowLine(row: SeedRow): string {
    const entries = Object.entries(row).map(
        ([column, value]) => `${phpString(column)} => ${phpValue(value)}`,
    );

    return `[${entries.join(', ')}],`;
}

export function emitSeeder(
    tables: SeedTable[],
    options: SeederOptions = {},
): EmittedFile {
    const warnings: DdlWarning[] = [];
    const lines: string[] = [];

    for (const cycle of options.cycles ?? []) {
        warnings.push({
            code: 'fk-cycle',
            detail: cycle.join(', '),
        });
    }

    for (const table of tables) {
        if (table.rows.length === 0) {
            continue;
        }

        const rows = table.rows
            .map((row) => indent(rowLine(row), 1))
            .join('\n');

        lines.push(`DB::table(${phpString(table.table)})->insert([`);
        lines.push(rows);
        lines.push(']);');
    }

    const comment =
        (options.cycles ?? []).length === 0
            ? []
            : [
                  '/**',
                  ' * Dados de demonstracao gerados pelo schema-mock-data.',
                  ' *',
                  ...(options.cycles ?? []).map(
                      (cycle) => ` * Ciclo de FK: ${cycle.join(', ')}.`,
                  ),
                  ' * A ordem de insercao dessas tabelas segue o DDL e pode',
                  ' * precisar da checagem de FK desligada.',
                  ' */',
              ];

    const code = codeLines([
        '<?php',
        '',
        'namespace Database\\Seeders;',
        '',
        'use Illuminate\\Database\\Seeder;',
        'use Illuminate\\Support\\Facades\\DB;',
        '',
        ...comment,
        ...(comment.length > 0 ? [''] : []),
        'class DemoSeeder extends Seeder',
        '{',
        '    public function run(): void',
        '    {',
        ...lines.map((line) => indent(line, 2)),
        '    }',
        '}',
    ]);

    return {
        filename: 'DemoSeeder.php',
        code,
        warnings,
    };
}
