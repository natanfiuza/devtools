/**
 * Nomes de tabela para nome de modelo.
 *
 * O DDL traz tabelas no plural (`users`, `categories`) e o Laravel espera um
 * modelo no singular (`User`, `Category`). A regra nao e um infletor de
 * ingles: e um punhado de regras, e quando nenhuma se aplica com confianca o
 * nome e mantido **com aviso**. Melhor um nome revisavel do que um nome
 * silenciosamente errado.
 */

const IRREGULAR: Record<string, string> = {
    people: 'person',
    children: 'child',
    men: 'man',
    women: 'woman',
    mice: 'mouse',
    teeth: 'tooth',
    feet: 'foot',
    geese: 'goose',
};

const UNCOUNTABLE = new Set([
    'status',
    'series',
    'species',
    'news',
    'equipment',
    'information',
    'sheep',
    'fish',
    'deer',
    'media',
    'data',
]);

export interface SingularResult {
    name: string;
    /** A regra nao se aplicou com confianca; a tela avisa. */
    uncertain: boolean;
}

export function singularWord(word: string): SingularResult {
    const lower = word.toLowerCase();

    const irregular = IRREGULAR[lower];

    if (irregular !== undefined) {
        return { name: irregular, uncertain: true };
    }

    if (UNCOUNTABLE.has(lower)) {
        return { name: lower, uncertain: true };
    }

    if (lower.length > 3 && lower.endsWith('ies')) {
        return { name: `${lower.slice(0, -3)}y`, uncertain: false };
    }

    if (/(ses|xes|zes|ches|shes)$/.test(lower)) {
        return { name: lower.slice(0, -2), uncertain: false };
    }

    if (lower.endsWith('s') && !/(ss|us|is)$/.test(lower)) {
        return { name: lower.slice(0, -1), uncertain: false };
    }

    return { name: lower, uncertain: true };
}

/** `user_profiles` → `UserProfiles` (so troca o separador; o singular vem antes). */
export function studly(word: string): string {
    return word
        .split(/[^A-Za-z0-9]+/)
        .filter((part) => part !== '')
        .map(
            (part) =>
                part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
        )
        .join('');
}

export interface ModelName {
    name: string;
    uncertain: boolean;
}

/** `user_profiles` → `UserProfile`. */
export function modelName(table: string): ModelName {
    const singular = singularWord(table);

    return {
        name: studly(singular.name),
        uncertain: singular.uncertain,
    };
}

/** O plural que o Laravel usa para derivar a tabela de um `foreignId`. */
export function pluralWord(word: string): string {
    const lower = word.toLowerCase();

    const irregular = Object.entries(IRREGULAR).find(
        ([, singular]) => singular === lower,
    );

    if (irregular !== undefined) {
        return irregular[0];
    }

    if (UNCOUNTABLE.has(lower)) {
        return lower;
    }

    if (/[^aeiou]y$/.test(lower)) {
        return `${lower.slice(0, -1)}ies`;
    }

    if (/(s|x|z|ch|sh)$/.test(lower)) {
        return `${lower}es`;
    }

    return `${lower}s`;
}

/**
 * A tabela que o `->constrained()` do Laravel deriva de `<prefixo>_id`; `null`
 * quando a coluna nao segue a convencao.
 */
export function tableForColumn(column: string): string | null {
    if (!column.endsWith('_id') || column.length <= 3) {
        return null;
    }

    return pluralWord(column.slice(0, -3));
}
