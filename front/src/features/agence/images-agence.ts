import { VUES as VUES_FADA } from "@/features/accueil/projets-data";
import equipe from "../../../public/images/accueil/equipe-chantier.jpg";
import esquisse from "../../../public/images/accueil/esquisse.jpg";
import releves from "../../../public/images/accueil/suivi-releves.jpg";
import portrait from "../../../public/images/agence/directeur.jpg";

/**
 * Les images de la page « L'agence » écrites dans le code (sources : docs/sources-photos.md).
 * Chacune peut être remplacée depuis le tableau de bord (rubriques page-agence, histoire-n, directeur).
 */
export const PHOTO_OUVERTURE = equipe;
export const PORTRAIT = portrait;

/** Une image par chapitre de l'histoire. */
export const IMAGES_HISTOIRE = [
  { image: esquisse, alt: "Photo : un architecte dessine à la main l’esquisse d’une maison.", synthese: false },
  { image: releves, alt: "Photo : des mains annotent un carnet au milieu de plans et de photos de chantier.", synthese: false },
  { image: VUES_FADA[0].image, alt: VUES_FADA[0].alt, synthese: true },
];
