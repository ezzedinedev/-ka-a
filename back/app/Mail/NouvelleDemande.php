<?php

namespace App\Mail;

use App\Models\Demande;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

/**
 * Courriel envoyé à KAÏA pour chaque demande. « Répondre » écrit directement à la personne.
 * Les documents ne sont pas joints (jusqu'à 50 Mo) : le courriel donne des liens signés,
 * valables quelques jours, vers le disque privé.
 */
class NouvelleDemande extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Demande $demande) {}

    public function envelope(): Envelope
    {
        $d = $this->demande;

        return new Envelope(
            replyTo: [new Address($d->email, $d->nom)],
            subject: "Nouvelle demande {$d->reference} : {$d->prestation->libelle()}, {$d->pays->libelle()}",
        );
    }

    public function content(): Content
    {
        $jours = (int) config('kaia.liens_pieces_jours');
        $expiration = now()->addDays($jours);

        return new Content(
            view: 'mail.nouvelle-demande',
            text: 'mail.nouvelle-demande-texte',
            with: [
                'd' => $this->demande,
                'jours' => $jours,
                'pieces' => $this->demande->pieces->map(fn ($p) => [
                    'nom' => $p->nom_origine,
                    'taille' => number_format($p->taille / 1048576, 1, ',', ' ').' Mo',
                    'lien' => Storage::disk('local')->temporaryUrl($p->chemin, $expiration),
                ])->all(),
            ],
        );
    }
}
