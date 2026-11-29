import type { DdlDialect } from './types';
import type { DdlToken } from './tokenize';

/**
 * A separacao dos comandos.
 *
 * O tokenizador ja garantiu que `;` dentro de string ou comentario e texto;
 * aqui o `;` que sobrou e separador. No SQL Server existe um segundo
 * separador: a linha que contem so `GO` (o `sqlcmd` e o SSMS a usam para
 * mandar o lote), e ela nao e SQL.
 *
 * Comentarios saem: o parser nao tem o que fazer com eles.
 */

export interface DdlStatement {
    tokens: DdlToken[];
    /** Linha do primeiro token, para o erro apontar o comando. */
    line: number;
}

export function splitStatements(
    tokens: DdlToken[],
    dialect: DdlDialect,
): DdlStatement[] {
    const statements: DdlStatement[] = [];
    let current: DdlToken[] = [];

    function flush(): void {
        const first = current[0];

        if (first !== undefined) {
            statements.push({ tokens: current, line: first.line });
        }

        current = [];
    }

    for (const token of tokens) {
        if (token.type === 'comment') {
            continue;
        }

        if (token.type === 'symbol' && token.text === ';') {
            flush();

            continue;
        }

        if (
            dialect === 'sqlsrv' &&
            token.type === 'word' &&
            token.value.toUpperCase() === 'GO'
        ) {
            flush();

            continue;
        }

        current.push(token);
    }

    flush();

    return statements;
}
