/**
 * Os poucos idiomas de PHP que os emissores compartilham.
 *
 * Todo valor literal que sai daqui e escrito com aspas simples: e o estilo do
 * repositorio, e aspas duplas fariam o PHP interpolar `$` de um comentario ou
 * de um valor.
 */

/** `it's` → `'it\'s'`, sem tocar no resto. */
export function phpString(value: string): string {
    return `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
}

export type PhpScalar = string | number | boolean | null;

/** Um literal PHP para o valor. */
export function phpValue(value: PhpScalar): string {
    if (value === null) {
        return 'null';
    }

    if (typeof value === 'boolean') {
        return value ? 'true' : 'false';
    }

    if (typeof value === 'number') {
        return String(value);
    }

    return phpString(value);
}

/** Indenta cada linha nao vazia com 4 espacos por nivel. */
export function indent(text: string, level = 1): string {
    const prefix = '    '.repeat(level);

    return text
        .split('\n')
        .map((line) => (line === '' ? line : prefix + line))
        .join('\n');
}

/** Junta linhas descartando as vazias do fim. */
export function codeLines(lines: Array<string | null>): string {
    return lines.filter((line): line is string => line !== null).join('\n');
}
