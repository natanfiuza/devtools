import { categoryOf, type ColumnCategory } from '@/lib/ddl/fake';
import type { SeedRow, SeedTable } from '@/lib/ddl/emit/seeder';
import { mapType } from '@/lib/ddl/typemap';
import type {
    DdlColumn,
    DdlDocument,
    DdlForeignKey,
    DdlTable,
    DdlWarning,
    NeutralType,
} from '@/lib/ddl/types';

/**
 * Os dados de demonstracao.
 *
 * A mesma semente e o mesmo numero de linhas tem que dar **sempre** a mesma
 * saida: o PRNG e o `mulberry32` semeado por um hash FNV-1a de `semente:tabela`
 * (cada tabela tem a sua sequencia, e mudar a semente de uma nao mexe nas
 * outras). Nada aqui olha o relogio nem o `Math.random`.
 *
 * As FKs usam a ordem topologica que o chamador entrega: o pai ja tem as linhas
 * prontas, e a coluna recebe um id que existe. Auto-relacionamento aponta para
 * a linha anterior (ou para a propria, quando a primeira e obrigatoria); FK
 * para tabela de fora do DDL vira `null` se a coluna aceita nulo, senao `1`.
 *
 * O tipo sem idioma nao e adivinhado: a coluna fica de fora do insert e o
 * aviso `type-unsupported` explica. O banco aplica o default ou a constraint
 * diz o que falta, em vez de a ferramenta inventar um valor.
 */

export interface MockOptions {
    /** A semente escolhida na tela (0 a 999999999). */
    seed: number;
    /** Linhas por tabela (1 a 200). */
    rows: number;
}

export interface MockData {
    /** Na ordem topologica: e a ordem dos inserts do seeder. */
    tables: SeedTable[];
    warnings: DdlWarning[];
    /** Total de linhas geradas. */
    rows: number;
}

type MockValue = string | number | boolean | null;

/*
| O PRNG
*/

/** FNV-1a de 32 bits: a semente textual vira a semente do gerador. */
function hash32(text: string): number {
    let hash = 0x811c9dc5;

    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }

    return hash >>> 0;
}

/** O `mulberry32`: pequeno, deterministico e sem estado escondido. */
function mulberry32(seed: number): () => number {
    let state = seed >>> 0;

    return () => {
        state = (state + 0x6d2b79f5) >>> 0;

        let value = state;

        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

type Rng = () => number;

function between(rng: Rng, max: number): number {
    return Math.floor(rng() * max);
}

function pick<T>(rng: Rng, pool: readonly T[]): T {
    return pool[between(rng, pool.length)] as T;
}

/*
| Os pools
*/

const FIRST_NAMES = [
    'Ana',
    'Bruno',
    'Carla',
    'Diego',
    'Elena',
    'Felipe',
    'Gabriela',
    'Hugo',
] as const;

const LAST_NAMES = [
    'Silva',
    'Costa',
    'Sousa',
    'Alves',
    'Rocha',
    'Lima',
    'Nunes',
    'Dias',
] as const;

const CITIES = [
    'Lisboa',
    'Berlin',
    'Toronto',
    'Nairobi',
    'Osaka',
    'Lima',
    'Sydney',
    'Cairo',
] as const;

const COUNTRIES = [
    'Portugal',
    'Germany',
    'Canada',
    'Kenya',
    'Japan',
    'Peru',
    'Australia',
    'Egypt',
] as const;

const STATUSES = ['active', 'inactive', 'pending', 'archived'] as const;

const WORDS = [
    'alpha',
    'bravo',
    'cedar',
    'delta',
    'ember',
    'forest',
    'granite',
    'harbor',
    'indigo',
    'juniper',
    'kestrel',
    'lumen',
    'maple',
    'north',
    'orbit',
    'pepper',
    'quartz',
    'river',
    'silver',
    'timber',
] as const;

/**
 * O hash bcrypt de "password" que o Laravel Breeze semeia.
 *
 * E o mesmo em toda demo do Laravel; escrever a senha crua num seeder de
 * demonstracao ensinaria o padrao errado.
 */
const PASSWORD_HASH =
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

const HEX = '0123456789abcdef';

function hex(rng: Rng, length: number): string {
    let text = '';

    for (let index = 0; index < length; index += 1) {
        text += HEX[between(rng, 16)] ?? '0';
    }

    return text;
}

function uuid(rng: Rng): string {
    const variant = '89ab'[between(rng, 4)] ?? '8';

    return [
        hex(rng, 8),
        hex(rng, 4),
        `4${hex(rng, 3)}`,
        `${variant}${hex(rng, 3)}`,
        hex(rng, 12),
    ].join('-');
}

/** Uma data fixa de 2026: o dado nao muda de um dia para o outro. */
const BASE_MS = Date.UTC(2026, 0, 1);

const DAY_MS = 86_400_000;

const pad = (value: number): string => String(value).padStart(2, '0');

function isoDate(ms: number): string {
    const date = new Date(ms);

    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
        date.getUTCDate(),
    )}`;
}

function isoTime(ms: number): string {
    const date = new Date(ms);

    return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(
        date.getUTCSeconds(),
    )}`;
}

