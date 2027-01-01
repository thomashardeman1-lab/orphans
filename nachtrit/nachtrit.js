/*
  NACHTRIT, de easter egg van Orphans.
  Een 3D-wereld zoals in de schietspelletjes van 1993: elke kolom van het scherm schiet één straal de straat in,
  kijkt welke muren die raakt en tekent ze van ver naar dichtbij. 200 beeldlijnen, 256 kleuren.
  Alle maten zijn in meter. x loopt langs de straat, y dwars erop (noord = plus), z omhoog.
*/

// ---------------------------------------------------------------- Dit kan je zelf aanpassen
const MENU = "../index.html#menu";   // waar "Terug naar het menu" naartoe gaat
const LIJNEN = 200;            // beeldlijnen van het scherm: minder = grover. Bij het bekijken van een opschrift 2x zo fijn
const SNELHEID = 12;           // van de auto, in meter per seconde
const STAP = 4.6;              // hoe snel je wandelt, Shift = lopen
const STERKTE = 0.5;           // hoe luid het geheel is

/* DE OPSCHRIFTEN. letters = waar ze op de gevel staan: links, rechts, onder, boven (in meter) */
const OPSCHRIFTEN = {
  vigor:     { tekst: "Zeeppoeder Vigor", soort: "muurreclame", plaats: "Aalst", foto: "Bert Van der Veken, 2013", id: 215627, letters: [.1, 7.1, 2.5, 7] },
  cinema:    { tekst: "Cinema", soort: "bioscoop", plaats: "Genk", foto: "Hilde Kennes, 2005", id: 183095, letters: [2.5, 6.3, 7.9, 8.7] },
  byrrh:     { tekst: "Byrrh, Vin Généreux", soort: "muurreclame", plaats: "Turnhout", foto: "Elise Hooft, 2014", id: 215561, letters: [0, 6, 2.1, 7] },
  meubels:   { tekst: "Meubels", soort: "meubelwinkel", plaats: "Emelgem", foto: "Eelkje Vanderhispallie, 2009", id: 142734, letters: [4.4, 5.5, 5.4, 9.7] },
  kosmos:    { tekst: "Kosmos", soort: "hotel", plaats: "Westouter", foto: "Frank Becuwe, 2022", id: 417433, letters: [6.8, 8.3, 4.4, 8.2] },
  ford:      { tekst: "Ford, Lincoln, Fordson, Autos", soort: "muurreclame", plaats: "Wilsele", foto: "Patrick Van Waterschoot, 2013", id: 215747, letters: [.3, 8.9, 2, 6.3] },
  plage:     { tekst: "Magasin de la Plage, Maison Duysburgh", soort: "winkel", plaats: "Blankenberge", foto: "Martine Huys, 2001", id: 25955, letters: [.3, 7.7, 4.4, 9.2] },
  engeland:  { tekst: "In 't Hof van Engeland, Estaminet", soort: "estaminet", plaats: "Torhout", foto: "Pol Vanneste, 2007", id: 40088, letters: [4, 14.4, 2.8, 3.6] },
  singer:    { tekst: "Naaimachienen Singer", soort: "muurreclame", plaats: "Berlaar", foto: "Elise Hooft, 2014", id: 215560, letters: [0, 5.8, 5, 9] },
  nieuws:    { tekst: "Het Laatste Nieuws, Het Volk, Het Nieuwsblad", soort: "krantenwinkel", plaats: "Oostvleteren", foto: "Eelkje Vanderhispallie, 2010", id: 145358, letters: [1, 10.7, 3.5, 4.4] },
  kereltje:  { tekst: "Café 't Kereltje", soort: "café", plaats: "Krombeke", foto: "Eelkje Vanderhispallie, 2010", id: 135573, letters: [2.6, 5.3, 2.9, 5.3] },
  beersel:   { tekst: "Bierkelders Oud Beersel, Geuze Kriek", soort: "brouwerij", plaats: "Beersel", foto: "Marjolijn Van Damme, 2016", id: 264657, letters: [0, 7.6, 1.5, 6] },
};

/* DE STRAAT, van links naar rechts gezien vanaf x = 0: [textuur, breedte] of [null, breedte] voor een open plek */
const NOORD = [["huis1", 6], ["vigor", 7.4], [null, 3], ["cinema", 8], ["huis2", 5], ["byrrh", 6], ["huis3", 6.4], ["meubels", 10], [null, 24], ["ford", 10.6], ["huis4", 5.4], ["huis1", 6]];
const ZUID = [["huis3", 6.4], ["plage", 8], ["huis2", 5], ["engeland", 15], [null, 3], ["singer", 5.8], ["huis4", 5.4], ["nieuws", 11.2], ["huis1", 6], ["kereltje", 7.6], [null, 3], ["beersel", 7.6], ["huis2", 5], ["huis3", 6.4]];
const HALTES = [81, 47, 31, 10];       // waar de auto kan stoppen
const STAD = 98, RONDE = 160;         // de straat is 98 m lang, daarna velden, en na 160 m begint alles opnieuw
const GEVEL = 9, WEG = 5;             // afstand van het midden van de weg tot de gevels en tot de stoeprand

// ---------------------------------------------------------------- Kleuren en texturen
const $ = (s) => document.querySelector(s);
const klem = (v, a, b) => v < a ? a : v > b ? b : v, meng = (a, b, t) => a + (b - a) * t, zacht = (t) => t * t * (3 - 2 * t);
const rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Zoekt bij elke kleur het dichtste nummer in het palet (vooraf uitgerekend voor 32 x 32 x 32 kleuren)
const dichtst = new Uint8Array(32768);
for (let i = 0; i < 32768; i++) {
  const r = (i >> 10) * 8.2, g = (i >> 5 & 31) * 8.2, b = (i & 31) * 8.2; let best = 1e9;
  for (let k = 0; k < 255; k++) { const p = PALET[k], a = p[0] - r, c = p[1] - g, d = p[2] - b, v = 3 * a * a + 4 * c * c + 2 * d * d; if (v < best) { best = v; dichtst[i] = k; } }
}
const nummer = (r, g, b) => dichtst[(r >> 3) << 10 | (g >> 3) << 5 | b >> 3];

// 32 trappen van licht naar donker. Elke trap gebruikt opnieuw enkel kleuren uit het palet, dat geeft de typische banden
const LICHT = new Uint32Array(32 * 256);
for (let l = 0; l < 32; l++) for (let k = 0; k < 255; k++) {
  const f = (1 - l / 32) ** 1.25, [r, g, b] = PALET[k];
  const p = PALET[l ? nummer(r * f + 7 * (1 - f), g * f * (1 - l * .003) + 6 * (1 - f), b * f + 13 * (1 - f)) : k]; LICHT[l << 8 | k] = rgb(...p);
}

const T = {};     // de texturen: { b, h, s, lagen: [groot, half, kwart, ...] }
async function laad() {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  await Promise.all(Object.entries(TEXTUREN).map(async ([naam, t]) => {
    const im = new Image(); im.src = "data:image/png;base64," + t.png; await im.decode(); T[naam] = { ...t, im };
  }));
  for (const t of Object.values(T)) {
    c.canvas.width = t.b; c.canvas.height = t.h; c.drawImage(t.im, 0, 0);
    const d = c.getImageData(0, 0, t.b, t.h).data, eerste = new Uint8Array(t.b * t.h);
    for (let i = 0; i < eerste.length; i++) eerste[i] = d[i * 4];
    t.lagen = [{ b: t.b, h: t.h, d: eerste }]; delete t.im; delete t.png;
    // kleinere versies voor in de verte, anders flikkert het
    for (let n = 0; n < 3; n++) {
      const v = t.lagen[n], b = v.b >> 1, h = v.h >> 1, u = new Uint8Array(b * h); if (b < 4 || h < 4) break;
      for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
        let r = 0, g = 0, bl = 0, q = 0;
        for (const o of [0, 1, v.b, v.b + 1]) { const k = v.d[y * 2 * v.b + x * 2 + o]; if (k < 255) { const p = PALET[k]; r += p[0]; g += p[1]; bl += p[2]; q++; } }
        u[y * b + x] = q > 1 ? nummer(r / q, g / q, bl / q) : 255;
      }
      t.lagen.push({ b, h, d: u });
    }
  }
}

