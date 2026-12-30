import { useSyncExternalStore } from "react";
import type { Lecture } from "./lecture";

/** Le lien entre la page et le modèle, qui travaille dans un autre fil. */
export interface Etat {
  part: number;
  pret: boolean;
  erreur: boolean;
}
export type Regard = Lecture & { ms: number };

let etat: Etat = { part: 0, pret: false, erreur: false };
const abonnes = new Set<() => void>();
const dire = (e: Partial<Etat>) => {
  etat = { ...etat, ...e };
  for (const f of abonnes) f();
};
export const useModele = () =>
  useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => etat,
  );

let ouvrier: Worker | undefined;
let numero = 0;
const attentes = new Map<number, { oui: (r: Regard) => void; non: (e: Error) => void }>();

function demander(image?: ImageBitmap): Promise<Regard> {
  if (!ouvrier) {
    ouvrier = new Worker(new URL("./ouvrier.ts", import.meta.url), { type: "module" });
    ouvrier.onmessage = ({ data }) => {
      if (data.genre === "avance") return dire({ part: data.part });
      if (data.genre === "pret") return dire({ pret: true, part: 1 });
      const a = attentes.get(data.id);
      attentes.delete(data.id);
      if (data.genre === "erreur") {
        dire({ erreur: !etat.pret });
        a?.non(new Error(data.message));
      } else a?.oui({ ...data.lecture, ms: data.ms });
    };
  }
  dire({ erreur: false });
  const id = ++numero;
  const promesse = new Promise<Regard>((oui, non) => attentes.set(id, { oui, non }));
  ouvrier.postMessage({ id, image }, image ? [image] : []);
  return promesse;
}
/** Commence le téléchargement avant qu'on en ait besoin. */
export const preparerModele = () => {
  if (!etat.pret) demander().catch(() => {});
};
export const regarder = (image: ImageBitmap) => demander(image);
