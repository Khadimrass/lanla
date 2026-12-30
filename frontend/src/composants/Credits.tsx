import type { Credit } from "../lib/infos";
import { t } from "../lib/langue";

/** Les photos sont libres, à condition de nommer leur auteur. */
export const Credits = ({ auteur, licence, page }: Credit) => (
  <p className="credit">
    {t("Photo : ", "Photo: ")}
    <a href={page} target="_blank" rel="noreferrer">
      {auteur}
    </a>
    {licence && `, ${licence}`}
  </p>
);
