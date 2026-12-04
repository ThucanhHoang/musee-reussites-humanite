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

## Designs prévus après la mise en ligne

L'image d'aperçu de lien (Open Graph) et la carte utilisateur (prévue pour le certificat de restauration) affichent l'adresse du site. Brandak exige donc cette adresse avant l'export. Nous les ajouterons après le déploiement. D'ici là, les aperçus de lien utilisent des images générées par notre serveur (`/og/*.png`), aux mêmes couleurs.

## Cohérence visuelle

- Les designs reprennent les trois couleurs du site et son logo ; aucune couleur n'est étrangère au thème sombre et or.
- Les illustrations sont posées sur un fond clair à coins arrondis. Elles forment comme des « cartels » lumineux dans le musée sombre, comme les œuvres restaurées.
- Toutes les images sont servies depuis notre propre domaine : aucune requête vers Brandak n'est faite pendant la visite.
