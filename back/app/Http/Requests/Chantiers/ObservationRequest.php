<?php

namespace App\Http\Requests\Chantiers;

use Illuminate\Foundation\Http\FormRequest;

class ObservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('observer', $this->route('chantier'));
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['texte' => ['required', 'string', 'min:5', 'max:5000']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'texte.max' => 'L’observation dépasse 5 000 caractères.',
            'texte.*' => 'Rédigez votre observation (5 caractères au moins).',
        ];
    }
}
