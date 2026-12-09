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
        $this->putJson(self::URL.'/'.self::CLE, ['version' => 0, 'titre' => '', 'texte' => '', 'couverture' => 3])
            ->assertUnprocessable()->assertJsonValidationErrors(['titre', 'texte', 'couverture']);
        $this->putJson(self::URL.'/inconnu', ['version' => 0, ...self::TEXTE])->assertNotFound();
    }
}
