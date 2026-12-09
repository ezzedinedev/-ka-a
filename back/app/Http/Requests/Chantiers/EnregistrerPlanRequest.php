<?php

namespace App\Http\Requests\Chantiers;

use App\Models\Chantier;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Le plan d'un chantier : ses lots pondérés et ses tâches datées. Chaque liste envoyée
 * remplace la précédente ; une liste absente reste telle quelle. Les visites ont leurs propres routes.
 */
class EnregistrerPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('gerer', Chantier::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'lots' => ['sometimes', 'array', 'max:100'],
            'lots.*.nom' => ['required', 'string', 'max:180'],
            'lots.*.poids' => ['required', 'numeric', 'gt:0', 'max:100'],
            'lots.*.avancement' => ['required', 'integer', 'between:0,100'],
            'taches' => ['sometimes', 'array', 'max:200'],
            'taches.*.nom' => ['required', 'string', 'max:180'],
            'taches.*.debut' => ['nullable', 'date_format:Y-m-d'],
            'taches.*.fin' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:taches.*.debut'],
            'taches.*.avancement' => ['required', 'integer', 'between:0,100'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'lots.*.nom.*' => 'Nommez chaque lot (180 caractères au plus).',
            'lots.*.poids.*' => 'Le poids d’un lot est un nombre supérieur à 0 et inférieur ou égal à 100.',
            'lots.*.avancement.*' => 'L’avancement d’un lot est un entier entre 0 et 100.',
            'taches.*.nom.*' => 'Nommez chaque tâche (180 caractères au plus).',
            'taches.*.debut.*' => 'La date de début n’est pas valide.',
            'taches.*.fin.after_or_equal' => 'La fin d’une tâche ne peut pas précéder son début.',
            'taches.*.fin.*' => 'La date de fin n’est pas valide.',
            'taches.*.avancement.*' => 'L’avancement d’une tâche est un entier entre 0 et 100.',
            'lots.max' => 'Un chantier compte 100 lots au plus.',
            'taches.max' => 'Un chantier compte 200 tâches au plus.',
        ];
    }

    /** L'avancement global est une moyenne pondérée : les poids doivent totaliser 100. */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $lots = $this->input('lots');
            if ($validator->errors()->isNotEmpty() || ! is_array($lots) || $lots === []) {
                return;
            }
            $total = array_sum(array_map('floatval', array_column($lots, 'poids')));
            if (abs($total - 100) > 0.001) {
                $validator->errors()->add('lots', sprintf(
                    'Les poids des lots totalisent %s %% : ajustez-les pour atteindre 100 %%.',
                    rtrim(rtrim(number_format($total, 3, ',', ' '), '0'), ','),
                ));
            }
        }];
    }
}
