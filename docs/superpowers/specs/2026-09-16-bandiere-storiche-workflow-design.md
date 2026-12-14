# Bandiere storiche evolutive — test di orchestrazione Workflow

**Data:** 2026-09-16
**Stato:** Approvato — in esecuzione

## Contesto

Federico vuole due cose collegate ma distinte:

1. Un'espansione feature di Civilia: bandiere/stendardi che cambiano stile nel tempo per lo stesso territorio (stendardi antichi/medievali vs bandiere nazionali moderne), oltre a monumenti mondiali ed eventi naturali — filoni futuri, non in scope qui.
2. Un esperimento di metodo: capire quanto rende l'orchestrazione multi-agente in cloud (tool `Workflow` di Claude Code) su un compito reale, come primo passo verso un piano più ampio che include anche la delega end-to-end di produzione a ChatGPT (valutazione futura, non in scope qui).

Questo documento copre solo il test concreto scelto per (2), usando (1) come caso di prova: generare un dataset di bandiere/stendardi per la linea storica **Roma → Italia** attraverso 4 epoche.

Verificato prima di partire: i territori di Civilia oggi sono file GeoJSON statici (Cliopatria) senza campo bandiera/stendardo; non esiste un'API che copra epoche pre-moderne (`apiverve/countryflags-api`, valutata, copre solo bandiere nazionali correnti dietro API key). Le epoche antica/medievale/moderna sono ricostruzione storica da ricerca, non dati recuperabili da un servizio esistente.

## Obiettivo del test

Giudicare la qualità e il livello di dettaglio che Workflow produce su un compito che richiede sia ricerca storica sia design visivo, prima di decidere se e come usarlo per il resto della roadmap di Civilia.

## Scope

**Dentro:**
- Dataset strutturato per 4 epoche del lineage Roma → Italia
- Ogni epoca: base storica (ricerca) + spec visiva/SVG (design)

**Fuori (fasi successive, non stasera):**
- Integrazione nel globo o nel drawer (`CivilGlobe.jsx`, `EntityDrawer.jsx`) — dipende dalla qualità del dataset
- Monumenti mondiali, eventi naturali (altri filoni della roadmap)
- Valutazione della delega end-to-end a ChatGPT

## Struttura Workflow

Pipeline a due fasi, 4 epoche in parallelo per fase (8 agenti totali):

1. **Ricerca** (parallelo × 4 — Antica, Medievale, Moderna, Contemporanea): per ciascuna epoca, ricerca la base storica reale del simbolo/vessillo associato a Roma/Italia in quel periodo — aquila legionaria SPQR, araldica medievale, tricolore del Risorgimento (1797/1861), bandiera repubblicana attuale. Ogni agente segnala esplicitamente cosa è documentato vs ricostruito.
2. **Design** (parallelo × 4, ognuno a valle della propria ricerca): trasforma i fatti in una spec visiva + SVG vettoriale (viewBox 0 0 64 64).
3. **Aggregazione** (codice dello script, non un agente): unisce le 8 uscite in un unico file dataset.

## Schema di output

Un oggetto per epoca, con un campo di calibrazione della certezza (lo stesso principio delle etichette [A NUTELLA]/[Gia sai vita]/[A SBRODOLA] usate in chat, qui come dato strutturato):

```json
{
  "id": "roma-antica",
  "label": "Roma Antica",
  "yearRange": [-753, 476],
  "symbol": "Aquila legionaria (SPQR)",
  "description": "...",
  "colors": ["#8B0000", "#D4AF37"],
  "svg": "<svg viewBox=\"0 0 64 64\">...</svg>",
  "confidence": "documentato | ricostruito | speculativo",
  "sources": ["..."]
}
```

Output: `public/data/flags/roma-italia.json`, 4 voci. Nessuna modifica a codice applicativo in questo test.

## Esito del test

**Eseguito 2026-09-16.** 8/8 agenti completati, 0 errori. 674.664 token totali, ~164s di durata (fasi in pipeline, non sommate). Dataset salvato in `public/data/flags/roma-italia.json`; anteprima visiva temporanea in `public/flags-preview.html` (da rimuovere).

**Qualità:** tutti e 4 gli SVG sono renderizzati correttamente, distinguibili a colpo d'occhio, e storicamente riconoscibili — aquila SPQR (antica), chiavi decussate + triregno + SPQR (medievale), tricolore con scudo Savoia (moderna), tricolore repubblicano (contemporanea). Le fonti citate sono verificabili (Wikipedia, Quirinale, testi classici). Un agente (ricerca:roma-medievale) ha inserito nel campo `description` l'etichetta di calibrazione `[Gia sai vita]` presa da CLAUDE.md — corretto a mano prima di salvare il dataset: le etichette restano per la chat, non per contenuti applicativi.

**Costo/tempo:** ~84k token e ~55-95s per singolo agente in media — non trascurabile per un dataset di 4 voci; da valutare se scala linearmente o se il costo fisso (CLAUDE.md + skill list iniettati per agente) pesa meno su lanci più grandi.

**Rilancio mirato (grounding Wikipedia su Roma Antica):** modificato solo l'hint di `roma-antica` per forzare verifica su Wikipedia via WebFetch, poi rilanciato con `resumeFromRunId`. Risultato sulla qualità: positivo — l'agente ha davvero interrogato `it.wikipedia.org/wiki/Aquila_legionaria`, `en.wikipedia.org/wiki/Aquila_(Roman)`, `it.wikipedia.org/wiki/SPQR`, ha rilevato e segnalato un 404 su un URL sbagliato che aveva ipotizzato, e ha onestamente **retrocesso la confidence da "documentato" a "ricostruito"** una volta verificato che non esiste un reperto specifico per quella esatta combinazione — più corretto epistemicamente del primo giro.

**Limite reale del resume trovato qui:** ci si aspettava che le altre 3 epoche (prompt invariato) tornassero dalla cache. Non è successo: tutti e 8 gli agenti sono ripartiti da zero (682.603 token, ~163s — quasi identico al costo del primo run). Ipotesi: la cache sembra legata alla posizione sequenziale delle chiamate `agent()` nell'ordine di emissione, non al contenuto per-item — modificare il prompt del primo item della pipeline invalida quelli successivi anche se testualmente identici. Da tenere a mente nel piano più ampio: **il resume non è un modo affidabile per correggere un solo elemento a basso costo dentro una pipeline** — se serve, meglio isolare l'elemento in un `agent()` singolo fuori pipeline, o accettare il costo di un rilancio completo.

**Prossimo passo:** integrazione 3D sul globo (fase 2, separata) — da fare solo dopo revisione umana del dataset.
