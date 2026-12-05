<?php

namespace App\Enums;

/** Qui fait la demande (cahier des charges §1.1). */
enum Profil: string
{
    use AvecLibelle;

    case Particulier = 'particulier';
    case Entreprise = 'entreprise';
    case Institution = 'institution';

    public function libelle(): string
    {
        return match ($this) {
            self::Particulier => 'Particulier',
            self::Entreprise => 'Entreprise',
            self::Institution => 'Institution',
        };
    }
}
