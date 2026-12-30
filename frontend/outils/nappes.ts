/**
 * Calcule d'avance la nappe de chaque portrait, pour que la galerie s'affiche en couleurs sans attendre.
 *
 *     node outils/nappes.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { nappe } from "../src/lib/couleurs.ts";

const FICHIER = "public/plats/photos.json";
const portraits = JSON.parse(readFileSync(FICHIER, "utf8"));
for (const p of Object.values<{ fichier: string; nappe?: unknown }>(portraits)) {
  const im = sharp(`public/plats/${p.fichier}`);
  const { width, height } = await im.metadata();
  const cote = Math.min(width!, height!);
  // Le même carré que dans src/lib/photo.ts : le centre de l'assiette
  const c = Math.round(cote * 0.64);
  const pixels = await im.extract({ left: Math.round((width! - c) / 2), top: Math.round((height! - c) / 2), width: c, height: c }).resize(58, 58).ensureAlpha().raw().toBuffer();
  p.nappe = nappe(pixels);
}
writeFileSync(FICHIER, `${JSON.stringify(portraits, null, 1)}\n`);
