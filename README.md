# L'Archive qui s'efface

Musée virtuel des réussites de l'Humanité 2006-2046, réalisé pendant la Nuit de l'Info 2026.

Nous sommes en 2046 et la mémoire de l'Archive s'efface : un mur d'oubli recouvre les œuvres, et la réalité du musée se dérègle par endroits. Le visiteur restaure les souvenirs en jouant au casse-briques, enquête sur les anomalies, et Mémo, le gardien, l'accompagne.

- **Site en ligne :** <https://psi-champ.alwaysdata.net>
- **Statistiques publiques :** <https://psi-champ.alwaysdata.net/stats>
- **Pages à visiter pour chaque jury :** [docs/rendu.md](docs/rendu.md)

## Défis visés

| Défi | Où le voir |
|---|---|
| Sujet national : musée des réussites | Hall, plan, 5 salles thématiques, 20 œuvres avec cartel |
| Capgemini, « Casse-site » | Le mur d'oubli à casser sur chaque œuvre, et la salle bonus « Le mur des préjugés » |
| CESI Saint-Nazaire, « Bug dans la matrice » | 7 anomalies cachées, carnet d'enquête (`/enquete`). Voir la section [Anomalies](#anomalies-à-lire-après-lévaluation) |
| CESI Arras, « Mascotte d'antan » | Mémo, en bas à droite de chaque page. Voir la section [Mascotte](#mascotte) |
| IUT Bayonne, « Conforme by design » | `/mentions-legales`, `/confidentialite`, `/stats`, partage sans traceur, aucun cookie. Dossier : [docs/conformite.pdf](docs/conformite.pdf) (source : [docs/conformite.md](docs/conformite.md)) |
| Brandak | Introduction (3 écrans), carnet d'enquête vide, page 404, salle non restaurée (design détourné), aperçu de lien du hall, carte de Mémo sur le certificat. Voir [docs/note-brandak.md](docs/note-brandak.md) |

## Mascotte

Mémo, le gardien de l'Archive, accompagne la visite. Il réagit à l'entrée dans une salle, à une défaite au casse-briques, à une œuvre restaurée, à une anomalie trouvée et à l'inactivité (45 s). Ses répliques sont dans `public/content/mascot-lines.json`.

Ses réglages s'ouvrent en cliquant sur lui :
- **niveau de bavardage**, de « Discret » à « Insistant ». Au niveau « Insistant » (notre mode « à la Clippy »), il parle plus souvent et s'agite pour attirer l'attention ;
- **silence** : il ne parle plus de lui-même, mais répond encore aux demandes d'indice ;
- **réduire** : il ne garde que sa petite icône.

Vérifié sur le site en ligne le 4 décembre 2026, au clavier seulement : passage au mode « Insistant », puis retour au mode « Discret ». Le réglage reste après un rechargement de la page.

