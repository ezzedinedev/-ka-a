<?php

namespace Tests\Feature;

use App\Mail\NouveauMessage;
use App\Models\Message;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * Message libre envoyé par la page Contact (front/src/features/contact/message.tsx).
 */
class MessageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['kaia.notification' => 'contact@kaia.test']);
    }

    /** @return array<string, mixed> */
    private function message(array $autres = []): array
    {
        return array_merge([
            'objet' => 'partenariat',
            'nom' => 'Moussa Ouédraogo',
            'courriel' => 'moussa@example.com',
            'telephone' => '',
            'message' => 'Bonjour, nous aimerions vous proposer un partenariat pour un projet à Bobo-Dioulasso.',
            'accord' => '1',
            'site_web' => '',
        ], $autres);
    }

    public function test_un_message_valide_est_enregistre_et_signale(): void
    {
        $this->postJson('/api/v1/messages', $this->message())
            ->assertCreated()
            ->assertJsonStructure(['message', 'reference']);

        $message = Message::sole();
        $this->assertSame('partenariat', $message->objet->value);
        $this->assertSame('moussa@example.com', $message->email);
        $this->assertNull($message->telephone);

        Mail::assertSent(NouveauMessage::class, fn (NouveauMessage $m) => $m->hasTo('contact@kaia.test') && $m->hasReplyTo('moussa@example.com'));
    }

    public function test_le_courriel_reprend_le_message(): void
    {
        $this->postJson('/api/v1/messages', $this->message(['telephone' => '+226 70 00 00 00']))->assertCreated();
        $message = Message::sole();

        $html = (new NouveauMessage($message))->render();

        $this->assertStringContainsString($message->reference, $html);
        $this->assertStringContainsString('Un partenariat', $html);
        $this->assertStringContainsString('Bobo-Dioulasso', $html);
        $this->assertStringContainsString('+226 70 00 00 00', $html);
    }

    public function test_les_champs_obligatoires_sont_signales_en_francais(): void
    {
        $this->postJson('/api/v1/messages', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['objet', 'nom', 'courriel', 'message', 'accord'])
            ->assertJsonPath('errors.objet.0', 'Choisissez l’objet de votre message.');
    }

    public function test_un_message_trop_long_est_refuse(): void
    {
        $this->postJson('/api/v1/messages', $this->message(['message' => str_repeat('a', 2001)]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['message']);
    }

    public function test_le_pot_de_miel_repond_comme_d_habitude_mais_n_enregistre_rien(): void
    {
        $this->postJson('/api/v1/messages', $this->message(['site_web' => 'x']))->assertCreated();

        $this->assertDatabaseCount('messages', 0);
        Mail::assertNothingSent();
    }
}
