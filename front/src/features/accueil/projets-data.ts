import type { StaticImageData } from "next/image";
import esplanadeVille from "../../../public/projets/aerogare-fada-ngourma/esplanade-cote-ville.jpg";
import esplanadeZoom from "../../../public/projets/aerogare-fada-ngourma/esplanade-zoom.jpg";
import crepuscule from "../../../public/projets/aerogare-fada-ngourma/perspective-crepuscule-entree.jpg";
import aile from "../../../public/projets/aerogare-fada-ngourma/perspective-aile.jpg";
import oiseauEntree from "../../../public/projets/aerogare-fada-ngourma/vue-oiseau-entree.jpg";
import oiseau from "../../../public/projets/aerogare-fada-ngourma/vue-d-ensemble-oiseau.jpg";
import piste from "../../../public/projets/aerogare-fada-ngourma/arriere-cote-piste.jpg";
import pisteZoom from "../../../public/projets/aerogare-fada-ngourma/arriere-zoom.jpg";

/**
 * L'aérogare de Fada N'Gourma, seul projet montré en 3D : ses huit rendus, accrochés dans l'ordre
 * d'une visite (on arrive côté ville, on approche l'entrée, on survole, on passe côté piste).
 * Fiche : planches APS, version 5 du 24/08/2026. Images de synthèse d'un projet en études ;
 * droits de diffusion à confirmer avec la SAFA et Ateliers 3 Architectes avant la mise en ligne.
 */
export const FADA = {
  slug: "aerogare-fada-ngourma",
  titre: "Aérogare de Fada N’Gourma",
  description: "Une aérogare en avant-projet sommaire, conçue en groupement avec Ateliers 3 Architectes pour la SAFA.",
  fiche: [
    { terme: "Lieu", valeur: "Fada N’Gourma, Burkina Faso" },
    { terme: "Phase", valeur: "Études, avant-projet sommaire" },
    { terme: "Maître d’ouvrage", valeur: "SAFA" },
    { terme: "Conception", valeur: "Ateliers 3 Architectes et KAÏA" },
  ],
} as const;

export type Vue = { nom: string; image: StaticImageData; alt: string };

export const VUES: readonly Vue[] = [
  {
    nom: "L’esplanade, côté ville",
    image: esplanadeVille,
    alt: "Image de synthèse : l’aérogare de Fada N’Gourma vue depuis la route d’accès, sa toiture courbe au-dessus du parvis.",
  },
  {
    nom: "La façade des départs",
    image: esplanadeZoom,
    alt: "Image de synthèse : la façade vitrée des départs, sous le nom de l’aérogare, avec le parking au premier plan.",
  },
  {
    nom: "L’entrée au crépuscule",
    image: crepuscule,
    alt: "Image de synthèse : l’entrée de l’aérogare au crépuscule, sous l’avancée de la toiture.",
  },
  {
    nom: "L’aile et le parvis",
    image: aile,
    alt: "Image de synthèse : une aile de l’aérogare et son parvis planté, en perspective.",
  },
  {
    nom: "L’entrée vue du ciel",
    image: oiseauEntree,
    alt: "Image de synthèse : vue aérienne de la façade d’entrée, des passages piétons et du parking.",
  },
  {
    nom: "Vue d’ensemble",
    image: oiseau,
    alt: "Image de synthèse : l’aérogare vue du ciel, sa grande toiture courbe entre deux ailes, avions sur le tarmac.",
  },
  {
    nom: "Le côté piste",
    image: piste,
    alt: "Image de synthèse : la façade côté piste, un avion et des véhicules de service sur le tarmac.",
  },
  {
    nom: "La façade côté piste",
    image: pisteZoom,
    alt: "Image de synthèse : la façade côté piste de plus près, sous la toiture courbe.",
  },
];
