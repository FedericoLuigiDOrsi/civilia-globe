'use client';

import { useRef, useCallback } from 'react';

function formatYear(y) {
  const r = Math.round(y);
  return r < 0 ? `${Math.abs(r)} a.C.` : `${r} d.C.`;
}

const TICKS = 30;
const DRAG_SENS = 1.2; // px verticali → anni
const WHEEL_STEP = 10; // anni per notch di rotella (×5 con shift)

// "You are here" (Concilio 2026-09-17): il presente e' il bordo destro della
// barra — il dataset finisce al 2024 (YEAR_MAX), non il 2026 solare, quindi
// il marcatore vive li' invece che oltre l'estremo navigabile. Il filo
// d'oro e' la vita dell'autore, non del visitatore: nessun onboarding,
// costo quasi nullo.
const AUTHOR_BIRTH_YEAR = 2000;

// Telecomando "macchina del tempo": rotella jog (drag/scroll) + step + toggle
// modalità. Il tempo si controlla SEMPRE da qui; la modalità decide solo cosa
// fa il drag SUL GLOBO (scorri tempo vs ruota la Terra).
export default function TimeMachine({ year, min, max, mode, onScrub, onSetMode, visible }) {
  const draggingRef = useRef(false);
  const lastYRef = useRef(0);

  const onWheel = useCallback(
    (e) => {
      // scroll giù = avanti nel tempo
      const step = (e.shiftKey ? WHEEL_STEP * 5 : WHEEL_STEP) * (e.deltaY > 0 ? 1 : -1);
      onScrub(step);
    },
    [onScrub]
  );

  const onPointerDown = useCallback((e) => {
    draggingRef.current = true;
    lastYRef.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      if (!draggingRef.current) return;
      const dy = e.clientY - lastYRef.current;
      lastYRef.current = e.clientY;
      onScrub(-dy * DRAG_SENS); // trascini su = avanti
    },
    [onScrub]
  );

  const onPointerUp = useCallback((e) => {
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  const angle = year * 0.9; // gira con continuità mentre scorri
  const pct = max > min ? Math.max(0, Math.min(1, (year - min) / (max - min))) : 0;
  const lifePct = max > min ? Math.max(0, Math.min(100, ((max - AUTHOR_BIRTH_YEAR) / (max - min)) * 100)) : 0;

  return (
    <div className={`time-machine ${visible ? '' : 'time-machine-hidden'}`}>
      <div className="tm-display">{formatYear(year)}</div>

      <div
        className="tm-jog"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <svg viewBox="-50 -50 100 100" width="118" height="118">
          <circle r="46" className="tm-jog-ring" />
          <g transform={`rotate(${angle})`}>
            {Array.from({ length: TICKS }).map((_, i) => {
              const a = (i / TICKS) * Math.PI * 2;
              const major = i % 5 === 0;
              const inner = major ? 33 : 37;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * inner}
                  y1={Math.sin(a) * inner}
                  x2={Math.cos(a) * 44}
                  y2={Math.sin(a) * 44}
                  className={major ? 'tm-tick tm-tick-major' : 'tm-tick'}
                />
              );
            })}
          </g>
          <circle r="29" className="tm-jog-hub" />
          {/* indice fisso in alto */}
          <path d="M0,-47 L-3.4,-40 L3.4,-40 Z" className="tm-jog-index" />
        </svg>
      </div>

      <div className="tm-steps">
        <button onClick={() => onScrub(-100)} aria-label="Indietro di 100 anni">
          <span className="tm-step-arrow">«</span>
          <span className="tm-step-n">100</span>
        </button>
        <button onClick={() => onScrub(-10)} aria-label="Indietro di 10 anni">
          <span className="tm-step-arrow">‹</span>
          <span className="tm-step-n">10</span>
        </button>
        <button onClick={() => onScrub(10)} aria-label="Avanti di 10 anni">
          <span className="tm-step-arrow">›</span>
          <span className="tm-step-n">10</span>
        </button>
        <button onClick={() => onScrub(100)} aria-label="Avanti di 100 anni">
          <span className="tm-step-arrow">»</span>
          <span className="tm-step-n">100</span>
        </button>
      </div>

      <div className="tm-progress">
        <span style={{ width: `${pct * 100}%` }} />
        <span
          className="tm-life-thread"
          style={{ right: 0, width: `${lifePct}%` }}
          title={`${AUTHOR_BIRTH_YEAR}–oggi`}
        />
        <span className="tm-you-are-here" title="oggi" />
      </div>

      <div className="tm-mode" role="group" aria-label="cosa fa il trascinamento sul globo">
        <button
          type="button"
          className={`tm-tool ${mode === 'time' ? 'active' : ''}`}
          onClick={() => onSetMode('time')}
          aria-pressed={mode === 'time'}
          title="Trascina il globo per scorrere il tempo"
        >
          {/* clessidra */}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 3h12M6 21h12" />
            <path d="M7 3c0 4.5 10 5.5 10 9s-10 4.5-10 9" />
            <path d="M17 3c0 4.5-10 5.5-10 9s10 4.5 10 9" />
          </svg>
          <span>Tempo</span>
        </button>
        <button
          type="button"
          className={`tm-tool ${mode === 'view' ? 'active' : ''}`}
          onClick={() => onSetMode('view')}
          aria-pressed={mode === 'view'}
          title="Trascina il globo per ruotare la Terra"
        >
          {/* globo con freccia di rotazione */}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="7.2" />
            <path d="M4.8 12h14.4" />
            <path d="M12 4.8c2 2 2 12.4 0 14.4M12 4.8c-2 2-2 12.4 0 14.4" />
            <path d="M18.6 5.6l2 .2-.2 2" />
          </svg>
          <span>Vista</span>
        </button>
      </div>
    </div>
  );
}
