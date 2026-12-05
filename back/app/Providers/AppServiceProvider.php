<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->freinerLesFormulaires();
    }

    /**
     * Frein des formulaires publics, par adresse IP et par formulaire. Au-delà, l'API répond 429
     * et le site affiche « Patientez une minute avant de renvoyer ». La limite horaire reste large :
     * en Afrique de l'Ouest, beaucoup d'abonnés mobiles partagent la même adresse IP.
     */
    private function freinerLesFormulaires(): void
    {
        RateLimiter::for('formulaires', function (Request $request) {
            $cle = ($request->route()?->getName() ?? 'formulaire').'|'.$request->ip();
            $trop = fn () => response()->json([
                'message' => 'Plusieurs envois ont été faits en peu de temps. Patientez une minute avant de renvoyer.',
            ], 429);

            return [
                Limit::perMinute((int) config('kaia.limites.par_minute'))->by('minute|'.$cle)->response($trop),
                Limit::perHour((int) config('kaia.limites.par_heure'))->by('heure|'.$cle)->response($trop),
            ];
        });
    }
}
