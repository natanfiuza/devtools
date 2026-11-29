import type { DdlDialect, NeutralType } from './types';

/**
 * O mapa de tipos por dialeto.
 *
 * Cada dialeto escreve o mesmo tipo de um jeito (`INT`/`INTEGER`, `TEXT`/
 * `CLOB`, `DATETIME`/`TIMESTAMP`); o mapa traduz para um tipo neutro, e os
 * emissores escolhem o idioma do Laravel. Tipo fora do mapa devolve `null`:
 * quem gera mostra o TODO e avisa, em vez de inventar uma coluna.
 *
 * Casos ambiguos ficam de fora de proposito: `NUMERIC` sem precisao vira
 * `decimal` com os defaults do Laravel, e tipo desconhecido no SQLite nao e
 * adivinhado pela afinidade, exceto quando o nome diz a afinidade.
 */

export interface MapTypeOptions {
    autoIncrement?: boolean;
}

interface Parts {
    base: string;
    params: string | null;
    rest: string;
}

function splitType(rawType: string): Parts {
    // O nome do tipo e comparado em maiusculas, mas o parametro nao: os
    // valores do `ENUM('draft', ...)` sao o dado que vai para o codigo.
    const text = rawType.replace(/\s+/g, ' ').trim();
    const open = text.indexOf('(');

    if (open === -1) {
        return { base: text.toUpperCase(), params: null, rest: '' };
    }

    const close = text.lastIndexOf(')');

    if (close === -1) {
        return {
            base: text.slice(0, open).trim().toUpperCase(),
            params: null,
            rest: '',
        };
    }

    return {
        base: text.slice(0, open).trim().toUpperCase(),
        params: text.slice(open + 1, close).trim(),
        rest: text
            .slice(close + 1)
            .trim()
            .toUpperCase(),
    };
}

function numbersOf(params: string | null): number[] {
    if (params === null) {
        return [];
    }

    return params
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((value) => Number.isFinite(value));
}

function enumValues(params: string | null): string[] {
    if (params === null) {
        return [];
    }

    const values: string[] = [];
    const pattern = /'((?:''|[^'])*)'/g;
    let match = pattern.exec(params);

    while (match !== null) {
        values.push((match[1] ?? '').replaceAll("''", "'"));
        match = pattern.exec(params);
    }

    return values;
}

function stringLength(
    params: string | null,
    fallback: number | null,
): number | null {
    const [first] = numbersOf(params);

    return first === undefined ? fallback : first;
}

function integer(
    size: 'tiny' | 'small' | 'medium' | 'int' | 'big',
    unsigned: boolean,
    options: MapTypeOptions,
): NeutralType {
    return {
        kind: 'integer',
        size,
        unsigned,
        autoIncrement: options.autoIncrement === true,
    };
}

/**
 * Traduz o tipo cru de uma coluna para o tipo neutro.
 *
 * O `autoIncrement` vem da coluna (o `IDENTITY`, o `SERIAL`); o tipo decide o
 * tamanho.
 */
