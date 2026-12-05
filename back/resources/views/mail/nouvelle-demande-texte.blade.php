Nouvelle demande {{ $d->reference }} : {{ $d->prestation->libelle() }}
Reçue le {{ $d->created_at->timezone('Africa/Abidjan')->format('d/m/Y à H:i') }} (heure GMT).

LE PROJET
Profil : {{ $d->profil->libelle() }}
@if ($d->type_projet)Type de projet : {{ $d->type_projet->libelle() }}
@endif
Lieu : {{ implode(', ', array_filter([$d->ville, $d->pays->libelle()])) }}
@if ($d->surface)Surface : {{ number_format($d->surface, 0, ',', ' ') }} m²
@endif
@if ($d->delai)Délai : {{ $d->delai->libelle() }}
@endif
@if ($d->budget)Budget : {{ number_format($d->budget, 0, ',', ' ') }} FCFA
@endif

LE BESOIN
{{ $d->description }}

@if ($pieces)
DOCUMENTS (liens valables {{ $jours }} jours)
@foreach ($pieces as $p)
- {{ $p['nom'] }} ({{ $p['taille'] }}) : {{ $p['lien'] }}
@endforeach

@endif
RECONTACTER
{{ $d->nom }}@if ($d->organisation), {{ $d->organisation }}@endif

Téléphone : {{ $d->telephone }}
E-mail : {{ $d->email }}
@if ($d->contact_prefere)Préfère : {{ $d->contact_prefere->libelle() }}@if ($d->creneau), {{ mb_strtolower($d->creneau->libelle()) }}@endif

@endif
