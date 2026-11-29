import { describe, expect, it } from 'vitest';
import { emitFactory } from '@/lib/ddl/emit/factory';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlDocument, DdlTable } from '@/lib/ddl/types';

/**
 * O emissor de factory: `id` automatico omitido, FK do DDL vira
 * `Pai::factory()`, FK de fora vira `1` com aviso e o tipo sem idioma vira
 * TODO. O texto e comparado inteiro.
 */

function documentOf(
    source: string,
    dialect: 'mysql' | 'pgsql' = 'mysql',
): DdlDocument {
    const result = parseDdl(source, dialect);

    if (!result.ok) {
        throw new Error(`parse falhou: ${result.issue.code}`);
    }

    return result.document;
}

function tableOf(document: DdlDocument, name: string): DdlTable {
    const table = document.tables.find((candidate) => candidate.name === name);

    if (table === undefined) {
        throw new Error(`tabela ${name} nao encontrada`);
    }

    return table;
}

const SOURCE = `
CREATE TABLE \`users\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`email\` VARCHAR(255) NOT NULL UNIQUE,
    \`name\` VARCHAR(120) NOT NULL,
    \`created_at\` TIMESTAMP NULL DEFAULT NULL,
    \`updated_at\` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (\`id\`)
);
CREATE TABLE \`posts\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`title\` VARCHAR(120) NOT NULL,
    \`body\` TEXT NULL,
    \`published_at\` TIMESTAMP NULL DEFAULT NULL,
    \`tenant_id\` INT NOT NULL,
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`posts_user_fk\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`),
    CONSTRAINT \`posts_tenant_fk\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`tenants\` (\`id\`)
);`;

describe('emissor de factory', () => {
    it('gera a factory com unique, nome e datas', () => {
        const document = documentOf(SOURCE);
        const file = emitFactory(tableOf(document, 'users'), { document });

        expect(file.filename).toBe('UserFactory.php');
        expect(file.code).toBe(String.raw`<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected $model = User::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'email' => fake()->unique()->safeEmail(),
            'name' => fake()->name(),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}`);
    });

    it('usa Pai::factory() e avisa sobre a FK para fora do DDL', () => {
        const document = documentOf(SOURCE);
        const file = emitFactory(tableOf(document, 'posts'), { document });

        expect(file.code).toBe(String.raw`<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    protected $model = Post::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(4),
            'body' => fake()->paragraph(),
            'published_at' => null,
            'tenant_id' => 1,
        ];
    }
}`);

        expect(file.warnings).toEqual([
            {
                code: 'fk-unmapped',
                table: 'posts',
                column: 'tenant_id',
                detail: 'tenants',
            },
        ]);
    });

    it('marca o singular incerto do nome do modelo', () => {
        const document = documentOf(
            'CREATE TABLE people (id INT PRIMARY KEY, name VARCHAR(80) NOT NULL);',
        );
        const file = emitFactory(tableOf(document, 'people'), { document });

        expect(file.filename).toBe('PersonFactory.php');
        expect(file.code).toContain('class PersonFactory extends Factory');
        expect(file.warnings).toEqual([
            {
                code: 'singular-uncertain',
                table: 'people',
                detail: 'people',
            },
        ]);
    });
});
