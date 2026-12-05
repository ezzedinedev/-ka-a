<?php

namespace App\Enums;

/** Catégories du portfolio (§5.1). */
enum TypeProjet: string
{
    use AvecLibelle;

    case Residentiel = 'residentiel';
    case Hotelier = 'hotelier';
    case Tertiaire = 'tertiaire';
    case Institutionnel = 'institutionnel';
    case Urbain = 'urbain';
    case Autre = 'autre';

    public function libelle(): string
    {
        return match ($this) {
            self::Residentiel => 'Résidentiel',
            self::Hotelier => 'Hôtelier',
            self::Tertiaire => 'Tertiaire',
            self::Institutionnel => 'Institutionnel',
            self::Urbain => 'Urbain',
            self::Autre => 'Autre',
        };
    }
}
