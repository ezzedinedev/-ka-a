<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediasEtProjetsTest extends TestCase
{
    use RefreshDatabase;

    private const CONTENUS = '/api/v1/administration/contenus';

    private const MEDIAS = '/api/v1/administration/medias';

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    private function deposer(): array
    {
        return $this->postJson(self::MEDIAS, ['image' => UploadedFile::fake()->image('chantier.jpg', 1600, 1000)])->assertCreated()->json();
    }

    public function test_une_image_deposee_est_reencodee_et_servie_publiquement(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'administration']));
        $media = $this->deposer();

        $this->assertMatchesRegularExpression('/^[0-9a-f-]{36}\.jpg$/', $media['fichier']);
        $this->assertSame([1600, 1000], [$media['largeur'], $media['hauteur']]);
        $this->assertStringStartsWith('data:image/jpeg;base64,', $media['flou']);
        Storage::disk('local')->assertExists('medias/'.$media['fichier']);

        $this->get('/api/v1/medias/'.$media['fichier'])->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->get('/api/v1/medias/00000000-0000-0000-0000-000000000000.jpg')->assertNotFound();
    }

    public function test_le_depot_refuse_les_fichiers_qui_ne_sont_pas_des_images_valables(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $this->postJson(self::MEDIAS, ['image' => UploadedFile::fake()->create('plan.pdf', 100, 'application/pdf')])->assertUnprocessable()->assertJsonValidationErrors('image');
        $this->postJson(self::MEDIAS, ['image' => UploadedFile::fake()->image('petite.jpg', 300, 200)])->assertUnprocessable()->assertJsonValidationErrors('image');
    }

    public function test_seuls_l_administration_et_la_direction_deposent_des_images(): void
    {
        $this->postJson(self::MEDIAS, ['image' => UploadedFile::fake()->image('a.jpg', 1600, 1000)])->assertUnauthorized();
        $this->actingAs(User::factory()->create(['role' => 'client']));
        $this->postJson(self::MEDIAS, ['image' => UploadedFile::fake()->image('a.jpg', 1600, 1000)])->assertForbidden();
    }

    public function test_un_contenu_ne_cite_que_des_images_deposees_dont_le_serveur_fixe_les_dimensions(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'direction']));
        $media = $this->deposer();
        $base = ['version' => 0, 'titre' => 'Villa', 'texte' => 'Description.', 'couverture' => 0];

        $this->putJson(self::CONTENUS.'/villa-piscine', [...$base, 'ajouts' => [['fichier' => '11111111-1111-1111-1111-111111111111.jpg', 'alt' => 'Façade']]])
            ->assertUnprocessable()->assertJsonValidationErrors('ajouts.0.fichier');
        $this->putJson(self::CONTENUS.'/villa-piscine', [...$base, 'ajouts' => [['fichier' => $media['fichier'], 'alt' => '']]])
            ->assertUnprocessable()->assertJsonValidationErrors('ajouts.0.alt');
        $this->putJson(self::CONTENUS.'/villa-piscine', [...$base, 'ajouts' => [['fichier' => $media['fichier'], 'alt' => 'Façade', 'largeur' => 9, 'flou' => 'x']]])->assertOk();

        $ajout = $this->getJson(self::CONTENUS)->json('contenus.villa-piscine.brouillon.ajouts.0');
        $this->assertSame([$media['fichier'], 1600, 'Façade', $media['flou']], [$ajout['fichier'], $ajout['largeur'], $ajout['alt'], $ajout['flou']]);
    }

    public function test_un_projet_ajoute_se_cree_se_remplit_se_publie_puis_se_retire(): void
    {
        $administration = User::factory()->create(['role' => 'administration']);
        $direction = User::factory()->create(['role' => 'direction']);
        $this->actingAs($administration);

        $cle = $this->postJson(self::CONTENUS.'/projets', ['titre' => 'Villa à Cocody'])->assertCreated()->assertJsonPath('version', 1)->json('cle');
        $this->assertSame('ajout-villa-a-cocody', $cle);
        $this->assertSame('ajout-villa-a-cocody-2', $this->postJson(self::CONTENUS.'/projets', ['titre' => 'Villa à Cocody'])->json('cle'));
        $this->postJson(self::CONTENUS.'/projets', ['titre' => 'ursa'])->assertCreated()->assertJsonPath('cle', 'ajout-ursa-2');
        $this->getJson(self::CONTENUS)->assertJsonPath('rubriques.'.$cle.'.champs.vues.type', 'images');

        $media = $this->deposer();
        $projet = [
            'version' => 1, 'titre' => 'Villa à Cocody', 'categorie' => 'Villa', 'famille' => 'habitat', 'etat' => 'Réalisé', 'nature' => 'photos',
            'pays' => 'Côte d’Ivoire', 'lieu' => 'Cocody, Abidjan', 'texte' => 'Une villa livrée.', 'vues' => [['fichier' => $media['fichier'], 'alt' => 'La façade', 'nom' => 'Façade']],
        ];
        $this->putJson(self::CONTENUS.'/'.$cle, [...$projet, 'famille' => 'inventee'])->assertUnprocessable()->assertJsonValidationErrors('famille');
        $this->putJson(self::CONTENUS.'/'.$cle, $projet)->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonMissingPath('contenus.'.$cle);

        $this->deleteJson(self::CONTENUS.'/'.$cle)->assertForbidden();
        $this->actingAs($direction);
        $this->postJson(self::CONTENUS.'/'.$cle.'/publication', ['version' => 2])->assertOk();
        $this->getJson('/api/v1/contenus')->assertJsonPath('contenus.'.$cle.'.vues.0.largeur', 1600);

        $this->deleteJson(self::CONTENUS.'/'.$cle)->assertNoContent();
        $this->getJson('/api/v1/contenus')->assertJsonMissingPath('contenus.'.$cle);
        $this->putJson(self::CONTENUS.'/'.$cle, $projet)->assertNotFound();
        $this->deleteJson(self::CONTENUS.'/ursa')->assertMethodNotAllowed();
    }
}
