<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentsChantierTest extends TestCase
{
    use RefreshDatabase;

    public function test_un_document_requiert_une_session_un_lien_valide_et_une_publication_pour_le_membre(): void
    {
        Storage::fake('local');
        $direction = User::factory()->create(['role' => 'direction']);
        $membre = User::factory()->create(['role' => 'client']);
        $tiers = User::factory()->create(['role' => 'entreprise']);
        $chantier = Chantier::create(['nom' => 'Chantier de recette']);
        $chantier->membres()->attach($membre, ['role' => 'client']);
        $url = '/api/v1/administration/chantiers/'.$chantier->id;
        $this->postJson($url.'/documents')->assertUnauthorized();
        $this->actingAs($membre)->postJson($url.'/documents')->assertForbidden();
        $this->actingAs($direction)->postJson($url.'/publication')->assertOk();
        $this->postJson($url.'/documents', ['fichier' => UploadedFile::fake()->create('plan.pdf', 5, 'application/pdf')])->assertCreated();
        $interne = $this->getJson('/api/v1/administration/chantiers')->assertOk()->assertJsonPath('chantiers.0.publication.nom', $chantier->nom);
        $lien = $interne->json('chantiers.0.documents.0.lien');
        $this->get($lien)->assertDownload('plan.pdf');
        $this->get(parse_url($lien, PHP_URL_PATH))->assertForbidden();
        $this->actingAs($membre)->get($lien)->assertNotFound();
        $this->getJson('/api/v1/portail/chantiers')->assertJsonCount(0, 'chantiers.0.publication.documents');
        $this->actingAs($direction)->postJson($url.'/publication')->assertOk();
        $this->assertArrayNotHasKey('lien', $chantier->fresh()->publication['documents'][0]);
        $this->assertNotEmpty($chantier->fresh()->publication['publie_le']);
        $publie = $this->actingAs($membre)->getJson('/api/v1/portail/chantiers')->json('chantiers.0.publication.documents.0.lien');
        $this->get($publie)->assertDownload('plan.pdf');
        $this->actingAs($tiers)->get($publie)->assertNotFound();
        $this->travel(16)->minutes();
        $this->actingAs($membre)->get($publie)->assertForbidden();
    }

    public function test_un_echec_en_base_ne_laisse_pas_de_fichier_prive_orphelin(): void
    {
        $disque = Storage::fake('local');
        $chantier = Chantier::create(['nom' => 'Recette']);
        DB::statement("CREATE TRIGGER simuler_echec BEFORE INSERT ON documents_chantier BEGIN SELECT RAISE(ABORT, 'échec de recette'); END");
        $this->actingAs(User::factory()->create(['role' => 'administration']))
            ->postJson('/api/v1/administration/chantiers/'.$chantier->id.'/documents', [
                'fichier' => UploadedFile::fake()->create('plan.pdf', 5, 'application/pdf'),
            ])->assertServerError();
        $this->assertSame([], $disque->allFiles());
        $this->assertDatabaseCount('documents_chantier', 0);
    }
}
