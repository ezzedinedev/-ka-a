@php /** @var \App\Models\Message $m */ @endphp
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Message {{ $m->reference }}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#0b1a4a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;">
    <tr><td style="padding:28px 28px 8px;">
        <p style="margin:0 0 6px;font-size:13px;color:#5aae3e;font-weight:bold;">Nouveau message · {{ $m->reference }}</p>
        <h1 style="margin:0;font-size:22px;line-height:1.3;color:#0f33a5;">{{ $m->objet->libelle() }}</h1>
        <p style="margin:6px 0 0;font-size:14px;color:#56607a;">Reçu le {{ $m->created_at->timezone('Africa/Abidjan')->format('d/m/Y à H:i') }} (heure GMT). « Répondre » écrit directement à {{ $m->nom }}.</p>
    </td></tr>
    <tr><td style="padding:20px 28px 4px;">
        <div style="padding:14px 16px;background:#f4f6f8;border-radius:10px;font-size:14px;line-height:1.55;white-space:pre-line;">{{ $m->message }}</div>
    </td></tr>
    <tr><td style="padding:16px 28px 28px;font-size:14px;line-height:1.6;">
        <strong>{{ $m->nom }}</strong><br>
        {{ $m->email }}
        @if ($m->telephone)<br>{{ $m->telephone }}@endif
    </td></tr>
</table>
</body>
</html>
