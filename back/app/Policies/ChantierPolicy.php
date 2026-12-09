<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Chantier;
use App\Models\DocumentChantier;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Droits du suivi de chantier. Un compte externe qui n'est pas membre reçoit un 404 :
 * il n'a pas à apprendre qu'un chantier ou un document existe.
 */
final class ChantierPolicy
{
    /** Créer, renseigner et affecter les chantiers : l'équipe KAÏA. */
    public function gerer(User $user): bool
    {
        return $user->role->estInterne();
    }

    /** Rendre visible aux membres : la direction seule. */
    public function publier(User $user): bool
    {
        return $user->role === Role::Direction;
    }

    /** Consulter le portail : les comptes clients et entreprises. */
    public function suivre(User $user): bool
    {
        return ! $user->role->estInterne();
    }

    public function observer(User $user, Chantier $chantier): Response
    {
        if ($user->role !== Role::Entreprise) {
            return Response::deny();
        }

        return $chantier->aPourMembre($user) ? Response::allow() : Response::denyAsNotFound();
    }

    public function consulterRapport(User $user, Chantier $chantier): Response
    {
        return $user->role->estInterne() || $chantier->aPourMembre($user)
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    /** Un membre ne télécharge que les documents figés dans la dernière publication. */
    public function telecharger(User $user, Chantier $chantier, DocumentChantier $document): Response
    {
        if ($user->role->estInterne()) {
            return Response::allow();
        }
        $publies = array_column($chantier->publication['documents'] ?? [], 'id');

        return $chantier->aPourMembre($user) && in_array($document->id, $publies, true)
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
