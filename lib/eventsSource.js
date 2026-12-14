// Eventi storici (iconic_moments) — sorgente statica dal repo.
// Coprono uno span ampio (-7500 → 1989): sono ciò che "sorge" e "cala"
// durante lo scrub temporale = le ondate sincrone dell'idea VERTIGINE.

export const YEAR_MIN = -8000;
export const YEAR_MAX = 2024;

// Finestra temporale di visibilita di un evento attorno all'anno corrente.
// Dentro la finestra il "palazzo" sorge fino al picco (anno esatto) e ricala.
export const EVENT_WINDOW = 140;

// 'wonder' = meraviglie/monumenti storici → torri prominenti sul globo.
const FEATURED_TYPES = new Set(['wonder']);

let _cache = null;

export async function loadEvents() {
  if (_cache) return _cache;
  const res = await fetch('/data/iconic_moments.json');
  if (!res.ok) throw new Error(`fetch eventi: ${res.status}`);
  const raw = await res.json();
  const arr = Array.isArray(raw) ? raw : raw.events ?? raw.features ?? [];
  _cache = arr
    .filter((e) => typeof e.year === 'number' && typeof e.lat === 'number')
    .map((e) => ({
      year: e.year,
      title: e.title ?? '',
      emoji: e.emoji ?? '',
      description: e.description ?? '',
      lat: e.lat,
      lng: e.lon ?? e.lng,
      type: e.event_type ?? '',
      featured: FEATURED_TYPES.has(e.event_type ?? ''),
    }));
  return _cache;
}

// Intensita 0..1 di un evento all'anno corrente: 1 al picco, 0 ai bordi finestra.
export function eventIntensity(eventYear, currentYear) {
  const d = Math.abs(eventYear - currentYear);
  if (d >= EVENT_WINDOW) return 0;
  // ease-out quadratica: sorge ripido, plateau dolce al picco
  const t = 1 - d / EVENT_WINDOW;
  return t * t;
}
