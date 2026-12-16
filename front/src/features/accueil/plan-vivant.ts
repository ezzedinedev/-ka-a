/*
 * Le plan vivant du premier écran : chaque vrai rendu naît d'abord en trait de plan.
 *
 * Un seul fragment shader, en WebGL2 sans bibliothèque :
 * - le plan est calculé à partir de l'image elle-même (contours de Sobel sur la luminance), tracé en
 *   bleu KAÏA sur papier quadrillé : aucune image ajoutée, rien d'inventé ;
 * - au changement de vue, le plan de la nouvelle image balaie l'ancienne, puis un front vert la révèle
 *   en vrai : « de la conception à la réalisation » ;
 * - au survol (souris seulement), une loupe montre le plan sous le bâtiment.
 * Rendu à la demande : rien ne tourne entre deux gestes. Le canevas est posé sur les vraies <img>,
 * qui restent le contenu (accessibilité, LCP, repli sans WebGL ou en mode doux).
 */

const SOMMETS = `#version 300 es
in vec2 p;
out vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENTS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 couleur;
uniform sampler2D uAncienne, uNouvelle;
uniform vec2 uTaille;                       // canevas, en pixels
uniform vec2 uTailleA, uTailleN;            // images
uniform vec2 uCentreA, uCentreN;            // object-position (0..1)
uniform float uEchelleA, uEchelleN;         // léger zoom des <img>
uniform float uProgres;                     // 0..1 du passage ; 1 = au repos sur la nouvelle
uniform float uSansAncienne;                // 1 : le plan naît sur le papier (ouverture)
uniform vec2 uSouris;                       // pixels, origine en haut à gauche
uniform float uLoupe;                       // rayon de la loupe, en pixels (0 = fermée)

const vec3 PAPIER = vec3(0.957, 0.965, 0.973);
const vec3 BLEU = vec3(0.059, 0.200, 0.647);
const vec3 VERT = vec3(0.353, 0.682, 0.243);

// Coordonnées « object-fit: cover » + object-position + échelle autour du centre.
vec2 couvre(vec2 uv, vec2 img, vec2 centre, float echelle) {
  float rc = uTaille.x / uTaille.y, ri = img.x / img.y;
  vec2 s = rc > ri ? vec2(1.0, ri / rc) : vec2(rc / ri, 1.0);
  vec2 decal = (1.0 - s) * centre;
  vec2 u = vec2(uv.x, 1.0 - uv.y);
  u = (u - 0.5) / echelle + 0.5;
  return decal + u * s;
}

float lum(sampler2D t, vec2 uv) { return dot(texture(t, uv).rgb, vec3(0.299, 0.587, 0.114)); }

// Le trait de plan : contours de Sobel, un trait plein et un trait fin.
vec3 plan(sampler2D t, vec2 uv, vec2 img) {
  vec2 px = 1.25 / img;
  float tl = lum(t, uv + px * vec2(-1, -1)), tc = lum(t, uv + px * vec2(0, -1)), tr = lum(t, uv + px * vec2(1, -1));
  float ml = lum(t, uv + px * vec2(-1, 0)), mr = lum(t, uv + px * vec2(1, 0));
  float bl = lum(t, uv + px * vec2(-1, 1)), bc = lum(t, uv + px * vec2(0, 1)), br = lum(t, uv + px * vec2(1, 1));
  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
  float bord = smoothstep(0.16, 0.52, length(vec2(gx, gy)));
  // Quadrillage : un fin tous les 24 px, un appuyé tous les 120 px.
  vec2 g = gl_FragCoord.xy;
  float fin = 1.0 - smoothstep(0.0, 1.0, min(mod(g.x, 24.0), mod(g.y, 24.0)));
  float fort = 1.0 - smoothstep(0.0, 1.2, min(mod(g.x, 120.0), mod(g.y, 120.0)));
  vec3 c = PAPIER;
  c = mix(c, BLEU, fin * 0.07 + fort * 0.12);
  c = mix(c, BLEU, bord * 0.92);
  return c;
}

float doux(float x) { return x * x * (3.0 - 2.0 * x); }

void main() {
  vec2 uvA = couvre(vUv, uTailleA, uCentreA, uEchelleA);
  vec2 uvN = couvre(vUv, uTailleN, uCentreN, uEchelleN);
  vec3 ancienne = uSansAncienne > 0.5 ? PAPIER : texture(uAncienne, uvA).rgb;
  vec3 reel = texture(uNouvelle, uvN).rgb;
  vec3 trace = plan(uNouvelle, uvN, uTailleN);

  // Deux fronts en diagonale : le plan d'abord, le réel ensuite.
  float x = (vUv.x + (1.0 - vUv.y) * 0.18) / 1.18;
  float e = doux(clamp(uProgres, 0.0, 1.0));
  float fPlan = e * 1.45;
  float fReel = e * 1.45 - 0.45;
  vec3 c = x < fReel ? reel : (x < fPlan ? trace : ancienne);
  float px = 1.0 / uTaille.x;
  // Le front du réel : un filet vert, éclatant, avec son halo côté plan.
  float dR = x - fReel;
  c = mix(c, VERT, (1.0 - smoothstep(0.0, 2.5 * px, abs(dR))) * step(0.001, uProgres) * step(uProgres, 0.999));
  c += VERT * 0.35 * exp(-max(dR, 0.0) / (40.0 * px)) * step(0.0, dR) * step(fReel, 1.0) * step(0.001, uProgres);
  // Le front du plan : un trait bleu fin.
  c = mix(c, BLEU, (1.0 - smoothstep(0.0, 1.5 * px, abs(x - fPlan))) * step(fPlan, 1.05) * step(0.001, uProgres));

  // La loupe : le plan sous le bâtiment, cerclé d'un trait bleu et d'une graduation.
  if (uLoupe > 0.5) {
    vec2 ici = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
    float d = distance(ici, uSouris);
    float dedans = 1.0 - smoothstep(uLoupe - 1.0, uLoupe, d);
    c = mix(c, trace, dedans);
    float anneau = 1.0 - smoothstep(0.0, 1.4, abs(d - uLoupe));
    c = mix(c, BLEU, anneau);
    float a = atan(ici.y - uSouris.y, ici.x - uSouris.x);
    float graduation = step(0.82, fract(a * 36.0 / 6.2831853)) * (1.0 - smoothstep(0.0, 1.0, abs(d - uLoupe - 6.0) - 3.0));
    c = mix(c, BLEU, graduation * 0.7);
  }
  couleur = vec4(c, 1.0);
}`;

