/*
  DE VERBINDING tussen laptop en telefoon

  Elk scherm vertelt voortdurend zijn eigen toestand: "ik ben een telefoon, ik kijk hier, deze schilfers zijn los".
  Het andere scherm luistert en past zich aan. Er wordt niets bewaard.

    const lijn = verbind(anderen => ...)   anderen = lijst met de toestand van alle andere schermen
    lijn.zeg({ x: .5 })                    vertel iets over jezelf
    lijn.maakKamer()                       laptop: open een kamer, geeft het adres voor de telefoon terug

  Twee wegen:
  1. ?paar in het adres: de twee kaders op 03-naast-elkaar.html praten via die pagina.
  2. ?kamer=abc in het adres: twee echte toestellen praten rechtstreeks met elkaar (WebRTC).
     PeerJS brengt ze samen. Dat is gratis, zonder account en zonder sleutel. De laptop verzint een
     toevallige kamernaam, de telefoon leest die uit de gescande code.

  Lukt het niet, dan werkt elk scherm gewoon alleen verder.
*/
const VOORVOEGSEL = "orphans-03-";       // zo botst onze kamernaam niet met die van andere sites

function verbind(hoor) {
  const adres = new URLSearchParams(location.search);
  const ik = {}, ikBen = Math.random().toString(36).slice(2);
  const anderen = new Map();             // wie er is, wat die laatst vertelde, en wanneer
  let stuur = () => {};

  // Wie 4 seconden niets zei, is weg
  const meld = () => {
    for (const [wie, a] of anderen) if (performance.now() - a.tijd > 4000) anderen.delete(wie);
    hoor([...anderen].map(([wie, a]) => ({ ...a.staat, wie })));
  };
  const ontvang = (bericht) => {
    if (!bericht || !bericht.toenennu || bericht.toenennu === ikBen || typeof bericht.staat !== "object") return;
    anderen.set(bericht.toenennu, { staat: bericht.staat, tijd: performance.now() });
    meld();
  };
  const hartslag = () => setInterval(() => { stuur(); meld(); }, 1000);

  /* ---------- Weg 1: twee kaders op één pagina ---------- */
  if (adres.has("paar")) {
    stuur = () => parent.postMessage({ toenennu: ikBen, staat: ik }, "*");
    addEventListener("message", (e) => { if (e.source === parent) ontvang(e.data); });
    hartslag();
  }

  /* ---------- Weg 2: twee toestellen ---------- */
  const lijnen = new Set();              // de open lijnen naar andere toestellen
  function neemOp(lijn) {
    lijn.on("open", () => { lijnen.add(lijn); stuur(); });
    lijn.on("data", ontvang);
    lijn.on("close", () => lijnen.delete(lijn));
  }
  // Opent PeerJS, en wacht tot dit toestel bereikbaar is onder deze naam
  async function open(naam) {
    await laadScript("03/extern/peerjs.min.js");
    const peer = new Peer(naam);
    await new Promise((goed, fout) => { peer.on("open", goed); peer.on("error", fout); setTimeout(() => fout(Error("Geen antwoord")), 10000); });
    peer.on("disconnected", () => { if (!peer.destroyed) peer.reconnect(); });
    // Hoogstens één bericht per beeldje, ook als je muis sneller is
    let gepland = false;
    stuur = () => {
      if (gepland) return; gepland = true;
      setTimeout(() => { gepland = false; for (const l of lijnen) if (l.open) l.send({ toenennu: ikBen, staat: { ...ik } }); }, 16);
    };
    hartslag();
    return peer;
  }

  // De telefoon: bel naar de kamer uit het adres, en bel opnieuw als de lijn wegvalt
  if (adres.has("kamer")) {
    open().then((peer) => {
      const bel = () => { if (!lijnen.size && !peer.disconnected) neemOp(peer.connect(VOORVOEGSEL + adres.get("kamer"))); };
      bel(); setInterval(bel, 5000);
    }).catch((fout) => console.warn("Geen verbinding:", fout.message));
  }

  let kamer = null;
  return {
    zeg(nieuws) { Object.assign(ik, nieuws); stuur(); },
    // De laptop: open een kamer en wacht op telefoons
    maakKamer() {
      return kamer ||= (async () => {
        const naam = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => n.toString(16).padStart(2, "0")).join("");
        (await open(VOORVOEGSEL + naam)).on("connection", neemOp);
        return location.origin + location.pathname + "?kamer=" + naam;
      })().catch((fout) => { kamer = null; throw fout; });
    },
  };
}

function laadScript(adres) {
  return new Promise((goed, fout) => {
    const s = document.createElement("script"); s.src = adres; s.onload = goed;
    s.onerror = () => fout(Error("Bestand ontbreekt: " + adres)); document.head.append(s);
  });
}
