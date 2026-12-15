/** Clés de stockage du splash. */
export const SPLASH_SEEN_KEY = "kaia:vu"; // localStorage : le visiteur est déjà venu
export const SPLASH_SESSION_KEY = "kaia:splash"; // sessionStorage : splash déjà vu dans cet onglet

/**
 * Choisit le mode du splash et le pose sur <html data-splash>, avant le premier affichage.
 * - déjà vu dans la session : none ;
 * - prefers-reduced-motion : reduced ;
 * - écran tactile, déjà venu, ou économie de données : short ;
 * - sinon : full.
 * ?splash=full|short|reduced|none force un mode (démonstration et vérifications).
 * Sans stockage accessible (navigation privée stricte) : pas de splash.
 */
export const SPLASH_SCRIPT = `(function(){var d=document.documentElement,m="none";try{
var q=/[?&]splash=(full|short|reduced|none)\\b/.exec(location.search);
if(q){m=q[1]}else if(!sessionStorage.getItem("${SPLASH_SESSION_KEY}")){
var c=navigator.connection;
m=matchMedia("(prefers-reduced-motion: reduce)").matches?"reduced":(matchMedia("(pointer: coarse)").matches||localStorage.getItem("${SPLASH_SEEN_KEY}")||(c&&c.saveData))?"short":"full"}
}catch(e){m="none"}
d.setAttribute("data-splash",m);window.__kaiaSplashT0=performance.now()})()`;
