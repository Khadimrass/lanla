import numpy as np

from lanla.publier import choisir_seuil, douxmax, mesurer, regler_temperature

CLASSES = ["mafe", "yassa", "injera", "autre"]


def test_les_probabilites_font_un():
    p = douxmax(np.array([[2.0, 1, 0, 0], [900, 0, 0, 0]]), 0.7)
    assert np.allclose(p.sum(1), 1)


def test_la_temperature_calme_un_modele_trop_sur():
    r = np.random.default_rng(0)
    y = r.integers(0, 4, 600)
    n = r.normal(size=(600, 4))
    n[np.arange(600), y] += 1.5
    assert regler_temperature(n * 3, y) > 2.5 * regler_temperature(n, y)


def test_les_mesures_comptent_juste():
    p = np.array([[0.9, 0.05, 0.03, 0.02], [0.5, 0.4, 0.05, 0.05], [0.6, 0.3, 0.05, 0.05], [0.1, 0.1, 0.2, 0.6], [0.3, 0.3, 0.25, 0.15]])
    y = np.array([0, 1, 1, 3, 2])
    m = mesurer(p, y, CLASSES, 0.4)
    assert m["test"] == 4 and m["juste"] == 0.25 and m["dans_trois"] == 1
    assert m["plats"]["yassa"] == {"test": 2, "trouves": 0, "confondu": "mafe"}
    assert m["refus"] == {"photos": 1, "refusees": 1, "connus_refuses": 1}


def test_le_seuil_ne_refuse_pas_trop_de_plats_connus():
    r = np.random.default_rng(1)
    y = np.array([0] * 100 + [3] * 100)
    p = np.zeros((200, 4))
    p[:100, 0] = r.uniform(0.3, 1, 100)
    p[100:, 0] = r.uniform(0.2, 0.8, 100)
    p[:, 1] = (1 - p[:, 0]) / 2
    s = choisir_seuil(p, y, 3)
    assert (p[:100].max(1) < s).mean() <= 0.12
