# Fiche d'entretien

## Le projet en trois phrases

Lanla reconnaît 38 plats africains sur une photo, raconte leur histoire et montre où il a regardé. J'ai construit le jeu de données (4 784 photos libres téléchargées, 2 794 gardées après tri), entraîné le réseau et mis le tout dans un site où le modèle tourne sur l'appareil du visiteur. Il a juste du premier coup trois fois sur quatre, et le bon plat est dans ses trois premières idées 93 fois sur 100.

## Les choix, et pourquoi

| Choix | Raison |
|---|---|
| Partir d'un réseau déjà entraîné | Avec 14 à 180 photos par plat, un réseau parti de zéro n'apprendrait rien |
| Séparer par photographe | Plusieurs photos de la même assiette dans les deux tas gonfleraient le score |
| Une tête qui note chaque zone | L'explication est le calcul lui-même, pas une approximation comme Grad-CAM |
| Une classe « autre » et un seuil | Un modèle sans elle donnerait un nom de plat à une photo de chat |
| Un réglage de température | Pour que « 80 % » veuille dire juste huit fois sur dix |
| Un gros réseau comme professeur | Le petit apprend aussi les hésitations du gros. Sur 280 photos que les deux versions n'avaient jamais vues : 27 noms faux affichés au lieu de 44, mais 37 plats refusés à tort au lieu de 24 |
| Le modèle dans le navigateur | Vie privée, pas de serveur à payer, pas d'attente au réveil |
| Poids sur 8 bits, calculs sur 32 | Fichier quatre fois plus petit, sans perte mesurable |

## Six questions probables

**Pourquoi 76 % et pas 95 % ?** Peu de photos (certains plats en ont quinze), et des plats qui se ressemblent vraiment : fufu, banku et ugali sont trois pâtes blanches. Le test est aussi plus dur que d'habitude, parce qu'aucun photographe du test n'est dans l'apprentissage.

**Comment as-tu choisi le réseau ?** J'ai comparé onze réseaux publics avec la même petite tête, en validation croisée, sans toucher au test. TinyViT-21M donnait 72 %. SigLIP montait à 78 %, mais il pèse quatre fois plus : trop pour un téléphone.

**Comment sais-tu que le modèle regarde le plat et pas la nappe ?** La carte le montre photo par photo. Et comme les photographes du test sont tous nouveaux, un modèle qui aurait appris les nappes échouerait.

**Quel a été le plus gros problème ?** Les données. Une recherche « Bastilla » ramène des papillons de nuit, « Pilau » une île. J'ai aussi perdu neuf points avec la quantification classique, qui arrondit les valeurs intermédiaires. En n'arrondissant que les poids, je les ai retrouvés.

**Une panne que tu as trouvée en ligne ?** Sur Render, la reconnaissance restait bloquée à 100 %, alors que tout marchait chez moi. En ligne, les en-têtes COOP et COEP autorisent le calcul sur plusieurs cœurs. Chaque fil de calcul rechargeait mon programme entier au lieu de la bibliothèque seule, et ils s'attendaient tous. J'ai donné aux fils leur propre fichier, puis ajouté un essai dans un vrai navigateur, avec les mêmes en-têtes, à chaque envoi.

**Que ferais-tu ensuite ?** Plus de photos pour les plats faibles, avec l'aide des utilisateurs qui l'acceptent. J'ai déjà essayé un gros réseau comme professeur du petit : le gain est réel mais modeste (227 plats justes au lieu de 218 sur 280), donc la limite, ce sont les photos.

## Ce que je dois savoir expliquer

- Transfert d'apprentissage, surapprentissage, fuite de données entre apprentissage et test.
- Softmax et température. Différence entre exactitude et confiance.
- Pourquoi une moyenne de notes par zone donne une carte exacte : la somme est linéaire.
- ONNX : un format commun qui permet d'entraîner avec PyTorch et d'exécuter dans un navigateur.
- K-moyennes, et pourquoi dans OKLab plutôt qu'en RVB : les distances y ressemblent à ce que voit l'œil.

## Ligne pour le CV

**Lanla** (https://lanla.onrender.com), reconnaissance de 38 plats africains sur photo (PyTorch, ONNX, React, TypeScript) : jeu de données construit et trié à partir de Wikimedia Commons, réseau affiné et compressé de 83 à 21 Mo, exécuté dans le navigateur. 76 % de justesse, 93 % dans les trois premiers, sur des photographes jamais vus.
