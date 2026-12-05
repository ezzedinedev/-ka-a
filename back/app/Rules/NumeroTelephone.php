<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Numéro complet, indicatif compris, comme le formulaire l'envoie (« +225 07 11 22 33 44 »).
 * Côte d'Ivoire : 10 chiffres après +225. Burkina Faso : 8 chiffres après +226.
 * Ailleurs : de 8 à 15 chiffres en tout (norme E.164).
 */
class NumeroTelephone implements ValidationRule
{
    private const CHIFFRES_ATTENDUS = ['225' => 10, '226' => 8];

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $valeur = is_string($value) ? trim($value) : '';
        if (! preg_match('/^\+[\d ]+$/', $valeur)) {
            $fail('Indiquez le numéro complet, en commençant par l’indicatif (+…).');

            return;
        }

        $chiffres = preg_replace('/\D/', '', $valeur);
        foreach (self::CHIFFRES_ATTENDUS as $indicatif => $attendus) {
            if (str_starts_with($chiffres, $indicatif)) {
                if (strlen($chiffres) !== strlen($indicatif) + $attendus) {
                    $fail($indicatif === '225' ? 'Un numéro ivoirien compte 10 chiffres.' : 'Un numéro burkinabè compte 8 chiffres.');
                }

                return;
            }
        }

        if (strlen($chiffres) < 8 || strlen($chiffres) > 15) {
            $fail('Indiquez le numéro complet, en commençant par l’indicatif (+…).');
        }
    }
}