// ---------------------------------------------------------------- De wereld
const muren = [], dingen = [], borden = [], open = [[.8, STAD - .8, -GEVEL + .5, GEVEL - .5]], lampen = [];
const muur = (x0, y0, x1, y1, tex, z0, hoog, extra) => muren.push({ x0, y0, x1, y1, tex, z0, hoog, l: Math.hypot(x1 - x0, y1 - y0), ...extra });
const SLOT = 1;    // een muur met dicht: 1 is ondoorzichtig genoeg om in de plassen te weerspiegelen

function bouw() {
  for (const [rij, kant] of [[NOORD, 1], [ZUID, -1]]) {
    let x = 0;
    for (const [naam, b] of rij) {
      const y = GEVEL * kant;
      if (!naam) { open.push([x + .5, x + b - .5, Math.min(y - kant, y + kant * (b > 10 ? 13 : 5)), Math.max(y - kant, y + kant * (b > 10 ? 13 : 5))]); if (b > 10) plek(x, b); }
      else {
        const t = T[naam], h = t.h / t.s;
        gevel(naam, x, b, y, kant);
        const zij = { kereltje: 5.8, huis3: 7, huis2: 8, ford: 6.2, engeland: 4.2, nieuws: 4.1, meubels: 9 }[naam] ?? h - .4, in_ = naam == "nieuws" ? .6 : .02;
        for (const q of [x + in_, x + b - in_]) muur(q, y, q, y + kant * 9, "steen", 0, zij, { herhaal: 1, dicht: SLOT });
      }
      x += b;
    }
  }
  for (let x = 0; x < RONDE; x += 32) for (const y of [46, -40]) muur(y > 0 ? x : x + 32, y, y > 0 ? x + 32 : x, y, "bomenrij", 0, 9.4);
  for (let k = 0, x = STAD + 4; x < RONDE - 3; k++, x += 5.5) {
    dingen.push({ x: x + (k * 37 % 5) * .5, y: 12 + (k * 53 % 9), tex: k % 2 ? "boom1" : "boom2" });
    if (k % 2) dingen.push({ x, y: -12 - (k * 29 % 8), tex: "boom2" });
  }
  for (const [x, y] of [[54.5, 24], [74, 21], [16.3, 17], [36, -15]]) dingen.push({ x, y, tex: "boom1" });
  for (let k = 0; k < 7; k++) lamp(6 + k * 14.5, k % 2 ? -5.6 : 5.6);
  lamp(56.5, 20); lamp(71, 20); lamp(STAD + 31, 5.6);
  dingen.push({ x: 43, y: 5.4, tex: "rood", licht: 3, gloed: [255, 40, 24], z: 3 }, { x: 88.5, y: -5.4, tex: "groen", licht: 3, gloed: [40, 220, 120], z: 2.3 });
  for (const x of [0, STAD]) for (let y = -8; y <= 8; y += 2) muur(x, y - 1, x, y + 1, "hek", 0, 36 / 32, { hek: 1 });
}
function gevel(naam, x, b, y, kant) {
  const t = T[naam], h = t.h / t.s, o = OPSCHRIFTEN[naam];
  muur(kant > 0 ? x : x + b, y, kant > 0 ? x + b : x, y, naam, 0, h, { dicht: SLOT, spot: o ? 1.25 : .95 });
  if (o) { const [l, r, z0, z1] = o.letters, m = (l + r) / 2; borden.push({ naam, ...o, x: kant > 0 ? x + m : x + b - m, y, kant, bb: r - l, hh: z1 - z0, z: (z0 + z1) / 2, gelezen: false }); }
}
const plek = (x, b) => gevel("kosmos", x + (b - 19) / 2, 19, GEVEL + 17, 1);
function lamp(x, y) { lampen.push([x, y]); dingen.push({ x, y, tex: "lamp", licht: 4, gloed: [255, 176, 84], z: 4.55 }); }

// Lichtkaart: hoeveel lantaarnlicht valt er op elke halve meter straat?
const KX = RONDE * 2, KY = 200, kaart = new Float32Array(KX * KY);
function verlicht() {
  for (let j = 0; j < KY; j++) for (let i = 0; i < KX; i++) {
    let v = .52; const x = i / 2, y = j / 2 - 50;
    for (const [a, b] of lampen) { let d = Math.abs(a - x); d = Math.min(d, RONDE - d); v += .8 * Math.exp(-(d * d + (b - y) ** 2) / 42); }
    kaart[j * KX + i] = Math.min(v, 1.08);
  }
}
const lichtOp = (x, y) => kaart[klem((y + 50) * 2 | 0, 0, KY - 1) * KX + (((x % RONDE + RONDE) % RONDE) * 2 | 0)];

// ---------------------------------------------------------------- Het scherm
const brandpunt = (f) => Math.max(B * f, VH * .9 * f);   // f = .5: 90 graden breed, kleiner = breder
const doek = $("#scherm"), pen = doek.getContext("2d");
let S = 1, B, H, VH, F, beeld, buf, kopie, vloer, voet, diep, cabine;
function maat(fijn = S) {
  S = fijn; const a = innerWidth / Math.max(1, innerHeight), n = LIJNEN * S;
  if (a >= 1) { H = n; B = Math.round(Math.min(n * a, 480 * S)); } else { B = n; H = Math.round(Math.min(n / a, 440 * S)); }
  VH = H - 28 * S; F = brandpunt(oog.breed);
  doek.width = B; doek.height = H; beeld = pen.createImageData(B, H); buf = new Uint32Array(beeld.data.buffer);
  kopie = new Uint32Array(B * H); vloer = new Uint8Array(B * H); voet = new Float32Array(B); diep = new Float32Array(B);
  if (S == 1) cabine = tekenCabine(); balkKlaar = null;
}

const oog = { x: 120, y: -1, z: 1.25, hoek: Math.PI / 2, hor: .72, vol: 0, breed: .4 };   // vol = 1: alles vol verlicht
const MAXR = 64, rT = new Float32Array(MAXR), rU = new Float32Array(MAXR), rM = new Array(MAXR);

