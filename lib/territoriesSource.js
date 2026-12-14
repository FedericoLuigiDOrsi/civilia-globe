// Sorgente territori: CLIOPATRIA (Seshat Global History Databank, CC BY 4.0).
// Confini POLITICI netti di 13.380 entità dal 3400 a.C. al 2024 d.C.
// Il sorgente (165MB) è pre-tagliato in bucket temporali da scripts/build-cliopatria.mjs;
// qui carichiamo il bucket più vicino all'anno richiesto.

import { splitFeatureGeometry } from '@/lib/antimeridian';

export const DATA_MIN_YEAR = -3400;
export const DATA_MAX_YEAR = 2024;

// Palette "atlante dipinto a mano": tinte storiche armoniche (terre, ocra,
// salvia, blu polvere, prugna) con LUMINOSITÀ variata di proposito, così due
// stati confinanti restano distinguibili anche per chi non distingue le tinte
// (deuteranopia/protanopia). Niente spettro pieno casuale → niente look dataviz.
const ATLAS_PALETTE = [
  'hsl(14, 52%, 55%)',  // terracotta
  'hsl(34, 55%, 63%)',  // ocra chiara
  'hsl(45, 44%, 50%)',  // oro spento
  'hsl(70, 30%, 49%)',  // oliva scura
  'hsl(108, 26%, 61%)', // salvia chiara
  'hsl(158, 34%, 47%)', // verde-acqua scuro
  'hsl(188, 40%, 59%)', // petrolio chiaro
  'hsl(208, 42%, 51%)', // blu polvere scuro
  'hsl(232, 36%, 67%)', // indaco chiaro
  'hsl(268, 30%, 56%)', // prugna
  'hsl(312, 28%, 63%)', // malva chiara
  'hsl(338, 42%, 53%)', // rosa antico scuro
  'hsl(2, 42%, 64%)',   // corallo chiaro
  'hsl(52, 52%, 54%)',  // senape
];

// Colore stabile per entità: hash del nome → indice nella palette curata.
// La stessa entità mantiene il colore mentre scorri il tempo.
function colorForName(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return ATLAS_PALETTE[h % ATLAS_PALETTE.length];
}

let _index = null;
const bucketCache = new Map();
// name -> JSON geometria grezza del bucket precedente (-50 anni), per il
// segnale di incertezza (vedi sotto). Cache separata dai poligoni gia'
// trasformati perche' qui serve la geometria PRIMA dello split antimeridiano.
const prevGeomCache = new Map();

async function loadIndex() {
  if (_index) return _index;
  const res = await fetch('/data/cliopatria/index.json');
  if (!res.ok) throw new Error(`index cliopatria: ${res.status}`);
  _index = await res.json();
  return _index;
}

function nearestBucketYear(index, year) {
  return index.buckets.reduce((best, b) =>
    Math.abs(b.year - year) < Math.abs(best.year - year) ? b : best
  ).year;
}

export async function nearestBucket(year) {
  const index = await loadIndex();
  return nearestBucketYear(index, year);
}

// Mappa nome->geometria del bucket immediatamente precedente (by-50), o Map
// vuota se non esiste (bordo del dataset) o il fetch fallisce.
async function getPrevGeomMap(by) {
  const prevYear = by - 50;
  if (prevGeomCache.has(prevYear)) return prevGeomCache.get(prevYear);
  const map = new Map();
  try {
    const res = await fetch(`/data/cliopatria/y${prevYear}.geojson`);
    if (res.ok) {
      const geo = await res.json();
      for (const f of geo.features ?? []) {
        const name = f.properties?.name;
        if (name) map.set(name, JSON.stringify(f.geometry));
      }
    }
  } catch {
    // bordo del dataset o rete: nessun segnale, non e' un errore da propagare
  }
  prevGeomCache.set(prevYear, map);
  return map;
}

export async function getTerritories(year) {
  const index = await loadIndex();
  const by = nearestBucketYear(index, year);
  if (bucketCache.has(by)) return bucketCache.get(by);

  const [res, prevGeom] = await Promise.all([
    fetch(`/data/cliopatria/y${by}.geojson`),
    getPrevGeomMap(by),
  ]);
  if (!res.ok) throw new Error(`bucket y${by}: ${res.status}`);
  const geo = await res.json();

  const features = (geo.features ?? []).map((f, i) => {
    const name = f.properties?.name;
    // "Stale": stessa entita', geometria IDENTICA al bucket di 50 anni prima —
    // il confine non e' stato ridisegnato, e' stato solo tenuto costante.
    // Segnale empirico (vedi Concilio 2026-09-17, livello-incertezza): piu'
    // frequente in antichita' (~80% dei bucket -3500/-3000) che in eta'
    // moderna (~20% dopo il 1500) — un proxy automatico di quanto un confine
    // sia davvero attestato in quell'anno o solo trascinato avanti.
    const stale = prevGeom.has(name) && prevGeom.get(name) === JSON.stringify(f.geometry);
    const split = splitFeatureGeometry(f); // split seam ±180° + winding CCW per three-globe
    return {
      ...split,
      properties: {
        ...split.properties,
        // sovrascrive il colore del bucket con la palette curata (vedi sopra)
        __color: colorForName(split.properties?.name ?? ''),
        // micro-strati anti z-fighting tra polity sovrapposte/adiacenti
        __alt: 0.006 + (i % 16) * 0.0011,
        __bucketYear: by,
        __stale: stale,
      },
    };
  });

  bucketCache.set(by, features);
  return features;
}
