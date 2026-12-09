<?php

namespace App\Models;

use App\Enums\ContactPrefere;
use App\Enums\Creneau;
use App\Enums\Delai;
use App\Enums\Pays;
use App\Enums\Prestation;
use App\Enums\Profil;
use App\Enums\TypeProjet;
use App\Policies\ReceptionPolicy;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Demande de prestation reçue par le site public.
 *
 * @property string $reference
 * @property Prestation $prestation
 * @property Pays $pays
 */
#[UsePolicy(ReceptionPolicy::class)]
class Demande extends Model
{
    /* La référence, l'accord, l'empreinte et le statut sont posés par l'API, jamais par le formulaire. */
    protected $fillable = [
        'profil', 'prestation', 'type_projet', 'pays', 'ville', 'surface', 'delai', 'budget', 'avancement', 'description',
        'nom', 'organisation', 'telephone', 'email', 'contact_prefere', 'creneau',
    ];

    protected $hidden = ['ip_empreinte'];

    protected function casts(): array
    {
        return [
            'profil' => Profil::class,
            'prestation' => Prestation::class,
            'type_projet' => TypeProjet::class,
            'pays' => Pays::class,
            'delai' => Delai::class,
            'contact_prefere' => ContactPrefere::class,
            'creneau' => Creneau::class,
            'surface' => 'integer',
            'budget' => 'integer',
            'avancement' => 'array',
            'accord_at' => 'datetime',
        ];
    }

    /** @return HasMany<DemandePiece, $this> */
    public function pieces(): HasMany
    {
        return $this->hasMany(DemandePiece::class);
    }
}
