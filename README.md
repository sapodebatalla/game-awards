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

Choose **Candidates** to search all nominees and open their awards histories.
Candidate detail pages return to the previous in-app page when available, or
to the candidates list when opened directly.

Search from the homepage for candidates, award categories, or years. Suggestions
link directly to detail pages; choose **See all results** or submit the search
to browse every match. Search matches names without regard to case or accents.

Choose **Winners by category** to browse each award category's winners, with
the Game of the Year category first and results ordered newest to oldest.
Select a category there or on a year page to see its nominees and winners,
grouped by year and ceremony. Pending awards have no winner highlighted.

Game nominations live in `data/geoff-keighley-awards.csv`. Awards given to
non-game nominees — esports teams, players and events, studios, people from
the gaming community, publications, and film/TV adaptations — are kept in the
`data/geoff-keighley-awards-*.csv` files instead. The overview and per-year
pages combine every awards CSV, while the games page only counts wins from the
main games CSV, so a team's, person's, or adaptation's award is never credited
to the game it is associated with.

The full-data view adds a derived `candidate_type` column to award tables.
Game-table entries are identified as games, soundtracks, or performers based
on their award category and associated game; other award tables use their
candidate type from the table they belong to. The `associated_games` column
shows the related game or games where the source data provides them.

**By platform** counts each game's nominations and wins on every platform listed
for its first release. Wins are included in nominations; simultaneous launches
count on each platform, so platform totals overlap. Games without a recorded
first-release platform appear under Unknown platform. Non-game award tables and
entries without an associated game are excluded. Platform names are shown as
recorded in the source data. Select a platform to browse its games ranked by
wins, then nominations, then first-release year (newest first; unknown years
last). Select a game to open its candidate profile; profile totals can include
awards outside the game table used for platform counts.

CSV files are bundled when the app is built, so rebuild and redeploy after
changing or adding files. The dev server picks up edits; restart it if a newly
added or removed file is not detected.

## Architecture

The app uses an MVC-style separation adapted to SvelteKit: CSV data and domain
types are the models, route loaders act as controllers, and Svelte pages and
components are the views. Focused services in `src/lib/services` load and
transform the data during prerendering. `src/lib/awards.ts` retains the existing
exports for compatibility.

## Static deployment

```sh
npm run check
npm run build
```

Deploy the contents of `build/` to any static hosting service. To preview the
production build locally, run `npm run preview`.

### GitHub Pages

In the repository's **Settings → Pages**, set the source to **GitHub Actions**.
The Pages workflow builds and deploys on pushes to `main` or `master`, and can
also be run manually from the Actions tab. Change the workflow's branch filter
if the default branch has a different name.

The workflow builds project sites for `https://<owner>.github.io/<repository>/`
and user or organization sites named `<owner>.github.io` for the domain root.
For a custom domain serving the site at its root, set `BASE_PATH` to an empty
value in the workflow instead.

To build locally for a project site, use `BASE_PATH=/repository npm run build`;
leave it unset for a root deployment.

## Data tools

The `tools` directory contains scripts that enrich the awards CSV with each
game's first release date and platform(s), scraped from the Wikipedia articles
listed in `platform_sources`:

```sh
python3 tools/scrape_releases.py      # fetch & parse infoboxes -> tools/releases.json
python3 tools/add_release_columns.py  # write first_release_* columns into the CSV
```

`scrape_releases.py` caches fetched pages in `tools/wikicache.json`, so reruns
only download new articles. Both intermediate files are gitignored. The
`first_release_date` column uses ISO format (`YYYY-MM-DD`). When the month or
day is unknown, it uses the first day of the month or January 1 respectively;
cancelled games are left blank.
