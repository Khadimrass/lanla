import { type CSSProperties, type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { changerLangue, langue, t } from "../lib/langue";
import { medaillon } from "../lib/medaillon";
import { ContexteTable, type Table, VIDE } from "../lib/table";

function Langues() {
  return (
    <div className="langues" role="group" aria-label={t("Langue", "Language")}>
      {(["fr", "en"] as const).map((l) => (
        <button key={l} type="button" lang={l} aria-label={l === "fr" ? "FR, français" : "EN, English"} aria-pressed={langue() === l} onClick={() => changerLangue(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/** La grille du modèle, agrandie en douceur, sert de masque : la photo reste claire là où il a trouvé ses indices. */
function masque({ carte, cote }: { carte: number[]; cote: number }): string {
  const c = document.createElement("canvas");
  c.width = c.height = cote;
  const x = c.getContext("2d");
  if (!x) return "none";
  const im = x.createImageData(cote, cote);
  carte.forEach((v, i) => {
    im.data[i * 4 + 3] = Math.round(255 * Math.min(1, v * 1.1) ** 1.4);
  });
  x.putImageData(im, 0, 0);
  return `url(${c.toDataURL()})`;
}

function Assiette({ table }: { table: Table }) {
  const { photo, alt = "", regard, dedans } = table;
  const trou = useMemo(() => (regard ? masque(regard) : undefined), [regard]);
  return (
    <div className="assiette">
      <div className="creux">
        {photo ? <img key={photo} src={photo} alt={alt} className={regard ? "plat eteint" : "plat"} /> : dedans}
        {photo && trou && <img src={photo} alt="" className="plat vu" style={{ maskImage: trou, WebkitMaskImage: trou }} />}
      </div>
    </div>
  );
}

const variables = ({ nappe: n }: Table) => ({ "--fond": n.fond, "--encre": n.encre, "--autre": n.autre, "--clair": n.clair, "--nuit": n.nuit }) as CSSProperties;

export function Cadre({ children }: { children: ReactNode }) {
  const [table, dresser] = useState<Table | null>(VIDE);
  const t0 = table ?? VIDE;
  const { nappe, graine } = t0;
  const dessin = useMemo(() => ({ __html: medaillon(nappe, graine) }), [nappe, graine]);

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", nappe.fond);
    document.documentElement.style.backgroundColor = nappe.fond;
  }, [nappe]);

  return (
    <div className={table ? "page" : "page sans-table"} style={variables(t0)}>
      <a className="evitement" href="#contenu">
        {t("Aller au contenu", "Skip to content")}
      </a>
      {table && (
        <section className="table" aria-label={t("L’assiette", "The plate")}>
          <div className={t0.tourne ? "nappe tourne" : "nappe"} aria-hidden="true">
            <svg key={`${graine}${nappe.fond}`} viewBox="-1000 -1000 2000 2000" dangerouslySetInnerHTML={dessin} />
          </div>
          <Assiette table={t0} />
        </section>
      )}
      <header className="entete">
        <Link to="/" className="marque">
          Lanla
        </Link>
        <nav aria-label={t("Pages", "Pages")}>
          <NavLink to="/" end>
            <span className="large">{t("Reconnaître", "Recognise")}</span>
            <span className="etroit">{t("Photo", "Photo")}</span>
          </NavLink>
          <NavLink to="/jeu">
            <span className="large">{t("Toi ou la machine", "You or the machine")}</span>
            <span className="etroit">{t("Jeu", "Game")}</span>
          </NavLink>
          <NavLink to="/plats">
            <span className="large">{t("Les plats", "The dishes")}</span>
            <span className="etroit">{t("Plats", "Dishes")}</span>
          </NavLink>
          <NavLink to="/methode">{t("Méthode", "Method")}</NavLink>
        </nav>
        <Langues />
      </header>
      <ContexteTable value={dresser}>{children}</ContexteTable>
    </div>
  );
}
