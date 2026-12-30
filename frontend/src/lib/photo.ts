import { type Nappe, nappe } from "./couleurs";
import { carre } from "./lecture";


/** Une photo du site, prête pour le modèle. Le navigateur la transfère au modèle, qui la garde : on en refait une à chaque fois. */
export async function lirePhoto(source: Blob | string): Promise<ImageBitmap> {
  if (typeof source !== "string") return createImageBitmap(source);
  const r = await fetch(source);
  if (!r.ok) throw new Error(`photo : ${r.status}`);
  return createImageBitmap(await r.blob());
}

/** Les couleurs du plat, prises au centre de l'assiette : les bords montrent souvent la table. */
export function couleursDe(image: ImageBitmap): Nappe {
  const n = 58;
  const { x, y, cote } = carre(image.width, image.height);
  const marge = cote * 0.18;
  const c = Object.assign(document.createElement("canvas"), { width: n, height: n }).getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  c.drawImage(image, x + marge, y + marge, cote - 2 * marge, cote - 2 * marge, 0, 0, n, n);
  return nappe(c.getImageData(0, 0, n, n).data);
}
