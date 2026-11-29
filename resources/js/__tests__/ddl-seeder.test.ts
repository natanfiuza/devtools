import { describe, expect, it } from 'vitest';
import { emitSeeder } from '@/lib/ddl/emit/seeder';

/**
 * O emissor do seeder: os dados chegam prontos, com ids explicitos; o que ele
 * garante e o formato do PHP (escaping, booleanos, nulos) e o aviso do ciclo.
 */

describe('emissor de seeder', () => {
    it('escreve as linhas na ordem dada com os valores escapados', () => {
        const file = emitSeeder([
            {
                table: 'users',
                rows: [{ id: 1, email: 'ana@example.com', name: "Ana 'A'" }],
            },
            {
                table: 'posts',
                rows: [
                    {
                        id: 1,
                        user_id: 1,
                        title: 'Ola',
                        published: false,
                        deleted_at: null,
                    },
                ],
            },
        ]);

        expect(file.filename).toBe('DemoSeeder.php');
        expect(file.code).toBe(String.raw`<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('users')->insert([
            ['id' => 1, 'email' => 'ana@example.com', 'name' => 'Ana \'A\''],
        ]);
        DB::table('posts')->insert([
            ['id' => 1, 'user_id' => 1, 'title' => 'Ola', 'published' => false, 'deleted_at' => null],
        ]);
    }
}`);
        expect(file.warnings).toEqual([]);
    });

    it('comenta o ciclo no cabecalho e devolve o aviso', () => {
        const file = emitSeeder(
            [
                { table: 'a', rows: [{ id: 1 }] },
                { table: 'b', rows: [{ id: 1 }] },
            ],
            { cycles: [['a', 'b']] },
        );

        expect(file.code).toContain(
            String.raw`/**
 * Dados de demonstracao gerados pelo schema-mock-data.
 *
 * Ciclo de FK: a, b.
 * A ordem de insercao dessas tabelas segue o DDL e pode
 * precisar da checagem de FK desligada.
 */`,
        );
        expect(file.warnings).toEqual([{ code: 'fk-cycle', detail: 'a, b' }]);
    });
});
