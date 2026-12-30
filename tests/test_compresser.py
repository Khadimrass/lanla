import numpy as np
import onnx
import pytest
from onnx import TensorProto, helper, numpy_helper

from lanla.compresser import compresser

ort = pytest.importorskip("onnxruntime")


def test_quatre_fois_plus_petit_et_presque_le_meme_calcul(tmp_path):
    r = np.random.default_rng(0)
    w = (r.normal(size=(128, 64)) * r.uniform(0.01, 3, (1, 64))).astype(np.float32)
    g = helper.make_graph(
        [helper.make_node("MatMul", ["x", "w"], ["y"])],
        "g",
        [helper.make_tensor_value_info("x", TensorProto.FLOAT, [1, 128])],
        [helper.make_tensor_value_info("y", TensorProto.FLOAT, [1, 64])],
        [numpy_helper.from_array(w, "w")],
    )
    m = helper.make_model(g, opset_imports=[helper.make_opsetid("", 17)])
    m.ir_version = 9
    onnx.save(m, tmp_path / "grand.onnx")
    compresser(tmp_path / "grand.onnx", tmp_path / "petit.onnx")
    assert (tmp_path / "petit.onnx").stat().st_size < 0.35 * (tmp_path / "grand.onnx").stat().st_size
    x = r.normal(size=(1, 128)).astype(np.float32)
    a, b = (ort.InferenceSession(str(tmp_path / f)).run(None, {"x": x})[0] for f in ("grand.onnx", "petit.onnx"))
    # L'échelle est propre à chaque colonne : l'erreur reste petite même là où les poids sont minuscules
    assert np.all(np.abs(a - b) < 0.03 * np.abs(w).max(0) * np.sqrt(128))
