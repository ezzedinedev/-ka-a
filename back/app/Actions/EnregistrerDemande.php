<?php

namespace App\Actions;

use App\Mail\NouvelleDemande;
use App\Models\Demande;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Enregistre une demande validée et ses documents, puis prévient KAÏA.
 *
 * Les documents sont rangés sur le disque privé, dans un dossier à la référence de la demande.
 * Si l'enregistrement échoue, les fichiers déjà copiés sont retirés : rien ne reste à moitié.
 * Si le courriel ne part pas, la demande est gardée quand même et l'incident est journalisé.
 */
final class EnregistrerDemande
{
    public function __construct(private readonly Notifier $notifier) {}

    /**
     * @param  array<string, mixed>  $donnees  champs validés, sans les pièces
     * @param  list<UploadedFile>  $pieces
     */
    public function __invoke(array $donnees, array $pieces, ?string $ip): Demande
    {
        $disque = Storage::disk('local');
        $copies = [];

        try {
            $demande = DB::transaction(function () use ($donnees, $pieces, $ip, &$copies) {
                $demande = new Demande($donnees);
                $demande->accord_at = now();
                $demande->ip_empreinte = Trace::empreinteIp($ip);
                $this->sauverAvecReference($demande);

                foreach ($pieces as $fichier) {
                    $chemin = $fichier->store("demandes/{$demande->reference}", 'local');
                    if ($chemin === false) {
                        throw new \RuntimeException("Le document de la demande {$demande->reference} n’a pas pu être rangé.");
                    }
                    $copies[] = $chemin;
                    $demande->pieces()->create([
                        'nom_origine' => Trace::nomDeFichier($fichier->getClientOriginalName()),
                        'chemin' => $chemin,
                        'mime' => (string) $fichier->getMimeType(),
                        'taille' => (int) $fichier->getSize(),
                    ]);
                }

                return $demande;
            });
        } catch (Throwable $e) {
            $disque->delete($copies);
            throw $e;
        }

        $this->notifier->envoyer(fn () => new NouvelleDemande($demande->load('pieces')), "demande {$demande->reference}");

        return $demande;
    }

    /** La référence est tirée au hasard : en cas de doublon (très rare), on en tire une autre. */
    private function sauverAvecReference(Demande $demande): void
    {
        for ($essai = 1; ; $essai++) {
            $demande->reference = Trace::reference('D');
            try {
                DB::transaction(fn () => $demande->save());

                return;
            } catch (UniqueConstraintViolationException $e) {
                if ($essai >= 5) {
                    throw $e;
                }
            }
        }
    }
}
