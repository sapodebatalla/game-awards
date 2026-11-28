# Repository instructions

## Project overview

Game Awards is a static SvelteKit site that renders CSV data as tables. It has no backend, database, or runtime data API.

- `src/routes/+layout.ts` enables prerendering for every route.
- `src/lib/services/award-tables.ts` discovers and parses `data/*.csv` at build/dev time.
- Route loaders supply page data and `.svelte` files render it.
- `vite.config.ts` configures the SvelteKit plugin and `@sveltejs/adapter-static`; production output is written to `build/`.
- `data/*.csv` is the source of the displayed content. The README also documents this as the user-facing data format.

CSV discovery uses `import.meta.glob('../../../data/*.csv', { eager: true, query: '?raw', import: 'default' })`. Files are sorted by path and Papa Parse is used with `skipEmptyLines: 'greedy'`. The first parsed row is the header; missing header names become `Column N`, and parse errors are surfaced beside the corresponding table. Preserve these behaviors when changing the loader.

## Architecture

Follow an MVC-style separation adapted to SvelteKit's static build:

- Models: CSV data and domain types in `src/lib/models/`.
- Views: route `.svelte` files and reusable components in `src/lib/components/`; keep domain data processing in services while allowing presentation logic in views.
- Controllers: SvelteKit route loaders (`+page.ts` or `+page.server.ts`) coordinate services and provide data to views.
- Services: focused modules in `src/lib/services/` load and transform data; share common domain logic instead of growing a single module.

Use the focused service or model for new imports. `src/lib/awards.ts` is a compatibility export for existing callers, not a place for new logic. Keep controllers and services compatible with prerendering; do not introduce a runtime backend.

## Commands

Install dependencies:

```sh
npm install
```

Development server:

```sh
npm run dev
```

Type and Svelte diagnostics:

```sh
npm run check
```

Continuous diagnostics:

```sh
npm run check:watch
```

Production build:

```sh
npm run build
```

Preview the static build:

```sh
npm run preview
```

The existing Node test file can be run with `node --test tests/platforms.test.mjs`. There is no test script or lint script. After changes, also use `npm run check` and `npm run build`.

## Repository conventions

- Svelte 5 runes mode is enabled for project source in `vite.config.ts`; use `$props()`, `$state()`, and other runes rather than legacy Svelte reactive syntax. Generated dependencies under `node_modules` retain Svelte's default behavior.
- Route files follow SvelteKit conventions: `+page.ts` supplies page data, `+layout.ts` supplies layout configuration, and `.svelte` files render routes.
- After editing files, check whether their logic or UI can be refactored into reusable components or helpers, and refactor when appropriate without introducing unnecessary abstractions.
- `#lib` is mapped to `src/lib` and `#lib/*` to descendants in `package.json`; use this alias for imports from `src/lib`.
- Keep the app fully static. Do not introduce server endpoints or assume runtime filesystem/database access.
- CSV files are bundled into the app. Rebuild after adding, removing, or changing them. Restart the dev server if Vite does not detect a newly added or removed CSV.
- Maintain strict TypeScript settings and Svelte's generated `./$types` imports for route props.
