import type { StaticImageData } from "next/image";
import architecture from "../../../public/images/expertises/architecture.jpg";
import genieCivil from "../../../public/images/expertises/genie-civil.jpg";
import management from "../../../public/images/expertises/management.jpg";
import urbanisme from "../../../public/images/expertises/urbanisme.jpg";
import patrimoine from "../../../public/images/expertises/patrimoine.jpg";
import recherche from "../../../public/images/expertises/recherche.jpg";
import digital from "../../../public/images/expertises/digital.jpg";
import formation from "../../../public/images/expertises/formation.jpg";

export type Expertise = {
  slug: string;
  /** Intitulé officiel communiqué par KAÏA (cahier des charges §4). */
  titre: string;
  /** Nom court, écrit sur la lame fermée. */
  court: string;
  /** Description du cahier des charges : proposition éditoriale, à faire approuver par KAÏA. */
  description: string;
  /** Ce que couvre la prestation : découpage de la description du cahier des charges (§4), rien de plus. */
  domaines: readonly string[];
  /** Étape de la démarche (demarche-data) où la prestation intervient, s'il y en a une. */
  etapes?: readonly number[];
  image: StaticImageData;
  alt: string;
  /** Cadrage de la photo dans la lame (object-position). */
  position: string;
  synthese?: boolean;
};

/**
 * Les huit prestations officielles, dans l'ordre du catalogue.
 * Images : rendu fourni par KAÏA pour l'architecture, photos Pexels pour les autres
 * (sources dans docs/sources-photos.md), à remplacer par celles de KAÏA dès qu'elles existent.
 */
export const EXPERTISES: readonly Expertise[] = [
  {
    slug: "architecture",
    titre: "Architecture",
    court: "Architecture",
    description: "Conception de bâtiments et d’espaces adaptés aux usages, au contexte et aux exigences environnementales, de l’esquisse aux plans.",
    domaines: [
      "Conception de bâtiments et d’espaces",
      "Adaptation aux usages et au contexte",
      "Prise en compte des exigences environnementales",
      "Études et esquisses",
      "Avant-projets et plans",
      "Visualisations",
    ],
    etapes: [1],
    image: architecture,
    alt: "Image de synthèse : villa contemporaine aux façades ocre et beige, brise-soleil ajourés et palmiers.",
    position: "38% 55%",
    synthese: true,
  },
  {
    slug: "etude-genie-civil",
    titre: "Étude génie civil",
    court: "Génie civil",
    description:
      "Études techniques des ouvrages et infrastructures : analyse des contraintes, principes structurels, dimensionnement et coordination technique.",
    domaines: [
      "Études techniques des ouvrages et infrastructures",
      "Analyse des contraintes",
      "Principes structurels",
      "Études de dimensionnement",
      "Coordination technique",
    ],
    etapes: [0],
    image: genieCivil,
    alt: "Grue à tour au-dessus d’une structure en béton en cours de construction.",
    position: "50% 40%",
  },
  {
    slug: "management-projets-construction",
    titre: "Management et gestion des projets de construction",
    court: "Gestion de projets",
    description:
      "Organisation, planification, coordination des intervenants, suivi technique des travaux, contrôle des objectifs et assistance à la réception.",
    domaines: [
      "Organisation et planification",
      "Coordination des intervenants",
      "Suivi technique des travaux",
      "Contrôle des objectifs",
      "Assistance à la réception",
    ],
    etapes: [2, 3],
    image: management,
    alt: "Ingénieure en casque blanc consultant un plan sur un terrain.",
    position: "50% 30%",
  },
  {
    slug: "urbanisme-amenagement-territorial",
    titre: "Urbanisme, étude d’aménagement et de développement territorial",
    court: "Urbanisme",
    description: "Analyse des territoires, planification spatiale, études urbaines, programmation et aménagement durable des espaces et des équipements.",
    domaines: ["Analyse des territoires", "Planification spatiale", "Études urbaines", "Programmation", "Aménagement durable des espaces et des équipements"],
    etapes: [0],
    image: urbanisme,
    alt: "Vue aérienne d’échangeurs routiers au cœur d’une grande ville.",
    position: "50% 55%",
  },
  {
    slug: "gestion-patrimoine",
    titre: "Gestion de patrimoine",
    court: "Patrimoine",
    description: "Accompagnement dans la connaissance, l’entretien, la préservation et la valorisation du patrimoine bâti et immobilier.",
    domaines: ["Connaissance du patrimoine bâti et immobilier", "Entretien", "Préservation", "Valorisation"],
    etapes: [4],
    image: patrimoine,
    alt: "Deux techniciennes en casque examinant un mur ouvert lors d’un diagnostic.",
    position: "40% 35%",
  },
  {
    slug: "recherche-innovation-developpement",
    titre: "Recherche, innovation et développement",
    court: "Recherche et innovation",
    description:
      "Études exploratoires, recherche appliquée, expérimentation de méthodes, de matériaux et de solutions au service de l’innovation et de la durabilité.",
    domaines: ["Études exploratoires", "Recherche appliquée", "Expérimentation de méthodes et de matériaux", "Solutions pour l’innovation et la durabilité"],
    image: recherche,
    alt: "Architecte assemblant une maquette d’aménagement à la pince.",
    position: "55% 45%",
  },
  {
    slug: "solutions-digitales",
    titre: "Étude et création de solution digitale",
    court: "Solutions digitales",
    description: "Analyse des besoins numériques, conception de solutions digitales adaptées aux métiers et accompagnement de leur mise en œuvre.",
    domaines: ["Analyse des besoins numériques", "Conception de solutions adaptées aux métiers", "Accompagnement de la mise en œuvre"],
    image: digital,
    alt: "Plans de façade affichés sur l’écran d’un poste de conception.",
    position: "62% 50%",
  },
  {
    slug: "formation-expertise-conseil",
    titre: "Formation, expertise et conseil professionnel",
    court: "Formation et conseil",
    description: "Renforcement des compétences, accompagnement technique, missions d’expertise et conseil dans les domaines d’intervention de KAÏA.",
    domaines: ["Renforcement des compétences", "Accompagnement technique", "Missions d’expertise", "Conseil professionnel"],
    image: formation,
    alt: "Deux professionnels échangeant devant un projet de maison en 3D sur un ordinateur portable.",
    position: "55% 50%",
  },
];

export function trouverExpertise(slug: string) {
  return EXPERTISES.find((e) => e.slug === slug);
}
