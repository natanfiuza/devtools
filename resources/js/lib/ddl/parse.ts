import { tokenize } from './tokenize';
import type { DdlToken } from './tokenize';
import { splitStatements } from './split';
import type {
    DdlColumn,
    DdlDefault,
    DdlDialect,
    DdlDocument,
    DdlForeignKey,
    DdlIndex,
    DdlParseResult,
    DdlTable,
    DdlWarning,
    ReferentialAction,
} from './types';

/**
 * O parser de DDL.
 *
 * Ele cobre o subconjunto que aparece em dumps e em scripts escritos a mao:
 * `CREATE TABLE` (com colunas, PK/unique/index e FK inline), `CREATE INDEX`
 * e `ALTER TABLE ... ADD CONSTRAINT` (o formato em que pg e SQL Server
 * costumam separar as FKs). Qualquer outro comando vira aviso; um
 * `CREATE TABLE` ilegivel e erro, porque e dele que sai todo o resto.
 *
 * O parser nao adivinha: o que nao cabe no subconjunto e avisado com o trecho
 * (tipo desconhecido, coluna gerada, CHECK, particao), e quem le o codigo
 * gerado ve o TODO.
 */

const CONSTRAINT_STARTERS = new Set([
    'NOT',
    'NULL',
    'DEFAULT',
    'PRIMARY',
    'UNIQUE',
    'REFERENCES',
    'CHECK',
    'AUTO_INCREMENT',
    'AUTOINCREMENT',
    'IDENTITY',
    'GENERATED',
    'COMMENT',
    'COLLATE',
    'CHARACTER',
    'CONSTRAINT',
    'ON',
]);

const TABLE_CONSTRAINT_STARTERS = new Set([
    'CONSTRAINT',
    'PRIMARY',
    'UNIQUE',
    'FOREIGN',
    'CHECK',
    'KEY',
    'INDEX',
    'FULLTEXT',
    'SPATIAL',
    'EXCLUDE',
    'PERIOD',
]);

/** Comandos de sessao/preamble de dump que nao valem aviso. */
const IGNORED_STATEMENTS = new Set([
    'SET',
    'USE',
    'PRAGMA',
    'BEGIN',
    'COMMIT',
    'START',
    'LOCK',
    'UNLOCK',
    'DROP',
    'INSERT',
    'ANALYZE',
    'VACUUM',
    'COMMENT',
    'SELECT',
]);

const NAME_TOKEN = (token: DdlToken | undefined): boolean =>
    token !== undefined && (token.type === 'word' || token.type === 'quoted');

function upper(token: DdlToken | undefined): string {
    return token === undefined ? '' : token.value.toUpperCase();
}

function isWord(token: DdlToken | undefined, word: string): boolean {
    return (
        token !== undefined && token.type === 'word' && upper(token) === word
    );
}

function isSymbol(token: DdlToken | undefined, symbol: string): boolean {
    return (
        token !== undefined && token.type === 'symbol' && token.text === symbol
    );
}

function at(tokens: DdlToken[], index: number): DdlToken | undefined {
    return tokens[index];
}

/** Junta tokens na forma de um tipo: `DECIMAL(10,2)`, `TIMESTAMP WITHOUT TIME ZONE`. */
function joinTokens(tokens: DdlToken[]): string {
    let text = '';

    for (const token of tokens) {
        const piece = token.text;

        if (text === '') {
            text = piece;

            continue;
        }

        if (piece === '(' || piece === ')' || piece === ',') {
            text += piece;

            continue;
        }

        if (text.endsWith('(')) {
            text += piece;

            continue;
        }

        text += ` ${piece}`;
    }

    return text;
}

/** Separa por virgula no nivel zero de parenteses. */
function splitTopLevel(tokens: DdlToken[]): DdlToken[][] {
    const parts: DdlToken[][] = [];
    let current: DdlToken[] = [];
    let depth = 0;

    for (const token of tokens) {
        if (isSymbol(token, '(')) {
            depth += 1;
        } else if (isSymbol(token, ')')) {
            depth = Math.max(0, depth - 1);
        }

        if (depth === 0 && isSymbol(token, ',')) {
            parts.push(current);
            current = [];

            continue;
        }

        current.push(token);
    }

    parts.push(current);

    return parts;
}

/**
 * Onde comeca a lista de colunas de um indice: pula `KEY`/`INDEX` e o
 * `CLUSTERED`/`NONCLUSTERED` do SQL Server.
 */
