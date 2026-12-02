<?php

namespace App\Support;

use App\Models\ColorPalette;
use App\Models\LayoutSystem;
use App\Support\Cheatsheets\CheatsheetCatalog;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

/**
 * Sitemap do site (docs/SPEC.md secao 7).
 *
 * Lista so o que entra no indice: as paginas publicas de conteudo, nos cinco
 * idiomas, cada uma com as irmas dela (o `hreflang` do sitemap e o mesmo que as
 * paginas declaram) - e a tool so quando ela ja funciona.
 *
 * As telas de acesso ficam de fora por construcao: a lista abaixo e de paginas
 * de conteudo, e o teste confere, uma a uma, que nenhuma delas pede `noindex`.
 */
final class Sitemap
{
    /**
     * Paginas de conteudo, na ordem em que aparecem no arquivo.
     *
     * A rota da tool nao esta aqui: cada ferramenta entra pelo slug, e so
     * quando ja funciona (docs/SPEC.md secao 9).
     *
     * @var list<string>
     */
    private const PAGES = [
        'home',
        'pricing',
        'privacy',
        'terms',
        'donate',
        'contact',
        'api-docs',
        'badgeforge-docs',
    ];

    /**
     * As URLs do sitemap, uma entrada por idioma.
     *
     * @return list<array{loc: string, alternates: array<string, string>, xdefault: string}>
     */
    public static function urls(): array
    {
        $urls = [];

        foreach (self::PAGES as $name) {
            $urls = [...$urls, ...self::entries($name)];
        }

        // Sem a rota da tool nao ha URL para listar: uma tool que nao funciona
        // nao entra no indice de qualquer forma.
        if (! Route::has('tools.show')) {
            return $urls;
        }

        foreach (Tools::available() as $tool) {
            [$name, $params] = Tools::routeFor($tool);

            $urls = [...$urls, ...self::entries($name, $params)];
        }

        return [...$urls, ...self::cheatsheetGroups(), ...self::palettes(), ...self::layoutSystems()];
    }

    /**
     * As paginas de grupo do cheatsheet, em todos os idiomas (F4, ADR-183).
     *
     * Sao paginas de referencia com conteudo proprio (titulo, descricao e os
     * itens no HTML), entao entram no indice como qualquer pagina de conteudo:
     * cinco grupos vezes cinco idiomas, cada uma com as irmas. O hub entra
     * sozinho pelo registro de tools.
     *
     * @return list<array{loc: string, alternates: array<string, string>, xdefault: string}>
     */
    private static function cheatsheetGroups(): array
    {
        if (! Route::has('tools.cheatsheets.group')) {
            return [];
        }

        $urls = [];

        foreach (CheatsheetCatalog::groups() as $group) {
            $urls = [...$urls, ...self::entries('tools.cheatsheets.group', ['group' => $group])];
        }

        return $urls;
    }

    /**
     * Paletas publicas ativas, em todos os idiomas.
     *
     * A mesma URL responde em qualquer locale (o slug e global); cada entrada
     * leva as cinco irmas, como as demais paginas. O limite vem da config para
     * que o sitemap nao cresca sem teto enquanto o acervo for pequeno. A tabela
     * pode ainda nao existir durante o deploy: nesse caso a lista e vazia, e
     * nunca um 500.
     *
     * @return list<array{loc: string, alternates: array<string, string>, xdefault: string}>
     */
    private static function palettes(): array
    {
        if (! Schema::hasTable('color_palettes')) {
            return [];
        }

        $limit = (int) config('colors.palettes.sitemap_limit', 500);

        if ($limit <= 0) {
            return [];
        }

        $urls = [];

        $palettes = ColorPalette::query()
            ->publiclyVisible()
            ->orderByDesc('updated_at')
            ->limit($limit)
            ->get(['slug']);

        foreach ($palettes as $palette) {
            if (! is_string($palette->slug) || $palette->slug === '') {
                continue;
            }

            $urls = [...$urls, ...self::entries('colors.palettes.show', ['slug' => $palette->slug])];
        }

        return $urls;
    }

    /**
     * Sistemas de layout publicos ativos, em todos os idiomas (F4, ADR-174).
     *
     * Mesma regra da pagina publica: publico, ativo e com slug. Arquivado sai
     * do sitemap e a URL antiga responde 404. A tabela pode ainda nao existir
     * durante o deploy: nesse caso a lista e vazia, e nunca um 500.
     *
     * @return list<array{loc: string, alternates: array<string, string>, xdefault: string}>
     */
    private static function layoutSystems(): array
    {
        if (! Schema::hasTable('layout_systems')) {
            return [];
        }

        $limit = (int) config('colors.layout_systems.sitemap_limit', 500);

        if ($limit <= 0) {
            return [];
        }

        $urls = [];

        $systems = LayoutSystem::query()
            ->publiclyVisible()
            ->orderByDesc('updated_at')
            ->limit($limit)
            ->get(['slug']);

        foreach ($systems as $system) {
            if (! is_string($system->slug) || $system->slug === '') {
                continue;
            }

            $urls = [...$urls, ...self::entries('colors.systems.show', ['slug' => $system->slug])];
        }

        return $urls;
    }

    /**
     * As URLs de uma pagina nos cinco idiomas.
     *
     * Cada entrada carrega as irmas, inclusive ela mesma - e o que a
     * especificacao do `xhtml:link` pede - e o `x-default`, que aponta para o
     * idioma de fallback, igual ao hreflang das paginas.
     *
     * @param  array<string, string>  $params  Parametros da rota, alem do idioma.
     * @return list<array{loc: string, alternates: array<string, string>, xdefault: string}>
     */
    private static function entries(string $name, array $params = []): array
    {
        $alternates = [];

        foreach (Locales::all() as $locale) {
            $alternates[$locale['html']] = route($name, ['locale' => $locale['slug'], ...$params]);
        }

        $xdefault = $alternates[Locales::html(Locales::fallback())] ?? '';

        $urls = [];

        foreach ($alternates as $loc) {
            $urls[] = [
                'loc' => $loc,
                'alternates' => $alternates,
                'xdefault' => $xdefault,
            ];
        }

        return $urls;
    }
}
