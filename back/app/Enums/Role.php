<?php

namespace App\Enums;

enum Role: string
{
    case Direction = 'direction';
    case Administration = 'administration';
    case Client = 'client';
    case Entreprise = 'entreprise';

    /** Les comptes de l'équipe KAÏA, par opposition aux comptes externes rattachés à un chantier. */
    public function estInterne(): bool
    {
        return $this === self::Direction || $this === self::Administration;
    }
}
