<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Document joint à une demande (plan, photo, cahier des charges). Le fichier est rangé sur le
 * disque privé « local », sous un nom aléatoire ; seul le nom d'origine est gardé pour l'affichage.
 */
class DemandePiece extends Model
{
    protected $table = 'demande_pieces';

    protected $fillable = ['nom_origine', 'chemin', 'mime', 'taille'];

    /** @return BelongsTo<Demande, $this> */
    public function demande(): BelongsTo
    {
        return $this->belongsTo(Demande::class);
    }
}
