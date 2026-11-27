# Game Awards

A static SvelteKit app that displays CSV files from the `data` directory. There is
no backend or database.

## Getting started

```sh
npm install
npm run dev
```

Open the address printed by Vite. Replace `data/example.csv` with your own CSV
files, or add more `.csv` files directly to `data`. The first row supplies the
table headings. The example contains fictional data.

CSV files are bundled when the app is built, so rebuild and redeploy after
changing or adding files. The dev server picks up edits; restart it if a newly
added or removed file is not detected.

## Static deployment

```sh
npm run check
npm run build
```

Deploy the contents of `build/` to any static hosting service. To preview the
production build locally, run `npm run preview`.
