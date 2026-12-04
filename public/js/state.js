// État du visiteur, conservé uniquement dans son navigateur (clé unique « archive2046 »).
// Rien n'est envoyé au serveur.
const KEY = 'archive2046';
const VERSION = 2;

const defaults = () => ({
  v: VERSION,
  restored: [],
  anomaliesFound: [],
  mascot: { level: 2, muted: false, minimized: false },
  onboardingDone: false,
  pseudo: '',
  slowBall: false,
  hintLevels: {},
  hintsUsed: 0
});

let memory = null;

function load() {
  if (memory) return memory;
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    stored = null;
  }
  const base = defaults();
  // Les versions précédentes sont fusionnées : les nouveaux champs prennent leur valeur par défaut.
  memory = stored && stored.v <= VERSION
    ? { ...base, ...stored, v: VERSION, mascot: { ...base.mascot, ...stored.mascot }, hintLevels: { ...stored.hintLevels } }
    : base;
  return memory;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* navigation privée ou stockage bloqué : l'état reste en mémoire */
  }
}

export function getState() {
  return load();
}

export function update(fn) {
  load();
  fn(memory);
  save();
  return memory;
}

export function isRestored(id) {
  return load().restored.includes(id);
}

export function markRestored(id) {
  if (isRestored(id)) return false;
  update((s) => s.restored.push(id));
  return true;
}

export function clearAll() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* rien */
  }
  memory = defaults();
}
