/**
 * O vocabulario do motor de DDL (F3, ADR-182).
 *
 * O motor e o mesmo para as duas tools de schema: ele le `CREATE TABLE`,
 * `CREATE INDEX` e `ALTER TABLE` de um subconjunto documentado de cada dialeto
 * e devolve uma arvore neutra. Quem gera migration, factory, seeder ou dados
 * de exemplo consome essa arvore, e nao o texto do DDL.
 *
 * Os avisos carregam **codigos** e dados crus (tabela, coluna, detalhe): a
 * traducao e da tela, que tem os cinco idiomas.
 */

export const DDL_DIALECTS = ['mysql', 'pgsql', 'sqlsrv', 'sqlite'] as const;

export type DdlDialect = (typeof DDL_DIALECTS)[number];

/** O dialeto de quem abre a tela: e o mais comum, e a tela nao lembra escolha. */
export const DEFAULT_DDL_DIALECT: DdlDialect = 'mysql';

/** O tipo neutro para o qual o tipo cru de cada dialeto e traduzido. */
export type NeutralType =
    | {
          kind: 'integer';
          size: 'tiny' | 'small' | 'medium' | 'int' | 'big';
          unsigned: boolean;
          autoIncrement: boolean;
      }
    | { kind: 'decimal'; precision: number | null; scale: number | null }
    | { kind: 'float' }
    | { kind: 'double' }
    | { kind: 'boolean' }
    | { kind: 'string'; length: number | null }
    | { kind: 'text'; variant: 'tiny' | 'default' | 'medium' | 'long' }
    | { kind: 'date' }
    | { kind: 'time' }
    | { kind: 'datetime'; timezone: boolean }
    | { kind: 'timestamp'; timezone: boolean }
    | { kind: 'enum'; values: string[] }
    | { kind: 'json' }
    | { kind: 'uuid' }
    | { kind: 'binary' }
    | { kind: 'ip' };

/** O valor de `DEFAULT` de uma coluna. */
export type DdlDefault =
    | { kind: 'literal'; value: string | number | boolean | null }
    | { kind: 'expression'; value: string };

/** Acao referencial declarada no FK. */
export type ReferentialAction =
    'cascade' | 'null' | 'restrict' | 'set-default' | 'no-action';

export interface DdlColumn {
    name: string;
    /** O tipo como veio do DDL, ja sem os nomes de constraint. */
    rawType: string;
    nullable: boolean;
    default: DdlDefault | null;
    primary: boolean;
    unique: boolean;
    autoIncrement: boolean;
    /** Coluna gerada (`GENERATED ALWAYS AS ...`): nao tem emissor. */
    generated: boolean;
    /** `ON UPDATE CURRENT_TIMESTAMP` do MySQL. */
    onUpdateTimestamp: boolean;
    comment: string | null;
    line: number;
}

export interface DdlIndex {
    name: string | null;
    kind: 'primary' | 'unique' | 'index';
    columns: string[];
    line: number;
}

export interface DdlForeignKey {
    columns: string[];
    table: string;
    references: string[];
    onDelete: ReferentialAction | null;
    onUpdate: ReferentialAction | null;
    line: number;
}

export interface DdlTable {
    name: string;
    columns: DdlColumn[];
    indexes: DdlIndex[];
    foreignKeys: DdlForeignKey[];
    line: number;
}

export type DdlWarningCode =
    | 'unsupported-statement'
    | 'unsupported-construct'
    | 'schema-prefix-stripped'
    | 'unknown-table'
    | 'duplicate-table'
    | 'fk-missing-table'
    // Avisos dos emissores: o que o DDL trazia e o codigo gerado nao cobre.
    | 'type-unsupported'
    | 'default-expression-skipped'
    | 'fk-external'
    | 'fk-unmapped'
    | 'fk-cycle'
    | 'singular-uncertain';

export interface DdlWarning {
    code: DdlWarningCode;
    table?: string;
    column?: string;
    detail?: string;
}

export type DdlIssueCode =
    | 'empty'
    | 'unterminated-string'
    | 'unterminated-comment'
    | 'unterminated-identifier'
    | 'unreadable-table';

export interface DdlIssue {
    code: DdlIssueCode;
    /** Linha 1-based. */
    line: number;
    /** Coluna 1-based. */
    column?: number;
    table?: string;
    detail?: string;
}

export interface DdlDocument {
    dialect: DdlDialect;
    tables: DdlTable[];
    warnings: DdlWarning[];
}

export type DdlParseResult =
    { ok: true; document: DdlDocument } | { ok: false; issue: DdlIssue };

/** O resultado do parse de DDL: documento ou erro com posicao. */
export type DdlOutcome = DdlParseResult;
