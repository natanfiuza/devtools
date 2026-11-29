import { fakerExpression } from '../fake';
import { modelName } from '../naming';
import { codeLines, phpString } from '../php';
import { mapType } from '../typemap';
import type { EmittedFile } from './common';
import type { DdlColumn, DdlDocument, DdlTable, DdlWarning } from '../types';

/**
 * O emissor de factory.
 *
 * `id` automatico fica de fora (o banco gera); FK para uma tabela do proprio
 * DDL vira `Pai::factory()`; FK para fora do DDL vira `1` com aviso (ou
 * `null`, se a coluna aceita nulo). Tipo sem idioma vira TODO e aviso.
 */

export interface FactoryOptions {
    /** O documento inteiro: o pai de uma FK pode estar em outra tabela. */
    document: DdlDocument;
}

function parentFor(
    column: DdlColumn,
    table: DdlTable,
    document: DdlDocument,
): DdlTable | null {
    const foreign = table.foreignKeys.find(
        (candidate) =>
            candidate.columns.length === 1 &&
            candidate.columns[0] === column.name,
    );

    if (foreign === undefined) {
        return null;
    }

    return (
        document.tables.find((candidate) => candidate.name === foreign.table) ??
        null
    );
}

export function emitFactory(
    table: DdlTable,
    options: FactoryOptions,
): EmittedFile {
    const warnings: DdlWarning[] = [];
    const model = modelName(table.name);

    if (model.uncertain) {
        warnings.push({
            code: 'singular-uncertain',
            table: table.name,
            detail: table.name,
        });
    }

    const imports = new Set<string>([`use App\\Models\\${model.name};`]);
    const entries: string[] = [];
    let needsStr = false;

    for (const column of table.columns) {
        if (column.autoIncrement) {
            continue;
        }

        const foreign = table.foreignKeys.find(
            (candidate) =>
                candidate.columns.length === 1 &&
                candidate.columns[0] === column.name,
        );
        const parent = parentFor(column, table, options.document);

        if (column.name === 'created_at' || column.name === 'updated_at') {
            entries.push(`${phpString(column.name)} => now(),`);

            continue;
        }

        // `Id` e `id`: o SQL Server nao diferencia maiusculas por padrao, e o
        // dump com PascalCase continua sendo a convencao do Laravel.
        if (
            parent !== null &&
            foreign !== undefined &&
            foreign.references[0]?.toLowerCase() === 'id'
        ) {
            const parentModel = modelName(parent.name).name;

            imports.add(`use App\\Models\\${parentModel};`);
            entries.push(
                `${phpString(column.name)} => ${parentModel}::factory(),`,
            );

            continue;
        }

        if (foreign !== undefined) {
            if (column.nullable) {
                entries.push(`${phpString(column.name)} => null,`);
            } else {
                warnings.push({
                    code: 'fk-unmapped',
                    table: table.name,
                    column: column.name,
                    detail: foreign.table,
                });
                entries.push(`${phpString(column.name)} => 1,`);
            }

            continue;
        }

        if (column.nullable && column.name.endsWith('_at')) {
            entries.push(`${phpString(column.name)} => null,`);

            continue;
        }

        const type = mapType(options.document.dialect, column.rawType, {
            autoIncrement: column.autoIncrement,
        });

        if (type === null) {
            entries.push(
                `// TODO: tipo "${column.rawType}" nao suportado (coluna ${column.name})`,
            );
            warnings.push({
                code: 'type-unsupported',
                table: table.name,
                column: column.name,
                detail: column.rawType,
            });

            continue;
        }

        const expression = fakerExpression(column, type, column.unique);

        if (expression === null) {
            entries.push(
                `// TODO: tipo "${column.rawType}" nao suportado (coluna ${column.name})`,
            );
            warnings.push({
                code: 'type-unsupported',
                table: table.name,
                column: column.name,
                detail: column.rawType,
            });

            continue;
        }

        if (expression.includes('Str::')) {
            needsStr = true;
        }

        entries.push(`${phpString(column.name)} => ${expression},`);
    }

    if (needsStr) {
        imports.add('use Illuminate\\Support\\Str;');
    }

    imports.add('use Illuminate\\Database\\Eloquent\\Factories\\Factory;');

    const sortedImports = [...imports].sort();

    const code = codeLines([
        '<?php',
        '',
        'namespace Database\\Factories;',
        '',
        ...sortedImports,
        '',
        '/**',
        ` * @extends Factory<${model.name}>`,
        ' */',
        `class ${model.name}Factory extends Factory`,
        '{',
        `    protected $model = ${model.name}::class;`,
        '',
        '    /**',
        '     * @return array<string, mixed>',
        '     */',
        '    public function definition(): array',
        '    {',
        '        return [',
        ...entries.map((entry) => `            ${entry}`),
        '        ];',
        '    }',
        '}',
    ]);

    return {
        filename: `${model.name}Factory.php`,
        code,
        warnings,
    };
}
