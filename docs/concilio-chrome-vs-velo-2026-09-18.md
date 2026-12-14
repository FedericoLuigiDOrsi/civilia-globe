# Duo Concilio — Chrome vs velo (Watts vs Girard) — 2026-09-18

> Convocato per risolvere il punto lasciato aperto dal Concilio estetica (docs/concilio-estetica-2026-09-18.md): Watts voleva il chrome ambientale (contatore, hint, telecomando) sparire dopo inattività, Girard voleva tenerlo sempre visibile perché non clonabile da un competitor. Duo mode, 3 round, Chairman Opus (single-provider fallback).

## Duo Verdict

### Problem
Su Civilia — il contatore ambientale "N territori coesistono", l'hint di modalità e il telecomando devono dissolversi dopo ~2s di inattività per lasciare il globo pulito, o restare sempre visibili perché sono l'unica parte non clonabile da Google Earth / NASA Blue Marble, e nasconderli negli 8 secondi in cui il visitatore decide se restare sarebbe autolesionista?

### The Dialectic
**Watts** (dissoluzione della prospettiva — smontare la categoria invece di risolvere il dilemma dentro di essa) vs **Girard** (desiderio mimetico — chi è il modello che detta il gesto, e cosa il gesto confessa)

### Chairman
La domanda conteneva il proprio errore: trattava "chrome" come un oggetto unico da tenere o buttare. Entrambi i membri, per strade diverse, hanno rifiutato il bundle — Watts nominando esplicitamente il proprio raggruppamento come "complessità auto-generata", Girard mostrando che dei tre elementi solo uno è mimetico. Una volta smontato, il dilemma sparisce: non c'è un trade-off fra pulizia e difendibilità, ci sono tre oggetti con tre destini diversi.

Sulla validità, non sulla convergenza. Il contatore vince, ma **non per la ragione che Watts aveva dato**. Verificato il commit 8e0ae91: `stopAutoDrift()` è invocato su `onPointerDown` e su ogni scrub del telecomando, e non viene mai riavviato — parte solo dall'effetto di mount. La deriva è un'apertura, non un moto perpetuo. Al secondo 8 il contatore è quasi sempre fermo. La motivazione di Watts ("è il quadrante della macchina mentre è in moto") è smentita dal codice; la sua conclusione sopravvive solo perché Girard le ha fornito un'altra gamba: il contatore è l'unico dei tre a innescare confronto ("il mio paese contro il tuo"), ed è quindi contenuto, non controllo.

Sull'hint di modalità entrambi hanno ritrattato la propria posizione R1 — Watts è arrivato primo (un'etichetta che spiega come si interagisce è la confessione che l'interazione non è leggibile), Girard (che l'aveva difesa come "segnale di appartenenza") ha ammesso l'errore. Va cancellato, non nascosto né reso one-shot.

Sul telecomando: Watts ha ceduto sul meccanismo (0.35 non è silenzio, è un sussurro), Girard ha vinto sull'analisi ma non ha nominato il trigger. Watts sì: **l'intenzione, non il tempo**. Un timer fa decidere al controllo quando sparire, il pointer fa decidere all'utente.

Cautela del Chairman: su desktop con mouse, "presente finché il pointer è sulla mappa" significa presente quasi sempre — il globo occupa il viewport. Il binario su intenzione è corretto come principio, ma nella pratica il telecomando non sparirà quasi mai.

### What This Means for Your Decision
Non scegliere fra pulito e difendibile — tre cose diverse in un'unica passata su `components/CivilGlobe.jsx`:

1. **Contatore** — sempre visibile, promosso tipograficamente sotto `year-big`, stessa famiglia visiva del filo d'oro. È la tesi del prodotto, non un controllo.
2. **Hint di modalità** — eliminato dal DOM. Non nascosto, non one-shot: rimosso. Se l'interazione non si capisce senza etichetta, il problema è l'interazione.
3. **Telecomando** — binario. Presente o assente, mai opacità parziale. Trigger: pointer dentro l'area del globo (e sempre presente su touch, dove non c'è hover da leggere). Nessun timer di inattività, nessun fade.

