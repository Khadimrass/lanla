"""Efface les photos écartées au tri, avant de publier : des visages, des rues, des images sans rapport avec un plat.

python outils/nettoyer.py
"""

import csv

from lanla.photos import BRUT, ECARTEES, lire


def main() -> None:
    dehors = {x["fichier"] for x in lire(ECARTEES)}
    lignes = lire(BRUT / "photos.csv")
    gardees = [x for x in lignes if x["fichier"] not in dehors]
    noms = {x["fichier"] for x in gardees}
    for f in (BRUT / "photos").glob("*/*.jpg"):
        if f"{f.parent.name}/{f.name}" not in noms:
            f.unlink()
    with open(BRUT / "photos.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, list(lignes[0]))
        w.writeheader()
        w.writerows(gardees)
    print(f"{len(gardees)} photos gardées sur {len(lignes)}")


if __name__ == "__main__":
    main()
