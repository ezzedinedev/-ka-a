<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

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
        $this->configurerLesSessions();
    }

    private function configurerLesSessions(): void
    {
        Sanctum::getAccessTokenFromRequestUsing(fn () => null);

        foreach (['connexion', 'mot-de-passe'] as $nom) {
            RateLimiter::for($nom, function (Request $request) {
                $email = $request->input('email');
                $cle = hash('sha256', is_string($email) ? mb_strtolower(trim($email)) : '');
                $reponse = fn (Request $request, array $headers) => response()->json([
                    'message' => 'Trop de tentatives. Patientez une minute avant de réessayer.',
                ], 429, $headers);

                return [
                    Limit::perMinute(5)->by('compte-'.$cle)->response($reponse),
                    Limit::perMinute(30)->by('ip-'.$request->ip())->response($reponse),
                ];
            });
        }

        ResetPassword::toMailUsing(function (User $user, string $token): MailMessage {
            $lien = rtrim((string) config('kaia.url_front'), '/').'/espace-client/reinitialiser?'.http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ]);
            $donnees = ['lien' => $lien, 'minutes' => config('auth.passwords.users.expire')];

            return (new MailMessage)
                ->subject('Définir votre mot de passe KAÏA')
                ->action('Définir mon mot de passe', $lien)
                ->view(['html' => 'courriels.acces', 'text' => 'courriels.acces-texte'], $donnees);
        });
    }

    /**
     * Frein des formulaires publics, par adresse IP et par formulaire. Au-delà, l'API répond 429
     * et le site affiche « Patientez une minute avant de renvoyer ». La limite horaire reste large :
     * en Afrique de l'Ouest, beaucoup d'abonnés mobiles partagent la même adresse IP.
     */
    private function freinerLesFormulaires(): void
    {
        // Dépôt d'images du tableau de bord : large pour un reportage photo, borné contre un script.
        RateLimiter::for('medias', fn (Request $request) => Limit::perHour(300)->by('medias|'.($request->user()?->id ?? $request->ip())));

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
