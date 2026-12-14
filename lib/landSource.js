// Base geografica dello stile "puntinato": ~15.900 punti sulle terre emerse,
// pre-calcolati offline (scripts/build-land-dots.mjs) su una griglia di
// Fibonacci da 60.000 punti, filtrata con Natural Earth 1:110m (pubblico
// dominio, via world-atlas 2.0.2), senza Antartide. La griglia a girasole
// tiene la spaziatura uniforme dai poli all'equatore (vedi Stripe, "globe").
//
// assignDots() distribuisce i punti tra i territori dell'anno: chi cade dentro
// un poligono prende il suo colore, gli altri restano "terra spenta".

let _dots = null;

export async function loadLandDots() {
  if (_dots) return _dots;
  const res = await fetch('/data/land/land_dots.json');
  if (!res.ok) throw new Error(`punti terra: ${res.status}`);
  const { dots } = await res.json();
  const out = new Array(dots.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = { lat: dots[2 * i], lng: dots[2 * i + 1] };
  _dots = out;
  return _dots;
}

// Ray casting planare su [lng, lat]: sufficiente qui perche' i poligoni
// arrivano gia' spezzati sull'antimeridiano (lib/antimeridian.js).
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(x, y, rings) {
  if (!rings?.length || !inRing(x, y, rings[0])) return false;
  for (let k = 1; k < rings.length; k++) if (inRing(x, y, rings[k])) return false;
  return true;
}

function polysOf(geometry) {
  if (geometry?.type === 'Polygon') return [geometry.coordinates];
  if (geometry?.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}

export function bboxOfGeometry(geometry) {
  let minX = 180, maxX = -180, minY = 90, maxY = -90;
  for (const poly of polysOf(geometry)) {
    for (const [x, y] of poly[0] ?? []) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, maxX, minY, maxY, area: Math.max(0, maxX - minX) * Math.max(0, maxY - minY) };
}

// Grappolo minimo garantito: 7 punti (centro + esagono) attorno al centro
// del bbox, per i territori troppo piccoli per contenere un punto della
// griglia (citta'-stato, isole). Altrimenti sparirebbero.
function fallbackCluster(b) {
  const lat = (b.minY + b.maxY) / 2;
  const lng = (b.minX + b.maxX) / 2;
  const r = 0.45;
  const pts = [{ lat, lng }];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    pts.push({ lat: lat + r * Math.sin(a), lng: lng + (r * Math.cos(a)) / Math.max(0.3, Math.cos((lat * Math.PI) / 180)) });
  }
  return pts;
}

const assignCache = new WeakMap();

// features: territori dell'anno (stesso array per lo stesso bucket → cache).
// Ritorna { land: [punti spenti], sets: [{ feature, dots }] }.
export function assignDots(dots, features) {
  if (assignCache.has(features)) return assignCache.get(features);
  const owner = new Int32Array(dots.length).fill(-1);
  const sets = features.map((feature) => ({ feature, dots: [], bbox: bboxOfGeometry(feature.geometry) }));
  sets.forEach((s, fi) => {
    const polys = polysOf(s.feature.geometry);
    const { minX, maxX, minY, maxY } = s.bbox;
    for (let i = 0; i < dots.length; i++) {
      if (owner[i] !== -1) continue; // il primo territorio che lo reclama lo tiene
      const d = dots[i];
      if (d.lng < minX || d.lng > maxX || d.lat < minY || d.lat > maxY) continue;
      for (const rings of polys) {
        if (inPolygon(d.lng, d.lat, rings)) {
          owner[i] = fi;
          s.dots.push(d);
          break;
        }
      }
    }
    if (!s.dots.length && s.bbox.maxX >= s.bbox.minX) s.dots = fallbackCluster(s.bbox);
  });
  const land = dots.filter((_, i) => owner[i] === -1);
  const result = { land, sets };
  assignCache.set(features, result);
  return result;
}
