import { describe, expect, it } from 'vitest';
import { emitMigration } from '@/lib/ddl/emit/migration';
import { parseDdl } from '@/lib/ddl/parse';
import type { DdlTable } from '@/lib/ddl/types';

/**
 * O emissor de migration: a saida e PHP fixo, entao o teste compara o texto
 * inteiro com `String.raw`. O timestamp e fixo; o emissor nao olha o relogio.
 */

const STAMP = '2026_11_28_120000';

function tableOf(
    source: string,
    name: string,
    dialect: 'mysql' | 'pgsql' = 'mysql',
): DdlTable {
    const result = parseDdl(source, dialect);

    if (!result.ok) {
        throw new Error(`parse falhou: ${result.issue.code}`);
    }

    const table = result.document.tables.find(
        (candidate) => candidate.name === name,
    );

    if (table === undefined) {
        throw new Error(`tabela ${name} nao encontrada`);
    }

    return table;
}

const USERS_DDL = `
CREATE TABLE \`users\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`email\` VARCHAR(255) NOT NULL,
    \`name\` VARCHAR(120) NOT NULL,
    \`created_at\` TIMESTAMP NULL DEFAULT NULL,
    \`updated_at\` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`users_email_unique\` (\`email\`)
);`;

const POSTS_DDL = `
CREATE TABLE \`posts\` (
    \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`title\` VARCHAR(120) NOT NULL,
    \`published\` TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`posts_user_fk\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
);`;

describe('emissor de migration', () => {
    it('gera o PHP do MySQL com id(), timestamps() e unique de tabela', () => {
        const file = emitMigration(tableOf(USERS_DDL, 'users'), {
            dialect: 'mysql',
            timestamp: STAMP,
        });

        expect(file.filename).toBe('2026_11_28_120000_create_users_table.php');
        expect(file.warnings).toEqual([]);
        expect(file.code).toBe(String.raw`<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('email', 255);
            $table->string('name', 120);
            $table->timestamps();
            $table->unique(['email'], 'users_email_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};`);
    });

    it('gera foreignId()->constrained() e o booleano do TINYINT(1)', () => {
        const file = emitMigration(tableOf(POSTS_DDL, 'posts'), {
            dialect: 'mysql',
            timestamp: STAMP,
        });

        expect(file.code).toBe(String.raw`<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 120);
            $table->boolean('published')->default(false);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};`);
    });

    it('usa timestampsTz() e os tipos do pg', () => {
        const file = emitMigration(
            tableOf(
                `CREATE TABLE public.accounts (
                    id serial PRIMARY KEY,
                    code uuid NOT NULL,
                    balance numeric(12,2) NOT NULL DEFAULT 0,
                    meta jsonb,
                    created_at timestamptz NOT NULL,
                    updated_at timestamptz NOT NULL
                );`,
                'accounts',
                'pgsql',
            ),
            { dialect: 'pgsql', timestamp: STAMP },
        );

        expect(file.code).toContain(
            String.raw`            $table->increments('id');
            $table->uuid('code');
            $table->decimal('balance', 12, 2)->default(0);
            $table->json('meta')->nullable();
            $table->timestampsTz();`,
        );
    });

    it('gera PK composta, enum e indice nomeado', () => {
        const file = emitMigration(
            tableOf(
                `CREATE TABLE \`memberships\` (
                    \`user_id\` BIGINT UNSIGNED NOT NULL,
                    \`team_id\` BIGINT UNSIGNED NOT NULL,
                    \`role\` ENUM('owner','member') NOT NULL DEFAULT 'member',
                    PRIMARY KEY (\`user_id\`,\`team_id\`),
                    KEY \`memberships_team_idx\` (\`team_id\`)
                );`,
                'memberships',
            ),
            { dialect: 'mysql', timestamp: STAMP },
        );

        expect(file.code).toContain(
            String.raw`            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('team_id');
            $table->enum('role', ['owner', 'member'])->default('member');
            $table->primary(['user_id', 'team_id']);
            $table->index(['team_id'], 'memberships_team_idx');`,
        );
    });

    it('vira TODO e aviso quando o tipo nao tem idioma', () => {
        const file = emitMigration(
            tableOf(
                'CREATE TABLE places (id INT PRIMARY KEY, shape GEOMETRY);',
                'places',
            ),
            { dialect: 'mysql', timestamp: STAMP },
        );

        expect(file.code).toContain(
            String.raw`            $table->integer('id')->primary();
            // TODO: tipo "GEOMETRY" nao suportado`,
        );
        expect(file.warnings).toEqual([
            {
                code: 'type-unsupported',
                table: 'places',
                column: 'shape',
                detail: 'GEOMETRY',
            },
        ]);
    });

    it('avisa e omite o DEFAULT que nao tem idioma', () => {
        const file = emitMigration(
            tableOf(
                'CREATE TABLE metrics (id INT PRIMARY KEY, score INT NOT NULL DEFAULT RAND());',
                'metrics',
            ),
            { dialect: 'mysql', timestamp: STAMP },
        );

        expect(file.code).toContain(`            $table->integer('score');`);
        expect(file.code).not.toContain('RAND');
        expect(file.warnings).toEqual([
            {
                code: 'default-expression-skipped',
                table: 'metrics',
                column: 'score',
                detail: 'RAND()',
            },
        ]);
    });
});
