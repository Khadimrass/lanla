import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { nombre, pourcent } from "../lib/format";
import { CONNUS, INFOS } from "../lib/infos";
import { t, titrer } from "../lib/langue";
import { nomPlat } from "../lib/plats";
import { useTable } from "../lib/table";

export function Methode() {
  useTable(null);
  titrer(t("Méthode | Lanla", "Method | Lanla"), t("Comment Lanla a appris à reconnaître des plats africains, et ce qu’il vaut vraiment.", "How Lanla learned to recognise African dishes, and how good it really is."));
  const m = INFOS.mesures;
  const plats = CONNUS.map((id) => ({ id, ...m.plats[id] })).sort((a, b) => b.trouves / b.test - a.trouves / a.test);
  return (
    <main id="contenu" className="methode">
      <h1>{t("Comment il a appris", "How it learned")}</h1>
      <ul className="chiffres">
        <li>
          <strong>{pourcent(m.juste)}</strong>
          {t(`de réponses justes sur ${nombre(m.test)} photos jamais vues`, `correct answers on ${nombre(m.test)} photos it had never seen`)}
        </li>
        <li>
          <strong>{pourcent(m.dans_trois)}</strong>
          {t("des fois, le bon plat est dans ses trois premières idées", "of the time, the right dish is among its first three guesses")}
        </li>
        <li>
          <strong>{nombre(m.photos)}</strong>
          {t(`photos, prises par ${nombre(m.auteurs)} personnes`, `photos, taken by ${nombre(m.auteurs)} people`)}
        </li>
      </ul>

      <section>
        <h2>{t("Les photos", "The photos")}</h2>
        <p>
          {t(
            "Elles viennent toutes de Wikimedia Commons, où des gens du monde entier déposent des images libres. Elles ont été triées à l’œil, pour enlever celles qui montrent un marché, un champ ou une cuisine plutôt qu’une assiette.",
            "They all come from Wikimedia Commons, where people all over the world share free images. They were sorted by eye to remove those showing a market, a field or a kitchen rather than a plate.",
          )}
        </p>
        <p>
          {t("L’auteur et la licence de chaque photo sont dans ", "The author and licence of every photo are in ")}
          <a href="https://github.com/Khadimrass/lanla/releases/tag/photos">{t("la liste complète", "the full list")}</a>.
        </p>
      </section>

      <section>
        <h2>{t("Le modèle", "The model")}</h2>
        <p>
          {t(
            "Il ne part pas de zéro. C’est un réseau de neurones public, qui avait déjà vu des millions d’images et savait reconnaître des formes et des textures. Il a appris les plats par-dessus.",
            "It does not start from scratch. It is a public neural network that had already seen millions of images and knew how to recognise shapes and textures. It learned the dishes on top of that.",
          )}
        </p>
        <p>
          {t(
            `Il pèse ${nombre(Math.round(INFOS.poids / 1e6))} Mo et tourne dans ton navigateur. Ta photo ne quitte donc jamais ton appareil, et personne ne peut la voir.`,
            `It weighs ${nombre(Math.round(INFOS.poids / 1e6))} MB and runs inside your browser. So your photo never leaves your device, and nobody else can see it.`,
          )}
        </p>
        <p>
          {t(
            "Il donne une note à chaque petite zone de la photo, puis fait la moyenne. « Où j’ai regardé » montre exactement ces notes : ce n’est pas une explication inventée après coup.",
            "It gives a score to each small area of the photo, then averages them. “Where I looked” shows exactly those scores: it is not an explanation made up afterwards.",
          )}
        </p>
      </section>

      <section>
        <h2>{t("Un test qui ne triche pas", "A test that does not cheat")}</h2>
        <p>
          {t(
            "Quelqu’un qui prend dix photos de la même assiette donnerait la réponse au modèle. Toutes les photos d’un même photographe sont donc soit dans l’apprentissage, soit dans le test, jamais dans les deux.",
            "Someone who takes ten photos of the same plate would give the model the answer. So all the photos by one photographer are either in the training or in the test, never in both.",
          )}
        </p>
        <p>
          {t(
            `Il doit aussi savoir dire non. Sur ${nombre(m.refus.photos)} photos d’autre chose (pizza, sushi, chat, vélo), il en a refusé ${nombre(m.refus.refusees)}. En échange, il a refusé à tort ${nombre(m.refus.connus_refuses)} photos de plats qu’il devait connaître.`,
            `It must also know how to say no. Out of ${nombre(m.refus.photos)} photos of something else (pizza, sushi, a cat, a bike), it turned down ${nombre(m.refus.refusees)}. In return, it wrongly turned down ${nombre(m.refus.connus_refuses)} photos of dishes it should have known.`,
          )}
        </p>
      </section>

      <section>
        <h2>{t("Plat par plat", "Dish by dish")}</h2>
        <p>
          {t(
            "Combien de fois il a trouvé, sur les photos du test. Certains plats n’en ont que quelques-unes : leur score peut bouger beaucoup avec une photo de plus ou de moins.",
            "How many times it was right on the test photos. Some dishes have only a few: their score can move a lot with one photo more or less.",
          )}
        </p>
        <div className="scores">
          {plats.map((p) => (
            <div key={p.id}>
              <Link to={`/plats/${p.id}`}>{nomPlat(p.id)}</Link>
              <i aria-hidden="true" style={{ "--p": `${(100 * p.trouves) / p.test}%` } as CSSProperties} />
              <span>{t(`${p.trouves} sur ${p.test}`, `${p.trouves} of ${p.test}`)}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{t("Ses limites", "Its limits")}</h2>
        <ul>
          <li>{t("Les pâtes blanches (fufu, ugali, banku) se ressemblent, même pour quelqu’un qui a grandi avec.", "White doughs (fufu, ugali, banku) look alike, even to people who grew up with them.")}</li>
          <li>{t("Une recette change d’une famille à l’autre. Le modèle connaît surtout les versions que les gens prennent en photo.", "A recipe changes from one family to the next. The model mostly knows the versions people photograph.")}</li>
          <li>{t("Il ne sait rien des ingrédients. Ne t’y fie jamais pour une allergie.", "It knows nothing about ingredients. Never rely on it for an allergy.")}</li>
        </ul>
      </section>

      <section>
        <h2>{t("Le projet", "The project")}</h2>
        <p>
          {t("Lanla veut dire « c’est quoi ? » en wolof. Le code, l’entraînement et les mesures sont ouverts sur ", "Lanla means “what is it?” in Wolof. The code, the training and the measurements are open on ")}
          <a href="https://github.com/Khadimrass/lanla">GitHub</a>.
        </p>
      </section>
    </main>
  );
}
