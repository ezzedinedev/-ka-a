<?php

namespace App\Http\Middleware;

use App\Actions\Trace;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Les formulaires contiennent un champ « site_web » caché aux personnes. Un robot qui le remplit
 * reçoit la même réponse qu'un envoi réussi, mais rien n'est enregistré ni envoyé : il n'apprend
 * pas qu'il a été repéré.
 */
class PotDeMiel
{
    public function handle(Request $request, Closure $next, string $prefixe = 'D'): Response
    {
        if (filled($request->input('site_web'))) {
            return response()->json([
                'message' => 'Votre envoi est bien arrivé.',
                'reference' => Trace::reference($prefixe === 'M' ? 'M' : 'D'),
            ], Response::HTTP_CREATED);
        }

        return $next($request);
    }
}
