<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AffectationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_creation_retrait_et_refus_des_comptes_internes(): void
    {
        $url = '/api/v1/administration/chantiers';
        $client = User::factory()->create(['role' => 'client']);
        $direction = User::factory()->create(['role' => 'direction']);
        $this->actingAs($client)->postJson($url, ['nom' => 'Essai'])->assertForbidden();
        $this->actingAs($direction)->postJson($url, ['nom' => 'Essai', 'membres' => [$direction->id]])->assertUnprocessable();
        $id = $this->postJson($url, ['nom' => 'Essai', 'membres' => [$client->id]])->assertCreated()->json('id');
        $this->assertDatabaseHas('chantier_membres', ['chantier_id' => $id, 'user_id' => $client->id, 'role' => 'client']);
        $this->putJson("$url/$id/membres", ['membres' => []])->assertNoContent();
        $this->assertDatabaseCount('chantier_membres', 0);
    }
}
