<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\User;

class UserPolicy
{
    public function create(User $acteur, ?Role $role = null): bool
    {
        return $acteur->role === Role::Direction
            || ($acteur->role === Role::Administration && in_array($role, [null, Role::Client, Role::Entreprise], true));
    }
}
