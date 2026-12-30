/** Les couleurs d'une photo : on regroupe les pixels proches, puis on choisit cinq rôles pour la nappe. */
export interface Nappe {
  sombre: boolean;
  fond: string;
  encre: string;
  fort: string;
  autre: string;
  clair: string;
  nuit: string;
}
interface Groupe {
  L: number;
  C: number;
  h: number;
  part: number;
}
type Trio = [number, number, number];

const lineaire = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const octet = (c: number) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));

/** sRVB vers OKLab : dans cet espace, deux couleurs proches pour l'œil le sont aussi par le calcul. */
export function versOk(r: number, g: number, b: number): Trio {
  [r, g, b] = [lineaire(r), lineaire(g), lineaire(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function versRvb(L: number, a: number, b: number): Trio {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const hexa = (c: Trio) => `#${c.map((x) => octet(x).toString(16).padStart(2, "0")).join("")}`;

/** Clarté, saturation, teinte. Si l'écran ne sait pas montrer cette couleur, on la désature jusqu'à ce qu'il sache. */
export function couleur(L: number, C: number, h: number): string {
  for (; C > 0; C -= 0.004) {
    const c = versRvb(L, C * Math.cos(h), C * Math.sin(h));
    if (c.every((x) => x > -0.001 && x < 1.001)) return hexa(c);
  }
  return hexa(versRvb(L, 0, 0));
}

/** K-moyennes, avec un départ qui prend chaque fois le pixel le plus éloigné des groupes déjà choisis. */
export function groupes(pixels: ArrayLike<number>, k = 6): Groupe[] {
  const P: Trio[] = [];
  for (let i = 0; i < pixels.length; i += 4) P.push(versOk(pixels[i], pixels[i + 1], pixels[i + 2]));
  const loin = (a: Trio, b: Trio) => (a[0] - b[0]) ** 2 * 0.6 + (a[1] - b[1]) ** 2 * 2.4 + (a[2] - b[2]) ** 2 * 2.4;
  let centres: Trio[] = [P[P.length >> 1]];
  while (centres.length < k) {
    let q = 0;
    let suivant = P[0];
    for (const p of P) {
      const m = Math.min(...centres.map((c) => loin(p, c)));
      if (m > q) [q, suivant] = [m, p];
    }
    centres.push(suivant);
  }
  let parts: number[] = [];
  for (let tour = 0; tour < 14; tour++) {
    const S = centres.map(() => [0, 0, 0, 0]);
    for (const p of P) {
      let j = 0;
      let m = Infinity;
      centres.forEach((c, i) => {
        const e = loin(p, c);
        if (e < m) [m, j] = [e, i];
      });
      S[j][0] += p[0];
      S[j][1] += p[1];
      S[j][2] += p[2];
      S[j][3]++;
    }
    centres = S.map((s, i): Trio => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centres[i]));
    parts = S.map((s) => s[3] / P.length);
  }
  return centres.map((c, i) => ({ L: c[0], C: Math.hypot(c[1], c[2]), h: Math.atan2(c[2], c[1]), part: parts[i] }));
}

const ecart = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** La teinte moyenne des plats cuisinés. Presque tous tirent vers elle : on étire les écarts, pour que chaque nappe ait son caractère. */
const ROUX = 0.98;
const etirer = (h: number) => {
  const e = ecart(h, ROUX);
  return ROUX + Math.sign(e) * Math.min(2.4, Math.abs(e) * (e < 0 ? 1.7 : 1.45));
};

export function nappe(pixels: ArrayLike<number>): Nappe {
  const g = groupes(pixels).filter((x) => x.part > 0.015);
  const vifs = g
    .filter((x) => x.C > 0.04)
    .map((x) => ({ ...x, h: etirer(x.h), poids: x.part * (0.015 + x.C) * (0.45 + Math.abs(ecart(x.h, ROUX))) }))
    .sort((a, b) => b.poids - a.poids);
  const m = vifs[0] ?? { h: 1.6, C: 0.05 };
  const contraste = (x: { h: number; poids: number }) => Math.abs(ecart(x.h, m.h)) * Math.sqrt(x.poids);
  const s = vifs.slice(1).sort((a, b) => contraste(b) - contraste(a))[0];
  const h2 = s && Math.abs(ecart(s.h, m.h)) > 0.55 ? s.h : m.h + (m.h > 1 ? -1.15 : 1.05);
  const jour = g.reduce((somme, x) => somme + x.L * x.part, 0);
  const C = Math.max(0.1, Math.min(0.19, m.C * 1.5));
  // Un plat sombre donne une nappe sombre, avec un texte clair
  if (jour < 0.5)
    return {
      sombre: true,
      fond: couleur(0.33, Math.min(C, 0.11), m.h),
      encre: couleur(0.95, 0.04, h2),
      fort: couleur(0.62, C + 0.04, m.h),
      autre: couleur(0.72, 0.15, h2),
      clair: couleur(0.95, 0.035, m.h),
      nuit: couleur(0.21, 0.06, m.h),
    };
  const encre = couleur(0.24, 0.09, m.h - 0.1);
  return { sombre: false, fond: couleur(jour > 0.68 ? 0.88 : 0.79, C, m.h), encre, fort: couleur(0.6, C + 0.05, m.h), autre: couleur(0.42, 0.15, h2), clair: couleur(0.96, 0.03, m.h), nuit: encre };
}

/** La nappe d'avant le plat : un indigo, la teinture des tisserands d'Afrique de l'Ouest. */
export const INDIGO: Nappe = {
  sombre: true,
  fond: couleur(0.36, 0.15, 4.72),
  encre: couleur(0.96, 0.03, 1.6),
  fort: couleur(0.55, 0.17, 4.6),
  autre: couleur(0.8, 0.15, 1.45),
  clair: couleur(0.96, 0.03, 1.6),
  nuit: couleur(0.22, 0.1, 4.75),
};

/** Contraste entre deux couleurs, comme le mesurent les règles d'accessibilité (4,5 au moins pour du texte). */
export function contraste(a: string, b: string): number {
  const y = (h: string) => [1, 3, 5].reduce((s, i, j) => s + [0.2126, 0.7152, 0.0722][j] * lineaire(Number.parseInt(h.slice(i, i + 2), 16)), 0);
  const [c, d] = [y(a), y(b)].sort((x, z) => z - x);
  return (c + 0.05) / (d + 0.05);
}