function indexListStart(
    tokens: DdlToken[],
    start: number,
    skipKey: boolean,
): number {
    let cursor = start;

    if (
        skipKey &&
        (isWord(at(tokens, cursor), 'KEY') ||
            isWord(at(tokens, cursor), 'INDEX'))
    ) {
        cursor += 1;
    }

    if (
        isWord(at(tokens, cursor), 'CLUSTERED') ||
        isWord(at(tokens, cursor), 'NONCLUSTERED')
    ) {
        cursor += 1;
    }

    return cursor;
}

interface ReadName {
    name: string;
    /** `dbo`/`public` quando o nome veio qualificado. */
    prefix: string | null;
    next: number;
}

/** Le `[schema.]tabela`, com identificador simples ou qualificado. */
function readName(tokens: DdlToken[], start: number): ReadName | null {
    const parts: string[] = [];
    let cursor = start;

    while (NAME_TOKEN(at(tokens, cursor))) {
        const token = at(tokens, cursor);

        if (token === undefined) {
            break;
        }

        parts.push(token.value);
        cursor += 1;

        if (
            isSymbol(at(tokens, cursor), '.') &&
            NAME_TOKEN(at(tokens, cursor + 1))
        ) {
            cursor += 1;

            continue;
        }

        break;
    }

    if (parts.length === 0) {
        return null;
    }

    return {
        name: parts[parts.length - 1] ?? '',
        prefix: parts.length > 1 ? parts.slice(0, -1).join('.') : null,
        next: cursor,
    };
}

/** Le uma lista entre parenteses a partir do `(`; `null` quando nao fecha. */
function readParenList(
    tokens: DdlToken[],
    start: number,
): { names: string[]; next: number } | null {
    if (!isSymbol(at(tokens, start), '(')) {
        return null;
    }

    let depth = 0;
    let end = -1;

    for (let cursor = start; cursor < tokens.length; cursor += 1) {
        const token = at(tokens, cursor);

        if (isSymbol(token, '(')) {
            depth += 1;
        } else if (isSymbol(token, ')')) {
            depth -= 1;

            if (depth === 0) {
                end = cursor;

                break;
            }
        }
    }

    if (end === -1) {
        return null;
    }

    const names: string[] = [];

    for (const part of splitTopLevel(tokens.slice(start + 1, end))) {
        const name = readName(part, 0);

        if (name !== null) {
            names.push(name.name);
        }
    }

    return { names, next: end + 1 };
}

interface ExpressionRead {
    value: DdlDefault;
    next: number;
}

/** Le o valor de um `DEFAULT`, incluindo cast trivial e expressao. */
function readDefault(tokens: DdlToken[], start: number): ExpressionRead {
    const token = at(tokens, start);

    if (token === undefined) {
        return { value: { kind: 'expression', value: '' }, next: start };
    }

    if (token.type === 'string') {
        let cursor = start + 1;

        // `'x'::character varying` e o dump do pg; o cast nao muda o valor.
        // O primeiro token do cast e sempre o tipo, mesmo que o nome dele
        // (`character`) tambem seja inicio de constraint.
        if (
            isSymbol(at(tokens, cursor), ':') &&
            isSymbol(at(tokens, cursor + 1), ':')
        ) {
            cursor += 2;
            let depth = 0;
            let castTokens = 0;

            while (cursor < tokens.length) {
                const next = at(tokens, cursor);

                if (isSymbol(next, '(')) {
                    depth += 1;
                } else if (isSymbol(next, ')')) {
                    depth = Math.max(0, depth - 1);
                } else if (
                    castTokens > 0 &&
                    depth === 0 &&
                    next !== undefined &&
                    next.type === 'word' &&
                    CONSTRAINT_STARTERS.has(upper(next))
                ) {
                    break;
                }

                castTokens += 1;
                cursor += 1;
            }
        }

        return {
            value: { kind: 'literal', value: token.value },
            next: cursor,
        };
    }

    if (token.type === 'number') {
        const numeric = Number(token.text);

        return {
            value: {
                kind: 'literal',
                value: Number.isFinite(numeric) ? numeric : token.text,
            },
            next: start + 1,
        };
    }

    if (isWord(token, 'TRUE') || isWord(token, 'FALSE')) {
        return {
            value: { kind: 'literal', value: upper(token) === 'TRUE' },
            next: start + 1,
        };
    }

    if (isWord(token, 'NULL')) {
        return { value: { kind: 'literal', value: null }, next: start + 1 };
    }

    if (isSymbol(token, '-') && at(tokens, start + 1)?.type === 'number') {
        const numeric = Number(at(tokens, start + 1)?.text);

        return {
            value: {
                kind: 'literal',
                value: Number.isFinite(numeric) ? -numeric : 0,
            },
            next: start + 2,
        };
    }

    // Expressao: funcao, `CURRENT_TIMESTAMP`, parenteses.
    let cursor = start;
    let depth = 0;

    while (cursor < tokens.length) {
        const next = at(tokens, cursor);

        if (isSymbol(next, '(')) {
            depth += 1;
        } else if (isSymbol(next, ')')) {
            depth = Math.max(0, depth - 1);

            if (depth === 0 && cursor > start) {
                cursor += 1;

                break;
            }
        } else if (
            cursor > start &&
            depth === 0 &&
            next !== undefined &&
            next.type === 'word' &&
            CONSTRAINT_STARTERS.has(upper(next))
        ) {
            break;
        }

        cursor += 1;

        if (depth === 0) {
            break;
        }
    }

    // `CURRENT_TIMESTAMP(6)` e uma expressao com parenteses.
    if (isSymbol(at(tokens, cursor), '(')) {
        const list = readParenList(tokens, cursor);

        if (list !== null) {
            return {
                value: {
                    kind: 'expression',
                    value: joinTokens(tokens.slice(start, list.next)),
                },
                next: list.next,
            };
        }
    }

    return {
        value: {
            kind: 'expression',
            value: joinTokens(tokens.slice(start, Math.max(cursor, start + 1))),
        },
        next: Math.max(cursor, start + 1),
    };
}

