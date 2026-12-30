import { langue } from "./langue";

const region = () => (langue() === "fr" ? "fr-FR" : "en-GB");
/** Jamais « 100 % » ni « 0 % » : un modèle n'est jamais certain. */
export const pourcent = (x: number) => new Intl.NumberFormat(region(), { style: "percent", maximumFractionDigits: 0 }).format(x > 0.994 && x < 1 ? 0.99 : x > 0 && x < 0.005 ? 0.01 : x);
export const nombre = (x: number) => new Intl.NumberFormat(region()).format(x);
