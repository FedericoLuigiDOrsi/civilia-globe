// Bandiere/stendardi storici — dataset generato via Workflow (vedi
// docs/superpowers/specs/2026-09-16-bandiere-storiche-workflow-design.md)
// e via ricerca diretta in sessione (17/09) per le lineage aggiuntive.
// L'associazione territorio -> epoca e' per NOME esatto della polity
// Cliopatria. Il solo nome NON basta sempre: alcuni nomi sono omonimi fra
// polity diverse nel dataset (es. "Kingdom of Italy" = regno longobardo
// medievale 587-960 E Regno d'Italia post-unitario 1885-1904) o hanno range
// anno sporchi (il dataset a volte tiene un'etichetta storica anche su
// bucket successivi alla sua reale fine). Per questo ogni voce puo' avere
// un minYear/maxYear opzionale, verificato contro il fromYear del
// territorio cliccato, non solo il nome.
const NAME_TO_FLAG = [
  { name: 'Roman Kingdom', id: 'roma-antica' },
  { name: 'Roman Republic', id: 'roma-antica' },
  { name: 'Roman Empire', id: 'roma-antica' },
  { name: 'Western Roman Empire', id: 'roma-antica' },
  { name: 'Papal States', id: 'roma-medievale' },
  { name: 'Kingdom of Sardinia', id: 'roma-moderna' },
  // omonimo: solo l'entrata post-unificazione (1885-1904) è il Regno
  // d'Italia del tricolore — quella medievale (587-960) resta senza badge.
  { name: 'Kingdom of Italy', id: 'roma-moderna', minYear: 1800 },
  { name: 'Republic of Italy', id: 'roma-contemporanea' },

  { name: 'Byzantine Empire', id: 'bisanzio' },
  { name: 'Ottoman Empire', id: 'ottomani' },

  { name: 'Qing Dynasty', id: 'qing' },
  { name: 'Republic of China', id: 'cina-repubblicana' },
  { name: "People's Republic of China", id: 'cina-popolare' },

  { name: 'Achaemenid Empire', id: 'persia-achemenide' },
  { name: 'Qajar Dynasty', id: 'persia-qajar' },
  { name: 'Pahlavi Dynasty', id: 'persia-pahlavi' },
  { name: 'Islamic Republic of Iran', id: 'iran-repubblica-islamica' },

  { name: 'Mongol Empire', id: 'mongoli' },
];

const FLAG_FILES = [
  '/data/flags/roma-italia.json',
  '/data/flags/bisanzio-ottomani.json',
  '/data/flags/cina.json',
  '/data/flags/persia.json',
  '/data/flags/mongoli.json',
];

let _cache = null;

async function loadFlags() {
  if (_cache) return _cache;
  const responses = await Promise.all(FLAG_FILES.map((url) => fetch(url)));
  const arrays = await Promise.all(
    responses.map(async (res, i) => {
      if (!res.ok) throw new Error(`fetch bandiere ${FLAG_FILES[i]}: ${res.status}`);
      return res.json();
    })
  );
  _cache = new Map(arrays.flat().map((f) => [f.id, f]));
  return _cache;
}

// Ritorna la voce del dataset per un dato nome+anno di territorio, o null
// se la linea storica di quel territorio non e' ancora coperta o l'anno
// cade fuori dal minYear/maxYear dichiarato per quel nome (omonimi).
export async function getFlagForTerritory(name, fromYear) {
  const entry = NAME_TO_FLAG.find(
    (e) =>
      e.name === name &&
      (e.minYear === undefined || fromYear === undefined || fromYear >= e.minYear) &&
      (e.maxYear === undefined || fromYear === undefined || fromYear <= e.maxYear)
  );
  if (!entry) return null;
  const flags = await loadFlags();
  return flags.get(entry.id) ?? null;
}
