'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Group,
  ConeGeometry,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  MeshBasicMaterial,
  MeshPhongMaterial,
  Mesh,
  DoubleSide,
} from 'three';
import Globe from 'react-globe.gl';
import TimeMachine from './TimeMachine';
import TimeRuler from './TimeRuler';
import { loadLandDots, assignDots, bboxOfGeometry } from '@/lib/landSource';
import { CanvasTexture, SRGBColorSpace } from 'three';
import EntityDrawer from './EntityDrawer';
import { getTerritories } from '@/lib/territoriesSource';
import {
  loadEvents,
  eventIntensity,
  YEAR_MIN,
  YEAR_MAX,
  EVENT_WINDOW,
} from '@/lib/eventsSource';

// Title used to identify the Giza event for 3D custom rendering.
// Must match exactly the title field in public/data/iconic_moments.json.
const GIZA_TITLE = 'Costruzione della Grande Piramide di Giza';

/**
 * Builds a stylized wireframe pyramid Group for the Giza wonder event.
 * Origin at globe surface (altitude=0). Base at local y=0, apex at y=height.
 * react-globe.gl aligns the Group's +Y to the surface normal automatically.
 * @param {number} globeRadius — passed by react-globe.gl (typically 100)
 * @returns {THREE.Group}
 */
function buildGizaPyramid(globeRadius) {
  const h = globeRadius * 0.18;  // max height at full intensity
  const r = h * 0.72;            // circumradius of square base

  // 4-segment cone = square pyramid
  const coneGeo = new ConeGeometry(r, h, 4);
  // Translate: base at y=0 (surface), apex at y=h (sky)
  coneGeo.translate(0, h / 2, 0);
  // 45° rotation: faces align cardinally (N/S/E/W)
  coneGeo.rotateY(Math.PI / 4);

  // Solid fill — gold, semi-transparent, unlit
  const fillMat = new MeshBasicMaterial({
    color: 0xd4a017,    // --gold token
    transparent: true,
    opacity: 0.12,
    side: DoubleSide,
    depthWrite: false,
  });
  const fill = new Mesh(coneGeo, fillMat);
  fill.castShadow = false;
  fill.receiveShadow = false;

  // Wireframe edges — gold-lit, full opacity at peak
  const edgesGeo = new EdgesGeometry(coneGeo);
  const wireMat = new LineBasicMaterial({
    color: 0xf3c969,   // --gold-lit token
    transparent: true,
    opacity: 1.0,
  });
  const wire = new LineSegments(edgesGeo, wireMat);

  const group = new Group();
  group.add(fill);   // children[0] = fill
  group.add(wire);   // children[1] = wire
  group.castShadow = false;
  group.receiveShadow = false;
  return group;
}

// Blue Marble, non earth-dark: palcoscenico illuminato deciso il 2026-09-18
// dopo confronto dal vivo di 3 varianti (vedi PRODUCT.md, Brand Personality).
const EARTH_TEXTURE = '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const EARTH_BUMP = '//unpkg.com/three-globe/example/img/earth-topology.png';
const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const PX_PER_YEAR = 0.18; // sensibilita scrub: 1px verticale ~ 5.5 anni
const FRICTION = 0.93; // decay inertia per frame
const MIN_VELOCITY = 0.4; // years/frame sotto cui l'inertia si ferma
const AUTO_DRIFT_YEARS_PER_SEC = 5; // deriva automatica all'apertura (Concilio 2026-09-18)
// Pulizia mobile del telecomando (2026-09-18, scelta esplicita di Federico):
// su touch non esiste hover, quindi "intenzione" diventa un timer di
// inattivita' invece della presenza del puntatore — reintroduce il timer che
// il Duo Concilio aveva escluso per desktop, ma li' il puntatore reale era
// disponibile come segnale; su touch non lo e'. Ogni tocco (stage o
// telecomando) lo riarma.
const TOUCH_REMOTE_HIDE_MS = 2800;

function formatYear(y) {
  const r = Math.round(y);
  return r < 0 ? `${Math.abs(r)} a.C.` : `${r} d.C.`;
}

// JSX split: numero + era suffix in Space Mono piccolo (brand board spec)
function YearDisplay({ year }) {
  const r = Math.round(year);
  const num = Math.abs(r);
  const era = r < 0 ? 'a.C.' : 'd.C.';
  return (
    <>
      {num}
      <span className="year-era"> {era}</span>
    </>
  );
}

const clampYear = (y) => Math.max(YEAR_MIN, Math.min(YEAR_MAX, y));

// ── Stile "puntinato" (prototipo, dicembre 2026) ──────────────────────────
// Globo nero senza texture: le terre sono punti grigi spenti, le civilta'
// accendono i loro punti col proprio colore. Dove non ci sono dati i punti
// restano spenti: l'onesta' sull'ignoto viene gratis. Si confronta col look
// "classico" (Blue Marble) dal selettore in alto a destra o con ?stile=.
const DOT_LAND_COLOR = '#34373b';
const DOT_BG = '#0A0A0A';
const DOT_GLOBE = '#131313'; // appena sopra il fondo: il disco si legge, senza ombre

