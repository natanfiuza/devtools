import type { DdlDialect, DdlIssue, DdlWarning } from '@/lib/ddl/types';

/**
 * O contrato do `ddl-to-migration`.
 *
 * O pedido leva o DDL inteiro e o relogio do navegador, e nao deixa o worker
 * olhar a hora: o lote fixa a data das migrations a partir do `nowMs` que veio,
 * e o mesmo pedido da sempre o mesmo resultado.
 */

export interface DdlToMigrationRequest {
    source: string;
    dialect: DdlDialect;
    /** O relogio do navegador em milissegundos, no momento do pedido. */
    nowMs: number;
}

/** Uma migration pronta: a tabela que a originou, o nome do arquivo e o PHP. */
export interface GeneratedMigration {
    table: string;
    filename: string;
    code: string;
}

export interface DdlToMigrationSuccess {
    ok: true;
    dialect: DdlDialect;
    /** Na ordem do DDL: e a ordem das abas. */
    files: GeneratedMigration[];
    warnings: DdlWarning[];
    tables: number;
    columns: number;
}

export interface DdlToMigrationFailure {
    ok: false;
    issue: DdlIssue;
}

export type DdlToMigrationResult =
    DdlToMigrationSuccess | DdlToMigrationFailure;
