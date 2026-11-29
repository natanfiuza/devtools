import { describe, expect, it } from 'vitest';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlDocument } from '@/lib/ddl/types';

function documentOf(
    source: string,
    dialect: Parameters<typeof parseDdl>[1],
): DdlDocument {
    const result = parseDdl(source, dialect);

    if (!result.ok) {
        throw new Error(`parse falhou: ${result.issue.code}`);
    }

    return result.document;
}

describe('parser de DDL', () => {
    it('le o CREATE TABLE do MySQL com PK, unique e FK inline', () => {
        const document = documentOf(
            `CREATE TABLE \`users\` (
                \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                \`email\` VARCHAR(255) NOT NULL,
                \`created_at\` TIMESTAMP NULL DEFAULT NULL,
                PRIMARY KEY (\`id\`),
                UNIQUE KEY \`users_email_unique\` (\`email\`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            CREATE TABLE \`posts\` (
                \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                \`user_id\` BIGINT UNSIGNED NOT NULL,
                \`title\` VARCHAR(120) NOT NULL,
                PRIMARY KEY (\`id\`),
                CONSTRAINT \`posts_user_fk\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
            );`,
            'mysql',
        );

        expect(document.tables.map((table) => table.name)).toEqual([
            'users',
            'posts',
        ]);
        expect(document.warnings).toEqual([]);

        const users = document.tables[0];
        const id = users?.columns[0];

        expect(id).toMatchObject({
            name: 'id',
            rawType: 'BIGINT UNSIGNED',
            primary: true,
            autoIncrement: true,
            nullable: false,
        });
        expect(users?.columns[1]).toMatchObject({
            name: 'email',
            rawType: 'VARCHAR(255)',
            nullable: false,
        });
        expect(users?.indexes).toEqual([
            { name: null, kind: 'primary', columns: ['id'], line: 5 },
            {
                name: 'users_email_unique',
                kind: 'unique',
                columns: ['email'],
                line: 6,
            },
        ]);

        const posts = document.tables[1];

        expect(posts?.foreignKeys).toEqual([
            {
                columns: ['user_id'],
                table: 'users',
                references: ['id'],
                onDelete: 'cascade',
                onUpdate: null,
                line: 13,
            },
        ]);
    });

    it('le o schema qualificado do pg, o cast do DEFAULT e o ALTER TABLE', () => {
        const document = documentOf(
            `CREATE TABLE public.users (
                id serial PRIMARY KEY,
                email character varying(255) NOT NULL,
                status character varying(20) DEFAULT 'active'::character varying NOT NULL,
                owner_id integer REFERENCES public.users(id)
            );
            CREATE INDEX users_email_idx ON public.users USING btree (email);
            ALTER TABLE public.users
                ADD CONSTRAINT users_owner_fk FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;`,
            'pgsql',
        );

        expect(document.warnings).toEqual([
            {
                code: 'schema-prefix-stripped',
                table: 'users',
                detail: 'public',
            },
        ]);

        const users = document.tables[0];

        expect(users?.columns[0]).toMatchObject({
            name: 'id',
            rawType: 'serial',
            primary: true,
            autoIncrement: true,
        });
        expect(users?.columns[2]).toMatchObject({
            default: { kind: 'literal', value: 'active' },
            nullable: false,
        });
        expect(users?.indexes).toContainEqual({
            name: 'users_email_idx',
            kind: 'index',
            columns: ['email'],
            line: 7,
        });
        expect(users?.foreignKeys).toEqual([
            {
                columns: ['owner_id'],
                table: 'users',
                references: ['id'],
                onDelete: null,
                onUpdate: null,
                line: 5,
            },
            {
                columns: ['owner_id'],
                table: 'users',
                references: ['id'],
                onDelete: 'null',
                onUpdate: null,
                line: 8,
            },
        ]);
    });

    it('le IDENTITY, constraint nomeada e GO do SQL Server', () => {
        const document = documentOf(
            `CREATE TABLE [dbo].[Users] (
                [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                [Name] NVARCHAR(100) NULL,
                CONSTRAINT [UQ_Users_Name] UNIQUE ([Name])
            );
            GO
            CREATE TABLE [dbo].[Posts] (
                [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                [UserId] INT NOT NULL,
                CONSTRAINT [FK_Posts_Users] FOREIGN KEY ([UserId])
                    REFERENCES [dbo].[Users]([Id]) ON DELETE CASCADE
            );`,
            'sqlsrv',
        );

        expect(document.tables).toHaveLength(2);
        expect(document.tables[0]?.columns[0]).toMatchObject({
            name: 'Id',
            rawType: 'INT',
            autoIncrement: true,
            primary: true,
        });
        expect(document.tables[0]?.indexes).toContainEqual({
            name: 'UQ_Users_Name',
            kind: 'unique',
            columns: ['Name'],
            line: 4,
        });
        expect(document.tables[1]?.foreignKeys).toEqual([
            {
                columns: ['UserId'],
                table: 'Users',
                references: ['Id'],
                onDelete: 'cascade',
                onUpdate: null,
                line: 10,
            },
        ]);
    });

    it('le o AUTOINCREMENT do SQLite e o DEFAULT de texto', () => {
        const document = documentOf(
            `CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT DEFAULT 'user'
            );`,
            'sqlite',
        );

        expect(document.tables[0]?.columns[0]).toMatchObject({
            name: 'id',
            rawType: 'INTEGER',
            primary: true,
            autoIncrement: true,
        });
        expect(document.tables[0]?.columns[2]?.default).toEqual({
            kind: 'literal',
            value: 'user',
        });
    });

    it('avisa sobre comando fora do subconjunto e segue com as tabelas', () => {
        const document = documentOf(
            `SET NAMES utf8mb4;
            CREATE VIEW active_users AS SELECT * FROM users;
            CREATE TABLE users (id INT PRIMARY KEY, bio GEOMETRY);
            CREATE TABLE logs (id INT PRIMARY KEY, created_at DATETIME GENERATED ALWAYS AS (NOW()) STORED);`,
            'mysql',
        );

        expect(document.tables.map((table) => table.name)).toEqual([
            'users',
            'logs',
        ]);
        expect(document.warnings).toEqual([
            { code: 'unsupported-statement', detail: 'view' },
            {
                code: 'unsupported-construct',
                table: 'logs',
                column: 'created_at',
                detail: 'generated',
            },
        ]);
    });

    it('avisa sobre CHECK e sobre particao', () => {
        const document = documentOf(
            `CREATE TABLE accounts (
                id INT PRIMARY KEY,
                balance DECIMAL(10,2) CHECK (balance >= 0)
            ) PARTITION BY HASH (id);`,
            'mysql',
        );

        expect(document.warnings).toEqual([
            {
                code: 'unsupported-construct',
                table: 'accounts',
                column: 'balance',
                detail: 'check',
            },
            {
                code: 'unsupported-construct',
                table: 'accounts',
                detail: 'partition',
            },
        ]);
    });

    it('avisa sobre FK para tabela fora do DDL', () => {
        const document = documentOf(
            `CREATE TABLE posts (
                id INT PRIMARY KEY,
                user_id INT NOT NULL REFERENCES users(id)
            );`,
            'pgsql',
        );

        expect(document.warnings).toEqual([
            {
                code: 'fk-missing-table',
                table: 'posts',
                column: 'user_id',
                detail: 'users',
            },
        ]);
    });

    it('encerra com erro de linha quando o CREATE TABLE nao fecha', () => {
        const result = parseDdl('CREATE TABLE users (\n  id INT', 'mysql');

        expect(result.ok).toBe(false);

        if (!result.ok) {
            expect(result.issue).toMatchObject({
                code: 'unreadable-table',
                table: 'users',
                detail: 'unterminated-body',
                line: 1,
            });
        }
    });

    it('devolve empty para texto vazio', () => {
        const result = parseDdl('   ', 'mysql');

        expect(result.ok).toBe(false);

        if (!result.ok) {
            expect(result.issue.code).toBe('empty');
        }
    });
});
