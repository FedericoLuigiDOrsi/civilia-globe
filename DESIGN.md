---
name: Civilia
description: La macchina della simultaneità — globo 3D della storia sincronica
colors:
  bg: "#0d1526"
  ink: "#e9ecf5"
  dim: "rgba(233, 236, 245, 0.38)"
  gold: "#d4a017"
  gold-lit: "#f3c969"
  gold-glow: "rgba(243, 201, 105, 0.38)"
  cat-founding: "#4B86D6"
  cat-empire: "#CE945B"
  cat-battle: "#D75A52"
  cat-conquest: "#E2682F"
  cat-discovery: "#2EB6D2"
  cat-wonder: "#E0B852"
  cat-collapse: "#8A9298"
  cat-other: "#5FA37A"
typography:
  display:
    fontFamily: "Syne, 'Arial Black', sans-serif"
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
    textTransform: uppercase
  year-big:
    fontFamily: "Syne, 'Arial Black', sans-serif"
    fontSize: "clamp(38px, 5vw, 56px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.005em"
  label:
    fontFamily: "'Space Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "10px"
    fontWeight: 400
    letterSpacing: "0.18em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "16px"
spacing:
  xs: "6px"
  sm: "9px"
  md: "14px"
  lg: "18px"
components:
  tm-step-button:
    backgroundColor: "#ffffff0a"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 0"
    width: "36px"
    height: "30px"
  tm-mode-active:
    backgroundColor: "#d4a0172e"
    textColor: "{colors.gold-lit}"
---

# Design System: Civilia

## 1. Overview

**Creative North Star: "Il Planetario d'Autore"**

Civilia guarda il tempo dall'alto. Non è un atlante né un cruscotto: è una macchina contemplativa che fa coesistere, in un solo istante, tutti i mondi politici che la storia tiene separati nei capitoli. Il blu notte profondo è il palcoscenico, il globo è l'unico attore, l'oro è la luce della macchina stessa. Tutto il resto, controlli inclusi, vive ai margini e tace.

La direzione è lo **stupore cinematico**: globo Blue Marble illuminato (non earth-dark — rivisto 2026-09-18, la meraviglia non richiede il buio), territori su una palette curata e accessibile (non più hash-random), una voce tipografica vera — Syne per il monumento, Space Mono per il terminale — e un motion d'ingresso che fa comparire wordmark, anno e telecomando in sequenza invece che di scatto.

Il sistema rifiuta esplicitamente: l'estetica enciclopedica da **atlante didattico / Wikipedia**, il look da **dashboard / dataviz** (grafici, KPI, legende fitte), la **web-map generica** (pin, tile), e l'**HUD sci-fi / videogioco** (neon gratuiti).

