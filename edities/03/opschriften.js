/*
  DE OPSCHRIFTEN

  Echte opschriften van Belgische gevels, letter per letter hertekend naar een foto.
  Een letter = [breedte, vorm, vorm, ...]. Elke vorm is een SVG-pad.

  toen     = de kleuren op de laptop: [achtergrond, letter, rand rond de letter]
  materiaal = waaruit de muur nu bestaat, zie muur.js: tegel, baksteen, tableau of relief
  regels = elke regel is een rij woorden, [woord, maat]
  kijk  = waar de telefoon begint te kijken: [x, y], als deel van het opschrift (0 tot 1)
*/

// Coiffeur, Zele: hoekige letters uit tegels. Eén eenheid = één tegel, 10 tegels hoog.
const TEGEL = {
  C: [4, "M0 0H4V4H2V6H4V10H0Z"],
  O: [5, "M0 0H5V10H0Z M2 4V6H3V4Z"],
  I: [1.5, "M0 0H1.5V10H0Z"],
  F: [4, "M0 0H4V4H3V6H2V10H0Z"],
  E: [4, "M0 0H4V2H3V4H2V6H4V10H0Z"],
  U: [5, "M0 0H2V6H3V0H5V10H0Z"],
  R: [6, "M0 0H5V4H4V8H6V10H3V6H2V10H0Z"],
};

// Café, restaurant, boucherie in Moen: vierkante letters in reliëf, 9 hoog. De R heeft echt die vreemde inkeping links.
const BLOK = {
  B: [5, "M0 0H5V9H0Z M1.6 1.5V3.9H3.4V1.5Z M1.6 5.4V7.5H3.4V5.4Z"],
  O: [5, "M0 0H5V9H0Z M1.6 1.5V7.5H3.4V1.5Z"],
  U: [5, "M0 0H1.6V7.5H3.4V0H5V9H0Z"],
  C: [5, "M0 0H5V3.4H3.4V1.5H1.6V7.5H3.4V5.6H5V9H0Z"],
  H: [5, "M0 0H1.6V3.9H3.4V0H5V9H3.4V5.4H1.6V9H0Z"],
  E: [5, "M0 0H5V5.4H1.6V7.5H3.4V6.5H5V9H0Z M1.6 1.5V3.9H3.4V1.5Z"],
  R: [5, "M0 0H5V9H3.4V5.4H1.6V9H0V2.7H1.6V3.9H3.4V1.5H0Z"],
  A: [5, "M0 0H5V9H3.4V5.4H1.6V9H0Z M1.6 1.5V3.9H3.4V1.5Z"],
  F: [5, "M0 0H5V1.5H1.6V3.9H4.2V5.4H1.6V9H0Z"],
  S: [5, "M0 0H5V1.5H1.6V3.9H5V9H0V7.5H3.4V5.4H0Z"],
  T: [5, "M0 0H5V1.5H3.3V9H1.7V1.5H0Z"],
  N: [5, "M0 0H5V9H3.4V1.5H1.6V9H0Z"],
  I: [4, "M.4 0H3.6V1.5H2.8V7.5H4V9H0V7.5H1.2V1.5H.4Z"],
};

// Zeeppoeder Vigor, Aalst: geschilderd op een zijgevel, 338 hoog.
const VERF = {
  V: [280, "M0 0H78L142 205L206 0H280L176 338H104Z"],
  I: [84, "M0 0H84V338H0Z"],
  G: [245, "M235 95L175 120C168 85 152 68 130 68C95 68 78 100 78 170C78 245 95 275 132 275C155 275 167 262 170 240V215H130V160H245V332H195L188 305C175 328 152 338 122 338C45 338 0 275 0 170C0 65 50 0 130 0C190 0 225 35 235 95Z"],
  O: [250, "M125 0C205 0 250 65 250 170C250 275 205 338 125 338C45 338 0 275 0 170C0 65 45 0 125 0Z M125 64C92 64 76 100 76 170C76 240 92 274 125 274C158 274 174 240 174 170C174 100 158 64 125 64Z"],
  Z: [235, "M5 0H230V68L95 268H235V338H0V270L135 70H5Z"],
  E: [215, "M0 0H210V68H76V132H190V198H76V270H215V338H0Z"],
  P: [270, "M0 0H165C235 0 272 38 272 106C272 175 235 212 165 212H76V338H0Z M76 64V148H152C182 148 195 133 195 106C195 79 182 64 152 64Z"],
  D: [262, "M0 0H125C215 0 262 60 262 170C262 280 215 338 125 338H0Z M76 68V270H118C165 270 184 236 184 170C184 104 165 68 118 68Z"],
  R: [282, "M0 0H165C235 0 275 35 275 100C275 145 255 175 218 192L282 338H196L142 206H76V338H0Z M76 62V143H155C185 143 198 128 198 101C198 75 185 62 155 62Z"],
};

