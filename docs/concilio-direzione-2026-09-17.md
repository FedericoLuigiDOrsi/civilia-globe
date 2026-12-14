# Concilio dell'Alta Intelligenza — direzione, tono e idee per Civilia

**Data:** 2026-09-17
**Modalità:** full, 11 membri, 3 round + un contro-fattuale di enforcement
**Chairman:** Opus (Anthropic) — single-provider fallback

Origine: Federico ha chiesto una deliberazione completa su (1) direzione di sviluppo, (2) tono, (3) idee non ovvie oltre bandiere/monumenti/eventi naturali. La monetizzazione era esplicitamente fuori scopo (già chiusa da uno stress-test Marco Ferrante in sessione).

---

## Council Verdict

### Problem

Civilia, "la macchina della simultaneità": globo 3D con scrub temporale (-3400 → 2024) che mostra insieme tutte le entità politiche coesistenti in un dato istante, invece di raccontarle popolo per popolo. MVP funzionante (scrub, 104 eventi curati, click-to-detail con drawer, badge bandiere per 5 linee, piramide di Giza in 3D), estetica "planetario d'autore" (nero, oro, Syne + Space Mono), stack Next.js 15 + react-globe.gl + Three.js su dataset statici. Monetizzazione fuori scopo.

Tre domande poste da Federico: (1) che direzione di sviluppo fa emergere il potenziale reale, (2) il tono contemplativo regge o va spostato, (3) quali idee non ovvie esistono oltre bandiere/monumenti/eventi naturali.

Il Concilio ha riformulato la domanda una volta, e la riformulazione conta: Watts ha osservato che "spremere il potenziale" era già definito come volume di contenuto, e che il vero problema è l'asse, non la quantità. Ogilvy ha raddoppiato dicendo che è un problema di posizionamento prima che di feature. Nessuno dei due è stato contraddetto.

**Verifica indipendente del Presidente** (fatta sul repo, non parte della deliberazione, perché è load-bearing per le Kill Criteria): il dataset `public/data/cliopatria/` contiene 109 snapshot geojson + index, confermando il reperto di Lao Tzu. Le properties di ogni feature sono esattamente `name, fromYear, toYear, wiki, __color`. **Non esiste alcun campo di confidenza storiografica sui confini.** Il termine `confidence` compare solo nei 5 file bandiera. `iconic_moments.json` contiene 104 eventi curati a mano, confermato.

### Council Composition

11 membri, ciascuno con un metodo analitico distinto, non con un'opinione distinta:

| Membro | Lente | Peso |
|---|---|---|
| Jobs | gusto di prodotto, semplificazione radicale | **1.5x, seggio di dominio** |
| Rams | onestà del design, coerenza d'interazione | 1.0 |
| Watts | dissoluzione della prospettiva, riformulazione dell'asse | 1.0 |
| Girard | desiderio mimetico, mediazione esterna/interna | 1.0 |
| Lao Tzu | emergenza, non-intervento, audit empirico | 1.0 |
| Matuschak | scienza dell'apprendimento, durabilità del richiamo | 1.0 |
| Socrates | distruzione delle assunzioni, metodo dialettico | 1.0 |
| Karpathy | ML empirico, onestà dei sistemi generativi | 1.0 |
| Meadows | dinamica dei sistemi, loop di retroazione | 1.0 |
| Ogilvy | posizionamento, promessa di marca | 1.0 |
| Perez | cicli tecnologici, precedente di chi ha già provato | 1.0 |

Il seggio di dominio a Jobs è stato designato **prima** della deliberazione. Jobs ha finito in minoranza di uno, e il peso maggiorato non lo ha salvato.

### Chairman

Opus (Anthropic) — single-provider fallback, condivide il provider col panel (solo Anthropic rilevato disponibile).

### Provider Routing

Default models (single provider) — tutti gli 11 membri come subagent Claude sui default di frontmatter.

### Acceptable Compromises

Tre cose che **nessun membro ha contestato in nessun round**:

