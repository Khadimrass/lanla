/// <reference lib="webworker" />
import * as ort from "onnxruntime-web/wasm";
import fil from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import moteur from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { carre, type Infos, lire, tenseur } from "./lecture";

/** Le modèle calcule dans un fil à part : la page continue de bouger pendant qu'il réfléchit. */
declare const self: DedicatedWorkerGlobalScope;
// Les fils de calcul ont leur propre fichier. Sans lui, chacun relancerait cet ouvrier en entier, et tout resterait bloqué
ort.env.wasm.wasmPaths = { mjs: new URL(fil, self.location.origin).href, wasm: moteur };
// Plusieurs cœurs, si le serveur envoie les en-têtes qui l'autorisent
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

async function telecharger(url: string, taille: number): Promise<Uint8Array> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`modèle : ${r.status}`);
  const morceaux: Uint8Array[] = [];
  let recu = 0;
  const lecteur = r.body.getReader();
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    morceaux.push(value);
    recu += value.length;
    self.postMessage({ genre: "avance", part: Math.min(1, recu / taille) });
  }
  const tout = new Uint8Array(recu);
  let i = 0;
  for (const m of morceaux) {
    tout.set(m, i);
    i += m.length;
  }
  return tout;
}

let pret: Promise<{ session: ort.InferenceSession; infos: Infos }> | undefined;
const preparer = () =>
  (pret ??= (async () => {
    const infos: Infos = await (await fetch("/modele/infos.json")).json();
    const session = await ort.InferenceSession.create(await telecharger("/modele/lanla.onnx", infos.poids), { executionProviders: ["wasm"] });
    self.postMessage({ genre: "pret" });
    return { session, infos };
  })().catch((e) => {
    pret = undefined; // on pourra réessayer
    throw e;
  }));

self.onmessage = async ({ data }: MessageEvent<{ id: number; image?: ImageBitmap }>) => {
  try {
    const { session, infos } = await preparer();
    if (!data.image) return self.postMessage({ genre: "reponse", id: data.id });
    const { taille } = infos;
    const { x, y, cote } = carre(data.image.width, data.image.height);
    const c = new OffscreenCanvas(taille, taille).getContext("2d", { willReadFrequently: true })!;
    c.imageSmoothingQuality = "high";
    c.drawImage(data.image, x, y, cote, cote, 0, 0, taille, taille);
    data.image.close();
    const v = tenseur(c.getImageData(0, 0, taille, taille).data, infos.moyenne, infos.ecart);
    const debut = performance.now();
    const { cartes } = await session.run({ image: new ort.Tensor("float32", v, [1, 3, taille, taille]) });
    self.postMessage({ genre: "reponse", id: data.id, lecture: lire(cartes.data as Float32Array, infos), ms: performance.now() - debut });
  } catch (e) {
    self.postMessage({ genre: "erreur", id: data.id, message: String(e) });
  }
};
