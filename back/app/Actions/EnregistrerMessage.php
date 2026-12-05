<?php

namespace App\Actions;

use App\Mail\NouveauMessage;
use App\Models\Message;
use Illuminate\Database\UniqueConstraintViolationException;

/**
 * Enregistre un message validé de la page Contact, puis prévient KAÏA.
 */
final class EnregistrerMessage
{
    public function __construct(private readonly Notifier $notifier) {}

    /** @param  array{objet: string, nom: string, courriel: string, telephone?: ?string, message: string}  $donnees */
    public function __invoke(array $donnees, ?string $ip): Message
    {
        $message = new Message([
            'objet' => $donnees['objet'],
            'nom' => $donnees['nom'],
            'email' => $donnees['courriel'],
            'telephone' => $donnees['telephone'] ?? null,
            'message' => $donnees['message'],
        ]);
        $message->accord_at = now();
        $message->ip_empreinte = Trace::empreinteIp($ip);

        for ($essai = 1; ; $essai++) {
            $message->reference = Trace::reference('M');
            try {
                $message->save();
                break;
            } catch (UniqueConstraintViolationException $e) {
                if ($essai >= 5) {
                    throw $e;
                }
            }
        }

        $this->notifier->envoyer(fn () => new NouveauMessage($message), "message {$message->reference}");

        return $message;
    }
}
