<?php

namespace App\Http\Controllers\Api;

use App\Medias\Depot;
use App\Models\Contenu;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaController
{
    /** Dépôt depuis le tableau de bord (administration et direction). */
    public function deposer(Request $request, Depot $depot): JsonResponse
    {
        Gate::authorize('rediger', Contenu::class);
        $request->validate([
            'image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'extensions:jpg,jpeg,png,webp', 'max:20480', 'dimensions:min_width=600,min_height=400,max_width=12000,max_height=12000'],
        ], [
            'required' => 'Choisissez une image.',
            'file' => 'Choisissez une image.',
            'mimetypes' => 'Formats acceptés : JPEG, PNG ou WebP.',
            'extensions' => 'Formats acceptés : JPEG, PNG ou WebP.',
            'max' => 'Cette image dépasse 20 Mo.',
            'dimensions' => 'L’image doit mesurer au moins 600 × 400 pixels.',
        ]);

        try {
            $media = $depot->deposer($request->file('image'), $request->user()?->id);
        } catch (RuntimeException) {
            return response()->json(['message' => 'Cette image n’a pas pu être lue. Essayez un autre fichier.', 'errors' => ['image' => ['Image illisible.']]], 422);
        }

        return response()->json($media->reference(), 201);
    }

    /** Les images sont publiques : leur nom aléatoire ne change jamais, elles se gardent un an en cache. */
    public function afficher(string $fichier): StreamedResponse
    {
        $chemin = Depot::DOSSIER.'/'.$fichier;
        abort_unless(Media::where('fichier', $fichier)->exists() && Storage::disk(Depot::DISQUE)->exists($chemin), 404);

        return Storage::disk(Depot::DISQUE)->response($chemin, null, [
            'Content-Type' => 'image/jpeg',
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
