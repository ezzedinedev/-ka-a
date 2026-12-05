<?php

namespace App\Http\Requests;

use App\Enums\ObjetMessage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Message de la page Contact (front/src/features/contact/message.tsx). Le formulaire envoie
 * l'adresse sous le nom « courriel » ; elle est rangée dans la colonne email.
 */
class StoreMessageRequest extends FormRequest
{
    public const MESSAGE_MIN = 10;

    public const MESSAGE_MAX = 2000;

    public function authorize(): bool
    {
        return true; // formulaire public
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'objet' => ['required', Rule::enum(ObjetMessage::class)],
            'nom' => ['required', 'string', 'min:2', 'max:120'],
            'courriel' => ['required', 'string', 'max:190', 'email:rfc'],
            'telephone' => ['nullable', 'string', 'max:24', 'regex:/^\+?[\d\s().-]+$/'],
            'message' => ['required', 'string', 'min:'.self::MESSAGE_MIN, 'max:'.self::MESSAGE_MAX],
            'accord' => ['accepted'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        $min = self::MESSAGE_MIN;
        $max = self::MESSAGE_MAX;

        return [
            'objet.*' => 'Choisissez l’objet de votre message.',
            'nom.*' => 'Indiquez votre nom.',
            'courriel.*' => 'Indiquez une adresse e-mail valide, par exemple nom@domaine.com.',
            'telephone.*' => 'Indiquez un numéro de téléphone valide, ou laissez le champ vide.',
            'message.max' => "Votre message dépasse {$max} caractères.",
            'message.*' => "Écrivez au moins {$min} caractères.",
            'accord.*' => 'Votre accord est nécessaire pour que nous puissions vous répondre.',
        ];
    }
}
