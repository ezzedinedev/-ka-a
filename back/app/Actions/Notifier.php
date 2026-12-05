<?php

namespace App\Actions;

use Closure;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Prévient KAÏA par courriel. Un envoi est déjà enregistré quand on arrive ici : une panne
 * du serveur de messagerie ne doit ni le perdre ni faire échouer la réponse au visiteur.
 */
final class Notifier
{
    /** @param  Closure(): Mailable  $courriel */
    public function envoyer(Closure $courriel, string $quoi): void
    {
        $adresse = config('kaia.notification');
        if (! $adresse) {
            Log::warning("Notification non envoyée ({$quoi}) : KAIA_NOTIFICATION_EMAIL n’est pas défini.");

            return;
        }

        try {
            Mail::to($adresse)->send($courriel());
        } catch (Throwable $e) {
            report($e);
            Log::error("Notification non envoyée ({$quoi}) : le courriel n’est pas parti, l’envoi reste enregistré.");
        }
    }
}
