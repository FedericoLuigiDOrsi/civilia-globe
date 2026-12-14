# 🏛️ Civilia

**A 3D globe where you scrub through time and see every state that existed in that year, all at once.**

History is usually told one people at a time: Rome, then Byzantium, then the Ottomans. Civilia changes the unit from the people to the instant. Drag the time machine and the political borders of everything that coexisted in that year appear on the globe together, from 3400 BC to today. The feeling it aims for: *everyone was alive at the same time, and nobody knew.*

<p align="center">
  <img src="docs/img/civilia.png" alt="Civilia in 317 BC: a dotted globe where the Greek city-states, the Seleucid Empire, the Maurya Empire and Warring States China appear together, 40 territories coexisting, with the time ruler at the bottom" width="100%">
</p>

**Live demo:** [civilia.vercel.app](https://civilia.vercel.app)

## What it does

- **Time scrubbing**: a vertical drag anywhere, or the time ruler, moves through the centuries; borders are drawn for about 5,400 years, from 3400 BC to 2024.
- **Borders as data, not drawings**: territories come from the Cliopatria dataset (Seshat Global History Databank), cut into 50-year buckets and drawn on the globe, as coloured dots or as extruded shapes (two globe styles).
- **Curated events**: hand-picked historical moments rise and fade around their own year; a few landmark ones become taller columns with a 3D label.
- **Detail drawer**: in view mode, a click on a territory or an event opens its card, with historical flags for some lineages (Rome to Italy, Byzantium to the Ottomans, China, Persia, the Mongols).
- **Honest about uncertainty**: when a border or a symbol is a conjecture, the interface says so instead of drawing it as sharply as what is documented. Painted scenes are labelled as reconstructions, not records.

## How it is built

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router), React 19 | Static pages, simple deploy on Vercel |
| 3D | `react-globe.gl` on three.js | Extruded polygons and points on a globe without writing a renderer |
| Data | Static files in `public/data/`, no database | The dataset changes rarely; a build script slices it once |
| State | Local to `components/CivilGlobe.jsx` | One screen, no need for a global store |

The first prototype ran on Vite, MapLibre and a Supabase/PostGIS backend. It was rewritten from scratch on Next.js with static datasets: fewer moving parts, faster first load, nothing to keep running.

The code was written with **Claude Code** under my direction, from written specs and design decisions kept in the repository.

## Design and decisions

This repository keeps the reasoning, not only the code. These documents are in Italian, the language I work in.

- [`PRODUCT.md`](PRODUCT.md): audience, brand personality, anti-references, and the test every feature has to pass.
- [`DESIGN.md`](DESIGN.md): the design system (colours, type, elevation, components).
- [`CONTEXT.md`](CONTEXT.md): the domain glossary (Territory, Event, Featured event, Permanent monument).
- [`docs/adr/`](docs/adr): architecture decision records.
- [`docs/superpowers/specs/`](docs/superpowers/specs): design specs for the main features, written before building them.
- `docs/concilio-*.md`: structured reviews of direction, tone and aesthetics, with the options that were discarded.

## Run it locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`. The territory buckets are already in `public/data/cliopatria/`; `scripts/build-cliopatria.mjs` regenerates them from the Cliopatria source file, which is not in the repository because of its size (about 165 MB).

## Data and credits

- Territories: **Cliopatria**, Seshat Global History Databank, licensed CC BY 4.0.
- Historiographic confidence for a few states: **AtlasPI**, licensed Apache-2.0, matched by hand to the Cliopatria names.
- Land dots: **Natural Earth** 1:110m, public domain, via world-atlas.
- Globe textures: Blue Marble and topology images from the `three-globe` examples.
- Painted scenes: AI-generated reconstructions, labelled as such in the interface.

---

*Personal project by Federico Luigi D'Orsi. Work in progress.*