function actionOf(words: string[]): ReferentialAction | null {
    const text = words.join(' ').toUpperCase();

    if (text === 'CASCADE') {
        return 'cascade';
    }

    if (text === 'SET NULL') {
        return 'null';
    }

    if (text === 'SET DEFAULT') {
        return 'set-default';
    }

    if (text === 'RESTRICT') {
        return 'restrict';
    }

    if (text === 'NO ACTION') {
        return 'no-action';
    }

    return null;
}

interface ForeignRead {
    foreign: DdlForeignKey;
    next: number;
}

/**
 * Le `(colunas) REFERENCES tabela [(colunas)] [ON DELETE ...] [ON UPDATE ...]`.
 * O `start` e o token seguinte a FOREIGN KEY ou a REFERENCES.
 */
function readForeign(
    tokens: DdlToken[],
    start: number,
    columns: string[],
    line: number,
): ForeignRead | null {
    let cursor = start;
    let foreignColumns = columns;

    if (columns.length === 0) {
        const list = readParenList(tokens, cursor);

        if (list === null) {
            return null;
        }

        foreignColumns = list.names;
        cursor = list.next;
    }

    if (!isWord(at(tokens, cursor), 'REFERENCES')) {
        return null;
    }

    cursor += 1;

    const target = readName(tokens, cursor);

    if (target === null) {
        return null;
    }

    cursor = target.next;

    let references: string[] = [];
    const list = readParenList(tokens, cursor);

    if (list !== null) {
        references = list.names;
        cursor = list.next;
    }

    let onDelete: ReferentialAction | null = null;
    let onUpdate: ReferentialAction | null = null;

    while (isWord(at(tokens, cursor), 'ON')) {
        const subject = upper(at(tokens, cursor + 1));

        cursor += 2;

        const words: string[] = [];
        const firstWord = at(tokens, cursor);

        if (firstWord !== undefined && firstWord.type === 'word') {
            words.push(firstWord.value);
            cursor += 1;

            // `SET NULL` e `NO ACTION` sao duas palavras; o resto e uma so.
            if (['SET', 'NO'].includes(upper(firstWord))) {
                const second = at(tokens, cursor);

                if (second !== undefined && second.type === 'word') {
                    words.push(second.value);
                    cursor += 1;
                }
            }
        }

        if (subject === 'DELETE') {
            onDelete = actionOf(words);
        } else if (subject === 'UPDATE') {
            onUpdate = actionOf(words);
        }
    }

    return {
        foreign: {
            columns: foreignColumns,
            table: target.name,
            references,
            onDelete,
            onUpdate,
            line,
        },
        next: cursor,
    };
}

interface ParsedItem {
    warning?: DdlWarning;
}

class TableBuilder {
    readonly table: DdlTable;

    constructor(name: string, line: number) {
        this.table = {
            name,
            columns: [],
            indexes: [],
            foreignKeys: [],
            line,
        };
    }

    /** O ultimo token do item e uma coluna ja registrada por outro caminho? */
    addColumn(column: DdlColumn): void {
        this.table.columns.push(column);
    }

    addIndex(index: DdlIndex): void {
        this.table.indexes.push(index);

        if (index.kind === 'primary' && index.columns.length === 1) {
            const column = this.table.columns.find(
                (candidate) => candidate.name === index.columns[0],
            );

            if (column !== undefined) {
                column.primary = true;
                column.nullable = false;
            }
        }
    }

