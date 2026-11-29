import {
    MSSQL,
    MySQL,
    PostgreSQL,
    SQLite,
    type SQLDialect,
} from '@codemirror/lang-sql';
import type { DdlDialect } from './types';

/**
 * O realce do editor para o DDL, por dialeto.
 *
 * O mapa da SQL Formatter e local daquela tool (nao ha import entre tools);
 * este e o mapa minimo que as duas telas de DDL usam. A linguagem e montada
 * uma vez, na montagem do editor - trocar o `Select` nao reconstroi o realce
 * (preserva cursor e desfazer), mas vale na hora para o parser.
 */
const HIGHLIGHTERS: Record<DdlDialect, SQLDialect> = {
    mysql: MySQL,
    pgsql: PostgreSQL,
    sqlsrv: MSSQL,
    sqlite: SQLite,
};

export function highlighterOf(dialect: DdlDialect): SQLDialect {
    return HIGHLIGHTERS[dialect];
}
