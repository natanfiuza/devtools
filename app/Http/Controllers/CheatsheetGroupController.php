<?php

namespace App\Http\Controllers;

use App\Support\Cheatsheets\CheatsheetCatalog;
use App\Support\Cheatsheets\CheatsheetContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pagina de um grupo de cheatsheet: `/{locale}/tools/cheatsheets/{grupo}`
 * (F4, ADR-183).
 *
 * E a excecao registrada a URL plana de tool: cada grupo e uma pagina propria,
 * indexavel e renderizada no servidor, com os titulos, descricoes e trechos ja
 * no HTML. O hub (`/{locale}/tools/cheatsheets`) continua na rota plana e usa
 * a pagina generica de tool.
 *
 * Grupo desconhecido responde 404, e nao 200 vazio: a lista de grupos e o
 * catalogo, nao a URL. O formato do parametro e so de URL (`[a-z][a-z0-9-]*`);
 * a existencia e conferida aqui.
 */
class CheatsheetGroupController extends Controller
{
    public function __invoke(Request $request): Response
    {
        // Pelo nome, como no ToolController: a assinatura nao depende da ordem
        // dos parametros da rota (`{locale}` vem antes).
        $group = $request->route('group');

        abort_if(! is_string($group) || ! CheatsheetCatalog::hasGroup($group), 404);

        return Inertia::render('tools/cheatsheets/Group', CheatsheetContent::group($group));
    }
}
