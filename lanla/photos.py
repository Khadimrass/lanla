"""Les photos retenues : ce que Commons a donné, moins ce qu'on a écarté à la main."""

import csv
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).parent.parent
BRUT = RACINE / "brut"
ECARTEES = Path(__file__).parent / "ecartees.csv"
# En dessous, on ne peut ni apprendre le plat ni le tester honnêtement
MINIMUM_PHOTOS, MINIMUM_AUTEURS = 13, 8
# Trop peu de photos, et trop semblables à d'autres beignets : le modèle n'en reconnaissait qu'un sur quatre en validation croisée
RETIRES = {"mandazi", "vetkoek"}
# Vingt vues du même plateau n'apprennent rien de plus que six
PAR_AUTEUR = 6


def lire(chemin: Path) -> list[dict]:
    with open(chemin, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def retenues() -> list[dict]:
    """Une ligne par photo gardée. Les plats « autre-… » deviennent une seule classe : « autre »."""
    from lanla.partage import photographe

    dehors = {x["fichier"] for x in lire(ECARTEES)} if ECARTEES.exists() else set()
    vues: Counter = Counter()
    lignes = []
    for x in lire(BRUT / "photos.csv"):
        cle = (x["plat"], photographe(x))
        if x["fichier"] not in dehors and vues[cle] < PAR_AUTEUR:
            vues[cle] += 1
            lignes.append(x)
    photos = Counter(x["plat"] for x in lignes)
    auteurs = Counter(plat for plat, _ in vues)
    assez = {p for p in photos if photos[p] >= MINIMUM_PHOTOS and auteurs[p] >= MINIMUM_AUTEURS}
    bons = (assez | {p for p in photos if p.startswith("autre")}) - RETIRES
    return [{**x, "genre": x["plat"], "plat": "autre" if x["plat"].startswith("autre") else x["plat"]} for x in lignes if x["plat"] in bons]
