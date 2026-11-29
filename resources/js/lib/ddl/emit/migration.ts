import { mapType } from '../typemap';
import { tableForColumn } from '../naming';
import { codeLines, phpString, phpValue } from '../php';
import { deleteChain, updateChain, type EmittedFile } from './common';
import type {
    DdlColumn,
    DdlDialect,
    DdlForeignKey,
    DdlTable,
    DdlWarning,
    NeutralType,
} from '../types';

/**
 * O emissor de migration.
 *
 * O DDL e neutro; a saida e o idioma do Laravel (`id()`, `timestamps()`,
 * `foreignId()->constrained()`), com o tipo desconhecido virando TODO e aviso
 * em vez de uma coluna inventada. O timestamp chega pronto de quem monta o
 * lote: o emissor nao olha o relogio, e o teste fixa a data.
 */

export interface MigrationOptions {
    /** O dialeto de origem: o mesmo DDL tem tipos diferentes por dialeto. */
    dialect: DdlDialect;
    /** `YYYY_MM_DD_HHMMSS`, ja calculado pelo lote. */
    timestamp: string;
}

function isDateTimeType(
    type: NeutralType | null,
): type is
    | { kind: 'datetime'; timezone: boolean }
    | { kind: 'timestamp'; timezone: boolean } {
    return (
        type !== null && (type.kind === 'datetime' || type.kind === 'timestamp')
    );
}

/** A chamada de tipo para a coluna, antes dos modificadores. */
function typeCall(column: DdlColumn, type: NeutralType): string {
    const name = phpString(column.name);
    const prefix = '$table';

    switch (type.kind) {
        case 'integer': {
            const size = {
                tiny: 'Tiny',
                small: 'Small',
                medium: 'Medium',
                int: '',
                big: 'Big',
            }[type.size];
            const method = type.unsigned
                ? `unsigned${size}Integer`
                : size === ''
                  ? 'integer'
                  : `${size.charAt(0).toLowerCase()}${size.slice(1)}Integer`;

            return `${prefix}->${method}(${name})`;
        }
        case 'decimal':
            if (type.precision !== null && type.scale !== null) {
                return `${prefix}->decimal(${name}, ${type.precision}, ${type.scale})`;
            }

            if (type.precision !== null) {
                return `${prefix}->decimal(${name}, ${type.precision})`;
            }

            return `${prefix}->decimal(${name})`;
        case 'float':
            return `${prefix}->float(${name})`;
        case 'double':
            return `${prefix}->double(${name})`;
        case 'boolean':
            return `${prefix}->boolean(${name})`;
        case 'string':
            return type.length === null
                ? `${prefix}->string(${name})`
                : `${prefix}->string(${name}, ${type.length})`;
        case 'text': {
            const method = {
                tiny: 'tinyText',
                default: 'text',
                medium: 'mediumText',
                long: 'longText',
            }[type.variant];

            return `${prefix}->${method}(${name})`;
        }
        case 'date':
            return `${prefix}->date(${name})`;
        case 'time':
            return `${prefix}->time(${name})`;
        case 'datetime':
            return `${prefix}->${type.timezone ? 'dateTimeTz' : 'dateTime'}(${name})`;
        case 'timestamp':
            return `${prefix}->${type.timezone ? 'timestampTz' : 'timestamp'}(${name})`;
        case 'enum': {
            const values = type.values
                .map((value) => phpString(value))
                .join(', ');

            return `${prefix}->enum(${name}, [${values}])`;
        }
        case 'json':
            return `${prefix}->json(${name})`;
        case 'uuid':
            return `${prefix}->uuid(${name})`;
        case 'binary':
            return `${prefix}->binary(${name})`;
        case 'ip':
            return `${prefix}->ipAddress(${name})`;
        default:
            return `${prefix}->string(${name})`;
    }
}

/** O auto-incremento no menor idioma: `id()` para o `id` big, e o resto. */
function incrementsCall(column: DdlColumn, type: NeutralType): string {
    const name = phpString(column.name);

    if (type.kind !== 'integer') {
        return typeCall(column, type);
    }

    if (type.size === 'big' && column.name === 'id') {
        return '$table->id()';
    }

    switch (type.size) {
        case 'big':
            return `$table->bigIncrements(${name})`;
        case 'medium':
            return `$table->mediumIncrements(${name})`;
        case 'small':
            return `$table->smallIncrements(${name})`;
        case 'tiny':
            return `$table->tinyIncrements(${name})`;
        default:
            return `$table->increments(${name})`;
    }
}

