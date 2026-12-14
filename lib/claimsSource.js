// Livello delle rivendicazioni (Girard, vedi docs/concilio-direzione-2026-09-17.md):
// non ogni coesistenza e' pacifica, alcune sono la stessa pretesa contesa da
// piu' poteri nello stesso anno. Pilota a 3 casi verificati sul dataset
// Cliopatria reale (nome+fromYear esatti della polity in quello snapshot).
// Stesso pattern di lib/flagsSource.js: dataset piccolo e curato a mano,
// match per nome+anno, nessuna modifica al dataset Cliopatria.
let _cache = null;

async function loadClaims() {
  if (_cache) return _cache;
  const res = await fetch('/data/claims.json');
  if (!res.ok) throw new Error(`fetch rivendicazioni: ${res.status}`);
  _cache = await res.json();
  return _cache;
}

// Ritorna { title, wiki, rivals } se il territorio (nome+fromYear esatti)
// e' parte di una rivendicazione contesa, altrimenti null.
export async function getClaimForTerritory(name, fromYear) {
  const claims = await loadClaims();
  for (const claim of claims) {
    const self = claim.claimants.find((c) => c.name === name && c.fromYear === fromYear);
    if (self) {
      const rivals = claim.claimants.filter((c) => c !== self);
      return { title: claim.title, wiki: claim.wiki, rivals };
    }
  }
  return null;
}
