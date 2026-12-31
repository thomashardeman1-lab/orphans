/*
  DE KLANK

  Elke letter is zijn eigen partituur. Hij wordt in 8 kolommen gesneden, van links naar rechts.
  Per kolom: elk stuk verf is een toon. Hoog in de letter = hoge toon, onderaan = lage toon.
  Zo gaat de V omlaag en weer omhoog, en splitst de O zich in twee tonen.
  Geen verf = geen toon.
*/
const TEMPO = 128;                       // slagen per minuut
const STAP  = 60 / TEMPO / 4;            // een kwart van een slag: zo lang duurt één kolom
const TOONLADDER = [-24, -21, -17, -14, -12, -9, -7, -5, -2, 0, 3, 5, 7];   // halve tonen, laag naar hoog

const Klank = {
  ctx: null, buffers: {},

  // Mag pas na een klik of tik: browsers laten geluid niet vanzelf starten
  start() {
    if (!this.ctx) {
      const c = this.ctx = new AudioContext();
      this.uit = c.createGain(); this.uit.gain.value = 0;
      this.dof = c.createBiquadFilter(); this.dof.type = "lowpass"; this.dof.frequency.value = 500; this.dof.Q.value = 3;
      this.slagen = c.createGain();
      const pers = c.createDynamicsCompressor();
      this.dof.connect(this.uit); this.slagen.connect(this.uit);
      this.uit.connect(pers).connect(c.destination);
      for (const soort of Object.keys(OPNAMES)) {
        this.buffers[soort] = this.tijdelijk(soort);
        if (OPNAMES[soort]) this.laad(soort, "../geluid/" + OPNAMES[soort]);
      }
    }
    this.ctx.resume();
  },
  get klaar() { return !!this.ctx && this.ctx.state === "running"; },
  get nu() { return this.ctx.currentTime; },

  async laad(soort, adres) {
    try {
      const antwoord = await fetch(adres);
      if (!antwoord.ok) throw new Error(antwoord.status);
      this.buffers[soort] = await this.ctx.decodeAudioData(await antwoord.arrayBuffer());
    } catch (fout) { console.warn("Opname niet gevonden, tijdelijke klank blijft:", adres, fout); }
  },

  // Alles aan of uit: vasthouden is geluid, loslaten is stilte
  open(aan) { this.uit.gain.setTargetAtTime(aan ? .8 : 0, this.nu, aan ? .005 : .03); },

  // De beweging opent het filter: staat de letter stil, dan klinkt hij dof, beweegt hij, dan helder
  beweeg(hoeveel) { this.dof.frequency.setTargetAtTime(700 * 2 ** (hoeveel * 4), this.nu, .025); },

  // Eén stuk verf. hoog en dik gaan van 0 tot 1, groot = hoeveel plaats de letter nu inneemt
  toon(soort, hoog, dik, groot, links, t, octaaf = 0) {
    const c = this.ctx, bron = c.createBufferSource(), volume = c.createGain(), kant = c.createStereoPanner();
    const trap = Math.round(hoog * (TOONLADDER.length - 1));
    bron.buffer = this.buffers[soort]; bron.loop = true;
    bron.playbackRate.value = 2 ** ((TOONLADDER[trap] + octaaf) / 12);
    const duur = STAP * (.6 + groot * 2.2 + dik), sterk = (.18 + dik * .5) * groot;
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(sterk, t + .005);
    volume.gain.exponentialRampToValueAtTime(.0005, t + duur);
    kant.pan.value = links * .7;
    bron.connect(volume).connect(kant).connect(this.dof);
    bron.start(t, (t * .7) % (bron.buffer.duration * .9)); bron.stop(t + duur);
    bron.onended = () => kant.disconnect();
  },

  // De slag waarop de letters duwen
  slag(t, sterk) {
    const c = this.ctx, o = c.createOscillator(), v = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + .09);
    v.gain.setValueAtTime(sterk, t); v.gain.exponentialRampToValueAtTime(.001, t + .26);
    o.connect(v).connect(this.slagen); o.start(t); o.stop(t + .27);
    o.onended = () => v.disconnect();
  },

  // Het elastiek zelf: een toon die duurt zolang je trekt. Meer spanning = hoger en luider, terug naar je letter = lager
  span(l, spanning) {
    const c = this.ctx;
    if (!this.snaar) {
      const bron = c.createBufferSource(), v = c.createGain();
      bron.buffer = this.buffers[l.soort]; bron.loop = true; v.gain.value = 0;
      bron.playbackRate.value = this.hoog(l, spanning);
      bron.connect(v).connect(this.dof); bron.start(); this.snaar = { bron, v };
    }
    this.snaar.bron.playbackRate.setTargetAtTime(this.hoog(l, spanning), this.nu, .03);
    this.snaar.v.gain.setTargetAtTime(.04 + spanning * .34, this.nu, .04);
  },
  hoog(l, spanning) { return 2 ** (l.veer.octaaf / 12 - 1.4 + spanning * 2.2); },

  // Loslaten: de toon schiet in een ruk naar beneden, zoals een snaar die springt
  schiet(l, spanning) {
    const s = this.snaar, t = this.nu; if (!s) return; this.snaar = null;
    s.bron.playbackRate.cancelScheduledValues(t); s.bron.playbackRate.setValueAtTime(this.hoog(l, spanning), t);
    s.bron.playbackRate.exponentialRampToValueAtTime(this.hoog(l, 0) / 3, t + .16);
    s.v.gain.cancelScheduledValues(t); s.v.gain.setValueAtTime(.1 + spanning * .4, t); s.v.gain.exponentialRampToValueAtTime(.001, t + .2);
    s.bron.stop(t + .22);
  },

  // Tijdelijke klank tot de echte opname er is. Grondtoon: la, 220 Hz.
  tijdelijk(soort) {
    const hz = this.ctx.sampleRate, n = hz * 4, buffer = this.ctx.createBuffer(1, n, hz), d = buffer.getChannelData(0);
    // aantal boventonen, welke (1 = alle, 2 = enkel oneven), en hoeveel geschuur
    const [aantal, sprong, ruis] = { rond: [5, 1, .02], recht: [11, 2, .05], hoek: [16, 1, .16] }[soort];
    let vorige = 0;
    for (let i = 0; i < n; i++) {
      let w = 0;
      for (let k = 0, h = 1; k < aantal; k++, h += sprong) w += Math.sin(2 * Math.PI * 220 * h * i / hz) / h;
      vorige = vorige * .5 + (Math.random() * 2 - 1) * .5;
      d[i] = w * .4 + vorige * ruis;
    }
    return buffer;
  },
};
