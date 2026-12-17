<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * Journal des événements de sécurité (storage/logs/securite-AAAA-MM-JJ.log) : connexions réussies
 * ou refusées, blocages pour trop de tentatives, mots de passe redéfinis, comptes créés.
 * Jamais de mot de passe ni de jeton ici.
 */
final class JournalSecurite
{
    /**
     * @param  array<string, mixed>  $contexte
     */
    public static function noter(string $evenement, array $contexte = [], string $niveau = 'info'): void
    {
        $request = request();

        Log::channel('securite')->log($niveau, $evenement, [
            ...$contexte,
            'ip' => $request instanceof Request ? $request->ip() : null,
            'navigateur' => $request instanceof Request ? mb_substr((string) $request->userAgent(), 0, 200) : null,
        ]);
    }

    public static function adresse(mixed $email): ?string
    {
        return is_string($email) ? mb_substr(mb_strtolower(trim($email)), 0, 254) : null;
    }
}
