import type { DdlDialect } from '@/lib/ddl/types';
import mysql from '../sample.txt?raw';

/**
 * O exemplo de cada dialeto.
 *
 * O botao Exemplo carrega o DDL do dialeto que esta no `Select`: a mesma tabela
 * em cada banco, e o que muda na saida (os tipos do mapa) e o que a amostra
 * ensina. O MySQL e o de `sample.txt`; os outros tres seguem sem avisos.
 */

export const MOCK_SAMPLES: Record<DdlDialect, string> = {
    mysql,

    pgsql: `-- Blog de exemplo: usuarios, posts e a FK separada em ALTER TABLE
CREATE TABLE users (
    id serial PRIMARY KEY,
    email character varying(255) NOT NULL,
    name character varying(120) NOT NULL,
    created_at timestamp with time zone NOT NULL
);

CREATE TABLE posts (
    id serial PRIMARY KEY,
    user_id integer NOT NULL,
    title character varying(160) NOT NULL,
    body text,
    published_at timestamp with time zone
);

CREATE INDEX posts_user_idx ON posts (user_id);

ALTER TABLE posts
    ADD CONSTRAINT posts_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;
`,

    sqlsrv: `-- Agenda de exemplo: usuarios e sessoes, com GO entre os lotes
CREATE TABLE [Users] (
    [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    [Email] NVARCHAR(255) NOT NULL,
    [Name] NVARCHAR(120) NOT NULL,
    [CreatedAt] DATETIME2 NULL,
    CONSTRAINT [UQ_Users_Email] UNIQUE ([Email])
);
GO
CREATE TABLE [Sessions] (
    [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    [UserId] INT NOT NULL,
    [Token] NVARCHAR(64) NOT NULL,
    [ExpiresAt] DATETIME2 NULL,
    CONSTRAINT [FK_Sessions_Users] FOREIGN KEY ([UserId]) REFERENCES [Users]([Id])
);
`,

    sqlite: `-- Diario de exemplo: usuarios e notas com REFERENCES inline
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL
);

CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`,
};
