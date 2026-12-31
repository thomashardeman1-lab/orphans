/*
  DE GEVELS, in de volgorde waarin je ze ziet. Haal een regel weg en de gevel is weg.
  naam = de bestanden in beeld/02: de foto (4994.jpg), de geschatte diepte (4994-diepte.png) en de letters (4994-opschrift-1.png).
*/
const FOTOS = [
  {"naam": "4994", "tekst": "Magasins et Entrepôts Réunis La Cloche", "plaats": "Antwerpen", "kleur": [112, 96, 75], "bron": "Beeldbank Onroerend Erfgoed, Braeken Jo (2016), ID 239903, CC BY 4.0"},
  {"naam": "217061", "tekst": "Naaimachienen Singer", "plaats": "Berlaar", "kleur": [121, 108, 104], "bron": "Beeldbank Onroerend Erfgoed, Hooft Elise (2014), ID 215560, CC BY 4.0"},
  {"naam": "9698", "tekst": "Patisserie de la Gare", "plaats": "Zottegem", "kleur": [131, 123, 115], "bron": "Beeldbank Onroerend Erfgoed, Vandevorst Kris (2009), ID 112986, CC BY 4.0"},
  {"naam": "217072", "tekst": "Zeeppoeder Vigor", "plaats": "Aalst", "kleur": [133, 124, 116], "bron": "Beeldbank Onroerend Erfgoed, Van der Veken Bert (2013), ID 215627, CC BY 4.0"},
  {"naam": "31391", "tekst": "Bertennest", "plaats": "Roesbrugge-Haringe", "kleur": [118, 115, 106], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 135712, CC BY 4.0"},
  {"naam": "214939", "tekst": "Cinema", "plaats": "Genk", "kleur": [119, 110, 103], "bron": "Beeldbank Onroerend Erfgoed, Kennes Hilde (2005), ID 183095, CC BY 4.0"},
  {"naam": "31297", "tekst": "Sas Pils, 't Gemeentehuis", "plaats": "Krombeke", "kleur": [111, 102, 85], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 135600, CC BY 4.0"},
  {"naam": "303411", "tekst": "Bierkelders Oud Beersel, Geuze Kriek", "plaats": "Beersel", "kleur": [115, 113, 112], "bron": "Beeldbank Onroerend Erfgoed, Van Damme Marjolijn (2016), ID 264657, CC BY 4.0"},
  {"naam": "5842", "tekst": "Bakkerij Het Volk", "plaats": "Antwerpen", "kleur": [110, 105, 98], "bron": "Beeldbank Onroerend Erfgoed, Vandevorst Kris (2007), ID 103049, CC BY 4.0"},
  {"naam": "217087", "tekst": "Ford, Lincoln, Fordson, Autos", "plaats": "Wilsele", "kleur": [107, 91, 84], "bron": "Beeldbank Onroerend Erfgoed, Van Waterschoot Patrick (2013), ID 215747, CC BY 4.0"},
  {"naam": "217063", "tekst": "Byrrh, Vin Généreux", "plaats": "Turnhout", "kleur": [150, 139, 128], "bron": "Beeldbank Onroerend Erfgoed, Hooft Elise (2014), ID 215561, CC BY 4.0"},
  {"naam": "30828", "tekst": "V.B., J.G. Veys, Hopstore, Was & Beits", "plaats": "Vlamertinge", "kleur": [125, 116, 106], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 137735, CC BY 4.0"},
  {"naam": "31557", "tekst": "Het Laatste Nieuws, Het Volk, Het Nieuwsblad", "plaats": "Oostvleteren", "kleur": [125, 108, 92], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 145358, CC BY 4.0"},
  {"naam": "45030", "tekst": "Magasin de la Plage, Maison Duysburgh", "plaats": "Blankenberge", "kleur": [130, 122, 102], "bron": "Beeldbank Onroerend Erfgoed, Huys Martine (2001), ID 25955, CC BY 4.0"},
  {"naam": "51824", "tekst": "Meubels", "plaats": "Emelgem", "kleur": [116, 112, 99], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2009), ID 142734, CC BY 4.0"},
  {"naam": "31276", "tekst": "Café 't Kereltje", "plaats": "Krombeke", "kleur": [122, 117, 108], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 135573, CC BY 4.0"},
  {"naam": "81148", "tekst": "Cafe Restaurant Boucherie", "plaats": "Moen", "kleur": [131, 119, 105], "bron": "Beeldbank Onroerend Erfgoed, De Gunsch Ann (2005), ID 36460, CC BY 4.0"},
  {"naam": "208093", "tekst": "Estaminet Afspanning Restaurant, Magazijn van kalk cokes en kolen", "plaats": "Ardooie", "kleur": [128, 99, 82], "bron": "Beeldbank Onroerend Erfgoed, Boone Benjamin (2008), ID 128312, CC BY 4.0"},
  {"naam": "201024", "tekst": "Kosmos", "plaats": "Westouter", "kleur": [95, 92, 76], "bron": "Beeldbank Onroerend Erfgoed, Becuwe Frank (2022), ID 417433, CC BY 4.0"},
  {"naam": "52758", "tekst": "Cafe Oud Antwerpen", "plaats": "Mol", "kleur": [94, 88, 81], "bron": "Beeldbank Onroerend Erfgoed (2002), ID 154173, CC BY 4.0"},
  {"naam": "30265", "tekst": "Café Central", "plaats": "Ieper", "kleur": [93, 90, 82], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 137089, CC BY 4.0"},
  {"naam": "87488", "tekst": "In 't Hof van Engeland, Estaminet", "plaats": "Torhout", "kleur": [85, 89, 84], "bron": "Beeldbank Onroerend Erfgoed, Vanneste Pol (2007), ID 40088, CC BY 4.0"},
  {"naam": "30921", "tekst": "Boonaert", "plaats": "Poperinge", "kleur": [81, 102, 114], "bron": "Beeldbank Onroerend Erfgoed, Vanderhispallie Eelkje (2010), ID 135869, CC BY 4.0"}
];
