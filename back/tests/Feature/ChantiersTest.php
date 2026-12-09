<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ChantiersTest extends TestCase
{
    use RefreshDatabase;

    public function test_le_client_ne_consulte_que_les_publications_de_ses_chantiers(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $autre = User::factory()->create(['role' => 'client']);
        $id = DB::table('chantiers')->insertGetId(['nom' => 'Chantier A', 'publication' => json_encode(['avancement' => 25]), 'created_at' => now(), 'updated_at' => now()]);
        DB::table('chantier_membres')->insert(['chantier_id' => $id, 'user_id' => $client->id, 'role' => 'client']);

        $this->actingAs($client)->getJson('/api/v1/portail/chantiers')->assertOk()->assertJsonCount(1, 'chantiers')->assertJsonPath('chantiers.0.publication.avancement', 25);
        $this->actingAs($autre)->getJson('/api/v1/portail/chantiers')->assertOk()->assertJsonCount(0, 'chantiers');
    }

    public function test_entreprise_depose_une_observation_et_seule_la_direction_publie(): void
    {
        $entreprise = User::factory()->create(['role' => 'entreprise']);
        $administration = User::factory()->create(['role' => 'administration']);
        $direction = User::factory()->create(['role' => 'direction']);
        $id = DB::table('chantiers')->insertGetId(['nom' => 'Chantier B', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('chantier_membres')->insert(['chantier_id' => $id, 'user_id' => $entreprise->id, 'role' => 'entreprise']);

        $this->actingAs($entreprise)->postJson("/api/v1/portail/chantiers/$id/observations", ['texte' => 'Observation'])->assertCreated();
        $this->actingAs($administration)->postJson("/api/v1/administration/chantiers/$id/publication")->assertForbidden();
        $this->actingAs($direction)->postJson("/api/v1/administration/chantiers/$id/publication")->assertOk();
    }

    public function test_administration_enregistre_le_plan_et_les_poids_doivent_totaliser_cent(): void
    {
        $chantier = Chantier::create(['nom' => 'Chantier C']);
        $visite = $chantier->visites()->create(['date' => '2026-12-01', 'effectif' => 4, 'compte_rendu' => 'Coulage de la dalle.']);
        $admin = User::factory()->create(['role' => 'administration']);
        $url = "/api/v1/administration/chantiers/{$chantier->id}";

        $this->actingAs($admin)->putJson($url, [
            'lots' => [['nom' => 'Structure', 'poids' => 70, 'avancement' => 40], ['nom' => 'Finitions', 'poids' => 30, 'avancement' => 0]],
            'taches' => [['nom' => 'Structure', 'debut' => '2026-11-02', 'fin' => '2026-12-20', 'avancement' => 40]],
        ])->assertOk();
        $this->assertDatabaseCount('lots', 2);
        $this->assertModelExists($visite);

        $this->putJson($url, ['lots' => [['nom' => 'Structure', 'poids' => 60, 'avancement' => 40]]])
            ->assertUnprocessable()->assertJsonValidationErrors('lots');
        $this->putJson($url, ['taches' => [['nom' => 'Gros œuvre', 'debut' => '2026-12-20', 'fin' => '2026-12-01', 'avancement' => 0]]])
            ->assertUnprocessable()->assertJsonValidationErrors('taches.0.fin');
        $this->assertDatabaseCount('lots', 2);
    }

    public function test_le_portail_distingue_un_chantier_pas_encore_publie(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $chantier = Chantier::create(['nom' => 'Villa en cours']);
        $chantier->membres()->attach($client, ['role' => 'client']);

        $this->actingAs($client)->getJson('/api/v1/portail/chantiers')
            ->assertOk()->assertJsonPath('chantiers.0.nom', 'Villa en cours')->assertJsonPath('chantiers.0.publication', null);
    }

    public function test_les_changements_non_publies_sont_signales_a_l_equipe(): void
    {
        $direction = User::factory()->create(['role' => 'direction']);
        $chantier = Chantier::create(['nom' => 'Chantier D']);
        $liste = '/api/v1/administration/chantiers';

        $this->actingAs($direction)->getJson($liste)->assertJsonPath('chantiers.0.changements_non_publies', true);
        $this->travel(1)->minutes();
        $this->postJson("$liste/{$chantier->id}/publication")->assertOk()->assertJsonPath('publication.avancement', 0);
        $this->getJson($liste)->assertJsonPath('chantiers.0.changements_non_publies', false);
        $this->travel(1)->minutes();
        $this->postJson("$liste/{$chantier->id}/visites", ['date' => now()->toDateString(), 'effectif' => 3, 'compte_rendu' => 'Réception des fourreaux.'])->assertCreated();
        $this->getJson($liste)->assertJsonPath('chantiers.0.changements_non_publies', true);
    }
}