/** `CURRENT_TIMESTAMP`, `now()` e variantes viram `useCurrent()`. */
function isCurrentTimestamp(expression: string): boolean {
    const text = expression.replace(/\s+/g, ' ').trim().toUpperCase();

    return (
        /^CURRENT_TIMESTAMP(\(\d+\))?$/.test(text) ||
        /^NOW\(\)$/.test(text) ||
        /^LOCALTIMESTAMP(\(\d+\))?$/.test(text)
    );
}

/** O `foreignId`/`unsigned*` de uma FK para `id`, antes das constraints. */
function foreignBaseCall(column: DdlColumn, type: NeutralType): string {
    const name = phpString(column.name);

    if (type.kind !== 'integer' || type.size === 'big') {
        return `$table->foreignId(${name})`;
    }

    const size = {
        tiny: 'Tiny',
        small: 'Small',
        medium: 'Medium',
        int: '',
    }[type.size];

    return `$table->unsigned${size}Integer(${name})`;
}

/** `->constrained()` quando a tabela deriva do nome; senao, explicita. */
function constraintCall(column: DdlColumn, foreign: DdlForeignKey): string {
    return tableForColumn(column.name) === foreign.table
        ? '->constrained()'
        : `->constrained(${phpString(foreign.table)})`;
}

