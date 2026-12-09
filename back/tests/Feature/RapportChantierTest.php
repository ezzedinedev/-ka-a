<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RapportChantierTest extends TestCase
{
    use RefreshDatabase;

    public function test_le_rapport_est_reserve_aux_comptes_autorises_et_aux_chantiers_publies(): void
    {
        $chantier = Chantier::create(['nom' => 'Chantier de recette']);
        $url = '/api/v1/chantiers/'.$chantier->id.'/rapport';
        $this->getJson($url)->assertUnauthorized();
        $this->actingAs(User::factory()->create(['role' => 'direction']))->get($url)->assertNotFound();
        $chantier->publication = ['avancement' => 37];
        $chantier->save();

        foreach (['direction', 'administration', 'client', 'entreprise'] as $role) {
            $user = User::factory()->create(['role' => $role]);
            $this->actingAs($user);
            if (in_array($role, ['client', 'entreprise'], true)) {
                $this->get($url)->assertNotFound();
                $chantier->membres()->attach($user->id, ['role' => $role]);
            }
            $reponse = $this->get($url)->assertOk()
                ->assertHeader('Content-Type', 'application/pdf')
                ->assertDownload('rapport-chantier-'.$chantier->id.'.pdf');
            $this->assertStringStartsWith('%PDF-', $reponse->getContent());
        }
    }
}
