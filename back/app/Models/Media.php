<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Une image déposée depuis le tableau de bord : son fichier réencodé, ses dimensions et son aperçu flou. */
class Media extends Model
{
    protected $table = 'medias';

    protected $fillable = ['fichier', 'largeur', 'hauteur', 'flou', 'poids', 'depose_par'];

    protected function casts(): array
    {
        return ['largeur' => 'integer', 'hauteur' => 'integer', 'poids' => 'integer'];
    }

    /** Ce qu'un contenu retient de l'image : de quoi l'afficher sans la relire. */
    public function reference(): array
    {
        return ['fichier' => $this->fichier, 'largeur' => $this->largeur, 'hauteur' => $this->hauteur, 'flou' => $this->flou];
    }
}
