'use client';

import { useEffect, useState } from 'react';
import { getFlagForTerritory } from '@/lib/flagsSource';
import { getClaimForTerritory } from '@/lib/claimsSource';
import { getSceneForTerritory } from '@/lib/scenesSource';
import { getConfidenceForTerritory } from '@/lib/confidenceSource';

// Scheda di dettaglio per Territorio ed Evento (vedi CONTEXT.md).
// Drawer dal basso: docs/adr/0002-drawer-per-dettaglio-entita.md.

function formatYear(y) {
  if (y == null) return '?';
  const r = Math.round(y);
  return r < 0 ? `${Math.abs(r)} a.C.` : `${r} d.C.`;
}

const STATUS_LABELS = {
  confirmed: 'confermato',
  uncertain: 'incerto',
  disputed: 'conteso',
};

const TYPE_LABELS = {
  battle: '⚔️ Battaglia',
  founding: '🏛️ Fondazione',
  collapse: '💀 Crollo',
  conquest: '🗡️ Conquista',
  empire: '👑 Impero',
  wonder: '✨ Meraviglia',
  discovery: '🔭 Scoperta',
  other: '📜 Evento',
};

export default function EntityDrawer({ territory, event, onClose }) {
  const isOpen = Boolean(event || territory);

  // Escape chiude il drawer quando aperto, come il bottone ×.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Bandiera/stendardo storico associato al territorio, se la sua linea
  // storica e' coperta dal dataset (fase 2, vedi lib/flagsSource.js).
  const [flag, setFlag] = useState(null);
  useEffect(() => {
    if (!territory) {
      setFlag(null);
      return;
    }
    let cancelled = false;
    getFlagForTerritory(territory.name, territory.fromYear)
      .then((f) => {
        if (!cancelled) setFlag(f);
      })
      .catch((e) => console.error('bandiera:', e.message));
    return () => {
      cancelled = true;
    };
  }, [territory]);

  // Rivendicazione contesa, se questo territorio la condivide con altri
  // nello stesso anno (fase pilota, vedi lib/claimsSource.js).
  const [claim, setClaim] = useState(null);
  useEffect(() => {
    if (!territory) {
      setClaim(null);
      return;
    }
    let cancelled = false;
    getClaimForTerritory(territory.name, territory.fromYear)
      .then((c) => {
        if (!cancelled) setClaim(c);
      })
      .catch((e) => console.error('rivendicazione:', e.message));
    return () => {
      cancelled = true;
    };
  }, [territory]);

  // Scena dipinta, se questo territorio+anno e' nel pilota (sincrono, dataset
  // minuscolo — vedi lib/scenesSource.js). Un'eccezione visibile per
  // costruzione: oggi copre un solo istante su tutto il dataset.
  const scene = territory ? getSceneForTerritory(territory.name, territory.fromYear) : null;

  // Confidenza storiografica DICHIARATA (non inferita) da AtlasPI, dove
  // esiste una voce corrispondente — vedi lib/confidenceSource.js.
  const confidence = territory
    ? getConfidenceForTerritory(territory.name, territory.fromYear)
    : null;

  return (
    <div className="drawer-stage">
      <div className={`drawer ${isOpen ? 'open' : ''}`}>
        {event && (
          <>
            <div className="drawer-head">
              <span className="drawer-emoji">{event.emoji || '📍'}</span>
              <h3 className="drawer-title">{event.title}</h3>
              <button className="drawer-close" onClick={onClose} aria-label="Chiudi">×</button>
            </div>
            <div className="drawer-meta">
              <span className="drawer-year">{formatYear(event.year)}</span>
              {event.type && (
                <span className="drawer-badge">{TYPE_LABELS[event.type] || event.type}</span>
              )}
            </div>
            <p className="drawer-desc">{event.description || 'Nessuna descrizione disponibile.'}</p>
          </>
        )}

        {!event && territory && (
          <>
            {scene && (
              <>
                <img className="drawer-scene" src={scene.src} alt={scene.caption} />
                <p className="drawer-scene-note">{scene.caption}</p>
              </>
            )}
            <div className="drawer-head">
              <span className="drawer-dot" style={{ background: territory.__color }} />
              <h3 className="drawer-title">{territory.name}</h3>
              <button className="drawer-close" onClick={onClose} aria-label="Chiudi">×</button>
            </div>
            <div className="drawer-meta">
              <span className="drawer-year">
                {formatYear(territory.fromYear)} → {formatYear(territory.toYear)}
              </span>
              {flag && (
                <span
                  className="drawer-flag"
                  title={`${flag.label} — ${flag.symbol}`}
                  dangerouslySetInnerHTML={{ __html: flag.svg }}
                />
              )}
            </div>
            {territory.wiki && (
              <a
                className="drawer-link"
                href={`https://en.wikipedia.org/wiki/${encodeURIComponent(territory.wiki)}`}
                target="_blank"
                rel="noreferrer"
              >
                Wikipedia ↗
              </a>
            )}
            {claim && (
              <p className="drawer-claim">
                ⚔ {claim.title}, insieme a {claim.rivals.map((r) => r.label).join(' e ')}
              </p>
            )}
            {confidence && (
              <p className="drawer-confidence">
                Confidenza dichiarata: {Math.round(confidence.confidence * 100)}%
                {' '}({STATUS_LABELS[confidence.status] || confidence.status}) — {confidence.source}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
