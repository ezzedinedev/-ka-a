Nouveau message {{ $m->reference }} : {{ $m->objet->libelle() }}
Reçu le {{ $m->created_at->timezone('Africa/Abidjan')->format('d/m/Y à H:i') }} (heure GMT).

{{ $m->message }}

{{ $m->nom }}
{{ $m->email }}
@if ($m->telephone){{ $m->telephone }}
@endif
