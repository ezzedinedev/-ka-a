<?php

namespace App\Enums;

/** Pays du projet. */
enum Pays: string
{
    use AvecLibelle;

    case CoteDIvoire = 'ci';
    case BurkinaFaso = 'bf';
    case Autre = 'autre';

    public function libelle(): string
    {
        return match ($this) {
            self::CoteDIvoire => 'Côte d’Ivoire',
            self::BurkinaFaso => 'Burkina Faso',
            self::Autre => 'Autre pays',
        };
    }
}
