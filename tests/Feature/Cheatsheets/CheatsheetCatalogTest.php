<?php

use App\Support\Cheatsheets\CheatsheetCatalog;
use App\Support\Locales;
use Illuminate\Support\Facades\Lang;

/*
| O catalogo das cheatsheets (F4, ADR-183).
|
| O catalogo e a fonte unica dos ids e dos trechos; `lang/<locale>/cheatsheets.php`
| guarda tudo o que muda com o idioma. Este teste guarda o contrato entre os
| dois: nenhum item sem traducao, nenhuma chave orfa, ids unicos e estaveis,
| trechos escritos uma vez so e o namespace fora do payload global.
*/

it('declara os cinco grupos na ordem de exibicao', function () {
    expect(CheatsheetCatalog::groups())->toBe(['git', 'sql', 'http', 'shell', 'docker']);
});

it('tem pelo menos 20 itens por grupo e mais de 100 no total', function () {
    foreach (CheatsheetCatalog::groups() as $group) {
        expect(CheatsheetCatalog::count($group))->toBeGreaterThanOrEqual(20);
    }

    expect(CheatsheetCatalog::total())->toBeGreaterThanOrEqual(100);
});

it('usa ids unicos, em kebab-case e com prefixo do grupo', function () {
    $ids = [];

    foreach (CheatsheetCatalog::all() as $group => $items) {
        foreach (array_keys($items) as $id) {
            expect($id)->toMatch('/^[a-z0-9]+(-[a-z0-9]+)*$/');
            expect($id)->toStartWith($group.'-');
            expect(in_array($id, $ids, true))->toBeFalse("Id repetido: {$id}");

            $ids[] = $id;
        }
    }

    expect($ids)->toHaveCount(CheatsheetCatalog::total());
});

it('mantem trechos nao vazios e sem espaco sobrando no fim da linha', function () {
    foreach (CheatsheetCatalog::all() as $group => $items) {
        foreach ($items as $id => $snippet) {
            expect(trim($snippet))->not->toBe('', "Trecho vazio em {$group}/{$id}");

            foreach (explode("\n", $snippet) as $line) {
                expect($line)->toBe(rtrim($line), "Espaco sobrando no fim da linha em {$group}/{$id}");
            }
        }
    }
});

it('traduz titulo, descricao e palavras-chave de todo item nos 5 idiomas', function () {
    foreach (Locales::codes() as $code) {
        foreach (CheatsheetCatalog::all() as $group => $items) {
            $groupKey = "cheatsheets.groups.{$group}";

            foreach (['title', 'description', 'meta.title', 'meta.description'] as $field) {
                expect(Lang::hasForLocale("{$groupKey}.{$field}", $code))
                    ->toBeTrue("Falta {$groupKey}.{$field} em {$code}");
            }

            foreach (array_keys($items) as $id) {
                foreach (['title', 'description', 'keywords'] as $field) {
                    $key = "{$groupKey}.items.{$id}.{$field}";

                    expect(Lang::hasForLocale($key, $code))
                        ->toBeTrue("Falta {$key} em {$code}");
                }
            }
        }
    }
});

it('nao deixa chave de item orfa nem grupo traduzido fora do catalogo', function () {
    foreach (Locales::codes() as $code) {
        /** @var array<string, mixed> $content */
        $content = require lang_path($code.'/cheatsheets.php');

        /** @var array<string, array<string, mixed>> $groups */
        $groups = $content['groups'];

        expect(array_keys($groups))->toBe(CheatsheetCatalog::groups(), "Grupos fora da ordem em {$code}");

        foreach ($groups as $group => $payload) {
            /** @var array<string, mixed> $items */
            $items = $payload['items'];

            expect(array_keys($items))->toBe(
                array_keys(CheatsheetCatalog::all()[$group]),
                "Itens orfaos ou faltando em {$code}/{$group}",
            );
        }
    }
});

it('mantem o namespace cheatsheets fora do payload global', function () {
    // O conteudo sai so nas paginas da tool (ToolProps/controller). Na lista de
    // namespaces ele iria em toda pagina Inertia do site (ADR-043).
    expect(config('locales.namespaces'))->not->toContain('cheatsheets');
});
