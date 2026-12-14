// Split antimeridiano: i basemap aourednik hanno poligoni che attraversano
// la linea ±180°. three-globe li triangola "attraverso" la sfera, creando
// le strisce-artefatto. Qui srotoliamo le longitudini, clippiamo il poligono
// nelle celle [-180,180] e ritraslitiamo, così ogni anello resta dentro il seam.
// Approssimazione: gli anelli sono trattati come outer indipendenti (i fori
// rari di questi basemap vengono ignorati — irrilevante per la resa visiva).

import { geoArea } from 'd3-geo';

// Semplificazione Douglas-Peucker: a scala globo i confini iper-dettagliati
// (es. stati moderni con migliaia di vertici) sono invisibili ma three-globe
// li triangola tutti a ogni cambio d'epoca → scrub a scatti dal ~1500 in poi.
// Tolleranza in gradi: ~0.18° è impercettibile sul globo ma taglia i vertici
// di ordini di grandezza. Preserva primo/ultimo punto → il ring resta chiuso.
const SIMPLIFY_TOL = 0.18;
function segDistSq(p, a, b) {
  let x = a[0], y = a[1];
  let dx = b[0] - x, dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = b[0]; y = b[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x; dy = p[1] - y;
  return dx * dx + dy * dy;
}
function simplifyRing(pts, tol) {
  const n = pts.length;
  if (n <= 5) return pts;
  const sq = tol * tol;
  const keep = new Uint8Array(n);
  keep[0] = 1; keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let maxD = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = segDistSq(pts[i], pts[s], pts[e]);
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > sq && idx !== -1) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

function unwrapRing(ring) {
  const out = [[...ring[0]]];
  for (let i = 1; i < ring.length; i++) {
    let lon = ring[i][0];
    const prevLon = out[i - 1][0];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    out.push([lon, ring[i][1]]);
  }
  return out;
}

// Sutherland-Hodgman contro una verticale x=c. keepLeft=true tiene x<=c.
function clipHalf(poly, c, keepLeft) {
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const ain = keepLeft ? a[0] <= c : a[0] >= c;
    const bin = keepLeft ? b[0] <= c : b[0] >= c;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (c - a[0]) / (b[0] - a[0]);
      out.push([c, a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}

// three-globe usa d3-geo internamente. Orientiamo ogni anello con la STESSA
// misura che usa lui — geoArea sulla SFERA, non l'area planare (shoelace).
// geoArea di un Polygon a un anello ritorna l'area "interna" secondo il verso:
// se supera mezza sfera (2π) l'anello descrive il COMPLEMENTO (→ velo che copre
// tutto il globo) e va invertito. Più robusto di toCW basato su shoelace, che
// orienta male gli anelli vicini ai poli, sottili o ambigui (es. "Brythonic
// Kingdoms" a ~600 d.C., che velava di verde l'intero globo).
const HALF_SPHERE = 2 * Math.PI;
function orientForGlobe(ring) {
  const area = geoArea({ type: 'Polygon', coordinates: [ring] });
  return area > HALF_SPHERE ? ring.slice().reverse() : ring;
}

// Da un anello (eventualmente fuori range dopo unwrap) -> lista di anelli
// validi in [-180,180].
function splitRing(ring) {
  if (ring.length < 4) return [];
  ring = simplifyRing(ring, SIMPLIFY_TOL);
  if (ring.length < 4) return [];
  const uw = unwrapRing(ring);
  let min = Infinity, max = -Infinity;
  for (const p of uw) {
    if (p[0] < min) min = p[0];
    if (p[0] > max) max = p[0];
  }
  const kStart = Math.floor((min + 180) / 360);
  const kEnd = Math.floor((max + 180) / 360);
  if (kStart === kEnd) {
    // non attraversa: ritrasla nella cella base
    const off = kStart * 360;
    return [uw.map((p) => [p[0] - off, p[1]])];
  }
  const pieces = [];
  for (let k = kStart; k <= kEnd; k++) {
    const cellMin = -180 + 360 * k;
    const cellMax = 180 + 360 * k;
    let clipped = clipHalf(uw, cellMin, false);
    if (clipped.length < 3) continue;
    clipped = clipHalf(clipped, cellMax, true);
    if (clipped.length < 3) continue;
    const off = 360 * k;
    pieces.push(clipped.map((p) => [p[0] - off, p[1]]));
  }
  return pieces;
}

// Normalizza una Feature GeoJSON (Polygon o MultiPolygon) -> MultiPolygon pulito.
export function splitFeatureGeometry(feature) {
  const g = feature.geometry;
  if (!g) return feature;
  const polygons =
    g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : null;
  if (!polygons) return feature;

  const outRings = [];
  for (const poly of polygons) {
    for (const ring of poly) {
      for (const piece of splitRing(ring)) outRings.push([orientForGlobe(piece)]);
    }
  }

  return {
    ...feature,
    geometry: { type: 'MultiPolygon', coordinates: outRings },
  };
}
