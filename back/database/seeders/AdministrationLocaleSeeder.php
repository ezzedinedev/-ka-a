<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use RuntimeException;

class AdministrationLocaleSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('Ce seeder est réservé à l’environnement local.');
        }

        $courriel = 'administration@kaia.test';
        if (User::where('email', $courriel)->exists()) {
            $this->command->info('Le compte local existe déjà. Ses accès sont conservés.');

            return;
        }

        $motDePasse = Str::password(24, symbols: false);
        $compte = new User(['name' => 'Administration locale', 'email' => $courriel, 'password' => $motDePasse]);
        $compte->role = Role::Administration;
        $compte->saveOrFail();

        $this->command->line("Adresse e-mail : {$courriel}");
        $this->command->line("Mot de passe : {$motDePasse}");
    }
}