export function emitMigration(
    table: DdlTable,
    options: MigrationOptions,
): EmittedFile {
    const warnings: DdlWarning[] = [];
    const lines: string[] = [];

    const created = table.columns.find(
        (column) => column.name === 'created_at',
    );
    const updated = table.columns.find(
        (column) => column.name === 'updated_at',
    );
    const createdType =
        created === undefined
            ? null
            : mapType(options.dialect, created.rawType);
    const updatedType =
        updated === undefined
            ? null
            : mapType(options.dialect, updated.rawType);
    const sharedTimezone =
        createdType !== null &&
        updatedType !== null &&
        isDateTimeType(createdType) &&
        isDateTimeType(updatedType) &&
        createdType.timezone === updatedType.timezone;

    // O par criado/atualizado vira `timestamps()` na posicao do primeiro dos
    // dois; a ordem do DDL decide onde ele entra.
    let pairFirst: string | null = null;
    let pairTimezone = false;

    if (created !== undefined && updated !== undefined && sharedTimezone) {
        const first =
            table.columns.indexOf(created) <= table.columns.indexOf(updated)
                ? created
                : updated;

        pairFirst = first.name;
        pairTimezone = isDateTimeType(createdType) && createdType.timezone;
    }

    const emittedUniqueColumns = new Set<string>();
    const inlineForeigns = new Set<DdlForeignKey>();

    for (const column of table.columns) {
        if (pairFirst !== null && (column === created || column === updated)) {
            if (pairFirst === column.name) {
                lines.push(
                    pairTimezone
                        ? '$table->timestampsTz();'
                        : '$table->timestamps();',
                );
            }

            continue;
        }

        if (column.generated) {
            lines.push(
                `// TODO: coluna "${column.name}" gerada pelo banco nao foi gerada`,
            );
            continue;
        }

        const type = mapType(options.dialect, column.rawType, {
            autoIncrement: column.autoIncrement,
        });

        if (type === null) {
            lines.push(`// TODO: tipo "${column.rawType}" nao suportado`);
            warnings.push({
                code: 'type-unsupported',
                table: table.name,
                column: column.name,
                detail: column.rawType,
            });

            continue;
        }

        const foreign = table.foreignKeys.find(
            (candidate) =>
                candidate.columns.length === 1 &&
                candidate.columns[0] === column.name &&
                candidate.references.length === 1,
        );

        if (column.autoIncrement) {
            lines.push(`${incrementsCall(column, type)};`);

            continue;
        }

        let line: string;
        let inlineForeignKey = false;

        if (
            foreign !== undefined &&
            foreign.references[0]?.toLowerCase() === 'id' &&
            type.kind === 'integer'
        ) {
            line = foreignBaseCall(column, type);
            inlineForeignKey = true;
            inlineForeigns.add(foreign);
        } else {
            line = typeCall(column, type);
        }

        if (column.nullable) {
            line += '->nullable()';
        }

        if (column.default !== null) {
            if (column.default.kind === 'literal') {
                if (column.default.value !== null) {
                    // No MySQL o booleano e `0`/`1`; no Blueprint, `false`/`true`.
                    const literal =
                        type.kind === 'boolean' &&
                        (column.default.value === 0 ||
                            column.default.value === 1)
                            ? column.default.value === 1
                            : column.default.value;

                    line += `->default(${phpValue(literal)})`;
                }
            } else if (isCurrentTimestamp(column.default.value)) {
                line += '->useCurrent()';
            } else {
                warnings.push({
                    code: 'default-expression-skipped',
                    table: table.name,
                    column: column.name,
                    detail: column.default.value,
                });
            }
        }

        if (
            column.onUpdateTimestamp &&
            (type.kind === 'timestamp' || type.kind === 'datetime')
        ) {
            line += '->useCurrentOnUpdate()';
        }

        if (column.unique && !column.autoIncrement) {
            line += '->unique()';
            emittedUniqueColumns.add(column.name);
        }

        if (column.comment !== null) {
            line += `->comment(${phpString(column.comment)})`;
        }

        if (column.primary && !inlineForeignKey) {
            line += '->primary()';
        }

        if (inlineForeignKey && foreign !== undefined) {
            line += constraintCall(column, foreign);
            line +=
                deleteChain(foreign.onDelete) + updateChain(foreign.onUpdate);
        }

        lines.push(`${line};`);
    }

    // Os indices de tabela vao depois das colunas; o que ja saiu inline nao
    // se repete (o `->unique()` da coluna e a FK convencional).
    const seenIndexes = new Set<string>();
    const seenForeigns = new Set<string>();

    for (const index of table.indexes) {
        const key = `${index.kind}|${index.columns.join(',')}|${index.name ?? ''}`;

        if (seenIndexes.has(key)) {
            continue;
        }

        seenIndexes.add(key);

        if (index.kind === 'primary') {
            if (index.columns.length === 1) {
                continue;
            }

            const name =
                index.name === null ? '' : `, ${phpString(index.name)}`;
            lines.push(`$table->primary(${columnList(index.columns)}${name});`);

            continue;
        }

        if (
            index.kind === 'unique' &&
            index.columns.length === 1 &&
            emittedUniqueColumns.has(index.columns[0] ?? '')
        ) {
            continue;
        }

        const method = index.kind === 'unique' ? 'unique' : 'index';
        const name = index.name === null ? '' : `, ${phpString(index.name)}`;
        lines.push(`$table->${method}(${columnList(index.columns)}${name});`);
    }

    for (const foreign of table.foreignKeys) {
        if (inlineForeigns.has(foreign)) {
            continue;
        }

        const key = `${foreign.columns.join(',')}|${foreign.table}|${foreign.references.join(',')}`;

        if (seenForeigns.has(key)) {
            continue;
        }

        seenForeigns.add(key);

        lines.push(
            `$table->foreign(${columnList(foreign.columns)})->references(${columnList(
                foreign.references,
            )})->on(${phpString(foreign.table)})${deleteChain(foreign.onDelete)}${updateChain(
                foreign.onUpdate,
            )};`,
        );
    }

    const code = codeLines([
        '<?php',
        '',
        'use Illuminate\\Database\\Migrations\\Migration;',
        'use Illuminate\\Database\\Schema\\Blueprint;',
        'use Illuminate\\Support\\Facades\\Schema;',
        '',
        'return new class extends Migration',
        '{',
        '    public function up(): void',
        '    {',
        `        Schema::create(${phpString(table.name)}, function (Blueprint $table): void {`,
        ...lines.map((line) => `            ${line}`),
        '        });',
        '    }',
        '',
        '    public function down(): void',
        '    {',
        `        Schema::dropIfExists(${phpString(table.name)});`,
        '    }',
        '};',
    ]);

    return {
        filename: `${options.timestamp}_create_${table.name}_table.php`,
        code,
        warnings,
    };
}

function columnList(columns: string[]): string {
    return `[${columns.map((column) => phpString(column)).join(', ')}]`;
}
