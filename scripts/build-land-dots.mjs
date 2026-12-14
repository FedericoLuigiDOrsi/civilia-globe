import fs from 'fs';
// Uso: npm i --no-save d3-geo@3.1.1 && node scripts/build-land-dots.mjs raw_data/ne_110m_land.geojson public/data/land/land_dots.json 60000
// (d3-geo serve solo qui, offline: non e' una dipendenza dell'app)
import { geoContains } from 'd3-geo';
const land = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const N = +process.argv[4] || 60000, ga = Math.PI*(3-Math.sqrt(5)), out=[];
const fc = { type:'FeatureCollection', features: land.features };
for (let i=0;i<N;i++){ const y=1-2*(i+.5)/N, lat=Math.asin(y)*180/Math.PI; if(lat<-60) continue; let lon=((i*ga)*180/Math.PI)%360; if(lon>180) lon-=360;
  if (geoContains(fc,[lon,lat])) out.push(+lat.toFixed(2), +lon.toFixed(2)); }
fs.writeFileSync(process.argv[3], JSON.stringify({source:'Natural Earth 1:110m (pubblico dominio) via world-atlas 2.0.2; griglia di Fibonacci N='+N+', senza Antartide', format:'[lat,lng,lat,lng,...]', dots:out}));
console.log(out.length/2);
