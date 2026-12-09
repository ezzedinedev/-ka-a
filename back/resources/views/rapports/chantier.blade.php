<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>Rapport de chantier · {{ $nom }}</title>
    <style>
        @page { margin: 40pt 46pt 54pt; }
        body { color: #0e1525; font: 10pt/1.55 "DejaVu Sans", sans-serif; overflow-wrap: break-word; }
        header { border-bottom: 2pt solid #0f33a5; padding-bottom: 12pt; }
        .service { color: #0f33a5; font-weight: bold; margin: 0; }
        h1 { color: #0b1a4a; font-size: 22pt; margin: 5pt 0; line-height: 1.22; }
        h2 { color: #0b1a4a; font-size: 14pt; margin: 17pt 0 5pt; page-break-after: avoid; }
        h3 { font-size: 10pt; margin: 8pt 0 2pt; page-break-after: avoid; }
        p { margin: 3pt 0; }
        .precision { color: #5b6473; font-size: 9pt; }
        table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        th, td { border-bottom: .6pt solid #dde2e9; padding: 4pt; text-align: left; vertical-align: top; }
        th { background: #f4f6f8; color: #0b1a4a; }
        .chiffre { text-align: right; width: 19%; }
        footer { position: fixed; left: 0; right: 0; bottom: -28pt; color: #5b6473; font-size: 8pt; }
    </style>
</head>
<body>
@php
    $nombre = static fn ($n) => rtrim(rtrim(number_format((float) $n, 3, ',', ' '), '0'), ',');
    $date = static fn ($valeur) => $valeur ? \Illuminate\Support\Carbon::parse($valeur)->format('d/m/Y') : 'Non renseignée';
@endphp
<footer>KAÏA · Rapport de suivi technique</footer>
<header>
    <p class="service">KAÏA · Suivi technique</p>
    <h1>{{ $nom }}</h1>
    @if(!empty($publication['publie_le']))
        <p>Rapport publié le {{ $date($publication['publie_le']) }}</p>
    @else
        <p>Rapport de chantier publié</p>
    @endif
</header>
<h2>Avancement du chantier</h2>
@if(isset($publication['avancement']))
    <p>Avancement pondéré : <strong>{{ $nombre($publication['avancement']) }} %</strong></p>
@endif
@if(!empty($publication['lots']))
    <table>
        <thead><tr><th>Lot</th><th class="chiffre">Poids</th><th class="chiffre">Avancement</th></tr></thead>
        <tbody>
        @foreach($publication['lots'] as $lot)
            <tr><td>{{ $lot['nom'] }}</td><td class="chiffre">{{ $nombre($lot['poids']) }} %</td><td class="chiffre">{{ $nombre($lot['avancement']) }} %</td></tr>
        @endforeach
        </tbody>
    </table>
@else
    <p class="precision">Aucun lot publié.</p>
@endif
<h2>Visites de chantier</h2>
@forelse($publication['visites'] ?? [] as $visite)
    <h3>Visite du {{ $date($visite['date']) }}</h3>
    <p class="precision">Effectif : {{ $visite['effectif'] }}</p>
    @foreach(preg_split('/\R/u', $visite['compte_rendu']) as $paragraphe)
        <p>{{ $paragraphe }}</p>
    @endforeach
@empty
    <p class="precision">Aucune visite publiée.</p>
@endforelse
<h2>Planning</h2>
@if(!empty($publication['taches']))
    <table>
        <thead><tr><th>Tâche</th><th class="chiffre">Début</th><th class="chiffre">Fin</th><th class="chiffre">Avancement</th></tr></thead>
        <tbody>
        @foreach($publication['taches'] as $tache)
            <tr><td>{{ $tache['nom'] }}</td><td class="chiffre">{{ $date($tache['debut']) }}</td><td class="chiffre">{{ $date($tache['fin']) }}</td><td class="chiffre">{{ $nombre($tache['avancement']) }} %</td></tr>
        @endforeach
        </tbody>
    </table>
@else
    <p class="precision">Aucune tâche publiée.</p>
@endif
<h2>Documents publiés</h2>
@forelse($publication['documents'] ?? [] as $document)
    <p>{{ $document['nom'] }}</p>
@empty
    <p class="precision">Aucun document publié.</p>
@endforelse
</body>
</html>
