// Confidenza storiografica dichiarata da AtlasPI (Soil911/AtlasPI, Apache-2.0),
// non inferita da noi come il velo di desaturazione in territoriesSource.js —
// vedi taccuino AtlasPI 2026-09-17 per l'audit completo. Le due cose
// convivono di proposito: il velo e' un segnale ambientale sempre attivo
// (geometria copiata avanti = confine tenuto costante), questa e' una nota
// rara e puntuale, mostrata solo dove AtlasPI ha davvero una voce.
//
// Match per intervallo, non per anno esatto: AtlasPI tiene un solo poligono
// per l'intera vita di un'entita' (mediana 333 anni, vedi taccuino), quindi
// il fromYear di un bucket Cliopatria va verificato contro [yearStart,
// yearEnd] di AtlasPI, non contro un valore singolo. I nomi non combaciano
// fra i due dataset (es. "Roman Republic" qui è "Res Publica Romana" li'):
// mappa curata a mano, verificata sui file grezzi del repo AtlasPI, non
// per sentito dire dal loro README.
const NAME_TO_CONFIDENCE = [
  {
    cliopatriaName: 'Roman Republic',
    atlasName: 'Res Publica Romana',
    yearStart: -509,
    yearEnd: -27,
    confidence: 0.85,
    status: 'confirmed',
  },
  {
    cliopatriaName: 'Roman Empire',
    atlasName: 'Imperium Romanum',
    yearStart: -27,
    yearEnd: 476,
    confidence: 0.9,
    status: 'confirmed',
  },
  {
    cliopatriaName: 'Old Kingdom of Egypt',
    atlasName: 'tꜣ.wy (Old Kingdom)',
    yearStart: -2686,
    yearEnd: -2160,
    confidence: 0.75,
    status: 'confirmed',
  },
];

export function getConfidenceForTerritory(name, fromYear) {
  const entry = NAME_TO_CONFIDENCE.find(
    (e) => e.cliopatriaName === name && fromYear >= e.yearStart && fromYear <= e.yearEnd
  );
  if (!entry) return null;
  return { confidence: entry.confidence, status: entry.status, source: entry.atlasName };
}
