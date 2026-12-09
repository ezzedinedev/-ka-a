<?php

namespace App\Http\Requests\Chantiers;

use App\Models\Chantier;
use Illuminate\Foundation\Http\FormRequest;

class DocumentChantierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('gerer', Chantier::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'fichier' => ['required', 'file', 'max:10240', 'mimes:pdf,jpg,jpeg,png,webp', 'extensions:pdf,jpg,jpeg,png,webp'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'fichier.max' => 'Le fichier dépasse 10 Mo.',
            'fichier.*' => 'Déposez un PDF ou une image (JPG, PNG, WebP).',
        ];
    }
}
