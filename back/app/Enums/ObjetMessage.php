<?php

namespace App\Enums;

/** Objet d’un message de la page Contact. */
enum ObjetMessage: string
{
    use AvecLibelle;

    case Question = 'question';
    case Partenariat = 'partenariat';
    case Candidature = 'candidature';
    case Presse = 'presse';
    case Autre = 'autre';

    public function libelle(): string
    {
        return match ($this) {
            self::Question => 'Une question',
            self::Partenariat => 'Un partenariat',
            self::Candidature => 'Une candidature',
            self::Presse => 'La presse',
            self::Autre => 'Autre chose',
        };
    }
}