export function mapType(
    dialect: DdlDialect,
    rawType: string,
    options: MapTypeOptions = {},
): NeutralType | null {
    const { base: rawBase, params, rest } = splitType(rawType);
    let base = rawBase;

    if (base === '') {
        return null;
    }

    const unsigned = /\bUNSIGNED\b/.test(base) || /\bUNSIGNED\b/.test(rest);
    const modifiers = `${rest} ${base}`;
    const autoIncrement = options.autoIncrement === true;

    base = base
        .replace(/\bUNSIGNED\b/g, '')
        .replace(/\bSIGNED\b/g, '')
        .replace(/\bZEROFILL\b/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (base.endsWith(' WITHOUT TIME ZONE')) {
        base = base.slice(0, -' WITHOUT TIME ZONE'.length).trim();
    } else if (base.endsWith(' WITH TIME ZONE')) {
        base = base.slice(0, -' WITH TIME ZONE'.length).trim();
    }

    const withTimeZone =
        /\bWITH TIME ZONE\b/.test(modifiers) ||
        base === 'TIMESTAMPTZ' ||
        base === 'TIMETZ';

    const withoutTimeZone = /\bWITHOUT TIME ZONE\b/.test(modifiers);

    const parsed = mapKnown(base, params, {
        unsigned,
        autoIncrement,
        withTimeZone: withTimeZone && !withoutTimeZone,
    });

    if (parsed !== null) {
        return parsed;
    }

    if (dialect === 'sqlite') {
        return byAffinity(base, params);
    }

    return null;
}

interface KnownOptions {
    unsigned: boolean;
    autoIncrement: boolean;
    withTimeZone: boolean;
}

function mapKnown(
    base: string,
    params: string | null,
    options: KnownOptions,
): NeutralType | null {
    const { unsigned, autoIncrement, withTimeZone } = options;

    switch (base) {
        case 'TINYINT':
            return params === '1' && !autoIncrement
                ? { kind: 'boolean' }
                : integer('tiny', unsigned, { autoIncrement });
        case 'SMALLINT':
        case 'INT2':
            return integer('small', unsigned, { autoIncrement });
        case 'MEDIUMINT':
            return integer('medium', unsigned, { autoIncrement });
        case 'INT':
        case 'INTEGER':
        case 'INT4':
            return integer('int', unsigned, { autoIncrement });
        case 'BIGINT':
        case 'INT8':
            return integer('big', unsigned, { autoIncrement });
        case 'SERIAL':
            return integer('int', true, { autoIncrement: true });
        case 'BIGSERIAL':
            return integer('big', true, { autoIncrement: true });
        case 'SMALLSERIAL':
            return integer('small', true, { autoIncrement: true });
        case 'DECIMAL':
        case 'NUMERIC':
        case 'DEC':
        case 'NUMBER': {
            const [precision, scale] = numbersOf(params);

            return {
                kind: 'decimal',
                precision: precision ?? null,
                scale: scale ?? null,
            };
        }
        case 'MONEY':
            return { kind: 'decimal', precision: 19, scale: 4 };
        case 'SMALLMONEY':
            return { kind: 'decimal', precision: 10, scale: 4 };
        case 'FLOAT':
        case 'REAL':
        case 'FLOAT4':
            return { kind: 'float' };
        case 'DOUBLE':
        case 'DOUBLE PRECISION':
        case 'FLOAT8':
            return { kind: 'double' };
        case 'BIT': {
            const [bits] = numbersOf(params);

            return bits !== undefined && bits > 1
                ? { kind: 'binary' }
                : { kind: 'boolean' };
        }
        case 'BOOL':
        case 'BOOLEAN':
            return { kind: 'boolean' };
        case 'CHAR':
        case 'CHARACTER':
        case 'NCHAR':
            return { kind: 'string', length: stringLength(params, 1) };
        case 'VARCHAR':
        case 'VARCHAR2':
        case 'NVARCHAR':
        case 'NVARCHAR2':
        case 'CHARACTER VARYING':
        case 'NATIONAL CHARACTER VARYING':
            return params?.toUpperCase() === 'MAX'
                ? { kind: 'text', variant: 'default' }
                : { kind: 'string', length: stringLength(params, null) };
        case 'TINYTEXT':
            return { kind: 'text', variant: 'tiny' };
        case 'TEXT':
        case 'CLOB':
        case 'NCLOB':
        case 'NTEXT':
            return { kind: 'text', variant: 'default' };
        case 'MEDIUMTEXT':
            return { kind: 'text', variant: 'medium' };
        case 'LONGTEXT':
            return { kind: 'text', variant: 'long' };
        case 'ENUM':
            return { kind: 'enum', values: enumValues(params) };
        case 'SET':
            return null;
        case 'DATE':
            return { kind: 'date' };
        case 'TIME':
        case 'TIME WITHOUT TIME ZONE':
            return { kind: 'time' };
        case 'DATETIME':
        case 'DATETIME2':
        case 'SMALLDATETIME':
            return { kind: 'datetime', timezone: false };
        case 'DATETIMEOFFSET':
            return { kind: 'datetime', timezone: true };
        case 'TIMESTAMP':
            return { kind: 'timestamp', timezone: withTimeZone };
        case 'TIMESTAMPTZ':
            return { kind: 'timestamp', timezone: true };
        case 'YEAR':
            return integer('small', false, {});
        case 'JSON':
        case 'JSONB':
            return { kind: 'json' };
        case 'UUID':
        case 'UNIQUEIDENTIFIER':
        case 'GUID':
            return { kind: 'uuid' };
        case 'BINARY':
        case 'VARBINARY':
        case 'BLOB':
        case 'TINYBLOB':
        case 'MEDIUMBLOB':
        case 'LONGBLOB':
        case 'BYTEA':
        case 'IMAGE':
        case 'RAW':
            return { kind: 'binary' };
        case 'INET':
        case 'IP':
        case 'IPADDRESS':
        case 'CIDR':
            return { kind: 'ip' };
        default:
            return null;
    }
}

/**
 * A afinidade do SQLite: quando o nome nao esta no mapa, o que ele **parece**
 * ainda diz o tipo (a regra de afinidade do proprio SQLite). Fora dela, `null`.
 */
function byAffinity(base: string, params: string | null): NeutralType | null {
    if (base.includes('INT')) {
        return integer('int', false, {});
    }

    if (
        base.includes('CHAR') ||
        base.includes('CLOB') ||
        base.includes('TEXT')
    ) {
        return { kind: 'text', variant: 'default' };
    }

    if (base.includes('BLOB')) {
        return { kind: 'binary' };
    }

    if (
        base.includes('REAL') ||
        base.includes('FLOA') ||
        base.includes('DOUB')
    ) {
        return { kind: 'double' };
    }

    if (base.includes('DATE') || base.includes('TIME')) {
        return { kind: 'datetime', timezone: false };
    }

    if (base.includes('NUM') || base.includes('DEC')) {
        const [precision, scale] = numbersOf(params);

        return {
            kind: 'decimal',
            precision: precision ?? null,
            scale: scale ?? null,
        };
    }

    return null;
}
