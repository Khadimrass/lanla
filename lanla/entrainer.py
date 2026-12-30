"""Apprend les plats à un réseau déjà entraîné, puis mesure ce qu'il vaut.

    python -m lanla.entrainer <réseau de départ> [époques]

écrit brut/modele/lanla.onnx (en précision entière), brut/modele/lanla-32.onnx et brut/modele/rapport.json.

Trois tas de photos, séparés par photographe (voir partage.py) : on apprend sur le premier, on règle sur le deuxième,
et le troisième ne sert qu'une fois, à la fin, pour donner le score.
"""

import json
import math
import sys
import time
from collections import Counter

import numpy as np
import timm
import torch
from PIL import Image
from timm.data import Mixup
from timm.data.auto_augment import rand_augment_transform
from timm.loss import SoftTargetCrossEntropy
from timm.optim import create_optimizer_v2
from timm.utils import ModelEmaV3
from torch.utils.data import DataLoader, Dataset, WeightedRandomSampler
from torchvision import transforms as T

from lanla.modele import Export, Lanla
from lanla.partage import partager
from lanla.photos import BRUT, retenues

TAILLE = 224
SORTIE = BRUT / "modele"


def carre(im: Image.Image) -> Image.Image:
    """Le grand carré du centre, comme dans le navigateur."""
    c = min(im.size)
    x, y = (im.width - c) // 2, (im.height - c) // 2
    return im.crop((x, y, x + c, y + c)).resize((TAILLE, TAILLE), Image.Resampling.BICUBIC)


class Photos(Dataset):
    def __init__(self, lignes, classes, config, apprend):
        self.lignes, self.rang = lignes, {c: i for i, c in enumerate(classes)}
        fin = [T.ToTensor(), T.Normalize(config["mean"], config["std"])]
        gris = tuple(round(255 * m) for m in config["mean"])
        melange = [
            T.RandomResizedCrop(TAILLE, scale=(0.35, 1), ratio=(0.8, 1.25), interpolation=T.InterpolationMode.BICUBIC),
            T.RandomHorizontalFlip(),
            T.RandomApply([T.RandomRotation(20, interpolation=T.InterpolationMode.BILINEAR, fill=gris)], 0.4),
            # La couleur est un vrai indice pour un plat : on la bouscule un peu, comme le ferait un mauvais éclairage, sans plus
            rand_augment_transform("rand-m7-n2-mstd0.5-inc1", {"img_mean": gris}),
        ]
        self.tf = T.Compose((melange if apprend else [T.Lambda(carre)]) + fin)

    def __len__(self):
        return len(self.lignes)

    def __getitem__(self, i):
        x = self.lignes[i]
        return self.tf(Image.open(BRUT / "photos" / x["fichier"]).convert("RGB")), self.rang[x["plat"]]


@torch.inference_mode()
def noter(modele, chargeur) -> tuple[np.ndarray, np.ndarray]:
    modele.eval()
    notes, vrais = [], []
    for x, y in chargeur:
        notes.append(modele(x).numpy())
        vrais.append(y.numpy())
    return np.concatenate(notes), np.concatenate(vrais)


def douxmax(n: np.ndarray, t: float = 1) -> np.ndarray:
    e = np.exp((n - n.max(1, keepdims=True)) / t)
    return e / e.sum(1, keepdims=True)


def perte(n: np.ndarray, y: np.ndarray, t: float = 1) -> float:
    return float(-np.log(douxmax(n, t)[np.arange(len(y)), y] + 1e-9).mean())


def regler_temperature(n: np.ndarray, y: np.ndarray) -> float:
    """Un réseau est souvent trop sûr de lui. On divise ses notes pour que « 80 % » veuille dire juste huit fois sur dix."""
    return float(min(np.linspace(0.2, 3, 113), key=lambda t: perte(n, y, t)))


