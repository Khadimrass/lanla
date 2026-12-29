"""Où chercher les photos de chaque plat sur Wikimedia Commons : des catégories, puis une recherche dans les titres."""

PLATS: dict[str, tuple[list[str], str]] = {
    "thieboudienne": (["Thieboudienne"], "intitle:thieboudienne OR intitle:thiéboudiène OR intitle:ceebu OR intitle:tiéboudienne"),
    "yassa": (["Yassa", "Chicken yassa", "Poulet yassa"], "intitle:yassa food OR intitle:yassa poulet"),
    "mafe": (["Maafe"], "intitle:mafé OR intitle:maafe"),
    "jollof": (["Jollof rice"], "intitle:jollof"),
    "waakye": (["Waakye"], "intitle:waakye"),
    "fufu": (["Fufu", "Pounded yam"], "intitle:fufu OR intitle:foufou"),
    "egusi": (["Egusi soup"], "intitle:egusi soup"),
    "suya": (["Suya"], "intitle:suya Nigeria"),
    "akara": (["Akara"], "intitle:akara food"),
    "moinmoin": (["Moin moin"], 'intitle:"moi moi" OR intitle:"moin moin"'),
    "kenkey": (["Kenkey"], "intitle:kenkey"),
    "banku": (["Banku"], "intitle:banku Ghana"),
    "attieke": (["Attiéké dishes in Ivory Coast", "Attiéké", "Attiéké in Ivory Coast"], "intitle:attiéké OR intitle:attieke"),
    "alloco": (["Alloco", "Kelewele", "Fried plantains"], 'intitle:alloco OR intitle:kelewele OR intitle:"fried plantain"'),
    "ndole": (["Ndole"], "intitle:ndolé OR intitle:ndole"),
    "puffpuff": (["Puff puff (food)"], 'intitle:"puff puff"'),
    "injera": (["Injera"], "intitle:injera"),
    "ugali": (["Ugali", "Sadza", "Nshima"], "intitle:ugali OR intitle:sadza OR intitle:nshima OR intitle:nsima"),
    "matoke": (["Matooke dishes", "Matooke"], "intitle:matooke OR intitle:matoke"),
    "mandazi": (["Mandazi"], "intitle:mandazi"),
    "pilau": (["Pilau"], "intitle:pilau Kenya OR intitle:pilau Tanzania"),
    "nyamachoma": (["Nyama choma"], 'intitle:"nyama choma"'),
    "tajine": (["Tajines"], "intitle:tajine OR intitle:tagine"),
    "couscous": (["Couscous", "Couscous in Morocco", "Couscous in Algeria", "Couscous in Tunisia"], "intitle:couscous"),
    "pastilla": (["Pastilla"], "intitle:pastilla Morocco OR intitle:bastilla OR intitle:pastilla Maroc"),
    "koshari": (["Kushari"], "intitle:koshari OR intitle:kushari OR intitle:koshary"),
    "ful": (["Ful medames"], 'intitle:"ful medames"'),
    "chakchouka": (["Shakshuka"], "intitle:shakshuka OR intitle:chakchouka OR intitle:shakshouka"),
    "harira": (["Harira"], "intitle:harira"),
    "chebakia": (["Chebakia"], "intitle:chebakia"),
    "baghrir": (["Baghrir"], "intitle:baghrir"),
    "msemen": (["Msemmen", "Msemen"], "intitle:msemen OR intitle:msemmen"),
    "lablabi": (["Lablabi"], "intitle:lablabi"),
    "brik": (["Brik (food)", "Briks"], "intitle:brik Tunisia OR intitle:brik Tunisie"),
    "mloukhia": (["Mulukhiyah", "Molokhiya"], "intitle:molokhia OR intitle:mulukhiyah OR intitle:mloukhia"),
    "bobotie": (["Bobotie"], "intitle:bobotie"),
    "bunnychow": (["Bunny chow"], 'intitle:"bunny chow"'),
    "biltong": (["Biltong"], "intitle:biltong"),
    "boerewors": (["Boerewors"], "intitle:boerewors"),
    "potjiekos": (["Potjiekos"], "intitle:potjie OR intitle:potjiekos"),
    "vetkoek": (["Vetkoek"], "intitle:vetkoek OR intitle:magwinya"),
    "merguez": (["Merguez"], "intitle:merguez food"),
    "sakasaka": (["Saka saka"], 'intitle:"saka saka" OR intitle:pondu Congo'),
    "asida": (["Asida (food)"], "intitle:asida food"),
    "cachupa": (["Cachupa"], "intitle:cachupa"),
    "moambe": (["Moambe", "Moambe chicken"], "intitle:moambe"),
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
