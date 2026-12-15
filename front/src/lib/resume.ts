/**
 * Description destinée aux moteurs de recherche : le texte affiché sur la page peut être plus long,
 * mais Google coupe au-delà d’environ 160 caractères. On coupe donc à la dernière ponctuation ou au
 * dernier mot avant la limite, sans jamais couper un mot en deux.
 */
export function resume(texte: string, limite = 158): string {
  const propre = texte.replace(/\s+/g, " ").trim();
  if (propre.length <= limite) return propre;
  const debut = propre.slice(0, limite - 1);
  const pause = Math.max(debut.lastIndexOf(", "), debut.lastIndexOf(" : "), debut.lastIndexOf("; "));
  const coupe = pause > limite * 0.8 ? debut.slice(0, pause) : debut.slice(0, debut.lastIndexOf(" "));
  return coupe.replace(/[\s,;:.–—-]+$/, "") + "…";
}
