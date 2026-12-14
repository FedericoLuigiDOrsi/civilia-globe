<h1 align="center">🏛️ Civilia</h1>

<p align="center"><b>Scrub through more than 5,000 years and see every state that existed in the same year, together on one globe.</b></p>

<p align="center">
  <img src="docs/img/civilia-time.gif" alt="Civilia: time moves forward century by century and the borders of the states that coexisted in each year appear and disappear on the globe" width="100%">
</p>

<p align="center"><a href="https://civilia.vercel.app"><b>Open the live demo →</b></a></p>

## The idea

History is usually told one people at a time: Rome, then Byzantium, then the Ottomans. Civilia changes the unit from the people to the **instant**. You move the time machine and everything that coexisted in that year shows up at once, from 3400 BC to today.

The feeling it aims for: *everyone was alive at the same time, and nobody knew.*

## What you can do

- **Move through time** by dragging anywhere on the screen, or with the ruler at the bottom; it also plays on its own.
- **Read the year at a glance**: how many territories coexist, with the main names on the globe.
- **Open a territory or an event** to see its card, with historical flags for some lineages (Rome to Italy, Byzantium to the Ottomans, China, Persia, the Mongols).
- **Choose the globe**: coloured dots on a dark planet, or the lit Earth with extruded borders.

<table>
  <tr>
    <td width="50%"><img src="docs/img/civilia-punti.png" alt="Dots style: the Greek city-states, the Seleucid Empire, the Maurya Empire and Warring States China in 317 BC"></td>
    <td width="50%"><img src="docs/img/civilia-classico.png" alt="Classic style: the lit Earth with the borders of the same year extruded in colour"></td>
  </tr>
</table>

## Design choices

- **Honest about uncertainty.** Where a border is only carried forward from an older snapshot, it is drawn desaturated instead of as sharply as what is documented; AI-painted scenes are labelled as reconstructions, not records.
- **Show, don't caption.** The interface never explains the coincidence with a banner; the rhythm of time does.
- **Static, not a backend.** The first prototype ran on Vite, MapLibre and Supabase/PostGIS. I rewrote it on Next.js with static datasets: fewer moving parts, faster first load, nothing to keep running.

The reasoning is in the repository, in Italian, the language I work in: [`PRODUCT.md`](PRODUCT.md) (audience, tone, the test every feature has to pass), [`DESIGN.md`](DESIGN.md) (design system), [`CONTEXT.md`](CONTEXT.md) (glossary), [`docs/adr/`](docs/adr) (decisions) and [`docs/superpowers/specs/`](docs/superpowers/specs) (feature specs written before building).

## Built with

Next.js 15 and React 19 · `react-globe.gl` on three.js · static GeoJSON in `public/data/`. Written with **Claude Code** under my direction, from those specs.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Data and credits

- Territories: **Cliopatria**, Seshat Global History Databank, CC BY 4.0, sliced into 50-year buckets by `scripts/build-cliopatria.mjs` (the 165 MB source is not in the repository).
- Historiographic confidence for a few states: **AtlasPI**, Apache-2.0, matched by hand.
- Land dots: **Natural Earth** 1:110m, public domain. Globe textures: `three-globe` examples.

<p align="center"><sub>Personal project by Federico Luigi D'Orsi · work in progress</sub></p>