    addForeign(foreign: DdlForeignKey): void {
        this.table.foreignKeys.push(foreign);
    }
}

/** Le um item do corpo de `CREATE TABLE`: coluna ou constraint de tabela. */
function readTableItem(tokens: DdlToken[], builder: TableBuilder): ParsedItem {
    const first = at(tokens, 0);

    if (first === undefined) {
        return {};
    }

    // Coluna de nome citado (`"key"`, `` `primary` ``) e coluna, nao constraint.
    if (first.type !== 'word') {
        return readColumn(tokens, builder);
    }

    let cursor = 0;
    let keyword = upper(first);
    let constraintName: string | null = null;

    if (isWord(first, 'CONSTRAINT')) {
        cursor += 1;

        if (
            NAME_TOKEN(at(tokens, cursor)) &&
            !TABLE_CONSTRAINT_STARTERS.has(upper(at(tokens, cursor)))
        ) {
            constraintName = at(tokens, cursor)?.value ?? null;
            cursor += 1;
        }

        keyword = upper(at(tokens, cursor));
    }

    if (TABLE_CONSTRAINT_STARTERS.has(keyword)) {
        if (keyword === 'PRIMARY') {
            const list = readParenList(
                tokens,
                indexListStart(tokens, cursor + 1, true),
            );

            if (list !== null) {
                builder.addIndex({
                    name: constraintName,
                    kind: 'primary',
                    columns: list.names,
                    line: first.line,
                });
            }

            return {};
        }

        if (keyword === 'UNIQUE') {
            let listStart = indexListStart(tokens, cursor + 1, true);
            let name: string | null = constraintName;

            if (
                name === null &&
                !isSymbol(at(tokens, listStart), '(') &&
                NAME_TOKEN(at(tokens, listStart))
            ) {
                name = at(tokens, listStart)?.value ?? null;
                listStart += 1;
            }

            const list = readParenList(tokens, listStart);

            if (list !== null) {
                builder.addIndex({
                    name,
                    kind: 'unique',
                    columns: list.names,
                    line: first.line,
                });
            }

            return {};
        }

        if (keyword === 'FOREIGN') {
            const foreign = readForeign(tokens, cursor + 2, [], first.line);

            if (foreign !== null) {
                builder.addForeign(foreign.foreign);
            }

            return {};
        }

        if (keyword === 'KEY' || keyword === 'INDEX') {
            let listStart = indexListStart(tokens, cursor + 1, false);
            let name: string | null = null;

            if (
                !isSymbol(at(tokens, listStart), '(') &&
                NAME_TOKEN(at(tokens, listStart))
            ) {
                name = at(tokens, listStart)?.value ?? null;
                listStart += 1;
            }

            const list = readParenList(tokens, listStart);

            if (list !== null) {
                builder.addIndex({
                    name,
                    kind: 'index',
                    columns: list.names,
                    line: first.line,
                });
            }

            return {};
        }

        return {
            warning: {
                code: 'unsupported-construct',
                table: builder.table.name,
                detail: keyword.toLowerCase(),
            },
        };
    }

    return readColumn(tokens, builder);
}