## Lancer en local

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm start
# http://localhost:3000
```

Variables d'environnement facultatives :
- `PORT` : port d'écoute (3000 par défaut) ;
- `BASE_URL` : URL publique utilisée dans les balises Open Graph ;
- `DATA_DIR` : dossier du fichier de statistiques (`./data` par défaut) ;
- `IP` : adresse d'écoute (fournie par l'hébergeur ; sans elle, toutes les interfaces).

## Déploiement

Chaque push sur `main` du dépôt GitLab lance `.gitlab-ci.yml` : vérification du site, puis déploiement automatique sur alwaysdata. Mise en place pas à pas : [docs/deploiement.md](docs/deploiement.md).

## Architecture

- `server.js` : serveur Express. Il sert les pages, injecte les métadonnées Open Graph, compte les visites et génère les illustrations (SVG) et les aperçus de partage (PNG).
- `lib/stats.js` : mesure d'audience sans cookie. Elle enregistre le jour, la page et le domaine référent, sans adresse IP, et purge les données au-delà de 13 mois.
- `lib/art.js` : génération des illustrations des œuvres.
- `views/` : gabarit commun et pages légales.
- `public/content/*.json` : contenus (salles, œuvres, préjugés, répliques de Mémo, anomalies).
- `public/js/` : modules ES sans build. Ils communiquent par un bus d'événements (`events.js`).
  - `exhibition.js` : les pages du musée ;
  - `breakout.js` : le moteur de casse-briques ;
  - `mascot.js` : Mémo ;
  - `anomalies.js` : l'enquête ;
  - `onboarding.js` : l'introduction et le badge ;
  - `certificate.js` : le certificat de restauration ;
  - `share.js` : le partage ;
  - `state.js` : l'état local du visiteur.

Le navigateur ne charge aucune ressource tierce : polices système, images locales, et une politique de sécurité des contenus (CSP) en `'self'`.

---

## Anomalies (à lire après l'évaluation)

> Cette section n'est accessible depuis aucun lien du site, pour préserver l'effet de découverte.

Le musée contient **7 anomalies**, réparties dans 6 zones et de 3 natures différentes. Dans le récit, ce sont des souvenirs corrompus : l'Archive se dégrade et sa réalité se contredit. Le visiteur active le **mode enquête** (la loupe), puis clique, touche ou sélectionne au clavier (Tab, puis Entrée) l'élément suspect. Le carnet d'enquête (`/enquete`) annonce le total et garde la trace des anomalies trouvées. Un mauvais signalement n'entraîne aucune pénalité.

| # | Anomalie | Emplacement | Nature | Intention narrative |
|---|---|---|---|---|
| 1 | **L'horloge qui recule** | Hall, horloge à côté de « 4 décembre 2046 » | Comportement | Le temps de l'Archive n'est plus fiable. Il faut observer quelques secondes pour voir l'horloge reculer de temps en temps. |
| 2 | **Le plan qui sait mal compter** | Page Plan, phrase d'introduction | Contradiction | Le texte annonce « les 5 salles de l'Archive » mais en liste 6, la sixième étant numérotée comme les autres. L'Archive a oublié qu'elle avait ajouté une salle. |
| 3 | **Une année de trop dans le passé** | Salle Santé, vignette « Les vaccins à ARN messager » | Contradiction | La vignette affiche 2002 alors que le cartel de l'œuvre indique 2020. Pour la repérer, il faut comparer deux vues de la même œuvre. |
| 4 | **Une inventrice pas encore née** | Salle Climat, cartel « Le ciment qui respire à l'envers » | Contradiction | Inès Moreau, « née en 2035 », aurait inventé le ciment en 2031. C'est un paradoxe temporel, cohérent avec le thème du voyage dans le futur. |
| 5 | **Un trou noir pas si rond** | Salle Espace, image restaurée de « La première image d'un trou noir » | Visuelle | Le cartel parle d'un « anneau de lumière », mais l'image montre un anneau presque carré. Il faut restaurer l'œuvre pour pouvoir le voir. |
| 6 | **Un copyright venu du passé** | Pied de page de la salle Société | Contradiction | Partout ailleurs le pied de page indique © 2046 ; ici, il affiche © 2026. Ce souvenir de notre présent s'est infiltré dans le futur. |
| 7 | **Le gardien qui ne dort jamais** | Mémo, la mascotte | Comportement | À la première visite, Mémo affirme veiller « sans jamais dormir depuis 2006 ». Après 45 secondes d'inactivité, il avoue « je m'étais endormi ». L'anomalie ne devient signalable qu'après cet aveu : même le guide n'est pas digne de confiance. |

### Indices de Mémo

Le bouton « ? », à côté de Mémo, est toujours disponible, même en mode silence. Il propose deux sortes d'aide :
- **« Que faire ensuite ? »** désigne la prochaine œuvre à restaurer ou la salle la plus abîmée, avec un bouton « Emmène-moi ».
- **« Une anomalie ? »** donne un indice en trois niveaux sur une anomalie non trouvée de la page en cours : d'abord la zone, puis ce qu'il faut observer, puis une piste presque explicite. S'il n'y a plus d'anomalie sur la page, Mémo indique où aller.

Le niveau atteint pour chaque anomalie est mémorisé, et le carnet affiche le nombre d'indices utilisés. Les textes sont dans `public/content/hints.json`, encodés en base64 ; on les régénère avec `node scripts/gen-hints.js`.

Mémo donne aussi des conseils pendant le casse-briques : après chaque balle perdue, et après 20 secondes sans casser de brique. Il propose « Ralentir la balle » dès la première défaite.

Mécanisme technique : chaque élément concerné porte un attribut `data-anomaly`. Les titres et explications sont dans `public/content/anomalies.json`, encodés en base64 pour ne pas être lisibles d'un coup d'œil.

---

Projet sous licence MIT. Les visuels et textes sont des créations de l'équipe ; les œuvres « souvenir du futur » et leurs inventeurs sont imaginaires.
