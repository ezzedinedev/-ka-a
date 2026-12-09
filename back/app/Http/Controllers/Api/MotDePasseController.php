<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class MotDePasseController
{
    public function envoyer(Request $request): JsonResponse
    {
        $donnees = $request->validate(['email' => ['required', 'string', 'email', 'max:254']], [
            'email.*' => 'Saisissez une adresse e-mail valide.',
        ]);
        try {
            Password::sendResetLink(['email' => mb_strtolower($donnees['email'])]);
        } catch (TransportExceptionInterface $exception) {
            report($exception);
        }

        return response()->json(['message' => 'Si cette adresse correspond à un compte, vous recevrez un lien par e-mail.']);
    }

    public function reinitialiser(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
            'token' => ['required', 'string', 'max:255'],
            'password' => ['bail', 'required', 'string', 'min:12', 'max:72', 'regex:/\p{Lu}/u', 'regex:/\p{Ll}/u', 'regex:/\p{N}/u', 'regex:/[\p{P}\p{S}]/u', 'confirmed'],
        ], [
            'email.*' => 'Saisissez une adresse e-mail valide.',
            'token.*' => 'Demandez un nouveau lien de réinitialisation.',
            'password.confirmed' => 'Les mots de passe doivent être identiques.',
            'password.*' => 'Utilisez au moins 12 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.',
        ]);
        if (strlen($donnees['password']) > 72 || str_contains($donnees['password'], "\0")) {
            throw ValidationException::withMessages(['password' => 'Utilisez un mot de passe valide de 72 octets maximum.']);
        }
        $donnees['email'] = mb_strtolower($donnees['email']);
        $resultat = DB::transaction(function () use ($donnees): string {
            User::whereEmail($donnees['email'])->lockForUpdate()->first();

            return Password::reset($donnees, function (User $user, string $motDePasse): void {
                $user->password = $motDePasse;
                $user->setRememberToken(Str::random(60));
                $user->save();
                event(new PasswordReset($user));
            });
        }, 3);
        if ($resultat !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'Ce lien est invalide ou a expiré. Demandez un nouveau lien.']);
        }

        return response()->json(['message' => 'Votre mot de passe a été modifié. Vous pouvez vous connecter.']);
    }
}