function tekenWereld(tijd) {
  F = brandpunt(oog.breed);
  const fx = Math.cos(oog.hoek), fy = Math.sin(oog.hoek), rx = fy, ry = -fx, hor = Math.round(VH * oog.hor), vol = oog.vol;
  const trap = (l, t) => klem(31 - 31 * meng(l * Math.exp(-t / 75), 1, vol) | 0, 0, 31);

  // Lucht
  const L = T.lucht.lagen[0], hs = L.h / Math.max(150 * S, hor);
  for (let x = 0; x < B; x++) {
    const u = ((oog.hoek - Math.atan((x - B / 2) / F)) / 6.28318 * -2048 | 0) & 1023;
    for (let y = 0, e = Math.min(hor + 1, VH); y < e; y++) buf[y * B + x] = LICHT[L.d[klem(L.h - 1 - (hor - y) * hs | 0, 0, L.h - 1) * L.b + u] + 768];
  }
  // Grond
  for (let y = Math.max(0, hor + 1); y < VH; y++) {
    const t = oog.z * F / (y - hor), st = t / F, laag = klem(Math.log2(st * 32) | 0, 0, 3), n = 128 >> laag, sch = 32 / (1 << laag), m = n - 1;
    const as = T.asfalt.lagen[laag].d, sp = T.stoep.lagen[laag].d, gr = T.gras.lagen[laag].d;
    let wx = oog.x + t * (fx + rx * (.5 - B / 2) / F), wy = oog.y + t * (fy + ry * (.5 - B / 2) / F); const dx = rx * st, dy = ry * st;
    for (let x = 0, i = y * B; x < B; x++, i++, wx += dx, wy += dy) {
      const ay = wy < 0 ? -wy : wy, mx = ((wx % RONDE) + RONDE) % RONDE, stad = mx < STAD; let k, nat = 0, l = trap(kaart[klem((wy + 50) * 2 | 0, 0, KY - 1) * KX + (mx * 2 | 0)], t);
      const q = ((wy * sch | 0) & m) * n + ((mx * sch | 0) & m);
      if (ay < WEG) {
        k = as[q]; nat = 1; if (T.asfalt.lagen[1].d[((wy * 5 | 0) & 63) * 64 + ((mx * 3 | 0) & 63)] % 5 > 2) nat = 2;
        if (ay < .08 && mx % 5 < 2.4 || !stad && ay > 4.6 && ay < 4.75) { k = 233 + 2; nat = 0; }
      } else if (stad && ay < 5.2) { k = 233 + 9; }
      else if (stad && (ay < GEVEL || !(wy > 0 && mx > 51.8 && mx < 75.8))) k = sp[q];
      else k = gr[q];
      buf[i] = LICHT[l << 8 | k]; vloer[i] = nat;
    }
  }

  // Welke muren en dingen zijn in de buurt? Een ding is een plat bord dat altijd naar je toe draait
  const zicht = [], rond = (x) => oog.x + ((x - oog.x + RONDE * 1.5) % RONDE + RONDE) % RONDE - RONDE / 2;
  const voeg = (o, x0, y0, x1, y1) => {
    const a = (x0 - oog.x) * fx + (y0 - oog.y) * fy, b = (x1 - oog.x) * fx + (y1 - oog.y) * fy; if (a < .1 && b < .1 || a > 95 && b > 95) return;
    const p = (x0 - oog.x) * rx + (y0 - oog.y) * ry, q = (x1 - oog.x) * rx + (y1 - oog.y) * ry, w = B / 2 / F + .02;
    if (p > a * w && q > b * w && a > 0 && b > 0 || p < -a * w && q < -b * w && a > 0 && b > 0) return;
    zicht.push({ o, dx: x0 - oog.x, dy: y0 - oog.y, ex: x1 - x0, ey: y1 - y0, t: T[o.tex] });
  };
  for (const m of muren) { if (m.hek && !buiten()) continue; const d = rond((m.x0 + m.x1) / 2) - (m.x0 + m.x1) / 2; voeg(m, m.x0 + d, m.y0, m.x1 + d, m.y1); }
  const alles = auto.zichtbaar ? [...dingen, autoDing()] : dingen;
  for (const d of alles) { const t = T[d.tex], w = t.b / t.s / 2, x = rond(d.x); d.hoog = t.h / t.s; d.z0 = 0; voeg(d, x - rx * w, d.y - ry * w, x + rx * w, d.y + ry * w); }

  // Per kolom: straal, treffers sorteren, tekenen van ver naar dichtbij
  for (let x = 0; x < B; x++) {
    const k = (x + .5 - B / 2) / F, sx = fx + rx * k, sy = fy + ry * k; let n = 0; voet[x] = hor; diep[x] = 1e9;
    for (const m of zicht) {
      const den = sx * m.ey - sy * m.ex; if (den > -1e-7 && den < 1e-7) continue;
      const t = (m.dx * m.ey - m.dy * m.ex) / den; if (t < .1 || t > 95) continue;
      const u = (m.dx * sy - m.dy * sx) / den; if (u < 0 || u >= 1 || n >= MAXR) continue;
      let j = n++; while (j > 0 && rT[j - 1] < t) { rT[j] = rT[j - 1]; rU[j] = rU[j - 1]; rM[j] = rM[j - 1]; j--; }
      rT[j] = t; rU[j] = u; rM[j] = m;
    }
    for (let j = 0; j < n; j++) {
      const t = rT[j], { o, t: tx, ex, ey, dx, dy } = rM[j], f = F / t, yb = hor + (oog.z - o.z0) * f, yt = yb - o.hoog * f;
      const stap = tx.s / f, laag = Math.min(stap > 1.4 ? Math.log2(stap * 1.43) | 0 : 0, tx.lagen.length - 1), g = tx.lagen[laag], sch = tx.s / (1 << laag);
      const u = o.herhaal ? (rU[j] * o.l * sch | 0) % g.b : Math.min(rU[j] * g.b | 0, g.b - 1), dv = sch / f;
      const a = Math.max(0, Math.ceil(yt - .5)), e = Math.min(VH, Math.ceil(yb - .5)); let v = (a + .5 - yt) * dv;
      const wx = oog.x + dx + ex * rU[j], wy = oog.y + dy + ey * rU[j], l = (o.licht ?? trap(lichtOp(wx, wy - Math.sign(wy) * .3) * (o.spot ?? 1), t)) << 8;
      if (o.dicht) { if (yb > voet[x]) voet[x] = yb; if (t < diep[x]) diep[x] = t; }
      for (let i = a * B + x, y = a; y < e; y++, i += B, v += dv) { const c = g.d[(o.herhaal ? (v | 0) % g.h : Math.min(v | 0, g.h - 1)) * g.b + u]; if (c < 255) { buf[i] = LICHT[l | c]; vloer[i] = 0; } }
    }
  }

  // Natte weg: het beeld boven de voet van de gevel komt omgekeerd terug
  const tik = tijd * 9 | 0;
  for (let y = Math.max(1, hor + 1); y < VH; y++) {
    const golf = ((y * 7919 + tik * 31) % 13) < 4 ? 1 : 0;
    for (let x = 0, i = y * B; x < B; x++, i++) if (vloer[i]) {
      const s = 2 * voet[x] - y - 1 | 0; if (s < 0 || s >= VH) continue;
      const c = buf[s * B + Math.min(B - 1, x + golf * S)], a = buf[i];
      buf[i] = vloer[i] == 2 ? ((c >>> 1 & 0x7f7f7f) + (a >>> 1 & 0x7f7f7f) | 0xff000000) >>> 0 : ((c >>> 2 & 0x3f3f3f) + (a >>> 1 & 0x7f7f7f) + (a >>> 2 & 0x3f3f3f) | 0xff000000) >>> 0;
    }
  }

  // Gloed rond de lampen, in ruitjes van puntjes zoals op een oud scherm
  for (const d of dingen) if (d.gloed) {
    const qx = rond(d.x) - oog.x, qy = d.y - oog.y, t = qx * fx + qy * fy; if (t < .6 || t > 70) continue;
    const cx = B / 2 + (qx * rx + qy * ry) / t * F | 0, cy = hor - (d.z - oog.z) * F / t | 0, R = Math.min(1.5 * F / t + 5 * S, 60 * S) | 0, [r, g, b] = d.gloed;
    for (let y = Math.max(0, cy - R); y < Math.min(VH, cy + R); y++) for (let x = Math.max(0, cx - R); x < Math.min(B, cx + R); x++) {
      if (diep[x] < t) continue; const q = 1 - Math.hypot(x - cx, y - cy) / R; if (q <= 0) continue;
      const w = Math.floor(q * q * 5 + BAYER[(y & 3) << 2 | x & 3]) / 5 * .62; if (w <= 0) continue;
      const i = y * B + x, c = buf[i]; buf[i] = rgb(Math.min(255, (c & 255) + r * w), Math.min(255, (c >> 8 & 255) + g * w), Math.min(255, (c >> 16 & 255) + b * w));
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);

function regen(tijd) {          // regen buiten: korte schuine streepjes
  const n = B * VH / 420 / S;
  for (let k = 0; k < n; k++) {
    let x = Math.random() * B | 0, y = Math.random() * VH | 0; const l = (3 + Math.random() * 8) * S;
    for (let j = 0; j < l && y < VH; j++, y++) { if (j % 5 == 4) x--; if (x < 0) break; const i = y * B + x, c = buf[i]; buf[i] = rgb(Math.min(255, (c & 255) + 34), Math.min(255, (c >> 8 & 255) + 36), Math.min(255, (c >> 16 & 255) + 46)); }
  }
}

// ---------------------------------------------------------------- Het autoraam
function tekenCabine() {
  const k = document.createElement("canvas"); k.width = B; k.height = VH; const c = k.getContext("2d", { willReadFrequently: true });
  const smal = B < VH, X = (v) => v * B, Y = (v) => (smal ? .14 + v * .72 : v) * VH, m = Math.min(B / 340, 1);
  const verloop = (x0, y0, x1, y1, ...kl) => { const g = c.createLinearGradient(x0, y0, x1, y1); kl.forEach((q, i) => g.addColorStop(i / (kl.length - 1), q)); return g; };
  const raam = () => { c.beginPath(); c.moveTo(X(.13), Y(.32)); c.quadraticCurveTo(X(.13), Y(.2), X(.2), Y(.185)); c.lineTo(X(.6), Y(.125)); c.quadraticCurveTo(X(.71), Y(.115), X(.77), Y(.22)); c.quadraticCurveTo(X(.855), Y(.38), X(.86), Y(.58)); c.lineTo(X(.86), Y(.83)); c.lineTo(X(.165), Y(.85)); c.closePath(); };
  c.fillStyle = verloop(0, 0, 0, VH, "#3c3128", "#241d19", "#0f0d0f", "#17130f"); c.fillRect(0, 0, B, VH);
  c.fillStyle = verloop(X(.7), 0, B, VH, "#2e2620", "#16120f", "#08070a"); c.beginPath(); c.moveTo(X(.66), Y(.06)); c.quadraticCurveTo(X(.9), Y(.1), B, Y(.5)); c.lineTo(B, VH); c.lineTo(X(.8), VH); c.fill();
  // het deurpaneel met greep en raamknop
  c.fillStyle = verloop(0, Y(.86), 0, VH, "#3a312b", "#1c1816", "#0c0a0c"); c.fillRect(X(.12), Y(.875), B, VH);
  c.fillStyle = "#4e443b"; c.fillRect(X(.12), Y(.875), B, 1.5); 
  c.fillStyle = "#08070a"; c.beginPath(); c.roundRect(X(.2), Y(.925), 46 * m, 13, 5); c.fill(); c.fillStyle = "#a8a094"; c.fillRect(X(.2) + 4, Y(.925) + 8, 28 * m, 2); c.fillRect(X(.2) + 30 * m, Y(.925) + 3, 2.5, 7);
  c.fillStyle = "#0a090b"; c.fillRect(X(.52), Y(.94), 60 * m, 8); c.fillStyle = "#6e645a"; c.fillRect(X(.52) + 4, Y(.94) + 2, 10, 3);
  // de lichte stijl links en het rubber rond het glas
  c.fillStyle = verloop(X(.07), 0, X(.135), 0, "#2c241e", "#a08c70", "#4a3e32"); c.beginPath(); c.moveTo(X(.075), Y(.2)); c.lineTo(X(.125), Y(.24)); c.lineTo(X(.15), Y(.88)); c.lineTo(X(.09), Y(.9)); c.fill();
  c.lineJoin = "round"; raam(); c.strokeStyle = "#060507"; c.lineWidth = 11; c.stroke(); raam(); c.strokeStyle = "#4a4038"; c.lineWidth = 3; c.stroke();
  // de voorzetel met hoofdsteun
  c.fillStyle = verloop(0, 0, X(.1), 0, "#0c0a0c", "#1d1816", "#352c27"); c.beginPath(); c.roundRect(-20, Y(.23), X(.082) + 20, Y(.74) - Y(.23), 12 * m + 4); c.fill();
  c.fillStyle = "#6e645a"; c.fillRect(X(.035), Y(.74), 2, Y(.8) - Y(.74)); c.beginPath(); c.fillStyle = verloop(0, 0, X(.13), 0, "#0c0a0c", "#1d1816", "#3a302a"); c.roundRect(-30, Y(.79), X(.125) + 30, VH, 16); c.fill();
  // handgreep in het plafond
  c.fillStyle = "#4e443b"; c.beginPath(); c.roundRect(X(.42), Y(.025), 44 * m, 6, 3); c.fill();
  c.globalCompositeOperation = "destination-out"; raam(); c.fillStyle = "#000"; c.fill();
  const d = c.getImageData(0, 0, B, VH).data, u = new Uint8Array(B * VH);
  for (let i = 0; i < u.length; i++) u[i] = d[i * 4 + 3] < 128 ? 255 : nummer(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
  return { d: u, boven: Y(.11), onder: Y(.86) };
}
// Druppels op het glas: elke druppel is een lensje dat de straat omgekeerd laat zien
const druppels = Array.from({ length: 260 }, () => nieuweDruppel({}));
function nieuweDruppel(d) { d.x = Math.random(); d.y = Math.random(); d.r = .6 + Math.random() ** 3 * 2.6; d.v = 0; d.wacht = Math.random() * 14; return d; }
function tekenRaam(dt, groter, open_) {
  kopie.set(buf);
  const top = meng(cabine.boven, cabine.onder + 4, open_), cx = B * .5, cy = VH * .47, vaart = auto.v / SNELHEID;
  if (open_ < 1) {
    for (const d of druppels) {
      d.wacht -= dt; if (d.wacht < 0) { d.v = Math.min(d.v + dt * .5, .5) * (d.r > 1.6 ? 1 : .5); d.y += d.v * dt * (.4 + Math.random()); d.x += d.v * dt * vaart * .9; if (Math.random() < dt * .7) { d.wacht = Math.random() * 3; } }
      if (d.y > 1 || d.x > 1) { nieuweDruppel(d); d.y *= .8; }
      const px = d.x * B | 0, py = d.y * VH | 0, r = d.r, n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = (x * x + y * y * .7) / (r * r); if (q > 1) continue; const sx = px + x, sy = py + y; if (sx < 0 || sx >= B || sy < top || sy >= VH) continue;
        const bx = klem(px - x * 9, 0, B - 1), by = klem(py - y * 9 - 6, 0, VH - 1), c = kopie[by * B + bx], w = y < 0 && q > .3 ? .6 : 1.6;
        const g = r > 1.2 && x == -1 && y == 1 ? 90 : 16;     // een lichtpuntje op de dikke druppels
        buf[sy * B + sx] = rgb(Math.min(255, (c & 255) * w + g), Math.min(255, (c >> 8 & 255) * w + g), Math.min(255, (c >> 16 & 255) * w + g + 6));
      }
    }
    if (open_ > 0) for (let y = top | 0, i = 0; i < 2; i++, y++) for (let x = 0; x < B; x++) if (y < VH) buf[y * B + x] = LICHT[(i ? 14 : 6) << 8 | 233 + 9];
  }
  const schijn = klem(18 - lichtOp(auto.x, 5.6) * 15 | 0, 2, 15) << 8, k = 1 / groter;
  for (let y = 0; y < VH; y++) { const sy = (y - cy) * k + cy | 0; if (sy < 0 || sy >= VH) continue; for (let x = 0; x < B; x++) { const c = cabine.d[sy * B + ((x - cx) * k + cx | 0)]; if (c < 255) buf[y * B + x] = LICHT[schijn | c]; } }
}

// ---------------------------------------------------------------- Letters van 5 x 7 en de balk onderaan
const VORM = {}; "0:3E5149453E 1:00427F4000 2:7249494946 3:2141494D33 4:1814127F10 5:2745454539 6:3C4A494931 7:4121110907 8:3649494936 9:464949291E A:7C1211127C B:7F49494936 C:3E41414122 D:7F4141413E E:7F49494941 F:7F09090901 G:3E41415173 H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F021C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:2649494932 T:03017F0103 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0304780403 Z:6159494D43 .:0000606000 ,:0080703000 ':0000070300 /:2010080402 -:0808080808 !:00005F0000".split(" ").forEach((r) => { const v = r.slice(2); VORM[r[0]] = [0, 2, 4, 6, 8].map((i) => parseInt(v.substr(i, 2), 16)); }); VORM[":"] = [0, 0, 0x14, 0, 0];
const TEKENS = { "\u0301": [[3, -3], [2, -2]], "\u0300": [[1, -3], [2, -2]], "\u0302": [[2, -3], [1, -2], [3, -2]], "\u0308": [[1, -2], [3, -2]] };
const UI = (n) => 233 + n;   // de vaste kleuren achteraan het palet: 1 wit, 2 papier, 3 tot 5 rood, 6 lamplicht, 7 tot 9 grijs, 10 bijna zwart
const breedte = (s, m = 1) => [...s.normalize("NFD")].filter((c) => !TEKENS[c]).length * 6 * m;
function vlek(x, y, b, h, k) { x |= 0; y |= 0; const kl = LICHT[k]; for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(B, x + b); i++) buf[j * B + i] = kl; }
function tekst(s, x, y, kleur, m = 1, schaduw = true, verloop) {
  if (schaduw) tekst(s, x + m, y + m, UI(0), m, false);
  let px = x - 6 * m;
  for (const c of s.toUpperCase().normalize("NFD")) {
    if (TEKENS[c]) { for (const [a, b] of TEKENS[c]) vlek(px + a * m, y + (b + .5) * m, m, m, kleur); continue; }
    px += 6 * m; const v = VORM[c]; if (!v) continue;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (v[i] >> j & 1) vlek(px + i * m, y + j * m, m, m, verloop && schaduw ? verloop[j >> 1] : kleur);
  }
}
function donker(x, y, b, h) {   // maakt een strook donkerder, zodat letters erop leesbaar blijven
  for (let j = Math.max(0, y | 0); j < Math.min(VH, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(B, x + b); i++) { const q = j * B + i; buf[q] = ((buf[q] >>> 2 & 0x3f3f3f) | 0xff000000) >>> 0; }
}
function regels(s, max) { const uit = [""]; for (const w of s.split(" ")) { const r = uit.at(-1); if (r && (r + " " + w).length > max) uit.push(w); else uit[uit.length - 1] = r ? r + " " + w : w; } return uit; }

let balkKlaar = null, blij = 0;
function balk(tijd) {
  const y0 = VH, s = S, h = 28 * s, m = B / 2 | 0;
  if (!balkKlaar) {          // de stenen achtergrond maar één keer tekenen
    const t = T.hud.lagen[0];
    for (let y = 0; y < h; y++) for (let x = 0; x < B; x++) buf[(y0 + y) * B + x] = LICHT[((y < s ? 0 : y >= h - s ? 14 : 5) << 8) | t.d[((y / s | 0) & 127) * t.b + ((x / s | 0) & 127)]];
    const vak = (x, b) => { vlek(x, y0 + 3 * s, b, h - 6 * s, UI(10)); vlek(x, y0 + 3 * s, b, s, UI(0)); vlek(x, y0 + 3 * s, s, h - 6 * s, UI(0)); vlek(x, y0 + h - 4 * s, b, s, UI(8)); vlek(x + b - s, y0 + 3 * s, s, h - 6 * s, UI(8)); };
    const zb = Math.min(m - 20 * s, 150 * s); vak(m - 18 * s - zb + 2 * s, zb - 4 * s); vak(m - 14 * s, 28 * s); vak(m + 18 * s, zb - 4 * s);
    balkKlaar = { d: buf.slice(y0 * B, H * B), zb };
  }
  if (fase == "kijk" && B > H) {    // tijdens het bekijken staat de uitleg hier, zodat er niets over de letters ligt
    for (let y = 0; y < h; y++) for (let x = 0; x < B; x++) buf[(y0 + y) * B + x] = LICHT[((y < s ? 0 : 9) << 8) | T.hud.lagen[0].d[((y / s | 0) & 127) * 128 + ((x / s | 0) & 127)]];
    tekst(bord.tekst, 8 * s, y0 + 5 * s, UI(6), s); tekst(`${bord.plaats}, foto ${bord.foto}`, 8 * s, y0 + 17 * s, UI(2), s); return;
  }
  buf.set(balkKlaar.d, y0 * B);
  const rood = [UI(6), UI(3), UI(4), UI(5)], zb = balkKlaar.zb, n = borden.filter((b) => b.gelezen).length, ruim = zb > 110 * s;
  // links: hoeveel opschriften gelezen
  const lx = m - 16 * s - zb, g = `${n}/${borden.length}`;
  if (ruim) { tekst("gelezen", lx + 8 * s, y0 + 11 * s, UI(9), s); tekst(g, lx + zb - 10 * s - breedte(g, 2 * s), y0 + 7 * s, UI(3), 2 * s, true, rood); }
  else tekst(g, lx + (zb - breedte(g, 2 * s)) / 2 | 0, y0 + 7 * s, UI(3), 2 * s, true, rood);
  // rechts: snelheid, of hoe ver de auto staat
  const rx = m + 18 * s, [a, b] = buiten() ? ["auto", Math.round(Math.hypot(oog.x - auto.x, oog.y - auto.y)) + " m"] : ["km/u", String(Math.round(auto.v * 4.2))];
  if (ruim) { tekst(a, rx + 8 * s, y0 + 11 * s, UI(9), s); tekst(b, rx + zb - 12 * s - breedte(b, 2 * s), y0 + 7 * s, UI(3), 2 * s, true, rood); }
  else tekst(b, rx + (zb - 4 * s - breedte(b, 2 * s)) / 2 | 0, y0 + 7 * s, UI(3), 2 * s, true, rood);
  // midden: de O kijkt naar het dichtste opschrift dat je nog niet gelezen hebt
  const cx = m, cy = y0 + 14 * s; let kx = 0, ky = 0, best = 1e9;
  for (const o of borden) if (!o.gelezen) { const dx = o.x - oog.x, dy = o.y - oog.y, d = Math.hypot(dx, dy); if (d < best) { best = d; const r = (dx * Math.sin(oog.hoek) - dy * Math.cos(oog.hoek)) / d, f = (dx * Math.cos(oog.hoek) + dy * Math.sin(oog.hoek)) / d; kx = f < 0 ? Math.sign(r) * 2 : Math.round(r * 2.4); ky = f > .8 ? -1 : 0; } }
  const knip = tijd % 4.3 < .13, wijd = blij > tijd;
  for (let y = -10; y <= 10; y++) for (let x = -11; x <= 11; x++) {
    const bu = (x / 11.2) ** 2 + (y / 10.4) ** 2, bi = (x / 7.6) ** 2 + (y / 6.6) ** 2; if (bu > 1) continue;
    let k = bi > 1 ? (x + y < -9 ? UI(1) : x + y > 10 ? UI(20) : UI(2)) : UI(11);
    for (const e of [-3, 3]) { const ex = x - e, r = wijd ? 9 : 6; if (bi <= 1 && ex * ex + y * y * (wijd ? .7 : 1) < r) k = knip && y ? UI(11) : (Math.abs(ex - klem(kx, -1, 1)) < .6 && Math.abs(y - ky) < 1.1) ? UI(0) : UI(1); }
    vlek(cx + x * s, cy + y * s, s, s, k);
  }
}

// ---------------------------------------------------------------- Het verloop
let fase = "rij", faseT = 0, gericht = null, bord = null, van = null, naar = null, bericht = "", berichtTot = 0, stappen = 0;
const RIJ = -1, PARKEER = -2.7;    // hoe ver de auto van het midden van de weg rijdt en stopt: ver genoeg om de gevels te zien
const auto = { x: 122, y: -1, v: SNELHEID, halte: 0, zichtbaar: false };
const buiten = () => fase == "loop" || fase == "kijk" || fase == "heen" || fase == "weer";
const autoDing = () => { const a = Math.atan2(oog.y - auto.y, oog.x - auto.x); return { x: auto.x, y: auto.y, tex: "auto" + ((Math.round(a / (Math.PI / 8)) + 16) % 16) }; };
const naarFase = (f) => { fase = f; faseT = 0; };
const zeg = (s, sec = 4) => { bericht = s; berichtTot = nu + sec; $("#melding").textContent = s; };
const dichtbij = () => Math.hypot(oog.x - auto.x, oog.y - auto.y) < 3.6;
const vinger = matchMedia("(pointer: coarse)").matches, KNOP = vinger ? "tik" : "spatie";

function actie() {
  if (smelt) return;
  if (fase == "rij") {        // de volgende halte zoeken en remmen
    auto.halte = HALTES.map((h) => ((auto.x - h) % RONDE + RONDE) % RONDE).filter((d) => d > 11).sort((a, b) => a - b)[0]; naarFase("rem"); bericht = "";
  } else if (fase == "loop") {
    if (gericht) { bord = gericht; bekijk(); }
    else if (dichtbij()) { van = { ...oog }; naarFase("instap"); geluid.deur(); }
  } else if (fase == "kijk") { maat(1); naar = { ...van }; van = { ...oog }; naarFase("weer"); }
}
function bekijk() {           // zweef naar de letters toe, tot ze het scherm vullen
  van = { ...oog, hoek: oog.hoek }; const h = bord.kant * Math.PI / 2, d = klem(Math.max(bord.bb * 1.12 * F / B, bord.hh * 1.3 * F / VH), 1.6, 15);
  naar = { x: bord.x, y: bord.y - bord.kant * d, z: bord.z, hoek: van.hoek + Math.atan2(Math.sin(h - van.hoek), Math.cos(h - van.hoek)), hor: .5, vol: .9 };
  bord.d = d; naarFase("heen"); geluid.tik();
}
const schuif = (t) => { t = zacht(klem(t, 0, 1)); for (const k in naar) oog[k] = meng(van[k], naar[k], t); return t; };

const toets = {}, duim = { x: 0, y: 0 };
function beweeg(dt) {
  faseT += dt; const T0 = faseT;
  if (fase == "rij" || fase == "rem") {
    if (fase == "rij") auto.v += (SNELHEID - auto.v) * Math.min(1, dt * .9);
    else {
      auto.v = auto.halte > 12 ? Math.min(auto.v + 14 * dt, 24) : Math.min(auto.v, Math.sqrt(2 * 9 * Math.max(0, auto.halte)) + .25);
      auto.y = meng(RIJ, PARKEER, zacht(klem(1 - auto.halte / 12, 0, 1)));
      if (auto.halte < .05) { auto.v = 0; naarFase("raam"); geluid.raam(); }
    }
    auto.halte -= auto.v * dt; auto.x -= auto.v * dt; if (auto.x < 0) auto.x += RONDE;
    if (fase == "rij") auto.y += (RIJ - auto.y) * Math.min(1, dt * 1.5);
    oog.x = auto.x; oog.y = auto.y; oog.z = 1.25 + (rustig ? 0 : Math.sin(nu * 11) * .006 * auto.v / SNELHEID + (Math.sin(nu * 1.7) > .97 ? .02 : 0)); oog.hoek = Math.PI / 2; oog.hor = .72; oog.breed = .4; oog.vol = 0;
  } else if (fase == "raam" && T0 > .9) { naarFase("kruip"); geluid.stap(); }
  else if (fase == "kruip") {
    const t = klem(T0 / 1.3, 0, 1), z = zacht(t); oog.y = meng(auto.y, .2, z); oog.breed = meng(.4, .5, z); oog.z = 1.25 + Math.sin(t * Math.PI) * -.45 + z * .4; oog.hor = meng(.72, .66, z) + Math.sin(t * Math.PI) * .08;
    if (t >= 1) { naarFase("loop"); auto.zichtbaar = true; geluid.stap(); zeg(vinger ? "Sleep om te stappen en te draaien" : "Pijltjes of ZQSD om te stappen, muis om te kijken", 7); }
  } else if (fase == "instap") {
    const t = klem(T0 / .9, 0, 1); naar = { x: auto.x, y: auto.y, z: 1.25, hoek: van.hoek + Math.atan2(Math.sin(Math.PI / 2 - van.hoek), Math.cos(Math.PI / 2 - van.hoek)), hor: .72, vol: 0, breed: .4 };
    schuif(t); if (t > .5) auto.zichtbaar = false; if (t >= 1) { naarFase("rij"); geluid.deur(); if (document.pointerLockElement) document.exitPointerLock(); }
  } else if (fase == "heen" || fase == "weer") {
    if (schuif(T0 / .9) >= 1) { if (fase == "weer") naarFase("loop"); else {
      naarFase("kijk"); maat(2); if (!bord.gelezen) { bord.gelezen = true; blij = nu + 1.6; geluid.gelezen(); if (borden.every((b) => b.gelezen)) zeg("Alles gelezen. De auto wacht.", 8); } $("#melding").textContent = `${bord.tekst}, ${bord.soort}, ${bord.plaats}`; } }
  } else if (fase == "kijk") {   // langs de letters schuiven en inzoomen
    const v = bord.d * dt * .7, d = Math.abs(bord.y - oog.y), [dx, dy] = richting();
    oog.x = klem(oog.x + dx * v * bord.kant, bord.x - bord.bb * .6, bord.x + bord.bb * .6); const nd = klem(d - dy * v, .9, bord.d); oog.y = bord.y - bord.kant * nd;
    const s = bord.hh * .5 * (1 - nd / bord.d); oog.z = klem(oog.z, bord.z - s, bord.z + s);
  } else if (fase == "loop") {
    const [zij, vooruit] = richting(), loop = (toets.ShiftLeft || toets.ShiftRight ? 1.8 : 1) * STAP * dt, c = Math.cos(oog.hoek), s = Math.sin(oog.hoek);
    oog.hoek += ((toets.ArrowLeft ? 1 : 0) - (toets.ArrowRight ? 1 : 0)) * 2.2 * dt - duim.x * 2.3 * dt;
    const dx = (c * vooruit + s * zij) * loop, dy = (s * vooruit - c * zij) * loop, mag = (x, y) => open.some((r) => x >= r[0] && x <= r[1] && y >= r[2] && y <= r[3]) && !(Math.abs(x - auto.x) < 2.4 && Math.abs(y - auto.y) < 1.25);
    if (mag(oog.x + dx, oog.y)) oog.x += dx; if (mag(oog.x, oog.y + dy)) oog.y += dy;
    const l = Math.hypot(dx, dy), oud = stappen; stappen += l; if ((oud / 1.5 | 0) != (stappen / 1.5 | 0)) geluid.stap();
    oog.z = 1.65 + (rustig ? 0 : Math.abs(Math.sin(stappen / 1.5 * Math.PI)) * .06); oog.hor += (.66 - oog.hor) * Math.min(1, dt * 6); oog.vol = 0;
    // welk opschrift staat er voor je?
    gericht = null; let best = .72;
    for (const b of borden) { const x = b.x - oog.x, y = b.y - oog.y, d = Math.hypot(x, y); if (d > (b.naam == "kosmos" ? 20 : 13.5)) continue; const q = (x * Math.cos(oog.hoek) + y * Math.sin(oog.hoek)) / d; if (q > best) { best = q; gericht = b; } }
  }
}
function richting() {
  const t = (...k) => k.some((q) => toets[q]) ? 1 : 0, kijk = fase == "kijk";
  return [t("KeyD", kijk ? "ArrowRight" : "") - t("KeyA", kijk ? "ArrowLeft" : "") + (kijk ? duim.x : 0), t("KeyW", "ArrowUp") - t("KeyS", "ArrowDown") - duim.y].map((v) => klem(v, -1, 1));
}

function opschrift() {        // de woorden over het beeld
  const s = S, max = (B / s - 16) / 6 | 0, onder = (r, kleur = UI(6)) => regels(r, max).reverse().forEach((q, i) => { const w = breedte(q, s); donker((B - w) / 2 - 4 * s, VH - (16 + i * 11) * s, w + 8 * s, (i ? 11 : 13) * s); tekst(q, (B - w) / 2 | 0, VH - (13 + i * 11) * s, kleur, s); });
  if (fase == "rij" && faseT > 2 && !smelt) onder(`${KNOP}: kruip uit het raam`);
  if (fase == "loop") {
    if (gericht) onder(`${KNOP}: bekijk ${gericht.naam == "nieuws" ? "het laatste nieuws" : gericht.tekst.split(",")[0]}`); else if (dichtbij() && faseT > .6) onder(`${KNOP}: stap in`);
  }
  if (fase == "kijk") {
    let y = 50 * s; if (B <= H) for (const [r, k] of [[bord.tekst, 1], [`${bord.soort}, ${bord.plaats}`, 6], [`foto ${bord.foto}`, 9]]) for (const q of regels(r, max)) { donker(4 * s, y - 4 * s, breedte(q, s) + 8 * s, 13 * s); tekst(q, 8 * s, y, UI(k), s); y += 13 * s; }
    if (faseT < 5) onder(vinger ? "tik: terug naar de straat" : "spatie: terug, pijltjes: dichterbij");
  }
  if (nu < berichtTot && fase != "kijk") { let y = (vinger || B < H ? 50 : 8) * s; for (const q of regels(bericht, Math.min(max, 34))) { tekst(q, 8 * s, y, UI(2), s); y += 11 * s; } }
}

// ---------------------------------------------------------------- Het smeltende scherm, bij binnenkomen en weggaan
let smelt = null;
function menuBeeld() {        // het menu van de site, nagetekend op 200 lijnen
  const k = document.createElement("canvas"); k.width = B; k.height = H; const c = k.getContext("2d"), s = B / innerWidth, fs = (vinger ? 26 : klem(innerWidth * .014, 22, 28)) * s, r = fs * (vinger ? 1.4 : 1.18);
  c.fillStyle = "#fff"; c.fillRect(0, 0, B, H); c.font = `700 ${fs}px "Helvetica Neue", Arial, sans-serif`; c.textBaseline = "middle";
  const w = ["scherm", "beeld", "schermen", "handeling", "tijd"].map((t, i) => `editie ${i + 1}: ${t}`), bx = (B - Math.max(...w.map((t) => c.measureText(t).width)) - fs * 1.28) / 2;
  w.forEach((t, i) => { const y = H / 2 + (i - 2) * r; c.fillStyle = ["#3f4430", "#5a6e84", "#dde074", "#439745", "#9d3322"][i]; c.beginPath(); c.arc(bx + fs * .42, y, fs * .42, 0, 7); c.fill(); c.fillStyle = "#000"; c.fillText(t, bx + fs * 1.28, y); });
  return new Uint32Array(c.getImageData(0, 0, B, H).data.buffer);
}
function beginSmelt(oud, klaar) {
  const n = Math.ceil(B / 2), y = new Float32Array(n); y[0] = -Math.random() * 16;
  for (let i = 1; i < n; i++) y[i] = klem(y[i - 1] + Math.floor(Math.random() * 3) - 1, -15, 0);
  smelt = { oud, y, klaar, b: B, h: H, t: 0 };
}
function tekenSmelt(dt) {
  const { oud, y } = smelt; let bezig = false;
  if (smelt.b != B || smelt.h != H) { const k = smelt.klaar; smelt = null; k?.(); return; }
  for (smelt.t += dt * 35; smelt.t >= 1; smelt.t--) for (let i = 0; i < y.length; i++) y[i] += y[i] < 0 ? 1 : y[i] < 16 ? y[i] + 1 : 8 * H / 200;
  for (let x = 0; x < B; x++) { const o = Math.max(0, y[x >> 1] | 0); if (o < H) bezig = true; for (let j = o; j < H; j++) buf[j * B + x] = oud[(j - o) * B + x]; }
  if (!bezig || rustig) { const k = smelt.klaar; smelt = null; k?.(); }
}
let weg = false;
function terug() {
  if (weg) return; weg = true; if (document.pointerLockElement) document.exitPointerLock(); geluid.stop();
  if (S == 2) { maat(1); teken(0); } const oud = buf.slice(); beginSmelt(oud, () => { location.href = MENU; });
}

// ---------------------------------------------------------------- Geluid: alles wordt door de computer gemaakt
const geluid = (() => {
  let c, uit, ruis, motor, motorV, band, bandV, regenV, regenF, radio, radioF, volgende = 0, noot = 0, dempen = false;
  // eigen lage loop voor de autoradio, in zestienden. 0 = la
  const LOOP = [0, null, 0, 3, null, 0, null, 5, 0, null, 0, 6, null, 5, 3, null, 0, null, 0, 3, null, 0, null, 7, -2, null, -2, 1, null, -2, null, -4];
  function start() {
    if (c) { if (c.state == "suspended" && !dempen) c.resume(); return; }
    try { c = new AudioContext(); } catch { return; }
    uit = c.createGain(); uit.gain.value = dempen ? 0 : STERKTE; uit.connect(c.destination);
    ruis = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const lus = (type, f, v) => { const b = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); b.buffer = ruis; b.loop = true; q.type = type; q.frequency.value = f; g.gain.value = v; b.connect(q).connect(g).connect(uit); b.start(); return [q, g]; };
    [regenF, regenV] = lus("lowpass", 700, .1); [band, bandV] = lus("lowpass", 160, 0);
    motor = c.createOscillator(); motor.type = "sawtooth"; const f = c.createBiquadFilter(); f.frequency.value = 130; motorV = c.createGain(); motorV.gain.value = 0; motor.connect(f).connect(motorV).connect(uit); motor.start();
    radio = c.createGain(); radio.gain.value = 0; radioF = c.createBiquadFilter(); radioF.frequency.value = 520; radioF.connect(radio).connect(uit);
    volgende = c.currentTime + .1;
  }
  const plof = (f, duur, v, type = "lowpass") => { if (!c) return; const b = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; b.buffer = ruis; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + duur); b.connect(q).connect(g).connect(uit); b.start(t, Math.random()); b.stop(t + duur); };
  const toon = (f, t, duur, v, type, naar, f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + duur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + duur); o.connect(g).connect(naar); o.start(t); o.stop(t + duur + .02); };
  return {
    start,
    bij() {                    // elke beeldje: volumes volgen waar je bent
      if (!c) return; const t = c.currentTime, bu = buiten() || fase == "kruip", v = auto.v / SNELHEID, ver = bu ? 1 / (1 + (Math.hypot(oog.x - auto.x, oog.y - auto.y) / 5) ** 2) : 1, zet = (p, w) => p.setTargetAtTime(w, t, .12);
      zet(regenV.gain, bu ? .075 : .06); zet(regenF.frequency, bu ? 3200 : 600); zet(bandV.gain, .5 * Math.min(1.4, v)); zet(motor.frequency, 34 + 26 * v); zet(motorV.gain, .2 * ver); zet(radio.gain, bu ? .3 * ver : .3); zet(radioF.frequency, bu ? 260 : 620);
      while (volgende < t + .15) { const n = LOOP[noot % LOOP.length]; if (n != null) { const f = 55 * 2 ** (n / 12); toon(f, volgende, .26, .2, "square", radioF); toon(f * 1.5, volgende, .2, .08, "sawtooth", radioF); } if (noot % 8 == 4) toon(150, volgende, .12, .35, "triangle", radioF, 60); noot++; volgende += .148; if (volgende < t - 1) volgende = t; }
    },
    stap: () => plof(240 + Math.random() * 120, .11, .3), deur: () => { plof(160, .22, .9); plof(1400, .04, .12, "bandpass"); },
    raam() { if (c) toon(92, c.currentTime, .85, .09, "sawtooth", uit, 78); },
    tik() { if (c) toon(320, c.currentTime, .06, .16, "triangle", uit, 180); },
    gelezen() { if (!c) return; const t = c.currentTime; toon(220, t, .09, .2, "triangle", uit); toon(329.6, t + .11, .3, .2, "triangle", uit); },
    dempen() { dempen = !dempen; if (c) { if (!dempen) c.resume(); uit.gain.setTargetAtTime(dempen ? 0 : STERKTE, c.currentTime, .05); } else if (!dempen) start(); $("#stil").textContent = dempen ? "Geluid aan" : "Geluid uit"; },
    stop() { if (c) uit.gain.setTargetAtTime(0, c.currentTime, .3); }, slaap(ja) { if (c) ja ? c.suspend() : dempen || c.resume(); },
  };
})();

