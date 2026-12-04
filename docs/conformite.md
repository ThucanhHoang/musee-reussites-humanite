# Dossier de conformité : L'Archive qui s'efface

Défi IUT Bayonne, « Conforme by design ». Nuit de l'Info 2026.

- **Site :** <https://psi-champ.alwaysdata.net>
- **Statistiques publiques :** <https://psi-champ.alwaysdata.net/stats>
- **Visite témoin proposée :** ouvrir <https://psi-champ.alwaysdata.net/salle/espace>, puis recharger <https://psi-champ.alwaysdata.net/stats>. La ligne du jour pour `/salle/espace` augmente d'une vue. Le compteur est mis à jour tout de suite, sans délai.
- **Pages légales :** [mentions légales](https://psi-champ.alwaysdata.net/mentions-legales) et [politique de confidentialité](https://psi-champ.alwaysdata.net/confidentialite), liées en pied de chaque page.

## 1. Principe : rien à consentir, car rien n'est déposé

Le site ne dépose **aucun cookie**, ne charge **aucune ressource tierce** (ni police, ni script, ni image, ni vidéo) et ne demande **aucun compte**. Il n'affiche donc pas de bannière de consentement : il n'y a rien à accepter.

Cette règle est appliquée par le serveur lui-même. Chaque réponse envoie une politique de sécurité des contenus (`Content-Security-Policy: default-src 'self'; …`). Le navigateur refuse donc de charger quoi que ce soit hors de notre domaine, même par erreur.

## 2. Registre des traitements

| | Mesure d'audience | Journaux techniques de l'hébergeur |
|---|---|---|
| **Responsable** | L'équipe éditrice (voir les mentions légales) | L'équipe éditrice ; alwaysdata est sous-traitant |
| **Finalité** | Savoir combien de pages sont vues et quelles salles sont visitées | Sécurité et bon fonctionnement du serveur |
| **Données** | Jour, chemin de la page (ex. `/salle/espace`), domaine du site d'origine (ex. `bsky.app`, sans l'adresse complète) | Adresse IP, date, page demandée, navigateur |
| **Ce qui n'est pas collecté** | Ni adresse IP, ni identifiant, ni cookie, ni script dans le navigateur. Un visiteur ne peut pas être suivi d'une page à l'autre. Les robots sont exclus. | — |
| **Base légale** | Intérêt légitime (art. 6.1.f RGPD) | Intérêt légitime (art. 6.1.f RGPD) |
| **Durée** | 13 mois, puis suppression automatique (`lib/stats.js`, `RETENTION_DAYS = 395`) | 365 jours, puis suppression automatique (réglage du compte alwaysdata, Avancé > Logs) |
| **Destinataires** | Chiffres agrégés publics sur `/stats` ; fichier stocké chez l'hébergeur | alwaysdata (Paris, France) |
| **Transfert hors UE** | Aucun | Aucun |

**Stockage local, non transmis.** Le navigateur garde aussi deux informations, qui ne quittent jamais l'appareil :

- `archive2046` (localStorage) : œuvres restaurées, anomalies trouvées, indices utilisés, réglages de Mémo, introduction vue, préférence « balle lente » et pseudonyme facultatif ;
- `archive2046-room-…` (sessionStorage) : salles déjà présentées par Mémo pendant la visite.

Elles sont strictement nécessaires au service demandé : reprendre sa visite et garder ses réglages. Elles sont donc exemptées de consentement (article 82 de la loi Informatique et Libertés). Le lien « Effacer mes données », en pied de chaque page, les supprime aussitôt.

## 3. Pourquoi la mesure d'audience est exemptée de consentement

L'article 82 de la loi Informatique et Libertés impose un consentement pour lire ou écrire des informations dans le terminal du visiteur. Notre mesure **n'écrit et ne lit rien dans le navigateur** : c'est le serveur qui compte les pages qu'il envoie. Elle remplit aussi les conditions de la CNIL pour les mesures d'audience exemptées :

- **finalité limitée** à la mesure de fréquentation du site ;
- **données agrégées** : un compteur par jour et par page, sans identifiant de visiteur ;
- **aucun recoupement** avec un autre traitement, et **aucune transmission** à un tiers ;
- **durée limitée** à 13 mois, avec une purge automatique ;
- **information** du visiteur dans la politique de confidentialité (§ 1), et chiffres publics sur `/stats`.

## 4. Boutons de partage sans traceur

Les boutons Mastodon, Bluesky et LinkedIn sont de **simples liens** (`<a href>`). Aucune requête n'est faite vers ces réseaux tant que le visiteur ne clique pas : pas de widget, pas de script, pas de pixel. Après le clic, un nouvel onglet s'ouvre sur le service choisi, qui applique sa propre politique. Le partage Mastodon passe par toot.kytta.dev, pour choisir son instance.

Les images d'aperçu (Open Graph) sont servies par notre propre domaine (`/og/*.png`).

## 5. Audit du site en ligne (4 décembre 2026)

Pages auditées sur <https://psi-champ.alwaysdata.net> : le hall, `/salle/espace`, une œuvre, `/mur-des-prejuges`, `/enquete`, `/stats`, `/mentions-legales` et `/confidentialite`. Méthode : outils de développement du navigateur, onglets Réseau et Application, après effacement des données du site.

| Contrôle | Résultat |
|---|---|
| Requêtes vers un autre domaine | **Aucune.** Toutes les requêtes vont vers `psi-champ.alwaysdata.net`. |
| Cookies | **Aucun**, ni propriétaire ni tiers. |
| Stockage local | Seulement `archive2046` (localStorage) et `archive2046-room-…` (sessionStorage), comme annoncé. |
| HTTPS | `http://` redirige vers `https://` (301). |
| Persistance des statistiques | Une visite témoin reste dans `/stats` après un redémarrage du site et après un redéploiement. |

Les statistiques n'ont aucun bouton d'administration, ni aucune page cachée : `/stats` montre tout ce que le serveur enregistre.