function categoryValue(category: ColumnCategory, rng: Rng): string | null {
    const suffix = 1 + between(rng, 900);

    switch (category) {
        case 'email':
            return `${pick(rng, FIRST_NAMES).toLowerCase()}.${pick(
                rng,
                LAST_NAMES,
            ).toLowerCase()}${suffix}@example.com`;
        case 'name':
            return `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
        case 'first_name':
            return pick(rng, FIRST_NAMES);
        case 'last_name':
            return pick(rng, LAST_NAMES);
        case 'username':
            return `user_${between(rng, 10_000)}`;
        case 'password':
            return PASSWORD_HASH;
        case 'city':
            return pick(rng, CITIES);
        case 'country':
            return pick(rng, COUNTRIES);
        case 'address':
            return `${1 + between(rng, 500)} Example Ave`;
        case 'phone':
            return `+1 555 01${pad(between(rng, 100))}`;
        case 'url':
            return `https://example.com/${between(rng, 10_000)}`;
        case 'slug':
            return `${pick(rng, WORDS)}-${pick(rng, WORDS)}-${suffix}`;
        case 'title':
            return sentence(rng, 4);
        case 'status':
            return pick(rng, STATUSES);
        case 'token':
            return `tok_${hex(rng, 16)}`;
        default:
            return null;
    }
}

