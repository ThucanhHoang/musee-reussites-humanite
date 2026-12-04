# Rendu : L'Archive qui s'efface

Nuit de l'Info 2026. Une section par jury, avec les pages à visiter.

- **Site :** <https://psi-champ.alwaysdata.net>
- **Code source :** <https://github.com/ThucanhHoang/musee-reussites-humanite>

Conseil : la première visite ouvre une introduction en 3 écrans. Elle se rejoue depuis [Aide](https://psi-champ.alwaysdata.net/aide) > « Revoir l'introduction ».

---

## Sujet national : le musée des réussites de l'Humanité

Nous sommes en 2046. L'Archive qui garde la mémoire des réussites de 2006 à 2046 s'efface : un mur d'oubli recouvre les œuvres. Le visiteur les restaure.

- [Hall](https://psi-champ.alwaysdata.net/) et [plan](https://psi-champ.alwaysdata.net/plan) : 5 salles thématiques, 20 œuvres.
- Une salle : [Espace](https://psi-champ.alwaysdata.net/salle/espace).
- Une œuvre avec son cartel : [Les vaccins à ARN messager](https://psi-champ.alwaysdata.net/oeuvre/arnm).

## Capgemini : « Casse-site »

Le site se casse, littéralement : chaque œuvre est cachée derrière un mur de briques à détruire au casse-briques.

1. Ouvrir une œuvre, par exemple [La première image d'un trou noir](https://psi-champ.alwaysdata.net/oeuvre/trou-noir).
2. Lancer la balle (Espace, Entrée, ou toucher l'écran) et casser le mur. Chaque brique révèle un morceau de l'image.
3. Salle bonus : [le mur des préjugés](https://psi-champ.alwaysdata.net/mur-des-prejuges). On y casse les « c'est impossible » que l'Histoire a démentis.

Jouable à la souris, au doigt ou au clavier (flèches). Après une défaite, Mémo propose de ralentir la balle.

## IUT Bayonne : « Conforme by design »

- [Mentions légales](https://psi-champ.alwaysdata.net/mentions-legales) et [politique de confidentialité](https://psi-champ.alwaysdata.net/confidentialite).
- [Statistiques publiques](https://psi-champ.alwaysdata.net/stats), sans cookie et sans adresse IP.
- **Visite témoin :** ouvrir [/salle/espace](https://psi-champ.alwaysdata.net/salle/espace), puis recharger [/stats](https://psi-champ.alwaysdata.net/stats). La vue apparaît tout de suite.
- Dossier de conformité : [docs/conformite.pdf](conformite.pdf) (source : [conformite.md](conformite.md)). Il contient le registre des traitements, l'exemption de consentement, le partage sans traceur et l'audit du site en ligne.

## Brandak

Huit designs du pack « Nuit de l'Info · Défi kit », à la marque « L'Archive qui s'efface ». Le détail et nos choix sont dans [docs/note-brandak.md](note-brandak.md).

- Introduction : 3 illustrations d'onboarding (première visite, ou Aide > « Revoir l'introduction »).
- [Carnet d'enquête](https://psi-champ.alwaysdata.net/enquete) vide : l'état « recherche sans résultat ».
- [Une page inconnue](https://psi-champ.alwaysdata.net/souvenir-perdu) : l'erreur 404 devient « Souvenir introuvable ».
- **Design détourné :** l'écran « Maintenance » devient « Salle en restauration », sur une salle pas encore restaurée, par exemple [Insolite](https://psi-champ.alwaysdata.net/salle/insolite) à la première visite.
- Image d'aperçu de lien : coller <https://psi-champ.alwaysdata.net> dans Mastodon, Bluesky ou LinkedIn, ou voir [l'image seule](https://psi-champ.alwaysdata.net/og/default.png).
- Carte utilisateur « Mémo, Gardien de l'Archive » : elle signe le certificat, après la restauration des 4 œuvres d'une salle.

## CESI Saint-Nazaire : « Bug dans la matrice »

L'Archive se dégrade : 7 anomalies se cachent dans le musée.

1. Activer le **mode enquête** (la loupe, en haut).
2. Cliquer, toucher ou sélectionner au clavier (Tab, puis Entrée) l'élément suspect.
3. Le [carnet d'enquête](https://psi-champ.alwaysdata.net/enquete) compte les anomalies trouvées.

Mémo donne des indices progressifs (bouton « ? »). La liste complète est dans le README, section « Anomalies (à lire après l'évaluation) ».

## CESI Arras : « Mascotte d'antan »

Mémo, le gardien de l'Archive, est en bas à droite de chaque page.

- Il réagit au contexte : entrée dans une salle, défaite, œuvre restaurée, anomalie trouvée, inactivité.
- Ses réglages s'ouvrent en cliquant sur lui : niveau de bavardage de « Discret » à « Insistant » (le mode « à la Clippy »), mode silence, Mémo réduit. Ils sont mémorisés.
- Il aide sans s'imposer : en mode silence, il répond encore quand on lui demande un indice.
- Il est accessible : réglages au clavier, annonces lues par les lecteurs d'écran, aucune animation si le système demande moins de mouvement.