// Bakkerij 'Het Volk', Antwerpen: art-nouveauletters op tegels, 100 hoog. Elke stam loopt uit aan de uiteinden.
const stam = (x) => `M${x - 3} 0H${x + 18}V5Q${x + 15} 9 ${x + 15} 20V80Q${x + 15} 91 ${x + 18} 95V100H${x - 3}V95Q${x} 91 ${x} 80V20Q${x} 9 ${x - 3} 5Z`;
const voet = "M10 100H50L54 76H48Q45 89 32 89H10Z";
const JUGEND = {
  B: [58, stam(3), "M10 0H31C48 0 53 8 53 19C53 30 47 36 37 38C52 41 58 52 58 68C58 90 49 100 31 100H10Z M18 9V33H27C35 33 39 29 39 20C39 12 36 9 28 9Z M18 43V90H28C39 90 43 84 43 68C43 51 39 43 28 43Z"],
  A: [60, "M15 0H42V5L39 10L56 88L60 95V100H33V95L38 89L36 73H20L17 89L21 95V100H-1V95L4 88L21 10L15 5Z M28 27L22 60H34Z", "M24 70H32V80C32 90 40 88 40 80H45C45 97 28 98 28 88C28 98 11 97 11 80H16C16 88 24 90 24 80Z"],
  K: [64, stam(3), "M15 62L41 9L38 5V0H61V5L55 9L22 72Z", "M24 48L37 28L59 88L65 95V100H40V95L43 90Z"],
  E: [54, stam(3), "M10 0H50L53 25H47Q44 11 31 11H10Z", "M14 36H32Q40 35 41 26H46V55H41Q40 47 32 46H14Z", voet],
  R: [60, stam(3), "M10 0H31C50 0 56 10 56 26C56 43 48 52 31 52H10Z M18 10V42H28C38 42 41 37 41 26C41 15 38 10 28 10Z", "M25 45C45 47 49 60 50 76C51 88 54 94 62 95V100H52C40 100 36 90 35 77C34 63 31 56 22 54Z"],
  I: [21, stam(3)],
  J: [46, "M25 0H47V5Q44 9 44 20V74C44 94 35 102 20 102C6 102 0 94 0 84C0 75 6 70 12 70C19 70 23 75 23 81C23 86 20 89 16 90C25 93 29 87 29 74V20Q29 9 25 5Z"],
  H: [57, stam(3), stam(39), "M14 42H43V53H14Z"],
  T: [58, stam(21), "M1 0H57L60 26H54Q51 11 39 11H19Q7 11 4 26H-2Z"],
  V: [74, "M-1 0H26V5L22 10L41 70L56 10L52 5V0H75V5L70 10L46 100H29L5 10L-1 5Z"],
  O: [66, "M33 -2C54 -2 66 18 66 50C66 82 54 102 33 102C12 102 0 82 0 50C0 18 12 -2 33 -2Z M33 9C20 9 15 24 15 50C15 76 20 91 33 91C46 91 51 76 51 50C51 24 46 9 33 9Z", "M33 38C41 38 41 62 33 62C25 62 25 38 33 38Z"],
  L: [54, stam(3), voet],
};

const OPSCHRIFTEN = [
  { letters: TEGEL, hoog: 10, tussen: .8, regels: [[["COIFFEUR"]]],
    toen: ["#111210", "#ffcb2e"], materiaal: "tegel", kijk: [.62, .5],
    laptop: "Coiffeur", telefoon: "Zwaanstraat 22, Zele. Gezien in 2006." },

  { letters: VERF, hoog: 338, tussen: 48, regels: [[["ZEEPPOEDER"]], [["VIGOR"]]],
    toen: ["#3fb3a2", "#ffffff", "#e8453c"], materiaal: "baksteen", kijk: [.44, .5],
    laptop: "Zeeppoeder Vigor", telefoon: "Dokter De Moorstraat 73, Aalst. Gezien in 2013." },

  { letters: JUGEND, hoog: 100, tussen: 7, regels: [[["BAKKERIJ"]], [["HET", .62], ["VOLK"]]],
    toen: ["#f6efd8", "#c4122f", "#3b3a36"], materiaal: "tableau", kijk: [.6, .5],
    laptop: "Bakkerij Het Volk", telefoon: "Schoytestraat 59, Antwerpen. Gezien in 2007." },

  { letters: BLOK, hoog: 9, tussen: 1.3, regels: [[["CAFE"]], [["RESTAURANT"]], [["BOUCHERIE"]]],
    toen: ["#f3ead6", "#d9482b"], materiaal: "relief", kijk: [.3, .52],
    laptop: "Café, restaurant, boucherie", telefoon: "Kerkstraat 5, Moen. Nu een woonhuis." },
];
