<?php

use App\Http\Controllers\Account\BillingController;
use App\Http\Controllers\Account\HistoryController;
use App\Http\Controllers\Account\NotificationController;
use App\Http\Controllers\Account\OverviewController;
use App\Http\Controllers\Api\AiQueryController;
use App\Http\Controllers\Api\Base64ImageController;
use App\Http\Controllers\ApiDocsController;
use App\Http\Controllers\Auth\SetPasswordController;
use App\Http\Controllers\BadgeForgeDocsController;
use App\Http\Controllers\Base64ImageDownloadController;
use App\Http\Controllers\CheatsheetGroupController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LegalController;
use App\Http\Controllers\OpenApiController;
use App\Http\Controllers\PricingController;
use App\Http\Controllers\ProfilePhotoController;
use App\Http\Controllers\RobotsController;
use App\Http\Controllers\ShareTextController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SubscriptionIntentController;
use App\Http\Controllers\ToolController;
use App\Support\Locales;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// A raiz manda o visitante para o idioma dele (docs/SPEC.md secao 3).
Route::get('/', function (Request $request) {
    $slug = Locales::slug(Locales::preferred($request));
    $query = $request->getQueryString();

    return redirect()->to('/'.$slug.($query !== null ? '?'.$query : ''));
})->name('root');

// Paginas publicas: sempre prefixadas pelo idioma (SEO, hreflang).
Route::prefix('{locale}')
    ->whereIn('locale', Locales::slugs())
    ->group(function (): void {
        Route::get('/', HomeController::class)->name('home');
        Route::get('pricing', PricingController::class)->name('pricing');
        Route::inertia('styleguide', 'Styleguide')->name('styleguide');

        // Paginas legais: conteudo proprio, entao continuam indexaveis e com
        // hreflang normal. Ficam linkadas no rodape do site.
        Route::get('privacy', [LegalController::class, 'privacy'])->name('privacy');
        Route::get('terms', [LegalController::class, 'terms'])->name('terms');

        // Doacao por Pix (F6): publica e indexavel, porque e conteudo do site.
        // O status usa ULID e fica fora do indice (e uma pagina de pagamento).
        Route::get('donate', [DonationController::class, 'index'])->name('donate');
        Route::post('donate', [DonationController::class, 'store'])
            ->middleware('throttle:10,1')
            ->name('donate.store');
        Route::get('donate/{donation}', [DonationController::class, 'status'])
            ->name('donate.status');
        // "Ja paguei": consulta o provedor sob demanda. O ULID e a capacidade;
        // o limite e por IP (nomeado, nao `throttle:10,1`, que era contornado
        // trocando o prefixo de idioma).
        Route::post('donate/{donation}/check', [DonationController::class, 'check'])
            ->where('donation', '[0-9A-HJKMNP-TV-Z]{26}')
            ->middleware('throttle:donation-check')
            ->name('donate.check');

        // Contato: pagina publica e indexavel para suporte e mensagens.
        Route::get('contact', [ContactController::class, 'index'])->name('contact');
        Route::post('contact', [ContactController::class, 'store'])->name('contact.store');

        // Documentacao publica da API v1 (ADR-057): guia de integracao,
        // endpoints, exemplos e link para a especificacao OpenAPI.
        Route::get('api-docs', ApiDocsController::class)->name('api-docs');

        // Documentacao publica do BadgeForge (F4, ADR-082): providers,
        // badges pessoais, cache e seguranca, nos cinco idiomas.
        Route::get('docs/badgeforge', BadgeForgeDocsController::class)->name('badgeforge-docs');

        // Rota generica das ferramentas (docs/SPEC.md secao 4): a pagina e uma
        // so, e o componente de cada tool entra por dentro dela. Sem restricao
        // de formato no slug - o 404 de tool que nao funciona e regra de
        // negocio, nao de URL.
        Route::get('tools/share-text/{id}', ToolController::class)
            ->where('id', '[0-9A-HJ-KM-NP-TV-Z]{26}(?:\.[a-zA-Z0-9_-]+)?')
            ->defaults('slug', 'share-text')
            ->name('tools.share-text.view');

        // Paginas de grupo do cheatsheet (F4, ADR-183): a excecao registrada a
        // URL plana de tool. Cada grupo e uma pagina propria e indexavel; o hub
        // continua na rota plana. Fica antes da rota agrupada de tools para nao
        // ser capturada por ela (`tools/{group}/{slug}` casaria a mesma URL).
        Route::get('tools/cheatsheets/{group}', CheatsheetGroupController::class)
            ->where('group', '[a-z][a-z0-9-]*')
            ->name('tools.cheatsheets.group');

        // Tools de um grupo (ADR-116): o manifest declara `group` e a URL ganha
        // um nivel - `/{locale}/tools/colors/html-color-picker`. Fica antes da
        // rota plana e tem nome proprio, que e a chave unica do Laravel e o que
        // Seo, Sitemap e Wayfinder consultam. O formato do grupo e de URL, nao
        // de negocio: o par grupo+slug e conferido no registro (Tools::findForUrl).
        Route::get('tools/{group}/{slug}', ToolController::class)
            ->where('group', '[a-z][a-z0-9-]*')
            ->name('tools.show.grouped');

        Route::get('tools/{slug}', ToolController::class)->name('tools.show');
    });

