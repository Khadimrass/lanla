"""Allège le réseau pour le navigateur : chaque poids passe de 32 à 8 bits, sans toucher aux calculs.

La quantification habituelle arrondit aussi les valeurs qui circulent dans le réseau, et ici elle coûtait neuf points de justesse.
On n'arrondit donc que les poids, avec une échelle par canal. Le fichier est quatre fois plus petit ; au chargement, le moteur
rétablit une fois pour toutes les poids en 32 bits, puis calcule comme avant.
"""

from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper


def compresser(entree: Path, sortie: Path, minimum: int = 2048) -> None:
    m = onnx.load(str(entree))
    gardes, noeuds = [], []
    usages = {nom: (n.op_type, i) for n in m.graph.node for i, nom in enumerate(n.input)}
    for t in m.graph.initializer:
        w = numpy_helper.to_array(t)
        if t.data_type != TensorProto.FLOAT or w.ndim < 2 or w.size < minimum:
            gardes.append(t)
            continue
        # Un filtre de convolution a ses sorties sur le premier axe, une matrice sur le dernier
        axe = 0 if usages.get(t.name, ("", 0))[0] == "Conv" else w.ndim - 1
        autres = tuple(i for i in range(w.ndim) if i != axe)
        echelle = np.maximum(np.abs(w).max(axis=autres, keepdims=True), 1e-9) / 127
        q = np.clip(np.round(w / echelle), -127, 127).astype(np.int8)
        gardes += [numpy_helper.from_array(q, t.name + "_q"), numpy_helper.from_array(echelle.astype(np.float32), t.name + "_e")]
        noeuds += [
            helper.make_node("Cast", [t.name + "_q"], [t.name + "_f"], to=TensorProto.FLOAT),
            helper.make_node("Mul", [t.name + "_f", t.name + "_e"], [t.name]),
        ]
    del m.graph.initializer[:]
    m.graph.initializer.extend(gardes)
    calcul = list(m.graph.node)
    del m.graph.node[:]
    m.graph.node.extend(noeuds + calcul)
    onnx.checker.check_model(m)
    onnx.save(m, str(sortie))
