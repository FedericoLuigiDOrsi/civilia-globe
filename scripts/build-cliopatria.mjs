// Pre-taglia Cliopatria (165MB, 13765 polity 3400 a.C.→2024) in bucket temporali
// leggeri serviti dal client. Un bucket ogni STEP anni = le polity attive a
// quell'anno. Coordinate arrotondate, colore stabile per entità nel tempo.
//
// Uso:  node --max-old-space-size=4096 scripts/build-cliopatria.mjs
// Input:  raw_data/cliopatria_polities_only.geojson (gitignored, 165MB)
// Output: public/data/cliopatria/y<anno>.geojson + index.json

import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const SRC = 'raw_data/cliopatria_polities_only.geojson';
const OUT_DIR = 'public/data/cliopatria';
const MIN_YEAR = -3400;
const MAX_YEAR = 2024;
const STEP = 50;        // un bucket ogni 50 anni
const COORD_DECIMALS = 2; // ~1km, sufficiente a scala globo

mkdirSync(OUT_DIR, { recursive: true });

console.log('Leggo', SRC, '…');
const geo = JSON.parse(readFileSync(SRC, 'utf8'));
const polities = geo.features.filter((f) => f.properties.Type === 'POLITY' && f.geometry);
console.log('POLITY totali:', polities.length);

// Colore stabile per entità: hash del nome → hue (la stessa entità mantiene il
// colore mentre scorri il tempo). Saturazione/luminosità fisse, palette pulita.
function colorFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue}, 55%, 60%)`;
}

const r = (n) => Math.round(n * 10 ** COORD_DECIMALS) / 10 ** COORD_DECIMALS;
function roundCoords(c) {
  if (typeof c[0] === 'number') return [r(c[0]), r(c[1])];
  return c.map(roundCoords);
}

const buckets = [];
for (let year = MIN_YEAR; year <= MAX_YEAR; year += STEP) {
  const active = polities.filter(
    (f) => f.properties.FromYear <= year && f.properties.ToYear >= year
  );
  if (!active.length) continue;
  const features = active.map((f) => ({
    type: 'Feature',
    properties: {
      name: f.properties.Name,
      fromYear: f.properties.FromYear,
      toYear: f.properties.ToYear,
      wiki: f.properties.Wikipedia || '',
      __color: colorFor(f.properties.Name || ''),
    },
    geometry: { type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates) },
  }));
  writeFileSync(
    `${OUT_DIR}/y${year}.geojson`,
    JSON.stringify({ type: 'FeatureCollection', features })
  );
  buckets.push({ year, count: features.length });
}

writeFileSync(`${OUT_DIR}/index.json`, JSON.stringify({ minYear: MIN_YEAR, maxYear: MAX_YEAR, step: STEP, buckets }, null, 2));
console.log('Scritti', buckets.length, 'bucket. Esempio:', JSON.stringify(buckets.slice(0, 3)));
console.log('Polity attive max in un bucket:', Math.max(...buckets.map((b) => b.count)));
