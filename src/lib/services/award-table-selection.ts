import type { CsvTable } from '#lib/models/awards.js';

export function isAwardsTable(candidate: CsvTable): boolean {
	return ['year', 'category', 'winner'].every((name) =>
		candidate.columns.some((column) => column.toLowerCase() === name)
	);
}

/** The table of game nominations (the only one carrying release/platform data). */
export function findGamesTable(tables: CsvTable[]): CsvTable | undefined {
	return tables.find(
		(candidate) =>
			isAwardsTable(candidate) &&
			candidate.columns.some((column) => column.toLowerCase() === 'first_release_date')
	);
}

/**
 * All award tables (games plus esports teams/players, adaptations, people, …),
 * with the games table first.
 */
export function findAwardsTables(tables: CsvTable[]): CsvTable[] {
	const awards = tables.filter(isAwardsTable);
	const games = findGamesTable(tables);
	return games ? [games, ...awards.filter((table) => table !== games)] : awards;
}
