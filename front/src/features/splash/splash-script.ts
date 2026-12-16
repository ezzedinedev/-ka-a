/** Clés de stockage du splash. */
export const SPLASH_SEEN_KEY = "kaia:vu"; // localStorage : le visiteur est déjà venu
export const SPLASH_SESSION_KEY = "kaia:splash"; // sessionStorage : splash déjà vu dans cet onglet

/**
 * Le splash entier, sans React : il joue dès le premier affichage, même si le JavaScript du site
 * arrive tard (réseau lent), et ne se met jamais en travers de la page.
 *
 * Choix du mode, posé sur <html data-splash> avant le premier affichage :
 * - déjà vu dans la session : none ;
 * - préférence de mouvement réduit, lien direct ou économie de données : none ;
 * - écran tactile ou déjà venu : short ;
 * - sinon : full.
 * ?splash=full|short|reduced|none force un mode (démonstration et vérifications).
 * Sans stockage accessible (navigation privée stricte) : pas de splash.
 *
 * Déroulé : le logo se dessine en CSS (splash.module.css), puis la feuille se retire vers la gauche
 * pendant que le logo rejoint celui de la navigation (Web Animations). Un geste (clic, molette,
 * toucher, touche, défilement) passe l'introduction tout de suite.
 */
export const SPLASH_SCRIPT = `(function(){var d=document.documentElement,m="none";try{
var q=/[?&]splash=(full|short|reduced|none)\\b/.exec(location.search);
if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||navigator.connection?.saveData){m="none"}else if(q){m=q[1]}else if(!sessionStorage.getItem("${SPLASH_SESSION_KEY}")){
m=(matchMedia("(pointer: coarse)").matches||localStorage.getItem("${SPLASH_SEEN_KEY}"))?"short":"full"}
}catch(e){m="none"}
d.setAttribute("data-splash",m);
if(m==="none")return;
var complet=m==="full",fini=false,minuteur=0,ecoutes=new AbortController();
function racine(){return document.querySelector("[data-splash-root]")}
function finir(){
  if(fini)return;fini=true;ecoutes.abort();clearTimeout(minuteur);
  var r=racine(),actif=r&&r.contains(document.activeElement);
  d.setAttribute("data-splash","done");d.removeAttribute("data-splash-ctrl");d.removeAttribute("data-splash-sortie");
  if(r&&r.getAnimations)r.getAnimations({subtree:true}).forEach(function(a){if(!(a instanceof CSSAnimation))a.cancel()});
  try{sessionStorage.setItem("${SPLASH_SESSION_KEY}","1");localStorage.setItem("${SPLASH_SEEN_KEY}","1")}catch(e){}
  if(actif){var c=document.getElementById("contenu");if(c)c.focus({preventScroll:true})}
}
function sortir(){
  if(fini)return;
  var r=racine(),logo=r&&r.querySelector("[data-splash-logo]"),feuille=r&&r.querySelector("[data-feuille-ouverture]"),
  passer=r&&r.querySelector("[data-splash-passer]"),marque=document.querySelector("[data-logo-site] img");
  if(!logo||!feuille||!marque||!logo.animate||scrollY>0||matchMedia("(prefers-reduced-motion: reduce)").matches)return finir();
  d.setAttribute("data-splash-ctrl","");d.setAttribute("data-splash-sortie","");
  var a=logo.getBoundingClientRect(),b=marque.getBoundingClientRect();
  if(!a.width||!b.width)return finir();
  var o={duration:complet?670:400,easing:"cubic-bezier(.65,0,.35,1)",fill:"forwards"};
  if(passer)passer.animate([{opacity:1},{opacity:0}],{duration:120,fill:"forwards"});
  feuille.animate([{clipPath:"inset(0% 0% 0% 0%)"},{clipPath:"inset(0% 100% 0% 0%)"}],o);
  logo.animate([{transform:"none"},{transform:"translate("+(b.left-a.left)+"px,"+(b.top-a.top)+"px) scale("+b.width/a.width+")"}],o).onfinish=finir;
  minuteur=setTimeout(finir,o.duration+400);
}
if(m!=="full"&&m!=="short")return finir();
["click","wheel","touchstart","keydown","scroll","resize","pagehide"].forEach(function(n){
  addEventListener(n,finir,{passive:true,signal:ecoutes.signal})
});
// Le dessin commence au premier affichage, une fois la feuille de style chargée.
function armer(){requestAnimationFrame(function(){minuteur=setTimeout(sortir,complet?1140:230)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",armer,{once:true});else armer();
})()`;
