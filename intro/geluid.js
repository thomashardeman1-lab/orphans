/*
  HET GELUID
  Dof en laag. Onder de hele intro liggen lage tonen, die zacht opkomen op de momenten van de beweging.
  Tikjes zitten er enkel in het begin (de gekleurde kaartjes) en op het einde (de bolletjes).
  Alles wordt door de computer gemaakt, er zijn geen opnames nodig.
*/
const STERKTE = 0.026;       // hoe luid het geheel is
const DOF = 340;             // lager = doffer. Alles boven deze toonhoogte (in hertz) wordt weggedempt
const DOF_TIK = 850;         // hetzelfde voor de tikjes: die mogen iets helderder zijn
const TIKJES = 0.22;         // hoe luid de tikjes zijn, 0 = geen

// De lage noten, in hertz
const LA = 55, RE = 73.42, SOL = 98, LA2 = 110, SI = 123.47, RE2 = 146.83, FIS = 185;

// Maakt het hele geluid in één keer, als een opname. m = de momenten uit intro.js
async function maakGeluid(m) {
  const HZ = 44100, c = new OfflineAudioContext(2, Math.ceil(HZ * (m.voor + m.einde + 2.4)), HZ);
  const T = (t) => t + m.voor;                               // de opname begint iets voor nul

  // Elke klank gaat door een demper, zoals een deken over een luidspreker. Daarna een beetje galm
  const demper = (hz) => { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = hz; f.Q.value = .5; return f; };
  const laag = demper(DOF), tik = demper(DOF_TIK), ruimte = c.createConvolver(), galm = c.createGain(), galmDof = demper(600);
  const echo = c.createBuffer(2, HZ * 1.6, HZ);
  for (let k = 0; k < 2; k++) { const d = echo.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / HZ * 4); }
  ruimte.buffer = echo; galm.gain.value = .16;
  for (const f of [laag, tik]) { f.connect(c.destination); f.connect(galm); }
  galm.connect(ruimte).connect(galmDof).connect(c.destination);

  // Eén toon: komt op in "aan" seconden en sterft uit. Een driehoeksgolf heeft boventonen, zo hoort ook een laptop hem
  function toon(t, hz, sterk, duur, { aan = .06, kant = 0, langs = laag, vorm = "triangle", naarHz = hz } = {}) {
    const o = c.createOscillator(), v = c.createGain(), p = c.createStereoPanner(); o.type = vorm; p.pan.value = kant * .5;
    o.frequency.setValueAtTime(hz, T(t)); o.frequency.exponentialRampToValueAtTime(naarHz, T(t) + duur * .5);
    v.gain.setValueAtTime(0, T(t)); v.gain.linearRampToValueAtTime(sterk, T(t) + aan); v.gain.exponentialRampToValueAtTime(.0001, T(t) + duur);
    o.connect(v).connect(p).connect(langs); o.start(T(t)); o.stop(T(t) + duur + .02);
  }
  // Lage tonen samen, heel licht uit elkaar zodat het warm klinkt. De laagste voel je op een koptelefoon,
  // dezelfde toon een octaaf hoger (hz * 2) zorgt dat je hem ook op een laptop of telefoon hoort
  const samen = (t, laagste, hoogste, sterk, duur, aan) => {
    toon(t, laagste, sterk * .5, duur, { aan }); toon(t, laagste * 2, sterk * .6, duur * .9, { aan, kant: .5 });
    toon(t, laagste * 2.008, sterk * .3, duur * .9, { aan, kant: -.5 }); toon(t, hoogste, sterk * .4, duur, { aan, kant: -.6 });
  };
  // Een dof tikje, zoals een vinger op een houten tafel
  const klop = (t, hz, sterk, kant) => {
    toon(t, hz * 1.5, sterk * TIKJES, .07, { aan: .002, kant, langs: tik, vorm: "sine", naarHz: hz }); toon(t, hz * 2.7, sterk * TIKJES * .4, .03, { aan: .001, kant, langs: tik, vorm: "sine" });
  };

  // 1. De kring: een lage toon zwelt traag aan. Enkel de gekleurde kaartjes tikken, en telkens iets duidelijker
  samen(0, RE, LA2, .32, 3.6, 1.9);
  m.kaartjes.filter((k) => k.kleur).forEach((k, i) => { if (i) klop(k.t, 240 + k.hoog * 120, .2 + i * .08, k.kant); });
  // 2. De waaier: bij elke zwaai ademt een lage toon in en uit, het sterkst als de waaier zwiept
  [[SI / 2, FIS / 2], [SOL / 2, SI], [LA, LA2 * 1.5], [RE, LA2]].forEach(([a, b], i) => samen(m.waaier[i] - .4, a, b, .34, 1.7, .42));
  // en de foto's: dezelfde soort toon bij elke draai
  [[SOL / 2, SI], [LA, LA2 * 1.5]].forEach(([a, b], i) => samen(m.draaien[i] - .25, a, b, .4, 1.9, .3));
  // 3. De naam op één regel: één toon die lang uitsterft, daarna is het even stil
  samen(m.regel - .2, RE, RE2, .42, 3, .25);
  // 4. De bolletjes: vijf zachte tikjes, en een laag slot dat uitloopt
  m.bollen.forEach((b, i) => klop(b.t, [294, 330, 370, 440, 494][i], .42, b.kant * .6));
  samen(m.slot - .1, RE, LA2, .42, 3, .25);

  // het geheel op STERKTE zetten; tanh rondt de luidste pieken zacht af
  const klaar = await c.startRendering(), kanten = [klaar.getChannelData(0), klaar.getChannelData(1)];
  let som = 0;
  for (const d of kanten) for (const x of d) som += x * x;
  const maal = STERKTE / Math.sqrt(som / klaar.length / 2);
  for (const d of kanten) for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * maal);
  return klaar;
}

// ---------- afspelen ----------
const Geluid = {
  ctx: null, bron: null, opnames: {}, aan: true,
  // Een browser laat geluid pas toe na een klik of toets, dus begin() hoort in een klik
  begin() {
    if (!this.ctx) { this.ctx = new AudioContext(); this.volume = this.ctx.createGain(); this.volume.connect(this.ctx.destination); this.zet(this.aan); }
    return Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 400))]);
  },
  maak(momenten) { return this.opnames.dof ??= maakGeluid(momenten); },
  // speelt vanaf plek (in seconden) in de opname
  speel(opname, plek = 0) {
    this.stop();
    if (!this.ctx) return;
    const b = this.ctx.createBufferSource(), v = this.ctx.createGain(), nu = this.ctx.currentTime;
    b.buffer = opname; b.connect(v).connect(this.volume);
    v.gain.setValueAtTime(plek ? 0 : 1, nu); v.gain.linearRampToValueAtTime(1, nu + .03);
    b.start(nu, plek); this.bron = { b, v };
  },
  stop() {
    if (!this.bron) return;
    const { b, v } = this.bron, nu = this.ctx.currentTime; this.bron = null;
    v.gain.cancelScheduledValues(nu); v.gain.setTargetAtTime(0, nu, .02); b.stop(nu + .15);
  },
  zet(aan) { this.aan = aan; if (this.volume) this.volume.gain.setTargetAtTime(aan ? .8 : 0, this.ctx.currentTime, .02); },
};