// ---------------------------------------------------------------- Bediening
const lijst = $("#bronnen");
addEventListener("keydown", (e) => {
  if (lijst.open || e.ctrlKey || e.metaKey || e.altKey) return; geluid.start();
  if (e.target.closest?.("button, a") && (e.code == "Space" || e.code == "Enter")) return;
  if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
  if ((e.code == "Space" || e.code == "Enter") && !e.repeat) actie(); else if (e.code == "Escape") terug(); else if (e.key.toLowerCase() == "m" && !e.repeat) geluid.dempen(); else toets[e.code] = true;
});
addEventListener("keyup", (e) => { toets[e.code] = false; });
const los = () => { for (const k in toets) toets[k] = false; duim.x = duim.y = 0; };
addEventListener("blur", los);
document.addEventListener("visibilitychange", () => geluid.slaap(document.hidden));

// Muis: klik vangt de muis zodat je vrij kan rondkijken; lukt dat niet, dan draai je door te slepen. Vinger: sleep = stappen en draaien, tik = spatie
let druk = null, vangt = true;
doek.addEventListener("pointerdown", (e) => { geluid.start(); druk = { x: e.clientX, y: e.clientY, t: e.timeStamp, ver: 0, id: e.pointerId }; if (!document.pointerLockElement) doek.setPointerCapture(e.pointerId); });
doek.addEventListener("pointermove", (e) => {
  if (document.pointerLockElement) { draai(e.movementX, e.movementY); return; }
  if (!druk || e.pointerId != druk.id) return; const dx = e.clientX - druk.x, dy = e.clientY - druk.y; druk.ver = Math.max(druk.ver, Math.hypot(dx, dy));
  if (e.pointerType == "mouse") { draai(-e.movementX, -e.movementY); return; }
  if (druk.ver > 10) { const f = (v) => Math.sign(v) * klem((Math.abs(v) - 8) / 70, 0, 1); duim.x = f(dx); duim.y = f(dy); }
});
const draai = (dx, dy) => { if (fase == "loop") oog.hoek -= dx * .0026; else if (fase == "kijk") { oog.x += dx * .004 * bord.kant; oog.z -= dy * .004; } };
const einde = (e) => {
  if (!druk) return; const tik = druk.ver < 10 && e.type == "pointerup"; druk = null; duim.x = duim.y = 0; if (!tik) return;
  if (e.pointerType == "mouse" && fase == "loop" && !document.pointerLockElement && vangt) { try { const p = doek.requestPointerLock(); p?.catch?.(() => { vangt = false; }); } catch { vangt = false; } return; }
  actie();
};
doek.addEventListener("pointerup", einde); doek.addEventListener("pointercancel", einde);
document.addEventListener("pointerlockerror", () => { vangt = false; });
$("#stil").onclick = (e) => { geluid.dempen(); if (e.detail) e.target.blur(); };
$("#over").onclick = (e) => { los(); if (document.pointerLockElement) document.exitPointerLock(); lijst.showModal(); if (e.detail) e.target.blur(); };
$("#terug").onclick = terug;
for (const o of Object.values(OPSCHRIFTEN)) { const li = document.createElement("li"); li.textContent = `${o.tekst}, ${o.plaats}. Foto: ${o.foto}, ID ${o.id}.`; $("#lijst").append(li); }

