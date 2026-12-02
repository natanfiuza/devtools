<?php

use App\Support\Cheatsheets\CheatsheetCatalog;
use App\Support\Locales;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/*
| Paginas do cheatsheet (F4, ADR-183).
|
| O hub e uma tool normal na rota plana e recebe os grupos por ToolProps; cada
| grupo tem pagina propria, renderizada no servidor, em
| `/{locale}/tools/cheatsheets/{grupo}`. Esta e uma excecao registrada a URL
| plana de tool - por isso o teste tambem cobra que a rota de grupo vence a
| rota agrupada de tools e que as tools agrupadas existentes continuam intactas.
*/

it('entrega o hub com os cinco grupos nos cinco idiomas', function () {
    foreach (Locales::all() as $locale) {
        $this->get('/'.$locale['slug'].'/tools/cheatsheets')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tools/Show')
                ->where('slug', 'cheatsheets')
                ->where('seo.noindex', false)
                // A busca global do hub roda sobre os itens, entao eles vem
                // completos por ToolProps (ADR-043).
                ->has('toolProps.groups', 5)
                ->where('toolProps.groups.0.id', 'git')
                ->where('toolProps.groups.4.id', 'docker')
                ->has('toolProps.groups.0.items', CheatsheetCatalog::count('git'))
                ->has('toolProps.groups.4.items', CheatsheetCatalog::count('docker'))
            );
    }
});

it('entrega a pagina de cada grupo com os itens nos cinco idiomas', function () {
    foreach (Locales::all() as $locale) {
        foreach (CheatsheetCatalog::groups() as $group) {
            $this->get('/'.$locale['slug'].'/tools/cheatsheets/'.$group)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('tools/cheatsheets/Group')
                    ->where('seo.noindex', false)
                    ->where('group.id', $group)
                    ->has('group.items', CheatsheetCatalog::count($group))
                    // A navegacao entre grupos acompanha a pagina.
                    ->has('groups', 5)
                    ->where('groups.0.id', 'git')
                    ->where('groups.0.count', CheatsheetCatalog::count('git'))
                );
        }
    }
});

it('leva a nota so nos itens que tem aviso', function () {
    $this->get('/pt-br/tools/cheatsheets/git')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            // `git reset --hard` e destrutivo e tem nota; `git status` nao.
            ->where('group.items.19.id', 'git-reset-hard')
            ->has('group.items.19.note')
            ->where('group.items.2.id', 'git-status')
            ->missing('group.items.2.note')
        );
});

it('da 404 para grupo desconhecido, sem 500', function () {
    $this->get('/pt-br/tools/cheatsheets/nao-existe')->assertNotFound();
    $this->get('/en/tools/cheatsheets/abc')->assertNotFound();
});

it('resolve a rota de grupo antes da rota agrupada de tools', function () {
    // `tools/{group}/{slug}` casaria a mesma URL. O nome de rota e a prova de
    // qual delas respondeu; a tool agrupada existente continua funcionando.
    expect(route('tools.cheatsheets.group', ['locale' => 'pt-br', 'group' => 'git']))
        ->toBe(url('/pt-br/tools/cheatsheets/git'));

    $this->get('/pt-br/tools/colors/html-color-picker')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('tools/Show')->where('slug', 'html-color-picker'));
});
