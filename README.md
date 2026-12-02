# Bill Worou — Portfolio

Portfolio statique en français, avec une direction Ivy League et un espace de navigation inspiré de NvChad : explorateur, onglets, palette de commandes et barre d’état. Le thème est une création pour ce portfolio, sans affiliation à une université ni au projet NvChad.

## Prévisualiser

Depuis ce dossier :

```sh
python3 -m http.server 4173
```

Ouvrir http://localhost:4173. Aucun build ni gestionnaire de paquets nécessaire. Le fichier `vercel.json` existant reste compatible avec un hébergement statique Vercel.

## Interactions

- `⌘ K` / `Ctrl K` ou `?` : palette de commandes ; flèches et Entrée pour naviguer, Échap pour fermer.
- `1` à `4` : présentation, projets, approche, contact.
- Le bouton de thème, dans l’explorateur, alterne entre clair et sombre ; le choix est conservé localement.
- Sur mobile, le menu ouvre l’explorateur. Ses liens sont retirés de la navigation clavier lorsqu’il est fermé.
- Le défilement synchronise l’explorateur, le nom du fichier et la progression.

Les animations d’entrée, de défilement et de parallaxe utilisent GSAP et ScrollTrigger **3.15.1**, servis localement dans `assets/vendor`. Elles sont désactivées si `prefers-reduced-motion: reduce` est actif. Le contenu reste visible sans JavaScript. Les polices Google Fonts disposent de polices de repli système.

## Contenu et sources

- Identité Bill Worou et lien LinkedIn : https://www.linkedin.com/in/bill-worou. Le profil intégral n’étant pas accessible publiquement lors de la création, aucun employeur, diplôme, date d’études ou détail d’expérience n’a été ajouté. Le titre étudiant figurait déjà dans le site d’origine.
- Alias Turing Belmont, intérêts infographie et programmation de jeux : profil public https://github.com/elzemcorem.
- Projet filesystem : https://github.com/elzemcorem/filesystem, description publique et README (écriture, lecture, liste et suppression sur disque virtuel).
- Projet Calendar UI : https://github.com/elzemcorem/calendar-ui, dépôt public HTML. La présentation décrit une exploration d’interface, sans fonctionnalités supplémentaires revendiquées.
- Projet Miss Aude : https://github.com/elzemcorem/miss-aude-skincare, description publique du dépôt.
- Adresse `hello@billworou.com` reprise du site d’origine ; la réception des messages n’a pas été vérifiée.

Les représentations des projets sont des illustrations CSS originales, identifiées comme telles, et ne constituent pas des captures des produits. La sélection ne révèle aucun dépôt privé.

Modifier les textes dans `index.html`, les styles dans `styles.css`, les interactions dans `app.js`. Aucun déploiement ou push n’est nécessaire pour prévisualiser les changements locaux.

## Bibliothèques

GSAP et ScrollTrigger : https://gsap.com — licence https://gsap.com/standard-license (notices d’origine conservées dans les fichiers). Les fichiers ont été récupérés depuis le dépôt officiel https://github.com/greensock/GSAP.
