import type { DdlDialect, DdlIssue } from './types';

/**
 * O tokenizador do DDL.
 *
 * Ele nao entende SQL: so separa palavras, identificadores entre aspas,
 * strings, numeros e simbolos, e sabe quais aspas cada dialeto usa. A regra
 * que justifica o arquivo inteiro: **nada dentro de string ou comentario pode
 * partir um comando**. Um `;` dentro de `'a;b'` continua sendo texto, e um
 * `CREATE TABLE` com comentario no meio continua sendo um comando so.
 *
 * As posicoes sao 1-based, em caracteres (nao em code units): a tela mostra
 * linha e coluna de quem escreveu o DDL.
 */

export type DdlTokenType =
    'word' | 'quoted' | 'string' | 'number' | 'symbol' | 'comment';

export interface DdlToken {
    type: DdlTokenType;
    /** O texto como veio, com aspas. */
    text: string;
    /** O valor sem aspas do identificador/string; o texto do resto. */
    value: string;
    line: number;
    column: number;
}

export type TokenizeResult =
    { ok: true; tokens: DdlToken[] } | { ok: false; issue: DdlIssue };

const WORD_START = /[A-Za-z_]/;
const WORD_PART = /[A-Za-z0-9_$]/;
const DIGIT = /[0-9]/;

function isTagChar(char: string): boolean {
    return /[A-Za-z0-9_]/.test(char);
}

function decodeBackslash(char: string): string {
    switch (char) {
        case 'n':
            return '\n';
        case 'r':
            return '\r';
        case 't':
            return '\t';
        case '0':
            return '\0';
        default:
            return char;
    }
}

/**
 * Separa o texto em tokens.
 *
 * O MySQL trata a aspa dupla como **string** (a menos que o modo ANSI_QUOTES
 * esteja ligado, que o DDL de dump nao liga); o pg e o SQLite tratam como
 * identificador, e o SQL Server aceita `[coluna]`. O `$tag$...$tag$` do pg so
 * e string quando o delimitador fecha.
 */
