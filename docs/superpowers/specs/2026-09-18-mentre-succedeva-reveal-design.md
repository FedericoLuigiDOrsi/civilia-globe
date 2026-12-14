# "Mentre succedeva X" — reveal della simultaneità da un Evento

> Brainstorming con Federico, 2026-09-18. Nuova feature: una lente narrativa che parte da un Evento (non dallo scrub libero) e rivela cosa coesisteva altrove nel mondo in quell'istante esatto.

## Problema / motivazione

Civilia oggi produce la vertigine ("tutti vivevano insieme e nessuno lo sapeva", PRODUCT.md) solo per chi scorre il tempo a caso e nota una coincidenza. Non c'è un modo di **partire da un momento che già conosci** (una battaglia, una fondazione — un Evento di `iconic_moments.json`) e farti mostrare esplicitamente tutto ciò che esisteva altrove in quell'istante. Il flusso oggi è: click su un Evento → drawer con titolo/anno/descrizione, punto. Nessun collegamento tra "questo evento" e "il resto del mondo in quel momento".

## Scope

- Solo **Eventi** (hanno `lat`/`lng`/`year` già pronti nel dataset). I Territori restano fuori: non hanno una lat/lng diretta, e la cornice "mentre succedeva X" nasce dall'evento come ancora, non dal territorio.
- Nessun nuovo dato. Riusa `iconic_moments.json` così com'è.
- Nessun punto d'accesso curato/menu di istanti selezionabili (scartato in fase di scoping: gli eventi sono già cliccabili entro 140 anni dal loro anno esatto — `EVENT_WINDOW` in `lib/eventsSource.js` — quindi la scoperta scrubando normalmente è già abbastanza organica; aggiungere un menu sarebbe scope creep rispetto a YAGNI).

## Esperienza

Un nuovo bottone nel drawer di un Evento, sotto la descrizione:

> **Guarda cosa coesisteva ↗**

(stile visivo che riusa `.drawer-link`, il link Wikipedia già esistente — non un nuovo pattern)

Al click parte una coreografia di quattro cose in parallelo, pensata per finire entro ~1.2s:

