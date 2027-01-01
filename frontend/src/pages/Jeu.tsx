import { useEffect, useMemo, useState } from "react";
import { Credits } from "../composants/Credits";
import { INDIGO, type Nappe } from "../lib/couleurs";
import { pourcent } from "../lib/format";
import { CONNUS, JEU, type PhotoJeu } from "../lib/infos";
import { t, titrer } from "../lib/langue";
import { alea, graineDe } from "../lib/medaillon";
import { preparerModele, type Regard, regarder } from "../lib/modele";
import { couleursDe, lirePhoto } from "../lib/photo";
import { nomPlat, PLATS } from "../lib/plats";
import { type Table, useTable } from "../lib/table";

const TOURS = 10;

/** Dix photos de plats différents, chacune avec trois fausses pistes : d'abord les plats avec qui on le confond. */
export function tirer(graine: number, photos: PhotoJeu[] = JEU, connus: string[] = CONNUS) {
  const h = alea(graine);
  const melanger = <T,>(l: T[]) => l.map((x) => ({ x, k: h() })).sort((a, b) => a.k - b.k).map((e) => e.x);
  const vus = new Set<string>();
  return melanger(photos)
    .filter((p) => !vus.has(p.plat) && vus.add(p.plat))
    .slice(0, TOURS)
    .map((photo) => {
      const cousins = (PLATS[photo.plat]?.cousins ?? []).filter((c) => connus.includes(c));
      const reste = melanger(connus.filter((c) => c !== photo.plat && !cousins.includes(c)));
      return { photo, choix: melanger([photo.plat, ...[...melanger(cousins), ...reste].slice(0, 3)]) };
    });
}

export function Jeu() {
  const [graine, regrainer] = useState(() => Math.floor(Math.random() * 1e9));
  const partie = useMemo(() => tirer(graine), [graine]);
  const [tour, avancer] = useState(0);
  const [reponses, repondre] = useState<string[]>([]);
  // Rangés par photo : une réponse qui arrive après « Photo suivante » compte quand même, et au bon endroit
  const [avis, noter] = useState<Record<string, Regard>>({});
  const [couleurs, teindre] = useState<Record<string, Nappe>>({});
  const fini = tour >= partie.length;
  const { photo, choix } = partie[Math.min(tour, partie.length - 1)];
  const url = `/jeu/${photo.fichier}`;

  useEffect(preparerModele, []);
  useEffect(() => {
    if (fini) return;
    // Le modèle répond pour de vrai, en même temps que toi, et garde sa réponse pour lui
    lirePhoto(url)
      .then((image) => {
        // Avant de donner la photo au modèle : après, la page ne peut plus la lire
        const nappe = couleursDe(image);
        teindre((c) => ({ ...c, [photo.fichier]: nappe }));
        return regarder(image);
      })
      .then((r) => noter((a) => ({ ...a, [photo.fichier]: r })))
      .catch(() => {});
  }, [url, photo.fichier, fini]);

  const mienne = reponses[tour];
  /** Sa réponse parmi les quatre seulement : les mêmes règles que pour toi. */
  const sienne = (i: number) => {
    const quatre = avis[partie[i]?.photo.fichier]?.rang.filter((r) => partie[i].choix.includes(r.id));
    return quatre && { id: quatre[0].id, proba: quatre[0].proba / quatre.reduce((s, r) => s + r.proba, 0) };
  };
  const elle = sienne(tour);
  const joues = Array.from({ length: Math.min(reponses.length, partie.length) }, (_, i) => i);
  const toi = joues.filter((i) => reponses[i] === partie[i].photo.plat).length;
  const machine = joues.filter((i) => sienne(i)?.id === partie[i].photo.plat).length;

  const nappe = couleurs[photo.fichier] ?? couleurs[partie[tour - 1]?.photo.fichier] ?? INDIGO;
  const devine = mienne ? nomPlat(photo.plat) : t("Le plat à deviner", "The dish to guess");
  const table = useMemo<Table>(() => ({ nappe, graine: graineDe(photo.fichier), photo: url, alt: devine }), [nappe, photo.fichier, url, devine]);
  useTable(table);
  titrer(t("Toi ou la machine | Lanla", "You or the machine | Lanla"), t("Dix photos que le modèle n’a jamais vues : devine le plat avant lui.", "Ten photos the model has never seen: guess the dish before it does."));

  const score = (
    <section className="pied score" aria-label={t("Le score", "The score")}>
      <div>
        {t("Toi", "You")}
        <strong>{toi}</strong>
      </div>
      <div>
        {t("La machine", "The machine")}
        <strong>{machine}</strong>
      </div>
      {!fini && <span>{t(`Photo ${tour + 1} sur ${partie.length}`, `Photo ${tour + 1} of ${partie.length}`)}</span>}
    </section>
  );

  if (fini)
    return (
      <>
        <main id="contenu" className="colonne">
          <h1 className="grand">{toi > machine ? t("Tu as gagné !", "You win!") : toi === machine ? t("Égalité !", "It’s a draw!") : t("La machine gagne", "The machine wins")}</h1>
          <p>
            {t(`Tu as trouvé ${toi} plats sur ${partie.length}, et la machine ${machine}.`, `You found ${toi} dishes out of ${partie.length}, and the machine found ${machine}.`)}
          </p>
          <div className="boutons">
            <button
              type="button"
              className="plein"
              onClick={() => {
                repondre([]);
                avancer(0);
                regrainer(graine + 1);
              }}
            >
              {t("Rejouer", "Play again")}
            </button>
          </div>
        </main>
        {score}
      </>
    );

  return (
    <>
      <main id="contenu" className="colonne">
        <h1>{t("Toi ou la machine ?", "You or the machine?")}</h1>
        {tour === 0 && !mienne && <p>{t("Dix photos que le modèle n’a jamais vues. Réponds avant de voir ce qu’il en pense.", "Ten photos the model has never seen. Answer before you see what it thinks.")}</p>}
        <div className="choix">
          {choix.map((c) => (
            <button key={c} type="button" disabled={mienne !== undefined} className={!mienne ? "" : c === photo.plat ? "bon" : c === mienne ? "faux" : "passe"} onClick={() => repondre((r) => [...r, c])}>
              {nomPlat(c)}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="suite">
          {mienne && (
            <>
              <p>
                {mienne === photo.plat ? t("Bien vu. ", "Well spotted. ") : t(`C’était : ${nomPlat(photo.plat)}. `, `It was: ${nomPlat(photo.plat)}. `)}
                {elle
                  ? elle.id === photo.plat
                    ? t(`La machine l’a trouvé aussi, sûre à ${pourcent(elle.proba)}.`, `The machine got it too, ${pourcent(elle.proba)} sure.`)
                    : t(`La machine s’est trompée : elle a dit ${nomPlat(elle.id)}.`, `The machine got it wrong: it said ${nomPlat(elle.id)}.`)
                  : t("La machine réfléchit encore.", "The machine is still thinking.")}
              </p>
              <div className="boutons">
                <button type="button" className="plein" onClick={() => avancer(tour + 1)}>
                  {tour + 1 < partie.length ? t("Photo suivante", "Next photo") : t("Voir le résultat", "See the result")}
                </button>
              </div>
              <Credits {...photo} />
            </>
          )}
        </div>
      </main>
      {score}
    </>
  );
}