1. **Il taglio resta onesto.** Nessuna interpolazione dei confini tra snapshot finché non esiste evidenza comportamentale di abbandono al momento del salto. Jobs dissente sulla forma (vedi Minority Report) ma non ha dealbreaker.
2. **Risposta minima uniforme al click** (Rams). Ogni territorio risponde almeno con nome e date — verificato, `name`/`fromYear`/`toYear` esistono già su ogni feature, zero curatela nuova.
3. **Nessuna gamification.** Badge, punteggi, classifiche, streak. Girard (mediazione esterna vs interna) e Meadows (deriva verso lo spettacolare) convergono sullo stesso divieto da metodi incompatibili — il segnale più forte emerso dopo il contro-fattuale.

Vincolo derivato dal Presidente: qualsiasi aggiunta non deve aumentare la precisione *apparente* senza aumentare la precisione *reale* — Watts e Socrates hanno posto DEALBREAKER:yes su questo asse, da direzioni opposte.

### Kill Criteria

**Uccide `livello-incertezza` (Socrates, Karpathy):** il campo di confidenza storiografica non esiste nel dataset. Kill se dopo un'ora di prototipo non esiste un'euristica derivabile automaticamente (densità snapshot, presenza `wiki`, varianza confini tra snapshot adiacenti) senza annotazione manuale.

**Uccide `loop-contenuti-llm` (Meadows, Perez):** kill se su un campione di 20 eventi generati e verificati a mano, il tasso di errore fattuale supera quello che Federico accetterebbe di pubblicare col proprio nome sopra.

**Uccide `you-are-here` (Watts, Ogilvy):** kill se dopo l'implementazione il marcatore legge come decorazione invece che come argomento — cioè se serve un tooltip per spiegarlo.

**Uccide l'intera direzione "far emergere il potenziale":** se Federico, interrogato onestamente, vuole un oggetto di portfolio e non un pubblico.

### Concrete Next Step

**Riparare la risposta al click prima di aggiungere qualsiasi cosa.** Non è la direzione, ma è l'unica mossa non contestata da nessuno, a costo-curatela zero, che rende misurabile tutto il resto.

- ogni feature cliccabile restituisce almeno `name` + `fromYear`–`toYear`
- il drawer non ha più due modalità visibilmente diverse (con bandiera / vuoto)
- il tetto di 3 fatti (Lao Tzu) si applica anche alle entità ricche

Una sessione. Un commit.

### Unresolved Questions

1. **Nessuno sa se qualcuno abbandona Civilia.** Zero dati comportamentali. L'intera discussione sull'interpolazione è stata estetica travestita da usabilità.
2. **Nessuno sa se il livello-incertezza è costruibile.** Il Presidente ha verificato che il campo non esiste — Socrates ha posto un DEALBREAKER su una feature la cui fattibilità nessuno aveva controllato.
3. **Nessuno sa cosa vuole Federico**: oggetto d'autore o prodotto con pubblico? Cambia quale delle tre opzioni pari vince.
4. **Il tono resta senza risposta collegiale**: sgomento (Jobs) vs reticenza (Socrates) vs contemplazione (stato attuale) — tre direzioni incompatibili, mai arbitrate.
5. **Il livello delle rivendicazioni di Girard non ha ricevuto un controllo di fattibilità** — richiede un campo "titolo rivendicato" quasi certamente assente.
6. **ChronoZoom è inferenza, non prova** — un progetto Microsoft Research può morire per ragioni istituzionali che non dicono nulla a un solista.

### Recommended Next Steps

1. Risposta minima uniforme al click (vedi Concrete Next Step)
2. Rispondere alla domanda "oggetto o pubblico" prima di scegliere tra le tre opzioni pari
3. Marcatore "you are here" a 2026 + filo d'oro della propria vita — costo quasi nullo, mette in atto l'unica promessa proprietaria emersa ("il tuo secolo non è speciale, è un fotogramma di un film che non smette di girare")
4. Contatore ambientale delle entità coesistenti (Rams) — `features.length`, aritmetica pura
5. Prototipo di un'ora del livello-incertezza derivato (non annotato)
6. Solo dopo, e solo se la risposta al punto 2 è "pubblico": loop contenuti LLM con badge di confidenza obbligatori, mai crowdsourcing

