import { type CSSProperties, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { Credits } from "../composants/Credits";
import { CONNUS, INFOS, PORTRAITS } from "../lib/infos";
import { t, titrer } from "../lib/langue";
import { graineDe } from "../lib/medaillon";
import { nomPlat, PLATS, REGIONS, type Region } from "../lib/plats";
import { type Table, useTable } from "../lib/table";

function Fiche({ id }: { id: string }) {
  const p = PORTRAITS[id];
  const table = useMemo<Table>(() => ({ nappe: p.nappe, graine: graineDe(id), photo: `/plats/${p.fichier}`, alt: nomPlat(id) }), [id, p]);
  useTable(table);
  const plat = PLATS[id];
  const m = INFOS.mesures.plats[id];
  const suivant = CONNUS[(CONNUS.indexOf(id) + 1) % CONNUS.length];
  titrer(`${nomPlat(id)} | Lanla`, t(...plat.histoire));
  return (
    <main id="contenu" className="colonne">
      <h1 className={nomPlat(id).length > 9 ? "nom long" : "nom"}>{nomPlat(id)}</h1>
      <p className="pays">{t(...plat.pays)}</p>
      <p>{t(...plat.histoire)}</p>
      <p className="petit">
        {m.trouves === 0
          ? t(`Sur ${m.test} photos jamais vues, le modèle ne l’a jamais reconnu. Il lui faudrait plus d’exemples.`, `Out of ${m.test} photos it had never seen, the model never recognised it. It would need more examples.`)
          : t(`Sur ${m.test} photos jamais vues, le modèle l’a reconnu ${m.trouves} fois.`, `Out of ${m.test} photos it had never seen, the model recognised it ${m.trouves} times.`)}
        {m.confondu && t(` Il le confond surtout avec : ${nomPlat(m.confondu)}.`, ` It mostly mistakes it for: ${nomPlat(m.confondu)}.`)}
      </p>
      <div className="boutons">
        <Link className="plein" to={`/plats/${suivant}`}>
          {nomPlat(suivant)}
        </Link>
        <Link className="simple" to="/plats">
          {t("Tous les plats", "All the dishes")}
        </Link>
      </div>
      <Credits {...p} />
    </main>
  );
}

function Tous() {
  useTable(null);
  titrer(t("Les plats | Lanla", "The dishes | Lanla"), t(`Les ${CONNUS.length} plats que Lanla reconnaît, du Maroc à l’Afrique du Sud.`, `The ${CONNUS.length} dishes Lanla recognises, from Morocco to South Africa.`));
  return (
    <main id="contenu" className="galerie">
      <h1>{t(`${CONNUS.length} plats, un continent`, `${CONNUS.length} dishes, one continent`)}</h1>
      {(Object.keys(REGIONS) as Region[]).map((r) => {
        const ids = CONNUS.filter((id) => PLATS[id].region === r);
        return (
          ids.length > 0 && (
            <section key={r}>
              <h2>{t(...REGIONS[r])}</h2>
              <ul>
                {ids.map((id) => {
                  const { fichier, nappe } = PORTRAITS[id];
                  return (
                    <li key={id}>
                      <Link to={`/plats/${id}`} style={{ "--a": nappe.fort, "--b": nappe.clair, "--c": nappe.autre } as CSSProperties}>
                        <span className="rond">
                          <img src={`/plats/${fichier}`} alt="" width="180" height="180" loading="lazy" />
                        </span>
                        {nomPlat(id)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )
        );
      })}
    </main>
  );
}

export function Plats() {
  const { id } = useParams();
  return id && CONNUS.includes(id) ? <Fiche key={id} id={id} /> : <Tous />;
}
