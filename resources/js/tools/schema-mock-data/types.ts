import type { DdlDialect, DdlIssue, DdlWarning } from '@/lib/ddl/types';

/**
 * O pedido da tela para o motor (ou do motor na thread principal).
 *
 * So dado plano: a fonte, a leitura e os dois numeros escolhidos. O
 * `nowMs` nao entra aqui porque o mock nao usa o relogio - a mesma entrada da
 * sempre a mesma saida, e e isso que a semente promete.
 */

export interface SchemaMockDataRequest {
    source: string;
    dialect: DdlDialect;
    seed: number;
    rows: number;
}

export interface GeneratedMockFile {
    /** O nome do arquivo gerado - tambem o rotulo da aba. */
    filename: string;
    code: string;
}

export interface SchemaMockDataSuccess {
    ok: true;
    dialect: DdlDialect;
    files: GeneratedMockFile[];
    warnings: DdlWarning[];
    tables: number;
    columns: number;
    rows: number;
}

export interface SchemaMockDataFailure {
    ok: false;
    issue: DdlIssue;
}

export type SchemaMockDataResult =
    SchemaMockDataSuccess | SchemaMockDataFailure;
