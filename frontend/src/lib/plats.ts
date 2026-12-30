import { t } from "./langue";

export type Region = "ouest" | "centre" | "est" | "nord" | "sud";
type Double = [fr: string, en: string];
export interface Plat {
  nom: string | Double;
  region: Region;
  pays: Double;
  histoire: Double;
  /** Ceux avec qui on le confond : le jeu les propose ensemble. */
  cousins: string[];
}

export const REGIONS: Record<Region, Double> = {
  ouest: ["Afrique de l’Ouest", "West Africa"],
  nord: ["Afrique du Nord", "North Africa"],
  est: ["Afrique de l’Est", "East Africa"],
  centre: ["Afrique centrale", "Central Africa"],
  sud: ["Afrique australe", "Southern Africa"],
};

export const PLATS: Record<string, Plat> = {
  thieboudienne: {
    nom: "Thieboudienne",
    region: "ouest",
    pays: ["Sénégal", "Senegal"],
    histoire: [
      "Du riz cuit dans le bouillon du poisson et de la tomate, avec de gros morceaux de légumes. Il est né chez les pêcheurs de Saint-Louis. Depuis 2021, l’Unesco le protège.",
      "Rice cooked in the broth of fish and tomato, with large chunks of vegetables. It was born among the fishing families of Saint-Louis. UNESCO has listed it since 2021.",
    ],
    cousins: ["jollof", "yassa", "waakye", "pilau"],
  },
  yassa: {
    nom: "Yassa",
    region: "ouest",
    pays: ["Sénégal, Casamance", "Senegal, Casamance"],
    histoire: [
      "Du poulet ou du poisson mariné dans le citron et la moutarde, puis mijoté sous une montagne d’oignons. Il vient de Casamance, dans le sud du Sénégal.",
      "Chicken or fish marinated in lemon and mustard, then simmered under a mountain of onions. It comes from Casamance, in southern Senegal.",
    ],
    cousins: ["mafe", "thieboudienne", "tajine", "moambe"],
  },
  mafe: {
    nom: "Mafé",
    region: "ouest",
    pays: ["Mali, Sénégal, Gambie", "Mali, Senegal, The Gambia"],
    histoire: [
      "Un ragoût épais à la pâte d’arachide, né chez les Mandingues. On le verse sur du riz blanc.",
      "A thick peanut stew that comes from the Mandinka people. It is poured over white rice.",
    ],
    cousins: ["yassa", "egusi", "sakasaka", "tajine"],
  },
  jollof: {
    nom: ["Riz jollof", "Jollof rice"],
    region: "ouest",
    pays: ["Nigeria, Ghana et leurs voisins", "Nigeria, Ghana and their neighbours"],
    histoire: [
      "Du riz cuit dans une sauce de tomate, de poivron et d’oignon. Son nom vient du royaume du Djolof, dans l’actuel Sénégal. Nigérians et Ghanéens se disputent le meilleur.",
      "Rice cooked in a tomato, pepper and onion sauce. Its name comes from the Jolof kingdom, in today’s Senegal. Nigerians and Ghanaians argue over whose is best.",
    ],
    cousins: ["thieboudienne", "waakye", "pilau", "attieke"],
  },
  waakye: {
    nom: "Waakye",
    region: "ouest",
    pays: ["Ghana", "Ghana"],
    histoire: [
      "Du riz et des haricots cuits ensemble avec des feuilles de sorgho, qui leur donnent cette couleur brun rouge. On l’achète au bord de la route, souvent dès le matin.",
      "Rice and beans cooked together with sorghum leaves, which turn them reddish brown. It is sold by the roadside, often from early morning.",
    ],
    cousins: ["jollof", "thieboudienne", "pilau", "koshari"],
  },
  fufu: {
    nom: "Fufu",
    region: "ouest",
    pays: ["Ghana, Nigeria, Cameroun, Congo", "Ghana, Nigeria, Cameroon, Congo"],
    histoire: [
      "Du manioc, de l’igname ou de la banane plantain cuits, puis pilés jusqu’à former une boule lisse. On en prend un morceau avec les doigts pour attraper la sauce.",
      "Boiled cassava, yam or plantain, pounded into a smooth ball. You pinch off a piece with your fingers to scoop up the soup.",
    ],
    cousins: ["ugali", "banku", "kenkey", "asida"],
  },
  egusi: {
    nom: "Egusi",
    region: "ouest",
    pays: ["Nigeria", "Nigeria"],
    histoire: [
      "Une soupe épaissie avec des graines de courge moulues, mêlées de feuilles vertes. On la mange avec du fufu ou de l’igname pilée.",
      "A soup thickened with ground melon seeds and mixed with leafy greens. It is eaten with fufu or pounded yam.",
    ],
    cousins: ["ndole", "sakasaka", "mafe", "matoke"],
  },
  gombo: {
    nom: ["Sauce gombo", "Okra soup"],
    region: "ouest",
    pays: ["Nigeria, Ghana, Bénin, Côte d’Ivoire", "Nigeria, Ghana, Benin, Ivory Coast"],
    histoire: [
      "Des gombos hachés dans une sauce de poisson ou de viande. C’est le gombo qui la rend gluante, et c’est exprès : elle glisse avec la boule de pâte.",
      "Chopped okra in a fish or meat sauce. The okra makes it slippery, and that is the point: it slides down with the ball of dough.",
    ],
    cousins: ["egusi", "ndole", "sakasaka", "mafe"],
  },
  suya: {
    nom: "Suya",
    region: "ouest",
    pays: ["Nord du Nigeria", "Northern Nigeria"],
    histoire: [
      "De fines tranches de viande roulées dans un mélange d’arachide et de piment, puis grillées sur des piques. C’est une spécialité haoussa, qu’on achète le soir dans la rue.",
      "Thin slices of meat coated in peanut and chilli spice, then grilled on skewers. A Hausa speciality, bought on the street in the evening.",
    ],
    cousins: ["nyamachoma", "biltong", "merguez", "boerewors"],
  },
  akara: {
    nom: "Akara",
    region: "ouest",
    pays: ["Nigeria, Bénin, Sénégal", "Nigeria, Benin, Senegal"],
    histoire: [
      "Des beignets de haricots niébé écrasés, frits et croustillants. Au Sénégal, on dit accara. Ils ont traversé l’Atlantique : au Brésil, ils s’appellent acarajé.",
      "Crisp fritters of mashed black-eyed peas. In Senegal they are called accara. They crossed the Atlantic too: in Brazil they became acarajé.",
    ],
    cousins: ["puffpuff", "mandazi", "vetkoek", "alloco"],
  },
  moinmoin: {
    nom: "Moin moin",
    region: "ouest",
    pays: ["Nigeria", "Nigeria"],
    histoire: [
      "Un gâteau salé de haricots écrasés, de poivron et d’oignon, cuit à la vapeur. On l’emballe parfois dans des feuilles.",
      "A savoury pudding of mashed beans, pepper and onion, steamed until firm. It is sometimes wrapped in leaves.",
    ],
    cousins: ["akara", "kenkey", "banku", "bobotie"],
  },
  kenkey: {
    nom: "Kenkey",
    region: "ouest",
    pays: ["Ghana", "Ghana"],
    histoire: [
      "Une pâte de maïs fermentée, emballée dans des feuilles puis bouillie. Un peu acide, elle accompagne le poisson frit et le piment.",
      "Fermented corn dough wrapped in leaves and boiled. Slightly sour, it goes with fried fish and pepper sauce.",
    ],
    cousins: ["banku", "fufu", "ugali", "moinmoin"],
  },
  banku: {
    nom: "Banku",
    region: "ouest",
    pays: ["Ghana", "Ghana"],
    histoire: [
      "Une boule de maïs et de manioc fermentés, remuée longtemps sur le feu. On la sert avec du tilapia grillé et du piment.",
      "A ball of fermented corn and cassava dough, stirred for a long time over the fire. It is served with grilled tilapia and pepper.",
    ],
    cousins: ["kenkey", "fufu", "ugali", "asida"],
  },
  attieke: {
    nom: "Attiéké",
    region: "ouest",
    pays: ["Côte d’Ivoire", "Ivory Coast"],
    histoire: [
      "Du manioc râpé, fermenté puis cuit à la vapeur, en petits grains comme une semoule. On le mange avec du poisson et du piment. L’Unesco l’a inscrit en 2024.",
      "Grated cassava, fermented then steamed into small grains, a little like semolina. It is eaten with fish and chilli. UNESCO listed it in 2024.",
    ],
    cousins: ["couscous", "waakye", "jollof", "pilau"],
  },
  alloco: {
    nom: "Alloco",
    region: "ouest",
    pays: ["Côte d’Ivoire, Ghana, Nigeria", "Ivory Coast, Ghana, Nigeria"],
    histoire: [
      "Des bananes plantain bien mûres, coupées et frites. Au Ghana, on les épice et on dit kelewele. Au Nigeria, on dit dodo.",
      "Very ripe plantains, sliced and fried. In Ghana they are spiced and called kelewele. In Nigeria they are dodo.",
    ],
    cousins: ["matoke", "akara", "puffpuff", "mandazi"],
  },
  ndole: {
    nom: "Ndolé",
    region: "centre",
    pays: ["Cameroun", "Cameroon"],
    histoire: [
      "Des feuilles amères longuement lavées, mijotées dans une pâte d’arachide avec de la viande ou des crevettes. C’est un plat du peuple douala.",
      "Bitter leaves washed many times, then simmered in peanut paste with meat or shrimp. It comes from the Duala people.",
    ],
    cousins: ["egusi", "sakasaka", "mafe", "mloukhia"],
  },
  puffpuff: {
    nom: "Puff-puff",
    region: "ouest",
    pays: ["Nigeria, Cameroun, Ghana", "Nigeria, Cameroon, Ghana"],
    histoire: [
      "Des boules de pâte sucrée levée, frites jusqu’à être dorées. Au Ghana, on les appelle bofrot. On les trouve à toutes les fêtes.",
      "Balls of sweet yeast dough, fried until golden. In Ghana they are called bofrot. No party goes without them.",
    ],
    cousins: ["mandazi", "vetkoek", "akara", "alloco"],
  },
  injera: {
    nom: "Injera",
    region: "est",
    pays: ["Éthiopie, Érythrée", "Ethiopia, Eritrea"],
    histoire: [
      "Une grande crêpe de teff fermenté, souple et pleine de petits trous. Elle sert à la fois d’assiette et de cuillère : on y pose les ragoûts, puis on la déchire pour les attraper.",
      "A large pancake of fermented teff, soft and full of tiny holes. It is both plate and spoon: stews are laid on top, then you tear it to pick them up.",
    ],
    cousins: ["baghrir", "msemen", "chakchouka", "couscous"],
  },
  ugali: {
    nom: "Ugali",
    region: "est",
    pays: ["Kenya, Tanzanie, Malawi, Zambie, Zimbabwe", "Kenya, Tanzania, Malawi, Zambia, Zimbabwe"],
    histoire: [
      "De la farine de maïs cuite à l’eau jusqu’à devenir ferme. Il change de nom à chaque frontière : nsima au Malawi, nshima en Zambie, sadza au Zimbabwe.",
      "Corn flour cooked in water until firm. Its name changes at every border: nsima in Malawi, nshima in Zambia, sadza in Zimbabwe.",
    ],
    cousins: ["fufu", "banku", "kenkey", "asida"],
  },
  matoke: {
    nom: "Matoke",
    region: "est",
    pays: ["Ouganda", "Uganda"],
    histoire: [
      "Des bananes vertes cuites à la vapeur, souvent dans leurs feuilles, puis écrasées. En Ouganda, c’est la base du repas.",
      "Green bananas steamed, often in their own leaves, then mashed. In Uganda they are the heart of the meal.",
    ],
    cousins: ["alloco", "ugali", "fufu", "pilau"],
  },
  mandazi: {
    nom: "Mandazi",
    region: "est",
    pays: ["Kenya, Tanzanie", "Kenya, Tanzania"],
    histoire: [
      "Un beignet peu sucré, souvent en triangle, parfumé à la cardamome ou au lait de coco. Sur la côte swahilie, il accompagne le thé du matin.",
      "A lightly sweet fried bread, often a triangle, scented with cardamom or coconut milk. On the Swahili coast it goes with morning tea.",
    ],
    cousins: ["puffpuff", "vetkoek", "akara", "msemen"],
  },
  pilau: {
    nom: "Pilau",
    region: "est",
    pays: ["Côte du Kenya et de la Tanzanie", "Coast of Kenya and Tanzania"],
    histoire: [
      "Du riz cuit avec de la viande, du cumin, de la cardamome, de la cannelle et du clou de girofle. Il raconte les échanges de la côte swahilie avec l’Arabie et l’Inde.",
      "Rice cooked with meat, cumin, cardamom, cinnamon and cloves. It tells of the Swahili coast’s trade with Arabia and India.",
    ],
    cousins: ["jollof", "waakye", "thieboudienne", "couscous"],
  },
  nyamachoma: {
    nom: "Nyama choma",
    region: "est",
    pays: ["Kenya, Tanzanie", "Kenya, Tanzania"],
    histoire: [
      "« Viande grillée », en swahili. De la chèvre ou du bœuf, juste du sel et des braises, qu’on partage à plusieurs avec de l’ugali.",
      "“Grilled meat” in Swahili. Goat or beef, just salt and embers, shared around the table with ugali.",
    ],
    cousins: ["suya", "biltong", "boerewors", "merguez"],
  },
  tajine: {
    nom: ["Tajine", "Tagine"],
    region: "nord",
    pays: ["Maroc, Algérie", "Morocco, Algeria"],
    histoire: [
      "Un ragoût qui porte le nom de son plat : une assiette de terre et un couvercle en cône, qui fait retomber la vapeur sur la viande et les légumes.",
      "A stew named after its pot: a clay dish with a cone-shaped lid that sends the steam back down onto the meat and vegetables.",
    ],
    cousins: ["couscous", "chakchouka", "potjiekos", "yassa"],
  },
  couscous: {
    nom: "Couscous",
    region: "nord",
    pays: ["Algérie, Maroc, Tunisie, Mauritanie", "Algeria, Morocco, Tunisia, Mauritania"],
    histoire: [
      "De la semoule roulée à la main et cuite à la vapeur, au-dessus du bouillon de légumes et de viande. En 2020, quatre pays l’ont fait inscrire ensemble à l’Unesco.",
      "Semolina rolled by hand and steamed over a broth of vegetables and meat. In 2020, four countries had it listed by UNESCO together.",
    ],
    cousins: ["tajine", "attieke", "pilau", "koshari"],
  },
  pastilla: {
    nom: "Pastilla",
    region: "nord",
    pays: ["Maroc", "Morocco"],
    histoire: [
      "Une tourte de feuilles très fines, fourrée au pigeon ou au poulet avec des amandes, puis saupoudrée de sucre et de cannelle. Salée et sucrée à la fois.",
      "A pie of paper-thin pastry, filled with pigeon or chicken and almonds, then dusted with sugar and cinnamon. Savoury and sweet at once.",
    ],
    cousins: ["brik", "msemen", "bobotie", "baghrir"],
  },
  koshari: {
    nom: "Koshari",
    region: "nord",
    pays: ["Égypte", "Egypt"],
    histoire: [
      "Riz, lentilles, pâtes et pois chiches dans le même bol, avec de la sauce tomate et des oignons frits. Le plat de rue du Caire est inscrit à l’Unesco depuis 2025.",
      "Rice, lentils, pasta and chickpeas in one bowl, with tomato sauce and fried onions. Cairo’s street dish has been on the UNESCO list since 2025.",
    ],
    cousins: ["waakye", "couscous", "lablabi", "pilau"],
  },
  ful: {
    nom: ["Foul medames", "Ful medames"],
    region: "nord",
    pays: ["Égypte, Soudan", "Egypt, Sudan"],
    histoire: [
      "Des fèves cuites toute la nuit, écrasées avec de l’huile, du citron et du cumin. C’est le petit déjeuner de l’Égypte.",
      "Fava beans cooked overnight, then mashed with oil, lemon and cumin. It is Egypt’s breakfast.",
    ],
    cousins: ["lablabi", "harira", "chakchouka", "koshari"],
  },
  chakchouka: {
    nom: ["Chakchouka", "Shakshuka"],
    region: "nord",
    pays: ["Tunisie, Algérie, Libye", "Tunisia, Algeria, Libya"],
    histoire: [
      "Des œufs cassés dans une poêle de tomates, de poivrons et d’épices, qui cuisent doucement dans la sauce. On sauce avec du pain.",
      "Eggs cracked into a pan of tomatoes, peppers and spices, gently poached in the sauce. Bread does the rest.",
    ],
    cousins: ["tajine", "harira", "ful", "merguez"],
  },
  harira: {
    nom: "Harira",
    region: "nord",
    pays: ["Maroc, Algérie", "Morocco, Algeria"],
    histoire: [
      "Une soupe de tomate, de lentilles et de pois chiches, avec de la coriandre. Pendant le ramadan, c’est souvent elle qui ouvre le repas du soir.",
      "A soup of tomato, lentils and chickpeas with coriander. During Ramadan it often opens the evening meal.",
    ],
    cousins: ["lablabi", "ful", "chakchouka", "mloukhia"],
  },
  chebakia: {
    nom: "Chebakia",
    region: "nord",
    pays: ["Maroc", "Morocco"],
    histoire: [
      "Des rubans de pâte pliés en fleur, frits, trempés dans le miel et couverts de sésame. On les mange surtout pendant le ramadan.",
      "Strips of dough folded into a flower, fried, dipped in honey and covered with sesame. They are mostly eaten during Ramadan.",
    ],
    cousins: ["mandazi", "puffpuff", "brik", "msemen"],
  },
  baghrir: {
    nom: "Baghrir",
    region: "nord",
    pays: ["Maroc, Algérie", "Morocco, Algeria"],
    histoire: [
      "Une crêpe de semoule aux mille trous, cuite d’un seul côté. Les trous servent à boire le beurre et le miel.",
      "A semolina pancake with a thousand holes, cooked on one side only. The holes soak up butter and honey.",
    ],
    cousins: ["msemen", "injera", "pastilla", "mandazi"],
  },
  msemen: {
    nom: "Msemen",
    region: "nord",
    pays: ["Maroc, Algérie", "Morocco, Algeria"],
    histoire: [
      "Une crêpe feuilletée, pliée en carré et cuite à la poêle. Avec du miel ou du fromage, au petit déjeuner ou au goûter.",
      "A flaky flatbread folded into a square and cooked in a pan. With honey or cheese, for breakfast or tea.",
    ],
    cousins: ["baghrir", "injera", "brik", "mandazi"],
  },
  lablabi: {
    nom: "Lablabi",
    region: "nord",
    pays: ["Tunisie", "Tunisia"],
    histoire: [
      "Un bol de pois chiches dans leur bouillon à l’ail et au cumin, versé sur du pain rassis. On y ajoute de la harissa et un œuf.",
      "A bowl of chickpeas in garlic and cumin broth, poured over stale bread. Harissa and an egg go on top.",
    ],
    cousins: ["harira", "ful", "koshari", "chakchouka"],
  },
  brik: {
    nom: "Brik",
    region: "nord",
    pays: ["Tunisie", "Tunisia"],
    histoire: [
      "Une feuille très fine pliée sur un œuf et du thon, puis frite. Tout l’art est de la manger sans faire couler le jaune.",
      "A paper-thin sheet folded over an egg and tuna, then fried. The art is to eat it without spilling the yolk.",
    ],
    cousins: ["pastilla", "msemen", "mandazi", "akara"],
  },
  mloukhia: {
    nom: ["Mloukhia", "Molokhia"],
    region: "nord",
    pays: ["Égypte, Tunisie", "Egypt, Tunisia"],
    histoire: [
      "Une sauce vert sombre faite de feuilles de corète. En Égypte, on hache les feuilles fraîches. En Tunisie, on les réduit en poudre et on les cuit des heures.",
      "A dark green sauce made from jute leaves. Egyptians chop the fresh leaves. Tunisians grind them to a powder and cook them for hours.",
    ],
    cousins: ["ndole", "sakasaka", "egusi", "harira"],
  },
  bobotie: {
    nom: "Bobotie",
    region: "sud",
    pays: ["Afrique du Sud", "South Africa"],
    histoire: [
      "De la viande hachée au curry et aux fruits secs, cuite au four sous une crème aux œufs, avec des feuilles de laurier. C’est un plat des Malais du Cap.",
      "Curried minced meat with dried fruit, baked under an egg custard with bay leaves. It is a Cape Malay dish.",
    ],
    cousins: ["pastilla", "potjiekos", "moinmoin", "tajine"],
  },
  bunnychow: {
    nom: "Bunny chow",
    region: "sud",
    pays: ["Durban, Afrique du Sud", "Durban, South Africa"],
    histoire: [
      "Un pain de mie vidé et rempli de curry. Il est né dans la communauté indienne de Durban. Et non, il n’y a pas de lapin.",
      "A hollowed-out loaf of white bread filled with curry. It was born in Durban’s Indian community. And no, there is no rabbit.",
    ],
    cousins: ["potjiekos", "vetkoek", "bobotie", "mafe"],
  },
  biltong: {
    nom: "Biltong",
    region: "sud",
    pays: ["Afrique du Sud, Namibie, Botswana", "South Africa, Namibia, Botswana"],
    histoire: [
      "De la viande frottée de vinaigre, de sel et de coriandre, puis séchée à l’air. On la mange en tranches, comme un en-cas.",
      "Meat rubbed with vinegar, salt and coriander, then air-dried. It is sliced and eaten as a snack.",
    ],
    cousins: ["suya", "nyamachoma", "boerewors", "merguez"],
  },
  boerewors: {
    nom: "Boerewors",
    region: "sud",
    pays: ["Afrique du Sud", "South Africa"],
    histoire: [
      "Une longue saucisse au bœuf et à la coriandre, enroulée en escargot et grillée au feu de bois.",
      "A long beef sausage spiced with coriander, coiled into a spiral and grilled over a wood fire.",
    ],
    cousins: ["merguez", "biltong", "nyamachoma", "suya"],
  },
  potjiekos: {
    nom: "Potjiekos",
    region: "sud",
    pays: ["Afrique du Sud", "South Africa"],
    histoire: [
      "Un ragoût cuit des heures dehors, dans une marmite en fonte à trois pieds. On range la viande et les légumes par couches, et surtout on ne remue pas.",
      "A stew cooked outdoors for hours in a three-legged cast-iron pot. Meat and vegetables go in by layers, and nobody is allowed to stir.",
    ],
    cousins: ["tajine", "bobotie", "bunnychow", "mafe"],
  },
  vetkoek: {
    nom: "Vetkoek",
    region: "sud",
    pays: ["Afrique du Sud", "South Africa"],
    histoire: [
      "Un petit pain frit, qu’on ouvre pour le remplir de viande hachée ou de confiture. On l’appelle aussi magwinya.",
      "A fried bread roll, split open and filled with mince or jam. It is also called magwinya.",
    ],
    cousins: ["mandazi", "puffpuff", "akara", "bunnychow"],
  },
  merguez: {
    nom: "Merguez",
    region: "nord",
    pays: ["Algérie, Maroc, Tunisie", "Algeria, Morocco, Tunisia"],
    histoire: [
      "Une saucisse fine de bœuf ou de mouton, rougie par le piment et la harissa. On la grille et on la glisse dans du pain.",
      "A thin beef or lamb sausage, red with chilli and harissa. It is grilled and tucked into bread.",
    ],
    cousins: ["boerewors", "suya", "nyamachoma", "biltong"],
  },
  sakasaka: {
    nom: "Saka-saka",
    region: "centre",
    pays: ["Congo", "Congo"],
    histoire: [
      "Des feuilles de manioc pilées et cuites longtemps avec de l’huile de palme, souvent avec du poisson. On dit aussi pondu.",
      "Pounded cassava leaves cooked for a long time with palm oil, often with fish. It is also called pondu.",
    ],
    cousins: ["ndole", "egusi", "mloukhia", "mafe"],
  },
  asida: {
    nom: "Asida",
    region: "nord",
    pays: ["Soudan, Libye, Tunisie", "Sudan, Libya, Tunisia"],
    histoire: [
      "Une boule de farine cuite à l’eau, avec un creux au milieu pour la sauce, le beurre ou le miel. On la mange avec les doigts.",
      "A mound of flour cooked in water, with a hollow in the middle for sauce, butter or honey. It is eaten with the fingers.",
    ],
    cousins: ["ugali", "fufu", "banku", "kenkey"],
  },
  cachupa: {
    nom: "Cachupa",
    region: "ouest",
    pays: ["Cap-Vert", "Cape Verde"],
    histoire: [
      "Un ragoût de maïs, de haricots et de manioc, avec du poisson ou de la viande. Le lendemain, on fait revenir les restes à la poêle, avec un œuf.",
      "A stew of corn, beans and cassava with fish or meat. The next morning, leftovers are fried in a pan with an egg.",
    ],
    cousins: ["lablabi", "potjiekos", "harira", "waakye"],
  },
  moambe: {
    nom: "Moambe",
    region: "centre",
    pays: ["Congo, Angola, Gabon", "Congo, Angola, Gabon"],
    histoire: [
      "Du poulet mijoté dans une sauce tirée de la noix de palme, rouge et épaisse. On le sert avec du riz ou du manioc.",
      "Chicken simmered in a thick red sauce made from palm nuts. It is served with rice or cassava.",
    ],
    cousins: ["mafe", "yassa", "sakasaka", "egusi"],
  },
};

export const nomPlat = (id: string): string => {
  const n = PLATS[id]?.nom;
  return n === undefined ? t("Autre chose", "Something else") : typeof n === "string" ? n : t(...n);
};