// ---------------------------------------------------------------- Elk beeldje
let nu = 0, vorige = 0;
function teken(dt) {
  tekenWereld(nu);
  if (buiten() || fase == "kruip" || fase == "instap") { if (fase != "kijk") regen(nu); }
  if (fase == "rij" || fase == "rem") tekenRaam(dt, 1, fase == "rij" ? klem(1 - faseT / .8, 0, 1) * (ooit ? 1 : 0) : 0);
  else if (fase == "raam") tekenRaam(dt, 1, zacht(klem(faseT / .8, 0, 1)));
  else if (fase == "kruip" && faseT < 1.2) { ooit = true; tekenRaam(dt, 1 + (faseT / .75) ** 3, 1); }
  opschrift(); balk(nu);
}
let ooit = false;             // al eens uitgestapt? Dan staat het raam open bij het instappen
function lus(ms) {
  const dt = Math.min(.05, (ms - vorige) / 1000 || 0); vorige = ms;
  if (!lijst.open) { nu += dt; if (!weg) beweeg(dt); teken(dt); if (smelt) tekenSmelt(dt); pen.putImageData(beeld, 0, 0); geluid.bij(); }
  requestAnimationFrame(lus);
}
addEventListener("resize", () => maat(S));
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
laad().then(() => { bouw(); verlicht(); maat(1); beginSmelt(menuBeeld()); geluid.start(); requestAnimationFrame(lus); });
