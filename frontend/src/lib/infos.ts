import donnees from "../../public/modele/infos.json";
import jeu from "../../public/jeu/photos.json";
import portraits from "../../public/plats/photos.json";
import type { Nappe } from "./couleurs";
import type { Infos } from "./lecture";

/** Écrits par l'entraînement (voir lanla/). Le site n'affiche que ces chiffres-là. */
export interface Credit {
  auteur: string;
  licence: string;
  page: string;
}
export interface PhotoJeu extends Credit {
  fichier: string;
  plat: string;
  /** Proposée à ceux qui n'ont pas de photo sous la main. */
  essai?: boolean;
}
export interface Portrait extends Credit {
  fichier: string;
  nappe: Nappe;
}
export interface Mesures {
  photos: number;
  auteurs: number;
  test: number;
  juste: number;
  dans_trois: number;
  refus: { photos: number; refusees: number; connus_refuses: number };
  plats: Record<string, { photos: number; test: number; trouves: number; confondu?: string }>;
}
export const INFOS = donnees as Infos & { mesures: Mesures };
export const JEU = jeu as PhotoJeu[];
export const PORTRAITS = portraits as Record<string, Portrait>;
export const CONNUS = INFOS.classes.filter((c) => c !== "autre");
