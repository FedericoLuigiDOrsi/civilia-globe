// Scene generate — pilota loop-contenuti-LLM (Concilio 2026-09-17). Immagine
// dipinta AI, non ricostruzione fotografica: onestà epistemica dichiarata a
// chi la vede (drawer-scene-note), non un dettaglio tecnico a parte. Stesso
// pattern additivo di flagsSource.js/claimsSource.js: match per nome+anno
// esatto della polity Cliopatria, dataset piccolo e curato a mano, nessuna
// generazione live, nessuna chiave API nell'app pubblicata.
const NAME_TO_SCENE = [
  {
    name: 'Roman Republic',
    fromYear: -50,
    src: '/data/scenes/roman-forum-repubblica.jpg',
    caption: 'Il Foro Romano, tarda Repubblica — ricostruzione dipinta, non un reperto',
  },
  {
    name: 'Old Kingdom of Egypt',
    fromYear: -2500,
    src: '/data/scenes/giza-antico-regno.jpg',
    caption: 'Giza, Antico Regno — ricostruzione dipinta, non un reperto',
  },
  {
    name: 'Neo-Babylonian Empire',
    fromYear: -600,
    src: '/data/scenes/babilonia-neobabilonese.jpg',
    caption: 'Babilonia sotto Nabucodonosor II — ricostruzione dipinta, non un reperto',
  },
];

export function getSceneForTerritory(name, fromYear) {
  const entry = NAME_TO_SCENE.find((e) => e.name === name && e.fromYear === fromYear);
  return entry ?? null;
}
