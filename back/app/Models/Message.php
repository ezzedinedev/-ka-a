<?php

namespace App\Models;

use App\Enums\ObjetMessage;
use Illuminate\Database\Eloquent\Model;

/**
 * Message libre reçu par la page Contact.
 *
 * @property string $reference
 * @property ObjetMessage $objet
 */
class Message extends Model
{
    protected $fillable = ['objet', 'nom', 'email', 'telephone', 'message'];

    protected $hidden = ['ip_empreinte'];

    protected function casts(): array
    {
        return [
            'objet' => ObjetMessage::class,
            'accord_at' => 'datetime',
        ];
    }
}
