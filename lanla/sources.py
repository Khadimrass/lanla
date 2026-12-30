"""Où chercher les photos de chaque plat sur Wikimedia Commons : des catégories, puis une recherche dans les titres."""

PLATS: dict[str, tuple[list[str], str]] = {
    "thieboudienne": (
        ["Thieboudienne"],
        "intitle:thieboudienne OR intitle:thiéboudiène OR intitle:ceebu OR intitle:tiéboudienne OR thiebou dieune OR thiebou jen OR ceebu jën OR riz au poisson Sénégal",
    ),
    "yassa": (["Yassa", "Chicken yassa", "Poulet yassa"], "intitle:yassa food OR intitle:yassa poulet OR poulet yassa OR poisson yassa"),
    "mafe": (
        ["Maafe"],
        "intitle:mafé OR intitle:maafe OR peanut stew Africa OR groundnut soup OR groundnut stew OR tigadegena OR sauce arachide OR domoda Gambia",
    ),
    "jollof": (["Jollof rice"], "intitle:jollof"),
    "waakye": (["Waakye"], "intitle:waakye"),
    "fufu": (["Fufu", "Pounded yam"], "intitle:fufu OR intitle:foufou"),
    "egusi": (["Egusi soup"], "intitle:egusi soup OR egusi soup Nigeria"),
    "suya": (["Suya"], "intitle:suya Nigeria OR suya meat OR suya beef OR kyinkyinga OR chichinga"),
    "akara": (["Akara"], "intitle:akara food OR akara Nigeria OR koose Ghana OR accara Sénégal"),
    "moinmoin": (["Moin moin"], 'intitle:"moi moi" OR intitle:"moin moin" OR moimoi Nigeria OR moi moi Nigeria'),
    "kenkey": (["Kenkey"], "intitle:kenkey"),
    "banku": (["Banku"], "intitle:banku Ghana"),
    "attieke": (
        ["Attiéké dishes in Ivory Coast", "Attiéké", "Attiéké in Ivory Coast"],
        "intitle:attiéké OR intitle:attieke OR attiéké poisson OR attieke fish",
    ),
    "alloco": (["Alloco", "Kelewele", "Fried plantains"], 'intitle:alloco OR intitle:kelewele OR intitle:"fried plantain"'),
    "ndole": (["Ndole"], "intitle:ndolé OR intitle:ndole OR ndolé Cameroun"),
    "puffpuff": (
        ["Puff puff (food)"],
        'intitle:"puff puff" OR bofrot OR beignets Cameroun OR mikate Congo OR gbofloto OR puff puff Nigeria food',
    ),
    "injera": (["Injera"], "intitle:injera"),
    "ugali": (["Ugali", "Sadza", "Nshima"], "intitle:ugali OR intitle:sadza OR intitle:nshima OR intitle:nsima"),
    "matoke": (["Matooke dishes", "Matooke"], "intitle:matooke OR intitle:matoke"),
    "mandazi": (["Mandazi"], "intitle:mandazi OR mahamri OR maandazi OR mandazi food"),
    "pilau": (
        ["Pilau"],
        "intitle:pilau Kenya OR intitle:pilau Tanzania OR pilau rice Kenya OR pilau rice Tanzania OR pilau Swahili OR pilau food Africa",
    ),
    "nyamachoma": (
        ["Nyama choma"],
        'intitle:"nyama choma" OR goat meat grilled Kenya OR roasted goat Kenya OR choma Kenya OR choma Tanzania',
    ),
    "tajine": (["Tajines"], "intitle:tajine OR intitle:tagine"),
    "couscous": (["Couscous", "Couscous in Morocco", "Couscous in Algeria", "Couscous in Tunisia"], "intitle:couscous"),
    "pastilla": (["Pastilla"], "intitle:pastilla Morocco OR intitle:bastilla OR intitle:pastilla Maroc OR بسطيلة OR pastilla marocaine"),
    "koshari": (["Kushari"], "intitle:koshari OR intitle:kushari OR intitle:koshary OR كشري OR koshary"),
    "ful": (["Ful medames"], 'intitle:"ful medames" OR فول مدمس OR foul medames OR foul mudammas'),
    "chakchouka": (["Shakshuka"], "intitle:shakshuka OR intitle:chakchouka OR intitle:shakshouka"),
    "harira": (["Harira"], "intitle:harira OR harira soup OR حريرة رمضان OR harira Maroc"),
    "chebakia": (["Chebakia"], "intitle:chebakia OR شباكية OR griouech"),
    "baghrir": (["Baghrir"], "intitle:baghrir OR beghrir OR بغرير OR ghrayef"),
    "msemen": (["Msemmen", "Msemen"], "intitle:msemen OR intitle:msemmen OR msemmen OR rghaif OR melloui OR مسمن"),
    "lablabi": (["Lablabi"], "intitle:lablabi OR lablebi OR لبلابي"),
    "brik": (["Brik (food)", "Briks"], "intitle:brik Tunisia OR intitle:brik Tunisie OR brik tunisien OR بريك تونس"),
    "mloukhia": (
        ["Mulukhiyah", "Molokhiya"],
        "intitle:molokhia OR intitle:mulukhiyah OR intitle:mloukhia OR ملوخية طبخ OR mulukhiyah OR molokheya OR mloukhia Tunisie",
    ),
    "bobotie": (["Bobotie"], "intitle:bobotie OR babotie"),
    "bunnychow": (["Bunny chow"], 'intitle:"bunny chow" OR kota sandwich South Africa OR bunny chow Durban'),
    "biltong": (["Biltong"], "intitle:biltong OR biltong meat OR droewors"),
    "boerewors": (["Boerewors"], "intitle:boerewors OR boerewors roll OR braai wors"),
    "potjiekos": (["Potjiekos"], "intitle:potjie OR intitle:potjiekos OR potjie food"),
    "vetkoek": (["Vetkoek"], "intitle:vetkoek OR intitle:magwinya OR amagwinya OR vetkoeke"),
    "merguez": (["Merguez"], "intitle:merguez food"),
    "sakasaka": (
        ["Saka saka"],
        'intitle:"saka saka" OR intitle:pondu Congo OR pondu Congo OR cassava leaves stew OR cassava leaf stew OR matapa Mozambique OR feuilles de manioc plat',
    ),
    "asida": (["Asida (food)"], "intitle:asida food OR عصيدة OR aseeda"),
    "cachupa": (["Cachupa"], "intitle:cachupa"),
    "gombo": (["Okra soup"], "okra soup Nigeria OR okro soup OR ogbono soup OR sauce gombo OR ewedu soup"),
    "doro": (["Doro wat"], "doro wat OR doro wot OR ዶሮ ወጥ"),
    "moambe": (["Moambe", "Moambe chicken"], "intitle:moambe OR poulet moambe OR moamba de galinha"),
}

