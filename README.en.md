# Lanla, what is this dish?

**Try it: https://lanla.onrender.com/?lang=en**

[Français](README.md)

Take a photo of an African dish: Lanla tells you its name, where it comes from, and shows you where it looked. “Lan la?” means “what is it?” in Wolof.

![The answer: the name of the dish, its story, and a wax-print cloth woven from the colours of the photo](docs/captures/reponse.webp)

- **38 dishes**, from Morocco to South Africa: thieboudienne, attiéké, injera, ndolé, koshari, ugali, bunny chow and more.
- **The photo never leaves the phone.** The neural network runs in the browser, with no server.
- **It can say no.** A pizza or a cat gets “this one, I don't know”.
- **You or the machine:** ten photos the model has never seen, to guess before it does.
- **Every dish weaves its own cloth:** the wax-print patterns and colours come from the photo.
- In French and English.

## How good it is

Measured in a real browser, on photos taken by people whose pictures the model has never seen:

| | |
|---|---|
| Right dish on the first guess, over 393 photos | **76%** |
| Right dish among the first three guesses | **93%** |
| Photos of something else turned down | 109 of 133 |
| Known dishes wrongly turned down | 51 of 393 |

Some dishes remain hard: white doughs (fufu, banku, ugali) get mixed up, and yassa lacks examples. The Method page of the site gives the score of each one.

## How it works

```
Wikimedia Commons ──> sorted by eye ──> training ──> compression ──> browser
   4,784 photos          2,794 kept     TinyViT-21M   83 to 21 MB    0.4 s per photo
```

1. **The photos** (`outils/photos.py`) come from Wikimedia Commons, with their author and licence, through a GitHub Actions job.
2. **The sorting** (`lanla/ecartees.csv`) removed 1,990 images: markets, portraits, and everything that shares its name with a dish. “Bastilla” is also a moth, “Pilau” an island in Tunisia.
3. **The split** (`lanla/partage.py`) keeps all the photos by one photographer in the same set. Otherwise ten views of the same plate would end up in both training and test, and the score would be wrong.
4. **The model** (`lanla/modele.py`) starts from a public network (TinyViT-21M), chosen out of eleven by cross-validation. Its head scores each area of the photo and the answer is the average of those scores, so “where I looked” shows the exact computation. A larger network (SigLIP) acted as its teacher during training.
5. **The compression** (`lanla/compresser.py`) stores each weight in 8 bits with one scale per channel. Standard quantisation cost nine points of accuracy on the first try. This one costs nothing measurable.
6. **The site** (`frontend/`): React, TypeScript, ONNX Runtime Web in a Web Worker. The colours of the cloth are found by k-means in the OKLab space.

## Running it

```bash
cd frontend
npm install
npm run dev      # the site
npm test         # its tests

pip install -e ".[dev]" && pytest
```

## Limits

- The model knows the versions people photograph, not every family recipe.
- Several dishes have only three to six test photos: their score can move a lot.
- It knows nothing about ingredients. Do not rely on it for an allergy.

## Licences

Each photo keeps the licence chosen by its author (see `frontend/public/jeu/photos.json`, `frontend/public/plats/photos.json` and `photos.csv`).
Base network: [TinyViT](https://github.com/wkcn/TinyViT), through [timm](https://github.com/huggingface/pytorch-image-models). Fonts: Dela Gothic One and Figtree.
