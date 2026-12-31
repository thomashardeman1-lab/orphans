/*
  DE LETTERS

  Zeeppoeder Vigor, Dokter De Moorstraat 73, Aalst: hertekend naar een foto uit 2013. Elke letter is 338 hoog.

  pad   = de vorm, als SVG-pad
  soort = welke opname de letter gebruikt (zie opnames.js)
  veer  = hoe elastisch de letter is:
    octaaf  = hoger of lager, in halve tonen
    wacht   = tijd tot de eerste botsing, in seconden
    demping = hoe snel de botsingen elkaar opvolgen: dicht bij 1 blijft hij lang nabotsen
    keer    = hoeveel keer hij hoogstens botst
*/
const LETTERS = {
  // een zweep: scherp en kort
  V: { soort: "hoek", breed: 280, veer: { octaaf: 12, wacht: .24, demping: .76, keer: 9 },
    pad: "M0 0H78L142 205L206 0H280L176 338H104Z" },
  // een balk: zwaar en snel uitgebotst
  I: { soort: "recht", breed: 84, veer: { octaaf: -12, wacht: .42, demping: .7, keer: 6 },
    pad: "M0 0H84V338H0Z" },
  // een zware bal: traag
  G: { soort: "rond", breed: 245, veer: { octaaf: -5, wacht: .5, demping: .82, keer: 9 },
    pad: "M235 95L175 120C168 85 152 68 130 68C95 68 78 100 78 170C78 245 95 275 132 275C155 275 167 262 170 240V215H130V160H245V332H195L188 305C175 328 152 338 122 338C45 338 0 275 0 170C0 65 50 0 130 0C190 0 225 35 235 95Z" },
  // een rubberen ring: botst lang na
  O: { soort: "rond", breed: 250, veer: { octaaf: 0, wacht: .4, demping: .87, keer: 14 },
    pad: "M125 0C205 0 250 65 250 170C250 275 205 338 125 338C45 338 0 275 0 170C0 65 45 0 125 0Z M125 64C92 64 76 100 76 170C76 240 92 274 125 274C158 274 174 240 174 170C174 100 158 64 125 64Z" },
  // een veer: ratelt
  R: { soort: "recht", breed: 282, veer: { octaaf: 5, wacht: .18, demping: .9, keer: 16 },
    pad: "M0 0H165C235 0 275 35 275 100C275 145 255 175 218 192L282 338H196L142 206H76V338H0Z M76 62V143H155C185 143 198 128 198 101C198 75 185 62 155 62Z" },
};

// Verf en baksteen van die gevel
const KLEUREN = ["#4fb5a5", "#e0703c", "#e9c65a", "#e58a9b"];
