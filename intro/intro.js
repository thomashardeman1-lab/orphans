/*
  DE INTRO
  0. Begin    een leeg scherm wacht op een klik (zonder klik mag een browser geen geluid spelen)
  1. Kring    kaartjes met letters lopen rond tot er één overblijft: de orphan
  2. Waaier   die O wordt een kaart met de naam. Achter de kaart zwiept een waaier open met het volgende woord,
              en de bovenste kaart zwiept er als laatste achteraan
  3. Stukjes  de laatste waaier bestaat uit stukjes gevel en de naam loopt errond; alles draait en er staat een ander stukje
  4. Naam     de naam komt op één regel, vijf stukjes gevel duwen de letters open
  5. Menu     de letters vallen weg, de stukjes worden bolletjes, en de bolletjes worden het menu

  Alles volgt uit één getal: t, de tijd in seconden. teken(t) tekent precies dat moment.
  Test: zet ?t=3.2 achter het adres om de intro op dat moment stil te zetten.
*/
{
  const doek = document.querySelector("#doek"), scherm = doek.getContext("2d");
  let c = scherm;                                    // waar we op tekenen
  const overslaan = document.querySelector("#overslaan"), opnieuw = document.querySelector("#opnieuw");
  // Helvetica Neue staat op elke Mac en iPhone. Andere toestellen krijgen Inter Tight (vrij, zie letters/).
  const LETTER = '"Helvetica Neue", "Inter Tight", Arial, sans-serif';
  const INKT = "#000", PAPIER = "#fff";

  // ---------- tijden, in seconden ----------
  const VOOR = 0.1;                                  // even niets, voor t = 0
  // Elk deel begint terwijl het vorige nog uitloopt, zo valt de intro nergens stil.
  const KRING = 2.3, SLEEP = 0.7;                    // zo lang loopt de kring; de staart doet hetzelfde, SLEEP later
  const GLIJ = 2.1, AAN = GLIJ + 0.8;                // de orphan glijdt naar het midden en wordt de naam
  const WAAIER = GLIJ + 0.62;                        // de eerste waaier vertrekt
  const ZWAAI = 1.25, RITME = 0.74, NA = 0.42;       // duur van één zwaai; tijd tussen twee zwaaien; hoeveel later de bovenste kaart volgt
  const STUK = WAAIER + 3 * RITME + ZWAAI + NA;      // de laatste kaart ligt stil: het eerste stukje gevel
  const DRAAI = 1.3, DRAAIEN = [STUK + 0.5, STUK + 1.4];   // duur en midden van de twee halve draaien
  const REGEL = DRAAIEN[1] + 0.28;                   // de naam zakt naar één regel terwijl de draai uitloopt
  const ZAK = 1.1, LIJN = REGEL + ZAK + 0.08;        // de naam staat op de regel
  const STAND = 0.62, SCHUIF = 0.95;                 // tijd tussen twee standen, en hoe lang het schuiven duurt
  const ROND = LIJN - 0.15 + STAND + SCHUIF + 0.4;   // de vijf stukjes blijven even staan; dan worden ze bolletjes en vallen de letters weg
  const KOLOM = ROND + 0.6;                          // de bolletjes gaan onder elkaar staan
  const WOORD = KOLOM + 0.55, EINDE = WOORD + 1;     // de woorden van het menu komen erbij

  const VAL = 0.65;                                  // hoe lang het duurt tot alle letters weg zijn

  // ---------- hulpjes ----------
  const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const meng = (a, b, q) => a + (b - a) * q;
  const traag = (x) => { x = klem(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };   // rustig weg, rustig aan
  // DE CURVE van bijna elke beweging, gemeten in de pin: heel traag vertrekken, zwiepen, lang uitlopen.
  // VAART: 3 = rustig, 5 = zoals nu, 7 = nog feller
  const VAART = 5;
  const zwiep = (x) => { x = klem(x); return x < .5 ? (2 * x) ** VAART / 2 : 1 - (2 - 2 * x) ** VAART / 2; };
  const zacht = (x) => (1 - Math.cos(Math.PI * klem(x))) / 2;
  // Zoals een trein: rustig optrekken, op één snelheid rijden, rustig stoppen. a = welk deel optrekken en stoppen is
  const trein = (x, a) => { x = klem(x); return x < a ? x * x / (2 * a * (1 - a)) : x > 1 - a ? 1 - (1 - x) ** 2 / (2 * a * (1 - a)) : (x - a / 2) / (1 - a); };
  const KWART = Math.PI / 2;

  const naam = NAAM.toUpperCase(), onder = ONDERTITEL.toUpperCase();
  const beelden = EDITIES.map((e) => { const b = new Image(); b.src = e.stukje; return b; });
  // Is een kleur licht? Dan drukken we zwart op gekleurd papier, anders gekleurde inkt op wit papier
  const licht = EDITIES.map(({ kleur }) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(kleur.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b > 150;
  });

  // Hoe breed is een letter, en hoe hoog een hoofdletter? (bij lettergrootte 100)
  let maten = {}, kap = 71;
  const breed = (teken) => maten[teken] ??= (c.font = `700 100px ${LETTER}`, c.measureText(teken).width);
  const meetKap = () => { maten = {}; c.font = `700 100px ${LETTER}`; kap = c.measureText("H").actualBoundingBoxAscent; };

  // Eén letter, midden op x,y. h = hoogte van de hoofdletter
  function letter(teken, x, y, h, hoek = 0, kleur = INKT) {
    c.save(); c.translate(x, y); c.rotate(hoek);
    c.font = `700 ${h / kap * 100}px ${LETTER}`; c.textAlign = "center"; c.fillStyle = kleur;
    c.fillText(teken, 0, h / 2);
    c.restore();
  }

  // ---------- korrel: een tegel met willekeurige zwarte en witte puntjes ----------
  const korrel = document.createElement("canvas"); korrel.width = korrel.height = 256;
  {
    const k = korrel.getContext("2d"), d = k.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const r = Math.random() + Math.random() - 1;   // meestal zacht, soms fel
      d.data[i] = d.data[i + 1] = d.data[i + 2] = r > 0 ? 255 : 0;
      d.data[i + 3] = Math.abs(r) * 255 * GRAIN;
    }
    k.putImageData(d, 0, 0);
  }
  const patroon = c.createPattern(korrel, "repeat");

  // Stukje n: foto, korrel en de kleur van de editie, midden op 0,0. Het beeld wordt bijgesneden, nooit uitgerekt.
  // rond: 0 = rechthoek, 1 = bolletje. vlak: 0 = foto, 1 = effen kleur
  let klok = 0;
  function stukje(n, b, h, rond = 0, vlak = 0) {
    const beeld = beelden[n], { kleur } = EDITIES[n];
    if (b < .5 || h < .5) return;
    c.save();
    c.beginPath(); c.roundRect(-b / 2, -h / 2, b, h, Math.min(b, h) / 2 * rond); c.clip();
    if (vlak < 1 && beeld.naturalWidth) {
      const s = Math.max(b / beeld.naturalWidth, h / beeld.naturalHeight), sb = b / s, sh = h / s;
      c.drawImage(beeld, (beeld.naturalWidth - sb) / 2, (beeld.naturalHeight - sh) / 2, sb, sh, -b / 2, -h / 2, b, h);
      c.save();
      const beeldje = Math.floor(klok * 12), maat = 1.25;  // de korrel verspringt 12 keer per seconde, zoals film
      c.scale(maat, maat); c.translate((beeldje * 97) % 256 - 256, (beeldje * 61) % 256 - 256);
      c.fillStyle = patroon; c.fillRect(-b - 256, -h - 256, 2 * b + 768, 2 * h + 768);
      c.restore();
      if (licht[n]) { c.fillStyle = "rgba(255,255,255,.38)"; c.fillRect(-b, -h, 2 * b, 2 * h); }   // lichte kleur: foto eerst ophelderen
      c.globalCompositeOperation = licht[n] ? "multiply" : "screen";
      c.fillStyle = kleur; c.fillRect(-b, -h, 2 * b, 2 * h);
      c.globalCompositeOperation = "source-over"; c.globalAlpha = vlak;
    }
    c.fillStyle = kleur; c.fillRect(-b, -h, 2 * b, 2 * h);
    c.restore();
  }

  // ---------- 1. de kring ----------
  // Het alfabet begint net na de eerste letter van de naam, zodat die als laatste komt
  const alfabet = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], start = alfabet.indexOf(naam[0]) + 1;
  const reeks = [...alfabet.slice(start), ...alfabet.slice(0, start)];
  // Kop en staart van de kring volgen dezelfde beweging, dus nergens een sprong of een andere snelheid.
  // Alle kaartjes zijn even groot en staan even ver uit elkaar.
  const laatste = reeks.length - 1;
  const kopOp = (t) => trein(t / KRING, .32) * (laatste + 1.6);
  const hoekVan = (i) => (i - laatste) / 16 * Math.PI * 2 - Math.PI * .75;
  const plek = (i) => ({ x: Math.cos(hoekVan(i)) * K * .44, y: Math.sin(hoekVan(i)) * K * .44 });
  const kaartTijd = (i) => { let t = 0; while (kopOp(t) < i + .8 && t < KRING) t += .005; return t; };   // wanneer staat kaart i er?
  const HOOG = 1.45, RAND = .22;                     // een kaart: hoogte en witte rand, in letterhoogtes
  function vlakte(x, y, b, h, k) {                   // het papier van een kaart. k = nummer van de kleur, -1 = wit met een lijn
    c.fillStyle = k < 0 ? PAPIER : EDITIES[k].kleur; c.fillRect(x - b / 2, y - h / 2, b, h);
    c.strokeStyle = INKT; c.lineWidth = 1; if (k < 0) c.strokeRect(x - b / 2, y - h / 2, b, h);
  }
  const inkt = (k) => k < 0 || licht[k] ? INKT : PAPIER;
  function tekenKaartjes(t) {
    const kop = kopOp(t), staart = kopOp(t - SLEEP), h = K * .125, b = (breed(naam[0]) / kap + RAND * 2) * h;
    for (let i = 0; i < laatste; i++) {
      const k = i % 5 === 2 ? Math.floor(i / 5) : -1, { x, y } = plek(i);
      c.globalAlpha = zacht((kop - i) / 1.6) * (1 - zacht((staart - i) / 1.6));
      if (c.globalAlpha > 0) { vlakte(x, y, b, h * HOOG, k); letter(reeks[i], x, y, h, 0, inkt(k)); }
    }
    c.globalAlpha = 1;
  }
  function tekenOrphan(t) {
    // de laatste kaart is de orphan: ze glijdt naar het midden en gaat open tot de hele naam erop staat
    const q = traag((t - GLIJ) / (AAN - GLIJ)), van = plek(laatste), doel = woordkaart(0);
    const h = meng(K * .125, doel.h, q), b = meng((breed(naam[0]) / kap + RAND * 2) * K * .125, doel.b, q), x = meng(van.x, 0, q), y = meng(van.y, 0, q);
    c.globalAlpha = zacht((kopOp(t) - laatste) / 1.6);
    if (c.globalAlpha > 0) kaart(0, x, y, b, h, 0, true);
    c.globalAlpha = 1;
  }

  // ---------- 2. de waaier ----------
  // Vier kaarten: de naam, en de ondertitel in drie. De laatste heeft de kleur van het eerste stukje gevel
  const kaarten = () => delen.map((woord, i) => ({ woord, kleur: [-1, 1, 2, 0][i] })).filter((k) => k.woord);
  const lengte = (w) => (c.font = `700 100px ${LETTER}`, c.measureText(w).width / kap);
  function woordkaart(i) {
    const lang = kaarten().map((k) => lengte(k.woord)), h = Math.min(K * .15, K * 1.02 / (Math.max(...lang) + RAND * 2));
    return { h, b: (lang[i] + RAND * 2) * h };
  }
  // Eén kaart met een woord, midden op x,y. links = het woord begint aan de linkerrand, anders staat het in het midden
  function kaart(i, x, y, b, h, hoek, links = false, tekst = 1) {
    const { woord, kleur } = kaarten()[i];
    c.save(); c.translate(x, y); c.rotate(hoek); vlakte(0, 0, b, h * HOOG, kleur);
    c.strokeStyle = INKT; c.lineWidth = 1; c.strokeRect(-b / 2, -h * HOOG / 2, b, h * HOOG);
    c.beginPath(); c.rect(-b / 2, -h * HOOG / 2, b, h * HOOG); c.clip();
    c.globalAlpha *= tekst; c.font = `700 ${h / kap * 100}px ${LETTER}`; c.fillStyle = inkt(kleur); c.textAlign = links ? "left" : "center";
    c.fillText(woord, links ? -b / 2 + RAND * h : 0, h / 2);
    c.restore();
  }
  // Elke kaart in de waaier maakt dezelfde zwaaien, de ene iets later dan de andere. De bovenste vertrekt als laatste:
  // zij blijft dus rechtop en leesbaar staan, terwijl het volgende woord achter haar al openzwiept.
  // Een zwaai is één hele toer. De zwaaien overlappen elkaar, dus de waaier staat nooit helemaal stil.
  const toeren = (t) => [0, 1, 2, 3].reduce((som, k) => som + zwiep((t - WAAIER - k * RITME) / ZWAAI), 0);
  const SPOOR = 24;                                  // aantal kaarten in de waaier
  let fotokaart = null;                              // het stukje gevel als kant-en-klaar beeld, zodat we er vlot 24 kunnen tekenen
  function maakFotokaart() {
    const v = vak(0), hulp = document.createElement("canvas"); hulp.width = v.b * 2; hulp.height = v.h * 2;
    const oud = c; c = hulp.getContext("2d"); c.setTransform(2, 0, 0, 2, v.b, v.h); stukje(0, v.b, v.h); c = oud; fotokaart = hulp;
  }
  function tekenWaaier(t) {
    const rij = kaarten(), maten = [0, 1, 2, 3].map((i) => { const m = woordkaart(Math.min(i, rij.length - 1)); return { b: m.b, h: m.h * HOOG }; }), v = vak(0);
    maten.push(v); if (!fotokaart) maakFotokaart();
    for (let j = 0; j <= SPOOR; j++) {               // van de voorste (onderaan) naar de laatste (bovenaan)
      const u = toeren(t - j / SPOOR * NA), i = Math.min(3, Math.floor(u)), f = u - i, boven = j === SPOOR;
      if (t < AAN && u < 1e-4) continue;             // de eerste kaart is nog onderweg
      // het woord wisselt als de kaart op haar kop staat, en rond dat moment groeit of krimpt ze
      const q = zacht((f - .5) / .8 + .5), b = meng(maten[i].b, maten[i + 1].b, q), h = meng(maten[i].h, maten[i + 1].h, q), n = f < .5 ? i : i + 1;
      if (n < 4) { kaart(Math.min(n, rij.length - 1), 0, 0, b, h / HOOG, u * Math.PI * 2); continue; }
      c.save(); c.rotate(u * Math.PI * 2);
      if (boven) stukje(0, b, h);
      else { const s = Math.max(b / v.b, h / v.h) / 2, sb = b / s, sh = h / s; c.drawImage(fotokaart, (fotokaart.width - sb) / 2, (fotokaart.height - sh) / 2, sb, sh, -b / 2, -h / 2, b, h); }
      c.globalAlpha = klem((1 - f) * 12); c.strokeStyle = INKT; c.lineWidth = 1; c.strokeRect(-b / 2, -h / 2, b, h);
      c.restore();
    }
  }

  // ---------- 3. de stukjes ----------
  // Elke zijde van het stukje krijgt een deel van de zin: de naam, en de ondertitel zo eerlijk mogelijk in drie
  const delen = (() => {
    const w = onder.split(" "), n = w.length; let best = null;
    for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) {
      const d = [w.slice(0, a), w.slice(a, b), w.slice(b)].map((x) => x.join(" ")), som = d.reduce((p, x) => p + x.length ** 2, 0);
      if (!best || som < best.som) best = { d, som };
    }
    return [naam, ...best.d];
  })();
  const zin = delen.flatMap((deel, zijde) => [...deel].map((l, k) => ({ l, k, deel, zijde })));
  const FOTO = [0, 1, 3];                            // welke stukjes groot in beeld komen
  const EIND = [0, 2, 4];                            // hoeveel kwartslagen er gedraaid is bij elk van die stukjes
  const verhouding = (n) => klem(beelden[FOTO[n]].naturalWidth / beelden[FOTO[n]].naturalHeight || 1, .62, 1.5);
  function vak(n) {                                  // breedte + hoogte is altijd even groot, dus de zin past altijd
    const v = verhouding(n), som = K * 1.42;
    return EIND[n] % 2 ? { b: som / (1 + v), h: som * v / (1 + v) } : { b: som * v / (1 + v), h: som / (1 + v) };
  }
  function draaiing(t) {
    let hoek = 0, loop = 0, v = vak(0), n = 0;
    for (let i = 1; i < 3; i++) {
      const q = zwiep((t - DRAAIEN[i - 1]) / DRAAI + .5), w = vak(i);
      loop += q * (EIND[i] - EIND[i - 1]); hoek = loop * KWART; v = { b: meng(v.b, w.b, q), h: meng(v.h, w.h, q) };
      if (q >= .5) n = i;                            // wissel van stukje in het midden van de draai
    }
    return { hoek, loop, v, n };
  }
  // De baan rond het stukje: vier rechte zijden met ronde hoeken. Bij elke draai lopen de woorden ook
  // nog een zijde (of twee) verder, en ze komen altijd precies in het midden van een zijde tot stilstand.
  function plaatsOpBaan(t, i) {
    const { hoek, v, loop } = draaiing(t), h = K * .057, los = h * 1.15, bocht = KWART * los;
    const zijden = [v.b, v.h, v.b, v.h], omtrek = 2 * (v.b + v.h) + 4 * bocht;
    const { k, deel, zijde } = zin[i];
    const w = [...deel].map((l) => l === " " ? h * .5 : breed(l) / kap * h), som = w.reduce((a, b) => a + b, 0);
    const plek = (z) => {                            // afstand langs de baan als het woord op zijde z staat
      const lang = zijden[z % 4], tussen = klem((lang - som) / Math.max(1, w.length - 1), h * .04, h * .42);
      let begin = Math.floor(z / 4) * omtrek; for (let j = 0; j < z % 4; j++) begin += zijden[j] + bocht;
      return begin + (lang - som - tussen * (w.length - 1)) / 2 + w.slice(0, k).reduce((a, b) => a + b + tussen, 0) + w[k] / 2;
    };
    const vol = Math.floor(loop);
    let s = meng(plek(zijde + vol), plek(zijde + vol + 1), loop - vol) % omtrek, z = 0;
    while (s > zijden[z] + bocht) { s -= zijden[z] + bocht; z = (z + 1) % 4; }
    const lang = zijden[z], diep = (z % 2 ? v.b : v.h) / 2, a = klem((s - lang) / los, 0, KWART);
    const px = Math.min(s, lang) - lang / 2 + Math.sin(a) * los, py = -diep - Math.cos(a) * los;
    const r = hoek + z * KWART;                      // zijde z is de bovenkant, z kwartslagen gedraaid
    return { x: px * Math.cos(r) - py * Math.sin(r), y: px * Math.sin(r) + py * Math.cos(r), h, r: r + a };
  }
  function tekenStukjes(t) {
    const { hoek, v, n } = draaiing(t);
    const doel = regel(t), spleet = doel.spleet[gat(3)];
    // naar de regel: het stukje wordt een spleet tussen de letters, de naam zakt er net achteraan
    const dicht = zwiep((t - REGEL) / ZAK);
    const [sb, sh] = EIND[n] % 2 ? [v.h, v.b] : [v.b, v.h];
    c.save(); c.translate(spleet.x * dicht, 0); c.rotate(hoek - EIND[n] * KWART);
    stukje(FOTO[n], meng(sb, spleet.b, dicht), meng(sh, doel.h, dicht)); c.restore();
    tekenZin(t);
  }
  function tekenZin(t) {                             // de letters rond het stukje; ze komen al terwijl de waaier uitloopt
    const doel = regel(t), weg = zwiep((t - REGEL - .08) / ZAK);
    const komt = Math.floor((t - STUK + .4) / .5 * zin.length), gaat = zin.length - Math.floor((t - DRAAIEN[1] + .28) / .6 * (zin.length - naam.length));
    zin.forEach(({ l }, i) => {
      if (l === " " || i >= komt || i >= Math.max(gaat, naam.length)) return;
      const p = plaatsOpBaan(t, i), r = p.r - Math.round(p.r / Math.PI / 2) * Math.PI * 2;
      if (i < naam.length && weg > 0) letter(l, meng(p.x, doel.x[i], weg), meng(p.y, 0, weg), meng(p.h, doel.h, weg), r * (1 - weg));
      else letter(l, p.x, p.y, p.h, p.r);
    });
  }

  // ---------- 4. de naam op één regel ----------
  // Tussen elke twee letters zit een spleet. Vijf daarvan krijgen een stukje: gat(n) is de spleet van stukje n.
  // Een stand zegt hoe ver elk stukje open is; samen is het altijd evenveel, dus de regel blijft even breed.
  const spleten = naam.length - 1, OPEN = 2.9;       // OPEN = alle stukjes samen, in letterhoogtes
  const gat = (n) => Math.round(n * (spleten - 1) / (EDITIES.length - 1));
  const STANDEN = [[0, 0, 0, 1, 0], [.5, 0, .5, 0, 0], [.2, .2, .2, .2, .2]];
  function openOp(t) {
    const q = STANDEN.map((_, i) => zwiep((t - LIJN + .15 - (i - 1) * STAND) / SCHUIF));
    const uitkomst = Array(spleten).fill(0);
    STANDEN[0].forEach((a, n) => uitkomst[gat(n)] += meng(meng(a, STANDEN[1][n], q[1]), STANDEN[2][n], q[2]));
    return uitkomst;
  }
  function regel(t) {
    const open = openOp(t), lucht = -.035, vast = [...naam].reduce((p, l) => p + breed(l) / kap + lucht, -lucht);
    const h = Math.min(K * 1.65, B * .86) / (vast + OPEN), x = [], spleet = [];
    let p = -(vast + OPEN) * h / 2;
    [...naam].forEach((l, i) => {
      const b = breed(l) / kap * h; x.push(p + b / 2); p += b + lucht * h;
      if (i < spleten) { const o = open[i] * h * OPEN, rand = Math.min(o * .3, h * .12); spleet.push({ x: p + o / 2 - lucht * h / 2, b: o - rand }); p += o; }
    });
    return { h, x, spleet };
  }

  // ---------- 5. van de naam naar het menu ----------
  const regels = [...document.querySelectorAll("#menu li")];
  function tekenRegel(t) {
    const r = regel(t), rond = zwiep((t - ROND) / 1), vlak = zwiep((t - ROND - .1) / 1), bol = Math.min(r.spleet[gat(0)].b, r.h);
    // de letters vallen één voor één weg, de vijf stukjes blijven alleen achter
    const over = naam.length - Math.floor((t - ROND - .1) / VAL * naam.length);
    [...naam].forEach((l, i) => { if (i < over) letter(l, r.x[i], 0, r.h); });

    // de ondertitel komt letter na letter, en gaat zo ook weer weg
    const maat = Math.max(15, r.h * .28);
    const eind = Math.min((t - LIJN + .05) / .6, 1 - (t - ROND) / .6) * ONDERTITEL.length;
    c.font = `700 ${maat}px ${LETTER}`; c.textAlign = "left"; c.fillStyle = INKT;
    c.fillText(ONDERTITEL.slice(0, Math.max(0, Math.floor(eind))), r.x[0] - breed(naam[0]) / kap * r.h / 2 + r.h * .05, r.h / 2 + maat * 1.5);

    EDITIES.forEach((_, n) => {
      const s = { ...r.spleet[gat(n)] }, q = zwiep((t - KOLOM - n * .07) / .85), m = plekken[n];
      const links = r.spleet[gat(0)].x, rechts = r.spleet[gat(4)].x;   // zodra ze alleen zijn, staan ze even ver uit elkaar
      s.x = meng(s.x, meng(links, rechts, n / (EDITIES.length - 1)), zwiep((t - ROND - .1) / 1));
      c.save(); c.translate(meng(s.x, m.x, q), meng(0, m.y, q));
      stukje(n, meng(meng(s.b, bol, rond), m.maat, q), meng(meng(r.h, bol, rond), m.maat, q), rond, vlak);
      c.restore();
    });
  }
  // De woorden van het menu staan al op hun plaats; we tonen er letter na letter meer van
  function toonWoorden(t) {
    regels.forEach((li, n) => {
      const b = li.querySelector("b"), lang = b.textContent.length, aantal = klem(Math.floor((t - WOORD - n * .07) / .038), 0, lang);
      const deel = document.createRange(); deel.setStart(b.firstChild, 0); deel.setEnd(b.firstChild, aantal);
      b.style.clipPath = aantal >= lang ? "" : `inset(-20% calc(100% - ${aantal ? deel.getBoundingClientRect().width : 0}px) -20% 0)`;
    });
  }

  // ---------- één moment tekenen ----------
  let B = 0, H = 0, K = 0, plekken = [];
  function teken(t) {
    const d = Math.min(2, devicePixelRatio || 1); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, B, H);
    klok = t; toonWoorden(t);
    c.translate(B / 2, H / 2);
    if (t < STUK) {
      if (t < KRING + SLEEP) tekenKaartjes(t);
      if (t > WAAIER) tekenWaaier(t);
      if (t < AAN) tekenOrphan(t);
      if (t > STUK - .4) tekenZin(t);
    } else if (t < LIJN) tekenStukjes(t); else tekenRegel(t);
  }

  // ---------- de momenten voor het geluid ----------
  const MOMENTEN = {
    voor: VOOR, einde: EINDE,
    kaartjes: reeks.map((_, i) => ({ t: kaartTijd(i), hoog: (1 - Math.sin(hoekVan(i))) / 2, kant: Math.cos(hoekVan(i)), kleur: i % 5 === 2 })),
    waaier: [0, 1, 2, 3].map((k) => WAAIER + k * RITME + (ZWAAI + NA) / 2),   // hier zwiept de waaier het hardst
    draaien: DRAAIEN, regel: REGEL + ZAK / 2,
    vallen: [...naam].map((_, i) => ({ i, t: ROND + .1 + (naam.length - i) / naam.length * VAL, kant: i / (naam.length - 1) * 2 - 1 })).sort((a, b) => a.t - b.t),
    bollen: EDITIES.map((_, n) => ({ t: KOLOM + n * .07 + .5, kant: n / 2 - 1 })),
    woorden: EDITIES.map((_, n) => WOORD + n * .07 + .1),
    slot: WOORD + .75,
  };

  // ---------- afspelen ----------
  const adres = new URLSearchParams(location.search);
  const stil = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const beginKnop = document.querySelector("#begin"), stilKnop = document.querySelector("#stil");
  let begin = 0, klaar = false, wachten = false, opname = null;
  function meet() {
    B = document.documentElement.clientWidth; H = document.querySelector("main").offsetHeight;
    K = Math.min(B * .72, H * .56, 460);             // zo groot is de intro, in het midden van het scherm
    const d = Math.min(2, devicePixelRatio || 1);
    fotokaart = null; doek.width = B * d; doek.height = H * d; doek.style.height = H + "px";
    plekken = regels.map((li) => {                   // waar staan de bolletjes van het menu, gemeten vanaf het midden?
      const v = li.querySelector("i").getBoundingClientRect();
      return { x: v.x + v.width / 2 - B / 2, y: v.y + scrollY + v.height / 2 - H / 2, maat: v.width };
    });
  }
  function toonMenu() {
    klaar = true; toonWoorden(EINDE + 9); document.body.classList.remove("speelt", "wacht");
    overslaan.hidden = stilKnop.hidden = beginKnop.hidden = true;
  }
  function beeldje(nu) {
    if (klaar || wachten) return;
    const t = (nu - begin) / 1000;
    if (t >= EINDE) return toonMenu();               // de laatste noot klinkt nog even na
    teken(Math.max(-VOOR, t)); requestAnimationFrame(beeldje);
  }
  // Leeg scherm: wachten tot iemand klikt, waar dan ook
  function wacht() {
    klaar = false; wachten = true; scrollTo(0, 0); document.body.classList.add("speelt", "wacht");
    overslaan.hidden = stilKnop.hidden = true; beginKnop.hidden = false;
    meet(); teken(-VOOR); Geluid.maak(MOMENTEN);
  }
  async function speel() {
    const klank = Geluid.begin();                    // moet meteen in de klik gebeuren
    Geluid.stop(); klaar = true; scrollTo(0, 0);
    document.body.classList.add("speelt"); document.body.classList.remove("wacht");
    beginKnop.hidden = true; overslaan.hidden = stilKnop.hidden = false;
    meet(); teken(-VOOR);
    [opname] = await Promise.all([Geluid.maak(MOMENTEN), klank]);
    klaar = wachten = false;
    Geluid.speel(opname); begin = performance.now() + VOOR * 1000; requestAnimationFrame(beeldje);
  }
  // Overslaan springt naar het moment waarop de stukjes bolletjes worden, in beeld en in geluid
  const sla = () => {
    if (klaar || wachten || performance.now() - begin > ROND * 1000) return;
    begin = performance.now() - ROND * 1000; Geluid.speel(opname, VOOR + ROND);
  };
  overslaan.addEventListener("click", sla);
  beginKnop.addEventListener("click", speel);
  doek.addEventListener("click", () => wachten ? speel() : sla());
  addEventListener("keydown", (e) => { if (wachten && e.target === document.body && ["Enter", " "].includes(e.key)) { e.preventDefault(); speel(); } else if (!klaar && !wachten && e.target === document.body && ["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); sla(); } });
  addEventListener("wheel", sla, { passive: true });
  opnieuw.addEventListener("click", speel);
  stilKnop.addEventListener("click", () => { Geluid.zet(!Geluid.aan); stilKnop.textContent = Geluid.aan ? "Geluid uit" : "Geluid aan"; });
  addEventListener("resize", () => { meet(); if (wachten) teken(-VOOR); else if (!klaar && adres.has("t")) teken(+adres.get("t")); });

  // Eerst het lettertype en de foto's, dan pas beginnen (maar wacht nooit langer dan 2,5 seconden)
  toonWoorden(0);
  const geladen = Promise.allSettled([document.fonts.load('700 20px "Inter Tight"'), ...beelden.map((b) => b.decode())]);
  // #menu achter het adres (zo keert de Nachtrit terug) = meteen het menu. Daarna mag het weg, zo speelt de intro weer bij herladen
  const naarMenu = location.hash === "#menu";
  if (naarMenu) { history.scrollRestoration = "manual"; history.replaceState(null, "", location.pathname + location.search); }
  const vanEditie = naarMenu || /\/edities\//.test(document.referrer) || performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  Promise.race([geladen, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    meetKap(); meet();
    if (adres.has("t")) { overslaan.hidden = stilKnop.hidden = beginKnop.hidden = true; const t = +adres.get("t"); t >= EINDE ? toonMenu() : teken(t); }
    else if (stil || vanEditie) { toonMenu(); if (naarMenu) scrollTo(0, 0); }          // wie terugkomt van een editie, krijgt meteen het menu
    else wacht();
  });
}