function sentence(rng: Rng, words: number): string {
    const parts: string[] = [];

    for (let index = 0; index < words; index += 1) {
        parts.push(pick(rng, WORDS));
    }

    const text = parts.join(' ');

    return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

/** O valor cru da coluna, antes da unicidade e do limite de tamanho. */
function baseValue(column: DdlColumn, type: NeutralType, rng: Rng): MockValue {
    if (type.kind === 'enum') {
        return pick(rng, type.values);
    }

    if (type.kind === 'boolean') {
        return rng() < 0.5;
    }

    if (type.kind === 'uuid') {
        return uuid(rng);
    }

    const category = categoryOf(column);

    if (category !== null && (type.kind === 'string' || type.kind === 'text')) {
        const value = categoryValue(category, rng);

        if (value !== null) {
            return type.kind === 'string' && type.length !== null
                ? value.slice(0, type.length)
                : value;
        }
    }

    switch (type.kind) {
        case 'integer':
            return 1 + between(rng, 1000);
        case 'decimal':
            return Math.round(rng() * 100_000) / 100;
        case 'float':
        case 'double':
            return Math.round(rng() * 1_000_000) / 10_000;
        case 'string':
            return type.length !== null && type.length <= 16
                ? pick(rng, WORDS)
                : `${pick(rng, WORDS)} ${pick(rng, WORDS)}`;
        case 'text':
            return sentence(rng, 6);
        case 'date':
            return isoDate(BASE_MS + between(rng, 330) * DAY_MS);
        case 'time':
            return isoTime(between(rng, DAY_MS));
        case 'datetime':
        case 'timestamp':
            return `${isoDate(BASE_MS + between(rng, 330) * DAY_MS)} ${isoTime(
                between(rng, DAY_MS),
            )}`;
        case 'json':
            return '{}';
        case 'binary':
            return hex(rng, 32);
        case 'ip':
            return `10.${between(rng, 256)}.${between(rng, 256)}.${between(
                rng,
                256,
            )}`;
        default:
            return null;
    }
}

function usedSetFor(
    used: Map<string, Set<string>>,
    column: string,
): Set<string> {
    const existing = used.get(column);

    if (existing !== undefined) {
        return existing;
    }

    const created = new Set<string>();
    used.set(column, created);

    return created;
}

/** O valor da coluna unica: tenta de novo e, se repetir, sufixa. */
function uniqueValue(
    column: DdlColumn,
    type: NeutralType,
    rng: Rng,
    used: Set<string>,
): MockValue {
    for (let attempt = 0; attempt < 25; attempt += 1) {
        const candidate = baseValue(column, type, rng);
        const key = `${typeof candidate}:${String(candidate)}`;

        if (!used.has(key)) {
            used.add(key);

            return candidate;
        }
    }

    const base = baseValue(column, type, rng);
    const suffix = used.size + 1;
    const fallback: MockValue =
        typeof base === 'number' ? base + suffix : `${base ?? ''}-${suffix}`;

    used.add(`${typeof fallback}:${String(fallback)}`);

    return fallback;
}

function foreignOf(
    table: DdlTable,
    column: DdlColumn,
): DdlForeignKey | undefined {
    return table.foreignKeys.find(
        (candidate) =>
            candidate.columns.length === 1 &&
            candidate.columns[0] === column.name,
    );
}

/** O valor de uma FK: um id que existe, ou o `null`/`1` explicado. */
function foreignValue(
    table: DdlTable,
    column: DdlColumn,
    foreign: DdlForeignKey,
    row: SeedRow,
    rows: SeedRow[],
    index: number,
    generated: Map<string, SeedRow[]>,
    rng: Rng,
): MockValue {
    const reference = foreign.references[0] ?? 'id';

    if (foreign.table === table.name) {
        if (index > 0) {
            const previous = rows[index - 1]?.[reference];

            if (previous !== undefined) {
                return previous;
            }
        }

        // A primeira linha obrigatoria aponta para a propria; a opcional, para
        // o nulo - a mesma escolha que o auto-relacionamento pede.
        if (column.nullable) {
            return null;
        }

        return row[reference] ?? 1;
    }

    const parents = generated.get(foreign.table);

    if (parents === undefined || parents.length === 0) {
        // Tabela de fora do DDL (ou do ciclo, gerada depois): o insert usa um
        // id plausivel em vez de inventar uma relacao que o DDL nao traz.
        return column.nullable ? null : 1;
    }

    const parent = parents[between(rng, parents.length)] ?? {};
    const value = parent[reference];

    if (value !== undefined) {
        return value;
    }

    return column.nullable ? null : 1;
}

/**
 * Gera as linhas de cada tabela na ordem recebida.
 *
 * @param ordered as tabelas na ordem topologica por FK (pais primeiro).
 */
export function mockRows(
    document: DdlDocument,
    ordered: DdlTable[],
    options: MockOptions,
): MockData {
    const warnings: DdlWarning[] = [];
    const tables: SeedTable[] = [];
    const generated = new Map<string, SeedRow[]>();
    let rowCount = 0;

    for (const table of ordered) {
        const rng = mulberry32(hash32(`${options.seed}:${table.name}`));
        const used = new Map<string, Set<string>>();
        const types = new Map<string, NeutralType | null>();
        const skipped = new Set<string>();

        for (const column of table.columns) {
            types.set(
                column.name,
                mapType(document.dialect, column.rawType, {
                    autoIncrement: column.autoIncrement,
                }),
            );
        }

        // O UNIQUE pode vir na coluna ou num indice de uma coluna so (o formato
        // do `UNIQUE KEY` do MySQL e do `CONSTRAINT ... UNIQUE` do SQL Server);
        // o seeder respeita os dois, senao o insert quebra na constraint.
        const uniqueColumns = new Set<string>();

        for (const column of table.columns) {
            if (column.unique) {
                uniqueColumns.add(column.name);
            }
        }

        for (const index of table.indexes) {
            if (
                (index.kind === 'unique' || index.kind === 'primary') &&
                index.columns.length === 1
            ) {
                const name = index.columns[0];

                if (name !== undefined) {
                    uniqueColumns.add(name);
                }
            }
        }

        const rows: SeedRow[] = [];

        for (let index = 0; index < options.rows; index += 1) {
            const row: SeedRow = {};

            // As colunas comuns primeiro: o id sai daqui, e o auto-relacionamento
            // da propria linha precisa dele.
            for (const column of table.columns) {
                if (foreignOf(table, column) !== undefined) {
                    continue;
                }

                const type = types.get(column.name) ?? null;

                if (type === null) {
                    if (!skipped.has(column.name)) {
                        skipped.add(column.name);
                        warnings.push({
                            code: 'type-unsupported',
                            table: table.name,
                            column: column.name,
                            detail: column.rawType,
                        });
                    }

                    continue;
                }

                // O id explicito: a sequencia da tabela, e nao um numero sorteado.
                if (
                    type.kind === 'integer' &&
                    (column.autoIncrement || column.primary)
                ) {
                    row[column.name] = index + 1;

                    continue;
                }

                row[column.name] = uniqueColumns.has(column.name)
                    ? uniqueValue(
                          column,
                          type,
                          rng,
                          usedSetFor(used, column.name),
                      )
                    : baseValue(column, type, rng);
            }

            // Depois as FKs: o pai ja foi gerado, e o self aponta para tras.
            for (const column of table.columns) {
                const foreign = foreignOf(table, column);

                if (foreign === undefined) {
                    continue;
                }

                row[column.name] = foreignValue(
                    table,
                    column,
                    foreign,
                    row,
                    rows,
                    index,
                    generated,
                    rng,
                );
            }

            rows.push(row);
        }

        generated.set(table.name, rows);
        tables.push({ table: table.name, rows });
        rowCount += rows.length;
    }

    return { tables, warnings, rows: rowCount };
}
