<?php

namespace App\Models;

use App\Enums\ObjetMessage;
use App\Policies\ReceptionPolicy;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;

/**
 * Message libre reçu par la page Contact.
 *
 * @property string $reference
 * @property ObjetMessage $objet
 */
#[UsePolicy(ReceptionPolicy::class)]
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
