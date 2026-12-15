<?php

namespace App\Medias;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Dépose une image : elle est décodée puis réencodée en JPEG (ce qui retire toutes ses métadonnées,
 * position GPS comprise), redressée selon son orientation, ramenée à 2 560 px de large au plus et
 * rangée sous un nom aléatoire sur le disque privé. Un aperçu flou de 16 px l'accompagne, pour
 * l'affichage pendant le chargement. Le fichier d'origine n'est jamais conservé.
 */
final class Depot
{
    public const DISQUE = 'local';

    public const DOSSIER = 'medias';

    private const LARGEUR_MAX = 2560;

    public function deposer(UploadedFile $fichier, ?int $auteur): Media
    {
        $chemin = $fichier->getRealPath();
        $source = match ($fichier->getMimeType()) {
            'image/jpeg' => @imagecreatefromjpeg($chemin),
            'image/png' => @imagecreatefrompng($chemin),
            'image/webp' => @imagecreatefromwebp($chemin),
            default => false,
        };
        if ($source === false) {
            throw new RuntimeException('Image illisible.');
        }

        $image = $this->redresser($source, $fichier);
        $image = $this->reduire($image, self::LARGEUR_MAX);
        $largeur = imagesx($image);
        $hauteur = imagesy($image);

        $nom = Str::uuid()->toString().'.jpg';
        $contenu = $this->jpeg($image, 84);
        Storage::disk(self::DISQUE)->put(self::DOSSIER.'/'.$nom, $contenu);
        $flou = 'data:image/jpeg;base64,'.base64_encode($this->jpeg($this->reduire($image, 16), 60));
        imagedestroy($image);

        return Media::create([
            'fichier' => $nom,
            'largeur' => $largeur,
            'hauteur' => $hauteur,
            'flou' => $flou,
            'poids' => strlen($contenu),
            'depose_par' => $auteur,
        ]);
    }

    /** Les photos de téléphone portent leur sens dans l'EXIF, qui disparaît au réencodage. */
    private function redresser(\GdImage $image, UploadedFile $fichier): \GdImage
    {
        if ($fichier->getMimeType() !== 'image/jpeg' || ! function_exists('exif_read_data')) {
            return $image;
        }
        $orientation = (int) (@exif_read_data($fichier->getRealPath())['Orientation'] ?? 1);
        $angle = [3 => 180, 6 => -90, 8 => 90][$orientation] ?? 0;

        return $angle === 0 ? $image : imagerotate($image, $angle, 0);
    }

    private function reduire(\GdImage $image, int $largeurMax): \GdImage
    {
        $largeur = imagesx($image);
        if ($largeur <= $largeurMax) {
            return $image;
        }
        $hauteur = (int) max(1, round(imagesy($image) * $largeurMax / $largeur));
        $copie = imagecreatetruecolor($largeurMax, $hauteur);
        imagefill($copie, 0, 0, imagecolorallocate($copie, 255, 255, 255));
        imagecopyresampled($copie, $image, 0, 0, 0, 0, $largeurMax, $hauteur, $largeur, imagesy($image));

        return $copie;
    }

    private function jpeg(\GdImage $image, int $qualite): string
    {
        // Le blanc sous la transparence éventuelle d'un PNG ou d'un WebP.
        $fond = imagecreatetruecolor(imagesx($image), imagesy($image));
        imagefill($fond, 0, 0, imagecolorallocate($fond, 255, 255, 255));
        imagecopy($fond, $image, 0, 0, 0, 0, imagesx($image), imagesy($image));
        imageinterlace($fond, true);
        ob_start();
        imagejpeg($fond, null, $qualite);
        imagedestroy($fond);

        return (string) ob_get_clean();
    }
}
