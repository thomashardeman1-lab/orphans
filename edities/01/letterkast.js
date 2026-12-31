/*
  DE LETTERKAST, gecureerd
  Enkel lettersoorten die je op een oude affiche of een oude gevel kan tegenkomen:
  drukletters, maar ook tegelletters en geschilderde letters. Moderne en grappige letters zijn eruit.

  Elke lade heeft een groep. Twee letters uit dezelfde groep komen zo weinig mogelijk naast elkaar,
  twee keer hetzelfde lettertype nooit.
  Licenties: zie letters/LICENTIES.txt
*/
const LETTERKAST = [
  // Egyptienne: zwaar, blokvormige schreven
  { groep: "Egyptienne", naam: "Alfa Slab One", bestand: "alfaslabone.ttf" },
  { groep: "Egyptienne", naam: "Bevan", bestand: "bevan.ttf" },
  { groep: "Egyptienne", naam: "Ultra", bestand: "ultra.woff2" },
  { groep: "Egyptienne", naam: "Arbutus", bestand: "arbutus.ttf" },

  // Clarendon: ronder, voor affiches
  { groep: "Clarendon", naam: "Holtwood One SC", bestand: "holtwoodonesc.ttf" },
  { groep: "Clarendon", naam: "Besley", bestand: "besley.woff2" },
  { groep: "Clarendon", naam: "Trocchi", bestand: "trocchi.woff2" },

  // Tuscan: versierd, met gespleten schreven
  { groep: "Tuscan", naam: "Rye", bestand: "rye.ttf" },
  { groep: "Tuscan", naam: "Sancreek", bestand: "sancreek.ttf" },
  { groep: "Tuscan", naam: "Ewert", bestand: "ewert.ttf" },
  { groep: "Tuscan", naam: "Smokum", bestand: "smokum.woff2" },

  // Didone: dik en dun, voor reclame
  { groep: "Didone", naam: "Abril Fatface", bestand: "abrilfatface.woff2" },
  { groep: "Didone", naam: "Gravitas One", bestand: "gravitasone.ttf" },
  { groep: "Didone", naam: "Chonburi", bestand: "chonburi.ttf" },
  { groep: "Didone", naam: "Old Standard TT", bestand: "oldstandardtt.ttf" },

  // Breed: breed uitgerekt, voor koppen
  { groep: "Breed", naam: "Goblin One", bestand: "goblinone.ttf" },
  { groep: "Breed", naam: "Diplomata", bestand: "diplomata.ttf" },
  { groep: "Breed", naam: "Stint Ultra Expanded", bestand: "stintultraexpanded.ttf" },

  // Schreefloos: smal en strak
  { groep: "Schreefloos", naam: "League Gothic", bestand: "leaguegothic.ttf" },
  { groep: "Schreefloos", naam: "Anton", bestand: "anton.ttf" },
  { groep: "Schreefloos", naam: "Archivo Narrow", bestand: "archivonarrow.woff2" },
  { groep: "Schreefloos", naam: "Voltaire", bestand: "voltaire.woff2" },

  // Open: met schaduw of enkel een omtrek
  { groep: "Open", naam: "Vast Shadow", bestand: "vastshadow.ttf" },
  { groep: "Open", naam: "Jacques Francois Shadow", bestand: "jacquesfrancoisshadow.ttf" },

  // Tegel: letters uit blokjes, zoals COIFFEUR en D. MOENS. De voegen worden erin getekend
  { groep: "Tegel", naam: "Silkscreen", bestand: "silkscreen.ttf", tegels: 5 },

  // Geschilderd of in metaal gebogen: geen drukletters, wel van de gevel
  { groep: "Schrift", naam: "Yesteryear", bestand: "yesteryear.ttf" },
  { groep: "Schrift", naam: "Oleo Script", bestand: "oleoscript.ttf" },

  // Gotisch: gebroken schrift, van brouwerijen
  { groep: "Gotisch", naam: "Unifraktur", bestand: "unifrakturmaguntia.ttf" },
  { groep: "Gotisch", naam: "Grenze Gotisch", bestand: "grenzegotisch.ttf" },

  // Rond 1900-1930: art nouveau en art deco, van winkelgevels
  { groep: "Rond 1900-1930", naam: "Limelight", bestand: "limelight.ttf" },
  { groep: "Rond 1900-1930", naam: "Fascinate", bestand: "fascinate.ttf" },
  { groep: "Rond 1900-1930", naam: "Federo", bestand: "federo.woff2" },
  { groep: "Rond 1900-1930", naam: "Amarante", bestand: "amarante.woff2" },
  { groep: "Rond 1900-1930", naam: "Almendra", bestand: "almendra.ttf" },

  // Boekletter: fijn, uit de loodzetterij
  { groep: "Boekletter", naam: "IM Fell", bestand: "imfellgreatprimersc.ttf" },
  { groep: "Boekletter", naam: "Stint Ultra Condensed", bestand: "stintultracondensed.ttf" }
];

