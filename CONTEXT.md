# Civilia

Motore storico interattivo: un globo 3D dove il tempo si scorre e i confini politici sincronici di tutte le entità coesistenti in quell'istante appaiono insieme, invece di essere raccontati popolo per popolo.

## Language

**Territorio**:
Poligono Cliopatria che rappresenta l'estensione di un'entità politica in un bucket temporale — porta solo `name`, `fromYear`, `toYear`, `wiki` (titolo della voce Wikipedia corrispondente). Nessuna descrizione o metadato proprio.
_Avoid_: Entità, Stato, Paese (termini del vecchio schema Supabase pre-rewrite, che portava anche `leader`/`capital`/`description` — dati non più presenti nel dataset Cliopatria)

**Evento**:
Un momento storico curato a mano in `iconic_moments.json` — anno, titolo, emoji, descrizione, tipo, coordinate. Ha già un testo descrittivo proprio, a differenza del Territorio.
_Avoid_: Iconic moment, historical_event (nomi di tabella/file legacy, non il concetto)

**Evento featured**:
Un Evento di categoria `wonder`: sul globo diventa una colonna più alta con etichetta 3D invece del semplice punto, quando l'intensità supera soglia.
_Avoid_: Meraviglia (traduzione letterale non usata nel codice)

**Monumento permanente**:
Un Evento featured promosso a geometria 3D dedicata e persistente oltre la propria finestra temporale — non sorge e cala come gli altri Eventi, resta visibile una volta superato il suo anno. Oggi esiste un solo caso: la Grande Piramide di Giza, riconosciuta per titolo esatto.
_Avoid_: Monumento (generico, usato nel dossier iniziale anche per gli Eventi featured comuni — vedi ambiguità)

## Relationships

- Un **Territorio** appartiene a un solo bucket temporale, ma la stessa entità storica (per nome) può comparire in più bucket successivi con colore stabile
- Un **Evento** è indipendente dai Territori — nessuna relazione nel dataset attuale (l'`entity_id` che li collegava nello schema Supabase è stato tolto in ingest)
- Un **Monumento permanente** è un sottoinsieme degli Eventi featured, che sono un sottoinsieme degli Eventi

## Example dialogue

> **Federico:** "Quando clicco un'entità del globo, cosa mostro?"
> **Claude:** "Intendi il Territorio — nome, intervallo di anni, link a Wikipedia. Non c'è descrizione propria: quella esiste solo per gli Eventi."
> **Federico:** "E se clicco Giza?"
> **Claude:** "Giza è un Evento featured promosso a Monumento permanente: stessa scheda degli altri Eventi (emoji, titolo, anno, descrizione), non quella del Territorio."

## Flagged ambiguities

- "Entità" ricorre nella memoria di sessione e nei doc pre-rewrite (schema Supabase `entities`) per indicare quello che oggi chiamiamo **Territorio** — ma lo schema vecchio portava leader/capitale/descrizione propri, dati che Cliopatria non fornisce. Risolto: si chiama **Territorio** ed è strutturalmente più povero del vecchio concetto di Entità; non riportare quel nome senza controllare a quale modello dati ci si riferisce.
- "Monumento" nel dossier iniziale indicava indistintamente gli Eventi featured e il caso speciale Giza. Risolto: Giza è un **Monumento permanente**, categoria specifica dentro gli Eventi featured — non un concetto a parte dal modello eventi.
