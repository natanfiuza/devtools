import { describe, expect, it } from 'vitest';
import { sortByForeignKeys } from '@/lib/ddl/order';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlDocument } from '@/lib/ddl/types';
import { generateMockData } from '@/tools/schema-mock-data/lib/generate';
import { mockRows } from '@/tools/schema-mock-data/lib/mock';
import { MOCK_SAMPLES } from '@/tools/schema-mock-data/lib/samples';
import type { SchemaMockDataRequest } from '@/tools/schema-mock-data/types';

/**
 * O motor do dado de demonstracao.
 *
 * O que importa aqui: a mesma entrada da a mesma saida, a FK aponta para um id
 * que existe, o UNIQUE nao repete e o que o tipo nao sabe fica de fora com
 * aviso - em vez de um valor inventado que o banco recusaria.
 */

const SHOP = `
CREATE TABLE customers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY customers_email_unique (email)
);

CREATE TABLE orders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_id BIGINT UNSIGNED NOT NULL,
    status ENUM('pending','paid') NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT orders_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id)
);
`;

function documentOf(source: string): DdlDocument {
    const parsed = parseDdl(source, 'mysql');

    if (!parsed.ok) {
        throw new Error('fixture invalida');
    }

    return parsed.document;
}

function rowsOf(source: string, seed = 42, rows = 10) {
    const document = documentOf(source);
    const order = sortByForeignKeys(document.tables);

    return mockRows(document, order.tables, { seed, rows });
}

function request(source: string): SchemaMockDataRequest {
    return { source, dialect: 'mysql', seed: 42, rows: 10 };
}

describe('generateMockData', () => {
    it('e deterministico: a mesma fonte, semente e linhas dao a mesma saida', () => {
        const first = generateMockData(request(SHOP));
        const second = generateMockData(request(SHOP));

        expect(second).toEqual(first);
    });

    it('muda os valores quando a semente muda', () => {
        const first = generateMockData(request(SHOP));
        const other = generateMockData({ ...request(SHOP), seed: 7 });

        expect(first.ok && other.ok).toBe(true);

        if (!first.ok || !other.ok) {
            return;
        }

        const seeder = (files: typeof first.files): string =>
            files.at(-1)?.code ?? '';

        expect(seeder(other.files)).not.toBe(seeder(first.files));
    });

    it('entrega uma factory por tabela e o seeder no fim', () => {
        const result = generateMockData(request(SHOP));

        expect(result.ok).toBe(true);

        if (!result.ok) {
            return;
        }

        expect(result.files).toHaveLength(3);
        expect(result.files[0]?.filename).toMatch(/Factory\.php$/);
        expect(result.files[1]?.filename).toMatch(/Factory\.php$/);
        expect(result.files[2]?.filename).toBe('DemoSeeder.php');
        expect(result.files[2]?.code).toContain(
            "DB::table('customers')->insert([",
        );
        expect(result.tables).toBe(2);
        expect(result.columns).toBe(6);
        expect(result.rows).toBe(20);
    });

    it('avisa o tipo sem emissor uma vez so, mesmo com factory e mock', () => {
        const result = generateMockData(
            request(`
CREATE TABLE places (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    shape GEOMETRY NOT NULL,
    PRIMARY KEY (id)
);
`),
        );

        expect(result.ok).toBe(true);

        if (!result.ok) {
            return;
        }

        const unsupported = result.warnings.filter(
            (warning) => warning.code === 'type-unsupported',
        );

        expect(unsupported).toEqual([
            {
                code: 'type-unsupported',
                table: 'places',
                column: 'shape',
                detail: 'GEOMETRY',
            },
        ]);
    });

    it('gera o exemplo de cada dialeto sem aviso', () => {
        for (const dialect of ['mysql', 'pgsql', 'sqlsrv', 'sqlite'] as const) {
            const result = generateMockData({
                source: MOCK_SAMPLES[dialect],
                dialect,
                seed: 42,
                rows: 3,
            });

            expect(result.ok).toBe(true);

            if (!result.ok) {
                continue;
            }

            expect(result.warnings).toEqual([]);
            expect(result.files.at(-1)?.filename).toBe('DemoSeeder.php');
        }
    });
});