export type Image = { photo: HTMLImageElement; centre: [number, number] };

export type PlanVivant = {
  /** Joue le passage vers la vue `vers` (l'ancienne est celle affichée). `ouverture` : depuis le papier. */
  passer: (vers: number, ouverture?: boolean) => Promise<void>;
  /** Position de la souris dans le canevas (pixels CSS), ou null pour fermer la loupe. */
  loupe: (x: number | null, y?: number) => void;
  detruire: () => void;
};

const DUREE_MS = 1700;

function compiler(gl: WebGL2RenderingContext, type: number, source: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, source);
  // Le statut est lu après l’édition des liens : le lire ici bloquerait la page.
  gl.compileShader(s);
  return s;
}

/** Le zoom lent des <img> (globals : 1,06 vers 1 en 7,5 s, courbe « ease ») : le canevas le suit. */
function echelleAuTemps(ms: number) {
  const t = Math.min(1, ms / 7500);
  return 1.06 - 0.06 * (1 - Math.pow(1 - t, 2.2));
}

export function creerPlanVivant(canevas: HTMLCanvasElement, images: readonly Image[], depart: number, surFin: () => void): PlanVivant | null {
  const gl = canevas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  let detruit = false;
  // Avec KHR_parallel_shader_compile, la compilation se fait hors du fil principal :
  // on attend qu’elle soit finie avant de lire son résultat.
  const parallele = gl.getExtension("KHR_parallel_shader_compile");
  const prog = gl.createProgram()!;
  const shaders = [compiler(gl, gl.VERTEX_SHADER, SOMMETS), compiler(gl, gl.FRAGMENT_SHADER, FRAGMENTS)];
  shaders.forEach((s) => gl.attachShader(prog, s));
  gl.linkProgram(prog);
  const tampon = gl.createBuffer();
  const noms = ["uTaille", "uTailleA", "uTailleN", "uCentreA", "uCentreN", "uEchelleA", "uEchelleN", "uProgres", "uSansAncienne", "uSouris", "uLoupe"] as const;
  const u = {} as Record<(typeof noms)[number], WebGLUniformLocation | null>;
  const lie = new Promise<boolean>((fin) => {
    const verifier = () => {
      if (detruit) return fin(false);
      if (parallele && !gl.getProgramParameter(prog, parallele.COMPLETION_STATUS_KHR)) return void setTimeout(verifier, 16);
      fin(Boolean(gl.getProgramParameter(prog, gl.LINK_STATUS)));
    };
    setTimeout(verifier, 0);
  }).then((ok) => {
    shaders.forEach((s) => gl.deleteShader(s));
    if (!ok || detruit) {
      // La galerie HTML reste affichée.
      disponible = false;
      delete canevas.dataset.visible;
      return false;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const lieu = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(lieu);
    gl.vertexAttribPointer(lieu, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(prog, "uAncienne"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "uNouvelle"), 1);
    for (const n of noms) u[n] = gl.getUniformLocation(prog, n);
    return true;
  });

  // Textures chargées à la demande, réduites à 1600 px de large au plus.
  const textures = new Map<number, Promise<{ tex: WebGLTexture; l: number; h: number } | null>>();
  let disponible = true;
  const charger = (i: number) => {
    let t = textures.get(i);
    if (!t) {
      const { photo } = images[i];
      t = photo
        .decode()
        .then(() => createImageBitmap(photo))
        .then(async (bmp) => {
          const l = Math.min(1600, bmp.width);
          const h = Math.round((bmp.height * l) / bmp.width);
          const petit = l < bmp.width ? await createImageBitmap(bmp, { resizeWidth: l, resizeHeight: h, resizeQuality: "high" }) : bmp;
          const tex = gl.createTexture()!;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, petit);
          if (petit !== bmp) petit.close();
          bmp.close();
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          return { tex, l, h };
        })
        .catch(() => {
          // Une rotation peut interrompre le décodage. La galerie HTML prend le relais.
          disponible = false;
          delete canevas.dataset.visible;
          return null;
        });
      textures.set(i, t);
    }
    return t;
  };

  let actuelle = depart;
  let debutVue = performance.now();
  let souris: [number, number] | null = null;
  let rayon = 0;
  let cibleRayon = 0;
  let enCours = false;
  let image = 0;
  const etat = { progres: 1, sansAncienne: 0, a: depart, n: depart, debutAncienne: debutVue };

  const ajuster = () => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const l = Math.round(canevas.clientWidth * ratio);
    const h = Math.round(canevas.clientHeight * ratio);
    if (canevas.width !== l || canevas.height !== h) {
      canevas.width = l;
      canevas.height = h;
    }
    gl.viewport(0, 0, l, h);
    return ratio;
  };

  const dessiner = async () => {
    const [pret, A, N] = await Promise.all([lie, charger(etat.a), charger(etat.n)]);
    if (!pret) return;
    if (detruit || !A || !N) {
      delete canevas.dataset.visible;
      return;
    }
    const ratio = ajuster();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, N.tex);
    const now = performance.now();
    gl.uniform2f(u.uTaille, canevas.width, canevas.height);
    gl.uniform2f(u.uTailleA, A.l, A.h);
    gl.uniform2f(u.uTailleN, N.l, N.h);
    gl.uniform2f(u.uCentreA, ...images[etat.a].centre);
    gl.uniform2f(u.uCentreN, ...images[etat.n].centre);
    gl.uniform1f(u.uEchelleA, echelleAuTemps(now - etat.debutAncienne));
    gl.uniform1f(u.uEchelleN, echelleAuTemps(now - debutVue));
    gl.uniform1f(u.uProgres, etat.progres);
    gl.uniform1f(u.uSansAncienne, etat.sansAncienne);
    gl.uniform2f(u.uSouris, (souris?.[0] ?? -999) * ratio, (souris?.[1] ?? -999) * ratio);
    gl.uniform1f(u.uLoupe, rayon * ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const boucle = () => {
    image = 0;
    if (!disponible || detruit) return;
    rayon += (cibleRayon - rayon) * 0.18;
    if (Math.abs(cibleRayon - rayon) < 0.5) rayon = cibleRayon;
    void dessiner();
    // Au repos (ni passage ni loupe), le canevas s'efface : les vraies <img> reprennent la main.
    if (!enCours && rayon <= 0.5) {
      delete canevas.dataset.visible;
      return;
    }
    canevas.dataset.visible = "";
    image = requestAnimationFrame(boucle);
  };
  const demander = () => {
    if (!image) image = requestAnimationFrame(boucle);
  };

  void charger(depart).then(() => charger((depart + 1) % images.length));

  return {
    async passer(vers, ouverture = false) {
      const anciennePrise = actuelle;
      const debutAncienne = debutVue;
      actuelle = vers;
      const [avant, apres] = await Promise.all([charger(anciennePrise), charger(vers)]);
      if (detruit || !disponible || !avant || !apres) return;
      debutVue = performance.now();
      Object.assign(etat, { a: anciennePrise, n: vers, sansAncienne: ouverture ? 1 : 0, progres: 0, debutAncienne });
      enCours = true;
      canevas.dataset.visible = "";
      const debut = performance.now();
      await new Promise<void>((fin) => {
        const pas = () => {
          etat.progres = Math.min(1, (performance.now() - debut) / DUREE_MS);
          if (etat.progres >= 1 || detruit) return fin();
          requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
        demander();
      });
      enCours = false;
      demander();
      void charger((vers + 1) % images.length);
      surFin();
    },
    loupe(x, y) {
      souris = x === null ? souris : [x, y ?? 0];
      cibleRayon = x === null ? 0 : Math.min(130, canevas.clientWidth * 0.16);
      demander();
    },
    detruire() {
      detruit = true;
      cancelAnimationFrame(image);
      textures.forEach((t) => t.then((texture) => texture && gl.deleteTexture(texture.tex)));
      gl.deleteBuffer(tampon);
      gl.deleteProgram(prog);
    },
  };
}
