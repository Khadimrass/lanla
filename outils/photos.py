"""Télécharge les photos des plats depuis Wikimedia Commons, avec leur auteur et leur licence.

    python outils/photos.py         écrit brut/photos/<plat>/<numéro>.jpg et brut/photos.csv

Si brut/photos.csv existe déjà, on ne télécharge que ce qui manque.

Une seule requête à la fois, et on attend quand le serveur le demande : c'est la règle de l'interface de Wikimedia.
"""

import csv
import hashlib
import html
import io
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

from lanla.partage import photographe
from lanla.photos import ECARTEES
from lanla.photos import lire as lire_csv
from lanla.sources import AUTRES, HORS_SUJET, PLATS

BRUT = Path(__file__).parent.parent / "brut"
API = "https://commons.wikimedia.org/w/api.php"
AGENT = {"User-Agent": "lanla/0.1 (projet etudiant ouvert, reconnaissance de plats; python-urllib)"}
LARGEUR, MAXI, MAXI_AUTRES = 500, 260, 14
CHAMPS = ["fichier", "plat", "titre", "auteur", "compte", "licence", "lien_licence", "page", "largeur", "hauteur", "empreinte"]


def lire(url: str, essais: int = 6, patience: float = 60) -> bytes:
    for i in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=patience) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or i == essais - 1:
                raise
            time.sleep(min(patience, float(e.headers.get("Retry-After") or 5 * 2**i)))
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if i == essais - 1:
                raise
            time.sleep(5 * 2**i)
    raise RuntimeError(url)


def api(**q) -> dict:
    return json.loads(lire(f"{API}?{urllib.parse.urlencode({'action': 'query', 'format': 'json', 'maxlag': 5, **q})}"))


def texte(meta: dict, cle: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", str(meta.get(cle, {}).get("value", ""))))).strip()


def images(**q) -> dict[str, dict]:
    """Les photos d'une catégorie ou d'une recherche, avec leurs métadonnées."""
    q |= {"prop": "imageinfo", "iiprop": "url|user|mime|size|extmetadata", "iiurlwidth": LARGEUR}
    q["iiextmetadatafilter"] = "Artist|LicenseShortName|LicenseUrl"
    pages: dict[str, dict] = {}
    suite: dict = {}
    while True:  # les métadonnées arrivent par paquets de 50 photos
        j = api(**q, **suite)
        for cle, p in j.get("query", {}).get("pages", {}).items():
            pages[cle] = pages.get(cle, {}) | p
        suite = j.get("continue", {})
        if "iistart" not in suite and "iicontinue" not in suite:
            break
    trouvees = {}
    for p in pages.values():
        i = (p.get("imageinfo") or [{}])[0]
        if i.get("mime") not in ("image/jpeg", "image/png", "image/webp") or min(i.get("width", 0), i.get("height", 0)) < 280:
            continue
        m = i.get("extmetadata", {})
        trouvees[p["title"]] = {
            "titre": p["title"].removeprefix("File:"),
            "auteur": texte(m, "Artist")[:120] or i.get("user", ""),
            "compte": i.get("user", ""),
            "licence": texte(m, "LicenseShortName"),
            "lien_licence": texte(m, "LicenseUrl"),
            "page": i.get("descriptionurl", ""),
            "url": i.get("thumburl") or i["url"],
        }
    return trouvees


def categorie(nom: str, maxi: int, sous: bool = True) -> dict[str, dict]:
    noms = [nom]
    if sous:
        j = api(list="categorymembers", cmtype="subcat", cmlimit=50, cmtitle=f"Category:{nom}")
        noms += [t for x in j["query"]["categorymembers"] if not re.search(HORS_SUJET, t := x["title"].removeprefix("Category:"), re.I)][
            :14
        ]
    trouvees: dict[str, dict] = {}
    for n in noms:
        if len(trouvees) < maxi:
            trouvees |= images(generator="categorymembers", gcmtype="file", gcmlimit=min(200, maxi * 3), gcmtitle=f"Category:{n}")
    return trouvees


def enregistrer(plat: str, liste: list[dict], maxi: int, vues: set[str]) -> list[dict]:
    dossier = BRUT / "photos" / plat
    dossier.mkdir(parents=True, exist_ok=True)
    lignes: list[dict] = []
    for x in liste:
        if len(lignes) >= maxi:
            break
        try:
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(lire(x["url"], essais=3, patience=20)))).convert("RGB")
        except Exception as e:  # une photo abîmée ou retirée ne doit pas arrêter les autres
            print("  passée :", x["titre"][:60], type(e).__name__, flush=True)
            continue
        # La même photo, importée deux fois, ne doit pas se retrouver à la fois dans l'entraînement et dans le test
        petite = im.convert("L").resize((9, 8), Image.Resampling.LANCZOS).tobytes()
        empreinte = f"{sum((petite[r * 9 + c] > petite[r * 9 + c + 1]) << (r * 8 + c) for r in range(8) for c in range(8)):016x}"
        if empreinte in vues:
            continue
        vues.add(empreinte)
        im.thumbnail((LARGEUR, LARGEUR))
        nom = f"{plat}/{hashlib.sha1(x['titre'].encode()).hexdigest()[:10]}.jpg"
        im.save(BRUT / "photos" / nom, quality=88)
        lignes.append({**x, "fichier": nom, "plat": plat, "largeur": im.width, "hauteur": im.height, "empreinte": empreinte})
        time.sleep(0.05)
    return lignes


def main() -> None:
    choix = sys.argv[1:]
    lignes: list[dict] = []
    if (BRUT / "photos.csv").exists():
        lignes = lire_csv(BRUT / "photos.csv")
    vues = {x["empreinte"] for x in lignes}
    # Les photos écartées au tri ne reviennent pas
    connues = {x["titre"] for x in lignes} | {x["titre"] for x in (lire_csv(ECARTEES) if ECARTEES.exists() else [])}
    for plat, (categories, recherche) in PLATS.items():
        if choix and plat not in choix:
            continue
        trouvees: dict[str, dict] = {}
        for c in categories:
            trouvees |= categorie(c, MAXI)
        n = len(trouvees)
        for morceau in recherche.split(" OR "):  # la recherche de Commons ne combine pas bien intitle et OR
            if len(trouvees) < MAXI:
                trouvees |= images(generator="search", gsrnamespace=6, gsrlimit=80, gsrsearch=f"filetype:bitmap {morceau}")
        nouvelles = [x for x in trouvees.values() if x["titre"] not in connues]
        gardees = enregistrer(plat, nouvelles, MAXI, vues)
        lignes += gardees
        print(
            f"{plat:14} {n:4} dans les catégories, {len(trouvees):4} avec la recherche, {len(gardees):4} nouvelles, {len({photographe(x) for x in gardees}):3} auteurs",
            flush=True,
        )
    if not choix and not any(x["plat"].startswith("autre") for x in lignes):
        for genre, categories in AUTRES.items():
            for c in categories:
                try:
                    lignes += enregistrer(f"autre-{genre}", list(categorie(c, MAXI_AUTRES, sous=False).values()), MAXI_AUTRES, vues)
                except Exception as e:
                    print("  catégorie passée :", c, e, flush=True)
            print(genre, sum(x["plat"] == f"autre-{genre}" for x in lignes), flush=True)
    with open(BRUT / "photos.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, CHAMPS, extrasaction="ignore")
        w.writeheader()
        w.writerows(lignes)


if __name__ == "__main__":
    main()
