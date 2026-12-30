# Atelier de Takiwaltek

Site de présentation des projets de Takiwaltek, publié sur GitHub Pages : https://takiwaltek.github.io/Games/

## Contenu du site

- **Accueil** (`index.html`) : liens vers les projets, nouveautés Steam, widget du Discord Satisfactory France, tchat en direct (Firebase) et lecteur MP3 (à côté du tchat).
- **Calculateur** (`calculateur/`) : planificateur de production Satisfactory. Le code source est dans un autre projet, seul le build est ici.
- **Carte de la base** (`carte/`) : carte Satisfactory.
- **Jeux** :
  - `jeux/chasse-pixels/`
  - `jeux/briques-tombantes/`
  - `jeux/chevalier-des-sables/`
- **À propos** (`a-propos/`).
- **NEON//REVOLUTION** (`1/`) : jeu d'idle sur un réseau cyberpunk. Clic sur le cœur ou touche **Espace** pour générer des octets, touche **M** pour acheter tous les niveaux disponibles, sauvegarde automatique dans le navigateur.

## Lecteur MP3 (accueil)

Le lecteur lit les fichiers listés dans `music/playlist.json`. Pour ajouter un morceau :

1. Copie le fichier `.mp3` dans `music/`. N'ajoute que de la musique dont tu as les droits.
2. Ajoute une entrée dans `tracks` : `{ "title": "Nom affiché", "file": "nom-du-fichier.mp3" }`.

Le dépôt ne liste pas les dossiers automatiquement : le fichier `playlist.json` est la seule source de la playlist.

## Déploiement

Le workflow `.github/workflows/pages.yml` publie le dépôt sur GitHub Pages :

- à chaque push sur `main` ;
- chaque jour à 06 h UTC ;
- en lancement manuel.

Avant la publication, `scripts/fetch-steam-news.mjs` génère le fil des nouveautés Steam de construction, automatisation, gestion et construction de villes. Les jeux à 20 € ou plus sont prioritaires, puis les nouveautés à 10 € minimum complètent le bandeau.

## Administration du tchat

Le bouton **Administration** permet au compte autorisé de se connecter avec Google et de modifier ou supprimer les messages. Aucune donnée de connexion n’est stockée dans ce dépôt.

Dans Firebase :

1. ouvrir **Authentication** une première fois pour initialiser le service ;
2. ouvrir **Méthode de connexion**, activer **Google** et choisir le compte d’assistance ;
3. ajouter `takiwaltek.github.io` dans **Authentication → Settings → Authorized domains** s’il n’y figure pas.

Les permissions d’administration sont définies uniquement dans les règles privées de Realtime Database. Les identifiants nécessaires au fonctionnement du SDK web Firebase sont publics par conception et ne donnent aucun accès administrateur.

## Tester en local

Lance un serveur statique à la racine du dépôt plutôt que d'ouvrir `index.html` directement, car le chargement du fil Steam peut échouer sur un fichier local.

