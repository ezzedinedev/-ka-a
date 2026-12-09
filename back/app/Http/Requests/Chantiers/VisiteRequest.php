<?php

namespace App\Http\Requests\Chantiers;

use App\Models\Chantier;
use Illuminate\Foundation\Http\FormRequest;

class VisiteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('gerer', Chantier::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'effectif' => ['required', 'integer', 'min:0', 'max:100000'],
            'compte_rendu' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'date.before_or_equal' => 'Une visite ne peut pas être datée dans le futur.',
            'date.*' => 'Indiquez la date de la visite.',
            'effectif.*' => 'Indiquez l’effectif présent, 0 s’il n’y avait personne.',
            'compte_rendu.max' => 'Le compte rendu dépasse 5 000 caractères.',
            'compte_rendu.*' => 'Rédigez un compte rendu d’au moins 10 caractères.',
        ];
    }
}