// Sitemap, robots e OpenAPI: sao de todo o site, nao de um idioma, entao ficam
// fora do prefixo. O `robots.txt` de public/ saiu do repositorio - arquivo
// estatico vence a rota, no nginx e no `artisan serve`.
Route::get('sitemap.xml', SitemapController::class)->name('sitemap');
Route::get('robots.txt', RobotsController::class)->name('robots');
Route::get('openapi.yaml', OpenApiController::class)->name('openapi');

// Spec do BadgeForge (F8, ADR-071): cacheavel por um dia, como as imagens.
Route::get('openapi/badges.yaml', [OpenApiController::class, 'badges'])->name('openapi.badges');

// API do AI SQL Builder (ADR-042). Fica fora do prefixo de idioma porque o
// cliente manda `Accept: application/json` e o idioma nao muda o recurso. Usa
// a sessao e o CSRF do grupo `web`; nao ha token de API nesta fase.
Route::prefix('api/ai')
    ->name('api.ai.')
    ->middleware(['auth', 'verified', 'active'])
    ->group(function (): void {
        Route::post('queries', [AiQueryController::class, 'store'])
            ->middleware('throttle:ai-post')
            ->name('queries.store');

        Route::get('history', [AiQueryController::class, 'history'])
            ->name('history');

        Route::get('queries/{aiRequest}', [AiQueryController::class, 'show'])
            ->whereUlid('aiRequest')
            ->middleware('throttle:ai-poll')
            ->name('queries.show');
    });

// Foto de perfil publica servida por UUID direto de storage/app/data/user_profile_image:
Route::get('users/profile/photo/{uuid}', [ProfilePhotoController::class, 'show'])
    ->name('users.profile.photo');

// API da ferramenta Base64 Image (ADR-055):
Route::prefix('api/tools/base64-image')
    ->name('api.tools.base64-image.')
    ->group(function (): void {
        Route::post('convert', [Base64ImageController::class, 'convert'])
            ->name('convert');
        Route::get('history', [Base64ImageController::class, 'history'])
            ->middleware('auth')
            ->name('history');
        Route::delete('history/{id}', [Base64ImageController::class, 'destroy'])
            ->name('destroy');
    });

// Rotas de download e preview dos arquivos da ferramenta Base64 Image:
Route::prefix('tools/base64-image')
    ->name('tools.base64-image.')
    ->group(function (): void {
        Route::get('download/{id}', [Base64ImageDownloadController::class, 'download'])
            ->whereUlid('id')
            ->name('download');
        Route::get('preview/{id}', [Base64ImageDownloadController::class, 'preview'])
            ->whereUlid('id')
            ->name('preview');
    });

// Atalho curto e visualizacao crua da ferramenta Share Text (ADR-058):
Route::get('share/{id}', [ShareTextController::class, 'redirectShort'])
    ->where('id', '[0-9A-HJ-KM-NP-TV-Z]{26}(?:\.[a-zA-Z0-9_-]+)?')
    ->name('share.short');

Route::get('raw/{id}', [ShareTextController::class, 'raw'])
    ->where('id', '[0-9A-HJ-KM-NP-TV-Z]{26}(?:\.[a-zA-Z0-9_-]+)?')
    ->name('share.raw');

// API publica compativel com Hastebin:
Route::post('documents', [ShareTextController::class, 'store'])
    ->name('documents.store');
Route::get('documents/{id}', [ShareTextController::class, 'show'])
    ->where('id', '[0-9A-HJ-KM-NP-TV-Z]{26}(?:\.[a-zA-Z0-9_-]+)?')
    ->name('documents.show');

// API interna da ferramenta Share Text:
Route::prefix('api/tools/share-text')
    ->name('api.tools.share-text.')
    ->group(function (): void {
        Route::get('history', [ShareTextController::class, 'history'])
            ->middleware('auth')
            ->name('history');
        Route::delete('{id}', [ShareTextController::class, 'destroy'])
            ->middleware('auth')
            ->where('id', '[0-9A-HJ-KM-NP-TV-Z]{26}')
            ->name('destroy');
    });

