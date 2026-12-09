<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['nom', 'debut', 'fin', 'avancement'])]
class Tache extends Model
{
    protected function casts(): array
    {
        return ['debut' => 'date:Y-m-d', 'fin' => 'date:Y-m-d', 'avancement' => 'integer'];
    }

    public function chantier(): BelongsTo
    {
        return $this->belongsTo(Chantier::class);
    }
}
