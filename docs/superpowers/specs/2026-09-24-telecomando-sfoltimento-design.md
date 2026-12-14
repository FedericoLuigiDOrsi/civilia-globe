# Telecomando — sfoltimento del pannello

> Brainstorming con Federico, 2026-09-24. Federico: "il telecomando mi fa cagare" — nessun elemento specifico, il vibe generale. Companion visivo (3+2 opzioni) → scelta D.

## Problema / motivazione

Il Concilio estetica del 2026-09-18 (`docs/concilio-estetica-2026-09-18.md`) aveva già Jobs a segnalarlo — *"il telecomando è tre metafore di controllo per un compito solo"* — rimandato non respinto, in attesa di osservazione utente. Oggi Federico arriva alla stessa conclusione da solo. Il pannello impila 7 elementi (label, display anno, jog wheel, 4 step button, progress bar, toggle Tempo/Vista, hint testuale) per controllare una sola variabile (l'anno) — legge come cruscotto, non come "strumentazione silenziosa ai margini" (DESIGN.md).

Un primo giro di bozzetti (3 opzioni, tutte senza jog wheel) è stato respinto: la rotella era sparita per una svista di chi scrive, non per una scelta — Federico ci tiene ("la rotellina mi piaceva"). Secondo giro, due opzioni con la rotella riportata: D (sfoltimento minimo) è quella scelta.

## Scope

Taglio conservativo, non redesign. Restano **identici**: jog wheel (forma, tacche, hub, indice), i 4 step button (con le cifre 10/100 aggiunte nella sessione di stamattina), la barra di progresso/filo d'oro (posizione, life-thread, you-are-here), il toggle Tempo/Vista, la forma del pannello (bordo oro ~28% alpha, `rgba(10,12,20,.72)` blur, radius 16px).

Rimossi, i tre elementi che sono solo testo esplicativo, non controllo:
1. **Label "Macchina del tempo"** (`.tm-label`) — nome dello strumento, non serve a usarlo.
2. **Display anno nel pannello su desktop** (`.tm-display`) — duplicato della lettura grande sotto il globo (`.year-readout`); DESIGN.md lo segnalava già come debito (⚠️ "Ridondante col display del telecomando **su desktop**"). Su mobile (≤820px) `.year-readout` si nasconde del tutto e `.tm-display` diventa l'unica lettura dell'anno rimasta (promossa a riga piena in cima alla barra, `order:1`) — lì resta, invariato. L'elemento JSX non si rimuove: si nasconde solo sopra 820px.
3. **Hint di modalità** (`.tm-mode-hint`, "trascina il globo → scorri il tempo"/"...ruota la Terra") — stessa categoria già eliminata altrove dal Duo Concilio Watts/Girard il 18/09 ("un'etichetta che spiega come si interagisce è la confessione che l'interazione non è leggibile"), sopravvissuta qui per svista.

Fuori scope: qualunque ridisegno visivo di rotella/step/toggle/thread, riposizionamento del pannello, rimozione del toggle o della thread (entrambi hanno un lavoro unico — vedi Concilio 18/09, "gli unici asset non clonabili").

## Design tecnico

**File toccati**: `components/TimeMachine.jsx` (rimuove 2 blocchi JSX — label e hint; `.tm-display` e la funzione `formatYear` che lo alimenta **restano**, invariati), `app/globals.css` (rimuove le regole `.tm-label`/`.tm-mode-hint` ora morte; aggiunge `display:none` di base a `.tm-display`, così il breakpoint mobile esistente che la riaccende resta l'unica sorgente di verità), `DESIGN.md` (chiude il debito "Ridondante col display del telecomando su desktop" già segnato in §5 Components — ora è letteralmente vero: non è più visibile lì).

Nessuno stato, nessuna prop, nessuna costante nuova — è quasi solo una rimozione. Il pannello (`flex-direction: column; gap: ...`) si accorcia da solo quando i figli calano; su mobile il conteggio delle righe della barra in basso non cambia (`.tm-display` c'era e resta, `.tm-label`/`.tm-jog`/`.tm-mode-hint` erano già `display:none` lì).

## Verifica

Browser pane: prima/dopo screenshot del pannello **desktop** (jog/step/thread/toggle invariati a occhio, label/display/hint spariti). Poi viewport mobile (375px, resize_window preset "mobile"): la barra in basso deve restare **identica a prima** — stesso anno leggibile in cima, stessi 4 step, stesso toggle. Questo è il controllo critico: se `.tm-display` sparisse anche lì sarebbe un regresso, non il taglio voluto.
