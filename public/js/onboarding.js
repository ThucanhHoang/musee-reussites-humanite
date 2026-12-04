// Parcours d'introduction (3 écrans) puis badge visiteur.
// Les illustrations viennent du pack Brandak (/assets/img/brandak/onboarding-N.png) si présentes.
import { el } from './content.js';
import { getState, update } from './state.js';
import { emit } from './events.js';

const STEPS = [
  {
    title: 'Nous sommes en 2046',
    text: "Bienvenue dans l'Archive, le musée des réussites de l'Humanité entre 2006 et 2046. Cette nuit, ses souvenirs ont commencé à s'effacer.",
    img: 'onboarding-1'
  },
  {
    title: 'Cassez le mur d\'oubli',
    text: 'Chaque œuvre est cachée derrière un mur de briques. Jouez au casse-briques pour la restaurer (souris, toucher ou flèches du clavier), ou restaurez-la sans jouer.',
    img: 'onboarding-2'
  },
  {
    title: 'La réalité se dérègle',
    text: 'Des anomalies se cachent dans le musée. Activez le mode enquête (la loupe) et notez-les dans votre carnet. Mémo, le gardien, vous aidera.',
    img: 'onboarding-3'
  }
];

function illustration(name) {
  const img = el('img', { src: `/assets/img/brandak/${name}.png`, alt: '', width: 220, height: 220, class: 'onboarding-img' });
  img.addEventListener('error', () => { img.src = `/assets/img/${name}.svg`; }, { once: true });
  return img;
}

export function openOnboarding({ fromHelp = false } = {}) {
  let step = 0;
  const content = el('div', { class: 'onboarding-content' });
  const progress = el('p', { class: 'onboarding-progress muted' });
  const dialog = el('dialog', { class: 'dialog onboarding', 'aria-labelledby': 'onb-title' }, progress, content);

  function finish() {
    update((s) => { s.onboardingDone = true; });
    dialog.close();
  }

  function renderStep() {
    const s = STEPS[step];
    progress.textContent = `Étape ${step + 1} sur ${STEPS.length}`;
    const next = el('button', { type: 'button', class: 'btn btn-primary', onclick: () => { step += 1; if (step < STEPS.length) renderStep(); else renderBadge(); } }, step < STEPS.length - 1 ? 'Suivant' : 'Créer mon badge');
    content.replaceChildren(
      illustration(s.img),
      el('h2', { id: 'onb-title', text: s.title }),
      el('p', { text: s.text }),
      el('div', { class: 'dialog-actions' },
        el('button', { type: 'button', class: 'btn', onclick: finish }, 'Passer'),
        next));
    next.focus();
  }

  function renderBadge() {
    progress.textContent = 'Votre badge visiteur';
    const input = el('input', { type: 'text', id: 'pseudo', maxlength: '24', autocomplete: 'off', value: getState().pseudo || '' });
    const name = el('strong', { class: 'badge-name', text: getState().pseudo || 'Visiteur anonyme' });
    input.addEventListener('input', () => { name.textContent = input.value.trim() || 'Visiteur anonyme'; });
    const badge = el('div', { class: 'visitor-badge', 'aria-hidden': 'true' },
      el('img', { src: '/assets/img/logo.svg', alt: '', width: 48, height: 48 }),
      el('span', { class: 'badge-label', text: 'Je participe à la restauration de l\'Archive · 2046' }),
      name);
    const form = el('form', { class: 'badge-form', onsubmit: (e) => {
      e.preventDefault();
      update((s) => { s.pseudo = input.value.trim(); });
      finish();
    } },
    el('label', { for: 'pseudo' }, 'Pseudonyme (facultatif, conservé uniquement sur votre appareil)'),
    input,
    el('div', { class: 'dialog-actions' }, el('button', { type: 'submit', class: 'btn btn-primary' }, 'Entrer dans l\'Archive')));
    content.replaceChildren(el('h2', { id: 'onb-title', text: 'Votre badge visiteur' }), badge, form);
    input.focus();
  }

  dialog.addEventListener('cancel', () => update((s) => { s.onboardingDone = true; }));
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (!fromHelp) emit('onboarding:done');
  });
  document.body.append(dialog);
  dialog.showModal();
  renderStep();
}

export function maybeOnboard() {
  const page = document.body.dataset.page;
  if (getState().onboardingDone || ['legal', 'stats'].includes(page)) return;
  openOnboarding();
}
