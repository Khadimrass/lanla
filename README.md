# Lanla, c'est quoi ce plat ?

**Essayer le site : https://lanla.onrender.com**

[English](README.en.md)

Prends un plat africain en photo : Lanla te dit son nom, d'où il vient, et te montre où il a regardé. « Lan la ? » veut dire « c'est quoi ? » en wolof.

![La réponse : le nom du plat, son histoire, et une nappe en wax tissée avec les couleurs de la photo](docs/captures/reponse.webp)

- **38 plats**, du Maroc à l'Afrique du Sud : thieboudienne, attiéké, injera, ndolé, koshari, ugali, bunny chow, etc.
- **La photo ne quitte pas le téléphone.** Le réseau de neurones tourne dans le navigateur, sans serveur.
- **Il sait dire non.** Une pizza ou un chat donnent « celui-là, je ne le connais pas ».
- **Toi ou la machine :** dix photos que le modèle n'a jamais vues, à deviner avant lui.
- **Chaque plat tisse sa nappe :** les motifs et les couleurs du wax viennent de la photo.
- En français et en anglais.

## Ce qu'il vaut

Mesuré dans un vrai navigateur, sur des photos prises par des gens dont le modèle n'a vu aucune image :

| | |
|---|---|
| Le bon plat du premier coup, sur 393 photos | **76 %** |
| Le bon plat dans les trois premières idées | **93 %** |
| Photos d'autre chose refusées | 109 sur 133 |
| Plats connus refusés à tort | 51 sur 393 |

Certains plats restent difficiles : les pâtes blanches (fufu, banku, ugali) se confondent, et le yassa manque d'exemples. La page Méthode du site donne le score de chacun.

## Comment ça marche

```
Wikimedia Commons ──> tri à l'œil ──> entraînement ──> compression ──> navigateur
   4 784 photos        2 794 gardées    TinyViT-21M     83 à 21 Mo      0,4 s par photo
```

1. **Les photos** (`outils/photos.py`) viennent de Wikimedia Commons, avec leur auteur et leur licence. Une tâche GitHub Actions les télécharge.
2. **Le tri** (`lanla/ecartees.csv`) a retiré 1 990 images : des marchés, des portraits, et tout ce qui porte le même nom qu'un plat. « Bastilla » est aussi un papillon de nuit, « Pilau » une île de Tunisie.
3. **Le partage** (`lanla/partage.py`) met toutes les photos d'un même photographe dans le même tas. Sinon, dix vues de la même assiette se retrouveraient à la fois dans l'apprentissage et dans le test, et le score serait faux.
4. **Le modèle** (`lanla/modele.py`) part d'un réseau public (TinyViT-21M). Onze points de départ ont été comparés par validation croisée. Sa tête note chaque zone de la photo, et la réponse est la moyenne de ces notes : « où j'ai regardé » montre donc exactement le calcul. Un réseau plus gros (SigLIP) lui a servi de professeur pendant l'entraînement.
5. **La compression** (`lanla/compresser.py`) stocke chaque poids sur 8 bits, avec une échelle par canal. La quantification habituelle coûtait neuf points de justesse sur le premier essai. Celle-ci ne coûte rien de mesurable.
6. **Le site** (`frontend/`) : React, TypeScript, ONNX Runtime Web dans un Web Worker. Les couleurs de la nappe sont trouvées par k-moyennes dans l'espace OKLab.

## Lancer le projet

```bash
# Le site
cd frontend
npm install
npm run dev

# Les tests
npm test
pip install -e ".[dev]" && pytest

# Réentraîner (longtemps, sans carte graphique)
pip install -e ".[modele]"
python -m lanla.entrainer tiny_vit_21m_224.dist_in22k 16 vit_base_patch16_siglip_224.webli
python -m lanla.publier brut/modele && cd frontend && node outils/nappes.ts
```

Les photos triées et leurs crédits sont dans la version [photos](https://github.com/Khadimrass/lanla/releases/tag/photos), les réseaux essayés dans [essais](https://github.com/Khadimrass/lanla/releases/tag/essais).

## Limites

- Le modèle connaît les versions que les gens prennent en photo, pas toutes les recettes de famille.
- Plusieurs plats n'ont que trois à six photos de test : leur score peut beaucoup bouger.
- Il ne sait rien des ingrédients. Ne pas s'y fier pour une allergie.

## Licences

Les photos gardent chacune la licence de leur auteur (voir `frontend/public/jeu/photos.json`, `frontend/public/plats/photos.json` et `photos.csv`).
Réseau de départ : [TinyViT](https://github.com/wkcn/TinyViT), par l'intermédiaire de [timm](https://github.com/huggingface/pytorch-image-models). Polices : Dela Gothic One et Figtree.
