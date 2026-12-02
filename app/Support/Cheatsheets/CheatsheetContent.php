<?php

namespace App\Support\Cheatsheets;

use Illuminate\Support\Facades\Lang;

/**
 * O payload traduzido das paginas de cheatsheet (F4, ADR-183).
 *
 * Junta o catalogo (ids e trechos) com `lang/<locale>/cheatsheets.php`
 * (titulos, descricoes, palavras-chave e notas). O servico nao enxerga a URL:
 * quem decide o grupo valido e o controller, antes de chamar `group()`.
 *
 * O conteudo sai como prop so nestas paginas; ele nao esta em
 * `config('locales.namespaces')`, entao nao infla o payload de toda pagina
 * Inertia (ADR-043).
 */
final class CheatsheetContent
{
    /**
     * O hub: todos os grupos com os itens, para a busca global.
     *
     * @return array{groups: list<array{id: string, title: string, description: string, items: list<array{id: string, title: string, description: string, keywords: string, snippet: string, note?: string}>}>}
     */
    public static function hub(): array
    {
        $groups = [];

        foreach (CheatsheetCatalog::groups() as $group) {
            $groups[] = self::groupPayload($group);
        }

        return ['groups' => $groups];
    }

    /**
     * Uma pagina de grupo: o grupo completo e a navegacao entre grupos.
     *
     * @return array{group: array{id: string, title: string, description: string, items: list<array{id: string, title: string, description: string, keywords: string, snippet: string, note?: string}>}, groups: list<array{id: string, title: string, count: int}>}
     */
    public static function group(string $group): array
    {
        return [
            'group' => self::groupPayload($group),
            'groups' => self::navigation(),
        ];
    }

    /**
     * O grupo com os itens traduzidos, na ordem do catalogo.
     *
     * @return array{id: string, title: string, description: string, items: list<array{id: string, title: string, description: string, keywords: string, snippet: string, note?: string}>}
     */
    private static function groupPayload(string $group): array
    {
        $items = [];

        foreach (CheatsheetCatalog::items($group) as $item) {
            $key = 'cheatsheets.groups.'.$group.'.items.'.$item['id'];
            $entry = [
                'id' => $item['id'],
                'title' => (string) trans($key.'.title'),
                'description' => (string) trans($key.'.description'),
                'keywords' => (string) trans($key.'.keywords'),
                'snippet' => $item['snippet'],
            ];

            // A nota e opcional: so entra quando o item tem o aviso traduzido.
            if (Lang::has($key.'.note')) {
                $entry['note'] = (string) trans($key.'.note');
            }

            $items[] = $entry;
        }

        return [
            'id' => $group,
            'title' => (string) trans('cheatsheets.groups.'.$group.'.title'),
            'description' => (string) trans('cheatsheets.groups.'.$group.'.description'),
            'items' => $items,
        ];
    }

    /**
     * A navegacao entre grupos (id, titulo e contagem).
     *
     * @return list<array{id: string, title: string, count: int}>
     */
    private static function navigation(): array
    {
        $navigation = [];

        foreach (CheatsheetCatalog::groups() as $group) {
            $navigation[] = [
                'id' => $group,
                'title' => (string) trans('cheatsheets.groups.'.$group.'.title'),
                'count' => CheatsheetCatalog::count($group),
            ];
        }

        return $navigation;
    }
}
