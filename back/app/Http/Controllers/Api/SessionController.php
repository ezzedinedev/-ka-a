<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class SessionController
{
    public function consulter(Request $request): JsonResponse
    {
        return response()->json(['utilisateur' => $request->user('web')?->only(['id', 'name', 'email', 'role'])])
            ->header('Cache-Control', 'private, no-store');
    }

    public function ouvrir(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
            'password' => ['required', 'string', 'max:4096'],
        ], [
            'email.*' => 'Saisissez une adresse e-mail valide.',
            'password.*' => 'Saisissez votre mot de passe.',
        ]);
        $donnees['email'] = mb_strtolower($donnees['email']);
        if (! Auth::guard('web')->attempt($donnees)) {
            throw ValidationException::withMessages(['email' => 'L’adresse e-mail ou le mot de passe est incorrect.']);
        }

        $request->session()->regenerate();
        $request->session()->put('password_hash_web', Auth::guard('web')->hashPasswordForCookie($request->user('web')->getAuthPassword()));

        return $this->consulter($request);
    }

    public function fermer(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
