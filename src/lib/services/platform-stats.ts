import { normalizePlatforms } from '#lib/platforms.js';
import type { CsvTable, PlatformDetail, PlatformGame, PlatformStats } from '#lib/models/awards.js';
import { findGamesTable } from '#lib/services/award-table-selection.js';
import { candidateSlug } from '#lib/services/candidate-slug.js';
import { normalizeReleaseDate, perGameValue } from '#lib/services/game-metadata.js';

/** Count game award entries for every platform on which each game first launched. */
export function listPlatformDetails(tables: CsvTable[]): PlatformDetail[] {
	const table = findGamesTable(tables);
	if (!table) return [];
	if (table.errors.length > 0) {
		throw new Error(`Could not parse ${table.name}: ${table.errors.join('; ')}`);
	}

	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const yearIndex = columnIndex('year');
	const ceremonyIndex = columnIndex('ceremony');
	const categoryIndex = columnIndex('category');
	const nomineeIndex = columnIndex('nominee');
	const gamesIndex = columnIndex('associated_games');
	const releaseDateIndex = columnIndex('first_release_date');
	const platformsIndex = columnIndex('first_release_platforms');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');

	const games = new Map<string, {
		platforms: Set<string>;
		nominations: Map<string, boolean>;
		releaseDate: string | null;
	}>();
	for (const row of table.rows) {
		const nominee = row[nomineeIndex]?.trim();
		const year = row[yearIndex]?.trim();
		const category = row[categoryIndex]?.trim();
		if (!nominee || !year || !category) continue;

		const ceremony = row[ceremonyIndex]?.trim() ?? '';
		const key = `${year}\u0000${ceremony}\u0000${category}`;
		const isWinner = nominee === row[winnerIndex]?.trim() && row[statusIndex]?.trim() !== 'pending';
		for (const name of (row[gamesIndex] ?? '').split(';').map((game) => game.trim()).filter(Boolean)) {
			let game = games.get(name);
			if (!game) {
				game = { platforms: new Set(), nominations: new Map(), releaseDate: null };
				games.set(name, game);
			}
			game.nominations.set(key, (game.nominations.get(key) ?? false) || isWinner);
			const date = normalizeReleaseDate(perGameValue(row[releaseDateIndex], name));
			if (date && (!game.releaseDate || date < game.releaseDate)) game.releaseDate = date;
			for (const platform of normalizePlatforms(perGameValue(row[platformsIndex], name))) {
				game.platforms.add(platform);
			}
		}
	}

	const platforms = new Map<string | null, PlatformDetail>();
	for (const [name, game] of games) {
		const names: (string | null)[] = game.platforms.size ? [...game.platforms] : [null];
		const wins = [...game.nominations.values()].filter(Boolean).length;
		const candidate: PlatformGame = {
			name,
			wins,
			nominations: game.nominations.size,
			releaseYear: game.releaseDate?.slice(0, 4) ?? null
		};
		for (const platform of names) {
			let stats = platforms.get(platform);
			if (!stats) {
				stats = { platform, slug: '', games: 0, nominations: 0, wins: 0, candidates: [] };
				platforms.set(platform, stats);
			}
			stats.games += 1;
			stats.nominations += game.nominations.size;
			stats.wins += wins;
			stats.candidates.push(candidate);
		}
	}

	const details = [...platforms.values()];
	const slugCounts = new Map<string, number>();
	for (const detail of [...details].sort((a, b) => {
		if (a.platform === null) return b.platform === null ? 0 : -1;
		if (b.platform === null) return 1;
		return a.platform.localeCompare(b.platform);
	})) {
		const base = detail.platform === null ? 'unknown-platform' : candidateSlug(detail.platform);
		const count = (slugCounts.get(base) ?? 0) + 1;
		slugCounts.set(base, count);
		detail.slug = count === 1 ? base : `${base}--${count}`;
		detail.candidates.sort(
			(a, b) => b.wins - a.wins || b.nominations - a.nominations ||
				(b.releaseYear ?? '').localeCompare(a.releaseYear ?? '') ||
				a.name.localeCompare(b.name)
		);
	}
	return details.sort(
		(a, b) => b.wins - a.wins || b.nominations - a.nominations ||
			(a.platform ?? '').localeCompare(b.platform ?? '')
	);
}

export function listPlatformStats(tables: CsvTable[]): PlatformStats[] {
	return listPlatformDetails(tables).map(({ platform, games, nominations, wins }) => ({
		platform, games, nominations, wins
	}));
}
