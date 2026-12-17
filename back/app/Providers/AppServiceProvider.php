<?php

namespace App\Providers;

use App\Models\User;
use App\Support\JournalSecurite;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Event;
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

        // Frein des tentatives : par compte depuis une même adresse IP (5 par minute), par compte
        // toutes adresses confondues (20 par heure, contre les essais répartis sur plusieurs IP) et
        // par adresse IP (30 par minute, 300 par heure, larges car beaucoup d'abonnés mobiles
        // partagent la même IP). Chaque limite a sa propre clé : ThrottleRequests les compte à part.
        foreach (['connexion', 'mot-de-passe'] as $nom) {
            RateLimiter::for($nom, function (Request $request) use ($nom) {
                $email = JournalSecurite::adresse($request->input('email'));
                $compte = hash('sha256', $email ?? '');
                $ip = (string) $request->ip();
                $reponse = function (Request $request, array $headers) use ($nom, $email) {
                    JournalSecurite::noter('blocage', ['formulaire' => $nom, 'email' => $email], 'warning');
                    $minutes = max(1, (int) ceil(((int) ($headers['Retry-After'] ?? 60)) / 60));

                    return response()->json([
                        'message' => "Trop de tentatives. Réessayez dans {$minutes} min.",
                    ], 429, $headers);
                };

                return [
                    Limit::perMinute(5)->by("compte-ip|{$compte}|{$ip}")->response($reponse),
                    Limit::perHour(20)->by("compte|{$compte}")->response($reponse),
                    Limit::perMinute(30)->by("ip-minute|{$ip}")->response($reponse),
                    Limit::perHour(300)->by("ip-heure|{$ip}")->response($reponse),
                ];
            });
        }

        Event::listen(Failed::class, fn (Failed $e) => JournalSecurite::noter('connexion refusée', [
            'email' => JournalSecurite::adresse($e->credentials['email'] ?? null),
            'compte_existant' => $e->user !== null,
        ], 'warning'));
        Event::listen(Login::class, fn (Login $e) => JournalSecurite::noter('connexion', [
            'utilisateur' => $e->user->getAuthIdentifier(),
        ]));
        Event::listen(PasswordReset::class, fn (PasswordReset $e) => JournalSecurite::noter('mot de passe redéfini', [
            'utilisateur' => $e->user->getAuthIdentifier(),
        ]));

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
