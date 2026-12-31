/* HET MENU: maakt voor elke editie één regel, met de gegevens uit instellingen.js */
document.title = NAAM;
document.querySelector("h1").textContent = NAAM + ". " + ONDERTITEL;
for (const [i, e] of EDITIES.entries()) {
  const li = document.createElement("li"), regel = document.createElement(e.link ? "a" : "span");
  const bol = document.createElement("i"), tekst = document.createElement("b");
  if (e.link) regel.href = e.link;
  bol.style.background = e.kleur;
  tekst.textContent = `editie ${i + 1}:${e.titel ? " " + e.titel : ""}`;
  regel.append(bol, tekst); li.append(regel);
  document.querySelector("#menu").append(li);
}
