// Moteur d'indices de Mémo : enquête (3 niveaux par anomalie) et navigation.
import { loadJson, loadMuseum, decode } from './content.js';
import { getState, update, isRestored } from './state.js';

const MAX_LEVEL = 3;

/** Indice d'enquête : anomalie de la page en priorité, sinon Mémo lui-même, sinon renvoi vers une autre page. */
export async function nextInvestigationHint(pathname) {
  const { items } = await loadJson('hints');
  const found = getState().anomaliesFound;
  const remaining = items.filter((h) => !found.includes(h.anomaly));
  if (!remaining.length) {
    return { text: 'Vous avez trouvé toutes les anomalies : la réalité de l\'Archive est réparée. Bravo, enquêteur !', done: true };
  }
  const here = remaining.find((h) => h.pages.includes(pathname)) || remaining.find((h) => h.pages.includes('*'));
  if (!here) {
    const other = remaining[0];
    return { text: `Plus rien de bizarre ici, je crois. Allez plutôt fouiller ${other.pageLabel}.`, target: other.pages[0] };
  }
  const level = Math.min(MAX_LEVEL, (getState().hintLevels[here.anomaly] || 0) + 1);
  update((s) => {
    s.hintLevels[here.anomaly] = level;
    s.hintsUsed += 1;
  });
  const more = level < MAX_LEVEL ? ' Redemandez-moi si vous bloquez encore.' : ' Je ne peux pas vous en dire plus !';
  return { text: `Indice ${level}/${MAX_LEVEL} : ${decode(here.levels[level - 1])}${more}`, level, anomaly: here.anomaly, needsInvestigate: true };
}

/** Indique s'il reste une anomalie non trouvée propre à cette page (hors Mémo). */
export async function pageHasAnomaly(pathname) {
  const { items } = await loadJson('hints');
  const found = getState().anomaliesFound;
  return items.some((h) => !found.includes(h.anomaly) && h.pages.includes(pathname));
}

function leastRestoredRoom(museum) {
  let best = null;
  for (const room of museum.rooms) {
    const list = museum.byRoom[room.id];
    const left = list.filter((a) => !isRestored(a.id));
    if (!left.length) continue;
    const ratio = (list.length - left.length) / list.length;
    if (!best || ratio < best.ratio) best = { room, ratio, left };
  }
  return best;
}

/** Indice de navigation : prochaine étape utile, avec la page où aller. */
export async function nextNavigationHint(pathname) {
  const museum = await loadMuseum();
  const [, kind, id] = pathname.split('/');

  if (kind === 'oeuvre') {
    const art = museum.artwork(id);
    if (art && !isRestored(art.id)) {
      return { text: `Ce souvenir est encore effacé : cliquez sur « Restaurer ce souvenir » et cassez toutes les briques. Si c'est trop dur, cochez « Balle lente » ou choisissez « Restaurer sans jouer ».` };
    }
    if (art) {
      const next = museum.byRoom[art.room].find((a) => !isRestored(a.id));
      if (next) return { text: `Cette œuvre est restaurée. Dans la même salle, « ${next.title} » attend encore.`, target: `/oeuvre/${next.id}` };
    }
  }

  if (kind === 'salle') {
    const next = (museum.byRoom[id] || []).find((a) => !isRestored(a.id));
    if (next) return { text: `Commencez par « ${next.title} » : son souvenir est encore effacé.`, target: `/oeuvre/${next.id}` };
  }

  const best = leastRestoredRoom(museum);
  if (best) {
    return { text: `La salle ${best.room.title} est la plus abîmée : ${best.left.length} souvenir${best.left.length > 1 ? 's' : ''} à restaurer.`, target: `/salle/${best.room.id}` };
  }

  const anomaliesLeft = (await loadJson('anomalies')).total - getState().anomaliesFound.length;
  if (anomaliesLeft > 0) {
    return { text: `Tous les souvenirs sont restaurés ! Il reste ${anomaliesLeft} anomalie${anomaliesLeft > 1 ? 's' : ''} à trouver : ouvrez votre carnet d'enquête.`, target: '/enquete' };
  }
  return { text: 'Tout est restauré et toutes les anomalies sont trouvées ! Il vous reste à briser le mur des préjugés.', target: '/mur-des-prejuges' };
}

/** Indique s'il reste quelque chose à faire sur cette page (pour les propositions spontanées). */
export async function pageHasWork(pathname) {
  if (await pageHasAnomaly(pathname)) return true;
  const museum = await loadMuseum();
  const [, kind, id] = pathname.split('/');
  if (kind === 'salle') return (museum.byRoom[id] || []).some((a) => !isRestored(a.id));
  if (kind === 'oeuvre') return !isRestored(id);
  if (pathname === '/') return museum.artworks.some((a) => !isRestored(a.id));
  return false;
}
