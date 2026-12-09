<?php

namespace App\Models;

use App\Policies\ChantierPolicy;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Un chantier suivi par KAÏA. Les données de travail (lots, tâches, visites, documents)
 * restent internes ; seule la photographie figée dans `publication` est montrée aux membres.
 */
#[Fillable(['nom', 'description'])]
#[UsePolicy(ChantierPolicy::class)]
class Chantier extends Model
{
    protected function casts(): array
    {
        return ['publication' => 'array'];
    }

    public function membres(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'chantier_membres')->withPivot('role');
    }

    /** Un compte externe n'est membre que sous le rôle avec lequel il a été rattaché. */
    public function aPourMembre(User $user): bool
    {
        return $this->membres()->whereKey($user->id)->wherePivot('role', $user->role->value)->exists();
    }

    /** La publication telle que la lit un membre : chaque document reçoit un lien signé frais. */
    public function publicationAvecLiens(): ?array
    {
        $publication = $this->publication;
        if ($publication !== null) {
            $publication['documents'] = array_map(
                fn (array $document) => [...$document, 'lien' => DocumentChantier::lien($document['id'])],
                $publication['documents'] ?? [],
            );
        }

        return $publication;
    }

    /** Vrai quand le suivi interne a bougé depuis la dernière publication (ou n'a jamais été publié). */
    public function aDesChangementsNonPublies(): bool
    {
        $publieLe = $this->publication['publie_le'] ?? null;

        return $publieLe === null || $this->updated_at->greaterThan($publieLe);
    }

    public function lots(): HasMany
    {
        return $this->hasMany(Lot::class)->orderBy('id');
    }

    public function taches(): HasMany
    {
        return $this->hasMany(Tache::class)->orderByRaw('debut is null')->orderBy('debut')->orderBy('id');
    }

    public function visites(): HasMany
    {
        return $this->hasMany(Visite::class)->orderByDesc('date')->orderByDesc('id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(DocumentChantier::class)->orderBy('id');
    }

    public function observations(): HasMany
    {
        return $this->hasMany(Observation::class)->latest('id');
    }
}
