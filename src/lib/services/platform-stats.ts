import { normalizePlatforms } from '#lib/platforms.js';
import type { CsvTable, PlatformStats } from '#lib/models/awards.js';
import { findGamesTable } from '#lib/services/award-table-selection.js';
import { perGameValue } from '#lib/services/game-metadata.js';

/** Count game award entries for every platform on which each game first launched. */
export function listPlatformStats(tables: CsvTable[]): PlatformStats[] {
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
	const platformsIndex = columnIndex('first_release_platforms');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');

	const games = new Map<string, { platforms: Set<string>; nominations: Map<string, boolean> }>();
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
				game = { platforms: new Set(), nominations: new Map() };
				games.set(name, game);
			}
			game.nominations.set(key, (game.nominations.get(key) ?? false) || isWinner);
			for (const platform of normalizePlatforms(perGameValue(row[platformsIndex], name))) {
				game.platforms.add(platform);
			}
		}
	}

	const platforms = new Map<string | null, PlatformStats>();
	for (const game of games.values()) {
		const names: (string | null)[] = game.platforms.size ? [...game.platforms] : [null];
		const wins = [...game.nominations.values()].filter(Boolean).length;
		for (const platform of names) {
			let stats = platforms.get(platform);
			if (!stats) {
				stats = { platform, games: 0, nominations: 0, wins: 0 };
				platforms.set(platform, stats);
			}
			stats.games += 1;
			stats.nominations += game.nominations.size;
			stats.wins += wins;
		}
	}
	return [...platforms.values()].sort(
		(a, b) => b.wins - a.wins || b.nominations - a.nominations ||
			(a.platform ?? '').localeCompare(b.platform ?? '')
	);
}
