<?php

namespace App\Enums;

/** Quand le projet doit commencer. */
enum Delai: string
{
    use AvecLibelle;

    case DesQuePossible = 'des-que-possible';
    case TroisMois = '3-mois';
    case SixMois = '6-mois';
    case PlusTard = 'plus-tard';
    case ADefinir = 'a-definir';

    public function libelle(): string
    {
        return match ($this) {
            self::DesQuePossible => 'Dès que possible',
            self::TroisMois => 'Dans les trois mois',
            self::SixMois => 'Dans les six mois',
            self::PlusTard => 'Plus tard',
            self::ADefinir => 'À définir ensemble',
        };
    }
}