const DOT_STROKE = 'rgba(247,247,245,0.10)';
const DOT_STROKE_HOVER = '#0891B2';
const TERRITORY_LABELS_MAX = 12; // candidate: l'anti-sovrapposizione decide quali si vedono

// Texture del punto: un cerchio pieno del colore del territorio, disegnato
// su canvas (con una texture three-globe ignora particlesColor e usa il
// bianco, quindi il colore va cotto nella texture). Cache per colore.
const _dotTextures = new Map();
function dotTexture(set) {
  const color = set?.color ?? '#ffffff';
  if (_dotTextures.has(color)) return _dotTextures.get(color);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = color;
  x.beginPath();
  x.arc(32, 32, 28, 0, Math.PI * 2);
  x.fill();
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  _dotTextures.set(color, tex);
  return tex;
}
const dotAltitude = () => 0.005;
// Dimensione punti in unita' globo (raggio 100): la terra spenta piu'
// piccola, le civilta' piu' grandi, cosi' emergono senza alzare il volume.
const DOT_SIZE_LAND = 0.9;
const DOT_SIZE_TERRITORY = 1.25;
const particleSize = (s) => s.size;

// Etichette dei popoli come overlay HTML (non testo 3D): nitide a ogni
// zoom, in Space Mono come il resto dell'interfaccia, su una targhetta
// piatta. Un loop rAF le riposiziona con getScreenCoords e le spegne quando
// finiscono dietro il globo (distanza angolare dal centro vista > ~75°).
function TerritoryLabels({ globeRef, labels }) {
  const boxRef = useRef(null);
  useEffect(() => {
    let raf = 0;
    const rad = Math.PI / 180;
    const loop = () => {
      const g = globeRef.current;
      const box = boxRef.current;
      if (g && box) {
        const pov = g.pointOfView();
        const els = box.children;
        // anti-sovrapposizione: le etichette arrivano ordinate dalla piu'
        // estesa; una che tocca un'altra gia' piazzata si spegne.
        const placed = [];
        for (let i = 0; i < els.length; i++) {
          const l = labels[i];
          const el = els[i];
          if (!l) continue;
          const cosD =
            Math.sin(l.lat * rad) * Math.sin(pov.lat * rad) +
            Math.cos(l.lat * rad) * Math.cos(pov.lat * rad) * Math.cos((l.lng - pov.lng) * rad);
          const visible = cosD > 0.26;
          const s = visible ? g.getScreenCoords(l.lat, l.lng, 0.01) : null;
          if (s) {
            const w = el.offsetWidth + 6;
            const h = el.offsetHeight + 4;
            const r = { x0: s.x - w / 2, x1: s.x + w / 2, y0: s.y - h / 2, y1: s.y + h / 2 };
            if (placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) {
              el.style.opacity = '0';
              continue;
            }
            placed.push(r);
            el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -50%)`;
            el.style.opacity = '1';
          } else {
            el.style.opacity = '0';
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [globeRef, labels]);
  return (
    <div ref={boxRef} className="terr-labels" aria-hidden="true">
      {labels.map((l) => (
        <div key={l.title} className="terr-label">
          {l.title}
        </div>
      ))}
    </div>
  );
}

// Velocita' del play (anni al secondo): corre nei millenni vuoti, rallenta
// dove i dati sono densi.
function playSpeed(y) {
  if (y < -3400) return 600;
  if (y < -1000) return 160;
  if (y < 1500) return 60;
  return 30;
}

export default function CivilGlobe() {
  const globeRef = useRef(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [polygons, setPolygons] = useState([]);
  const [events, setEvents] = useState([]);
  const [yearDisplay, setYearDisplay] = useState(-323);
  // Durata del crossfade dei poligoni: 0 durante drag/inertia (continuo, non
  // va animato salto per salto — impasterebbe lo scrub), >0 sui salti discreti
  // (step, deriva automatica). E' un crossfade di opacita' tra due bucket
  // reali, MAI un morph geometrico: il Concilio del 16/09 ha gia' bocciato
  // 6 a 1 l'interpolazione dei confini ("fabbrica falsa precisione dove i
  // dati sono piu' deboli") — vedi docs/concilio-direzione-2026-09-17.md.
  const [polyTransitionMs, setPolyTransitionMs] = useState(0);
  // modalità drag SUL GLOBO: 'time' = scorri il tempo, 'view' = ruota la Terra.
  // Il telecomando controlla il tempo in entrambe le modalità.
  const [mode, setMode] = useState('time');
  // Visibilita' del telecomando (Duo Concilio Watts/Girard, 2026-09-18):
  // binaria, mai opacita' parziale — trigger sull'intenzione (il puntatore
  // e' sopra il globo), non su un timer di inattivita'. Su touch non esiste
  // hover da leggere: sempre presente.
  const [pointerOnStage, setPointerOnStage] = useState(false);
  const [isTouch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches
  );
  // Su touch, "visibile" e' governato dal timer di inattivita' sotto, non da
  // pointerOnStage (che su touch non riflette una presenza continua).
  const [touchRemoteVisible, setTouchRemoteVisible] = useState(true);
  const touchHideTimerRef = useRef(0);
  const bumpTouchRemote = useCallback(() => {
    if (!isTouch) return;
    setTouchRemoteVisible(true);
    clearTimeout(touchHideTimerRef.current);
    touchHideTimerRef.current = setTimeout(
      () => setTouchRemoteVisible(false),
      TOUCH_REMOTE_HIDE_MS
    );
  }, [isTouch]);
  const remoteVisible = isTouch ? touchRemoteVisible : pointerOnStage;
  const modeRef = useRef('time');

  // Stile del globo: 'punti' (prototipo) o 'classico'. Leggibile da URL
  // (?stile=classico) per confronti e screenshot.
  const [globeStyle, setGlobeStyle] = useState('punti');
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('stile');
    if (s === 'classico' || s === 'punti') setGlobeStyle(s);
  }, []);
  const dotted = globeStyle === 'punti';
  const switchStyle = useCallback((s) => {
    setGlobeStyle(s);
    const u = new URL(window.location.href);
    u.searchParams.set('stile', s);
    window.history.replaceState(null, '', u);
  }, []);
  const [landDots, setLandDots] = useState([]);
  useEffect(() => {
    if (!dotted || landDots.length) return;
    loadLandDots().then(setLandDots).catch((e) => console.error(e.message));
  }, [dotted, landDots.length]);
  const [hoveredName, setHoveredName] = useState(null);
  const globeMaterials = useMemo(
    () => ({
      punti: new MeshBasicMaterial({ color: DOT_GLOBE }),
      classico: new MeshPhongMaterial(),
    }),
    []
  );
  const [playing, setPlaying] = useState(false);

  // selezione per il drawer di dettaglio — solo modalita 'view', vedi
  // docs/adr/0001-click-solo-in-modalita-view.md
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const eventClaimedRef = useRef(false);

  // Stato di errore fetch: territori/eventi possono fallire (rete, 404 bucket).
  // Mostriamo un avviso minimale con retry invece di lasciare il globo vuoto
  // in silenzio (prima solo console.error).
  const [territoriesError, setTerritoriesError] = useState(false);
  const [eventsError, setEventsError] = useState(false);

  // year "vero" in un ref per il loop di inertia (evita re-render a ogni frame)
  const yearRef = useRef(-323);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const lastYRef = useRef(0);
  const rafRef = useRef(0);

  // Viewport
  useEffect(() => {
    const onResize = () =>
      setDims({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Controlli globo: rotazione spaziale automatica (planetario), drag-rotate
  // disabilitato perche il drag verticale serve al TEMPO. Zoom resta.
  useEffect(() => {
    if (!globeRef.current) return;
    const c = globeRef.current.controls();
    c.autoRotateSpeed = 0.32;
    c.enablePan = false;
    c.enableZoom = true;
    // stato iniziale (modalità 'time'): rotazione manuale off, planetario lento on
    c.autoRotate = true;
    c.enableRotate = false;

    // Entrance cinematica: il globo entra da lontano e si avvicina sull'Eurasia.
    // In reduced-motion si posiziona subito, senza volo.
    if (REDUCED_MOTION) {
      globeRef.current.pointOfView({ lat: 28, lng: 48, altitude: 2.3 }, 0);
    } else {
      globeRef.current.pointOfView({ lat: 18, lng: 48, altitude: 3.6 }, 0);
      globeRef.current.pointOfView({ lat: 28, lng: 48, altitude: 2.3 }, 2200);
    }

    // Luce drammatica: ambient contenuta + direzionale forte da sinistra-alto
    // → terminatore giorno/notte visibile, volume planetario. L'ambient resta
    // abbastanza alta da tenere leggibili i territori sul lato in ombra.
    const lights = globeRef.current.lights?.() || [];
    lights.forEach((l) => {
      if (l.isAmbientLight) l.intensity = 1.9;
      if (l.isDirectionalLight) {
        l.intensity = 2.1;
        l.position.set(-0.7, 0.45, 0.9);
      }
    });
    globeRef.current.lights?.(lights);
  }, [dims.w]);

  // Toggle modalità: in 'view' il drag orbita la Terra (autoRotate off così non
  // contrasta la mano); in 'time' il drag scorre il tempo e il globo torna al
  // moto planetario lento.
  useEffect(() => {
    modeRef.current = mode;
    if (!globeRef.current) return;
    const c = globeRef.current.controls();
    c.enableRotate = mode === 'view';
    c.autoRotate = mode === 'time';
  }, [mode]);

  // Nello stile a punti il trascinamento sul globo ruota SEMPRE la Terra:
  // il tempo vive solo nel righello (e tastiera, trackpad orizzontale).
  // Spazio e tempo non condividono piu' lo stesso gesto.
  useEffect(() => {
    setMode(dotted ? 'view' : 'time');
  }, [dotted]);

  // Luci: vedi sotto. Il materiale del globo e' passato come prop
  // (globeMaterial): nello stile a punti e' un MeshBasicMaterial nero, non
  // illuminato, cosi' la sfera e' una campitura piatta senza riflessi.
  useEffect(() => {
    if (!globeRef.current) return;
    // Stile a punti: niente luce direzionale (zero gradienti, la sfera e' una
    // campitura piatta); nel classico torna la luce del terminatore.
    (globeRef.current.lights?.() || []).forEach((l) => {
      if (l.isDirectionalLight) l.intensity = dotted ? 0 : 2.1;
    });
  }, [dotted, dims.w]);

  // Carica eventi una volta (richiamabile per il retry)
  const loadEventsData = useCallback(() => {
    setEventsError(false);
    loadEvents()
      .then(setEvents)
      .catch((e) => {
        console.error(e.message);
        setEventsError(true);
      });
  }, []);
  useEffect(() => {
    loadEventsData();
  }, [loadEventsData]);

  // Carica i territori dell'anno iniziale al mount (poi ci pensa il drag).
  useEffect(() => {
    applyYear(yearRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Avvia il countdown di auto-hide del telecomando su touch: parte visibile
  // (come un video player), sparisce da solo se nessuno tocca nulla.
  useEffect(() => {
    if (!isTouch) return undefined;
    bumpTouchRemote();
    return () => clearTimeout(touchHideTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTouch]);

  // Deriva automatica all'apertura (Concilio estetica 2026-09-18, Watts):
  // il tempo scorre da solo finche' nessuno tocca nulla — altrimenti i primi
  // secondi sono un pianeta fermo, e un pianeta fermo legge come screenshot,
  // non come macchina del tempo. Si ferma per sempre al primo tocco (drag o
  // step) e non riparte mai: e' un'apertura, non un pilota automatico.
  const autoDriftRafRef = useRef(0);
  const autoDriftActiveRef = useRef(false);
  const autoDriftLastTsRef = useRef(0);
  const stopAutoDrift = useCallback(() => {
    autoDriftActiveRef.current = false;
    if (autoDriftRafRef.current) cancelAnimationFrame(autoDriftRafRef.current);
    autoDriftRafRef.current = 0;
  }, []);
  useEffect(() => {
    // Guardia su REDUCED_MOTION (costante di modulo), non sul ref attivo: in
    // React StrictMode (dev) l'effetto monta, smonta, rimonta — il cleanup
    // del primo giro spegnerebbe il ref prima che il secondo mount vero
    // riparta, se il ref stesso fosse la guardia. Si riarma a ogni mount.
    if (REDUCED_MOTION) return undefined;
    autoDriftActiveRef.current = true;
    autoDriftLastTsRef.current = 0;
    setPolyTransitionMs(500); // la deriva e' lenta, un crossfade regge senza impastarsi
    const driftTick = (ts) => {
      if (!autoDriftActiveRef.current) return;
      if (!autoDriftLastTsRef.current) autoDriftLastTsRef.current = ts;
      const dt = (ts - autoDriftLastTsRef.current) / 1000;
      autoDriftLastTsRef.current = ts;
      applyYear(yearRef.current + AUTO_DRIFT_YEARS_PER_SEC * dt);
      autoDriftRafRef.current = requestAnimationFrame(driftTick);
    };
    autoDriftRafRef.current = requestAnimationFrame(driftTick);
    return stopAutoDrift;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Applica un nuovo anno. Il DISPLAY dell'anno aggiorna a ogni frame (scrub
  // fluido), mentre i POLIGONI — la cui ricostruzione in three-globe è costosa —
  // sono throttlati a ~11 update/s con un aggiornamento finale di coda, così lo
  // scrub veloce non si impasta sugli anni densi di territori.
  const lastPolyRef = useRef(0);
  const trailingRef = useRef(0);
  const refreshPolygons = useCallback(() => {
    lastPolyRef.current = performance.now();
    getTerritories(yearRef.current)
      .then((p) => {
        setPolygons(p);
        setTerritoriesError(false);
      })
      .catch((e) => {
        console.error('territori:', e.message);
        setTerritoriesError(true);
      });
  }, []);

  const onRetryLoad = useCallback(() => {
    if (eventsError) loadEventsData();
    if (territoriesError) refreshPolygons();
  }, [eventsError, territoriesError, loadEventsData, refreshPolygons]);
  const applyYear = useCallback(
    (y) => {
      const clamped = clampYear(y);
      yearRef.current = clamped;
      setYearDisplay(clamped);
      const since = performance.now() - lastPolyRef.current;
      if (since > 90) {
        clearTimeout(trailingRef.current);
        refreshPolygons();
      } else {
        // coda: garantisce l'aggiornamento sull'anno finale dello scrub
        clearTimeout(trailingRef.current);
        trailingRef.current = setTimeout(refreshPolygons, 90 - since);
      }
    },
    [refreshPolygons]
  );

  // Loop di inertia: quando non si trascina ma c'e velocity residua.
  const tick = useCallback(() => {
    if (!draggingRef.current && Math.abs(velocityRef.current) > MIN_VELOCITY) {
      applyYear(yearRef.current + velocityRef.current);
      velocityRef.current *= FRICTION;
      rafRef.current = requestAnimationFrame(tick);
    } else {
      velocityRef.current = 0;
      rafRef.current = 0;
    }
  }, [applyYear]);

  // Scrub assoluto dal telecomando (rotella, step): ferma l'inertia e salta.
  // E' un salto discreto, non uno scrub continuo: regge un crossfade.
  const scrubBy = useCallback(
    (delta) => {
      stopAutoDrift();
      setPolyTransitionMs(500);
      velocityRef.current = 0;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      applyYear(yearRef.current + delta);
    },
    [applyYear, stopAutoDrift]
  );

  // Salto assoluto (righello). continuous = trascinamento in corso: niente
  // crossfade, impasterebbe lo scrub.
  const setYearAbs = useCallback(
    (y, { continuous = false } = {}) => {
      stopAutoDrift();
      setPolyTransitionMs(continuous ? 0 : 500);
      velocityRef.current = 0;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      applyYear(y);
    },
    [applyYear, stopAutoDrift]
  );
  const stepBy = useCallback(
    (delta, opts) => {
      if (opts?.continuous) setYearAbs(yearRef.current + delta, opts);
      else scrubBy(delta);
    },
    [scrubBy, setYearAbs]
  );

  // Play: il tempo scorre a velocita' variabile fino al presente.
  const playRafRef = useRef(0);
  useEffect(() => {
    if (!playing) return undefined;
    stopAutoDrift();
    setPolyTransitionMs(0);
    let last = 0;
    const loop = (ts) => {
      if (!last) last = ts;
      const dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      const next = yearRef.current + playSpeed(yearRef.current) * dt;
      applyYear(next);
      if (next >= YEAR_MAX) {
        setPlaying(false);
        return;
      }
      playRafRef.current = requestAnimationFrame(loop);
    };
    playRafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(playRafRef.current);
  }, [playing, applyYear, stopAutoDrift]);
  const togglePlay = useCallback(() => {
    if (!playing && yearRef.current >= YEAR_MAX) applyYear(YEAR_MIN);
    setPlaying((p) => !p);
  }, [playing, applyYear]);

  // Tastiera (stile a punti): frecce ±10, Maiusc+frecce ±100, spazio play.
  useEffect(() => {
    if (!dotted) return undefined;
    const onKey = (e) => {
      if (e.target?.closest?.('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        scrubBy((e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 100 : 10));
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dotted, scrubBy, togglePlay]);

  // Pointer handlers (drag verticale = tempo). In modalità 'view' non facciamo
  // nulla: gli eventi passano a OrbitControls che orbita la Terra.
  const onPointerDown = useCallback((e) => {
    bumpTouchRemote(); // no-op su desktop; su touch riarma il countdown
    if (modeRef.current === 'view') return;
    stopAutoDrift();
    setPolyTransitionMs(0); // drag continuo: niente crossfade, impasterebbe lo scrub
    draggingRef.current = true;
    lastYRef.current = e.clientY;
    velocityRef.current = 0;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, [stopAutoDrift, bumpTouchRemote]);

  const onPointerMove = useCallback(
    (e) => {
      if (modeRef.current === 'view' || !draggingRef.current) return;
      bumpTouchRemote(); // drag lungo su touch: non deve sparire a meta' scrub
      const dy = e.clientY - lastYRef.current;
      lastYRef.current = e.clientY;
      // trascini su (dy<0) => avanti nel tempo
      const deltaYears = -dy / PX_PER_YEAR;
      velocityRef.current = deltaYears; // ultima velocity -> inertia al rilascio
      applyYear(yearRef.current + deltaYears);
    },
    [applyYear, bumpTouchRemote]
  );

  const onPointerUp = useCallback(
    (e) => {
      draggingRef.current = false;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      if (Math.abs(velocityRef.current) > MIN_VELOCITY) {
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [tick]
  );

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (autoDriftRafRef.current) cancelAnimationFrame(autoDriftRafRef.current);
      clearTimeout(trailingRef.current);
    },
    []
  );

  // Click su Territorio/Evento: attivo solo in modalita 'view' — in 'time' il
  // pointer-capture del drag intercetta tutti i pointer event prima che
  // raggiungano il canvas, quindi l'hit-test nativo di react-globe.gl non puo
  // scattare (docs/adr/0001-click-solo-in-modalita-view.md). L'Evento vince
  // sempre sul Territorio quando un click potrebbe colpire entrambi: il flag
  // si resetta al frame successivo, dopo che entrambi gli handler hanno gia
  // avuto la loro occasione di scattare nello stesso click sincrono.
  const closeDrawer = useCallback(() => {
    setSelectedTerritory(null);
    setSelectedEvent(null);
  }, []);

  const onEventClick = useCallback((ev) => {
    if (modeRef.current !== 'view') return;
    eventClaimedRef.current = true;
    setSelectedTerritory(null);
    setSelectedEvent(ev);
    requestAnimationFrame(() => {
      eventClaimedRef.current = false;
    });
  }, []);

  const onTerritoryClick = useCallback((feature) => {
    if (modeRef.current !== 'view' || eventClaimedRef.current) return;
    setSelectedEvent(null);
    setSelectedTerritory(feature.properties);
  }, []);

  const onGlobeBackgroundClick = useCallback(() => {
    if (modeRef.current !== 'view') return;
    closeDrawer();
  }, [closeDrawer]);

  // Tutte le prop-funzione dei poligoni sono memoizzate: se cambiano ref a ogni
  // render (cambio anno), react-globe.gl ricostruisce l'intera geometria a ogni
  // frame dello scrub. Stabili → i poligoni si rifanno solo quando cambiano
  // davvero i dati.
  // Confini "stale" (vedi lib/territoriesSource.js) sono desaturati e un
  // filo piu' scuri — un velo, non un'etichetta. Piu' antichita' ne ha di
  // colpo, piu' l'insieme sembra sfocato: il tono cambia col ritmo dei
  // colori, mai con una didascalia (vedi PRODUCT.md, la vertigine).
  const capColor = useCallback((f) => {
    const color = f?.properties?.__color;
    if (!color) return '#888';
    if (!f.properties.__stale) return color;
    const m = /^hsl\((\d+), (\d+)%, (\d+)%\)$/.exec(color);
    if (!m) return color;
    const [, h, s, l] = m;
    return `hsl(${h}, ${Math.round(s * 0.45)}%, ${Math.round(l * 0.8)}%)`;
  }, []);
  const sideColor = useCallback(() => 'rgba(212,160,23,0.22)', []);
  const strokeColor = useCallback(() => 'rgba(243,201,105,0.32)', []);
  const polyAltitude = useCallback((f) => f?.properties?.__alt ?? 0.01, []);

  // Stile a punti: i poligoni restano (servono per hover e clic) ma con la
  // calotta invisibile, sotto i punti; solo un filo di contorno, ciano
  // all'hover.
  const dotCapColor = useCallback(() => 'rgba(0,0,0,0)', []);
  const dotSideColor = useCallback(() => 'rgba(0,0,0,0)', []);
  const dotStrokeColor = useCallback(
    (f) => (f?.properties?.name && f.properties.name === hoveredName ? DOT_STROKE_HOVER : DOT_STROKE),
    [hoveredName]
  );
  const dotPolyAltitude = useCallback(() => 0.002, []);
  const onPolygonHover = useCallback((f) => setHoveredName(f?.properties?.name ?? null), []);

  // Insiemi di particelle: uno per la terra spenta, uno per ogni territorio.
  const particleSets = useMemo(() => {
    if (!dotted || !landDots.length) return [];
    const { land, sets } = assignDots(landDots, polygons);
    return [
      { key: '__land', dots: land, color: DOT_LAND_COLOR, size: DOT_SIZE_LAND },
      ...sets.map((s) => ({
        key: s.feature.properties?.name ?? '',
        dots: s.dots,
        color: capColor(s.feature),
        size: DOT_SIZE_TERRITORY,
      })),
    ];
  }, [dotted, landDots, polygons, capColor]);

  // Etichette dirette sulle civilta' piu' estese (bbox), in Space Mono.
  const territoryLabels = useMemo(() => {
    if (!dotted) return [];
    return polygons
      .filter((f) => f?.properties?.name)
      .map((f) => {
        const b = bboxOfGeometry(f.geometry);
        return { __terr: true, title: f.properties.name, lat: (b.minY + b.maxY) / 2, lng: (b.minX + b.maxX) / 2, area: b.area };
      })
      .filter((l) => l.area > 20)
      .sort((a, b) => b.area - a.area)
      .slice(0, TERRITORY_LABELS_MAX);
  }, [dotted, polygons]);

  // Punti-evento: altitudine = intensita (sorgono/calano durante lo scrub)
  const visibleEvents = events.filter(
    (ev) => Math.abs(ev.year - yearDisplay) < EVENT_WINDOW
  );
  // Giza è renderizzata via customLayerData (piramide 3D), non pointsData (cilindro).
  // Esclusa dalla lista cilindri indipendentemente dall'anno corrente.
  const pointEvents = visibleEvents.filter((ev) => ev.title !== GIZA_TITLE);

  // Monumenti permanenti: compaiono quando l'anno corrente supera il loro anno
  // e rimangono visibili — segnacoli storici, non eventi temporanei.
  // useMemo con booleano soglia: l'array si ricalcola solo quando un monumento
  // attraversa il suo anno, non a ogni frame di scrub.
  const gizaVisible = yearDisplay >= -2560;
  const permanentMonuments = useMemo(
    () => events.filter((ev) => ev.title === GIZA_TITLE && gizaVisible),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events, gizaVisible]
  );

  // Label 3D per le torri-monumento: appaiono sopra le colonne quando
  // l'intensità supera la soglia, leggibili senza hover preciso.
  const featuredLabels = pointEvents.filter(
    (ev) => ev.featured && eventIntensity(ev.year, yearDisplay) > 0.12
  );

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          touchAction: 'none',
          cursor: mode === 'view' ? 'grab' : 'ns-resize',
          background: dotted ? DOT_BG : undefined,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerEnter={() => setPointerOnStage(true)}
        onPointerLeave={(e) => {
          onPointerUp(e);
          setPointerOnStage(false);
        }}
      >
        <div className="hud">
          <h1>CIVILIA</h1>
          <p>la macchina della simultaneità</p>
        </div>

        {(territoriesError || eventsError) && (
          <div
            className="data-error"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerMove={(e) => e.stopPropagation()}
          >
            <span>
              {territoriesError && eventsError
                ? 'territori ed eventi non disponibili'
                : territoriesError
                ? 'territori non disponibili'
                : 'eventi non disponibili'}
            </span>
            <button onClick={onRetryLoad}>Riprova</button>
          </div>
        )}

        <Globe
        ref={globeRef}
        width={dims.w}
        height={dims.h}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl={dotted ? null : EARTH_TEXTURE}
        bumpImageUrl={dotted ? null : EARTH_BUMP}
        showAtmosphere={!dotted}
        globeMaterial={dotted ? globeMaterials.punti : globeMaterials.classico}
        atmosphereColor="#7fa8d9"
        atmosphereAltitude={0.32}
        polygonsData={polygons}
        polygonCapColor={dotted ? dotCapColor : capColor}
        polygonSideColor={dotted ? dotSideColor : sideColor}
        polygonStrokeColor={dotted ? dotStrokeColor : strokeColor}
        polygonAltitude={dotted ? dotPolyAltitude : polyAltitude}
        onPolygonHover={dotted ? onPolygonHover : undefined}
        particlesData={particleSets}
        particlesList="dots"
        particleLat="lat"
        particleLng="lng"
        particleAltitude={dotAltitude}
        particlesColor="color"
        particlesSize={particleSize}
        particlesSizeAttenuation={true}
        particlesTexture={dotTexture}
        polygonsTransitionDuration={polyTransitionMs}
        polygonLabel={(f) => {
          const p = f?.properties;
          if (!p?.name) return '';
          const span =
            p.fromYear != null && p.toYear != null
              ? `<br><span style="color:#f3c969;font-weight:400">${formatYear(p.fromYear)} – ${formatYear(p.toYear)}</span>`
              : '';
          return `<div style="font:600 12px sans-serif;color:#fff;text-align:center">${p.name}${span}</div>`;
        }}
        onPolygonClick={onTerritoryClick}
        onGlobeClick={onGlobeBackgroundClick}
        pointsData={pointEvents}
        pointLat="lat"
        pointLng="lng"
        pointColor={(ev) => {
          const t = eventIntensity(ev.year, yearDisplay);
          // Colori categoria (brand board --civ-cat-*), intensità sull'alpha
          const CAT = {
            founding: '#4B86D6',
            empire: '#CE945B',
            battle: '#D75A52',
            conquest: '#E2682F',
            discovery: '#2EB6D2',
            wonder: '#E0B852',
            collapse: '#8A9298',
            other: '#5FA37A',
          };
          const base = CAT[ev.type] ?? '#8A9298';
          // featured più opaco; normali più trasparenti lontano dal picco
          const alpha = ev.featured ? 0.5 + t * 0.5 : 0.3 + t * 0.55;
          const a2 = Math.round(alpha * 255).toString(16).padStart(2, '0');
          return `${base}${a2}`;
        }}
        pointAltitude={(ev) => {
          if (dotted) return 0.008; // stile a punti: dischi piatti, niente torri
          const t = eventIntensity(ev.year, yearDisplay);
          // torri ridimensionate: featured 0.03→0.21, normali 0.01→0.13
          return ev.featured ? 0.03 + t * 0.18 : 0.01 + t * 0.12;
        }}
        pointRadius={(ev) => {
          const t = eventIntensity(ev.year, yearDisplay);
          return ev.featured ? 0.42 + t * 0.46 : 0.24 + t * 0.36;
        }}
        pointResolution={6}
        pointsMerge={false}
        pointsTransitionDuration={0}
        onPointClick={onEventClick}
        pointLabel={(ev) =>
          ev.featured
            ? `<div style="font:600 13px sans-serif;color:#fff;text-align:center;max-width:220px;line-height:1.5">${ev.emoji} ${ev.title}<br><span style="color:#f3c969">${formatYear(ev.year)}</span>${ev.description ? `<br><span style="font-weight:400;font-size:11px;color:#c9a84c;line-height:1.4;display:block;margin-top:4px">${ev.description}</span>` : ''}</div>`
            : `<div style="font:600 12px sans-serif;color:#fff;text-align:center">${ev.emoji} ${ev.title}<br><span style="color:#f3c969">${formatYear(ev.year)}</span></div>`
        }
        labelsData={featuredLabels}
        labelLat="lat"
        labelLng="lng"
        labelAltitude={(ev) => {
          const t = eventIntensity(ev.year, yearDisplay);
          // galleggia sopra la cima della torre ridimensionata + margine
          return 0.03 + t * 0.18 + 0.05;
        }}
        labelText={(ev) => ev.title}
        labelColor={(ev) => {
          const t = eventIntensity(ev.year, yearDisplay);
          const a = Math.round((0.4 + t * 0.6) * 255).toString(16).padStart(2, '0');
          return `#E0B852${a}`; /* --cat-wonder dal brand board */
        }}
        labelSize={(ev) => {
          const t = eventIntensity(ev.year, yearDisplay);
          return 0.38 + t * 0.42;
        }}
        labelDotRadius={0}
        labelResolution={3}
        labelsTransitionDuration={0}
        customLayerData={permanentMonuments}
        customThreeObjectLat="lat"
        customThreeObjectLng="lng"
        customThreeObjectAltitude={0}
        customThreeObject={(ev, globeRadius) => buildGizaPyramid(globeRadius)}
      />

        {/* Display anno — lettura grande, centrale. Il controllo vero è il
            telecomando a destra. L'hint di modalità è stato rimosso (Duo
            Concilio Watts/Girard, 2026-09-18): un'etichetta che spiega come
            si interagisce è la confessione che l'interazione non è
            leggibile — nessuna dissolvenza cura quel difetto, va tolta. */}
        {dotted && <TerritoryLabels globeRef={globeRef} labels={territoryLabels} />}

        <div className={`year-readout ${dotted ? 'year-readout-dotted' : ''}`}>
          <span className="year-big"><YearDisplay year={yearDisplay} /></span>
          {/* Contatore ambientale (Rams, Concilio 2026-09-17): aritmetica
              pura su cio' che e' gia' caricato, nessun dato nuovo. Promosso
              sotto year-big e sempre visibile (Duo Concilio 2026-09-18): è
              contenuto — l'unico segno mimetico non clonabile dei tre — non
              un controllo, non si dissolve mai. */}
          <span className="year-count">{polygons.length === 1 ? "1 territorio" : `${polygons.length} territori coesistono`}</span>
        </div>

        {/* Telecomando dentro lo stage (fixed inset:0) così è ancorato al
            viewport via position:absolute — immune a eventuali transform di
            antenati (es. estensioni browser). stopPropagation evita che i suoi
            pointer event scrubbino il tempo del globo sottostante — per
            questo il countdown di auto-hide touch va riarmato qui a parte,
            lo stage sotto non riceve mai questi eventi. */}
        <div
          className="style-switch"
          role="group"
          aria-label="Stile del globo (prototipo)"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          <button type="button" className={dotted ? 'active' : ''} aria-pressed={dotted} onClick={() => switchStyle('punti')}>punti</button>
          <button type="button" className={!dotted ? 'active' : ''} aria-pressed={!dotted} onClick={() => switchStyle('classico')}>classico</button>
        </div>

        {dotted && (
          <div
            className="ruler-wrap"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerMove={(e) => e.stopPropagation()}
          >
            <TimeRuler
              year={yearDisplay}
              min={YEAR_MIN}
              max={YEAR_MAX}
              onSetYear={(y, o) => {
                setPlaying(false);
                setYearAbs(y, o);
              }}
              onStep={(d, o) => {
                setPlaying(false);
                stepBy(d, o);
              }}
              playing={playing}
              onTogglePlay={togglePlay}
            />
          </div>
        )}

        <div
          style={dotted ? { display: 'none' } : undefined}
          onPointerDown={(e) => {
            e.stopPropagation();
            bumpTouchRemote();
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            bumpTouchRemote();
          }}
        >
          <TimeMachine
            year={yearDisplay}
            min={YEAR_MIN}
            max={YEAR_MAX}
            mode={mode}
            onScrub={scrubBy}
            onSetMode={setMode}
            visible={remoteVisible}
          />
        </div>

        <EntityDrawer
          territory={selectedTerritory}
          event={selectedEvent}
          onClose={closeDrawer}
        />
      </div>
    </>
  );
}
