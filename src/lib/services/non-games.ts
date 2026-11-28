import type { CsvTable, NonGameCard } from '#lib/models/awards.js';
import { findAwardsTables, findGamesTable } from '#lib/services/award-table-selection.js';
import { nonGameIdentity, nonGameKind } from '#lib/services/candidate-kind.js';

/** Winners from every award table that isn't about games themselves. */
export function listWinningNonGames(tables: CsvTable[]): NonGameCard[] {
	const gamesTable = findGamesTable(tables);
	const nonGameTables = findAwardsTables(tables).filter((table) => table !== gamesTable);

	type Entry = NonGameCard & { seenWins: Set<string>; games: Set<string> };
	const entries = new Map<string, Entry>();

	for (const table of nonGameTables) {
		const kind = nonGameKind(table.name);
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const gamesIndex = columnIndex('associated_games');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			const nominee = row[nomineeIndex]?.trim();
			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			if (!nominee || !winner || nominee !== winner || status === 'pending') continue;

			const year = row[yearIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const category = row[categoryIndex]?.trim();
			if (!year || !category) continue;

			const identity = nonGameIdentity(kind, nominee);
			const key = identity.key;
			let entry = entries.get(key);
			if (!entry) {
				entry = {
					name: identity.name,
					candidateName: nominee,
					kind,
					wins: 0,
					categories: [],
					associatedGames: [],
					seenWins: new Set(),
					games: new Set()
				};
				entries.set(key, entry);
			}

			const winKey = `${year}\u0000${ceremony}\u0000${category}`;
			if (!entry.seenWins.has(winKey)) {
				entry.seenWins.add(winKey);
				entry.wins += 1;
				entry.categories.push({ year, ceremony, category });
			}

			for (const game of (row[gamesIndex]?.trim() ?? '').split(';')) {
				const name = game.trim();
				// Some tables repeat the nominee itself (e.g. publications); skip it.
				if (name && name !== nominee) entry.games.add(name);
			}
		}
	}

	return Array.from(entries.values(), ({ seenWins: _seenWins, games, ...card }) => ({
		...card,
		categories: card.categories.sort(
			(a, b) => Number(a.year) - Number(b.year) || a.category.localeCompare(b.category)
		),
		associatedGames: Array.from(games).sort((a, b) => a.localeCompare(b))
	})).sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name));
}
