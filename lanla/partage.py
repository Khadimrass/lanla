"""Range les photos en trois tas : entraînement, réglage, test.

La règle : toutes les photos d'un même photographe vont dans le même tas. Quelqu'un qui prend dix vues de la même assiette
donnerait sinon la réponse au modèle, et le score serait trop beau.
"""

import random
from collections import Counter, defaultdict

PARTS = {"test": 0.2, "reglage": 0.12}


def photographe(x: dict) -> str:
    """Le compte qui dépose n'est pas toujours celui qui photographie : des robots importent des photos de Flickr."""
    return (x.get("auteur") or x.get("compte") or x["fichier"]).strip().lower()


def partager(lignes: list[dict], graine: int = 7) -> dict[str, str]:
    """Pour chaque fichier, son tas. Chaque plat doit se retrouver dans les trois, autant que ses photographes le permettent."""
    groupes: dict[str, list[dict]] = defaultdict(list)
    for x in lignes:
        groupes[photographe(x)].append(x)
    total = Counter(x["plat"] for x in lignes)
    voulu = {tas: {p: part * n for p, n in total.items()} for tas, part in PARTS.items()}
    eu = {tas: Counter() for tas in PARTS}
    ordre = sorted(groupes)
    random.Random(graine).shuffle(ordre)
    # Les photographes qui ont peu de photos servent d'abord au test : plus de mains différentes, donc un test plus dur
    ordre.sort(key=lambda g: len(groupes[g]) > 6)
    ou: dict[str, str] = {}
    for g in ordre:
        plats = Counter(x["plat"] for x in groupes[g])
        choix = "entrainement"
        for tas in PARTS:
            manque = sum(min(n, voulu[tas][p] - eu[tas][p]) for p, n in plats.items())
            trop = sum(max(0, eu[tas][p] + n - voulu[tas][p] - 1) for p, n in plats.items())
            if manque > 0 and trop <= manque * 0.5:
                choix = tas
                eu[tas].update(plats)
                break
        for x in groupes[g]:
            ou[x["fichier"]] = choix
    return ou
