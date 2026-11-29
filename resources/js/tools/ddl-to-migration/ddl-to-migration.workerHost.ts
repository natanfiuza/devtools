/**
 * Onde o worker do `ddl-to-migration` nasce.
 *
 * Fica num modulo separado porque e a unica linha da tool que depende de um
 * recurso de navegador, e a tela pergunta por ela atraves de uma funcao
 * injetavel. A checagem de `Worker` vem antes do `new Worker(new URL(...))`:
 * no SSR e no jsdom nao existe `Worker`, e a expressao nao chega a ser
 * avaliada.
 */
export function createDdlToMigrationWorker(): Worker | null {
    if (typeof Worker === 'undefined') {
        return null;
    }

    try {
        return new Worker(
            new URL('./ddl-to-migration.worker.ts', import.meta.url),
            { type: 'module' },
        );
    } catch {
        // CSP que bloqueia worker, navegador antigo: a tool continua na thread
        // principal, que da o mesmo resultado.
        return null;
    }
}
