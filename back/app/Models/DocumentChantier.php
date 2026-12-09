<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\URL;

#[Fillable(['nom', 'chemin'])]
#[Hidden(['chemin'])]
class DocumentChantier extends Model
{
    protected $table = 'documents_chantier';

    public function chantier(): BelongsTo
    {
        return $this->belongsTo(Chantier::class);
    }

    /** Lien relatif signé, valable quinze minutes, toujours soumis à la session et à la Policy. */
    public static function lien(int $id): string
    {
        return URL::temporarySignedRoute('portail.document', now()->addMinutes(15), ['document' => $id], absolute: false);
    }
}
