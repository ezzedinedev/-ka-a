<?php

namespace App\Actions;

use Illuminate\Support\Str;

/**
 * Ce que l'API garde de chaque envoi en plus des réponses : une référence lisible au téléphone
 * (« D-2612-7K3QM ») et une empreinte de l'adresse IP. L'empreinte suffit à repérer des envois
 * répétés depuis une même adresse sans conserver l'adresse elle-même.
 */
final class Trace
{
    /* Sans 0/O, 1/I/L : une référence se dicte sans ambiguïté. */
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    /** @param  'D'|'M'  $prefixe  D pour une demande, M pour un message */
    public static function reference(string $prefixe): string
    {
        $suite = '';
        for ($i = 0; $i < 5; $i++) {
            $suite .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
        }

        return $prefixe.'-'.now()->format('ym').'-'.$suite;
    }

    public static function empreinteIp(?string $ip): ?string
    {
        return $ip ? hash_hmac('sha256', $ip, (string) config('app.key')) : null;
    }

    /** Nom de fichier tel que la personne l'a envoyé, débarrassé de tout chemin et caractère de contrôle. */
    public static function nomDeFichier(string $nom): string
    {
        $nom = preg_replace('/[\x00-\x1F\x7F]/u', '', basename(str_replace('\\', '/', $nom))) ?? '';

        return Str::limit(trim($nom) ?: 'document', 180, '');
    }
}
