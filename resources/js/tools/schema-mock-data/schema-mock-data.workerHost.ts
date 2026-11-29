/**
 * O worker do `schema-mock-data`.
 *
 * Sem `Worker` (SSR, jsdom, CSP) o retorno e `null`, e a tela cai na funcao pura
 * da thread principal: o resultado e o mesmo, e nada quebra.
 */
export function createSchemaMockDataWorker(): Worker | null {
    if (typeof Worker === 'undefined') {
        return null;
    }

    try {
        return new Worker(
            new URL('./schema-mock-data.worker.ts', import.meta.url),
            { type: 'module' },
        );
    } catch {
        return null;
    }
}