**Key Characteristics:**
- Fondo blu notte profondo (#0d1526), mai nero puro né un grigio "per morbidezza".
- L'oro è l'unica voce cromatica della UI; rarità = identità.
- Il globo è protagonista assoluto; la UI è strumentazione silenziosa ai bordi.
- Flat con bagliore: profondità da luce e glow, non da ombre nette.

## 2. Colors

Fonte: Brand Board 2026-06-08, palcoscenico rivisto 2026-09-18 (`app/globals.css`). Palcoscenico blu notte illuminato con un'unica voce oro nella strumentazione; il colore vive sul globo, in due sistemi distinti — la palette curata dei territori (`lib/territoriesSource.js`) e la palette categoriale degli eventi (`--cat-*`).

### Primary
- **Oro Macchina** (`--gold`, #d4a017): l'accento del sistema. Bordi del telecomando e del drawer, lati estrusi dei territori (22% alpha), barra di progresso, stato attivo del toggle.
- **Oro Acceso** (`--gold-lit`, #f3c969): variante luminosa per il testo-chiave (anno-lettura, display del telecomando, anno nel drawer) e il contorno dei territori (32% alpha). Porta un glow (`--gold-glow`, rgba(243,201,105,0.38), come `text-shadow`).

### Secondary
- **Blu Atmosfera** (#7fa8d9): alone atmosferico del globo (`atmosphereColor` in `components/CivilGlobe.jsx`). Non è un token CSS — vive solo nella chiamata a `react-globe.gl`.

### Neutral
- **Palcoscenico** (`--bg`, #0d1526): il fondo. Blu notte profondo, non nero puro né grigio — sorregge la texture diurna Blue Marble senza spegnerla.
- **Inchiostro** (`--ink`, #e9ecf5): testo primario (wordmark, titolo drawer, anno-lettura via oro — vedi sopra).
- **Velo** (`--dim`, rgba(233,236,245,0.38)): testo secondario, hint, label — un'attenuazione dell'inchiostro stesso, non un grigio a sé. ⚠️ Verificare contrasto ≥4.5:1 sul fondo per i testi piccoli.

### Territori (globo)
Palette curata di 14 tinte desaturate (`ATLAS_PALETTE` in `lib/territoriesSource.js`, terracotta → ocra → oro spento → oliva → salvia → verde-acqua → petrolio → blu polvere → indaco → prugna → malva → rosa antico → corallo → senape), assegnata per hash stabile del nome: la stessa entità mantiene sempre lo stesso colore mentre si scorre il tempo. Sostituisce il vecchio `hsl(hash(nome), 55%, 60%)` non curato. Ridondanza non cromatica: nome + intervallo d'anni via `polygonLabel` all'hover (vedi §5).

### Eventi (globo)
Otto colori categoriali (`--cat-*` in `app/globals.css`), uno per tipo di evento — fondazione (#4B86D6), impero (#CE945B), battaglia (#D75A52), conquista (#E2682F), scoperta (#2EB6D2), meraviglia (#E0B852), collasso (#8A9298), altro (#5FA37A). L'intensità (vicinanza temporale al picco) si esprime sull'alpha, non sulla tinta.

### Named Rules
**La Regola dell'Unica Voce.** L'oro è l'unico colore della strumentazione — telecomando, drawer, progress, toggle. Nessun secondo accento entra nei controlli: la sua rarità è il punto. Il colore vive sul globo (territori, eventi), non sui controlli.

**La Regola del Palcoscenico Illuminato** (rivista 2026-09-18, vedi PRODUCT.md). Il body è #0d1526, blu notte, mai nero puro né un grigio "per morbidezza". La meraviglia silenziosa non richiede il buio: il pianeta è illuminato (Blue Marble, terminatore giorno/notte), non un globo notturno da satellitare.

## 3. Typography

Fonte: Brand Board 2026-06-08 (`app/layout.jsx`, `app/globals.css`), caricati via `next/font/google`.

**Display Font:** Syne (pesi 400–800), fallback `'Arial Black', sans-serif` — il "monumento": wordmark, cifra-anno, titoli evento nel drawer.
**UI Font:** Space Mono (pesi 400/700, con italic) — il "terminale": label, hint, coordinate, corpo del drawer. NatGeo × terminale.

**Character:** una coppia su asse di contrasto vero — un display geometrico e squadrato (Syne) contro un mono da terminale (Space Mono) — non due sans simili. Il numero-anno è il protagonista testuale e porta il peso maggiore del sistema.

### Hierarchy
- **Anno-lettura** (Syne 700, `clamp(38px, 5vw, 56px)`, lh 1, tabular-nums, oro acceso + glow): la grande lettura centrale dell'anno in basso.
- **Anno-telecomando** (Syne 700, 29px, tabular-nums, oro acceso + glow): il display dentro il telecomando.
- **Wordmark** (Syne 800, 21px, tracking 0.08em, uppercase): "CIVILIA" in alto a sinistra.
- **Label** (Space Mono 400, 10px, tracking 0.18em, uppercase, colore velo): etichette del telecomando ("Macchina del tempo"), hint, badge del drawer.

### Named Rules
**La Regola della Cifra-Monumento.** L'anno è l'elemento tipografico più importante del sistema: display Syne, il peso visivo maggiore, numeri a larghezza fissa (`tabular-nums`) perché lo scrub non faccia ballare la cifra, sempre in oro acceso con glow.

## 4. Elevation

Sistema flat: nessuna ombra strutturale sui contenuti. La profondità nasce dalla **luce** (illuminazione del globo, glow oro) e da un solo elemento sollevato, il telecomando, che galleggia sul globo con `backdrop-filter: blur(12px)` e un'ombra ambientale morbida.

### Shadow Vocabulary
- **Galleggiamento telecomando** (`box-shadow: 0 8px 40px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.02)`): unica ombra del sistema, separa il pannello dal globo.
- **Glow oro** (`text-shadow: 0 0 18px rgba(243,201,105,0.35)`): bagliore sull'anno-telecomando.

### Named Rules
**La Regola Flat-con-Bagliore.** Le superfici sono piatte; la sola profondità ammessa è quella della luce (glow, illuminazione del globo). Niente ombre nette in stile materiale 2014.

## 5. Components

### Telecomando "Macchina del Tempo" (componente firma)
Strumento di scorrimento del tempo che galleggia ai margini. Su desktop è un pannello verticale a destra; su mobile (≤820px) diventa una barra orizzontale in basso.
- **Forma:** pannello arrotondato (16px), bordo oro a ~28% alpha, fondo `rgba(10,12,20,0.72)` con blur.
- **Jog wheel:** disco SVG con tacche che ruota in continuo durante lo scrub; drag verticale o scroll scorrono il tempo.
- **Step buttons:** quattro frecce (`«` −100, `‹` −10, `›` +10, `»` +100) con l'ampiezza del salto in cifra Space Mono sempre visibile sotto la freccia — non più solo al hover (`title`), leggibile anche su touch. Target 44×44px su mobile.
- **Toggle Tempo/Vista:** due segmenti; l'attivo in oro acceso su fondo oro velato.
- **Progress:** barra sottile oro sull'arco temporale (−8000 → 2024).

### Lettura dell'Anno
- **Stile:** testo grande centrato in basso, `pointer-events: none`. È lettura, non controllo. Su desktop il display duplicato del telecomando è nascosto (2026-09-24); su mobile resta l'unica lettura, perché questo elemento a sua volta si nasconde sotto 820px.

### Wordmark / HUD
- **Stile:** "CIVILIA" + sottotitolo in alto a sinistra, `pointer-events: none`, z-index sopra il globo.

### Territori (sul globo)
- **Riempimento:** palette curata di 14 tinte (vedi Colors), assegnata per hash stabile del nome — non più casuale.
- **Lati estrusi:** oro 22% alpha. **Contorno:** oro acceso 32% alpha. **Altezza:** micro-estrusione anti z-fighting (~0.006–0.024).
- **Etichetta hover (`polygonLabel`):** nome del territorio + intervallo d'anni, stessa bolla scura Space Mono/oro-lit dei tooltip Evento — ridondanza non cromatica per chi non distingue le tinte della palette.

### Eventi (torri puntuali)
- **Colore:** una tinta per categoria (`--cat-*`, vedi Colors) — fondazione, impero, battaglia, conquista, scoperta, meraviglia, collasso, altro. L'intensità (vicinanza temporale al picco) si esprime sull'alpha, non sulla tinta.

## 6. Do's and Don'ts

### Do:
- **Do** tenere il fondo a #0d1526: blu notte, profondo, mai nero puro.
- **Do** usare l'oro (#d4a017 / #f3c969) come unica voce della UI, con parsimonia.
- **Do** trattare l'anno come cifra-monumento, con `tabular-nums`.
- **Do** lasciare il globo protagonista; i controlli stanno ai margini e tacciono.
- **Do** dare ai territori un sistema di colore curato (palette a 14 tinte) E una ridondanza non-cromatica: nome + intervallo d'anni in un'etichetta all'hover (`polygonLabel`), stesso pattern già usato per gli Eventi.

### Don't:
- **Don't** scivolare nell'estetica **atlante didattico / Wikipedia** (look enciclopedico, freddo).
- **Don't** trasformare il globo in un **dashboard / dataviz** (grafici, KPI, legende, palette a torta casuale).
- **Don't** usare estetica **HUD sci-fi / videogioco**: niente neon gratuiti, niente interfacce futuristiche urlate.
- **Don't** affidare la distinzione dei territori al solo colore: la palette curata riduce il rischio, l'etichetta al hover con nome lo chiude per chi non distingue le tinte.
- **Don't** usare grigi "per eleganza" sotto 4.5:1 sul fondo nero per i testi piccoli.
- **Don't** introdurre un secondo accento nella strumentazione: rompe la Regola dell'Unica Voce.