/** Le uma definicao de coluna e a registra. */
function readColumn(tokens: DdlToken[], builder: TableBuilder): ParsedItem {
    const nameToken = at(tokens, 0);

    if (!NAME_TOKEN(nameToken) || nameToken === undefined) {
        return {
            warning: {
                code: 'unsupported-construct',
                table: builder.table.name,
                detail: 'column',
            },
        };
    }

    let cursor = 1;
    let depth = 0;
    const typeTokens: DdlToken[] = [];
    let warning: DdlWarning | undefined;

    while (cursor < tokens.length) {
        const token = at(tokens, cursor);

        if (isSymbol(token, '(')) {
            depth += 1;
        } else if (isSymbol(token, ')')) {
            depth = Math.max(0, depth - 1);
        }

        if (
            depth === 0 &&
            typeTokens.length > 0 &&
            token !== undefined &&
            token.type === 'word' &&
            CONSTRAINT_STARTERS.has(upper(token))
        ) {
            break;
        }

        if (token !== undefined) {
            typeTokens.push(token);
        }

        cursor += 1;
    }

    const rawType = joinTokens(typeTokens);

    // `SERIAL` (e variantes) ja e o auto-incremento do pg, sem clausula.
    const serial = /^(SMALL|BIG)?SERIAL\d?$/.test(
        rawType.replace(/\s+/g, ' ').trim().toUpperCase(),
    );

    const column: DdlColumn = {
        name: nameToken.value,
        rawType,
        nullable: true,
        default: null,
        primary: false,
        unique: false,
        autoIncrement: serial,
        generated: false,
        onUpdateTimestamp: false,
        comment: null,
        line: nameToken.line,
    };

    while (cursor < tokens.length) {
        const token = at(tokens, cursor);

        if (isWord(token, 'NOT') && isWord(at(tokens, cursor + 1), 'NULL')) {
            column.nullable = false;
            cursor += 2;

            continue;
        }

        if (isWord(token, 'NULL')) {
            column.nullable = true;
            cursor += 1;

            continue;
        }

        if (isWord(token, 'DEFAULT')) {
            const parsed = readDefault(tokens, cursor + 1);

            column.default = parsed.value;
            cursor = parsed.next;

            continue;
        }

        if (isWord(token, 'AUTO_INCREMENT') || isWord(token, 'AUTOINCREMENT')) {
            column.autoIncrement = true;
            cursor += 1;

            continue;
        }

        if (isWord(token, 'IDENTITY')) {
            column.autoIncrement = true;
            cursor += 1;

            const list = readParenList(tokens, cursor);

            if (list !== null) {
                cursor = list.next;
            }

            continue;
        }

        if (isWord(token, 'GENERATED')) {
            let stop = cursor + 1;

            while (stop < tokens.length) {
                const next = at(tokens, stop);

                if (
                    next !== undefined &&
                    next.type === 'word' &&
                    CONSTRAINT_STARTERS.has(upper(next)) &&
                    upper(next) !== 'DEFAULT'
                ) {
                    break;
                }

                stop += 1;
            }

            const words = tokens.slice(cursor, stop).map((item) => upper(item));

            if (words.includes('IDENTITY')) {
                column.autoIncrement = true;
            } else if (words.includes('AS')) {
                column.generated = true;
                warning = {
                    code: 'unsupported-construct',
                    table: builder.table.name,
                    column: column.name,
                    detail: 'generated',
                };
            }

            cursor = stop;

            continue;
        }

        if (isWord(token, 'PRIMARY') && isWord(at(tokens, cursor + 1), 'KEY')) {
            column.primary = true;
            column.nullable = false;
            cursor += 2;

            continue;
        }

        if (isWord(token, 'UNIQUE')) {
            column.unique = true;
            cursor += 1;

            if (isWord(at(tokens, cursor), 'KEY')) {
                cursor += 1;
            }

            continue;
        }

        if (isWord(token, 'REFERENCES')) {
            const reference = readForeignSimple(tokens, cursor, column.name);

            if (reference !== null) {
                builder.addForeign(reference.foreign);
            }

            cursor = reference?.next ?? cursor + 1;

            continue;
        }

        if (isWord(token, 'CHECK')) {
            warning = {
                code: 'unsupported-construct',
                table: builder.table.name,
                column: column.name,
                detail: 'check',
            };

            cursor += 1;

            const list = readParenList(tokens, cursor);

            if (list !== null) {
                cursor = list.next;
            }

            continue;
        }

        if (isWord(token, 'COMMENT')) {
            const value = at(tokens, cursor + 1);

            if (value !== undefined && value.type === 'string') {
                column.comment = value.value;
            }

            cursor += 2;

            continue;
        }

        if (isWord(token, 'COLLATE')) {
            cursor += 2;

            continue;
        }

        if (
            isWord(token, 'CHARACTER') &&
            isWord(at(tokens, cursor + 1), 'SET')
        ) {
            cursor += 3;

            continue;
        }

        if (isWord(token, 'ON') && isWord(at(tokens, cursor + 1), 'UPDATE')) {
            const isCurrent =
                isWord(at(tokens, cursor + 2), 'CURRENT_TIMESTAMP') ||
                isWord(at(tokens, cursor + 2), 'NOW');

            column.onUpdateTimestamp = isCurrent;
            cursor += 3;

            const list = readParenList(tokens, cursor);

            if (list !== null) {
                cursor = list.next;
            }

            continue;
        }

        if (isWord(token, 'CONSTRAINT')) {
            cursor += 1;

            if (
                NAME_TOKEN(at(tokens, cursor)) &&
                !CONSTRAINT_STARTERS.has(upper(at(tokens, cursor)))
            ) {
                cursor += 1;
            }

            continue;
        }

        const word = at(tokens, cursor);

        if (word !== undefined && word.type === 'word') {
            warning = warning ?? {
                code: 'unsupported-construct',
                table: builder.table.name,
                column: column.name,
                detail: word.value.toLowerCase(),
            };
        }

        cursor += 1;
    }

    if (column.primary) {
        column.nullable = false;
    }

    builder.addColumn(column);

    return warning === undefined ? {} : { warning };
}