Nota del Presidente: la descrizione della bandiera di Roma Antica già dichiara di essere un "assemblaggio simbolico plausibile, non riproduzione di un reperto specifico" — è esattamente il livello-incertezza di Socrates, già scritto, applicato alle bandiere e non ai confini. Estenderne il registro è più economico che costruire un gradiente di opacità.

### Consensus & Agreement

**Nessun consenso.** Nessuna opzione raggiunge la soglia dei 2/3 (7.667 su 11.5). Tre opzioni pari a 1.5, quattro singleton, una posizione di dominio isolata a 1.125.

**L'evento epistemico centrale della sessione**: a fine Round 2, 8 membri su 11 avevano convergito su "interpolare i confini" come prerequisito — apparenza di consenso schiacciante, con Lao Tzu (unico ad aver auditato i file reali) come originatore. Il contro-fattuale di enforcement, mandato ai due membri che non l'avevano affrontata (Girard, Meadows), ha prodotto lo stesso dissenso indipendente e convergente: l'interpolazione fabbrica falsa precisione dove i dati sono più deboli. Ha **ribaltato tre posizioni**, incluse due che l'avevano sostenuta: Lao Tzu l'ha ritirata ("il taglio è onesto; la bugia sarebbe il morph"), Socrates si è spostato su livello-incertezza con dealbreaker, Karpathy è arrivato alla stessa conclusione per via ML. Solo Jobs ha tenuto.

Sul sotto-problema specifico: dopo il Round 3, contro l'interpolazione = 6 membri (Girard, Meadows, Lao Tzu, Socrates, Karpathy, Watts), a favore = 1 (Jobs). **Il taglio onesto ha vinto la sua questione, anche se non compare come vincitore nella tabella dei voti primari.**

### Vote Tally

Pesi base: Jobs = 1.5 (dominio), altri = 1.0. W_totale = 11.5. Soglia = 7.667. Confidenza uniforme "med" → fattore 0.75.

| Opzione | Sostenitori | Peso |
|---|---|---|
| you-are-here | Watts, Ogilvy | 1.5 |
| livello-incertezza | Socrates, Karpathy | 1.5 |
| loop-contenuti-llm | Meadows, Perez | 1.5 |
| interpolazione-prerequisito | Jobs (1.5x) | 1.125 |
| risposta-minima-uniforme | Rams | 0.75 |
| livello-rivendicazioni | Girard | 0.75 |
| taglio-onesto | Lao Tzu | 0.75 |
| loop-di-richiamo-cross-sessione | Matuschak | 0.75 |

Nessuna opzione raggiunge 7.667. Spaccatura genuina a tre. Due DEALBREAKER (Watts, Socrates), stessa direzione da metodi opposti.

Nota del Presidente: le tre opzioni pari operano su livelli diversi (posizionamento, onestà del rendering, scala del contenuto) — non sono tre candidati alla stessa poltrona, sono compatibili strutturalmente. I badge di confidenza di Karpathy sono il ponte tra livello-incertezza e loop-contenuti-llm.

### Key Insights by Member

- **Jobs**: lo scrub-drag è tutto il prodotto — nessuna seconda modalità di interazione; la simultaneità va resa editoriale (indugiare mezzo secondo sulle coesistenze rare, senza didascalia)
- **Rams**: bug di onestà, non di funzionalità — le bandiere esistono per 5 linee, cliccare senza bandiera non restituisce nulla
- **Watts**: "spremere il potenziale" era già definito come volume — cambiare l'asse, non il contenuto (autoplay a velocità costante, nero oltre il 2024)
- **Girard**: l'idea più originale — livello delle rivendicazioni (quattro "Rome" simultanee nel 1200), il contenuto vero è la rivalità mimetica, non la coesistenza pacifica
- **Lao Tzu**: unico ad aver auditato i file reali (109 snapshot, 104 eventi scritti a mano) — e unico ad aver ritirato pubblicamente la propria idea confutata
- **Matuschak**: diagnosi valida (Civilia non trattiene nulla), cura respinta dal resto del panel
- **Socrates**: la macchina mente esattamente dove è più spettacolare (confini a -3400 nitidi come nel 1914); cono di luce informativo
- **Karpathy**: ha ucciso preventivamente un'idea plausibile (raccomandazione su dwell-time → classificatore di curiosità morbosa)
- **Meadows**: shifting the burden (curatela manuale come sostituto del fix strutturale); ha nominato il rischio della propria proposta e convergito su quella altrui
- **Ogilvy**: unica promessa proprietaria della sessione — "il tuo secolo non è speciale, è un fotogramma di un film che non smette di girare"
- **Perez**: unico dato esterno — ChronoZoom (Microsoft Research, ~2010-2012), stessa struttura, fermo per curatela artigianale mai scalata

