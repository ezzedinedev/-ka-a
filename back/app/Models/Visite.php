<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['date', 'effectif', 'compte_rendu'])]
class Visite extends Model
{
    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d', 'effectif' => 'integer'];
    }

    public function chantier(): BelongsTo
    {
        return $this->belongsTo(Chantier::class);
    }
}
