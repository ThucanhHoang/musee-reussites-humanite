// Génère public/content/hints.json : 3 niveaux d'indice par anomalie, encodés en base64.
// Usage : node scripts/gen-hints.js
const fs = require('fs');
const path = require('path');

const b = (s) => Buffer.from(s, 'utf8').toString('base64');

const hints = [
  {
    anomaly: 'horloge',
    pages: ['/'],
    pageLabel: 'le hall',
    levels: [
      'Une anomalie se cache dans le hall.',
      'Le temps est-il vraiment fiable ici ? Regardez ce qui bouge dans le hall.',
      'Fixez l\'horloge du hall une dizaine de secondes, et comptez bien chaque seconde.'
    ]
  },
  {
    anomaly: 'plan',
    pages: ['/plan'],
    pageLabel: 'le plan de l\'Archive',
    levels: [
      'Le plan de l\'Archive cache quelque chose.',
      'Comparez ce que le plan annonce et ce qu\'il montre réellement.',
      'Comptez les salles listées sur le plan, puis relisez sa phrase d\'introduction.'
    ]
  },
  {
    anomaly: 'arnm-annee',
    pages: ['/salle/sante', '/oeuvre/arnm'],
    pageLabel: 'la salle Santé',
    levels: [
      'Une anomalie se cache dans la salle Santé. Restaurez ses œuvres pour lire leurs cartels.',
      'Une même œuvre ne semble pas dater de la même année partout dans la salle.',
      'Comparez l\'année affichée sous chaque vignette de la salle avec celle du cartel de l\'œuvre.'
    ]
  },
  {
    anomaly: 'ciment-naissance',
    pages: ['/salle/climat', '/oeuvre/ciment-carbone'],
    pageLabel: 'la salle Climat',
    levels: [
      'Une anomalie se cache dans la salle Climat. Restaurez ses œuvres pour lire leurs cartels.',
      'Lisez les cartels jusqu\'à la ligne « À l\'origine » : qui a inventé quoi, et quand ?',
      'L\'une des personnes citées avait un âge… très surprenant au moment de son invention. Comparez les dates.'
    ]
  },
  {
    anomaly: 'trou-noir-carre',
    pages: ['/salle/espace', '/oeuvre/trou-noir'],
    pageLabel: 'la salle Espace',
    levels: [
      'Une anomalie se cache dans la salle Espace. Elle n\'apparaît qu\'une fois un souvenir restauré.',
      'Comparez ce que raconte un cartel avec ce que montre son image.',
      'Une image censée montrer un anneau de lumière… a-t-elle vraiment la bonne forme ?'
    ]
  },
  {
    anomaly: 'footer',
    pages: ['/salle/societe'],
    pageLabel: 'la salle Société',
    levels: [
      'Une anomalie se cache dans la salle Société.',
      'Ne regardez pas seulement les œuvres : descendez tout en bas de la page.',
      'Comparez le pied de page de la salle Société avec celui des autres pages.'
    ]
  },
  {
    anomaly: 'memo',
    pages: ['*'],
    pageLabel: 'moi, Mémo',
    levels: [
      'Et si l\'une des anomalies, c\'était… moi ?',
      'Souvenez-vous de ce que je vous ai dit en arrivant. Puis laissez-moi tranquille un moment.',
      'Ne touchez à rien pendant 45 secondes, écoutez ce que je dis, comparez avec ma présentation… puis signalez-moi en mode enquête.'
    ]
  }
];

const out = path.join(__dirname, '..', 'public', 'content', 'hints.json');
const data = { items: hints.map((h) => ({ ...h, levels: h.levels.map(b) })) };
fs.writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
console.log(`${hints.length} entrées d'indices écrites dans ${out}`);