### Points of Disagreement

1. Interpolazione vs taglio onesto — Jobs isolato, nessun dato per decidere
2. Posizionamento (Ogilvy) vs scala del contenuto (Perez) — orizzonti temporali diversi, non arbitrato
3. Legittimità della telemetria — Meadows vs Girard/Ogilvy ("misureresti la tua eco")
4. Il ritorno è un obiettivo? — Matuschak/Perez sì, Jobs/Watts/Lao Tzu trattano la sessione singola come completa
5. Il tono — tre direzioni incompatibili mai arbitrate

### Minority Report

**Matuschak** (loop di richiamo cross-sessione): posizione più osteggiata della sessione (respinta da 5 membri), mai ritirata dal proponente. Il Presidente raccomanda **contro** l'implementazione, **a favore** della conservazione della diagnosi (Civilia non lascia traccia — sintomo vero, cura sbagliata).

**Jobs** (interpolazione): il suo argomento (geometria separabile dalla comunicazione dell'incertezza) non è stato confutato, è stato aggirato — i dissenzienti hanno risposto a "il morph è onesto", che Jobs non ha detto. Da riesaminare se il livello-incertezza risultasse costruibile.

**Girard** (livello delle rivendicazioni): mai contestato, mai sostenuto da altri. Risponde più direttamente alla domanda 3 di Federico. Probabilmente non costruibile sul dataset attuale. **Candidato più forte per un round futuro.**

### Epistemic Diversity Scorecard

**Ampiezza prospettica: alta.** 11 metodi analitici distinti (non 11 opinioni sullo stesso metodo). Prova empirica: il dissenso sull'interpolazione è arrivato dalle due lenti che non avevano ereditato la convenzione (mimetica, sistemica), e Karpathy è arrivato alla stessa conclusione per via indipendente (ML).

**Ampiezza di provider: 1/5. Limite reale.** Tutte le 11 "voci" sono lo stesso modello sottostante. Due indizi concreti: la confidenza è uscita "med" su tutti e 11 (uniformità improbabile in un panel multi-provider); e **nessuno tranne Lao Tzu ha verificato la fattibilità della propria proposta sul dataset reale** — il Presidente ha scoperto in tre minuti che il campo di confidenza non esiste, cosa che avrebbe cambiato il DEALBREAKER di Socrates.

Lettura onesta: la spaccatura a tre è credibile perché emersa da metodi che hanno litigato davvero, ma va trattata come **un panel forte, non undici testimoni indipendenti**.

### Follow-Up

Previsioni falsificabili:
1. Se "you are here" richiede un tooltip per essere capito, Ogilvy ha sbagliato sulla promessa strutturale
2. Se il livello-incertezza richiede annotazione manuale su 109 snapshot, il dealbreaker di Socrates va declassato a nota testuale (**ipotesi più probabile** secondo il Presidente)
3. Se Civilia resta ferma 6 mesi senza nuovi eventi, Perez (ChronoZoom) e Meadows (shifting the burden) avevano ragione

Da riportare in Concilio dopo un fatto nuovo: livello delle rivendicazioni (quando si sappia se il campo esiste), la questione del tono (con Federico presente a dichiarare l'intenzione prima della deliberazione).

Da non riaprire senza un fatto nuovo: l'interpolazione — contestata, ribaltata, ritirata dal proponente. L'unico fatto che la riaprirebbe è l'evidenza comportamentale di abbandono al momento del taglio.

---

### Session Metadata

```
schema_version: 1
mode: full
panel_size: 11
rounds_run: 3 (+ 1 enforcement counterfactual sub-round on 2 members)
chairman_failed_fallback: no
tools_used: yes (Lao Tzu file audit R1; Chairman repo verification R7)
provider_count: 1
fallbacks_triggered: none
```
