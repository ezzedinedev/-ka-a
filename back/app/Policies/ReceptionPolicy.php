<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\User;

final class ReceptionPolicy
{
    public function consulter(User $utilisateur): bool
    {
        return in_array($utilisateur->role, [Role::Direction, Role::Administration], true);
    }

    public function traiter(User $utilisateur): bool
    {
        return $this->consulter($utilisateur);
    }
}
