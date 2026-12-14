'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Righello del tempo (prototipo "puntinato", dicembre 2026).
// Sostituisce il telecomando a ghiera: un'unica barra a tutta larghezza dove
// trascini ovunque e l'anno segue il dito. Scala NON lineare: i millenni quasi
// vuoti sono compressi, gli ultimi 2500 anni (dove i dati sono densi) hanno
// piu' spazio. Sopra la barra, un istogramma di quanti territori coesistono in
// ogni periodo: la simultaneita' resa visibile senza dirla.

// [anno, posizione 0..1] — punti di snodo della scala a tratti lineari
const KNOTS = [
  [-8000, 0],
  [-3400, 0.12],
  [-1000, 0.33],
  [0, 0.5],
  [1000, 0.68],
  [1500, 0.82],
  [2024, 1],
];

const ERAS = [
  [-8000, 'Neolitico'],
  [-3400, 'Prime città'],
  [-1200, 'Età del ferro'],
  [-500, 'Antichità classica'],
  [500, 'Medioevo'],
  [1450, 'Età moderna'],
  [1800, 'Contemporanea'],
];

const TICKS = [-8000, -5000, -3000, -2000, -1000, 0, 500, 1000, 1500, 2000];

export function yearToT(y) {
  for (let i = 1; i < KNOTS.length; i++) {
    if (y <= KNOTS[i][0]) {
      const [a, p] = KNOTS[i - 1];
      const [b, q] = KNOTS[i];
      return p + ((y - a) / (b - a)) * (q - p);
    }
  }
  return 1;
}

export function tToYear(t) {
  for (let i = 1; i < KNOTS.length; i++) {
    if (t <= KNOTS[i][1]) {
      const [a, p] = KNOTS[i - 1];
      const [b, q] = KNOTS[i];
      return a + ((t - p) / (q - p)) * (b - a);
    }
  }
  return KNOTS[KNOTS.length - 1][0];
}

function tickLabel(y) {
  if (y < 0) return `${Math.abs(y)} a.C.`;
  if (y === 0) return '0';
  return String(y);
}

export default function TimeRuler({ year, min, max, onSetYear, onStep, playing, onTogglePlay }) {
  const barRef = useRef(null);
  const draggingRef = useRef(false);
  const [density, setDensity] = useState([]);

  // Istogramma: conteggi per bucket da 50 anni gia' pre-calcolati
  // dall'ingest Cliopatria (index.json). Nessun dato nuovo.
  useEffect(() => {
    let alive = true;
    fetch('/data/cliopatria/index.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((idx) => {
        if (alive && idx?.buckets) setDensity(idx.buckets);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const maxCount = density.reduce((m, b) => Math.max(m, b.count), 1);

  const yearFromClientX = useCallback(
    (clientX) => {
      const r = barRef.current.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      return Math.max(min, Math.min(max, tToYear(t)));
    },
    [min, max]
  );

  const onPointerDown = useCallback(
    (e) => {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onSetYear(yearFromClientX(e.clientX), { continuous: true });
    },
    [onSetYear, yearFromClientX]
  );
  const onPointerMove = useCallback(
    (e) => {
      if (!draggingRef.current) return;
      onSetYear(yearFromClientX(e.clientX), { continuous: true });
    },
    [onSetYear, yearFromClientX]
  );
  const onPointerUp = useCallback((e) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  // Trackpad: scorrimento ORIZZONTALE = tempo. Il verticale resta allo zoom
  // del globo, cosi' i due gesti non si pestano mai.
  const onWheel = useCallback(
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      onStep(e.deltaX * 0.6, { continuous: true });
    },
    [onStep]
  );

  const pos = yearToT(year) * 100;

  return (
    <div className="ruler" onWheel={onWheel}>
      <div className="ruler-controls">
        <button
          type="button"
          className={`ruler-btn ruler-play ${playing ? 'active' : ''}`}
          onClick={onTogglePlay}
          aria-pressed={playing}
          aria-label={playing ? 'Pausa' : 'Riproduci il tempo'}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <button type="button" className="ruler-btn" onClick={() => onStep(-100)} aria-label="Indietro di 100 anni">−100</button>
        <button type="button" className="ruler-btn" onClick={() => onStep(-10)} aria-label="Indietro di 10 anni">−10</button>
        <button type="button" className="ruler-btn" onClick={() => onStep(10)} aria-label="Avanti di 10 anni">+10</button>
        <button type="button" className="ruler-btn" onClick={() => onStep(100)} aria-label="Avanti di 100 anni">+100</button>
      </div>

      <div
        ref={barRef}
        className="ruler-bar"
        role="slider"
        tabIndex={0}
        aria-label="Anno"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(year)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="ruler-density" aria-hidden="true">
          {density.map((b) => {
            const a = yearToT(b.year) * 100;
            const w = (yearToT(Math.min(max, b.year + 50)) - yearToT(b.year)) * 100;
            return (
              <span
                key={b.year}
                style={{ left: `${a}%`, width: `${w}%`, height: `${(b.count / maxCount) * 100}%` }}
              />
            );
          })}
        </div>

        <div className="ruler-eras" aria-hidden="true">
          {ERAS.map(([y, name], i) => {
            const a = yearToT(Math.max(min, y)) * 100;
            const b = yearToT(i < ERAS.length - 1 ? ERAS[i + 1][0] : max) * 100;
            const active = year >= y && (i === ERAS.length - 1 || year < ERAS[i + 1][0]);
            return (
              <button
                type="button"
                key={y}
                className={`ruler-era ${active ? 'active' : ''}`}
                style={{ left: `${a}%`, width: `${b - a}%` }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onSetYear(Math.max(min, y), { continuous: false })}
                title={`Salta a: ${name}`}
              >
                <span>{name}</span>
              </button>
            );
          })}
        </div>

        <div className="ruler-ticks" aria-hidden="true">
          {TICKS.filter((y) => y >= min && y <= max).map((y) => (
            <span key={y} style={{ left: `${yearToT(y) * 100}%` }}>
              {tickLabel(y)}
            </span>
          ))}
        </div>

        <div className="ruler-cursor" style={{ left: `${pos}%` }} aria-hidden="true" />
      </div>
    </div>
  );
}
