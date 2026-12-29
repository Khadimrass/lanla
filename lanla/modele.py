"""Le modèle : un réseau déjà entraîné sur des millions d'images, et une tête qui note chaque zone de la photo.

La note d'un plat est la moyenne des notes de ses zones. On peut donc montrer exactement où le modèle a trouvé ses indices,
sans calcul approché après coup.
"""

import timm
import torch
from torch import nn


class Lanla(nn.Module):
    def __init__(self, base: str, classes: int, taille: int = 224, preentraine: bool = True):
        super().__init__()
        extra = {"img_size": taille} if "vit" in base and "tiny_vit" not in base else {}
        self.base = timm.create_model(base, pretrained=preentraine, num_classes=0, global_pool="", **extra)
        self.config = timm.data.resolve_model_data_config(self.base)
        with torch.no_grad():
            canaux = self.zones(torch.zeros(1, 3, taille, taille)).shape[-1]
        self.norme = nn.LayerNorm(canaux)
        self.tete = nn.Linear(canaux, classes)

    def zones(self, x: torch.Tensor) -> torch.Tensor:
        z = self.base.forward_features(x)
        if z.ndim == 4:  # réseau à convolutions : canaux d'abord
            return z.flatten(2).transpose(1, 2)
        return z[:, getattr(self.base, "num_prefix_tokens", 0) :]

    def cartes(self, x: torch.Tensor) -> torch.Tensor:
        """Les notes, sans le biais : (photos, plats, zones)."""
        return nn.functional.linear(self.norme(self.zones(x)), self.tete.weight).transpose(1, 2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.cartes(x).mean(2) + self.tete.bias


class Export(nn.Module):
    """Ce qui part dans le navigateur : la photo entre, les cartes sortent. Le reste se calcule en quelques lignes de TypeScript."""

    def __init__(self, modele: Lanla):
        super().__init__()
        self.modele = modele

    def forward(self, image: torch.Tensor) -> torch.Tensor:
        return self.modele.cartes(image)
