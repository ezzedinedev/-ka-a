<?php

namespace App\Enums;

/** « Où en êtes-vous ? » : plusieurs réponses possibles. */
enum Avancement: string
{
    use AvecLibelle;

    case Terrain = 'terrain';
    case Plans = 'plans';
    case Financement = 'financement';
    case Autorisations = 'autorisations';
    case Existant = 'existant';

    public function libelle(): string
    {
        return match ($this) {
            self::Terrain => 'Terrain disponible',
            self::Plans => 'Plans ou esquisses existants',
            self::Financement => 'Financement réuni',
            self::Autorisations => 'Autorisations obtenues',
            self::Existant => 'Bâtiment existant à transformer',
        };
    }
}
