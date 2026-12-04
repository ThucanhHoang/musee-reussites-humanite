// Génère anomalies.json (titres et explications encodés en base64).
const fs = require('fs');
const out = process.argv[2];
const b = (s) => Buffer.from(s, 'utf8').toString('base64');
const items = [
  ['horloge', 'Hall', 'comportement', "L'horloge qui recule", "De temps en temps, l'horloge du hall recule de quelques secondes : le temps de l'Archive n'est plus fiable."],
  ['plan', 'Plan', 'contradiction', 'Le plan qui sait mal compter', 'Le plan annonce « les 5 salles de l\'Archive » mais en liste 6, la sixième étant numérotée comme les autres.'],
  ['arnm-annee', 'Salle Santé', 'contradiction', 'Une année de trop dans le passé', 'La vignette des vaccins à ARN messager affiche 2002, alors que leur cartel indique 2020.'],
  ['ciment-naissance', 'Salle Climat', 'contradiction', 'Une inventrice pas encore née', 'Inès Moreau aurait inventé le ciment qui respire à l\'envers en 2031… alors qu\'elle est née en 2035.'],
  ['trou-noir-carre', 'Salle Espace', 'visuelle', 'Un trou noir pas si rond', 'Le cartel parle d\'un anneau de lumière, mais l\'image restaurée montre un anneau… presque carré.'],
  ['footer', 'Salle Société', 'contradiction', 'Un copyright venu du passé', 'Partout, le pied de page indique © 2046, sauf dans la salle Société où il affiche © 2026.'],
  ['memo', 'Mémo', 'comportement', 'Le gardien qui ne dort jamais', 'Mémo affirme veiller « sans jamais dormir depuis 2006 », puis avoue s\'être endormi quand vous restez inactif.']
];
const data = {
  total: items.length,
  items: items.map(([id, zone, nature, title, explanation]) => ({ id, zone, nature, title: b(title), explanation: b(explanation) }))
};
fs.writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
console.log(`${items.length} anomalies écrites dans ${out}`);
