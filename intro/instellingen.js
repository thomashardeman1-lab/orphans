/*
  Alles wat je zelf wil veranderen, staat hier.
*/
const NAAM = "Orphans";                         // de naam van de site
const ONDERTITEL = "Fragments of lost type";    // de regel eronder
const GRAIN = 0.55;                             // hoe sterk de korrel op de foto's is: 0 = geen, 1 = heel veel

// Vijf edities: elke editie heeft een kleur, en in de intro een stukje gevel in die kleur.
// titel = het woord achter de dubbele punt (uit de briefing van die les). link = "" betekent: nog niet verschenen.
const EDITIES = [
  { kleur: "#3f4430", stukje: "beeld/intro/vigor-r.jpg",   titel: "scherm", link: "edities/01.html" },
  { kleur: "#5a6e84", stukje: "beeld/intro/byrrh-vin.jpg", titel: "beeld", link: "edities/02.html" },
  { kleur: "#dde074", stukje: "beeld/intro/meubels-s.jpg", titel: "schermen", link: "edities/03.html" },
  { kleur: "#439745", stukje: "beeld/intro/byrrh-rh.jpg",  titel: "handeling", link: "edities/04.html" },
  { kleur: "#9d3322", stukje: "beeld/intro/byrrh-b.jpg",   titel: "tijd", link: "edities/05.html" },
];
