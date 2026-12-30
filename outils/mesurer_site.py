"""Refait le test dans un vrai navigateur, sur le vrai site, et remplace les scores par ceux-là.

    pip install playwright && playwright install chromium
    cd frontend && npm run build && npx vite preview --port 8508 &
    python outils/mesurer_site.py <dossier du modèle>

Un navigateur ne réduit pas une photo exactement comme Python : le modèle peut changer d'avis quand il hésite. Le score affiché
doit être celui que les visiteurs auront vraiment.
"""

import json
import sys
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

from lanla.photos import BRUT
from lanla.publier import PUBLIC, mesurer

ESPION = """const Vrai = Worker;
window.Worker = class extends Vrai {
  constructor(...a) { super(...a); this.addEventListener("message", (e) => { if (e.data.lecture) window.lu = e.data; }); }
};"""


def main() -> None:
    chemin = PUBLIC / "modele" / "infos.json"
    infos = json.loads(chemin.read_text(encoding="utf-8"))
    classes = infos["classes"]
    rapport = json.loads((Path(sys.argv[1]) / "rapport.json").read_text(encoding="utf-8"))
    test = [x for x in rapport["photos"] if x["tas"] == "test"]
    p, temps = np.zeros((len(test), len(classes))), []
    with sync_playwright() as pw:
        page = pw.chromium.launch().new_page()
        page.add_init_script(ESPION)
        page.goto("http://127.0.0.1:8508/")
        for i, x in enumerate(test):
            page.evaluate("window.lu = null")
            page.set_input_files("[data-testid=fichier]", BRUT / "photos" / x["fichier"])
            page.wait_for_function("window.lu", timeout=120_000)
            lu = page.evaluate("({ rang: lu.lecture.rang, ms: lu.ms })")
            for r in lu["rang"]:
                p[i, classes.index(r["id"])] = r["proba"]
            temps.append(lu["ms"])
    m = mesurer(p, np.array([classes.index(x["plat"]) for x in test]), classes, infos["seuil"])
    avant = infos["mesures"]
    print(f"juste {avant['juste']:.1%} en Python, {m['juste']:.1%} dans le navigateur ; {np.median(temps):.0f} ms par photo")
    print(f"dans les trois {m['dans_trois']:.1%}, refus {m['refus']}")
    for c in m["plats"]:
        m["plats"][c]["photos"] = avant["plats"][c]["photos"]
    infos["mesures"] = {k: avant[k] for k in ("photos", "auteurs")} | m
    chemin.write_text(json.dumps(infos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
