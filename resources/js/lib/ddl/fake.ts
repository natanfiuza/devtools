import type { DdlColumn, NeutralType } from './types';

/**
 * A pista do nome da coluna para o dado falso.
 *
 * O tipo neutro diz a forma (`string`, `date`); o nome diz o *papel*
 * (`email`, `city`, `slug`). A factory usa o papel para escolher o metodo do
 * Faker e o gerador de dados de exemplo usa o mesmo papel para escolher o
 * pool - por isso a heuristica e uma so.
 */

export type ColumnCategory =
    | 'email'
    | 'name'
    | 'first_name'
    | 'last_name'
    | 'username'
    | 'password'
    | 'city'
    | 'country'
    | 'address'
    | 'phone'
    | 'url'
    | 'slug'
    | 'title'
    | 'status'
    | 'token';

export function categoryOf(
    column: Pick<DdlColumn, 'name'>,
): ColumnCategory | null {
    const name = column.name.toLowerCase();

    if (name === 'email' || name.endsWith('_email')) {
        return 'email';
    }

    if (name === 'name') {
        return 'name';
    }

    if (name.endsWith('_name')) {
        const first = name.split('_')[0];

        if (first === 'first') {
            return 'first_name';
        }

        if (first === 'last') {
            return 'last_name';
        }

        if (first === 'user') {
            return 'username';
        }

        return 'name';
    }

    if (name === 'username' || name === 'login') {
        return 'username';
    }

    if (name === 'password' || name === 'passwd') {
        return 'password';
    }

    if (name === 'city' || name === 'town') {
        return 'city';
    }

    if (name === 'country') {
        return 'country';
    }

    if (name === 'address' || name.endsWith('_address') || name === 'street') {
        return 'address';
    }

    if (name === 'phone' || name.endsWith('_phone') || name === 'mobile') {
        return 'phone';
    }

    if (name === 'url' || name === 'website' || name.endsWith('_url')) {
        return 'url';
    }

    if (name === 'slug') {
        return 'slug';
    }

    if (name === 'title' || name === 'subject' || name === 'headline') {
        return 'title';
    }

    if (
        name === 'status' ||
        name === 'role' ||
        name === 'type' ||
        name === 'kind'
    ) {
        return 'status';
    }

    if (name === 'token' || name.endsWith('_token')) {
        return 'token';
    }

    return null;
}

/** O valor do Faker para a coluna, ou `null` quando o tipo nao tem idioma. */
export function fakerExpression(
    column: DdlColumn,
    type: NeutralType | null,
    unique: boolean,
): string | null {
    if (type === null) {
        return null;
    }

    if (type.kind === 'enum') {
        const values = type.values.map((value) => {
            return `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
        });

        return `fake()->randomElement([${values.join(', ')}])`;
    }

    if (type.kind === 'boolean') {
        return 'fake()->boolean()';
    }

    if (type.kind === 'uuid') {
        return '(string) Str::uuid()';
    }

    const faker = unique ? 'fake()->unique()' : 'fake()';
    const category = categoryOf(column);

    switch (category) {
        case 'email':
            return `${faker}->safeEmail()`;
        case 'name':
            return `${faker}->name()`;
        case 'first_name':
            return `${faker}->firstName()`;
        case 'last_name':
            return `${faker}->lastName()`;
        case 'username':
            return `${faker}->userName()`;
        case 'password':
            return `bcrypt('password')`;
        case 'city':
            return `${faker}->city()`;
        case 'country':
            return `${faker}->country()`;
        case 'address':
            return `${faker}->streetAddress()`;
        case 'phone':
            return `${faker}->phoneNumber()`;
        case 'url':
            return `${faker}->url()`;
        case 'slug':
            return `${faker}->slug(3)`;
        case 'title':
            return `${faker}->sentence(4)`;
        case 'status':
            return `${faker}->word()`;
        case 'token':
            return `Str::random(10)`;
        default:
            break;
    }

    switch (type.kind) {
        case 'integer':
            return `${faker}->numberBetween(1, 1000)`;
        case 'decimal':
            return `fake()->randomFloat(${type.scale ?? 2}, 0, 1000)`;
        case 'float':
        case 'double':
            return `fake()->randomFloat(4, 0, 1000)`;
        case 'string':
            return type.length !== null && type.length <= 16
                ? `${faker}->word()`
                : `${faker}->words(3, true)`;
        case 'text':
            return `${faker}->paragraph()`;
        case 'date':
            return `${faker}->date()`;
        case 'time':
            return `${faker}->time()`;
        case 'datetime':
        case 'timestamp':
            return `${faker}->dateTime()`;
        case 'json':
            return '[]';
        case 'binary':
            return `${faker}->sha256()`;
        case 'ip':
            return `${faker}->ipv4()`;
        default:
            return null;
    }
}
