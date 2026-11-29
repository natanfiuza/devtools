import { serve } from '@/lib/worker/serve';
import { generateMigrations } from './lib/generate';
import type { DdlToMigrationRequest, DdlToMigrationResult } from './types';

/**
 * O worker do lote de migrations.
 *
 * Existe pelo tamanho: um dump de DDL acima de 128 KiB passa por aqui para a
 * digitacao nao esperar o parse. O erro de DDL e **resultado**, e nao excecao:
 * quem digita errado precisa ver a linha do erro, e nao derrubar o worker.
 */
serve<DdlToMigrationRequest, DdlToMigrationResult>((payload) =>
    generateMigrations(payload),
);
