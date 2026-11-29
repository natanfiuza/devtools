/**
 * O vocabulario do `sql-explain` (F3, ADR-182).
 *
 * Cada banco escreve a saida do EXPLAIN de um jeito: o MySQL em tabela de
 * texto ou JSON, o PostgreSQL em arvore de texto ou JSON, o SQLite em arvore
 * indentada e o SQL Server em XML do ShowPlan. Os leitores traduzem cada um
 * para a mesma arvore, e os achados saem dela - nao do texto de origem.
 *
 * Os achados e os avisos carregam **codigos** e dados crus (no, tabela,
 * indice): a traducao e da tela, que tem os cinco idiomas.
 */

import type { DdlDialect } from '@/lib/ddl/types';

/** Como o plano chegou; o leitor e escolhido pelo dialeto e por este formato. */
export type PlanFormat = 'text' | 'json' | 'xml';

/**
 * Um no do plano.
 *
 * `access` e o tipo de acesso quando o banco o separa da operacao (MySQL JSON:
 * `ref`, `range`; SQLite: `SEARCH`); `possible` e o indice que existia e nao
 * foi usado - e o que transforma "varreu a tabela" em "varreu sem usar o
 * indice que estava la".
 */
export interface PlanNode {
    /** Posicao na leitura, estavel dentro de um documento (1-based). */
    id: number;
    /** A operacao como o banco a descreve (`Seq Scan`, `SCAN`, `Table Scan`). */
    operation: string;
    /** Tabela, alias ou subconsulta alvo. */
    target?: string;
    access?: string;
    index?: string;
    possible?: string;
    rows?: number;
    cost?: number;
    /** Linhas de detalhe (`Filter:`, `Sort Key:`, `Extra`), na ordem do plano. */
    extra: string[];
    /** Avisos que o proprio banco escreveu (`<Warnings>` do ShowPlan). */
    warnings: string[];
    children: PlanNode[];
}

/** O que a leitura estrutural aponta; sem limiar de linhas inventado. */
export type PlanFindingCode =
    'full-scan' | 'sort' | 'temporary' | 'materialization' | 'plan-warning';

export interface PlanFinding {
    code: PlanFindingCode;
    /** O no que gerou o achado. */
    nodeId: number;
    /** A tabela ou subconsulta, quando o no conhece. */
    detail?: string;
    /** O indice que existia e nao foi usado (varredura completa). */
    available?: string;
}

export interface PlanDocument {
    dialect: DdlDialect;
    format: PlanFormat;
    /** Os nos da raiz; cada um com os filhos. */
    nodes: PlanNode[];
    findings: PlanFinding[];
    /** Avisos do proprio plano, ja colados nos nos, repetidos aqui para a tela. */
    warnings: string[];
}

export type PlanIssueCode = 'unrecognized-plan';

export interface PlanIssue {
    code: PlanIssueCode;
    /** O dialeto escolhido: o recado cita o formato que ele esperava. */
    dialect: DdlDialect;
    /** O formato detectado no texto, quando foi possivel detectar. */
    format?: PlanFormat;
}

export type PlanOutcome =
    { ok: true; document: PlanDocument } | { ok: false; issue: PlanIssue };

/** O no achatado para a tela: profundidade e o proprio no. */
export interface FlatPlanNode {
    node: PlanNode;
    depth: number;
}
