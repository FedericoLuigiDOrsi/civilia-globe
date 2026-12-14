# Click su Territorio/Evento attivo solo in modalità "view"

Il drag verticale su tutto il viewport è il gesto di scrub del tempo. In modalità `time`, `onPointerDown` (in `CivilGlobe.jsx`) chiama `setPointerCapture` sul div che avvolge il canvas al primo tocco, intercettando ogni pointer event successivo finché non si rilascia — il canvas di `react-globe.gl` sotto non riceve mai il proprio evento nativo, quindi il suo hit-testing interno (`onPolygonClick`/`onPointClick`) non può scattare in quella modalità.

Abbiamo scelto di attivare il click su Territori ed Eventi **solo in modalità `view`**, dove `onPointerDown` fa `return` subito e lascia il canvas libero di gestire il proprio raycasting. Alternativa scartata: costruire una disambiguazione tap-vs-drag (soglia di distanza/durata) anche per la modalità `time` — rimandata perché è un lavoro a sé, non necessario per sbloccare l'interazione stasera.

**Conseguenza:** mentre si scorre il tempo non si può cliccare al volo; bisogna passare a `view` per ispezionare un territorio o un evento.