describe('mockRows', () => {
    it('gera o numero de linhas pedido e ids explicitos em sequencia', () => {
        const data = rowsOf(SHOP, 42, 5);
        const customers = data.tables.find(
            (table) => table.table === 'customers',
        );

        expect(data.rows).toBe(10);
        expect(customers?.rows.map((row) => row.id)).toEqual([1, 2, 3, 4, 5]);
    });

    it('preenche a coluna unica sem repetir', () => {
        const data = rowsOf(SHOP, 42, 30);
        const customers = data.tables.find(
            (table) => table.table === 'customers',
        );
        const emails = customers?.rows.map((row) => String(row.email)) ?? [];

        expect(new Set(emails).size).toBe(30);
        expect(emails.every((email) => email.endsWith('@example.com'))).toBe(
            true,
        );
    });

    it('usa o enum do DDL e o pool do nome da coluna', () => {
        const data = rowsOf(SHOP);
        const customers = data.tables.find(
            (table) => table.table === 'customers',
        );
        const orders = data.tables.find((table) => table.table === 'orders');

        expect(
            customers?.rows.every(
                (row) => typeof row.name === 'string' && row.name.includes(' '),
            ),
        ).toBe(true);
        expect(
            orders?.rows.every(
                (row) => row.status === 'pending' || row.status === 'paid',
            ),
        ).toBe(true);
    });

    it('aponta a FK para um id de pai que existe', () => {
        const data = rowsOf(SHOP, 42, 10);
        const orders = data.tables.find((table) => table.table === 'orders');

        expect(
            orders?.rows.every((row) => {
                const value = Number(row.customer_id);

                return Number.isInteger(value) && value >= 1 && value <= 10;
            }),
        ).toBe(true);
    });

    it('faz o auto-relacionamento apontar para tras, e a primeira para si', () => {
        const data = rowsOf(`
CREATE TABLE categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    parent_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(120) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT categories_parent_fk FOREIGN KEY (parent_id) REFERENCES categories (id)
);
`);
        const rows = data.tables[0]?.rows ?? [];

        expect(rows[0]?.parent_id).toBe(1);
        expect(rows[1]?.parent_id).toBe(1);
        expect(rows[2]?.parent_id).toBe(2);
    });

    it('deixa nulo o auto-relacionamento opcional da primeira linha', () => {
        const data = rowsOf(`
CREATE TABLE categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    parent_id BIGINT UNSIGNED NULL,
    title VARCHAR(120) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT categories_parent_fk FOREIGN KEY (parent_id) REFERENCES categories (id)
);
`);
        const rows = data.tables[0]?.rows ?? [];

        expect(rows[0]?.parent_id).toBeNull();
        expect(rows[1]?.parent_id).toBe(1);
    });

    it('aponta FK de tabela de fora para nulo/1 conforme o nulo da coluna', () => {
        const data = rowsOf(`
CREATE TABLE notes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id BIGINT UNSIGNED NULL,
    team_id BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT notes_owner_fk FOREIGN KEY (owner_id) REFERENCES accounts (id),
    CONSTRAINT notes_team_fk FOREIGN KEY (team_id) REFERENCES teams (id)
);
`);
        const rows = data.tables[0]?.rows ?? [];

        expect(rows.every((row) => row.owner_id === null)).toBe(true);
        expect(rows.every((row) => row.team_id === 1)).toBe(true);
    });

    it('deixa a coluna de tipo desconhecido fora e avisa', () => {
        const data = rowsOf(`
CREATE TABLE places (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    shape GEOMETRY NOT NULL,
    PRIMARY KEY (id)
);
`);
        const rows = data.tables[0]?.rows ?? [];

        expect(rows.every((row) => !('shape' in row))).toBe(true);
        expect(data.warnings).toEqual([
            {
                code: 'type-unsupported',
                table: 'places',
                column: 'shape',
                detail: 'GEOMETRY',
            },
        ]);
    });
});