/** `REFERENCES t (c)` inline, ja no token seguinte. */
function readForeignSimple(
    tokens: DdlToken[],
    start: number,
    columnName: string,
): ForeignRead | null {
    return readForeign(
        tokens,
        start,
        [columnName],
        at(tokens, start)?.line ?? 1,
    );
}

interface ParsedCreateTable {
    table: DdlTable;
    warnings: DdlWarning[];
}

function issueTable(
    message: string,
    tokens: DdlToken[],
    table: string | undefined,
): DdlParseResult {
    return {
        ok: false,
        issue: {
            code: 'unreadable-table',
            line: at(tokens, 0)?.line ?? 1,
            column: at(tokens, 0)?.column,
            table,
            detail: message,
        },
    };
}

function parseCreateTable(
    tokens: DdlToken[],
    start: number,
): ParsedCreateTable | DdlParseResult {
    let cursor = start;

    if (
        isWord(at(tokens, cursor), 'IF') &&
        isWord(at(tokens, cursor + 1), 'NOT') &&
        isWord(at(tokens, cursor + 2), 'EXISTS')
    ) {
        cursor += 3;
    }

    const name = readName(tokens, cursor);

    if (name === null) {
        return issueTable('missing-name', tokens, undefined);
    }

    cursor = name.next;

    if (!isSymbol(at(tokens, cursor), '(')) {
        return issueTable('missing-body', tokens, name.name);
    }

    let depth = 0;
    let close = -1;

    for (let index = cursor; index < tokens.length; index += 1) {
        const token = at(tokens, index);

        if (isSymbol(token, '(')) {
            depth += 1;
        } else if (isSymbol(token, ')')) {
            depth -= 1;

            if (depth === 0) {
                close = index;

                break;
            }
        }
    }

    if (close === -1) {
        return issueTable('unterminated-body', tokens, name.name);
    }

    const warnings: DdlWarning[] = [];

    if (name.prefix !== null) {
        warnings.push({
            code: 'schema-prefix-stripped',
            table: name.name,
            detail: name.prefix,
        });
    }

    const builder = new TableBuilder(name.name, at(tokens, 0)?.line ?? 1);

    for (const item of splitTopLevel(tokens.slice(cursor + 1, close))) {
        const parsed = readTableItem(item, builder);

        if (parsed.warning !== undefined) {
            warnings.push(parsed.warning);
        }
    }

    // Opcoes depois do corpo: `ENGINE=` e `CHARSET` sao ignoradas; particao
    // muda o schema o bastante para merecer aviso.
    for (let index = close + 1; index < tokens.length; index += 1) {
        if (isWord(at(tokens, index), 'PARTITION')) {
            warnings.push({
                code: 'unsupported-construct',
                table: name.name,
                detail: 'partition',
            });
        }
    }

    return { table: builder.table, warnings };
}

interface ParsedCreateIndex {
    table: string;
    index: DdlIndex;
    warnings: DdlWarning[];
}

function parseCreateIndex(
    tokens: DdlToken[],
    start: number,
    unique: boolean,
): ParsedCreateIndex | null {
    let cursor = start;

    if (
        isWord(at(tokens, cursor), 'IF') &&
        isWord(at(tokens, cursor + 1), 'NOT') &&
        isWord(at(tokens, cursor + 2), 'EXISTS')
    ) {
        cursor += 3;
    }

    const indexName = readName(tokens, cursor);

    if (indexName === null || !isWord(at(tokens, indexName.next), 'ON')) {
        return null;
    }

    const table = readName(tokens, indexName.next + 1);

    if (table === null) {
        return null;
    }

    cursor = table.next;

    // `USING btree|hash` fica entre a tabela e a lista.
    if (
        isWord(at(tokens, cursor), 'USING') &&
        !isSymbol(at(tokens, cursor + 1), '(')
    ) {
        cursor += 2;
    }

    const list = readParenList(tokens, cursor);

    if (list === null) {
        return null;
    }

    const warnings: DdlWarning[] = [];
    let after = list.next;

    while (after < tokens.length) {
        if (isWord(at(tokens, after), 'WHERE')) {
            warnings.push({
                code: 'unsupported-construct',
                table: table.name,
                detail: 'partial-index',
            });

            break;
        }

        after += 1;
    }

    return {
        table: table.name,
        index: {
            name: indexName.name,
            kind: unique ? 'unique' : 'index',
            columns: list.names,
            line: at(tokens, 0)?.line ?? 1,
        },
        warnings,
    };
}

interface PendingAlter {
    tokens: DdlToken[];
    line: number;
}

