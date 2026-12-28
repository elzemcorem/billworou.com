# billworou.com

Portfolio statique en français, habillé comme NvChad. Vite et three.js.

```sh
npm install
npm run dev
npm run build
```

## Clavier

- `t` puis `h` : liste des thèmes. `j`/`k` ou flèches pour prévisualiser, Entrée pour appliquer, Échap pour annuler.
- `1` à `4` : sections. `j`/`k` : défilement.

## Code

- `src/ascii.js` : scènes three.js rendues hors écran, puis converties en caractères dans les `<pre data-ascii>`. Pause hors écran, image fixe avec `prefers-reduced-motion`.
- `src/themes.js` et `src/themes.css` : pour ajouter un thème, une ligne dans la liste et un bloc de variables. Palettes de NvChad/base46, licence dans `public/assets/licenses`.
- `public/theme-boot.js` : applique le thème enregistré avant le premier rendu.
- `vercel.json` : la CSP autorise le JSON-LD par son empreinte SHA-256, à recalculer si ce bloc change.

La branche `main` est publiée par Vercel (projet `billworou-com`).
