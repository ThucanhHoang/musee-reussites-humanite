# Note de choix : designs Brandak

Pack utilisé : « Nuit de l'Info · Défi kit » (200 designs), sur brandak.app.

## Notre marque dans Brandak

Plutôt que de garder la marque d'exemple « La Nuit de l'Info », nous avons créé la marque **L'Archive qui s'efface**. Ainsi, chaque design reprend l'identité du site :

- nom : L'Archive qui s'efface ; type : application ;
- slogan : « Musée des réussites de l'Humanité 2006-2046 » ;
- couleurs : principale `#0d1020` (la nuit de l'Archive), secondaire `#6b7cff` (le bleu des briques), accent `#ffd34d` (l'or du sablier) ; ce sont les variables `--bg`, `--accent` et `--gold` de `public/css/style.css` ;
- logo : le sablier-ADN de `public/assets/img/logo.svg`, exporté en PNG.

Nous avons aussi défini une « personne » : **Mémo, Gardien de l'Archive**. C'est notre mascotte. Elle sert aux designs qui affichent un nom et un rôle.

## Designs intégrés

| Design Brandak | Fichier | Où le voir | Pourquoi ce choix |
|---|---|---|---|
| Illustration d'onboarding « Bienvenue » : écran d'appli, badges « Nouveau » et « Terminé » | `public/assets/img/brandak/onboarding-1.png` | Introduction, étape 1 « Nous sommes en 2046 » (première visite, ou Aide > « Revoir l'introduction ») | Un écran qui accueille le visiteur, avec la promesse d'un parcours (« Nouveau », puis « Terminé ») : c'est le début de la restauration. |
| Illustration d'onboarding « Explorer » : grille de cartes et boussole | `public/assets/img/brandak/onboarding-2.png` | Introduction, étape 2 « Cassez le mur d'oubli » | La grille de cartes évoque les briques du mur d'oubli, et la boussole l'exploration des salles. |
| Illustration d'onboarding « Régler » : interrupteurs et palette | `public/assets/img/brandak/onboarding-3.png` | Introduction, étape 3 « La réalité se dérègle » | Des réglages qui basculent : dans l'Archive, la réalité se « dérègle ». Ce sont aussi les réglages de Mémo (discret à bavard, silence). |

| État vide « Recherche sans résultat » : liste et loupe avec un point d'interrogation | `public/assets/img/brandak/carnet-vide.png` | Carnet d'enquête (`/enquete`), tant qu'aucune anomalie n'est trouvée | La loupe est le symbole du mode enquête : le carnet vide invite à chercher. |
| Erreur 404 : lien brisé | `public/assets/img/brandak/souvenir-introuvable.png` | Toute adresse inconnue, page « Souvenir introuvable » | Une page absente devient un souvenir effacé de l'Archive ; le lien brisé dit la mémoire rompue. |

Les images sont exportées en 1080 px par Brandak, puis réduites (720 px pour l'introduction, 480 px pour les états vides) pour alléger les pages : 40 à 50 Ko au lieu de 300 à 480 Ko. Si un fichier manque, le site affiche une illustration SVG de secours.

## Design détourné

**L'écran « Maintenance » devient « Salle en restauration ».**

Dans le pack, ce design (engrenages, outils et barrière de chantier) annonce une application indisponible pour maintenance. Nous l'avons détourné pour une salle du musée dont aucun souvenir n'est encore restauré : `public/assets/img/brandak/salle-en-restauration.png`, sur chaque page de salle (par exemple `/salle/espace`) tant que le compteur est à 0.

- Le message change de sens : ce n'est plus « revenez plus tard » mais « c'est à vous de jouer ». Le texte « Salle en restauration. Aucun souvenir restauré ici pour l'instant. Choisissez une œuvre et cassez son mur d'oubli. » invite à agir.
- Le chantier rejoint notre récit : l'Archive s'efface, et le visiteur est le restaurateur qui la remet en état.
- La barrière rayée rappelle aussi le mur de briques du casse-briques, juste en dessous.

## Designs ajoutés après la mise en ligne

Ces deux designs affichent l'adresse du site : Brandak l'exige avant l'export. Nous les avons donc exportés une fois le site en ligne, avec l'adresse `psi-champ.alwaysdata.net` renseignée dans la marque.

| Design Brandak | Fichier | Où le voir | Pourquoi ce choix |
|---|---|---|---|
| Image OG « Aperçu d'une page » : titre, slogan, adresse et logo (1200 × 630) | `public/assets/img/brandak/og.png` | Aperçu de lien du hall : coller <https://psi-champ.alwaysdata.net> dans Mastodon, Bluesky ou LinkedIn. L'image seule : <https://psi-champ.alwaysdata.net/og/default.png> | C'est la carte de visite du musée quand on partage le lien. Elle porte le nom, le slogan et l'adresse, aux couleurs de la marque. |
| Carte utilisateur « Profil » : nom, rôle, photo, QR code (1080 × 1350) | `public/assets/img/brandak/certificat.png` | Certificat de restauration : restaurer les 4 œuvres d'une salle, puis « Voir mon certificat de restauration » | Voir ci-dessous. |

**La carte utilisateur devient la signature du certificat.** Dans le pack, ce design présente une personne : son nom, son rôle, sa photo. Notre « personne » est Mémo, Gardien de l'Archive. Nous lui avons donné pour photo son propre portrait, le sablier-ADN aux yeux ronds dessiné dans `public/js/mascot.js`, exporté sur fond transparent. Sur le certificat, la carte est posée à gauche, comme un badge : c'est Mémo qui atteste la restauration, et le texte (« Nous certifions que… ») est à droite. Le QR code et l'adresse de la carte renvoient au musée : le certificat téléchargé ramène vers le site.

Les autres pages (salles, œuvres, mur des préjugés) gardent une image d'aperçu générée par notre serveur (`/og/*.png`) aux mêmes couleurs, car elle doit afficher le titre propre à chaque page. Si la génération est impossible sur le serveur, ces pages utilisent aussi l'image Brandak.

## Cohérence visuelle

- Les designs reprennent les trois couleurs du site et son logo ; aucune couleur n'est étrangère au thème sombre et or.
- Les illustrations sont posées sur un fond clair à coins arrondis. Elles forment comme des « cartels » lumineux dans le musée sombre, comme les œuvres restaurées.
- Toutes les images sont servies depuis notre propre domaine : aucune requête vers Brandak n'est faite pendant la visite.

## Captures prises sur le site en ligne

Captures faites le 4 décembre 2026 sur <https://psi-champ.alwaysdata.net>, dans un navigateur sans donnée de visite (pour l'introduction), puis avec une visite en cours.

| Design | Capture |
|---|---|
| Introduction, étape 1 (première visite du hall) | ![Introduction Brandak](captures/onboarding.jpg) |
| Carnet d'enquête vide (`/enquete`) | ![Carnet vide](captures/carnet-vide.jpg) |
| Page 404 « Souvenir introuvable » (`/souvenir-perdu`) | ![Souvenir introuvable](captures/souvenir-introuvable.jpg) |
| Design détourné « Salle en restauration » (`/salle/insolite`, aucune œuvre restaurée) | ![Salle en restauration](captures/salle-en-restauration.jpg) |
| Certificat avec la carte de Mémo (salle Espace entièrement restaurée) | ![Certificat](captures/certificat.jpg) |
| Image d'aperçu de lien du hall (`/og/default.png`) | ![Aperçu de lien](../public/assets/img/brandak/og.png) |
