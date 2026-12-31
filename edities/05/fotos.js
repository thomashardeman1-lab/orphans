/*
  DE FOTO'S, van oud naar nieuw. Telkens een andere bakkerij, uit een andere periode.

  Een foto toevoegen, bijvoorbeeld een eigen foto?
  1. Zet de foto in de map beeld/05
  2. Kopieer een regel, pas hem aan en zet hem op de juiste plaats in de tijd

  wie = de zaak en de plaats. tekst = wat de letters doen.
  gat = waar de volgende foto komt: linksboven, rechtsboven, linksonder.
  Getallen van 0 tot 1: 0 = links of boven, 1 = rechts of onder.
*/
const FOTOS = [
  {"jaar": 1917, "bestand": "1917-823001.jpg", "wie": "J. Koetsier, Utrecht", "tekst": "Witte letters op het glas, in een boog.", "bron": "foto: maker onbekend, Het Utrechts Archief 823001, publiek domein", "link": "https://archive.org/details/het-utrechts-archief-823001", "gat": [0.592, 0.505, 0.905, 0.505, 0.592, 0.745]},
  {"jaar": 1923, "bestand": "1923-121405.jpg", "wie": "De Korenschoof, Utrecht", "tekst": "Alles staat op de ruit, met een handje dat wijst.", "bron": "foto: G.J. Lauwers, Het Utrechts Archief 121405, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-121405", "gat": [0.1707, 0.4176, 0.689, 0.4176, 0.1707, 0.7473]},
  {"jaar": 1934, "bestand": "1934-brizee.jpg", "wie": "Banketbakkerij Brizée, Amsterdam", "tekst": "Broodoorlog: de prijs is groter dan de naam.", "bron": "foto: maker onbekend, Stadsarchief Amsterdam ANWG00634000001, publiek domein", "link": "https://commons.wikimedia.org/wiki/File:Stadsarchief_Amsterdam,_Afb_ANWG00634000001.jpg", "gat": [0.6536, 0.6721, 0.9869, 0.6721, 0.6536, 0.9727]},
  {"jaar": 1945, "bestand": "1945-802502.jpg", "wie": "Hus brood, Utrecht", "tekst": "De merknaam als een handtekening, op een praalwagen.", "bron": "foto: maker onbekend, Het Utrechts Archief 802502, publiek domein", "link": "https://archive.org/details/het-utrechts-archief-802502", "gat": [0.2065, 0.3958, 0.5652, 0.3438, 0.2065, 0.6875]},
  {"jaar": 1966, "bestand": "1966-128760.jpg", "wie": "Lubro, Utrecht", "tekst": "De winkel rijdt, en de letters rijden mee.", "bron": "foto: L.H. Hofland, Het Utrechts Archief 128760, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-128760", "gat": [0.262, 0.3518, 0.522, 0.359, 0.262, 0.5084]},
  {"jaar": 1978, "bestand": "1978-68287.jpg", "wie": "Huize De Hoog Boots, Utrecht", "tekst": "Losse letters op de gevel, kort voor de sluiting.", "bron": "foto: Fotodienst GAU, Het Utrechts Archief 68287, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-68287", "gat": [0.135, 0.3631, 0.46, 0.3929, 0.135, 0.7976]},
  {"jaar": 1983, "bestand": "1983-817151.jpg", "wie": "M.J. Top & Zn., Utrecht", "tekst": "Een hele zin op de muur: hier kocht uw grootmoeder ze al.", "bron": "foto: Fotodienst GAU, Het Utrechts Archief 817151, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-817151", "gat": [0.3778, 0.2826, 0.5903, 0.2826, 0.3778, 0.7029]},
  {"jaar": 2005, "bestand": "2005-820985.jpg", "wie": "Bakker Bart, Utrecht", "tekst": "Een keten, met een logo en een mascotte.", "bron": "foto: D.C. Goosen, Het Utrechts Archief 820985, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-820985", "gat": [0.3038, 0.44, 0.7975, 0.44, 0.3038, 0.86]},
  {"jaar": 2019, "bestand": "2019-844201.jpg", "wie": "Van Rooijen, Montfoort", "tekst": "Rode letters op een witte plaat.", "bron": "foto: D.C. Goosen, Het Utrechts Archief 844201, CC BY 4.0", "link": "https://archive.org/details/het-utrechts-archief-844201", "gat": [0.6053, 0.3158, 0.8474, 0.3, 0.6053, 0.6316]},
  {"jaar": 2021, "bestand": "2021-mechelen.jpg", "wie": "Matthys, Mechelen", "tekst": "Brood links, banket rechts, en een broodautomaat.", "bron": "foto: Jean Housen, Wikimedia Commons, CC BY-SA 4.0", "link": "https://commons.wikimedia.org/wiki/File:20210626_mechelen110.jpg", "gat": [0.2564, 0.45, 0.6667, 0.45, 0.2564, 0.7556]},
  {"jaar": 2026, "bestand": "2026-charli.jpg", "wie": "Charli, Brussel", "tekst": "Nog één woord, en weer op het glas.", "bron": "foto: Bdx, Wikimedia Commons, 11 december 2026, CC0", "link": "https://commons.wikimedia.org/wiki/File:Charli_bakery,_Brussels,_2026.jpg", "gat": [0.648, 0.425, 0.892, 0.425, 0.648, 0.75]},
];
