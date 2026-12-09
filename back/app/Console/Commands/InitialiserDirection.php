<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Contracts\Console\Isolatable;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class InitialiserDirection extends Command implements Isolatable
{
    protected $signature = 'kaia:initialiser-direction {email} {nom}';

    protected $description = 'Créer le premier compte de direction et lui envoyer un lien de définition du mot de passe';

    public function handle(): int
    {
        if (User::where('role', Role::Direction)->exists()) {
            $this->error('Un compte de direction existe déjà.');

            return self::FAILURE;
        }

        $email = mb_strtolower(trim($this->argument('email')));
        $nom = trim($this->argument('nom'));
        if (Validator::make(['email' => $email, 'nom' => $nom], [
            'email' => 'required|email|max:254|unique:users,email',
            'nom' => 'required|string|max:255',
        ])->fails()) {
            $this->error('Vérifiez le nom et l’adresse e-mail. L’adresse doit être disponible.');

            return self::FAILURE;
        }

        $user = new User(['name' => $nom, 'email' => $email, 'password' => Str::random(64)]);
        $user->role = Role::Direction;
        $user->save();
        try {
            Password::sendResetLink(['email' => $email]);
        } catch (TransportExceptionInterface $exception) {
            report($exception);
            $this->error('Compte créé. Vérifiez le transport de courriel puis utilisez « Mot de passe oublié ».');

            return self::FAILURE;
        }
        $this->info('Le premier compte de direction est créé. Le lien a été envoyé.');

        return self::SUCCESS;
    }
}