// Definir a primeira senha: contas criadas por login social (ADR-023) chegam
// aqui quando o Fortify pede a senha em settings/security. O prefixo de idioma
// vale porque a tela de origem e a de confirmar senha, que e prefixed.
Route::prefix('{locale}')
    ->whereIn('locale', Locales::slugs())
    ->middleware(['auth', 'verified', 'active', 'throttle:6,1'])
    ->group(function (): void {
        Route::post('user/password/set', [SetPasswordController::class, 'store'])
            ->name('password.set');
    });

// Intencao de assinatura Pro (ADR-033): o GET aceita visitante para guardar a
// URL pretendida (`url.intended`) e redirecionar ao cadastro; o POST exige
// conta ativa (sem exigir `verified` para nao barrar quem acabou de cadastrar).
Route::get('subscribe', [SubscriptionIntentController::class, 'create'])
    ->middleware('active')
    ->name('subscribe');
Route::post('subscribe', [SubscriptionIntentController::class, 'store'])
    ->middleware(['auth', 'active'])
    ->name('subscribe.store');

// Checkout online (F6): o POST cria a sessao e manda o navegador ao provedor;
// o GET de retorno e so a porta de volta. Nenhum dos dois confirma pagamento -
// isso e trabalho do webhook.
Route::post('subscribe/checkout', [CheckoutController::class, 'store'])
    ->middleware(['auth', 'active'])
    ->name('subscribe.checkout.store');
Route::get('subscribe/checkout/{checkoutSession}/return', [CheckoutController::class, 'return'])
    ->middleware(['auth', 'active'])
    ->name('subscribe.checkout.return');

// Area da conta: uma navegacao so - visao geral, historico, faturas - com as
// URLs de sempre (`/dashboard` continua sendo `/dashboard`).
//
// `active` em toda area autenticada: suspender derruba a sessao aberta na hora,
// e nao so barra o proximo login (ADR-025).
Route::middleware(['auth', 'verified', 'active'])->group(function (): void {
    Route::get('dashboard', OverviewController::class)->name('dashboard');
    Route::get('dashboard/history', [HistoryController::class, 'index'])->name('dashboard.history');

    // Sino e preferencias (F7, ADR-142). A leitura marca estado explicito: a
    // pagina lista, e marcar como lida e uma acao da pessoa.
    Route::get('dashboard/notifications', [NotificationController::class, 'index'])
        ->name('dashboard.notifications.index');
    Route::patch('dashboard/notifications/preferences', [NotificationController::class, 'updatePreferences'])
        ->name('dashboard.notifications.preferences');
    Route::post('dashboard/notifications/read-all', [NotificationController::class, 'readAll'])
        ->name('dashboard.notifications.read-all');
    Route::post('dashboard/notifications/{notification}/read', [NotificationController::class, 'markRead'])
        ->name('dashboard.notifications.read');

    // Escritas do historico: so plano pago (ADR-051). O GET acima fica aberto
    // para o Free ver o CTA de upgrade.
    Route::middleware('history.paid')->group(function (): void {
        Route::patch('dashboard/history/preference', [HistoryController::class, 'updatePreference'])
            ->name('dashboard.history.preference');
        Route::delete('dashboard/history', [HistoryController::class, 'destroy'])
            ->name('dashboard.history.destroy');
    });
    Route::get('dashboard/billing', BillingController::class)->name('dashboard.billing');

    // Encerrar a renovacao automatica (F6): o gateway e chamado antes do banco,
    // entao a recusa dele nao deixa a conta achando que cancelou.
    Route::post('dashboard/billing/cancel-recurring', [BillingController::class, 'cancelRecurring'])
        ->name('dashboard.billing.cancel-recurring');
});

require __DIR__.'/settings.php';
require __DIR__.'/badgeforge.php';
require __DIR__.'/colors.php';
require __DIR__.'/auth-social.php';
require __DIR__.'/newsletter.php';
require __DIR__.'/admin.php';
require __DIR__.'/webhooks.php';

// Ultimo recurso para um caminho que nao casou com rota nenhuma. Passa pelo
// grupo web (idioma, props compartilhadas), entao a 404 sai inteira e no idioma
// do prefixo da URL (ResolveLocale le o primeiro segmento). API e imagem
// publica nunca caem aqui: o abort vira o envelope JSON pelo handler (F8,
// ADR-089) - por isso a checagem de `b/*` tambem precisa existir.
Route::fallback(function (Request $request) {
    abort_if($request->is('api/*') || $request->is('b/*'), 404);

    return Inertia::render('Error', ['status' => 404])
        ->toResponse($request)
        ->setStatusCode(404);
})->name('fallback.root');
