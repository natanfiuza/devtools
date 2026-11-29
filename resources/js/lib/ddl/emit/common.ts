import type { DdlWarning, ReferentialAction } from '../types';

/** Um arquivo gerado: nome sugerido, texto e os avisos do emissor. */
export interface EmittedFile {
    filename: string;
    code: string;
    warnings: DdlWarning[];
}

/**
 * A acao referencial no idioma do Blueprint.
 *
 * `set default`, que o Laravel nao tem como atalho, sai com o texto SQL da
 * propriacao; e a unica acao sem metodo proprio.
 */
export function deleteChain(action: ReferentialAction | null): string {
    switch (action) {
        case 'cascade':
            return '->cascadeOnDelete()';
        case 'null':
            return '->nullOnDelete()';
        case 'restrict':
            return '->restrictOnDelete()';
        case 'no-action':
            return '->noActionOnDelete()';
        case 'set-default':
            return "->onDelete('set default')";
        default:
            return '';
    }
}

export function updateChain(action: ReferentialAction | null): string {
    switch (action) {
        case 'cascade':
            return '->cascadeOnUpdate()';
        case 'null':
            return '->nullOnUpdate()';
        case 'restrict':
            return '->restrictOnUpdate()';
        case 'no-action':
            return '->noActionOnUpdate()';
        case 'set-default':
            return "->onUpdate('set default')";
        default:
            return '';
    }
}

/** O cabecalho de todo arquivo gerado. */
export const PHP_OPEN = '<?php\n';
