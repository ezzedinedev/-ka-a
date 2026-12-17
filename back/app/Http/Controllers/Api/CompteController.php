<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Models\User;
use App\Support\JournalSecurite;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class CompteController
{
    public function __invoke(Request $request): JsonResponse
    {
        Gate::authorize('create', User::class);
        $donnees = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:254'],
            'role' => ['required', Rule::enum(Role::class)],
        ], [
            'name.*' => 'Saisissez le nom du titulaire (255 caractères maximum).',
            'email.*' => 'Saisissez une adresse e-mail valide.',
            'role.*' => 'Choisissez un rôle valide.',
        ]);
        $role = Role::from($donnees['role']);
        Gate::authorize('create', [User::class, $role]);

        $user = new User(['name' => $donnees['name'], 'email' => mb_strtolower($donnees['email']), 'password' => Str::random(64)]);
        $user->role = $role;
        try {
            $user->save();
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['email' => 'Un compte utilise déjà cette adresse.']);
        }
        JournalSecurite::noter('compte créé', ['par' => $request->user()->getAuthIdentifier(), 'utilisateur' => $user->id, 'role' => $role->value]);
        try {
            $envoyee = Password::sendResetLink(['email' => $user->email]) === Password::RESET_LINK_SENT;
        } catch (TransportExceptionInterface $exception) {
            report($exception);
            $envoyee = false;
        }

        return response()->json([
            'utilisateur' => $user->only(['id', 'name', 'email', 'role']),
            'invitation_envoyee' => $envoyee,
            'message' => $envoyee ? 'Compte créé. Le lien de définition du mot de passe a été envoyé.' : 'Compte créé. L’envoi a échoué. Le titulaire pourra demander un lien avec « Mot de passe oublié ».',
        ], 201);
    }
}
