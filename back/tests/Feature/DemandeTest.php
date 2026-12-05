<?php

namespace Tests\Feature;

use App\Mail\NouvelleDemande;
use App\Models\Demande;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Demande de prestation envoyée par la page « Parlons de votre projet » du site public.
 * Les noms de champs sont ceux que le front envoie (front/src/features/demande/formulaire.tsx).
 */
class DemandeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Mail::fake();
        config(['kaia.notification' => 'demandes@kaia.test']);
    }

    /**
     * Storage::fake remplace les liens signés par des liens factices. Pour vérifier les vrais,
     * on garde le vrai disque privé, déplacé dans un dossier de test vidé à la fin.
     */
    private function disquePriveReel(): void
    {
        $racine = storage_path('framework/testing/disks/local-signe');
        config(['filesystems.disks.local.root' => $racine]);
        Storage::forgetDisk('local');
        $this->beforeApplicationDestroyed(fn () => (new Filesystem)->deleteDirectory($racine));
    }

    /** @return array<string, mixed> */
    private function demande(array $autres = []): array
    {
        return array_merge([
            'profil' => 'particulier',
            'prestation' => 'architecture',
            'type_projet' => 'residentiel',
            'pays' => 'ci',
            'ville' => 'Abidjan',
            'surface' => '450',
            'delai' => '6-mois',
            'budget' => '150000000',
            'avancement' => ['terrain', 'financement'],
            'description' => 'Une maison familiale à étage sur un terrain de 450 m², avec un jardin.',
            'nom' => 'Awa Traoré',
            'organisation' => '',
            'telephone' => '+225 07 11 22 33 44',
            'email' => 'awa@example.com',
            'contact_prefere' => 'whatsapp',
            'creneau' => 'matin',
            'accord' => '1',
            'site_web' => '',
        ], $autres);
    }

    public function test_une_demande_complete_est_enregistree_avec_ses_pieces_et_signalee(): void
    {
        $plan = UploadedFile::fake()->create('plan du terrain.pdf', 800, 'application/pdf');

        $reponse = $this->post('/api/v1/demandes', $this->demande(['pieces' => [$plan]]), ['Accept' => 'application/json']);

        $reponse->assertCreated()->assertJsonStructure(['message', 'reference']);
        $demande = Demande::with('pieces')->sole();
        $this->assertSame($reponse->json('reference'), $demande->reference);
        $this->assertSame('architecture', $demande->prestation->value);
        $this->assertSame(['terrain', 'financement'], $demande->avancement);
        $this->assertSame(150000000, $demande->budget);
        $this->assertNotNull($demande->accord_at);
        $this->assertNotNull($demande->ip_empreinte);

        $piece = $demande->pieces->sole();
        $this->assertSame('plan du terrain.pdf', $piece->nom_origine);
        Storage::disk('local')->assertExists($piece->chemin);
        $this->assertStringStartsWith("demandes/{$demande->reference}/", $piece->chemin);

        Mail::assertSent(NouvelleDemande::class, fn (NouvelleDemande $m) => $m->hasTo('demandes@kaia.test') && $m->hasReplyTo('awa@example.com'));
    }

    public function test_le_courriel_presente_la_demande_et_un_lien_signe_vers_chaque_document(): void
    {
        $this->disquePriveReel();
        $this->post('/api/v1/demandes', $this->demande(['pieces' => [UploadedFile::fake()->image('terrain.jpg')]]), ['Accept' => 'application/json'])
            ->assertCreated();
        $demande = Demande::with('pieces')->sole();

        $html = (new NouvelleDemande($demande))->render();

        $this->assertStringContainsString($demande->reference, $html);
        $this->assertStringContainsString('Une maison familiale à étage', $html);
        $this->assertStringContainsString('150 000 000 FCFA', $html);
        $this->assertStringContainsString('Terrain disponible, Financement réuni', $html);
        $this->assertMatchesRegularExpression('#/fichiers/demandes/[^"]+signature=#', $html);
    }

    public function test_un_document_ne_s_ouvre_qu_avec_un_lien_signe(): void
    {
        $this->disquePriveReel();
        Storage::disk('local')->put('demandes/D-TEST/plan.pdf', '%PDF-1.4');

        $this->get('/fichiers/demandes/D-TEST/plan.pdf')->assertForbidden();
        $this->get(Storage::disk('local')->temporaryUrl('demandes/D-TEST/plan.pdf', now()->addHour()))->assertOk();
    }

    public function test_les_champs_obligatoires_sont_signales_en_francais(): void
    {
        $this->postJson('/api/v1/demandes', ['site_web' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['profil', 'prestation', 'pays', 'description', 'nom', 'telephone', 'email', 'accord'])
            ->assertJsonPath('errors.profil.0', 'Dites-nous qui vous êtes.')
            ->assertJsonPath('errors.accord.0', 'Votre accord est nécessaire pour que KAÏA puisse vous répondre.');

        $this->assertDatabaseCount('demandes', 0);
        Mail::assertNothingSent();
    }

    public function test_une_valeur_hors_des_listes_est_refusee(): void
    {
        $this->postJson('/api/v1/demandes', $this->demande(['prestation' => 'autre-chose', 'avancement' => ['inconnu']]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['prestation', 'avancement.0']);
    }

    public function test_un_numero_de_telephone_mal_forme_est_refuse(): void
    {
        $this->postJson('/api/v1/demandes', $this->demande(['telephone' => '07 11']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['telephone']);
    }

    public function test_un_fichier_d_un_type_non_autorise_est_refuse(): void
    {
        $programme = UploadedFile::fake()->create('facture.exe', 20, 'application/x-msdownload');

        $this->post('/api/v1/demandes', $this->demande(['pieces' => [$programme]]), ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['pieces.0']);

        $this->assertDatabaseCount('demandes', 0);
    }

    public function test_un_fichier_de_plus_de_dix_mo_est_refuse(): void
    {
        $lourd = UploadedFile::fake()->create('plans.pdf', 10 * 1024 + 1, 'application/pdf');

        $this->post('/api/v1/demandes', $this->demande(['pieces' => [$lourd]]), ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['pieces.0']);
    }

    public function test_plus_de_cinq_pieces_sont_refusees(): void
    {
        $pieces = array_map(fn ($i) => UploadedFile::fake()->image("vue-$i.jpg"), range(1, 6));

        $this->post('/api/v1/demandes', $this->demande(['pieces' => $pieces]), ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['pieces']);
    }

    public function test_le_pot_de_miel_repond_comme_d_habitude_mais_n_enregistre_rien(): void
    {
        $this->postJson('/api/v1/demandes', $this->demande(['site_web' => 'https://spam.example']))
            ->assertCreated();

        $this->assertDatabaseCount('demandes', 0);
        Mail::assertNothingSent();
    }

    public function test_les_envois_repetes_sont_freines(): void
    {
        foreach (range(1, 3) as $i) {
            $this->postJson('/api/v1/demandes', $this->demande())->assertCreated();
        }

        $this->postJson('/api/v1/demandes', $this->demande())->assertTooManyRequests();
        $this->assertDatabaseCount('demandes', 3);
    }

    public function test_un_echec_d_envoi_du_courriel_ne_perd_pas_la_demande(): void
    {
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP indisponible'));

        $this->postJson('/api/v1/demandes', $this->demande())->assertCreated();

        $this->assertDatabaseCount('demandes', 1);
    }

    public function test_le_site_public_est_autorise_par_cors(): void
    {
        config(['cors.allowed_origins' => ['https://www.kaia.test']]);

        $this->call('OPTIONS', '/api/v1/demandes', server: [
            'HTTP_ORIGIN' => 'https://www.kaia.test',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ])->assertHeader('Access-Control-Allow-Origin', 'https://www.kaia.test');
    }

    public function test_un_autre_site_n_est_pas_autorise_par_cors(): void
    {
        config(['cors.allowed_origins' => ['https://www.kaia.test']]);

        // Avec une seule origine permise, l'en-tête la nomme toujours : le navigateur refuse alors l'autre site.
        $origine = $this->call('OPTIONS', '/api/v1/demandes', server: [
            'HTTP_ORIGIN' => 'https://pirate.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ])->headers->get('Access-Control-Allow-Origin');

        $this->assertNotSame('https://pirate.example', $origine);
        $this->assertNotSame('*', $origine);
    }
}
