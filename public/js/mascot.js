// Mémo, gardien de l'Archive : réagit au contexte, donne des indices, se tait quand on le lui demande.
import { el, loadJson, loadMuseum } from './content.js';
import { getState, update, isRestored } from './state.js';
import { on, emit } from './events.js';
import { nextInvestigationHint, nextNavigationHint, pageHasWork } from './hints.js';

const AVATAR = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" class="memo-svg">
  <ellipse class="memo-shadow" cx="50" cy="94" rx="24" ry="4"/>
  <g class="memo-body">
    <path d="M30 12h40M30 88h40" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/>
    <path d="M33 12c0 18 34 20 34 38S33 70 33 88M67 12c0 18-34 20-34 38s34 20 34 38" fill="#1d2440" stroke="#ffd34d" stroke-width="4"/>
    <path d="M40 80h20l-10-9z" fill="#6b7cff"/>
    <g class="memo-eyes"><circle cx="43" cy="38" r="4.5" fill="#fff"/><circle cx="57" cy="38" r="4.5" fill="#fff"/>
      <circle cx="44" cy="39" r="2" fill="#0d1020"/><circle cx="58" cy="39" r="2" fill="#0d1020"/></g>
    <path class="memo-mouth" d="M44 47q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

let lines = null;
let lastSpoke = 0;
let insistTimer = 0;
const said = new Set();

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fill(text, vars) {
  return text.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

export async function initMascot() {
  const root = document.getElementById('mascot-root');
  if (!root) return;
  lines = await loadJson('mascot-lines');
  const state = getState();
  const pathname = location.pathname;

  const bubbleText = el('p', { class: 'mascot-text' });
  const bubbleActions = el('div', { class: 'mascot-actions' });
  const bubbleClose = el('button', { type: 'button', class: 'mascot-close', 'aria-label': 'Fermer la bulle de Mémo' }, '×');
  const bubble = el('div', { class: 'mascot-bubble', hidden: true }, bubbleText, bubbleActions, bubbleClose);
  const live = el('div', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });

  const avatar = el('button', { type: 'button', class: 'mascot-avatar', 'aria-expanded': 'false', 'aria-controls': 'mascot-panel', 'aria-label': 'Mémo, gardien de l\'Archive : ouvrir les réglages' });
  avatar.innerHTML = AVATAR;
  const hintBtn = el('button', { type: 'button', class: 'mascot-hint-btn', 'aria-label': 'Un indice, Mémo ?', title: 'Un indice, Mémo ?' }, '?');

  const levelInput = el('input', { type: 'range', id: 'memo-level', min: '1', max: '4', step: '1', value: String(state.mascot.level), 'aria-describedby': 'memo-level-value' });
  const levelValue = el('output', { id: 'memo-level-value', for: 'memo-level', text: lines.levels[state.mascot.level] });
  const muteInput = el('input', { type: 'checkbox', id: 'memo-mute', checked: state.mascot.muted || null });
  const minimizeBtn = el('button', { type: 'button', class: 'btn btn-small' }, state.mascot.minimized ? 'Agrandir Mémo' : 'Réduire Mémo');
  const closePanel = el('button', { type: 'button', class: 'btn btn-small' }, 'Fermer');
  const panelHint = el('button', { type: 'button', class: 'btn btn-small btn-primary' }, 'Un indice, Mémo ?');
  const panel = el('div', { class: 'mascot-panel', id: 'mascot-panel', hidden: true, role: 'group', 'aria-labelledby': 'memo-panel-title' },
    el('h2', { id: 'memo-panel-title', text: 'Réglages de Mémo' }),
    el('label', { for: 'memo-level' }, 'Niveau de bavardage'),
    el('div', { class: 'range-row' }, el('span', { 'aria-hidden': 'true', text: 'Discret' }), levelInput, el('span', { 'aria-hidden': 'true', text: 'Insistant' })),
    el('p', { class: 'muted' }, 'Réglage actuel : ', levelValue),
    el('label', { class: 'toggle', for: 'memo-mute' }, muteInput, ' Silence (Mémo ne parle plus de lui-même)'),
    el('p', { class: 'muted small', text: 'Même en silence, Mémo répond quand vous lui demandez un indice.' }),
    el('div', { class: 'panel-actions' }, panelHint, minimizeBtn, closePanel));

  const box = el('aside', { class: 'mascot', 'aria-label': 'Mémo, gardien de l\'Archive' }, bubble, panel,
    el('div', { class: 'mascot-dock' }, hintBtn, avatar), live);
  root.replaceChildren(box);

  function applyState() {
    const s = getState().mascot;
    box.classList.toggle('is-minimized', s.minimized);
    box.classList.toggle('is-insistent', s.level === 4 && !s.muted);
    box.classList.toggle('is-muted', s.muted);
    minimizeBtn.textContent = s.minimized ? 'Agrandir Mémo' : 'Réduire Mémo';
    levelValue.textContent = lines.levels[s.level];
    levelInput.setAttribute('aria-valuetext', lines.levels[s.level]);
    clearInterval(insistTimer);
    if (s.level === 4 && !s.muted) {
      insistTimer = setInterval(() => speakEvent('insistent', {}, { force: false }), 12000);
    }
  }

  function hideBubble() {
    bubble.hidden = true;
    box.classList.remove('is-talking');
  }

  /**
   * Affiche une bulle. `sticky` : la bulle reste ouverte (aide demandée ou action importante) ;
   * sinon elle se referme seule. `focus` : place le focus sur la première action (demande au clavier).
   */
  function show(text, actions = [], { mood = 'talk', sticky = actions.length > 0, focus = false } = {}) {
    bubbleText.textContent = text;
    bubbleActions.replaceChildren(...actions.map((a) => el('button', { type: 'button', class: 'btn btn-small btn-primary', onclick: () => { hideBubble(); a.run(); } }, a.label)));
    bubble.hidden = getState().mascot.minimized && actions.length === 0;
    box.dataset.mood = mood;
    box.classList.add('is-talking');
    live.textContent = '';
    setTimeout(() => { live.textContent = `Mémo : ${text}`; }, 50);
    lastSpoke = Date.now();
    clearTimeout(show.timer);
    show.timer = setTimeout(hideBubble, sticky ? 30000 : 10000);
    if (focus && actions.length) bubbleActions.querySelector('button')?.focus();
  }

  function speakEvent(event, vars = {}, { actions = [], mood, once = false, force = false, sticky, ignoreCooldown = false } = {}) {
    const s = getState().mascot;
    const line = lines.lines.find((l) => l.event === event);
    if (!line) return false;
    if (!force) {
      if (s.muted) return false;
      if (s.level < line.level) return false;
      const cooldown = (lines.cooldownSeconds[s.level] || 8) * 1000;
      if (!ignoreCooldown && Date.now() - lastSpoke < cooldown && line.level > 1) return false;
    }
    if (once && said.has(event)) return false;
    said.add(event);
    show(fill(pick(line.texts), vars), actions, { mood, sticky });
    return true;
  }

  /* ---------- Indices ---------- */

  const goTo = (target) => ({ label: 'Emmène-moi', run: () => { location.href = target; } });

  async function giveInvestigationHint(focus) {
    const hint = await nextInvestigationHint(location.pathname);
    const actions = [];
    if (hint.target) actions.push(goTo(hint.target));
    if (hint.needsInvestigate && !document.body.classList.contains('investigating')) {
      actions.push({ label: 'Activer le mode enquête', run: () => document.querySelector('[data-investigate-toggle]')?.click() });
    }
    if (!hint.done && hint.level && hint.level < 3) actions.push({ label: 'Encore un indice', run: () => giveInvestigationHint(true) });
    show(hint.text, actions, { mood: hint.done ? 'happy' : 'talk', sticky: true, focus });
  }

  async function giveNavigationHint(focus) {
    const hint = await nextNavigationHint(location.pathname);
    show(hint.text, hint.target ? [goTo(hint.target)] : [], { sticky: true, focus });
  }

  function askHint({ focus = false } = {}) {
    panel.hidden = true;
    avatar.setAttribute('aria-expanded', 'false');
    show('Que puis-je pour vous ?', [
      { label: 'Que faire ensuite ?', run: () => giveNavigationHint(focus) },
      { label: 'Une anomalie ?', run: () => giveInvestigationHint(focus) }
    ], { sticky: true, focus });
  }
  const offerHint = { label: 'Un indice ?', run: () => askHint({ focus: true }) };

  hintBtn.addEventListener('click', (e) => askHint({ focus: e.detail === 0 }));
  panelHint.addEventListener('click', () => askHint({ focus: true }));

  /* ---------- Contrôles ---------- */

  avatar.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    avatar.setAttribute('aria-expanded', String(open));
    if (open) levelInput.focus();
  });
  const closeAll = () => {
    panel.hidden = true;
    avatar.setAttribute('aria-expanded', 'false');
    avatar.focus();
  };
  closePanel.addEventListener('click', closeAll);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!panel.hidden) closeAll();
      else { hideBubble(); hintBtn.focus(); }
    }
  });
  bubbleClose.addEventListener('click', hideBubble);
  levelInput.addEventListener('input', () => {
    update((s) => { s.mascot.level = Number(levelInput.value); });
    applyState();
  });
  muteInput.addEventListener('change', () => {
    update((s) => { s.mascot.muted = muteInput.checked; });
    if (muteInput.checked) hideBubble();
    applyState();
  });
  minimizeBtn.addEventListener('click', () => {
    update((s) => { s.mascot.minimized = !s.mascot.minimized; });
    if (getState().mascot.minimized) hideBubble();
    applyState();
  });
  applyState();

  /* ---------- Réactions au contexte ---------- */

  const museum = await loadMuseum();
  const leftCount = () => museum.artworks.filter((a) => !isRestored(a.id)).length;
  const page = document.body.dataset.page;
  const hasWork = await pageHasWork(pathname);
  const offer = hasWork ? [offerHint] : [];

  if (!getState().onboardingDone) {
    // L'introduction s'en charge ; Mémo se présente après.
    on('onboarding:done', () => speakEvent('first-visit', {}, { mood: 'happy', once: true, actions: [offerHint], sticky: false }));
  } else if (page === 'hall') {
    speakEvent('room:enter:hall', {}, { actions: offer, sticky: false });
  } else if (page === 'plan' || page === 'enquete') {
    speakEvent(`page:${page}`, {}, { actions: [offerHint], sticky: false });
  }

  on('room:enter', ({ room, artwork }) => {
    if (artwork) {
      if (!isRestored(artwork.id)) speakEvent('artwork:open', {}, { actions: offer, sticky: false });
      return;
    }
    const key = `room-${room.id}`;
    if (!sessionGet(key)) {
      if (speakEvent(`room:enter:${room.id}`, {}, { actions: offer, sticky: false })) sessionSet(key);
    } else if (hasWork) {
      speakEvent('room:again', {}, { actions: offer, sticky: false });
    }
  });
  on('game:start', () => speakEvent('game:start'));
  // Les conseils de jeu répondent à un événement précis : ils passent outre le délai entre répliques.
  on('game:ball-lost', () => speakEvent('game:tip', {}, { mood: 'worried', ignoreCooldown: true }));
  on('game:stalled', () => speakEvent('game:stalled', {}, { ignoreCooldown: true }));
  on('game:lost', ({ consecutive, prejudice }) => {
    if (prejudice) {
      speakEvent('game:lost', {}, { mood: 'worried' });
      return;
    }
    const slow = { label: 'Ralentir la balle', run: () => emit('help:slow-ball') };
    const restore = { label: 'Restaurer sans jouer', run: () => emit('help:restore-now') };
    const muted = getState().mascot.muted;
    if (consecutive >= 2) speakEvent('game:help', {}, { force: !muted, mood: 'worried', actions: [slow, restore] });
    else speakEvent('game:first-loss', {}, { force: !muted, mood: 'worried', actions: [slow] });
  });
  on('artwork:restored', ({ remaining, room }) => {
    if (remaining > 0) speakEvent('artwork:restored', { remaining, room: room.title }, { mood: 'happy', actions: [offerHint], sticky: false });
  });
  on('room:complete', ({ room }) => speakEvent('room:complete', { room: room.title }, { mood: 'happy' }));
  on('anomaly:found', ({ found, total }) => speakEvent('anomaly:found', { found, total }, { mood: 'happy' }));
  on('anomaly:miss', () => speakEvent('anomaly:miss', {}, { actions: [{ label: 'Un indice ?', run: () => giveInvestigationHint(true) }], sticky: false }));
  on('user:idle', () => {
    if (speakEvent('user:idle', { left: leftCount() }, { mood: 'sleepy', actions: [offerHint], sticky: false })) {
      // Mémo a juré ne jamais dormir… et vient d'avouer s'être endormi.
      avatar.dataset.anomaly = 'memo';
    }
  });
}

function sessionGet(k) {
  try { return sessionStorage.getItem(`archive2046-${k}`); } catch { return null; }
}
function sessionSet(k) {
  try { sessionStorage.setItem(`archive2046-${k}`, '1'); } catch { /* rien */ }
}
