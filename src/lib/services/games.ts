import { normalizePlatforms } from '#lib/platforms.js';
import type { CsvTable, GameCard } from '#lib/models/awards.js';
import { findGamesTable } from '#lib/services/award-table-selection.js';
import { gameDataIssues, normalizeReleaseDate, perGameValue } from '#lib/services/game-metadata.js';

export function listWinningGames(tables: CsvTable[]): GameCard[] {
	const table = findGamesTable(tables);
	if (!table) return [];

	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const yearIndex = columnIndex('year');
	const ceremonyIndex = columnIndex('ceremony');
	const categoryIndex = columnIndex('category');
	const nomineeIndex = columnIndex('nominee');
	const gamesIndex = columnIndex('associated_games');
	const releaseDateIndex = columnIndex('first_release_date');
	const releasePlatformsIndex = columnIndex('first_release_platforms');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');

	type GameEntry = GameCard & { seenWins: Set<string> };
	const games = new Map<string, GameEntry>();

	for (const row of table.rows) {
		const nominee = row[nomineeIndex]?.trim();
		const winner = row[winnerIndex]?.trim();
		const status = row[statusIndex]?.trim();
		if (!nominee || !winner || nominee !== winner || status === 'pending') continue;

		const year = row[yearIndex]?.trim();
		const ceremony = row[ceremonyIndex]?.trim() ?? '';
		const category = row[categoryIndex]?.trim();
		if (!year || !category) continue;

		const names = (row[gamesIndex]?.trim() ?? '')
			.split(';')
			.map((name) => name.trim())
			.filter(Boolean);

		for (const name of names) {
			let entry = games.get(name);
			if (!entry) {
				entry = {
					name,
					wins: 0,
					categories: [],
					releaseDate: null,
					releasePlatforms: [],
					dataIssues: [],
					seenWins: new Set()
				};
				games.set(name, entry);
			}

			const winKey = `${year}\u0000${ceremony}\u0000${category}`;
			if (!entry.seenWins.has(winKey)) {
				entry.seenWins.add(winKey);
				entry.wins += 1;
				entry.categories.push({ year, ceremony, category });
			}

			if (!entry.releaseDate) {
				entry.releaseDate = normalizeReleaseDate(perGameValue(row[releaseDateIndex], name));
			}
			if (entry.releasePlatforms.length === 0) {
				entry.releasePlatforms = normalizePlatforms(
					perGameValue(row[releasePlatformsIndex], name)
				);
			}
		}
	}

	return Array.from(games.values(), ({ seenWins: _seenWins, ...card }) => ({
		...card,
		categories: card.categories.sort(
			(a, b) => Number(a.year) - Number(b.year) || a.category.localeCompare(b.category)
		),
		dataIssues: gameDataIssues(card)
	})).sort((a, b) => {
		if (a.wins !== b.wins) return b.wins - a.wins;
		if (a.releaseDate !== b.releaseDate) {
			if (!a.releaseDate) return 1;
			if (!b.releaseDate) return -1;
			return a.releaseDate.localeCompare(b.releaseDate);
		}
		return a.name.localeCompare(b.name);
	});
}
