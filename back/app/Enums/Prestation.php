<?php

namespace App\Enums;

/** Les huit prestations du catalogue (§4), slugs des pages d’expertise. */
enum Prestation: string
{
    use AvecLibelle;

    case Architecture = 'architecture';
    case EtudeGenieCivil = 'etude-genie-civil';
    case ManagementProjets = 'management-projets-construction';
    case Urbanisme = 'urbanisme-amenagement-territorial';
    case GestionPatrimoine = 'gestion-patrimoine';
    case Recherche = 'recherche-innovation-developpement';
    case SolutionsDigitales = 'solutions-digitales';
    case Formation = 'formation-expertise-conseil';

    public function libelle(): string
    {
        return match ($this) {
            self::Architecture => 'Architecture',
            self::EtudeGenieCivil => 'Étude génie civil',
            self::ManagementProjets => 'Management et gestion des projets de construction',
            self::Urbanisme => 'Urbanisme, étude d’aménagement et de développement territorial',
            self::GestionPatrimoine => 'Gestion de patrimoine',
            self::Recherche => 'Recherche, innovation et développement',
            self::SolutionsDigitales => 'Étude et création de solution digitale',
            self::Formation => 'Formation, expertise et conseil professionnel',
        };
    }
}
