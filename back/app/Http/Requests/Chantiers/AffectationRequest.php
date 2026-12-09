<?php

namespace App\Http\Requests\Chantiers;

use App\Enums\Role;
use App\Models\Chantier;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Collection;
use Illuminate\Validation\Validator;

/** Création d'un chantier ou mise à jour de ses membres : seuls des comptes clients et entreprises. */
class AffectationRequest extends FormRequest
{
    private ?Collection $comptes = null;

    public function authorize(): bool
    {
        return $this->user()->can('gerer', Chantier::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'nom' => [$this->isMethod('post') ? 'required' : 'prohibited', 'string', 'min:2', 'max:180'],
            'membres' => [$this->isMethod('post') ? 'sometimes' : 'present', 'array', 'list', 'max:50'],
            'membres.*' => ['integer', 'distinct'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'nom.*' => 'Nommez le chantier (2 à 180 caractères).',
            'membres.*' => 'Choisissez des comptes clients ou entreprises existants.',
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }
            if ($this->comptes()->count() !== count($this->input('membres', []))) {
                $validator->errors()->add('membres', 'Choisissez des comptes clients ou entreprises existants.');
            }
        }];
    }

    /** @return Collection<int, User> */
    public function comptes(): Collection
    {
        return $this->comptes ??= User::query()
            ->whereIn('id', $this->input('membres', []))
            ->whereIn('role', [Role::Client, Role::Entreprise])
            ->get(['id', 'role']);
    }

    /** @return array<int, array{role: string}> */
    public function rattachements(): array
    {
        return $this->comptes()->mapWithKeys(fn (User $user) => [$user->id => ['role' => $user->role->value]])->all();
    }
}