def apprendre(base: str, epoques: int, lignes: list[dict], classes: list[str]) -> torch.nn.Module:
    tas = {t: [x for x in lignes if x["tas"] == t] for t in ("entrainement", "reglage")}
    modele = Lanla(base, len(classes), TAILLE)
    config = modele.config
    n = Counter(x["plat"] for x in tas["entrainement"])
    # Les plats rares passent plus souvent, sans aller jusqu'à l'égalité : revoir vingt fois la même photo n'apprend rien
    poids = [n[x["plat"]] ** -0.6 for x in tas["entrainement"]]
    apprend = DataLoader(
        Photos(tas["entrainement"], classes, config, True),
        batch_size=32,
        sampler=WeightedRandomSampler(poids, len(poids)),
        num_workers=3,
        drop_last=True,
        persistent_workers=True,
    )
    regle = DataLoader(Photos(tas["reglage"], classes, config, False), batch_size=64, num_workers=3)
    tete = [{"params": [*modele.norme.parameters(), *modele.tete.parameters()], "lr": 1.5e-3, "weight_decay": 0.02}]
    opt = create_optimizer_v2(modele.base, opt="adamw", lr=2.5e-4, weight_decay=0.05, layer_decay=0.75)
    opt.add_param_group(tete[0])
    departs = [g["lr"] * g.get("lr_scale", 1) for g in opt.param_groups]
    melange = Mixup(mixup_alpha=0.1, cutmix_alpha=0.8, prob=0.5, label_smoothing=0.1, num_classes=len(classes))
    critere = SoftTargetCrossEntropy()
    moyenne = ModelEmaV3(modele, decay=0.995, use_warmup=True)
    pas, total = 0, epoques * len(apprend)
    meilleur, garde = math.inf, None
    for e in range(epoques):
        debut, somme = time.time(), 0.0
        modele.train()
        for x, y in apprend:
            # Départ en douceur, puis une descente en cosinus. La tête, qui part de zéro, apprend seule la première époque
            chauffe = min(1, pas / len(apprend))
            f = 0.5 * (1 + math.cos(math.pi * pas / total))
            for i, (g, lr) in enumerate(zip(opt.param_groups, departs, strict=True)):
                g["lr"] = lr * f * (1 if i == len(departs) - 1 else chauffe**2)
            x, y = melange(x, y)
            p = critere(modele(x), y)
            opt.zero_grad()
            p.backward()
            torch.nn.utils.clip_grad_norm_(modele.parameters(), 1.0)
            opt.step()
            moyenne.update(modele, step=pas)
            pas += 1
            somme += p.item()
        n_, y_ = noter(moyenne.module, regle)
        q = perte(n_, y_, regler_temperature(n_, y_))
        print(
            f"époque {e + 1:2} : perte {somme / len(apprend):.3f}, réglage {q:.3f}, juste {(n_.argmax(1) == y_).mean():.1%}, {time.time() - debut:.0f} s",
            flush=True,
        )
        if q < meilleur:
            meilleur, garde = q, {k: v.clone() for k, v in moyenne.module.state_dict().items()}
    modele.load_state_dict(garde)
    return modele.eval()


def exporter(modele: Lanla) -> None:
    from onnxruntime.quantization import QuantType, quantize_dynamic
    from onnxruntime.quantization.shape_inference import quant_pre_process

    grand, moyen, petit = SORTIE / "lanla-32.onnx", SORTIE / "lanla-pre.onnx", SORTIE / "lanla-8.onnx"
    torch.onnx.export(
        Export(modele),
        (torch.zeros(1, 3, TAILLE, TAILLE),),
        str(grand),
        input_names=["image"],
        output_names=["cartes"],
        opset_version=17,
        dynamo=False,
    )
    quant_pre_process(str(grand), str(moyen), skip_symbolic_shape=True)
    quantize_dynamic(str(moyen), str(petit), weight_type=QuantType.QInt8, op_types_to_quantize=["MatMul", "Gemm"], per_channel=True)
    moyen.unlink()


def verifier(fichier, lignes, classes, config, biais) -> np.ndarray:
    """Les notes du fichier exporté, celui que le site utilise vraiment."""
    import onnxruntime as ort

    s = ort.InferenceSession(str(fichier), providers=["CPUExecutionProvider"])
    d = Photos(lignes, classes, config, False)
    return np.concatenate([s.run(None, {"image": d[i][0][None].numpy()})[0].mean(2) + biais for i in range(len(d))])


def main() -> None:
    torch.manual_seed(7)
    base, epoques = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 14
    SORTIE.mkdir(parents=True, exist_ok=True)
    lignes = retenues()
    ou = partager(lignes)
    lignes = [{**x, "tas": ou[x["fichier"]]} for x in lignes]
    classes = sorted({x["plat"] for x in lignes} - {"autre"}) + ["autre"]
    print(len(classes), "classes,", Counter(x["tas"] for x in lignes), flush=True)
    modele = apprendre(base, epoques, lignes, classes)
    torch.save({"base": base, "classes": classes, "poids": modele.state_dict()}, SORTIE / "lanla.pt")
    exporter(modele)
    biais = modele.tete.bias.detach().numpy()
    a_noter = [x for x in lignes if x["tas"] != "entrainement"]
    rapport = {
        "base": base,
        "millions": sum(p.numel() for p in modele.parameters()) / 1e6,
        "classes": classes,
        "biais": biais.tolist(),
        "taille": TAILLE,
        "moyenne": list(modele.config["mean"]),
        "ecart": list(modele.config["std"]),
        "tas": dict(Counter(x["tas"] for x in lignes)),
        "photos": [{"fichier": x["fichier"], "plat": x["plat"], "genre": x["genre"], "tas": x["tas"]} for x in a_noter],
        "notes": {},
    }
    y = np.array([classes.index(x["plat"]) for x in a_noter])
    test = np.array([x["tas"] == "test" for x in a_noter])
    for nom in ("lanla-32", "lanla-8"):
        n = verifier(SORTIE / f"{nom}.onnx", a_noter, classes, modele.config, biais)
        t = regler_temperature(n[~test], y[~test])
        poids = (SORTIE / f"{nom}.onnx").stat().st_size / 1e6
        print(
            f"{nom} : {poids:.1f} Mo, test {(n[test].argmax(1) == y[test]).mean():.1%}, température {t:.2f}, perte {perte(n[test], y[test], t):.3f}",
            flush=True,
        )
        rapport["notes"][nom] = np.round(n, 3).tolist()
    (SORTIE / "rapport.json").write_text(json.dumps(rapport), encoding="utf-8")


if __name__ == "__main__":
    print("timm", timm.__version__, "torch", torch.__version__)
    main()
