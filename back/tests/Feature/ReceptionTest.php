<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Demande;
use App\Models\Message;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ReceptionTest extends TestCase
{
    use RefreshDatabase;

    private const BASE = '/api/v1/administration/reception';

    private function message(): Message
    {
        return Message::forceCreate([
            'reference' => 'M-TEST', 'objet' => 'partenariat', 'nom' => 'Contact test',
            'email' => 'contact@example.test', 'message' => 'Texte du message',
            'accord_at' => now(), 'ip_empreinte' => 'prive',
        ]);
    }

    private function demande(): Demande
    {
        return Demande::forceCreate([
            'reference' => 'D-TEST', 'profil' => 'particulier', 'prestation' => 'architecture',
            'pays' => 'ci', 'description' => 'Description du projet', 'nom' => 'Demandeur test',
            'email' => 'demande@example.test', 'telephone' => '+2250700000000', 'accord_at' => now(),
        ]);
    }

    public function test_la_reception_exige_une_session_interne(): void
    {
        $this->getJson(self::BASE.'/messages')->assertUnauthorized();
        $message = $this->message();
        $demande = $this->demande();
        foreach ([Role::Client, Role::Entreprise] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            foreach (['messages' => $message, 'demandes' => $demande] as $collection => $element) {
                $chemin = self::BASE.'/'.$collection;
                $this->getJson($chemin)->assertForbidden();
                $this->getJson($chemin.'/'.$element->id)->assertForbidden();
                $this->patchJson($chemin.'/'.$element->id.'/traiter')->assertForbidden();
            }
        }
    }

    public function test_la_direction_et_l_administration_peuvent_lire_et_traiter_sans_perdre_le_message(): void
    {
        $message = $this->message();
        $chemin = self::BASE.'/messages';
        foreach ([Role::Administration, Role::Direction] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role]));
            $this->getJson($chemin)->assertOk()->assertJsonPath('elements.0.sujet', 'Un partenariat')
                ->assertJsonMissingPath('elements.0.email')->assertJsonPath('total', 1);
            $this->getJson($chemin.'/'.$message->id)->assertOk()
                ->assertJsonPath('texte', 'Texte du message')->assertJsonMissingPath('ip_empreinte');
            $this->patchJson($chemin.'/'.$message->id.'/traiter')->assertOk()->assertJsonPath('statut', 'traite');
        }
        $this->getJson($chemin.'?statut=nouveau')->assertOk()->assertJsonPath('total', 0);
        $this->getJson($chemin.'?statut=traite')->assertOk()->assertJsonPath('total', 1);
        $this->getJson($chemin.'?statut=invalide')->assertUnprocessable();
        $this->getJson($chemin.'?page=0')->assertUnprocessable();
        $this->assertSame('Texte du message', $message->fresh()->message);
    }

    public function test_une_piece_exige_la_session_interne_et_une_signature_valide_dans_le_temps(): void
    {
        Storage::fake('local');
        $demande = $this->demande();
        Storage::disk('local')->put('demandes/test/document.pdf', 'test');
        $demande->pieces()->create(['nom_origine' => 'Plan.pdf', 'mime' => 'application/pdf', 'taille' => 4, 'chemin' => 'demandes/test/document.pdf']);
        $this->actingAs(User::factory()->create(['role' => Role::Direction]));
        $chemin = self::BASE.'/demandes/'.$demande->id;
        $detail = $this->getJson($chemin)->assertOk()->assertJsonPath('pieces.0.nom', 'Plan.pdf')
            ->assertJsonMissingPath('pieces.0.chemin')->assertJsonPath('texte', 'Description du projet');
        $lien = $detail->json('pieces.0.lien');
        $this->get($lien)->assertDownload('Plan.pdf');
        $this->get(strtok($lien, '?'))->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => Role::Client]));
        $this->get($lien)->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => Role::Administration]));
        $this->travel(16)->minutes();
        $this->get($lien)->assertForbidden();
        $this->patchJson($chemin.'/traiter')->assertOk()->assertJsonPath('statut', 'traite');
    }
}
