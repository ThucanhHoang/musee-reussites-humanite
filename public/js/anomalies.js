// Anomalies de réalité et carnet d'enquête.
import { el, loadJson, decode, toast, brandakImg } from './content.js';
import { getState, update } from './state.js';
import { emit } from './events.js';

let data = null;
let investigating = false;
let toggleBtn = null;

function updateBadge() {
  const badge = document.querySelector('[data-anomaly-count]');
  if (!badge || !data) return;
  const found = getState().anomaliesFound.length;
  badge.textContent = `${found}/${data.total}`;
  badge.setAttribute('aria-label', `${found} anomalies trouvées sur ${data.total}`);
}

function setInvestigating(onOff) {
  investigating = onOff;
  document.body.classList.toggle('investigating', onOff);
  toggleBtn?.setAttribute('aria-pressed', String(onOff));
  if (toggleBtn) toggleBtn.lastChild.textContent = onOff ? 'Quitter le mode enquête' : 'Mode enquête';
  document.querySelectorAll('[data-inspectable], [data-anomaly]').forEach((n) => {
    if (onOff) {
      if (!n.hasAttribute('tabindex')) { n.setAttribute('tabindex', '0'); n.dataset.tabAdded = '1'; }
    } else if (n.dataset.tabAdded) {
      n.removeAttribute('tabindex');
      delete n.dataset.tabAdded;
    }
  });
  toast(onOff ? 'Mode enquête : cliquez (ou Entrée) sur ce qui vous semble anormal. Échap pour quitter.' : 'Mode enquête désactivé');
}

function inspect(target) {
  const hit = target.closest('[data-anomaly]');
  const id = hit?.dataset.anomaly;
  const item = id && data.items.find((i) => i.id === id);
  if (!item) {
    toast('Rien d\'anormal ici… à première vue.');
    emit('anomaly:miss');
    return;
  }
  if (getState().anomaliesFound.includes(id)) {
    toast(`Déjà dans le carnet : ${decode(item.title)}`);
    return;
  }
  update((s) => s.anomaliesFound.push(id));
  updateBadge();
  hit.classList.add('anomaly-revealed');
  const found = getState().anomaliesFound.length;
  toast(`Anomalie trouvée : ${decode(item.title)} (${found}/${data.total})`);
  emit('anomaly:found', { id, found, total: data.total });
}

function allowed(target) {
  return target.closest('[data-investigate-toggle], .mascot-panel, .mascot-bubble, .mascot-hint-btn, dialog, .site-footer [data-reset-all]');
}

export async function initAnomalies() {
  data = await loadJson('anomalies');
  updateBadge();

  toggleBtn = el('button', { type: 'button', class: 'btn btn-small investigate-toggle', 'aria-pressed': 'false', dataset: { investigateToggle: '' } },
    el('img', { src: '/assets/img/loupe.svg', alt: '', width: 18, height: 18 }), 'Mode enquête');
  toggleBtn.addEventListener('click', () => setInvestigating(!investigating));
  document.querySelector('.site-header')?.append(toggleBtn);

  document.addEventListener('click', (e) => {
    if (!investigating || allowed(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    inspect(e.target);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (!investigating) return;
    if (e.key === 'Escape') { setInvestigating(false); return; }
    if (e.key === 'Enter' && !allowed(e.target) && e.target !== document.body) {
      e.preventDefault();
      e.stopPropagation();
      inspect(e.target);
    }
  }, true);

  // Les éléments ajoutés plus tard (rendu asynchrone) doivent aussi devenir focalisables en mode enquête.
  new MutationObserver(() => { if (investigating) setInvestigating(true); }).observe(document.getElementById('main'), { childList: true });
}

export async function renderNotebook() {
  const d = data || (await loadJson('anomalies'));
  const found = getState().anomaliesFound;
  const main = document.getElementById('main');
  const intro = el('section', { class: 'notebook-intro' },
    el('h1', { text: 'Carnet d\'enquête' }),
    el('p', { class: 'lead', text: `La réalité de l'Archive est corrompue. ${d.total} anomalies se cachent dans le musée : des informations qui se contredisent, des images qui clochent, des comportements étranges.` }),
    el('p', { text: `Vous en avez trouvé ${found.length} sur ${d.total}.` }),
    el('p', { class: 'muted', text: `${getState().hintsUsed} indice${getState().hintsUsed > 1 ? 's' : ''} utilisé${getState().hintsUsed > 1 ? 's' : ''}. Bloqué ? Demandez à Mémo avec le bouton « ? » à côté de lui.` }),
    el('h2', { text: 'Comment enquêter ?' }),
    el('ol', {},
      el('li', { text: 'Activez le « Mode enquête » avec le bouton loupe en haut de la page.' }),
      el('li', { text: 'Cliquez, touchez ou sélectionnez au clavier (Tab puis Entrée) l\'élément qui vous semble anormal.' }),
      el('li', { text: 'Si c\'est bien une anomalie, elle s\'inscrit dans ce carnet. Sinon, aucune pénalité : continuez à chercher.' })),
    el('p', { class: 'muted', text: 'Indice : lisez les cartels jusqu\'au bout, regardez bien les images restaurées… et ne faites pas une confiance aveugle à tout le monde.' }));

  let body;
  if (!found.length) {
    body = el('div', { class: 'empty-state' },
      brandakImg('carnet-vide', '/assets/img/empty-notebook.svg', 140),
      el('p', { text: 'Votre carnet est vide. Activez le mode enquête et partez observer les salles.' }));
  } else {
    body = el('ul', { class: 'notebook-list' }, d.items.filter((i) => found.includes(i.id)).map((i) => el('li', { class: 'notebook-item' },
      el('h3', { text: decode(i.title) }),
      el('p', { class: 'muted', text: `${i.zone} · anomalie ${i.nature}` }),
      el('p', { text: decode(i.explanation) }))));
  }
  const reset = el('button', { type: 'button', class: 'btn btn-small', onclick: () => {
    update((s) => { s.anomaliesFound = []; s.hintLevels = {}; s.hintsUsed = 0; });
    updateBadge();
    renderNotebook();
  } }, 'Recommencer l\'enquête');
  main.replaceChildren(intro, el('section', { 'aria-label': 'Anomalies trouvées' }, body), found.length ? reset : '');
}