1. **Drawer** si chiude immediatamente.
2. **Camera** (`globeRef.current.pointOfView`, 1200ms) — si allontana e si ricentra su lat/lng dell'evento, altitudine larga (2.6, stessa scala dell'establishing shot d'apertura) così l'intero emisfero è visibile, non solo il punto dell'evento.
3. **Anno** — salta immediato al valore esatto dell'evento (stesso comportamento dei bottoni step: il numero non anima, i poligoni sì).
4. **Territori** — crossfade a 700ms (contro i 500ms standard dei salti discreti): leggermente più lento, più cerimoniale.
5. **Impulso di luce** — overlay radiale dorato (`--gold-glow`, lo stesso del filo d'oro) centrato sullo schermo, sale e ricade in 900ms. Puro CSS, non tocca il rendering three.js dei poligoni.

Per tutta la durata della coreografia (1200ms) il telecomando resta forzatamente nascosto, anche se il puntatore ci sta sopra: nel momento clou "il globo è protagonista, la UI si fa da parte" (Design Principle #2, PRODUCT.md) vale più della disponibilità immediata dei controlli. Il contatore territori (`year-count`) **non** si nasconde: è contenuto dichiarato eterno per il Duo Concilio del 2026-09-18, non un controllo.

Se l'utente tocca o trascina il globo durante la coreografia, l'occultamento del telecomando si interrompe subito invece di aspettare il timer — non deve mai sentirsi bloccato senza controlli per volere di un'animazione.

## Design tecnico

**File toccati**: `components/CivilGlobe.jsx` (orchestrazione, stato, costanti), `components/EntityDrawer.jsx` (bottone + prop), `app/globals.css` (overlay dell'impulso + stile bottone).

**Costanti nuove** (vicino ad `AUTO_DRIFT_YEARS_PER_SEC` in `CivilGlobe.jsx`):
```js
const REVEAL_CAMERA_MS = 1200;
const REVEAL_POLY_MS = 700;
const REVEAL_ALTITUDE = 2.6; // stessa scala dell'establishing shot d'apertura
```
(il timing dell'impulso di luce, 900ms, vive solo nel `@keyframes` CSS sotto — non serve una costante JS per un valore che nessun codice JS legge)

**Stato nuovo**: `const [revealing, setRevealing] = useState(false);` + `const revealTimerRef = useRef(0);`

**Orchestrazione**:
```js
const onRevealMoment = useCallback((ev) => {
  closeDrawer();
  stopAutoDrift();
  setPolyTransitionMs(REVEAL_POLY_MS);
  setRevealing(true);
  globeRef.current?.pointOfView({ lat: ev.lat, lng: ev.lng, altitude: REVEAL_ALTITUDE }, REVEAL_CAMERA_MS);
  applyYear(ev.year);
  clearTimeout(revealTimerRef.current);
  revealTimerRef.current = setTimeout(() => setRevealing(false), REVEAL_CAMERA_MS);
}, [closeDrawer, stopAutoDrift, applyYear]);
```

**Visibilità telecomando**: `remoteVisible` diventa `!revealing && (isTouch ? touchRemoteVisible : pointerOnStage)`.

**Interruzione da tocco**: in `onPointerDown` (stage), in testa alla funzione: se `revealing` è vero, `setRevealing(false)` prima di qualunque altra cosa — il tocco dell'utente prevale sempre sulla coreografia programmata.

**Impulso di luce**: `<div className="reveal-pulse" />` renderizzato solo quando `revealing` è vero. CSS puro:
```css
.reveal-pulse {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 50% 50%, var(--gold-glow) 0%, transparent 60%);
  opacity: 0;
  animation: reveal-pulse-anim 900ms ease-out forwards;
}
@keyframes reveal-pulse-anim {
  0% { opacity: 0; }
  30% { opacity: 0.22; }
  100% { opacity: 0; }
}
```
Rispetta `prefers-reduced-motion` (costante di modulo `REDUCED_MOTION` già esistente): se attivo, l'overlay non si monta affatto. Camera e salto d'anno restano invariati — non è una policy nuova, altre transizioni dell'app oggi non hanno questo riguardo, quindi non alzo lo standard solo per questa feature.

**Bottone nel drawer** (`EntityDrawer.jsx`): nuova prop `onRevealMoment`, passata da `CivilGlobe.jsx`. Renderizzato solo nel ramo `event` (mai nel ramo `territory`), sotto `drawer-desc`:
```jsx
{event && onRevealMoment && (
  <button className="drawer-reveal" onClick={() => onRevealMoment(event)}>
    Guarda cosa coesisteva ↗
  </button>
)}
```

**Cleanup**: `clearTimeout(revealTimerRef.current)` aggiunto all'effetto di unmount esistente (lo stesso che già cancella `rafRef`/`autoDriftRafRef`/`trailingRef`).

## Edge case

- **Re-click su un altro evento durante la coreografia**: `clearTimeout` + nuovo `setTimeout` ripartono puliti, nessun guard speciale — l'ultimo click vince, come ci si aspetta.
- **`globeRef.current` nullo**: `?.` difensivo, stesso pattern già usato altrove nel file.
- **Evento senza lat/lng**: non può succedere — `loadEvents()` filtra già `typeof e.lat === 'number'` al caricamento (`lib/eventsSource.js`).
- **Reduced motion**: pulse soppresso, resto invariato (vedi sopra).

## Testing / verifica

Nessun nuovo dato, quindi nessun test sul data layer. Verifica manuale nel Browser pane:
1. Scrub fino a trovare un marcatore Evento in modalità 'view', click → drawer con il nuovo bottone.
2. Click sul bottone → verificare in sequenza: drawer chiuso, camera in movimento, anno scattato subito, poligoni in crossfade (~700ms), impulso dorato che sale e ricade, telecomando assente anche con mouse sopra il globo per tutta la durata.
3. Interrompere con un drag a metà coreografia → telecomando deve ricomparire subito, non aspettare il timer.
4. Emulare `prefers-reduced-motion: reduce` → impulso di luce assente, resto della coreografia identico.
5. Su touch: dopo il reveal, verificare che il comportamento di auto-hide del telecomando (2.8s, vedi commit `4d0fdaa`) riprenda normalmente.
6. `npm run lint` e `npm run build` (con dev server fermo, per evitare la corruzione di cache `.next` già vista più volte stanotte).

## Follow-up non in scope

- Punto d'accesso curato (lista/menu di istanti) — scartato per YAGNI, vedi Scope. Riconsiderare solo se la scoperta organica via scrub si rivela troppo rara nell'uso reale.
- Estensione ai Territori (richiederebbe calcolare un centroide dal poligono GeoJSON, non presente oggi) — non richiesta, non progettata.