Gli 8 secondi decisivi restano pieni: filo d'oro, marcatore "sei qui", contatore — non toccati da nulla di quanto sopra.

### Watts's Position
Il bundle "chrome" è un artefatto del modo in cui la domanda è posta: tre oggetti, tre verdetti. Contatore: mai dissolvere, promuovere tipograficamente. Hint: cancellarlo, non nasconderlo. Telecomando: in R1 opacità 0.35 dopo 2s; in R3 cede il fade e adotta il binario, ma tiene ferma la cosa capita per prima — il trigger è l'intenzione, non il tempo. *Stance: binario con trigger su intenzione | Confidence: high | Dealbreaker: no*

### Girard's Position
"Dissolvi dopo 2s" è un gesto mimetico: il modello è Google Earth/Apple, l'oggetto conteso è il vuoto attorno al globo, la minimalità pulita è un asse su cui la rivalità è persa in partenza. Filo d'oro e marcatore funzionano per mediazione esterna (l'autore come figura distante). Contatore: sempre visibile perché è l'unico dei tre che innesca confronto. Hint: concessione piena. Telecomando: strumento funzionale, può sparire, ma binario — "opacità 0.35 non è discrezione, è un oggetto che segnala la propria esistenza senza dichiarare la propria funzione. Silenzio, non sussurro." *Stance: binario, mai opacità parziale | Confidence: high | Dealbreaker: no*

### Where They Agree
- Il bundle va smontato: tre elementi, tre destini.
- Contatore sempre visibile e promosso tipograficamente. Contenuto, non controllo.
- Hint di modalità eliminato del tutto.
- Telecomando binario: mai stati intermedi.
- Nessun timer fisso di inattività: il trigger è la presenza del puntatore/tocco sulla mappa.
- Nessuno dei due ha posto un dealbreaker.

### The Core Tension
Nessuna tensione residua sulle azioni. La tensione vera riguarda il fondamento: Watts difendeva il contatore come strumento (un quadrante che si muove), Girard come segno (un oggetto di confronto sociale). Il codice ha dato ragione a Girard sul fatto — la deriva si ferma al primo drag e non riparte — quindi la conclusione condivisa poggia sulla gamba di Girard. Se in futuro si riattiva una deriva continua, la risposta potrebbe cambiare.

Seconda tensione, mai nominata dai membri: su desktop il trigger "pointer sulla mappa" produrrà un telecomando quasi sempre visibile — binario concettualmente vinto ma operativamente quasi inerte.

### Concrete Next Step
1. `components/CivilGlobe.jsx` — rimuovi `<span className="year-hint">` e il ternario che lo alimenta; sposta `<span className="year-count">` subito sotto `year-big`.
2. `app/globals.css` — elimina `.year-hint`; alza `.year-count` alla stessa famiglia visiva del filo d'oro.
3. `components/TimeMachine.jsx` — visibilità binaria guidata da `pointerOnStage` (onPointerEnter/Leave sullo stage), `matchMedia('(hover: none)')` forza `true` su touch. Nessuna transition di opacità, nessun setTimeout.

### Kill Criteria
- Cancellazione hint sbagliata se: 2+ su 5 persone nuove non capiscono entro 10s che si trascina per muovere il tempo.
- Promozione contatore sbagliata se: nessun tester lo cita spontaneamente descrivendo il sito.
- Trigger su intenzione sbagliato se: il telecomando risulta visibile >95% del tempo su desktop in sessione registrata.
- Intera analisi sbagliata se: il bounce sotto 8s non si muove dopo le tre modifiche.

### Follow-Up
- Verificare se `stopAutoDrift` debba restare irreversibile — perno fattuale di questo verdetto, mai deliberato esplicitamente.
- Filo d'oro e marcatore "sei qui" dati per assodati, mai esaminati da nessuno dei due membri.
- Mobile: verdetto lascia "telecomando sempre presente" — pulizia mobile resta aperta.

---

### Session Metadata
```
schema_version: 1
mode: duo
panel_size: 2
rounds_run: 3
tools_used: yes
input_tokens_estimate: ~18k
output_tokens_estimate: ~3k
duration_seconds: ~180
provider_count: 1
fallbacks_triggered: none
```
