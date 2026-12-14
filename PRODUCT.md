# Product

## Register

brand

## Users

Curiosi di storia e visitatori web che incappano in Civilia senza un compito preciso: esplorano per meraviglia, non per studiare. Secondo pubblico: dev e collaboratori potenziali (il progetto è open source, showcase di craft). Contesto d'uso: sessione esplorativa libera, desktop e mobile, spesso condivisa via link.

## Product Purpose

Civilia è la "macchina della simultaneità": cambia l'unità-base della storia da *popolo* a *istante*. Scorrendo il tempo si vedono i confini politici di tutte le entità coesistenti a quell'anno, estrusi su un globo 3D. Il motore emotivo è lo stupore della contemporaneità: "non sapevo che questi accadessero insieme". Successo = la persona resta a scorrere il tempo e prova quel wow almeno una volta.

## Brand Personality

Cinematico, sincronico, artigianale. Voce contemplativa e precisa, mai didattica. Il tono è quello di un planetario d'autore, non di un manuale. Emozione bersaglio: meraviglia silenziosa, la sensazione di guardare il tempo dall'alto.

**Disciplina della reticenza** (fissata 2026-09-17, dopo il Concilio su direzione/tono — vedi `docs/concilio-direzione-2026-09-17.md`): la contemplazione non è vaghezza, è trattenersi con criterio. La macchina sa e non racconta — un'anomalia per sessione, mai una didascalia continua. Quando un dato è congettura (un confine a -3400, un assemblaggio simbolico su una bandiera), il tono lo ammette invece di renderlo con la stessa nitidezza di ciò che è documentato: l'onestà epistemica è parte del tono, non un dettaglio tecnico a parte.

**Palcoscenico illuminato, non notturno** (rivisto 2026-09-18): il buio quasi totale del globo e dello sfondo era una scelta di brand precedente, non un difetto — ma Federico l'ha rivista dal vivo confrontando varianti reali: il pianeta ora usa una texture diurna reale (Blue Marble: oceani, nuvole, terminatore giorno/notte) e lo sfondo è un blu notte (#0d1526, non più #03040a). La meraviglia silenziosa non richiede il buio — un pianeta illuminato resta cinematico se la luce ha dramma (il terminatore, non un flat-light da satellitare), motivo per cui "Earth Day" è stato scartato a favore di "Blue Marble" nello stesso confronto.

Test di verifica per ogni nuova feature — **la vertigine**: nei primi tre secondi, chi trascina il tempo per la prima volta deve sentire "tutti vivevano insieme e nessuno lo sapeva", non "che mappa interessante". Se una feature comunica quella sensazione mostrando (ritmo, silenzio, un indugio di mezzo secondo su una coesistenza rara) supera il test; se la comunica *dicendola* (una didascalia, un banner, un "lo sapevi che") non passa, indipendentemente da quanto sia vera l'informazione — il tempo editorializza col ritmo, mai col testo.

## Anti-references

- **Atlante didattico / Wikipedia**: niente look enciclopedico, freddo, da manuale scolastico.
- **Dashboard / dataviz tool**: non un cruscotto con grafici, KPI, legende fitte.
- **Mappa Google generica**: niente pin, tile, web-map standard.
- **Game / sci-fi HUD**: niente estetica videogioco, interfacce futuristiche esagerate, neon gratuiti.

## Design Principles

1. **Stupore prima di informazione.** Quando wow e leggibilità competono, vince il wow; l'informazione arriva dopo che la meraviglia ha agganciato.
2. **Il globo è il protagonista, la UI si fa da parte.** I controlli sono strumenti silenziosi attorno alla scena, mai il centro dell'attenzione.
3. **Il tempo è materia, non un cursore.** Lo scrub temporale è il cuore dell'esperienza: deve avere peso, inerzia, conseguenze visibili.
4. **Craft visibile.** È uno showcase: ogni dettaglio (luce, bordo, transizione, kerning) deve reggere lo sguardo ravvicinato.
5. **Leggibilità senza freddezza.** Chiarezza sì, ma calda e cinematica: distinguere gli stati non deve trasformare il globo in un grafico a torta.

## Accessibility & Inclusion

- **Color blindness è un rischio strutturale**: oggi i colori degli stati derivano da hash del nome → hue casuali, entità adiacenti possono avere tinte indistinguibili (anche per chi vede bene, peggio per deuteranopia/protanopia). Serve un sistema di colore curato e una ridondanza non-cromatica (bordo, etichetta, pattern).
- **Reduced motion**: ogni futura animazione d'ingresso o transizione temporale deve avere alternativa `prefers-reduced-motion` (crossfade o stato istantaneo).
- Contrasto del testo HUD/telecomando ≥4.5:1 sullo sfondo (l'oro #f3c969 su #0d1526 regge, 11.6:1 — verificato 2026-09-18 dopo lo schiarimento del palcoscenico; i grigi `--dim` reggono a ~5.7:1).
- Target touch ≥44px sui controlli mobile.