/*
  DE ORNAMENTEN
  Alleen wat ook in de kast van een drukker lag: handjes, bladeren, sterren en klavers.
*/
const ORNAMENT = { groep: "Ornament", naam: "Ornamenten", bestand: "ornamenten.ttf" };
const ORNAMENTEN = "☛☚☞☜❦❧☙★✤✣❖";

/*
  DE LOSSE TEKENS
  Tussen de woorden liggen losse symbolen. Een * is een ornament van hierboven.
  Staat een teken er vaker in, dan komt het vaker voor.
*/
const LOSSE_TEKENS = "******&&ABEGKMQRSWZ23578";

/*
  DE TEKST
  Op sommige plekken vormen de letters een woord: altijd een echt oud opschrift.
  Zet hier je eigen vondsten bij.
*/
const OPSCHRIFTEN = [
  "BYRRH VIN GENEREUX", "COIFFEUR", "ESTAMINET", "PATISSERIE DE LA GARE", "BIERKELDERS OUD BEERSEL", "GEUZE KRIEK",
  "ZEEPPOEDER VIGOR", "MAGASIN DE LA PLAGE", "MAISON DUYSBURGH", "CINEMA", "DRUKKERIJ", "MOTOR SPIRIT", "IN DE TROMPET",
  "MEUBELS", "BROUWERIJ DE LEEUW", "BEENHOUWERIJ", "BAKKERIJ HET VOLK", "ZWITSERSCHE HORLOGIEMAKERIJ",
  "CHOCOLAT MARTOUGIN", "NAAIMACHIENEN SINGER", "CAFE OUD ANTWERPEN", "RUBENS SIGAREN", "SIROOPFABRIEK",
  "GEUZE EYLENBOSCH", "DAGBLAD VOORUIT", "IN DE CONCURRENTIE", "PHARMACIE AMELOOT APOTHEEK", "HOTEL PETIT YPRES",
  "BRITISH LEGION", "CHAUSSURES DE LUXE", "EPERON D OR", "HOTEL DES BAINS", "ACCORDEON FABRIEK",
  "MAGAZIJN VAN KALK COKES EN KOLEN", "DEN TIVOLI", "JOSEPH VEYS", "BIEREN HENRI MAES", "SUNLIGHT", "DRINK COCA COLA",
  "FORD LINCOLN AUTOS", "HOTEL METROPOLE", "ENTREPOT DE VINS BORDEAUX", "LA CLOCHE", "ZUID NATIE", "MINERVA", "ERA NAAIMACHINES",
  "REFUGIO", "JEANNE D ARC", "RULAND KOLEN MAZOUT", "CHARCUTERIE", "BOUCHERIE", "FABRIQUE DE SIROP"
];
// Deze woorden zeggen los te weinig om groot te zetten
const TE_KLEIN = ["HET", "VAN", "DEN", "DES", "OUD", "ARC"];
