# Drawer dal basso per il dettaglio di Territorio/Evento

Serve un contenitore per mostrare nome+intervallo+wiki (Territorio) o emoji+titolo+anno+descrizione (Evento) al click. Abbiamo scelto un **drawer a tutta larghezza ancorato al bordo inferiore** (`components/EntityDrawer.jsx`, riscritto sui token correnti a partire dalla struttura del vecchio `_legacy_vite/src/components/EntityDrawer.jsx`), invece di una card compatta ancorata al punto cliccato.

Alternativa scartata: card/popover ancorata al click, che avrebbe evitato per costruzione la sovrapposizione con il telecomando "TimeMachine" quando si riposiziona in barra orizzontale a tutta larghezza sotto 820px. Quella sovrapposizione resta un problema aperto: per ora il drawer viene sollevato di un valore fisso stimato (`padding-bottom: 128px` sotto 820px), non misurato sul rendering reale del telecomando — da rivedere quando si affronta l'area mobile/touch.
