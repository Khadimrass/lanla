"""Quel modèle de départ choisir ? On met sur chacun la même petite tête, et on compare la justesse et le poids.

    python outils/comparer.py       lit brut/vecteurs-*.npz

La comparaison se fait par validation croisée sur le tas d'entraînement seulement : le test reste intact jusqu'au bout.
"""

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from lanla.partage import partager, photographe
from lanla.photos import BRUT, retenues


def main() -> None:
    lignes = retenues()
    ou = partager(lignes)
    lignes = [x for x in lignes if ou[x["fichier"]] != "test"]
    y = np.array([x["plat"] for x in lignes])
    g = np.array([photographe(x) for x in lignes])
    print(f"{len(lignes)} photos, {len(set(y))} classes")
    resultats = []
    for f in sorted(BRUT.glob("vecteurs-*.npz")):
        z = np.load(f)
        place = {n: i for i, n in enumerate(z["fichiers"])}
        v = z["v"].astype("float32")[[place[x["fichier"]] for x in lignes]]
        juste = []
        for a, b in StratifiedGroupKFold(4, shuffle=True, random_state=0).split(v, y, g):
            m = make_pipeline(StandardScaler(), LogisticRegression(C=0.01, max_iter=400, class_weight="balanced")).fit(v[a], y[a])
            juste.append((m.predict(v[b]) == y[b]).mean())
        resultats.append((np.mean(juste), f.stem.removeprefix("vecteurs-"), float(z["millions"])))
        print(f"{resultats[-1][1]:34} {resultats[-1][2]:6.1f} M   {resultats[-1][0]:.1%}", flush=True)
    for juste, nom, poids in sorted(resultats, reverse=True):
        print(f"{juste:.1%}  {nom} ({poids:.0f} M)")


if __name__ == "__main__":
    main()
