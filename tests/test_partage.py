import random
from collections import Counter

from lanla.partage import PARTS, partager


def fausses(n=1200, comptes=300, plats=12):
    r = random.Random(1)
    return [
        {"fichier": f"{i}.jpg", "plat": f"p{r.randrange(plats)}", "compte": f"c{int(r.paretovariate(0.8)) % comptes}", "auteur": ""}
        for i in range(n)
    ]


def test_un_photographe_reste_dans_un_seul_tas():
    lignes = fausses()
    ou = partager(lignes)
    tas = {}
    for x in lignes:
        tas.setdefault(x["compte"], set()).add(ou[x["fichier"]])
    assert all(len(t) == 1 for t in tas.values())


def test_chaque_plat_est_teste():
    lignes = [{"fichier": f"{p}-{i}.jpg", "plat": f"p{p}", "compte": f"c{p}-{i // 2}", "auteur": ""} for p in range(10) for i in range(40)]
    ou = partager(lignes)
    n = Counter((x["plat"], ou[x["fichier"]]) for x in lignes)
    for p in range(10):
        assert abs(n[f"p{p}", "test"] - 40 * PARTS["test"]) <= 2
        assert n[f"p{p}", "reglage"] >= 3


def test_toujours_le_meme_partage():
    lignes = fausses()
    assert partager(lignes) == partager(list(reversed(lignes)))