# Ce que le modèle doit refuser : d'autres cuisines, dont des plats qui ressemblent aux nôtres, et des photos sans rien à manger
AUTRES: dict[str, list[str]] = {
    "cuisine": [
        "Pizza", "Hamburgers", "Sushi", "Spaghetti alla carbonara", "Paella", "Fried rice", "Biryani", "Risotto", "Chicken curry", "Chili con carne",
        "Ratatouille", "Kebabs", "Tacos", "Salads", "French fries", "Pancakes", "Doughnuts", "Croissants", "Omelettes", "Ramen", "Pho", "Lasagne",
        "Beef steaks", "Roast chicken", "Mashed potatoes", "Polenta", "Falafel", "Hummus", "Baklava", "Chocolate cakes", "Fruit salads", "Lentil soup",
        "Gulasch", "Feijoada", "Döner kebab", "Lahmacun", "Mantı", "Menemen", "Bread", "Sandwiches",
    ],
    "rien": [
        "Cats", "Dogs", "Bicycles", "Automobiles", "Books", "Chairs", "Laptops", "Living rooms", "Kitchens", "Empty plates", "Plates (dishware)", "Cups",
        "Flowers", "Trees", "Beaches", "Mountains", "Streets", "Shoes", "Clouds", "Fabrics", "Wax prints", "Baskets", "Carpets", "Gardens",
    ],
}  # fmt: skip

# Une sous-catégorie qui porte un de ces mots montre autre chose que l'assiette
HORS_SUJET = r"vendor|preparation|ingredient|seller|cart|making|factory|festival|video|logo|people|restaurant|\bart\b|making|market|history"
