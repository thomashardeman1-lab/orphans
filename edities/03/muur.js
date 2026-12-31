/*
  DE MUUR VAN VANDAAG, UIT ECHTE FOTO'S

  Alles wat je ziet komt uit foto's van echte muren: steen, voegen, pleister, barsten, afgebladderde verf.
  Ze staan in de map beeld/03/. Elke foto heeft drie delen: links de kleur, rechts het reliëf (x boven, y onder),
  zodat het licht op de echte putjes en randen valt.

  De code tekent dus geen steen. Ze beslist alleen welke foto waar komt:
  - welke verf er op de muur zat (de letters)
  - waar die verf in de foto al weg is (daar zie je de foto zelf)
  - wat er onder ligt als er iets afvalt

  BRONNEN
  Scans: Poly Haven, CC0 (vrij te gebruiken): floor_tiles_08, brushed_concrete, worn_cracked_plaster,
  wall_bricks_plaster, concrete_wall_003, peeling_painted_wall, red_brick_plaster_patch_02.
  straat.webp (de weerspiegeling in de tegels): Kerkstraat 5 in Moen, Beeldbank Onroerend Erfgoed, CC BY 4.0, vervaagd.

  Eigen foto gebruiken? Vervang het bestand in beeld/03/ door een van dezelfde grootte (3072 x 2048).
*/
const FOTOMAP = "../beeld/03/";
const MATERIAAL = { tegel: 0, baksteen: 1, tableau: 2, relief: 3 };
const TEGELMAAT = { tegel: 62, tableau: 124 };       // in muureenheden
// Welke foto's elk materiaal nodig heeft: [basis, eronder, barsten, vuil, bladders]
const FOTOS = {
  tegel:    ["tegels", "cement", "craquele", "pleister", "verf"],
  tableau:  ["tegels", "cement", "craquele", "pleister", "verf"],
  baksteen: ["baksteen", "baksteen", "craquele", "pleister", "verf"],
  relief:   ["pleister", "steen", "craquele", "pleister", "verf"],
};

