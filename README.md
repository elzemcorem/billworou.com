# Portfolio de Bill Worou

Site statique en français : présentation, projets, profil et contact. La navigation reprend l’explorateur, les onglets et la palette de commandes de NvChad. La typographie Bitter, Source Sans 3 et IBM Plex Mono accompagne une palette vert profond et papier clair.

## Prévisualisation

```sh
python3 -m http.server 4173
```

Ouvrir http://localhost:4173. Aucun build ni installation de dépendances n’est nécessaire.

## Fonctionnement

- `⌘ K` / `Ctrl K` ou `?` ouvre la palette. Flèches et Entrée pour naviguer, Échap pour fermer.
- `1` à `4` ouvre une section.
- Le thème clair ou sombre est conservé dans le navigateur lorsque le stockage est disponible.
- Sur mobile, le menu ouvre l’explorateur. Ses liens sont inaccessibles au clavier quand il est fermé.
- Le défilement synchronise les fichiers actifs et la progression. Il ne déclenche aucune animation.
- L’ouverture de la palette utilise GSAP 3.15.1 local pour une transition de 140 ms, désactivée avec `prefers-reduced-motion`.
- Le contenu, les liens et les extraits de code restent consultables sans JavaScript. Le détail JavaScript du calendrier utilise un élément `<details>` natif.

## Contenu vérifiable

La page présente deux dépôts publics et renvoie à des versions précises :

- `filesystem` : https://github.com/elzemcorem/filesystem/tree/108a9dd72e93f77c14b874c1bd44e58c2123e96d. L’interface C affichée provient de `include/func.h` ; seuls les retours à la ligne sont adaptés.
- `calendar-ui` : https://github.com/elzemcorem/calendar-ui/tree/5a09351246b1f55f49d5d6760d9fa329e01d6dca. Le code affiché provient de `script.js`. La page précise qu’il s’agit d’un prototype d’interface, sans connexion à un service de calendrier.

Miss Aude a été retiré de la sélection car son dépôt public était vide lors de la vérification. Il n’y a pas de maquette fictive, de faux avis ou de statistiques commerciales.

Identité, alias et centres d’intérêt : https://github.com/elzemcorem. Lien de parcours : https://www.linkedin.com/in/bill-worou. Aucun employeur, diplôme ou détail de formation non vérifié n’a été ajouté. Le titre étudiant et l’adresse `hello@billworou.com` proviennent du site d’origine ; la réception des messages n’est pas vérifiée.

## Métadonnées et sécurité

- Titre, description, Open Graph, Twitter Card et données structurées `Person`.
- `assets/social.png` : image de partage typographique 1200 × 630 ; source vectorielle dans `assets/social.svg`.
- Favicon BW personnalisé.
- En-têtes dans `vercel.json` : CSP, protection contre l’intégration en iframe, `nosniff`, politique de référent et restrictions caméra/microphone/géolocalisation.
- Le JSON-LD inline est autorisé par son empreinte SHA-256. **Toute modification de ce bloc nécessite de recalculer son empreinte dans la CSP.**
- Polices depuis Google Fonts, scripts locaux, aucune télémétrie et aucun service de données côté client.
- Les chemins inconnus renvoient une vraie erreur 404 ; pas de réécriture universelle vers l’accueil.

L’image Open Graph utilise l’adresse de production enregistrée dans le dépôt, `https://billworou-com.vercel.app`. Après ajout d’un domaine personnalisé vérifié, mettre à jour les adresses Open Graph et Twitter dans `index.html`.

## Publication

Le projet Vercel existant est `billworou-com`. Son intégration GitHub publie la branche `main` du dépôt `elzemcorem/billworou.com`. Vérifier le statut Vercel du commit avant d’annoncer un déploiement réussi.

GSAP : https://gsap.com/standard-license. Notice d’origine conservée dans `assets/vendor/gsap.min.js`.
