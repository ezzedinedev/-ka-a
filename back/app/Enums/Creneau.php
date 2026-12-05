<?php

namespace App\Enums;

/** Moment préféré pour être rappelé. */
enum Creneau: string
{
    use AvecLibelle;

    case Matin = 'matin';
    case ApresMidi = 'apres-midi';
    case Indifferent = 'indifferent';

    public function libelle(): string
    {
        return match ($this) {
            self::Matin => 'Le matin',
            self::ApresMidi => 'L’après-midi',
            self::Indifferent => 'Peu importe',
        };
    }
}
