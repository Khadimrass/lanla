"""Du modèle entraîné aux fichiers du site : le réseau, ses réglages, ses vrais scores, et les photos du jeu.

    python -m lanla.publier <dossier du modèle> [lanla-8 ou lanla-32]

Le seuil et la température viennent du tas de réglage. Les scores viennent du tas de test, et de lui seul.
"""

import json
import shutil
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image

from lanla.partage import photographe
from lanla.photos import BRUT, RACINE, lire, retenues

PUBLIC = RACINE / "frontend" / "public"
PORTRAITS = Path(__file__).parent / "portraits.json"
# Pour le jeu : des photos à laisser de côté (un visage, un plat à peine visible), et les plus belles, proposées en essai
JEU = json.loads((Path(__file__).parent / "jeu.json").read_text(encoding="utf-8"))
PAR_PLAT = 4


def douxmax(n: np.ndarray, t: float) -> np.ndarray:
    e = np.exp((n - n.max(1, keepdims=True)) / t)
    return e / e.sum(1, keepdims=True)


def regler_temperature(n: np.ndarray, y: np.ndarray) -> float:
    def perte(t: float) -> float:
        return float(-np.log(douxmax(n, t)[np.arange(len(y)), y] + 1e-9).mean())

    return float(min(np.linspace(0.2, 3, 113), key=perte))


def refuse(p: np.ndarray, autre: int, seuil: float) -> np.ndarray:
    """La règle du site, à l'identique : il dit « je ne connais pas » si « autre » gagne, ou si rien ne dépasse le seuil."""
    return (p.argmax(1) == autre) | (p.max(1) < seuil)


def choisir_seuil(p: np.ndarray, y: np.ndarray, autre: int, tolere: float = 0.12) -> float:
    """Le plus haut seuil qui ne refuse pas à tort plus d'un plat connu sur huit : au-delà, le site serait frustrant."""
    bons = [s for s in np.arange(0.05, 0.7, 0.01) if refuse(p, autre, s)[y != autre].mean() <= tolere]
    return float(max(bons, default=0.05))


def mesurer(p: np.ndarray, y: np.ndarray, classes: list[str], seuil: float) -> dict:
    autre = classes.index("autre")
    connus = y != autre
    r = refuse(p, autre, seuil)
    plats = np.delete(p, autre, 1)  # « autre » est la dernière classe : les rangs ne bougent pas
    trois = np.argsort(-plats, 1)[:, :3]
    detail = {}
    for i, c in enumerate(classes[:-1]):
        ici = y == i
        dit = Counter(classes[j] for j in p[ici].argmax(1) if j not in (i, autre))
        detail[c] = {"test": int(ici.sum()), "trouves": int((p[ici].argmax(1) == i).sum())}
        if dit and dit.most_common(1)[0][1] > 1:
            detail[c]["confondu"] = dit.most_common(1)[0][0]
    return {
        "test": int(connus.sum()),
        "juste": round(float((p.argmax(1) == y)[connus].mean()), 4),
        "dans_trois": round(float((trois == y[:, None]).any(1)[connus].mean()), 4),
        "refus": {"photos": int((~connus).sum()), "refusees": int(r[~connus].sum()), "connus_refuses": int(r[connus].sum())},
        "plats": detail,
    }


def main() -> None:
    dossier, nom = Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "lanla-8"
    rapport = json.loads((dossier / "rapport.json").read_text(encoding="utf-8"))
    classes = rapport["classes"]
    n = np.array(rapport["notes"][nom])
    y = np.array([classes.index(x["plat"]) for x in rapport["photos"]])
    test = np.array([x["tas"] == "test" for x in rapport["photos"]])
    t = regler_temperature(n[~test], y[~test])
    p = douxmax(n, t)
    seuil = choisir_seuil(p[~test], y[~test], classes.index("autre"))
    lignes = {x["fichier"]: x for x in retenues()}
    toutes = {x["fichier"]: x for x in lire(BRUT / "photos.csv")}
    connues = [x for x in lignes.values() if x["plat"] in classes and x["plat"] != "autre"]
    mesures = mesurer(p[test], y[test], classes, seuil)
    for c, m in mesures["plats"].items():
        m["photos"] = sum(x["plat"] == c for x in connues)
    (PUBLIC / "modele").mkdir(parents=True, exist_ok=True)
    shutil.copy(dossier / f"{nom}.onnx", PUBLIC / "modele" / "lanla.onnx")
    infos = {k: rapport[k] for k in ("classes", "taille", "moyenne", "ecart")} | {
        "biais": [round(b, 5) for b in rapport["biais"]],
        "temperature": round(t, 3),
        "seuil": round(seuil, 2),
        "poids": (dossier / f"{nom}.onnx").stat().st_size,
        "mesures": {"photos": len(connues), "auteurs": len({photographe(x) for x in connues}), **mesures},
    }
    (PUBLIC / "modele" / "infos.json").write_text(json.dumps(infos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    def credit(x: dict) -> dict:
        return {"auteur": x["auteur"] or x["compte"], "licence": x["licence"], "page": x["page"]}

    def poser(fichier: str, dossier_: str, taille: int) -> str:
        sortie = PUBLIC / dossier_ / (Path(fichier).stem + ".webp")
        sortie.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(BRUT / "photos" / fichier).convert("RGB")
        im.thumbnail((taille, taille))
        im.save(sortie, quality=82, method=6)
        return sortie.name

    # Le jeu : seulement des photos du test, et pas deux du même photographe pour un plat
    shutil.rmtree(PUBLIC / "jeu", ignore_errors=True)
    jeu, vus = [], Counter()
    for x in rapport["photos"]:
        cle = (x["plat"], photographe(lignes[x["fichier"]])) if x["fichier"] in lignes else None
        if (
            x["tas"] == "test"
            and x["plat"] != "autre"
            and x["fichier"] not in JEU["sans"]
            and cle
            and not vus[cle]
            and vus[x["plat"]] < PAR_PLAT
        ):
            vus[cle] += 1
            vus[x["plat"]] += 1
            jeu.append(
                {"fichier": poser(x["fichier"], "jeu", 500), "plat": x["plat"], **credit(lignes[x["fichier"]])}
                | ({"essai": True} if x["fichier"] in JEU["essais"] else {})
            )
    (PUBLIC / "jeu" / "photos.json").write_text(json.dumps(jeu, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    choisis = json.loads(PORTRAITS.read_text(encoding="utf-8")) if PORTRAITS.exists() else {}
    shutil.rmtree(PUBLIC / "plats", ignore_errors=True)
    portraits = {}
    for c in classes[:-1]:
        f = choisis.get(c) or next(x["fichier"] for x in toutes.values() if x["plat"] == c)
        portraits[c] = {"fichier": poser(f, "plats", 500), **credit(toutes[f])}
    (PUBLIC / "plats" / "photos.json").write_text(json.dumps(portraits, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    m = infos["mesures"]
    print(
        f"{len(classes) - 1} plats, juste {m['juste']:.1%}, dans les trois {m['dans_trois']:.1%}, refus {m['refus']}, seuil {seuil:.2f}, température {t:.2f}"
    )
    for c, d in sorted(m["plats"].items(), key=lambda a: -a[1]["trouves"] / max(1, a[1]["test"])):
        print(f"  {c:14} {d['trouves']:3} sur {d['test']:3}   {d.get('confondu', '')}")


if __name__ == "__main__":
    main()