function addWarning(warnings: DdlWarning[], warning: DdlWarning): void {
    const key = [
        warning.code,
        warning.table ?? '',
        warning.column ?? '',
        warning.detail ?? '',
    ].join('|');

    if (
        !warnings.some(
            (existing) =>
                [
                    existing.code,
                    existing.table ?? '',
                    existing.column ?? '',
                    existing.detail ?? '',
                ].join('|') === key,
        )
    ) {
        warnings.push(warning);
    }
}

/** Aplica `ALTER TABLE ... ADD CONSTRAINT/COLUMN ...` a uma tabela ja criada. */
function applyAlter(
    table: DdlTable | undefined,
    tokens: DdlToken[],
    warnings: DdlWarning[],
): void {
    if (table === undefined) {
        const name = readName(tokens, 2);

        warnings.push({
            code: 'unknown-table',
            table: name?.name,
            detail: 'alter-table',
        });

        return;
    }

    // O `ALTER TABLE nome` come; o resto e uma lista de clausulas.
    const statementLine = at(tokens, 0)?.line ?? table.line;
    let cursor = 2;
    const target = readName(tokens, 2);

    if (target !== null) {
        cursor = target.next;
    }

    const clauses = splitTopLevel(tokens.slice(cursor));
    const builder = new TableBuilder(table.name, table.line);
    builder.table.columns = table.columns;
    builder.table.indexes = table.indexes;
    builder.table.foreignKeys = table.foreignKeys;

    for (const clause of clauses) {
        if (clause.length === 0) {
            continue;
        }

        let index = 0;

        if (!isWord(at(clause, 0), 'ADD')) {
            if (
                isWord(at(clause, 0), 'ALTER') ||
                isWord(at(clause, 0), 'DROP')
            ) {
                addWarning(warnings, {
                    code: 'unsupported-construct',
                    table: table.name,
                    detail: upper(at(clause, 0)).toLowerCase(),
                });
            } else if (!isWord(at(clause, 0), 'OWNER')) {
                addWarning(warnings, {
                    code: 'unsupported-statement',
                    table: table.name,
                    detail: 'alter-table',
                });
            }

            continue;
        }

        index += 1;

        if (isWord(at(clause, index), 'CONSTRAINT')) {
            index += 1;

            if (
                NAME_TOKEN(at(clause, index)) &&
                !TABLE_CONSTRAINT_STARTERS.has(upper(at(clause, index)))
            ) {
                index += 1;
            }
        }

        const keyword = upper(at(clause, index));

        if (keyword === 'PRIMARY') {
            const list = readParenList(
                clause,
                indexListStart(clause, index + 1, true),
            );

            if (list !== null) {
                builder.addIndex({
                    name: null,
                    kind: 'primary',
                    columns: list.names,
                    line: statementLine,
                });
            }

            continue;
        }

        if (keyword === 'UNIQUE') {
            let listStart = indexListStart(clause, index + 1, true);

            if (
                !isSymbol(at(clause, listStart), '(') &&
                NAME_TOKEN(at(clause, listStart))
            ) {
                listStart += 1;
            }

            const list = readParenList(clause, listStart);

            if (list !== null) {
                builder.addIndex({
                    name: null,
                    kind: 'unique',
                    columns: list.names,
                    line: statementLine,
                });
            }

            continue;
        }

        if (keyword === 'FOREIGN') {
            const foreign = readForeign(clause, index + 2, [], statementLine);

            if (foreign !== null) {
                builder.addForeign(foreign.foreign);
            }

            continue;
        }

        if (keyword === 'KEY' || keyword === 'INDEX') {
            let listStart = indexListStart(clause, index + 1, false);

            if (
                !isSymbol(at(clause, listStart), '(') &&
                NAME_TOKEN(at(clause, listStart))
            ) {
                listStart += 1;
            }

            const list = readParenList(clause, listStart);

            if (list !== null) {
                builder.addIndex({
                    name: null,
                    kind: 'index',
                    columns: list.names,
                    line: statementLine,
                });
            }

            continue;
        }

        if (keyword === 'CHECK') {
            addWarning(warnings, {
                code: 'unsupported-construct',
                table: table.name,
                detail: 'check',
            });

            continue;
        }

        // `ADD COLUMN`/`ADD coluna tipo`
        if (isWord(at(clause, index), 'COLUMN')) {
            index += 1;
        }

        const parsed = readColumn(clause.slice(index), builder);

        if (parsed.warning !== undefined) {
            addWarning(warnings, parsed.warning);
        }
    }
}

function warningOfStatement(token: DdlToken | undefined): DdlWarning {
    const detail =
        token === undefined ? 'statement' : token.value.toLowerCase();

    return { code: 'unsupported-statement', detail };
}

