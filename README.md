# Orphans

Fragments of lost type. Een site over letters van zaken die er niet meer zijn: bakkers, cafés, zeeppoeder, meubels. De zaak is weg, de letters hangen er nog.

Minor Webdesign, Never Finished, LUCA Gent, 2026-2027. Elke les komt er één editie bij.

## De edities

| | Les | Wat je ziet |
|---|---|---|
| 1 | scherm | Elke minuut een andere letter, opgebouwd uit oude drukletters. |
| 2 | beeld | Oude gevels, opgebouwd uit symbolen en stukken letter. De diepte is geschat uit één foto. |
| 3 | schermen | De laptop toont het opschrift zoals het was, de telefoon wat er nu van overblijft. |
| 4 | handeling | Trek een letter uit als een elastiek en laat los. |
| 5 | tijd | Scroll door bakkerijen, van 1917 tot 2026. |

## Waar staat wat

- `index.html`: de intro en het menu. De code staat in `intro/`.
- `intro/instellingen.js`: naam, ondertitel, kleuren en de links van het menu. Een nieuwe editie is hier één regel.
- `style.css`: de stijl van de hele site, met een stuk per editie.
- `edities/01.html`, `02.html`, ...: één pagina per editie. De map ernaast (`edities/01/`) bevat de gegevens: lijsten, kleuren, opschriften.
- `nachtrit/`: een easter egg, los van de edities, met eigen stijl en code. De ingang zit verstopt in het menu.
- `beeld/`, `letters/`, `geluid/`: foto's, lettertypes en opnames.

Lokaal bekijken: gebruik een lokale server, zoals Live Server in VS Code. Dubbelklikken op een bestand werkt niet voor edities 2 en 3, omdat de browser de foto's dan niet mag inlezen.

## Editie 3: twee toestellen

Klik op de laptop op "Verbind je telefoon" en scan de code. De toestellen praten daarna rechtstreeks met elkaar (WebRTC). [PeerJS](https://peerjs.com) brengt ze samen, zonder account of sleutel. Zonder verbinding werken beide schermen ook apart.

## Bronnen

- **Intro en editie 2:** foto's van de Beeldbank Onroerend Erfgoed, CC BY 4.0, bewerkt. Maker en nummer staan per foto in `edities/02/fotos.js`, die van de intro onderaan op `index.html`. Diepte geschat met Depth Anything V2 (Small).
- **Editie 3:** muurtexturen van [Poly Haven](https://polyhaven.com), CC0. De weerspiegeling in de tegels: Beeldbank Onroerend Erfgoed, CC BY 4.0, vervaagd. De opschriften zijn hertekend naar foto's.
- **Editie 5:** Het Utrechts Archief, Stadsarchief Amsterdam en Wikimedia Commons, bijgesneden. Maker, licentie en link staan per foto in `edities/05/fotos.js`. De foto uit 2021 (Jean Housen) valt onder CC BY-SA 4.0, ook in deze versie.
- **Nachtrit:** twaalf gevels van de Beeldbank Onroerend Erfgoed, CC BY 4.0, rechtgetrokken, bijgewerkt en teruggebracht tot 256 kleuren. Maker en nummer staan per foto in `nachtrit/nachtrit.js` en onder "Bronnen" in het spel.
- **Lettertypes:** vrije lettertypes, SIL Open Font License, zie `letters/LICENTIES.txt`.
- **Code van anderen:** PeerJS en qrcode-generator, allebei MIT, in `edities/03/extern/`.

De code is gemaakt met hulp van Claude.
