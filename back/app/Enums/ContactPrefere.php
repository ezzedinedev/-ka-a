<?php

namespace App\Enums;

/** Comment la personne préfère être recontactée. */
enum ContactPrefere: string
{
    use AvecLibelle;

    case Telephone = 'telephone';
    case Whatsapp = 'whatsapp';
    case Email = 'email';

    public function libelle(): string
    {
        return match ($this) {
            self::Telephone => 'Téléphone',
            self::Whatsapp => 'WhatsApp',
            self::Email => 'E-mail',
        };
    }
}
