# Game Awards

A static SvelteKit app with an awards overview and a searchable full-data page.
It reads CSV files from the `data` directory and has no backend or database.

## Getting started

```sh
npm install
npm run dev
```

Open the address printed by Vite to see the awards overview. Choose **See full
data** to search and browse the complete CSV table. Add more `.csv` files
directly to `data`; the first row supplies the table headings.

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
