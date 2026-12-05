@php
    /** @var \App\Models\Demande $d */
    $lignes = array_filter([
        'Profil' => $d->profil->libelle(),
        'Prestation' => $d->prestation->libelle(),
        'Type de projet' => $d->type_projet?->libelle(),
        'Lieu' => implode(', ', array_filter([$d->ville, $d->pays->libelle()])),
        'Surface' => $d->surface ? number_format($d->surface, 0, ',', ' ').' m²' : null,
        'Délai' => $d->delai?->libelle(),
        'Budget' => $d->budget ? number_format($d->budget, 0, ',', ' ').' FCFA' : null,
        'Avancement' => $d->avancement ? implode(', ', array_map(fn ($a) => \App\Enums\Avancement::from($a)->libelle(), $d->avancement)) : null,
    ]);
    $contact = array_filter([
        'Nom' => $d->nom,
        'Organisation' => $d->organisation,
        'Téléphone' => $d->telephone,
        'E-mail' => $d->email,
        'Préfère' => $d->contact_prefere?->libelle(),
        'Rappel' => $d->creneau?->libelle(),
    ]);
@endphp
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Demande {{ $d->reference }}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#0b1a4a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;">
    <tr><td style="padding:28px 28px 8px;">
        <p style="margin:0 0 6px;font-size:13px;color:#5aae3e;font-weight:bold;">Nouvelle demande · {{ $d->reference }}</p>
        <h1 style="margin:0;font-size:22px;line-height:1.3;color:#0f33a5;">{{ $d->prestation->libelle() }}</h1>
        <p style="margin:6px 0 0;font-size:14px;color:#56607a;">Reçue le {{ $d->created_at->timezone('Africa/Abidjan')->format('d/m/Y à H:i') }} (heure GMT). « Répondre » écrit directement à {{ $d->nom }}.</p>
    </td></tr>

    <tr><td style="padding:20px 28px 4px;">
        <h2 style="margin:0 0 8px;font-size:15px;">Le projet</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
            @foreach ($lignes as $titre => $valeur)
                <tr>
                    <td style="padding:6px 12px 6px 0;color:#56607a;width:130px;vertical-align:top;border-top:1px solid #e3e7ee;">{{ $titre }}</td>
                    <td style="padding:6px 0;border-top:1px solid #e3e7ee;">{{ $valeur }}</td>
                </tr>
            @endforeach
        </table>
    </td></tr>

    <tr><td style="padding:16px 28px 4px;">
        <h2 style="margin:0 0 8px;font-size:15px;">Le besoin, dans ses mots</h2>
        <div style="padding:14px 16px;background:#f4f6f8;border-radius:10px;font-size:14px;line-height:1.55;white-space:pre-line;">{{ $d->description }}</div>
    </td></tr>

    @if ($pieces)
        <tr><td style="padding:16px 28px 4px;">
            <h2 style="margin:0 0 8px;font-size:15px;">Documents joints</h2>
            @foreach ($pieces as $p)
                <p style="margin:0 0 6px;font-size:14px;"><a href="{{ $p['lien'] }}" style="color:#0f33a5;">{{ $p['nom'] }}</a> <span style="color:#56607a;">({{ $p['taille'] }})</span></p>
            @endforeach
            <p style="margin:8px 0 0;font-size:12px;color:#56607a;">Liens valables {{ $jours }} jours. Les fichiers restent conservés sur le serveur après cette date.</p>
        </td></tr>
    @endif

    <tr><td style="padding:16px 28px 28px;">
        <h2 style="margin:0 0 8px;font-size:15px;">Recontacter</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
            @foreach ($contact as $titre => $valeur)
                <tr>
                    <td style="padding:6px 12px 6px 0;color:#56607a;width:130px;vertical-align:top;border-top:1px solid #e3e7ee;">{{ $titre }}</td>
                    <td style="padding:6px 0;border-top:1px solid #e3e7ee;">{{ $valeur }}</td>
                </tr>
            @endforeach
        </table>
    </td></tr>
</table>
</body>
</html>
