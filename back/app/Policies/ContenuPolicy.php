<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\User;

class ContenuPolicy
{
    public function rediger(User $user): bool
    {
        return in_array($user->role, [Role::Direction, Role::Administration], true);
    }

    public function publier(User $user): bool
    {
        return $user->role === Role::Direction;
    }
}