function maakMuur(doek) {
  const gl = doek.getContext("webgl2", { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const TEKEN = `#version 300 es
  precision highp float;
  uniform sampler2D letters;     // afstand tot de rand van de letter: binnen is positief
  uniform sampler2D schade;      // waar er iets afgevallen is
  uniform sampler2D straat;      // wat de tegels weerspiegelen
  uniform sampler2D basis, onder, barst, vuil, blad;            // foto's: kleur
  uniform sampler2D basisR, onderR, barstR, bladR;              // foto's: reliëf
  uniform vec4 zicht;            // het stuk muur in beeld: x, y, breed, hoog
  uniform vec2 scherm;
  uniform vec2 kantel;           // hoe de telefoon gekanteld is
  uniform vec2 oog;              // waar je voor staat
  uniform float wijd, zaad;
  uniform int soort;
  out vec4 uit;

  float toeval(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031 + zaad * .0137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float licht(vec3 k) { return dot(k, vec3(.2126, .7152, .0722)); }
  float roodheid(vec3 k) { return (k.r - k.b) / (k.r + k.b + .02); }
  vec3 verfkleur(float r, float g, float b) { return pow(vec3(r, g, b) / 255., vec3(2.2)); }
  vec2 relief(sampler2D t, vec2 u) { vec2 n = texture(t, u).rg * 2. - 1.; return vec2(n.x, -n.y); }

  float letter(vec2 p) { return texture(letters, p / vec2(1000. * wijd, 1000.)).r; }
  float stuk(vec2 p) { return texture(schade, p / vec2(1000. * wijd, 1000.)).r; }

  const vec3 ZON = vec3(-.52, -.60, .61);

  void main() {
    vec2 p = zicht.xy + vec2(gl_FragCoord.x, scherm.y - gl_FragCoord.y) / scherm * zicht.zw;
    float px = zicht.w / scherm.y;
    vec3 zon = normalize(ZON + vec3(kantel, 0.));
    vec3 kijk = normalize(vec3(oog - p, 620.));
    vec2 verschuif = vec2(zaad * 137.3, zaad * 71.9);                 // elke minuut een ander stuk van de foto
    float l = letter(p);
    vec3 k; vec2 n; float glans = 0., mat = 0., zonlicht = 1., holte = 1.;

    // Echte vlekken, van een gevel waar jaren water over liep
    float vlek = smoothstep(.50, .12, licht(texture(vuil, (p + verschuif) / 1150.).rgb));

    if (soort == 1) {
      /* ---- GESCHILDERDE BAKSTEEN ---- */
      vec2 u = (p + verschuif) / 560.;
      vec3 f = texture(basis, u).rgb; float li = licht(f), rood = roodheid(f);
      n = relief(basisR, u) * .8;
      vec3 bl = texture(blad, (p + verschuif) / 470.).rgb;
      // Verf hangt nog op de grijze laag. Waar de foto rode steen toont, is ze weg.
      float v = smoothstep(.47, .40, rood) * smoothstep(.035, .075, li);
      v *= smoothstep(.33, .40, roodheid(bl));                         // echte bladders
      v *= 1. - smoothstep(.40, .55, stuk(p) + (li - .19) * 1.1 * step(.01, stuk(p)));
      v *= 1. - .55 * vlek * smoothstep(.2, .32, li);
      float rl = l + (li - .19) * 9. + n.x * 1.2;                      // de kwast volgde de putjes
      vec3 groen = verfkleur(98., 138., 128.), wit = verfkleur(198., 193., 178.), rode = verfkleur(150., 68., 56.);
      vec3 verf = mix(groen, rode, smoothstep(-13.2, -11.8, rl)); verf = mix(verf, wit, smoothstep(-.9, .7, rl));
      verf *= pow(li / .205, .7) * mix(.72, 1.1, smoothstep(.15, .62, licht(texture(vuil, (p + verschuif) / 330.).rgb)));
      k = mix(f, mix(f, verf, .84), v);
      k *= 1. - .45 * vlek;
      mat = .02 * v;
    }

    else if (soort == 3) {
      /* ---- LETTERS IN RELIËF OP PLEISTER ---- */
      vec2 u = (p + verschuif) / 640.;
      vec3 f = texture(basis, u).rgb;
      vec3 korrel = texture(barst, (p + verschuif) / 260.).rgb;
      n = relief(basisR, u) * 1.3 + relief(barstR, (p + verschuif) / 260.) * .30;
      k = f * mix(1., licht(korrel) / .17, .22) * vec3(.86, .87, .88);

      // Pleister weg: de baksteen eronder, dieper in de muur
      float m = stuk(p), rand = (licht(f) - .5) * .25 + (licht(korrel) - .17) * .9;
      float gat = smoothstep(.44, .52, m + rand * step(.01, m)) * step(l, 0.);
      vec2 us = (p + verschuif * 1.7) / 600.;
      vec3 steen = texture(onder, us).rgb;
      float s = 0.;
      for (int i = 1; i <= 5; i++) { vec2 q = p + zon.xy / zon.z * float(i) * 1.5; s += (1. - smoothstep(.3, .55, stuk(q))) / 5.; } s = smoothstep(0., .55, s);
      vec2 helling = vec2(stuk(p + vec2(1.4, 0)) - stuk(p - vec2(1.4, 0)), stuk(p + vec2(0, 1.4)) - stuk(p - vec2(0, 1.4)));
      n = mix(n + helling * 1.3, relief(onderR, us) * 1.2, gat);
      k = mix(k, steen, gat);
      zonlicht *= 1. - .85 * s * gat;

      // De letters zelf: geglazuurde verf op cement, uit de foto van een bladderende muur
      vec2 ub = (p + verschuif * .6) / 430.;
      vec3 bl = texture(blad, ub).rgb;
      float heel = smoothstep(.34, .41, roodheid(bl)) * (1. - smoothstep(.42, .55, m + (licht(korrel) - .17) * 1.2 * step(.01, m)));
      vec3 kaal = mix(texture(vuil, ub * 1.3 + .37).rgb * .62, korrel * 1.5, .5);
      vec3 kl = mix(kaal, bl * vec3(1.02, .74, .60) * mix(1., licht(korrel) / .17, .45) * mix(.7, 1.12, smoothstep(.15, .62, licht(texture(vuil, (p + verschuif) / 410.).rgb))), heel);
      float rl = l + (licht(korrel) - .17) * 7.;
      float op = smoothstep(-.5, .5, rl);
      vec2 g = vec2(letter(p + vec2(1.5, 0)) - letter(p - vec2(1.5, 0)), letter(p + vec2(0, 1.5)) - letter(p - vec2(0, 1.5)));
      g = g / max(length(g), .3);
      float zij = op * smoothstep(5.5, 1.5, rl);                       // de schuine kant van de letter
      k = mix(k, kl, op);
      n = mix(n, relief(bladR, ub) * 1.4 + relief(barstR, (p + verschuif) / 260.) * .22 - g * zij * 1.25, op);
      float schaduw = 0.;
      for (int i = 1; i <= 7; i++) schaduw += smoothstep(-.8, 1.4, letter(p + zon.xy / zon.z * float(i) * 1.7)) / 7.;
      schaduw = smoothstep(0., .42, schaduw);
      zonlicht *= 1. - .92 * schaduw * (1. - op);
      holte *= 1. - .5 * exp(min(l, 0.) / 7.) * (1. - op);
      k *= 1. - .35 * vlek * (.6 + .4 * op);
      k *= 1. - .4 * exp(min(l, 0.) / 4.) * (1. - op);                 // vuil in de hoek
      mat = .06 * op * heel;
    }

    else {
      /* ---- GEGLAZUURDE TEGELS ---- */
      float maat = soort == 0 ? ${TEGELMAAT.tegel}. : ${TEGELMAAT.tableau}.;
      vec2 nr = floor(p / maat), q = fract(p / maat);
      // Elke tegel is een andere tegel uit de foto, soms gespiegeld
      vec2 kies = floor(vec2(toeval(nr + 3.), toeval(nr + 7.)) * 5.), om = step(.5, vec2(toeval(nr + 11.), toeval(nr + 13.)));
      float smalvoeg = soort == 0 ? .026 : .034;
      vec2 w = mix(vec2(smalvoeg), vec2(1. - smalvoeg), q); w = mix(w, 1. - w, om);
      vec2 u = (kies + w) * .2 + vec2(.0105, .003), dx = vec2(px / maat * .2, 0.);
      vec3 f = textureGrad(basis, u, dx, dx.yx).rgb;
      vec2 nf = textureGrad(basisR, u, dx, dx.yx).rg * 2. - 1.; nf.y = -nf.y; nf *= mix(vec2(1.), vec2(-1.), om);
      vec3 gem = textureLod(basis, (kies + .5) * .2 + vec2(.0105, .003), 7.).rgb;
      float detail = licht(f) / licht(gem);
      vec2 r2 = min(q, 1. - q); float naad = min(r2.x, r2.y) * maat;
      if (soort == 0) naad = min(naad, abs(l) + .1);                  // op de rand van een letter is de tegel gesneden
      float voegbreed = soort == 0 ? 1.15 : 1.7;
      float inVoeg = smoothstep(voegbreed + .35, voegbreed - .35, naad + (detail - .8) * 1.3);

      // Glazuur
      float t = toeval(nr + 4.);
      vec3 glaz;
      float scherp = max(px * .8, .22);
      if (soort == 0) {
        vec3 zwart = mix(verfkleur(17., 21., 19.), verfkleur(36., 40., 37.), t * t);
        vec3 geel = mix(verfkleur(188., 134., 46.), verfkleur(212., 164., 76.), t);
        glaz = mix(zwart, geel, smoothstep(-scherp, scherp, l));
      } else {
        vec3 room = mix(verfkleur(206., 194., 162.), verfkleur(226., 216., 188.), t);
        vec3 rode = mix(verfkleur(112., 27., 32.), verfkleur(134., 36., 40.), t);
        float dun = pow(detail, 1.4) * mix(.7, 1.2, licht(texture(vuil, p / 210.).rgb) / .5);
        float lh = l + (detail - 1.) * .9 + (licht(textureLod(barst, p / 330., 5.).rgb) - .17) * 9.;      // met de hand geschilderd
        glaz = mix(room, verfkleur(62., 60., 56.), smoothstep(1.4 + scherp, 1.4 - scherp, abs(lh + 15.)) * .85);
        glaz = mix(glaz, rode * mix(1., dun, .8), smoothstep(-scherp * 1.6, scherp * 1.6, lh));
      }
      glaz *= pow(detail, .9);

      // Haarscheurtjes in het glazuur: een echte craquelé, op elke tegel een ander stuk
      vec2 uc = (p + nr * 91.7) / (soort == 0 ? 210. : 250.);
      vec3 cr = texture(barst, uc).rgb; float cl = licht(cr);
      float erg = smoothstep(.25, .95, toeval(nr + 21.)) * (soort == 0 ? .45 : .8);
      float scheur = smoothstep(.115, .055, cl);
      glaz = mix(glaz, glaz * mix(vec3(1.), cr / .20, .55) , erg * .5);
      glaz *= 1. - scheur * erg * .72;

      // Afgesprongen glazuur: de vorm komt uit de foto met bladders
      vec2 ub = (p + nr * 53.1) / 330.;
      vec3 bl = texture(blad, ub).rgb;
      float schilfer = smoothstep(.37, .32, roodheid(bl)) * smoothstep(.41, .36, roodheid(textureLod(blad, ub, 5.).rgb)) * step(.55, toeval(nr + 41.));
      vec3 klei = gem * vec3(1.15, .92, .78) * mix(1., licht(texture(onder, p / 190.).rgb) / .13, .6);
      glaz = mix(glaz, klei, schilfer);

      vec3 voeg = f * (soort == 0 ? vec3(1.05, 1.15, 1.25) : vec3(1.5, 1.45, 1.4));
      k = mix(glaz, voeg, inVoeg);
      vec2 scheef = vec2(toeval(nr + 61.) - .5, toeval(nr + 62.) - .5) * .05;      // geen enkele tegel zit perfect recht
      vec2 golf = textureLod(barstR, uc * .5, 5.).rg * 2. - 1.;           // glazuur is nooit helemaal vlak
      n = nf * inVoeg + golf * .35 + scheef;
      n += relief(barstR, uc) * .03 * erg;
      n += relief(bladR, ub) * .8 * schilfer;
      float bol = smoothstep(4.5, 0., naad - voegbreed);                           // de ronde rand van een tegel
      vec2 kant = r2.x < r2.y ? vec2(q.x < .5 ? -1. : 1., 0.) : vec2(0., q.y < .5 ? -1. : 1.);
      n += kant * bol * bol * bol * .30 * (1. - inVoeg);
      holte = 1. - .45 * inVoeg;

      // Tegel eraf: het cementbed, met de sporen van de spaan
      float m = stuk(p), weg = smoothstep(.38, .62, m);
      vec2 ue = (p + verschuif) / 300.;
      vec3 bed = texture(onder, ue).rgb; bed = bed * (.8 + .35 * smoothstep(.08, .2, licht(bed))) * vec3(1.7, 1.62, 1.5);
      vec3 korrel = texture(vuil, (p + verschuif) / 390.).rgb; bed *= mix(.62, 1.1, smoothstep(.15, .6, licht(korrel)));
      float s = 0.;
      for (int i = 1; i <= 6; i++) s += (1. - smoothstep(.3, .6, stuk(p + zon.xy / zon.z * float(i) * .95))) / 6.;
      s = smoothstep(0., .6, s);
      vec2 helling = vec2(stuk(p + vec2(1., 0)) - stuk(p - vec2(1., 0)), stuk(p + vec2(0, 1.)) - stuk(p - vec2(0, 1.)));
      float breukvlak = smoothstep(.06, .3, m) * (1. - weg);                         // de rauwe klei op de breuk
      k = mix(k, klei * 1.1, breukvlak); k = mix(k, bed, weg);
      n = mix(n + helling * .9 * breukvlak, relief(onderR, ue) * 1.7, weg);
      zonlicht *= 1. - .88 * s * weg;

      // Vuil: vlekken, en een vette rand langs de voegen
      float vet = clamp(vlek * .75 + smoothstep(7., 0., naad) * .28 * (.4 + vlek), 0., 1.) * mix(1., detail, .5);
      vec3 stof = texture(vuil, (p + verschuif) / 260.).rgb;
      k = mix(k, k * .42 + stof * (soort == 0 ? .028 : .06), vet * .85 * (1. - weg));
      glans = (1. - weg) * (1. - inVoeg) * (1. - schilfer) * (1. - breukvlak);
      mat = vet;
    }

    /* ---- LICHT ---- */
    vec3 N = normalize(vec3(n, 1.));
    float val = max(dot(N, zon), 0.) / zon.z;
    vec3 hemel = vec3(.40, .45, .52) * (.82 - .30 * N.y) * holte;
    vec3 beeld = k * (hemel + vec3(.80, .74, .64) * val * zonlicht);

    if (glans > 0.) {
      vec3 r = reflect(-kijk, N);
      vec2 us = vec2(.5, .42) + r.xy * vec2(1.15, 1.3) + (oog / vec2(1000. * wijd, 1000.) - .5) * .25;
      vec3 huis = textureLod(straat, us, 2.6 + mat * 4.).rgb; huis = mix(vec3(licht(huis)), huis, .55);
      float schuin = .055 + .5 * pow(1. - max(dot(N, kijk), 0.), 4.);
      beeld += glans * mix(1., .35, mat) * schuin * huis * .95;
      vec3 H = normalize(zon + kijk);
      beeld += glans * mix(1., .1, mat) * vec3(1., .95, .86) * pow(max(dot(N, H), 0.), mix(420., 60., mat)) * .8;
    } else if (mat > 0.) beeld += mat * vec3(1., .96, .9) * pow(max(dot(N, normalize(zon + kijk)), 0.), 18.);

    // Zoals een foto: zachte schouder in het wit, een beetje korrel
    beeld = mix(vec3(licht(beeld)), beeld, .9) * 1.1;
    beeld = beeld * (1. + beeld * .16) / (1. + beeld * .62);
    beeld = pow(clamp(beeld, 0., 1.), vec3(1. / 2.2));
    beeld += (toeval(gl_FragCoord.xy + 17.) - .5) * .014;
    uit = vec4(beeld, 1.);
  }`;

  const maak = (soort, tekst) => { const s = gl.createShader(soort); gl.shaderSource(s, tekst); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, maak(gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }"));
  gl.attachShader(prog, maak(gl.FRAGMENT_SHADER, TEKEN.trim()));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  const plaats = {}, plek = ["letters", "schade", "straat", "basis", "onder", "barst", "vuil", "blad", "basisR", "onderR", "barstR", "bladR"];
  for (const n of ["zicht", "scherm", "kantel", "oog", "wijd", "zaad", "soort"]) plaats[n] = gl.getUniformLocation(prog, n);
  plek.forEach((n, i) => gl.uniform1i(gl.getUniformLocation(prog, n), i));

  const scherpst = gl.getExtension("EXT_texture_filter_anisotropic");
  function vel(i, herhaal) {
    const t = gl.createTexture(), w = herhaal ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  function verklein() {
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (scherpst) gl.texParameteri(gl.TEXTURE_2D, scherpst.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  vel(0); vel(1);

  /* ---------- FOTO'S LADEN ---------- */

  const WERK = 15;                         // een vrije plek om foto's klaar te maken
  const klaar = {}, bezig = {};
  function foto(naam) {
    return bezig[naam] ||= new Promise((goed, fout) => { const b = new Image(); b.onload = () => goed(b); b.onerror = () => fout(Error("Foto ontbreekt: " + naam)); b.src = `${FOTOMAP}${naam}.webp`; })
      .then((b) => b.decode().then(() => b, () => b)).then((b) => {
        const c = document.createElement("canvas"), pen = c.getContext("2d", { willReadFrequently: true });
        const kleur = vel(WERK, true);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        if (naam === "straat") { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, b); verklein(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return klaar[naam] = { kleur }; }
        c.width = c.height = 2048; pen.drawImage(b, 0, 0);
        pen.drawImage(b, 2042, 0, 1, 2048, 2043, 0, 5, 2048);            // de laatste kolommen zijn door het samendrukken vervuild
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, c); verklein();
        // Het reliëf: x en y weer samen in één beeld
        c.width = 1024; c.height = 2048; pen.drawImage(b, -2048, 0); pen.drawImage(b, 2054, 0, 1, 2048, 0, 0, 6, 2048);
        const px = pen.getImageData(0, 0, 1024, 2048).data, N = 1024 * 1024, xy = new Uint8Array(N * 2);
        for (let i = 0; i < N; i++) { xy[i * 2] = px[i * 4]; xy[i * 2 + 1] = px[(i + N) * 4]; }
        const reliefje = vel(WERK, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, 1024, 1024, 0, gl.RG, gl.UNSIGNED_BYTE, xy); verklein();
        c.width = c.height = 1;            // geheugen meteen vrijgeven, belangrijk op een telefoon
        return klaar[naam] = { kleur, relief: reliefje };
      });
  }
  const nodig = (materiaal) => [...new Set(FOTOS[materiaal].concat(/^t/.test(materiaal) ? "straat" : []))];
  const hang = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

  return {
    laad: (materiaal) => Promise.all(nodig(materiaal).map(foto)),
    klaar: (materiaal) => nodig(materiaal).every((n) => klaar[n]),
    letters(afstand, b, h) { gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, b, h, 0, gl.RED, gl.FLOAT, afstand); },
    schade(canvas) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); },
    wis() { gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    // Teken het stuk muur v op de plek r van het scherm (in beeldpunten van dit doek)
    teken(v, r, o) {
      const y = doek.height - r.y - r.h, f = FOTOS[o.materiaal].map((n) => klaar[n]);
      f.forEach((x, i) => hang(3 + i, x.kleur));
      [f[0], f[1], f[2], f[4]].forEach((x, i) => hang(8 + i, x.relief));
      hang(2, (klaar.straat || f[0]).kleur);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(r.x, y, r.b, r.h); gl.viewport(0, 0, doek.width, doek.height);
      // Reken het hele scherm om naar muureenheden, zodat de plek klopt
      const sx = v.b / r.b, sy = v.h / r.h;
      gl.uniform4f(plaats.zicht, v.x - r.x * sx, v.y - r.y * sy, doek.width * sx, doek.height * sy);
      gl.uniform2f(plaats.scherm, doek.width, doek.height);
      gl.uniform2f(plaats.kantel, o.kantel.x, o.kantel.y);
      gl.uniform2f(plaats.oog, v.x + v.b / 2, v.y + v.h / 2);
      gl.uniform1f(plaats.wijd, o.wijd); gl.uniform1f(plaats.zaad, o.zaad);
      gl.uniform1i(plaats.soort, MATERIAAL[o.materiaal]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/*
  Afstand tot de rand van de letters, voor elk punt van de muur. Daarmee kan de grafische kaart
  de letters op elke grootte scherp tekenen, en weet ze waar randen en schaduwen horen.
  (Methode van Felzenszwalb en Huttenlocher.)
*/
function afstandskaart(pen, b, h, schaal) {
  const px = pen.getImageData(0, 0, b, h).data, VER = 1e12, n = b * h, buiten = new Float32Array(n), binnen = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = px[i * 4 + 3] / 255, d = .5 - a;
    buiten[i] = a === 1 ? 0 : a === 0 ? VER : Math.max(0, d) ** 2;
    binnen[i] = a === 1 ? VER : a === 0 ? 0 : Math.max(0, -d) ** 2;
  }
  const m = Math.max(b, h), f = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
  const lijn = (g, van, stap, lang) => {
    v[0] = 0; z[0] = -VER; z[1] = VER; f[0] = g[van];
    for (let q = 1, k = 0; q < lang; q++) {
      f[q] = g[van + q * stap];
      let s;
      do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = VER;
    }
    for (let q = 0, k = 0; q < lang; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[van + q * stap] = f[r] + (q - r) ** 2; }
  };
  for (const g of [buiten, binnen]) { for (let x = 0; x < b; x++) lijn(g, x, b, h); for (let y = 0; y < h; y++) lijn(g, y * b, 1, b); }
  const uit = new Float32Array(n);
  for (let i = 0; i < n; i++) uit[i] = (Math.sqrt(binnen[i]) - Math.sqrt(buiten[i])) / schaal;
  return uit;
}
