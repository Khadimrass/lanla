/** Lire la réponse du modèle. Il donne, pour chaque plat, une carte de petites notes : une par zone de la photo. */
export interface Infos {
  /** Dans l'ordre des sorties du modèle. Le dernier, « autre », veut dire : aucun de ces plats. */
  classes: string[];
  biais: number[];
  temperature: number;
  taille: number;
  moyenne: number[];
  ecart: number[];
  /** En dessous de cette probabilité, le site dit qu'il ne sait pas. */
  seuil: number;
  poids: number;
}
export interface Lecture {
  /** Du plus probable au moins probable. */
  rang: { id: string; proba: number }[];
  /** Où se trouvent, sur la photo, les indices en faveur du premier : une grille de 0 à 1. */
  carte: number[];
  cote: number;
}

export function douxmax(notes: number[], temperature = 1): number[] {
  const m = Math.max(...notes);
  const e = notes.map((x) => Math.exp((x - m) / temperature));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/** `cartes` : une grille cote × cote par plat, à la suite. La note d'un plat est la moyenne de sa grille : la carte dit donc exactement d'où elle vient. */
export function lire(cartes: ArrayLike<number>, infos: Infos): Lecture {
  const k = infos.classes.length;
  const zones = cartes.length / k;
  const cote = Math.round(Math.sqrt(zones));
  const notes = infos.classes.map((_, c) => {
    let s = 0;
    for (let i = 0; i < zones; i++) s += cartes[c * zones + i];
    return s / zones + infos.biais[c];
  });
  const p = douxmax(notes, infos.temperature);
  const rang = infos.classes.map((id, i) => ({ id, proba: p[i], i })).sort((a, b) => b.proba - a.proba);
  const c = rang[0].i;
  const brute = Array.from({ length: zones }, (_, i) => Math.max(0, cartes[c * zones + i]));
  const haut = Math.max(...brute, 1e-6);
  return { rang: rang.map(({ id, proba }) => ({ id, proba })), carte: brute.map((x) => x / haut), cote };
}

/** Le plus grand carré au centre de la photo : c'est ce que le modèle regarde, et ce que l'assiette montre. */
export function carre(largeur: number, hauteur: number) {
  const cote = Math.min(largeur, hauteur);
  return { x: (largeur - cote) / 2, y: (hauteur - cote) / 2, cote };
}

/** Pixels RVBA vers les nombres attendus par le modèle : trois plans de couleur, centrés et réduits. */
export function tenseur(pixels: ArrayLike<number>, moyenne: number[], ecart: number[]): Float32Array {
  const n = pixels.length / 4;
  const v = new Float32Array(3 * n);
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) v[c * n + i] = (pixels[i * 4 + c] / 255 - moyenne[c]) / ecart[c];
  return v;
}
