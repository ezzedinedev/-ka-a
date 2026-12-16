<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContenusTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/administration/contenus';

    private const CLE = 'villas-contemporaines';

    private const TEXTE = ['titre' => 'Titre relu', 'texte' => 'Description relue.', 'couverture' => 2];

    public function test_les_brouillons_restent_prives_et_la_direction_publie_la_revision_relue(): void
    {
        $url = self::URL.'/'.self::CLE;
        $this->getJson(self::URL)->assertUnauthorized();
        $this->actingAs(User::factory()->create(['role' => 'administration']));
        $this->putJson($url, ['version' => 0, ...self::TEXTE])->assertOk()->assertJsonPath('version', 1);
        $this->getJson('/api/v1/contenus')->assertJsonMissing(['titre' => 'Titre relu']);
        $this->postJson($url.'/publication', ['version' => 1])->assertForbidden();
        $this->putJson($url, ['version' => 0, ...self::TEXTE])->assertConflict();
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $this->postJson($url.'/publication', ['version' => 0])->assertConflict();
        $this->postJson($url.'/publication', ['version' => 1])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonPath('contenus.'.self::CLE.'.titre', 'Titre relu');
        $this->putJson($url, ['version' => 2, ...self::TEXTE, 'titre' => 'Brouillon suivant'])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonMissing(['titre' => 'Brouillon suivant']);
    }

    public function test_le_regard_sur_epp_reste_prive_jusqua_la_validation_de_la_direction(): void
    {
        $url = self::URL.'/regard-epp';
        $this->actingAs(User::factory()->create(['role' => 'administration']));
        $this->putJson($url, ['version' => 0, 'texte' => ' '])->assertUnprocessable()->assertJsonValidationErrors('texte');
        $this->putJson($url, ['version' => 0, 'texte' => 'Commentaire de test'])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonMissingPath('contenus.regard-epp');
        $this->postJson($url.'/publication', ['version' => 1])->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $this->postJson($url.'/publication', ['version' => 1])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonPath('contenus.regard-epp.texte', 'Commentaire de test');
    }

    public function test_les_portails_ne_peuvent_ni_lire_ni_modifier_les_brouillons(): void
    {
        foreach (['client', 'entreprise'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            $this->getJson(self::URL)->assertForbidden();
            $this->putJson(self::URL.'/'.self::CLE, ['version' => 0, ...self::TEXTE])->assertForbidden();
            $this->postJson(self::URL.'/'.self::CLE.'/publication', ['version' => 0])->assertForbidden();
        }
    }

    public function test_le_serveur_verifie_la_photo_le_texte_et_le_contenu_cible(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $this->putJson(self::URL.'/'.self::CLE, ['version' => 0, 'titre' => '', 'texte' => '', 'couverture' => 99])
            ->assertUnprocessable()->assertJsonValidationErrors(['titre', 'texte', 'couverture']);
        $this->putJson(self::URL.'/inconnu', ['version' => 0, ...self::TEXTE])->assertNotFound();
        $this->postJson(self::URL.'/inconnu/publication', ['version' => 0])->assertNotFound();
    }

    public function test_chaque_rubrique_du_registre_se_modifie_meme_sans_ligne_prealable(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $this->putJson(self::URL.'/hotel-akwaba', ['version' => 0, ...self::TEXTE, 'recit' => ['Premier paragraphe.', 'Second.']])->assertOk();
        $this->postJson(self::URL.'/hotel-akwaba/publication', ['version' => 1])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonPath('contenus.hotel-akwaba.recit.1', 'Second.');
    }

    public function test_les_coordonnees_sont_verifiees_et_les_champs_inconnus_ignores(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'administration']));
        $url = self::URL.'/coordonnees';
        $this->putJson($url, ['version' => 0, 'telephone' => 'appelez-nous', 'whatsapp' => '+225 07', 'courriel' => 'pas-une-adresse', 'slogan' => 'Devise'])
            ->assertUnprocessable()->assertJsonValidationErrors(['telephone', 'whatsapp', 'courriel']);
        $valides = ['telephone' => '+225 07 11 93 72 17', 'whatsapp' => '+225 07 11 93 72 17', 'courriel' => 'info@kaiadeveloppement.com', 'slogan' => 'Devise'];
        $this->putJson($url, ['version' => 0, ...$valides, 'script' => '<script>'])->assertOk();
        $brouillon = $this->getJson(self::URL)->assertOk()->json('contenus.coordonnees.brouillon');
        $this->assertSame($valides, $brouillon);
    }

    public function test_le_mot_du_pdg_est_une_liste_de_paragraphes(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $base = ['version' => 0, 'nomComplet' => 'Nom', 'fonction' => 'Fonction', 'ordre' => 'Ordre', 'domaines' => ['Architecture'], 'courriel' => 'a@b.com', 'telephones' => ['+226 75 54 78 38']];
        $this->putJson(self::URL.'/directeur', [...$base, 'mot' => 'un seul texte'])->assertUnprocessable()->assertJsonValidationErrors(['mot']);
        $this->putJson(self::URL.'/directeur', [...$base, 'mot' => []])->assertUnprocessable()->assertJsonValidationErrors(['mot']);
        $this->putJson(self::URL.'/directeur', [...$base, 'mot' => ['Un.', 'Deux.']])->assertOk();
    }

    public function test_le_tableau_de_bord_recoit_la_forme_des_rubriques(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'administration']));
        $this->getJson(self::URL)->assertOk()
            ->assertJsonPath('rubriques.coordonnees.champs.courriel.type', 'courriel')
            ->assertJsonPath('rubriques.expertise-architecture.champs.domaines.type', 'liste')
            ->assertJsonPath('peut_publier', false);
    }
}
