import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Nappe } from "../lib/couleurs";
import { pourcent } from "../lib/format";
import { CONNUS, INFOS, JEU } from "../lib/infos";
import { t, titrer } from "../lib/langue";
import { graineDe } from "../lib/medaillon";
import { preparerModele, type Regard, regarder, useModele } from "../lib/modele";
import { couleursDe, lirePhoto } from "../lib/photo";
import { nomPlat, PLATS } from "../lib/plats";
import { type Table, useTable, VIDE } from "../lib/table";

/** Pour essayer sans rien avoir sous la main : des photos que le modèle n'a jamais vues. */
const ESSAIS = JEU.filter((p) => p.essai).slice(0, 4);

type Etape = { photo: string; nappe: Nappe; graine: number; reponse?: Regard; rate?: "photo" | "modele" };

export function Reconnaitre() {
  const [etape, passer] = useState<Etape | null>(null);
  const [montrer, voirRegard] = useState(false);
  const [dessus, survoler] = useState(false);
  const { part, pret } = useModele();
  const champ = useRef<HTMLInputElement>(null);
  const appareil = useRef<HTMLInputElement>(null);
  const essai = useRef(0);

  // Le modèle se télécharge dès l'arrivée : quand la photo est prête, lui aussi
  useEffect(preparerModele, []);

  const poser = useCallback(async (source: Blob | string) => {
    const moi = ++essai.current;
    voirRegard(false);
    let image: ImageBitmap;
    try {
      image = await lirePhoto(source);
    } catch {
      if (moi === essai.current) passer({ photo: "", nappe: VIDE.nappe, graine: VIDE.graine, rate: "photo" });
      return;
    }
    if (moi !== essai.current) return;
    const photo = typeof source === "string" ? source : URL.createObjectURL(source);
    const debut = { photo, nappe: couleursDe(image), graine: graineDe(photo.slice(-24)) };
    passer(debut);
    try {
      const reponse = await regarder(image);
      if (moi === essai.current) passer({ ...debut, reponse });
    } catch {
      if (moi === essai.current) passer({ ...debut, rate: "modele" });
    }
  }, []);
  const vider = useCallback(() => {
    essai.current++;
    passer(null);
    voirRegard(false);
  }, []);

  // Coller une image marche aussi
  useEffect(() => {
    const coller = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) poser(f);
    };
    addEventListener("paste", coller);
    return () => removeEventListener("paste", coller);
  }, [poser]);

  const choisie = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // pour pouvoir reprendre la même
    if (f) poser(f);
  };

  const { photo, nappe, graine, reponse, rate } = etape ?? {};
  const premier = reponse?.rang[0];
  const inconnu = premier !== undefined && (premier.id === "autre" || premier.proba < INFOS.seuil);
  const plat = premier && !inconnu ? PLATS[premier.id] : undefined;
  const mot = t("Pose ton plat ici", "Put your dish here");

  const table = useMemo<Table>(
    () =>
      photo && nappe
        ? {
            nappe,
            graine: graine!,
            photo,
            alt: plat && premier ? nomPlat(premier.id) : t("Ta photo", "Your photo"),
            tourne: !reponse && !rate,
            regard: montrer && reponse ? { carte: reponse.carte, cote: reponse.cote } : undefined,
          }
        : {
            ...VIDE,
            dedans: (
              <button type="button" className="vide" onClick={() => champ.current?.click()}>
                <svg aria-hidden="true" viewBox="0 0 92 78" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round">
                  <path d="M8 20h18l8-13h24l8 13h18v51H8z" />
                  <circle cx="46" cy="44" r="16" />
                </svg>
                {mot}
              </button>
            ),
          },
    [photo, nappe, graine, reponse, rate, montrer, plat, premier, mot],
  );
  useTable(table);

  titrer(
    plat && premier ? `${nomPlat(premier.id)} | Lanla` : t("Lanla : c’est quoi ce plat ?", "Lanla: what is this dish?"),
    t("Prends un plat africain en photo : Lanla te dit son nom et te raconte d’où il vient.", "Take a photo of an African dish: Lanla tells you its name and where it comes from."),
  );

  const autres = reponse?.rang.slice(1).filter((x) => x.id !== "autre" && x.proba >= 0.01).slice(0, 2) ?? [];
  const liste = (l: typeof autres) => l.map((x) => `${nomPlat(x.id)} (${pourcent(x.proba)})`).join(", ");

  return (
    <div
      className={dessus ? "zone dessus" : "zone"}
      onDragOver={(e) => {
        e.preventDefault();
        survoler(true);
      }}
      onDragLeave={() => survoler(false)}
      onDrop={(e) => {
        e.preventDefault();
        survoler(false);
        const f = e.dataTransfer.files[0];
        if (f) poser(f);
      }}
    >
      <input ref={champ} type="file" accept="image/*" hidden data-testid="fichier" onChange={choisie} />
      <input ref={appareil} type="file" accept="image/*" capture="environment" hidden onChange={choisie} />
      <main id="contenu" className="colonne" aria-live="polite">
        {!etape ? (
          <>
            <h1 className="grand">
              {t(
                <>
                  C’est quoi
                  <br />
                  ce plat ?
                </>,
                <>
                  What is
                  <br />
                  this dish?
                </>,
              )}
            </h1>
            <p>{t(`Prends-le en photo. Lanla reconnaît ${CONNUS.length} plats de toute l’Afrique et te raconte d’où ils viennent.`, `Take a photo. Lanla recognises ${CONNUS.length} dishes from all over Africa and tells you where they come from.`)}</p>
            <div className="boutons">
              <button type="button" className="plein tactile" onClick={() => appareil.current?.click()}>
                {t("Prendre une photo", "Take a photo")}
              </button>
              <button type="button" className="plein" onClick={() => champ.current?.click()}>
                {t("Choisir une photo", "Choose a photo")}
              </button>
            </div>
            <p className="petit">{t("Ta photo ne part nulle part : tout se passe sur ton appareil.", "Your photo goes nowhere: everything happens on your device.")}</p>
          </>
        ) : rate ? (
          <>
            <h1>{rate === "photo" ? t("Je n’arrive pas à ouvrir cette photo", "I can’t open this photo") : t("Le modèle n’a pas pu se charger", "The model could not load")}</h1>
            <p>{rate === "photo" ? t("Essaie une image JPEG ou PNG.", "Try a JPEG or PNG image.") : t("Vérifie ta connexion, puis réessaie.", "Check your connection, then try again.")}</p>
          </>
        ) : !reponse ? (
          <>
            <h1>{t("Je regarde", "Looking")}</h1>
            <p>
              {pret
                ? t("Un instant.", "One moment.")
                : t(`Le modèle arrive : ${pourcent(part)}. C’est seulement la première fois.`, `The model is on its way: ${pourcent(part)}. This only happens the first time.`)}
            </p>
          </>
        ) : plat && premier ? (
          <>
            <p className="sur">{premier.proba >= 0.8 ? t(`J’en suis sûr à ${pourcent(premier.proba)}`, `I’m ${pourcent(premier.proba)} sure`) : premier.proba >= 0.5 ? t(`Je crois bien, à ${pourcent(premier.proba)}`, `I think so, ${pourcent(premier.proba)} sure`) : t(`J’hésite, à ${pourcent(premier.proba)}`, `I’m hesitating, ${pourcent(premier.proba)} sure`)}</p>
            <h1 className={nomPlat(premier.id).length > 9 ? "nom long" : "nom"}>{nomPlat(premier.id)}</h1>
            <p className="pays">{t(...plat.pays)}</p>
            <p>{t(...plat.histoire)}</p>
            {autres.length > 0 && (
              <p className="petit">
                {t("Sinon : ", "Otherwise: ")}
                {liste(autres)}.
              </p>
            )}
          </>
        ) : (
          <>
            <h1>{t("Celui-là, je ne le connais pas", "This one, I don’t know")}</h1>
            <p>{t(`Je n’ai appris que ${CONNUS.length} plats africains. Si c’en est un, essaie de plus près, avec toute l’assiette dans la photo.`, `I have only learned ${CONNUS.length} African dishes. If this is one of them, try again closer, with the whole plate in the photo.`)}</p>
            {autres.length > 0 && (
              <p className="petit">
                {t("Au hasard, je dirais : ", "At a guess, I would say: ")}
                {liste(reponse.rang.filter((x) => x.id !== "autre").slice(0, 2))}.
              </p>
            )}
          </>
        )}
        {etape && (reponse || rate) && (
          <div className="boutons">
            {plat && (
              <button type="button" className="plein" aria-pressed={montrer} onClick={() => voirRegard(!montrer)}>
                {montrer ? t("Revoir tout le plat", "Show the whole dish") : t("Où j’ai regardé", "Where I looked")}
              </button>
            )}
            <button type="button" className={plat ? "simple" : "plein"} onClick={vider}>
              {t("Une autre photo", "Another photo")}
            </button>
          </div>
        )}
      </main>
      <section className="pied essais" aria-label={t("Photos d’essai", "Sample photos")}>
        <span>{t("Pas de photo ? Essaie avec", "No photo? Try one of these")}</span>
        {ESSAIS.map((p, i) => (
          <button key={p.fichier} type="button" className="petite" aria-label={t(`Photo d’essai ${i + 1}`, `Sample photo ${i + 1}`)} aria-pressed={photo === `/jeu/${p.fichier}`} onClick={() => poser(`/jeu/${p.fichier}`)}>
            <img src={`/jeu/${p.fichier}`} alt="" width="72" height="72" />
          </button>
        ))}
      </section>
    </div>
  );
}
