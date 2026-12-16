/** Clés de stockage du splash. */
export const SPLASH_SEEN_KEY = "kaia:vu"; // localStorage : le visiteur est déjà venu
export const SPLASH_SESSION_KEY = "kaia:splash"; // sessionStorage : splash déjà vu dans cet onglet
/** Au-delà (ms après le début de l’analyse de la page), le splash se retire sans attendre React. */
export const RETARD_MAX = 4000;

/**
 * Choisit le mode du splash et le pose sur <html data-splash>, avant le premier affichage.
 * - déjà vu dans la session : none ;
 * - préférence de mouvement réduit, lien direct ou économie de données : none ;
 * - écran tactile ou déjà venu : short ;
 * - sinon : full.
 * ?splash=full|short|reduced|none force un mode (démonstration et vérifications).
 * Sans stockage accessible (navigation privée stricte) : pas de splash.
 */
export const SPLASH_SCRIPT = `(function(){var d=document.documentElement,m="none";try{
var q=/[?&]splash=(full|short|reduced|none)\\b/.exec(location.search);
if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||navigator.connection?.saveData){m="none"}else if(q){m=q[1]}else if(!sessionStorage.getItem("${SPLASH_SESSION_KEY}")){
m=(matchMedia("(pointer: coarse)").matches||localStorage.getItem("${SPLASH_SEEN_KEY}"))?"short":"full"}
}catch(e){m="none"}
d.setAttribute("data-splash",m);window.__kaiaSplashT0=performance.now();
if(m==="none")return;
// Le bouton et les gestes fonctionnent même pendant le chargement de React.
var attente=new AbortController();
function passer(){
  attente.abort();
  if(d.hasAttribute("data-splash-ctrl"))return;
  d.setAttribute("data-splash","done");
  try{sessionStorage.setItem("${SPLASH_SESSION_KEY}","1");localStorage.setItem("${SPLASH_SEEN_KEY}","1")}catch(e){}
}
["click","wheel","touchstart","keydown"].forEach(function(n){
  window.addEventListener(n,passer,{passive:true,signal:attente.signal})
});
window.__kaiaAttente=attente;
setTimeout(function(){attente.abort()},2200);
// Réseau très lent : si React n'a pas pris la main, le splash se retire seul.
setTimeout(function(){if(d.getAttribute("data-splash")!=="done"&&!d.hasAttribute("data-splash-ctrl"))passer()},${RETARD_MAX})
})()`;