/**
 * Le o DDL inteiro.
 *
 * Erro de tokenizacao ou `CREATE TABLE` sem corpo/cabecalho encerra o parse
 * com `ok: false`; todo o resto que nao couber vira aviso e a geracao segue.
 */
export function parseDdl(source: string, dialect: DdlDialect): DdlParseResult {
    if (source.trim() === '') {
        return { ok: false, issue: { code: 'empty', line: 1, column: 1 } };
    }

    const tokenized = tokenize(source, dialect);

    if (!tokenized.ok) {
        return { ok: false, issue: tokenized.issue };
    }

    const statements = splitStatements(tokenized.tokens, dialect);
    const tables: DdlTable[] = [];
    const byName = new Map<string, DdlTable>();
    const warnings: DdlWarning[] = [];
    const alters: PendingAlter[] = [];
    const indexes: ParsedCreateIndex[] = [];

    for (const statement of statements) {
        const tokens = statement.tokens;
        const first = at(tokens, 0);

        if (first === undefined) {
            continue;
        }

        const command = upper(first);

        if (command === 'CREATE') {
            let cursor = 1;

            if (
                isWord(at(tokens, cursor), 'OR') &&
                isWord(at(tokens, cursor + 1), 'REPLACE')
            ) {
                cursor += 2;
            }

            if (
                isWord(at(tokens, cursor), 'TEMP') ||
                isWord(at(tokens, cursor), 'TEMPORARY')
            ) {
                cursor += 1;
            }

            const kind = upper(at(tokens, cursor));

            if (kind === 'TABLE') {
                const parsed = parseCreateTable(tokens, cursor + 1);

                if ('ok' in parsed) {
                    return parsed;
                }

                if (byName.has(parsed.table.name)) {
                    addWarning(warnings, {
                        code: 'duplicate-table',
                        table: parsed.table.name,
                    });

                    continue;
                }

                parsed.warnings.forEach((warning) =>
                    addWarning(warnings, warning),
                );
                tables.push(parsed.table);
                byName.set(parsed.table.name, parsed.table);

                continue;
            }

            if (kind === 'UNIQUE' && isWord(at(tokens, cursor + 1), 'INDEX')) {
                const parsed = parseCreateIndex(tokens, cursor + 2, true);

                if (parsed !== null) {
                    indexes.push(parsed);
                } else {
                    addWarning(
                        warnings,
                        warningOfStatement(at(tokens, cursor)),
                    );
                }

                continue;
            }

            if (kind === 'INDEX') {
                const parsed = parseCreateIndex(tokens, cursor + 1, false);

                if (parsed !== null) {
                    indexes.push(parsed);
                } else {
                    addWarning(
                        warnings,
                        warningOfStatement(at(tokens, cursor)),
                    );
                }

                continue;
            }

            addWarning(warnings, warningOfStatement(at(tokens, cursor)));

            continue;
        }

        if (command === 'ALTER' && isWord(at(tokens, 1), 'TABLE')) {
            alters.push({ tokens, line: statement.line });

            continue;
        }

        if (IGNORED_STATEMENTS.has(command)) {
            continue;
        }

        addWarning(warnings, warningOfStatement(first));
    }

    for (const parsed of indexes) {
        const table = byName.get(parsed.table);

        if (table === undefined) {
            addWarning(warnings, {
                code: 'unknown-table',
                table: parsed.table,
                detail: 'create-index',
            });

            continue;
        }

        table.indexes.push(parsed.index);
        parsed.warnings.forEach((warning) => addWarning(warnings, warning));
    }

    for (const alter of alters) {
        const name = readName(alter.tokens, 2);
        const table = name === null ? undefined : byName.get(name.name);

        applyAlter(table, alter.tokens, warnings);
    }

    // FK para tabela que nao esta no DDL: a factory precisa saber, e quem
    // gerou o codigo tambem.
    for (const table of tables) {
        for (const foreign of table.foreignKeys) {
            if (!byName.has(foreign.table)) {
                addWarning(warnings, {
                    code: 'fk-missing-table',
                    table: table.name,
                    column: foreign.columns.join(', '),
                    detail: foreign.table,
                });
            }
        }
    }

    const document: DdlDocument = { dialect, tables, warnings };

    return { ok: true, document };
}

/** A tabela de nome `name`, quando existe. */
export function findTable(
    document: DdlDocument,
    name: string,
): DdlTable | undefined {
    return document.tables.find((table) => table.name === name);
}

/** A coluna de nome `name`, quando existe. */
export function findColumn(
    table: DdlTable,
    name: string,
): DdlColumn | undefined {
    return table.columns.find((column) => column.name === name);
}
