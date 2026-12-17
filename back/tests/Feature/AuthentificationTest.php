<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AuthentificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_session_par_cookie_et_deconnexion(): void
    {
        $user = User::factory()->create(['role' => Role::Entreprise]);

        $this->getJson('/sanctum/csrf-cookie')->assertNoContent()->assertCookie('XSRF-TOKEN');
        $this->getJson('/api/v1/session')->assertExactJson(['utilisateur' => null]);
        $this->postJson('/api/v1/session', ['email' => strtoupper($user->email), 'password' => 'password'])
            ->assertOk()->assertExactJson(['utilisateur' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => 'entreprise']]);
        $this->getJson('/api/v1/session')->assertJsonPath('utilisateur.role', 'entreprise');
        $this->deleteJson('/api/v1/session')->assertNoContent();
        $this->assertGuest('web');
    }

    public function test_echecs_de_connexion_generiques_et_freines(): void
    {
        $user = User::factory()->create();
        $erreur = $this->postJson('/api/v1/session', ['email' => $user->email, 'password' => 'incorrect'])
            ->assertUnprocessable()->json('errors.email');
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/session', ['email' => 'inconnu@example.test', 'password' => 'incorrect'])
                ->assertUnprocessable()->assertJsonPath('errors.email', $erreur);
        }
        $this->postJson('/api/v1/session', ['email' => 'inconnu@example.test', 'password' => 'incorrect'])->assertTooManyRequests();
    }

    public function test_un_compte_est_freine_meme_quand_les_essais_viennent_de_plusieurs_adresses_ip(): void
    {
        $journal = storage_path('logs/securite-test-'.uniqid().'.log');
        config(['logging.channels.securite' => ['driver' => 'single', 'path' => $journal, 'level' => 'info']]);
        $user = User::factory()->create();

        for ($i = 0; $i < 20; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.'.intdiv($i, 5)])
                ->postJson('/api/v1/session', ['email' => $user->email, 'password' => 'incorrect'])->assertUnprocessable();
        }
        $this->withServerVariables(['REMOTE_ADDR' => '10.0.1.1'])
            ->postJson('/api/v1/session', ['email' => $user->email, 'password' => 'incorrect'])->assertTooManyRequests();
        // Un autre compte depuis une autre adresse n'est pas touché.
        $autre = User::factory()->create();
        $this->withServerVariables(['REMOTE_ADDR' => '10.0.2.1'])
            ->postJson('/api/v1/session', ['email' => $autre->email, 'password' => 'password'])->assertOk();

        $lignes = file_get_contents($journal);
        unlink($journal);
        $this->assertSame(20, substr_count($lignes, 'connexion refusée'));
        $this->assertStringContainsString('blocage', $lignes);
        $this->assertStringContainsString('"ip":"10.0.1.1"', $lignes);
        $this->assertStringContainsString('connexion {"utilisateur":'.$autre->id, $lignes);
        $this->assertStringNotContainsString('incorrect', $lignes);
    }

    public function test_reinitialisation_est_discrete_et_le_jeton_est_a_usage_unique(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $message = $this->postJson('/api/v1/mot-de-passe/oublie', ['email' => 'inconnu@example.test'])->assertOk()->json();
        $this->postJson('/api/v1/mot-de-passe/oublie', ['email' => $user->email])->assertOk()->assertExactJson($message);
        $token = Notification::sent($user, ResetPassword::class)->sole()->token;
        $donnees = ['email' => $user->email, 'token' => $token, 'password' => 'court', 'password_confirmation' => 'court'];
        $this->postJson('/api/v1/mot-de-passe/reinitialiser', $donnees)->assertUnprocessable()->assertJsonValidationErrors('password');
        $donnees['password'] = $donnees['password_confirmation'] = 'Nouvelle!Phrase42';
        $this->postJson('/api/v1/mot-de-passe/reinitialiser', $donnees)->assertOk();
        $this->assertTrue(Hash::check($donnees['password'], $user->fresh()->password));
        $this->postJson('/api/v1/mot-de-passe/reinitialiser', $donnees)->assertUnprocessable()->assertJsonValidationErrors('token');
    }

    public function test_lien_expire_et_lien_du_courriel_pointe_vers_le_site_configure(): void
    {
        Notification::fake();
        config(['kaia.url_front' => 'https://portail.example.test']);
        $user = User::factory()->create();
        $this->postJson('/api/v1/mot-de-passe/oublie', ['email' => $user->email])->assertOk();
        $notification = Notification::sent($user, ResetPassword::class)->sole();
        $courriel = $notification->toMail($user);
        $this->assertStringStartsWith('https://portail.example.test/espace-client/reinitialiser?', $courriel->actionUrl);
        $this->travel(61)->minutes();
        $this->assertFalse(Password::tokenExists($user, $notification->token));
    }

    public static function rolesCreation(): array
    {
        return [
            ['direction', 'direction', 201],
            ['administration', 'client', 201],
            ['administration', 'entreprise', 201],
            ['administration', 'direction', 403],
            ['entreprise', 'client', 403],
            ['client', 'entreprise', 403],
        ];
    }

    #[DataProvider('rolesCreation')]
    public function test_seuls_les_comptes_internes_peuvent_creer_des_acces(string $role, string $roleCible, int $statut): void
    {
        Notification::fake();
        $this->actingAs(User::factory()->create(['role' => $role]));
        $this->postJson('/api/v1/administration/comptes', ['name' => 'Test', 'email' => 'compte@example.test', 'role' => $roleCible])
            ->assertStatus($statut);
        if ($statut === 201) {
            $user = User::whereEmail('compte@example.test')->sole();
            $this->assertSame($roleCible, $user->role->value);
            Notification::assertSentTo($user, ResetPassword::class);
        } else {
            $this->assertDatabaseMissing('users', ['email' => 'compte@example.test']);
        }
    }

    public function test_aucune_inscription_publique(): void
    {
        $this->postJson('/api/v1/register')->assertNotFound();
        $this->postJson('/api/v1/administration/comptes', [])->assertUnauthorized();
    }

    public function test_une_session_ouverte_avant_le_changement_de_mot_de_passe_est_revoquee(): void
    {
        $user = User::factory()->create();
        $connexion = $this->postJson('/api/v1/session', ['email' => $user->email, 'password' => 'password'])->assertOk();
        $cookie = $connexion->getCookie(config('session.cookie'))->getValue();
        $token = Password::createToken($user);
        $this->postJson('/api/v1/mot-de-passe/reinitialiser', [
            'email' => $user->email, 'token' => $token,
            'password' => 'Mon!AccesRenouvele1', 'password_confirmation' => 'Mon!AccesRenouvele1',
        ])->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withCookie(config('session.cookie'), $cookie)->withCredentials()->getJson('/api/v1/session')->assertUnauthorized();
    }

    public function test_la_creation_du_premier_compte_de_direction_n_est_possible_qu_une_fois(): void
    {
        Notification::fake();
        $this->artisan('kaia:initialiser-direction', ['email' => 'direction@example.test', 'nom' => 'Direction'])->assertSuccessful();
        $this->artisan('kaia:initialiser-direction', ['email' => 'autre@example.test', 'nom' => 'Direction'])->assertFailed();
        $this->assertDatabaseCount('users', 1);
        Notification::assertSentTo(User::firstOrFail(), ResetPassword::class);
    }

    public function test_les_appels_sans_accept_json_recoivent_une_erreur_francaise(): void
    {
        $this->get('/api/v1/administration/reception/messages')
            ->assertUnauthorized()->assertJsonPath('message', 'Connectez-vous pour accéder à cet espace.');
    }
}
