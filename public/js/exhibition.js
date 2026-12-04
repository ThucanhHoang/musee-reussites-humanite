// Pages du musée : hall, plan, salle, œuvre, mur des préjugés, 404.
import { el, loadMuseum, loadJson, toast, brandakImg } from './content.js';
import { getState, isRestored, markRestored, update } from './state.js';
import { emit, on } from './events.js';
import { createBreakout, artworkBricks, labelBricks, drawStaticWall } from './breakout.js';
import { shareBar } from './share.js';
import { openCertificate } from './certificate.js';

const main = () => document.getElementById('main');
const absolute = (path) => new URL(path, location.origin).href;

function roomProgress(museum, roomId) {
  const list = museum.byRoom[roomId];
  const done = list.filter((a) => isRestored(a.id)).length;
  return { done, total: list.length };
}

export function globalProgress(museum) {
  const total = museum.artworks.length;
  const done = museum.artworks.filter((a) => isRestored(a.id)).length;
  return { done, total, pct: Math.round((done / total) * 100) };
}

function progressBar(done, total, label) {
  return el('div', { class: 'progress' },
    el('div', { class: 'progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done, 'aria-label': label },
      el('div', { class: 'progress-fill', dataset: { pct: Math.round((done / total) * 100) } })),
    el('span', { class: 'progress-text', text: `${done}/${total} souvenirs restaurés` }));
}

// Les largeurs de barres sont posées via le CSSOM (compatible avec la CSP sans style inline).
function applyBars(root = document) {
  root.querySelectorAll('.progress-fill').forEach((f) => { f.style.width = `${f.dataset.pct}%`; });
}

function roomCard(museum, room) {
  const { done, total } = roomProgress(museum, room.id);
  const card = el('li', { class: 'room-card' },
    el('a', { href: `/salle/${room.id}`, class: 'room-link' },
      el('span', { class: 'room-number', text: `Salle ${room.number}` }),
      el('h3', { text: room.title, dataset: { inspectable: '' } }),
      el('p', { text: room.subtitle })),
    progressBar(done, total, `Progression de la salle ${room.title}`));
  card.style.setProperty('--room', room.color);
  return card;
}

/* ---------- Hall ---------- */

function startClock(node) {
  // Horloge de l'Archive : nous sommes en 2046.
  let skip = 0;
  const tick = () => {
    const d = new Date();
    d.setFullYear(2046);
    skip -= 1;
    if (skip <= 0) skip = 7 + Math.floor(Math.random() * 6);
    if (skip === 1) d.setSeconds(d.getSeconds() - 2);
    node.textContent = d.toLocaleTimeString('fr-FR');
    node.dateTime = d.toISOString();
  };
  tick();
  setInterval(tick, 1000);
}

async function renderHall() {
  const museum = await loadMuseum();
  const g = globalProgress(museum);
  const clock = el('time', { class: 'archive-clock', dataset: { anomaly: 'horloge', inspectable: '' } });
  startClock(clock);
  const hero = el('section', { class: 'hero', 'aria-labelledby': 'hall-title' },
    el('p', { class: 'eyebrow' }, 'Hall · 4 décembre 2046 · ', clock),
    el('h1', { id: 'hall-title', dataset: { inspectable: '' } }, 'Bienvenue dans ', el('span', { class: 'accent', text: "l'Archive qui s'efface" })),
    el('p', { class: 'lead', dataset: { inspectable: '' }, text: "Ce musée garde la mémoire des réussites de l'Humanité entre 2006 et 2046. Mais depuis cette nuit, ses souvenirs s'effacent : un mur d'oubli recouvre les œuvres, et la réalité de l'Archive se dérègle par endroits." }),
    el('p', { class: 'lead', text: 'Cassez les murs pour restaurer les souvenirs, et ouvrez l\'œil : des anomalies se cachent dans les salles.' }),
    el('div', { class: 'hero-progress' }, progressBar(g.done, g.total, "Progression globale de l'Archive")),
    el('div', { class: 'hero-actions' },
      el('a', { class: 'btn btn-primary', href: `/salle/${museum.rooms[0].id}` }, 'Commencer la visite'),
      el('a', { class: 'btn', href: '/enquete' }, 'Ouvrir le carnet d\'enquête')));

  const rooms = el('section', { 'aria-labelledby': 'rooms-title' },
    el('h2', { id: 'rooms-title', text: 'Les salles' }),
    el('ul', { class: 'room-grid' }, museum.rooms.map((r) => roomCard(museum, r)),
      el('li', { class: 'room-card room-card-bonus' },
        el('a', { href: '/mur-des-prejuges', class: 'room-link' },
          el('span', { class: 'room-number', text: 'Salle bonus' }),
          el('h3', { text: 'Le mur des préjugés' }),
          el('p', { text: 'Cassez les « c\'est impossible » que l\'Histoire a démentis.' })))));
  main().replaceChildren(hero, rooms);
  applyBars();
}

/* ---------- Plan ---------- */

async function renderPlan() {
  const museum = await loadMuseum();
  const items = museum.rooms.map((r) => {
    const { done, total } = roomProgress(museum, r.id);
    const li = el('li', { class: 'plan-item' },
      el('a', { href: `/salle/${r.id}` }, el('strong', { text: `Salle ${r.number} — ${r.title}` })),
      progressBar(done, total, `Progression de la salle ${r.title}`));
    li.style.setProperty('--room', r.color);
    return li;
  });
  items.push(el('li', { class: 'plan-item' }, el('a', { href: '/mur-des-prejuges' }, el('strong', { text: 'Salle 6 — Le mur des préjugés' })),
    el('p', { class: 'muted', text: 'Salle libre, sans œuvre à restaurer.' })));
  main().replaceChildren(el('section', { class: 'page-plan' },
    el('h1', { text: "Plan de l'Archive" }),
    el('p', { class: 'lead', dataset: { anomaly: 'plan', inspectable: '' }, text: "Les 5 salles de l'Archive, et l'état de leurs souvenirs." }),
    el('ol', { class: 'plan-list' }, items)));
  applyBars();
}

/* ---------- Salle ---------- */

async function renderRoom(id) {
  const museum = await loadMuseum();
  const room = museum.room(id);
  const list = museum.byRoom[id];
  const { done, total } = roomProgress(museum, id);
  const cards = list.map((a) => {
    const restored = isRestored(a.id);
    const yearAttrs = { class: 'art-year', text: String(a.cardYear || a.year), dataset: { inspectable: '' } };
    if (a.cardYear) yearAttrs.dataset.anomaly = 'arnm-annee';
    return el('li', { class: `art-card${restored ? ' is-restored' : ''}` },
      el('a', { href: `/oeuvre/${a.id}`, class: 'art-link' },
        restored
          ? el('img', { src: `/img/oeuvre/${a.id}.svg`, alt: a.alt, width: 400, height: 300, loading: 'lazy' })
          : el('div', { class: 'art-wall', 'aria-hidden': 'true' }),
        el('span', { class: 'art-status', text: restored ? 'Souvenir restauré' : 'Souvenir effacé' }),
        el('h3', { text: a.title }),
        el('span', yearAttrs)));
  });
  const section = el('section', { class: 'page-room', 'aria-labelledby': 'room-title' },
    el('nav', { class: 'breadcrumb', 'aria-label': 'Fil d\'Ariane' }, el('a', { href: '/', text: 'Hall' }), ' › ', el('span', { 'aria-current': 'page', text: `Salle ${room.title}` })),
    el('p', { class: 'eyebrow', text: `Salle ${room.number}` }),
    el('h1', { id: 'room-title', text: room.title, dataset: { inspectable: '' } }),
    el('p', { class: 'subtitle', text: room.subtitle }),
    el('p', { class: 'lead', text: room.intro, dataset: { inspectable: '' } }),
    progressBar(done, total, `Progression de la salle ${room.title}`),
    done === total
      ? el('p', {}, el('button', { type: 'button', class: 'btn btn-primary', onclick: () => openCertificate(room) }, 'Voir mon certificat de restauration'))
      : null,
    done === 0
      ? el('div', { class: 'empty-state' }, brandakImg('salle-en-restauration', '/assets/img/empty-room.svg', 120),
        el('p', {}, el('strong', { text: 'Salle en restauration. ' }), 'Aucun souvenir restauré ici pour l\'instant. Choisissez une œuvre et cassez son mur d\'oubli.'))
      : null,
    el('ul', { class: 'art-grid' }, cards),
    shareBar({ url: absolute(`/salle/${id}`), title: `Salle ${room.title}` }));
  main().replaceChildren(section);
  applyBars();
  emit('room:enter', { room });
}

/* ---------- Œuvre ---------- */

function cartel(a, room) {
  const inventors = el('dd', { text: a.inventors, dataset: { inspectable: '' } });
  if (a.id === 'ciment-carbone') inventors.dataset.anomaly = 'ciment-naissance';
  return el('section', { class: 'cartel', 'aria-label': 'Cartel de l\'œuvre' },
    el('p', { class: `kind kind-${a.kind}`, text: a.kind === 'futur' ? 'Souvenir du futur (2026-2046)' : 'Réussite réelle (2006-2026)' }),
    el('dl', {},
      el('dt', { text: 'Année' }), el('dd', { text: String(a.year), dataset: { inspectable: '' } }),
      el('dt', { text: 'À l\'origine' }), inventors,
      el('dt', { text: 'Salle' }), el('dd', {}, el('a', { href: `/salle/${room.id}`, text: room.title }))),
    el('p', { class: 'cartel-desc', text: a.description, dataset: { inspectable: '' } }));
}

const losses = new Map();

async function renderArtwork(id) {
  const museum = await loadMuseum();
  const a = museum.artwork(id);
  const room = museum.room(a.room);
  const siblings = museum.byRoom[a.room];
  const idx = siblings.findIndex((s) => s.id === id);
  const prev = siblings[(idx - 1 + siblings.length) % siblings.length];
  const next = siblings[(idx + 1) % siblings.length];

  const img = el('img', { src: `/img/oeuvre/${a.id}.svg`, alt: a.alt, width: 800, height: 600, class: 'art-image', dataset: { inspectable: '' } });
  if (a.id === 'trou-noir') img.dataset.anomaly = 'trou-noir-carre';
  const canvas = el('canvas', { class: 'wall-canvas', tabindex: '-1', 'aria-label': 'Casse-briques : déplacez la raquette avec les flèches gauche et droite, lancez la balle avec Espace.' });
  const frame = el('figure', { class: 'art-frame' }, img, canvas);
  const status = el('p', { class: 'game-status', role: 'status', 'aria-live': 'polite' });
  const actions = el('div', { class: 'art-actions' });
  const cartelSlot = el('div', { class: 'cartel-slot' });
  const broken = new Set();
  let engine = null;

  function slowToggle() {
    const id2 = 'slow-ball';
    const input = el('input', { type: 'checkbox', id: id2, checked: getState().slowBall || null });
    input.addEventListener('change', () => update((s) => { s.slowBall = input.checked; }));
    return el('label', { class: 'toggle', for: id2 }, input, ' Balle lente');
  }

  function showRestored(fromGame) {
    canvas.remove();
    frame.classList.add('restored');
    actions.replaceChildren();
    cartelSlot.replaceChildren(cartel(a, room), shareBar({ url: absolute(`/oeuvre/${a.id}`), title: a.title }));
    if (fromGame) status.textContent = 'Souvenir restauré ! Le cartel de l\'œuvre est de nouveau lisible.';
  }

  function restore(how) {
    engine?.destroy();
    const isNew = markRestored(a.id);
    showRestored(true);
    if (isNew) {
      const remaining = siblings.filter((s) => !isRestored(s.id)).length;
      emit('artwork:restored', { artwork: a, room, remaining, how });
      document.dispatchEvent(new CustomEvent('progress:changed'));
      if (remaining === 0) {
        emit('room:complete', { room });
        setTimeout(() => openCertificate(room), 600);
      }
    }
  }

  function play() {
    engine?.destroy();
    status.textContent = 'Partie en cours : cassez toutes les briques.';
    engine = createBreakout({
      canvas,
      bricks: artworkBricks(),
      broken,
      slow: getState().slowBall,
      onWin: () => { losses.set(a.id, 0); restore('jeu'); },
      onLifeLost: (n) => {
        status.textContent = `Balle perdue. Il vous reste ${n} balle${n > 1 ? 's' : ''}.`;
        emit('game:ball-lost', { artwork: a, livesLeft: n });
      },
      onStall: () => emit('game:stalled', { artwork: a }),
      onLose: () => {
        const count = (losses.get(a.id) || 0) + 1;
        losses.set(a.id, count);
        status.textContent = `Partie perdue… ${engine.remaining} briques restent. Les briques cassées le restent.`;
        actions.replaceChildren(
          el('button', { type: 'button', class: 'btn btn-primary', onclick: play }, 'Réessayer'),
          el('button', { type: 'button', class: 'btn', onclick: () => restore('sans-jeu') }, 'Restaurer sans jouer'),
          slowToggle());
        emit('game:lost', { artwork: a, consecutive: count });
      }
    });
    actions.replaceChildren(el('button', { type: 'button', class: 'btn', onclick: () => restore('sans-jeu') }, 'Restaurer sans jouer'));
    canvas.focus();
    engine.start();
    emit('game:start', { artwork: a });
  }

  const offHelpSlow = on('help:slow-ball', () => { update((s) => { s.slowBall = true; }); toast('Balle ralentie'); play(); });
  const offHelpRestore = on('help:restore-now', () => restore('aide-memo'));
  window.addEventListener('pagehide', () => { offHelpSlow(); offHelpRestore(); }, { once: true });

  const section = el('article', { class: 'page-artwork', 'aria-labelledby': 'art-title' },
    el('nav', { class: 'breadcrumb', 'aria-label': 'Fil d\'Ariane' }, el('a', { href: '/', text: 'Hall' }), ' › ', el('a', { href: `/salle/${room.id}`, text: `Salle ${room.title}` }), ' › ', el('span', { 'aria-current': 'page', text: a.title })),
    el('h1', { id: 'art-title', text: a.title, dataset: { inspectable: '' } }),
    frame, status, actions, cartelSlot,
    el('nav', { class: 'art-nav', 'aria-label': 'Œuvres de la salle' },
      el('a', { href: `/oeuvre/${prev.id}`, rel: 'prev' }, `← ${prev.title}`),
      el('a', { href: `/oeuvre/${next.id}`, rel: 'next' }, `${next.title} →`)));
  main().replaceChildren(section);

  if (isRestored(a.id)) {
    showRestored(false);
  } else {
    drawStaticWall(canvas);
    status.textContent = 'Ce souvenir est recouvert par le mur d\'oubli.';
    actions.replaceChildren(
      el('button', { type: 'button', class: 'btn btn-primary', onclick: play }, 'Restaurer ce souvenir'),
      el('button', { type: 'button', class: 'btn', onclick: () => restore('sans-jeu') }, 'Restaurer sans jouer'),
      slowToggle());
  }
  emit('room:enter', { room, artwork: a });
}

/* ---------- Mur des préjugés ---------- */

async function renderPrejudices() {
  const items = await loadJson('prejudices');
  const canvas = el('canvas', { class: 'wall-canvas prejudice-canvas', tabindex: '0', 'aria-label': 'Mur des préjugés : déplacez la raquette avec les flèches, lancez avec Espace.' });
  const reveal = el('p', { class: 'prejudice-reveal', role: 'status', 'aria-live': 'polite', text: 'Chaque brique cassée révèle l\'invention qui a démenti la phrase.' });
  const listItems = items.map((p) => el('li', { dataset: { phrase: p.phrase } }, el('q', { text: p.phrase }), ' — ', el('span', { class: 'muted', text: 'à briser' })));
  const list = el('ul', { class: 'prejudice-list' }, listItems);
  const actions = el('div', { class: 'art-actions' });
  let engine = null;
  const broken = new Set();

  function play() {
    engine?.destroy();
    engine = createBreakout({
      canvas,
      mode: 'label',
      bricks: labelBricks(items),
      broken,
      slow: getState().slowBall,
      onBreak: (b) => {
        const p = b.data;
        reveal.textContent = `« ${p.phrase} » Démenti en ${p.year} : ${p.invention}.`;
        const li = listItems[b.id];
        li.replaceChildren(el('s', {}, el('q', { text: p.phrase })), ' — ', el('strong', { text: `${p.invention} (${p.year})` }));
      },
      onWin: () => { reveal.textContent = 'Tous les préjugés sont tombés. Rien n\'est impossible !'; actions.replaceChildren(); },
      onLose: () => {
        reveal.textContent = 'Partie perdue. Les briques déjà cassées le restent.';
        actions.replaceChildren(el('button', { type: 'button', class: 'btn btn-primary', onclick: play }, 'Réessayer'));
        emit('game:lost', { prejudice: true, consecutive: 1 });
      }
    });
    actions.replaceChildren();
    canvas.focus();
    engine.start();
  }

  main().replaceChildren(el('section', { class: 'page-prejudices', 'aria-labelledby': 'prej-title' },
    el('nav', { class: 'breadcrumb', 'aria-label': 'Fil d\'Ariane' }, el('a', { href: '/', text: 'Hall' }), ' › ', el('span', { 'aria-current': 'page', text: 'Le mur des préjugés' })),
    el('p', { class: 'eyebrow', text: 'Salle bonus' }),
    el('h1', { id: 'prej-title', text: 'Le mur des préjugés' }),
    el('p', { class: 'lead', text: 'Ces phrases ont toutes été prononcées un jour. L\'Histoire leur a donné tort. À vous de les briser.' }),
    el('figure', { class: 'art-frame prejudice-frame' }, canvas),
    reveal, actions,
    el('h2', { text: 'Les préjugés du mur' }), list,
    shareBar({ url: absolute('/mur-des-prejuges'), title: 'Le mur des préjugés' })));
  createBreakout({ canvas, mode: 'label', bricks: labelBricks(items), broken, preview: true }).destroy();
  actions.replaceChildren(el('button', { type: 'button', class: 'btn btn-primary', onclick: play }, 'Lancer la balle'));
  emit('room:enter', { room: { id: 'prejuges', title: 'Le mur des préjugés' } });
}

function render404() {
  main().replaceChildren(el('section', { class: 'page-404' },
    brandakImg('souvenir-introuvable', null, 220),
    el('h1', { text: 'Souvenir introuvable' }),
    el('p', { class: 'lead', text: 'Cette page a été entièrement effacée de l\'Archive… ou n\'a jamais existé.' }),
    el('p', {}, el('a', { class: 'btn btn-primary', href: '/' }, 'Retour au hall'))));
}

export async function renderPage(page, id) {
  switch (page) {
    case 'hall': return renderHall();
    case 'plan': return renderPlan();
    case 'salle': return renderRoom(id);
    case 'oeuvre': return renderArtwork(id);
    case 'prejuges': return renderPrejudices();
    case '404': return render404();
    default: return undefined;
  }
}
