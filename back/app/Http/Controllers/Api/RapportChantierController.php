<?php

namespace App\Http\Controllers\Api;

use App\Models\Chantier;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/** Rapport PDF de la dernière publication ; rien de ce qui n'est pas publié n'y figure. */
class RapportChantierController
{
    public function __invoke(Chantier $chantier): Response
    {
        Gate::authorize('consulterRapport', $chantier);
        $publication = $chantier->publication;
        abort_if($publication === null, 404);

        $options = new Options;
        $options->setIsRemoteEnabled(false);
        $options->setIsPhpEnabled(false);
        $options->setIsJavascriptEnabled(false);
        $pdf = new Dompdf($options);
        $pdf->setPaper('A4');
        $pdf->loadHtml(view('rapports.chantier', [
            'nom' => $publication['nom'] ?? $chantier->nom,
            'publication' => $publication,
        ])->render(), 'UTF-8');
        $pdf->render();
        $pdf->getCanvas()->page_text(491, 805, '{PAGE_NUM} / {PAGE_COUNT}', $pdf->getFontMetrics()->getFont('DejaVu Sans'), 8, [0.35, 0.39, 0.45]);

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="rapport-chantier-'.$chantier->id.'.pdf"',
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
