<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VisitesChantierTest extends TestCase
{
    use RefreshDatabase;

    private function visite(): array
    {
        return ['date' => '2026-12-04', 'effectif' => 12, 'compte_rendu' => 'Ferraillage des poteaux du rez-de-chaussée.'];
    }

    public function test_une_visite_s_ajoute_se_corrige_et_se_retire_seule(): void
    {
        $this->travelTo('2026-12-09 10:00');
        $chantier = Chantier::create(['nom' => 'Chantier E']);
        $autre = $chantier->visites()->create(['date' => '2026-12-01', 'effectif' => 5, 'compte_rendu' => 'Implantation.']);
        $url = "/api/v1/administration/chantiers/{$chantier->id}/visites";
        $this->actingAs(User::factory()->create(['role' => 'administration']));

        $id = $this->postJson($url, $this->visite())->assertCreated()->assertJsonPath('visite.effectif', 12)->json('visite.id');
        $this->putJson("$url/$id", [...$this->visite(), 'effectif' => 14])->assertOk()->assertJsonPath('visite.effectif', 14);
        $this->deleteJson("$url/$id")->assertNoContent();

        $this->assertDatabaseMissing('visites', ['id' => $id]);
        $this->assertModelExists($autre);
    }

    public function test_une_visite_est_validee_et_reste_dans_son_chantier(): void
    {
        $this->travelTo('2026-12-09 10:00');
        $chantier = Chantier::create(['nom' => 'Chantier F']);
        $ailleurs = Chantier::create(['nom' => 'Chantier G'])->visites()->create(['date' => '2026-12-01', 'effectif' => 1, 'compte_rendu' => 'Autre chantier.']);
        $url = "/api/v1/administration/chantiers/{$chantier->id}/visites";
        $this->actingAs(User::factory()->create(['role' => 'direction']));

        $this->postJson($url, [...$this->visite(), 'date' => '2026-12-31'])->assertUnprocessable()->assertJsonValidationErrors('date');
        $this->postJson($url, [...$this->visite(), 'compte_rendu' => ''])->assertUnprocessable()->assertJsonValidationErrors('compte_rendu');
        $this->deleteJson("$url/{$ailleurs->id}")->assertNotFound();
        $this->assertModelExists($ailleurs);
    }

    public function test_un_compte_externe_ne_touche_pas_aux_visites(): void
    {
        $chantier = Chantier::create(['nom' => 'Chantier H']);
        $client = User::factory()->create(['role' => 'client']);
        $chantier->membres()->attach($client, ['role' => 'client']);

        $this->postJson("/api/v1/administration/chantiers/{$chantier->id}/visites", $this->visite())->assertUnauthorized();
        $this->actingAs($client)->postJson("/api/v1/administration/chantiers/{$chantier->id}/visites", $this->visite())->assertForbidden();
    }
}
