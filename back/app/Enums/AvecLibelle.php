<?php

namespace App\Enums;

/**
 * Listes fermées des formulaires : chaque valeur a le libellé affiché par le site
 * (front/src/features/demande/options.ts et front/src/features/contact/message.tsx).
 */
trait AvecLibelle
{
    /** @return list<string> */
    public static function valeurs(): array
    {
        return array_column(self::cases(), 'value');
    }
}