export function tokenize(source: string, dialect: DdlDialect): TokenizeResult {
    const tokens: DdlToken[] = [];
    const length = source.length;

    let index = 0;
    let line = 1;
    let column = 1;

    const charAt = (offset: number): string => source.charAt(index + offset);

    function advance(count = 1): void {
        for (let step = 0; step < count && index < length; step += 1) {
            if (source.charAt(index) === '\n') {
                line += 1;
                column = 1;
            } else {
                column += 1;
            }

            index += 1;
        }
    }

    function push(
        type: DdlTokenType,
        startIndex: number,
        startLine: number,
        startColumn: number,
        value: string,
    ): void {
        tokens.push({
            type,
            text: source.slice(startIndex, index),
            value,
            line: startLine,
            column: startColumn,
        });
    }

    function fail(
        code: DdlIssue['code'],
        atLine: number,
        atColumn: number,
    ): TokenizeResult {
        return { ok: false, issue: { code, line: atLine, column: atColumn } };
    }

    /** Le uma string/identificador com aspas; o chamador ja viu a abertura. */
    function readQuoted(
        open: string,
        close: string,
        kind: 'string' | 'quoted',
        backslash: boolean,
        doubled: boolean,
    ): TokenizeResult | null {
        const startIndex = index;
        const startLine = line;
        const startColumn = column;

        advance(open.length);

        let value = '';

        while (index < length) {
            const char = source.charAt(index);

            if (char === close) {
                if (doubled && charAt(1) === close) {
                    value += close;
                    advance(2);
                    continue;
                }

                advance();

                push(kind, startIndex, startLine, startColumn, value);

                return null;
            }

            if (backslash && char === '\\') {
                value += decodeBackslash(charAt(1));
                advance(2);
                continue;
            }

            if (char === '\n') {
                // String com quebra de linha e valida em todos os dialetos
                // cobertos; so a posicao precisa continuar certa.
                value += char;
                advance();

                continue;
            }

            value += char;
            advance();
        }

        return fail(
            kind === 'string'
                ? 'unterminated-string'
                : 'unterminated-identifier',
            startLine,
            startColumn,
        );
    }

    while (index < length) {
        const char = source.charAt(index);

        if (char === ' ' || char === '\t' || char === '\r' || char === '\n') {
            advance();

            continue;
        }

        const startIndex = index;
        const startLine = line;
        const startColumn = column;

        // Comentarios: `--` e `/*` em todos; `#` so no MySQL.
        if (char === '-' && charAt(1) === '-') {
            while (index < length && source.charAt(index) !== '\n') {
                advance();
            }

            push('comment', startIndex, startLine, startColumn, '');

            continue;
        }

        if (char === '#' && dialect === 'mysql') {
            while (index < length && source.charAt(index) !== '\n') {
                advance();
            }

            push('comment', startIndex, startLine, startColumn, '');

            continue;
        }

        if (char === '/' && charAt(1) === '*') {
            const closing = source.indexOf('*/', index + 2);

            if (closing === -1) {
                return fail('unterminated-comment', startLine, startColumn);
            }

            advance(closing + 2 - index);
            push('comment', startIndex, startLine, startColumn, '');

            continue;
        }

        if (char === "'") {
            // `E'...'` (pg) aceita barra invertida; `N'...'` (SQL Server) e
            // so o prefixo Unicode. Nos dois casos a letra sai do fluxo e a
            // string comeca na aspa.
            const previous = tokens[tokens.length - 1];
            const adjacent =
                previous !== undefined &&
                previous.type === 'word' &&
                previous.line === line &&
                previous.column + previous.text.length === column;
            const last = adjacent ? previous : undefined;

            let backslash = dialect === 'mysql';

            if (
                last !== undefined &&
                dialect === 'pgsql' &&
                /^[Ee]$/.test(last.value)
            ) {
                tokens.pop();
                backslash = true;
            } else if (
                last !== undefined &&
                dialect === 'sqlsrv' &&
                /^[Nn]$/.test(last.value)
            ) {
                tokens.pop();
            }

            const failure = readQuoted("'", "'", 'string', backslash, true);

            if (failure !== null) {
                return failure;
            }

            continue;
        }

        if (char === '"') {
            // No MySQL a aspa dupla e string; nos outros e identificador.
            const failure =
                dialect === 'mysql'
                    ? readQuoted('"', '"', 'string', true, true)
                    : readQuoted('"', '"', 'quoted', false, true);

            if (failure !== null) {
                return failure;
            }

            continue;
        }

        if (char === '`') {
            if (dialect === 'mysql' || dialect === 'sqlite') {
                const failure = readQuoted('`', '`', 'quoted', false, true);

                if (failure !== null) {
                    return failure;
                }

                continue;
            }

            advance();
            push('symbol', startIndex, startLine, startColumn, '`');

            continue;
        }

        if (char === '[') {
            if (dialect === 'sqlsrv' || dialect === 'sqlite') {
                const failure = readQuoted('[', ']', 'quoted', false, true);

                if (failure !== null) {
                    return failure;
                }

                continue;
            }

            advance();
            push('symbol', startIndex, startLine, startColumn, '[');

            continue;
        }

        if (char === '$' && dialect === 'pgsql') {
            // `$$...$$` ou `$tag$...$tag$`: o delimitador tem que fechar.
            let cursor = index + 1;

            while (cursor < length && isTagChar(source.charAt(cursor))) {
                cursor += 1;
            }

            const closingChar = source.charAt(cursor);
            const firstTag = source.charAt(index + 1);
            const tagIsValid =
                closingChar === '$' &&
                (cursor === index + 1 || !DIGIT.test(firstTag));

            if (tagIsValid) {
                const tag = source.slice(index, cursor + 1);
                const end = source.indexOf(tag, cursor + 1);

                if (end === -1) {
                    return fail('unterminated-string', startLine, startColumn);
                }

                const value = source.slice(cursor + 1, end);

                advance(end + tag.length - index);
                push('string', startIndex, startLine, startColumn, value);

                continue;
            }
        }

        if (DIGIT.test(char)) {
            let cursor = index;

            if (char === '0' && /[xX]/.test(source.charAt(index + 1))) {
                cursor += 2;

                while (
                    cursor < length &&
                    /[0-9A-Fa-f]/.test(source.charAt(cursor))
                ) {
                    cursor += 1;
                }
            } else {
                while (cursor < length && DIGIT.test(source.charAt(cursor))) {
                    cursor += 1;
                }

                if (source.charAt(cursor) === '.') {
                    cursor += 1;

                    while (
                        cursor < length &&
                        DIGIT.test(source.charAt(cursor))
                    ) {
                        cursor += 1;
                    }
                }

                if (/[eE]/.test(source.charAt(cursor))) {
                    const after = source.charAt(cursor + 1);
                    const sign = after === '+' || after === '-';

                    if (DIGIT.test(source.charAt(cursor + (sign ? 2 : 1)))) {
                        cursor += sign ? 2 : 1;

                        while (
                            cursor < length &&
                            DIGIT.test(source.charAt(cursor))
                        ) {
                            cursor += 1;
                        }
                    }
                }
            }

            advance(cursor - index);
            push(
                'number',
                startIndex,
                startLine,
                startColumn,
                source.slice(startIndex, index),
            );

            continue;
        }

        if (WORD_START.test(char)) {
            let cursor = index + 1;

            while (cursor < length && WORD_PART.test(source.charAt(cursor))) {
                cursor += 1;
            }

            advance(cursor - index);
            push(
                'word',
                startIndex,
                startLine,
                startColumn,
                source.slice(startIndex, index),
            );

            continue;
        }

        advance();
        push('symbol', startIndex, startLine, startColumn, char);
    }

    return { ok: true, tokens };
}
