// Point d'entrée : branche les modules selon la page.
import { loadMuseum, toast } from './content.js';
import { clearAll } from './state.js';
import { emit } from './events.js';
import { renderPage, globalProgress } from './exhibition.js';
import { initMascot } from './mascot.js';
import { initAnomalies, renderNotebook } from './anomalies.js';
import { maybeOnboard, openOnboarding } from './onboarding.js';

const { page, id } = document.body.dataset;

// Couleur d'accent de la salle (posée via le CSSOM, compatible CSP).
const roomColor = document.querySelector('meta[name="room-color"]')?.content;
if (roomColor) document.documentElement.style.setProperty('--room', roomColor);

// Pied de page : inspectable, et anomalie dans la salle Société.
const footerText = document.querySelector('.site-footer p');
if (footerText) {
  footerText.dataset.inspectable = '';
  if (page === 'salle' && id === 'societe') footerText.dataset.anomaly = 'footer';
}

// Lien actif dans la navigation.
document.querySelectorAll('.nav-list a').forEach((a) => {
  if (a.getAttribute('href') === location.pathname) a.setAttribute('aria-current', 'page');
});

async function updateHeaderProgress() {
  const meter = document.querySelector('[data-global-progress]');
  if (!meter) return;
  const g = globalProgress(await loadMuseum());
  meter.textContent = `Archive restaurée : ${g.pct} %`;
}
document.addEventListener('progress:changed', updateHeaderProgress);

document.querySelector('[data-reset-all]')?.addEventListener('click', () => {
  if (!window.confirm('Effacer votre progression, vos anomalies trouvées, votre pseudonyme et les réglages de Mémo de ce navigateur ?')) return;
  clearAll();
  try { sessionStorage.clear(); } catch { /* rien */ }
  toast('Vos données ont été effacées de ce navigateur.');
  setTimeout(() => location.reload(), 800);
});

// Inactivité prolongée : 45 secondes sans interaction.
const IDLE_MS = 45000;
let idleTimer = 0;
function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => emit('user:idle'), IDLE_MS);
}
['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach((t) => window.addEventListener(t, resetIdle, { passive: true }));
resetIdle();

async function start() {
  try {
    await initAnomalies();
    await initMascot();
    if (page === 'enquete') await renderNotebook();
    else await renderPage(page, id);
    if (page === 'aide') document.querySelector('[data-replay-onboarding]')?.addEventListener('click', () => openOnboarding({ fromHelp: true }));
    updateHeaderProgress();
    maybeOnboard();
  } catch (e) {
    console.error(e);
    toast('Une partie de l\'Archive n\'a pas pu être chargée.');
  }
}

start();
