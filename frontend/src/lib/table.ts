import { createContext, type ReactNode, useContext, useEffect } from "react";
import { INDIGO, type Nappe } from "./couleurs";

/** Ce qu'il y a sur la table : une nappe, une assiette, un plat. Chaque page dresse la sienne. */
export interface Table {
  nappe: Nappe;
  graine: number;
  photo?: string;
  alt?: string;
  /** Où le modèle a regardé : une grille de 0 à 1. */
  regard?: { carte: number[]; cote: number };
  tourne?: boolean;
  /** Ce qui se pose dans l'assiette vide. */
  dedans?: ReactNode;
}
export const VIDE: Table = { nappe: INDIGO, graine: 5 };
/** `null` : une page sans table. */
export const ContexteTable = createContext<(t: Table | null) => void>(() => {});

export function useTable(table: Table | null) {
  const dresser = useContext(ContexteTable);
  useEffect(() => dresser(table), [dresser, table]);
}
