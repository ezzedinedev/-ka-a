<?php

namespace App\Mail;

use App\Models\Message;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Courriel envoyé à KAÏA pour chaque message de la page Contact. « Répondre » écrit à la personne.
 * (La vue reçoit le message sous le nom $m : $message est réservé par Laravel dans les courriels.)
 */
class NouveauMessage extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Message $contact) {}

    public function envelope(): Envelope
    {
        $m = $this->contact;

        return new Envelope(
            replyTo: [new Address($m->email, $m->nom)],
            subject: "Nouveau message {$m->reference} : {$m->objet->libelle()}",
        );
    }

    public function content(): Content
    {
        return new Content(view: 'mail.nouveau-message', text: 'mail.nouveau-message-texte', with: ['m' => $this->contact]);
    }
}
