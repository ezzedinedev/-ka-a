<?php

use App\Http\Middleware\EntetesSecurite;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\AuthenticateSession;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: fn () => Route::middleware('web')->prefix('api/v1')->group(base_path('routes/auth.php')),
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(EntetesSecurite::class);
        $middleware->web(append: [AuthenticateSession::class]);
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : route('login'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(
            fn (AuthenticationException $exception, Request $request) => $request->is('api/*')
                ? response()->json(['message' => 'Connectez-vous pour accéder à cet espace.'], 401)
                : null,
        );
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
