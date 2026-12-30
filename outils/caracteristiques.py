"""Passe toutes les photos dans plusieurs modèles déjà entraînés, et garde ce qu'ils en voient (un vecteur par photo).

    python outils/caracteristiques.py       écrit brut/vecteurs-<modèle>.npz

Comparer ensuite ces vecteurs ne prend que quelques secondes : on choisit le meilleur modèle pour sa taille avant de l'affiner.
"""

import csv
import time
from pathlib import Path

import numpy as np
import timm
import torch
from PIL import Image

BRUT = Path(__file__).parent.parent / "brut"
MODELES = [
    "mobilenetv4_conv_medium.e500_r256_in1k",
    "efficientnet_b0.ra4_e3600_r224_in1k",
    "convnextv2_nano.fcmae_ft_in22k_in1k",
    "tiny_vit_5m_224.dist_in22k",
    "tiny_vit_11m_224.dist_in22k",
    "tiny_vit_21m_224.dist_in22k",
    "vit_small_patch14_dinov2.lvd142m",
    "vit_xsmall_patch16_clip_224.tinyclip_yfcc15m",
    "vit_medium_patch32_clip_224.tinyclip_laion400m",
    "vit_base_patch32_clip_224.laion2b",
    "vit_base_patch16_siglip_224.webli",
]


@torch.inference_mode()
def main() -> None:
    lignes = list(csv.DictReader(open(BRUT / "photos.csv", encoding="utf-8")))
    noms = np.array([x["fichier"] for x in lignes])
    for nom in MODELES:
        debut = time.time()
        extra = {"img_size": 224} if "dinov2" in nom else {}
        try:
            m = timm.create_model(nom, pretrained=True, num_classes=0, **extra).eval()
        except Exception as e:
            print("absent :", nom, e, flush=True)
            continue
        config = timm.data.resolve_model_data_config(m) | {"input_size": (3, 224, 224), "crop_pct": 1.0}
        tf = timm.data.create_transform(**config, is_training=False)
        v = []
        for i in range(0, len(noms), 32):
            v.append(m(torch.stack([tf(Image.open(BRUT / "photos" / n)) for n in noms[i : i + 32]])).numpy().astype("float16"))
        poids = sum(p.numel() for p in m.parameters()) / 1e6
        np.savez_compressed(BRUT / f"vecteurs-{nom.split('.')[0]}.npz", fichiers=noms, v=np.concatenate(v), millions=poids)
        print(f"{nom:52} {poids:5.1f} M de paramètres, {time.time() - debut:4.0f} s", flush=True)


if __name__ == "__main__":
    main()
