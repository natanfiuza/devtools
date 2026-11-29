import { describe, expect, it } from 'vitest';
import { splitStatements } from '@/lib/ddl/split';
import { tokenize } from '@/lib/ddl/tokenize';

/**
 * O tokenizador e a separacao de comandos: o que nao pode acontecer e um `;`
 * dentro de string, comentario ou `$tag$` partir um comando.
 */

function words(source: string, dialect: Parameters<typeof tokenize>[1]) {
    const result = tokenize(source, dialect);

    if (!result.ok) {
        throw new Error(`tokenize falhou: ${result.issue.code}`);
    }

    return result.tokens.map((token) => [token.type, token.value]);
}

describe('tokenizador de DDL', () => {
    it('le identificador com backtick e trata aspa dupla como string no MySQL', () => {
        expect(words('CREATE TABLE `users` ("a b")', 'mysql')).toEqual([
            ['word', 'CREATE'],
            ['word', 'TABLE'],
            ['quoted', 'users'],
            ['symbol', '('],
            ['string', 'a b'],
            ['symbol', ')'],
        ]);
    });

    it('trata aspa dupla como identificador no pg e no SQLite', () => {
        expect(words('"user name"', 'pgsql')).toEqual([
            ['quoted', 'user name'],
        ]);
        expect(words('"user name"', 'sqlite')).toEqual([
            ['quoted', 'user name'],
        ]);
    });

    it('le identificador entre colchetes no SQL Server e no SQLite', () => {
        expect(words('[dbo].[Users]', 'sqlsrv')).toEqual([
            ['quoted', 'dbo'],
            ['symbol', '.'],
            ['quoted', 'Users'],
        ]);
        expect(words('[name]', 'sqlite')).toEqual([['quoted', 'name']]);
    });

    it('nao deixa `;` dentro de string ou comentario partir o comando', () => {
        const source =
            "CREATE TABLE t (a text DEFAULT 'x;y'); -- fim;\nCREATE TABLE u (a int);";
        const result = tokenize(source, 'mysql');

        if (!result.ok) {
            throw new Error(result.issue.code);
        }

        const statements = splitStatements(result.tokens, 'mysql');

        expect(statements).toHaveLength(2);
        expect(statements[0]?.tokens[2]?.value).toBe('t');
        expect(statements[1]?.tokens[2]?.value).toBe('u');
    });

    it('le string com tag do Postgres e nao a confunde com parametro', () => {
        expect(words('$body$ a ; b $body$', 'pgsql')).toEqual([
            ['string', ' a ; b '],
        ]);
        expect(words('$1', 'pgsql')).toEqual([
            ['symbol', '$'],
            ['number', '1'],
        ]);
    });

    it('le E-string do pg com barra invertida e N-string do SQL Server', () => {
        expect(words("E'it\\'s'", 'pgsql')).toEqual([['string', "it's"]]);
        expect(words("N'abc'", 'sqlsrv')).toEqual([['string', 'abc']]);
    });

    it('aceita GO como separador no SQL Server', () => {
        const result = tokenize(
            'CREATE TABLE a (id int)\nGO\nCREATE TABLE b (id int)',
            'sqlsrv',
        );

        if (!result.ok) {
            throw new Error(result.issue.code);
        }

        expect(splitStatements(result.tokens, 'sqlsrv')).toHaveLength(2);
    });

    it('reporta string e comentario sem fechamento com a linha', () => {
        const unterminatedString = tokenize("SELECT 'abc", 'sqlite');

        expect(unterminatedString.ok).toBe(false);

        if (!unterminatedString.ok) {
            expect(unterminatedString.issue).toMatchObject({
                code: 'unterminated-string',
                line: 1,
                column: 8,
            });
        }

        const unterminatedComment = tokenize('/* aberto', 'mysql');

        expect(unterminatedComment.ok).toBe(false);

        if (!unterminatedComment.ok) {
            expect(unterminatedComment.issue.code).toBe('unterminated-comment');
        }
    });

    it('mantem linha e coluna 1-based nos tokens', () => {
        const result = tokenize('CREATE\n  TABLE t', 'mysql');

        if (!result.ok) {
            throw new Error(result.issue.code);
        }

        expect(result.tokens[0]).toMatchObject({ line: 1, column: 1 });
        expect(result.tokens[1]).toMatchObject({ line: 2, column: 3 });
    });
});
