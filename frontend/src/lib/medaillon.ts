import type { Nappe } from "./couleurs";

/** Un médaillon de wax : des anneaux de motifs autour de l'assiette. La graine choisit leur ordre. */
const TOUR = Math.PI * 2;
const f = (x: number) => x.toFixed(1);

/** Un tirage au sort qui donne toujours la même suite pour la même graine. */
export function alea(graine: number) {
  let s = graine | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/** Un nombre tiré d'un mot, pour que le même plat ait toujours les mêmes motifs. */
export const graineDe = (mot: string) => [...mot].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7);

const repeter = (n: number, motif: string, decalage = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${f(((i + decalage) * 360) / n)})">${motif}</g>`).join("");
const cercle = (r: number, couleur: string, w: number) => `<circle r="${f(r)}" fill="none" stroke="${couleur}" stroke-width="${f(w)}"/>`;

type Motif = (r: number, e: number, n: number, p: Nappe) => string;
const MOTIFS: Record<string, { densite: number; dessin: Motif }> = {
  petales: {
    densite: 44,
    dessin(r, e, n, p) {
      const w = (TOUR * r) / n;
      const feuille = (a: number, b: number, c: number, d: number, k: number, couleur: string) =>
        `<path d="M${f(r + a)} 0C${f(r + b)} ${f(-w * k)} ${f(r + c)} ${f(-w * k * 0.85)} ${f(r + d)} 0C${f(r + c)} ${f(w * k * 0.85)} ${f(r + b)} ${f(w * k)} ${f(r + a)} 0Z" fill="${couleur}"/>`;
      return cercle(r + e / 2, p.fort, e) + repeter(n, feuille(3, e * 0.35, e * 0.75, e - 4, 0.5, p.clair) + feuille(e * 0.2, e * 0.45, e * 0.65, e * 0.8, 0.2, p.autre));
    },
  },
  cauris: {
    densite: 48,
    dessin(r, e, n, p) {
      const m = r + e / 2;
      const a = e * 0.4;
      const b = Math.min(((TOUR * m) / n) * 0.36, e * 0.3);
      const dents = [-0.45, -0.15, 0.15, 0.45].map((k) => `M${f(a * k)} ${f(-b * 0.42)}v${f(b * 0.84)}`).join("");
      return (
        cercle(m, p.nuit, e) +
        repeter(
          n,
          `<g transform="translate(${f(m)})"><ellipse rx="${f(a)}" ry="${f(b)}" fill="${p.clair}"/><path d="M${f(-a * 0.72)} 0H${f(a * 0.72)}${dents}" stroke="${p.nuit}" stroke-width="2.6" stroke-linecap="round"/></g>`,
        )
      );
    },
  },
  dents: {
    densite: 40,
    dessin(r, e, n, p) {
      const w = Math.PI / n;
      const point = (q: number, a: number) => `${f(q * Math.cos(a))} ${f(q * Math.sin(a))}`;
      const triangles = (haut: number, couleur: string) =>
        `<path fill="${couleur}" d="${Array.from({ length: n }, (_, i) => `M${point(r, (i * TOUR) / n - w)}L${point(haut, (i * TOUR) / n)}L${point(r, (i * TOUR) / n + w)}Z`).join("")}"/>`;
      return cercle(r + e / 2, p.autre, e) + triangles(r + e * 0.86, p.fond) + triangles(r + e * 0.45, p.nuit);
    },
  },
  yeux: {
    densite: 60,
    dessin(r, e, n, p) {
      const m = r + e / 2;
      const pas = (TOUR * m) / n;
      const q = Math.min(e * 0.4, pas * 0.42);
      const rond = (x: number, y: number, t: number, couleur: string) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(t)}" fill="${couleur}"/>`;
      return (
        cercle(m, p.clair, e) +
        repeter(n, rond(m, 0, q, p.fort) + rond(m, 0, q * 0.66, p.clair) + rond(m, 0, q * 0.4, p.nuit) + rond(r + e * 0.16, pas / 2, q * 0.17, p.autre) + rond(r + e * 0.84, pas / 2, q * 0.17, p.autre))
      );
    },
  },
  arcs: {
    densite: 56,
    dessin(r, e, n, p) {
      const w = (Math.PI * r) / n;
      const arche = (k: number, couleur: string) => `<path d="M${f(r)} ${f(-w * k)}C${f(r + e * k * 1.22)} ${f(-w * k)} ${f(r + e * k * 1.22)} ${f(w * k)} ${f(r)} ${f(w * k)}Z" fill="${couleur}"/>`;
      return cercle(r + e / 2, p.fort, e) + repeter(n, arche(1, p.fond) + arche(0.74, p.nuit) + arche(0.5, p.clair) + arche(0.26, p.autre));
    },
  },
  rayons: {
    densite: 26,
    dessin(r, e, n, p) {
      const t = r / n;
      return (
        cercle(r + e / 2, p.fond, e) +
        repeter(n, `<path d="M${f(r + e * 0.08)} 0H${f(r + e * 0.7)}" stroke="${p.encre}" stroke-width="${f(Math.min(9, t))}" stroke-linecap="round"/><circle cx="${f(r + e * 0.86)}" r="${f(Math.min(8, t))}" fill="${p.fort}"/>`) +
        repeter(n, `<circle cx="${f(r + e * 0.3)}" r="${f(Math.min(6, t * 0.7))}" fill="${p.autre}"/>`, 0.5)
      );
    },
  },
};
const LARGEURS = [58, 82, 50, 104, 74, 112, 100];

/** Le dessin, sur un cercle de rayon 1000. L'assiette occupe le centre, jusqu'au rayon 420. */
export function medaillon(p: Nappe, graine: number): string {
  const h = alea(graine);
  const noms = Object.keys(MOTIFS).map((nom) => ({ nom, cle: h() })).sort((a, b) => a.cle - b.cle).map((x) => x.nom);
  let r = 420;
  const anneaux = [...noms, noms[0]].map((nom, i) => {
    const e = LARGEURS[i];
    const { densite, dessin } = MOTIFS[nom];
    const n = Math.round((TOUR * (r + e / 2)) / (densite * (0.85 + i * 0.09)));
    // Un anneau sur deux tourne dans l'autre sens pendant que le modèle réfléchit
    const g = `<g class="anneau">${dessin(r, e, n, p)}${cercle(r + e, p.nuit, 5)}</g>`;
    r += e;
    return g;
  });
  // La craquelure du wax : la cire se fend dans le bain, et la teinture y laisse de fines veines
  let veines = "";
  for (let i = 0; i < 90; i++) {
    const a = h() * TOUR;
    const q = 440 + h() * 520;
    let [x, y, cap] = [q * Math.cos(a), q * Math.sin(a), h() * TOUR];
    veines += `M${f(x)} ${f(y)}`;
    for (let j = 0; j < 5; j++) {
      cap += (h() - 0.5) * 1.1;
      x += Math.cos(cap) * 17;
      y += Math.sin(cap) * 17;
      veines += `L${f(x)} ${f(y)}`;
    }
  }
  return `${anneaux.reverse().join("")}<path d="${veines}" fill="none" stroke="${p.clair}" stroke-width="1.5" opacity=".55"/>`;
}
