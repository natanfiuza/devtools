import { describe, expect, it } from 'vitest';
import { mapType } from '@/lib/ddl/typemap';

/**
 * O mapa de tipos: o mesmo tipo escrito do jeito de cada dialeto tem que
 * chegar no mesmo tipo neutro, e o que nao estiver no mapa devolve `null`
 * para a tela avisar em vez de inventar uma coluna.
 */

describe('mapa de tipos', () => {
    it('traduz os inteiros com tamanho, unsigned e auto-incremento', () => {
        expect(mapType('mysql', 'TINYINT')).toEqual({
            kind: 'integer',
            size: 'tiny',
            unsigned: false,
            autoIncrement: false,
        });
        expect(mapType('mysql', 'BIGINT UNSIGNED')).toEqual({
            kind: 'integer',
            size: 'big',
            unsigned: true,
            autoIncrement: false,
        });
        expect(mapType('pgsql', 'SERIAL')).toEqual({
            kind: 'integer',
            size: 'int',
            unsigned: true,
            autoIncrement: true,
        });
        expect(mapType('sqlsrv', 'INT', { autoIncrement: true })).toEqual({
            kind: 'integer',
            size: 'int',
            unsigned: false,
            autoIncrement: true,
        });
    });

    it('trata TINYINT(1) como booleano e BIT(1) tambem', () => {
        expect(mapType('mysql', 'TINYINT(1)')).toEqual({ kind: 'boolean' });
        expect(mapType('mysql', 'BIT(1)')).toEqual({ kind: 'boolean' });
        expect(mapType('mysql', 'BIT(8)')).toEqual({ kind: 'binary' });
        expect(mapType('sqlsrv', 'BIT')).toEqual({ kind: 'boolean' });
    });

    it('traduz os textos de cada dialeto', () => {
        expect(mapType('mysql', 'VARCHAR(120)')).toEqual({
            kind: 'string',
            length: 120,
        });
        expect(mapType('sqlsrv', 'NVARCHAR(MAX)')).toEqual({
            kind: 'text',
            variant: 'default',
        });
        expect(mapType('pgsql', 'character varying(255)')).toEqual({
            kind: 'string',
            length: 255,
        });
        expect(mapType('mysql', 'LONGTEXT')).toEqual({
            kind: 'text',
            variant: 'long',
        });
        expect(mapType('sqlsrv', 'NTEXT')).toEqual({
            kind: 'text',
            variant: 'default',
        });
        // CHAR sem tamanho fica no 1 do SQL, nao no NULL do "nao sei".
        expect(mapType('mysql', 'CHAR')).toEqual({
            kind: 'string',
            length: 1,
        });
    });

    it('traduz os numeros com precisao e escala', () => {
        expect(mapType('mysql', 'DECIMAL(10,2)')).toEqual({
            kind: 'decimal',
            precision: 10,
            scale: 2,
        });
        expect(mapType('pgsql', 'NUMERIC')).toEqual({
            kind: 'decimal',
            precision: null,
            scale: null,
        });
        expect(mapType('sqlsrv', 'MONEY')).toEqual({
            kind: 'decimal',
            precision: 19,
            scale: 4,
        });
        expect(mapType('mysql', 'DOUBLE')).toEqual({ kind: 'double' });
        expect(mapType('pgsql', 'REAL')).toEqual({ kind: 'float' });
    });

    it('distingue timestamp com e sem fuso', () => {
        expect(mapType('pgsql', 'TIMESTAMP')).toEqual({
            kind: 'timestamp',
            timezone: false,
        });
        expect(mapType('pgsql', 'TIMESTAMP WITH TIME ZONE')).toEqual({
            kind: 'timestamp',
            timezone: true,
        });
        expect(mapType('pgsql', 'TIMESTAMPTZ')).toEqual({
            kind: 'timestamp',
            timezone: true,
        });
        expect(mapType('sqlsrv', 'DATETIMEOFFSET')).toEqual({
            kind: 'datetime',
            timezone: true,
        });
        expect(mapType('mysql', 'DATETIME')).toEqual({
            kind: 'datetime',
            timezone: false,
        });
    });

    it('le os valores do ENUM e os tipos de objeto', () => {
        expect(mapType('mysql', "ENUM('draft','published')")).toEqual({
            kind: 'enum',
            values: ['draft', 'published'],
        });
        expect(mapType('mysql', "ENUM('it''s')")).toEqual({
            kind: 'enum',
            values: ["it's"],
        });
        expect(mapType('pgsql', 'JSONB')).toEqual({ kind: 'json' });
        expect(mapType('sqlsrv', 'UNIQUEIDENTIFIER')).toEqual({ kind: 'uuid' });
        expect(mapType('pgsql', 'BYTEA')).toEqual({ kind: 'binary' });
        expect(mapType('pgsql', 'INET')).toEqual({ kind: 'ip' });
    });

    it('devolve null para tipo fora do mapa', () => {
        expect(mapType('mysql', 'GEOMETRY')).toBeNull();
        expect(mapType('pgsql', 'tsvector')).toBeNull();
        expect(mapType('mysql', '')).toBeNull();
        // SET nao tem idioma no Blueprint e nao vira adivinhacao.
        expect(mapType('mysql', "SET('a','b')")).toBeNull();
    });

    it('no SQLite usa a afinidade apenas quando o nome diz o tipo', () => {
        expect(mapType('sqlite', 'INTEGER')).toEqual({
            kind: 'integer',
            size: 'int',
            unsigned: false,
            autoIncrement: false,
        });
        expect(mapType('sqlite', 'UNSIGNED BIG INT')).toEqual({
            kind: 'integer',
            size: 'int',
            unsigned: false,
            autoIncrement: false,
        });
        expect(mapType('sqlite', 'NATIVE CHARACTER(70)')).toEqual({
            kind: 'text',
            variant: 'default',
        });
        expect(mapType('sqlite', 'BLOB')).toEqual({ kind: 'binary' });
        expect(mapType('sqlite', 'DOUBLE PRECISION')).toEqual({
            kind: 'double',
        });
        expect(mapType('sqlite', 'NUMERIC(5,1)')).toEqual({
            kind: 'decimal',
            precision: 5,
            scale: 1,
        });
    });

    it('fora do SQLite nao ha afinidade', () => {
        expect(mapType('mysql', 'UNSIGNED BIG INT')).toBeNull();
    });
});
