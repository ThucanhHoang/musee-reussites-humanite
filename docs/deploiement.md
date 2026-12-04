# Déploiement automatique : GitLab CI vers alwaysdata

À chaque push sur `main`, GitLab vérifie le site puis le déploie sur alwaysdata. Les autres branches et les merge requests ne lancent que la vérification.

```
push ──> verifier (npm ci, démarrage, pages en 200, 404, visite témoin dans /stats)
             │
             └── sur main seulement ──> deployer (rsync via SSH, npm ci sur le serveur, redémarrage du site)
```

Pourquoi pas GitLab Pages : Pages ne sert que des fichiers statiques. Le compteur de visites (`/stats`, exigé pour le défi « Conforme by design ») et les images de partage générées par le serveur ne fonctionneraient plus.

## 1. Côté alwaysdata (une seule fois)

1. **Créer le compte** sur alwaysdata.com, en offre gratuite. Le nom du compte donne l'adresse du site : `https://<compte>.alwaysdata.net`.
2. **Créer le site** dans Web > Sites > Ajouter un site :
   - **Type** : Node.js ;
   - **Adresse** : `<compte>.alwaysdata.net` ;
   - **Commande** : `node /home/<compte>/musee/server.js` ;
   - **Variables d'environnement** :
     ```
     BASE_URL=https://<compte>.alwaysdata.net
     DATA_DIR=/home/<compte>/data
     ```
     `DATA_DIR` est hors du dossier de l'application : le déploiement remplace `musee/` à chaque fois, mais les statistiques ne doivent pas être effacées. Pas besoin de définir `PORT` ni `IP` : alwaysdata les fournit, et `server.js` les lit.
   - **Forcer le HTTPS** dans l'onglet SSL du site.
   - Noter l'**identifiant du site**, le nombre dans l'URL de la page d'administration du site (`…/site/<id>/`).
3. **Accès SSH**, dans Accès distant > SSH : activer l'utilisateur SSH du compte et autoriser la connexion par clé.
4. **Jeton d'API (facultatif)** : Profil > Tokens. alwaysdata exige d'activer la double authentification pour en créer un. Sans jeton, le site redémarre quand même : la CI écrit l'identifiant du commit dans `.deploy-id`, `server.js` le voit en 10 s au plus et s'arrête, et alwaysdata le relance à la requête suivante.

## 2. Clé SSH dédiée au déploiement

Sur ton PC, dans PowerShell, crée une clé réservée à GitLab, sans phrase de passe :

```powershell
ssh-keygen -t ed25519 -C "gitlab-ci-musee" -f "$env:USERPROFILE\.ssh\gitlab_musee" -N '""'
```

- Copier le contenu de `gitlab_musee.pub` dans les clés autorisées de l'utilisateur SSH alwaysdata (Accès distant > SSH > clés).
- Récupérer l'empreinte du serveur pour la variable `SSH_KNOWN_HOSTS` :

```powershell
ssh-keyscan ssh-<compte>.alwaysdata.net
```

## 3. Côté GitLab

1. Créer un projet **vide** (sans README) sur GitLab. La branche par défaut doit s'appeler `main`.
2. Dans Settings > CI/CD > Variables, ajouter :

| Variable | Valeur | Options |
|---|---|---|
| `ALWAYSDATA_ACCOUNT` | nom du compte | — |
| `ALWAYSDATA_SITE_ID` *(facultatif, avec le jeton)* | identifiant du site | — |
| `ALWAYSDATA_API_KEY` *(facultatif)* | jeton d'API | Masked, Protected |
| `SSH_PRIVATE_KEY` | contenu de `gitlab_musee` (la clé **privée**) | type **File**, Visible (une clé multiligne ne peut pas être masquée), Protected |
| `SSH_KNOWN_HOSTS` | sortie de `ssh-keyscan` | Protected |
| `APP_DIR` *(facultatif)* | `/home/<compte>/musee` par défaut | — |

« Protected » limite ces variables à la branche protégée `main` : une branche de test ne peut pas déployer.

3. Ajouter le dépôt GitLab comme second remote et y pousser `main` :

```powershell
git remote add gitlab https://forge.iut-larochelle.fr/hbrignon/musee-reussites-humanite.git
```

```powershell
git push gitlab main
```

GitHub reste le remote `origin`. Pour qu'un seul `git push origin main` publie sur les deux dépôts, ajouter les deux adresses d'envoi à `origin` (réglage local, à faire une fois par poste) :

```powershell
git remote set-url --add --push origin https://github.com/ThucanhHoang/musee-reussites-humanite.git
```

```powershell
git remote set-url --add --push origin https://forge.iut-larochelle.fr/hbrignon/musee-reussites-humanite.git
```

## 4. Vérifier

- Dans GitLab, Build > Pipelines : les deux jobs `verifier` et `deployer` sont verts.
- Ouvrir `https://<compte>.alwaysdata.net` : le hall s'affiche.
- Visite témoin : ouvrir `/salle/espace`, puis `/stats`. La visite apparaît.
- Redéployer, en poussant un petit commit sur `main` : la visite est toujours dans `/stats`, car `DATA_DIR` est conservé.

## Dépannage

| Symptôme | Cause probable |
|---|---|
| `deployer` échoue avec « Variables alwaysdata manquantes » | Variables non définies, ou non « Protected » alors que `main` est protégée |
| `Host key verification failed` | `SSH_KNOWN_HOSTS` vide ou pris sur un autre hôte |
| `Permission denied (publickey)` | Clé publique non ajoutée côté alwaysdata, ou clé privée mal collée (elle doit finir par un retour à la ligne) |
| Le redémarrage renvoie 404 | Mauvais `ALWAYSDATA_SITE_ID`. Vérifier aussi l'action de redémarrage dans l'API (`https://api.alwaysdata.com/v1/site/doc/`) |
| Le site affiche une erreur 502 | Commande du site incorrecte. Voir les journaux dans `/home/<compte>/admin/logs/` |
