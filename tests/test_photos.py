import csv

import lanla.photos as photos


def test_ce_qui_est_garde(tmp_path, monkeypatch):
    lignes = [{"fichier": f"mafe/{i}.jpg", "plat": "mafe", "auteur": f"a{i % 20}", "compte": "", "titre": ""} for i in range(40)]
    lignes += [{"fichier": f"mandazi/{i}.jpg", "plat": "mandazi", "auteur": f"a{i}", "compte": "", "titre": ""} for i in range(40)]
    lignes += [{"fichier": f"rare/{i}.jpg", "plat": "rare", "auteur": f"a{i}", "compte": "", "titre": ""} for i in range(5)]
    lignes += [{"fichier": f"autre-rien/{i}.jpg", "plat": "autre-rien", "auteur": "un seul", "compte": "", "titre": ""} for i in range(9)]
    with open(tmp_path / "photos.csv", "w", newline="") as f:
        w = csv.DictWriter(f, list(lignes[0]))
        w.writeheader()
        w.writerows(lignes)
    (tmp_path / "ecartees.csv").write_text("fichier,titre\nmafe/0.jpg,\n")
    monkeypatch.setattr(photos, "BRUT", tmp_path)
    monkeypatch.setattr(photos, "ECARTEES", tmp_path / "ecartees.csv")
    gardees = photos.retenues()
    noms = {x["fichier"] for x in gardees}
    assert {x["plat"] for x in gardees} == {"mafe", "autre"}, "les plats rares ou retirés ne passent pas"
    assert "mafe/0.jpg" not in noms and "mafe/1.jpg" in noms
    assert sum(x["plat"] == "autre" for x in gardees) == photos.PAR_AUTEUR, "un même auteur ne pèse pas plus que six photos"
