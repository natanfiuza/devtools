import type { DdlDialect } from '@/lib/ddl/types';
import { findingsOf } from './findings';
import { parseMysqlJson } from './parse/mysqlJson';
import { parseMysqlText } from './parse/mysqlText';
import { parsePgJson } from './parse/pgJson';
import { parsePgText } from './parse/pgText';
import { parseSqliteQep } from './parse/sqliteQep';
import { parseSqlServerXml } from './parse/sqlserverXml';
import { collectWarnings, numberNodes, type RawPlanNode } from './parse/util';
import type { PlanFormat, PlanOutcome } from './types';

/**
 * A escolha do leitor: primeiro o **conteudo** diz o formato (`{` e JSON,
 * `<` e XML, o resto e texto), depois o dialeto escolhido diz quais formatos
 * ele produz. O MySQL e o PostgreSQL falam texto e JSON; o SQLite so texto; o
 * SQL Server so XML. Um plano que nao casa com o dialeto e um erro - tentar
 * "adivinhar" o banco pelo texto so daria uma arvore errada.
 */
export function detectPlanFormat(source: string): PlanFormat | null {
    const trimmed = source.trim();

    if (trimmed === '') {
        return null;
    }

    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        return 'json';
    }

    if (trimmed.startsWith('<')) {
        return 'xml';
    }

    return 'text';
}

const FORMATS: Record<DdlDialect, PlanFormat[]> = {
    mysql: ['text', 'json'],
    pgsql: ['text', 'json'],
    sqlite: ['text'],
    sqlsrv: ['xml'],
};

function read(
    source: string,
    dialect: DdlDialect,
    format: PlanFormat,
): RawPlanNode[] | null {
    switch (`${dialect}:${format}`) {
        case 'mysql:text':
            return parseMysqlText(source);
        case 'mysql:json':
            return parseMysqlJson(source);
        case 'pgsql:text':
            return parsePgText(source);
        case 'pgsql:json':
            return parsePgJson(source);
        case 'sqlite:text':
            return parseSqliteQep(source);
        case 'sqlsrv:xml':
            return parseSqlServerXml(source);
        default:
            return null;
    }
}

export function parsePlan(source: string, dialect: DdlDialect): PlanOutcome {
    const format = detectPlanFormat(source);

    if (format === null || !FORMATS[dialect].includes(format)) {
        return {
            ok: false,
            issue: {
                code: 'unrecognized-plan',
                dialect,
                ...(format === null ? {} : { format }),
            },
        };
    }

    let raw: RawPlanNode[] | null = null;

    try {
        raw = read(source, dialect, format);
    } catch {
        // Um plano truncado nao pode quebrar a tela: e o mesmo erro traduzido.
        raw = null;
    }

    if (raw === null || raw.length === 0) {
        return {
            ok: false,
            issue: { code: 'unrecognized-plan', dialect, format },
        };
    }

    const nodes = numberNodes(raw);

    return {
        ok: true,
        document: {
            dialect,
            format,
            nodes,
            findings: findingsOf(dialect, nodes),
            warnings: collectWarnings(nodes),
        },
    };
}
