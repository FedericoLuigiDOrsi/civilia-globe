# Civilia — 3D Monument PoC Design
**Date:** 2026-06-09
**Scope:** Single monument proof-of-concept — Giza Pyramid, stylized wireframe

---

## Goal

Replace the tower placeholder (react-globe.gl `pointsData` cylinder) for the `wonder` event "Costruzione della Grande Piramide di Giza" (year: -2560) with a stylized 3D wireframe pyramid rendered in Three.js — same visual DNA as the Civilia cartographic mark (gold hard-edge, no shadows, no realism).

This is a focused PoC. If it reads well in the browser, the same mechanism replicates for other monuments.

---

## Approach: `customLayerData` + Three.js EdgesGeometry

react-globe.gl exposes a `customLayerData` prop that renders arbitrary Three.js objects at lat/lng/altitude coordinates. This is the only path to true 3D geometry on the globe surface — `pointsData` only supports cylinders/spheres.

No `.glb` assets, no external loaders. Everything is procedural Three.js — loadable inline, zero network round-trips, zero asset pipeline.

### Geometry

- `ConeGeometry(r, h, 4)` — 4-sided cone = square pyramid
- Rotated 45° on Y so the faces align cardinally (north/south/east/west corners)
- `EdgesGeometry` wraps it → `LineSegments` with `LineBasicMaterial` for wireframe spigols in `--gold-lit` (#f3c969)
- `MeshBasicMaterial` on the solid cone, gold at ~10% opacity, for subtle volume fill (no lighting, no shadows)
- Both meshes merged in a `Group` and returned as the custom object

### Sizing + Animation

Reuses existing `eventIntensity(year, yearDisplay)` → float 0–1 (same as towers).

- At peak intensity (year = −2560 exactly): height = 0.06 globe-units altitude, base radius proportional
- At edges of `EVENT_WINDOW`: fades out (opacity → 0, scale → 0)
- `customThreeObjectUpdate` scales the Group + adjusts opacity each frame

Since `customLayerData` items are positioned on the globe surface, altitude is set via the `customThreeObjectUpdate` callback positioning the object's Y along the globe's surface normal — same mechanism the library uses internally for points.

### Brand coherence

| Token | Value | Usage |
|---|---|---|
| `--gold-lit` | #f3c969 | Edge lines (full opacity at peak) |
| `--gold` | #d4a017 | Fill faces (10–15% opacity) |
| No shadows | — | `castShadow = false`, `receiveShadow = false` |
| No normals | — | `MeshBasicMaterial` only (unlit) |

Visual language: the pyramid is *drawn*, not *photographed*. Same hard-edge cartographic feel as the crosshair globe mark.

### Event exclusion

The Giza wonder event is removed from `pointsData` (the cylinder towers) when its custom object is active — avoids double rendering. Implementation: filter `visibleEvents` to exclude events handled by the custom layer.

---

## Data

No new data required. The Giza event already exists in `public/data/iconic_moments.json` with `event_type: "wonder"`. A single flag (`id` or title match) identifies it as the target for the custom layer.

Initially hardcode the Giza match by title. Future: add `monument_model: "giza-pyramid"` field to the JSON for a proper multi-monument registry.

---

## Files Changed

| File | Change |
|---|---|
| `components/CivilGlobe.jsx` | Add `customLayerData`, `customThreeObject`, `customThreeObjectUpdate` props; filter Giza out of `pointsData` |
| `lib/eventsSource.js` | No change needed (wonder type + description already mapped) |
| `public/data/iconic_moments.json` | No change (Giza event already present) |

Total diff: ~80 lines in `CivilGlobe.jsx`.

---

## What This Is Not

- Not a full monument library (just Giza)
- Not an asset pipeline (no `.glb`, no blob store)
- Not a click-explore interaction (tooltip reuses existing `customThreeObjectUpdate` HTML tooltip mechanism)
- Not a DB schema (static JSON for now, per roadmap decision)

---

## Success Criteria

The PoC is done when:
1. A gold wireframe pyramid appears at Giza when year ≈ −2560
2. It fades in/out smoothly as the scrub moves away from −2560
3. No cylinder tower renders simultaneously at the same point
4. Visually consistent with brand (no white/grey geometry, no shadows)
5. No performance regression on scrub (customThreeObjectUpdate is cheap — scale + opacity, no geometry rebuild)
