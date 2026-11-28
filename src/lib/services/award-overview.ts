import type { AwardsOverview, CsvTable } from '#lib/models/awards.js';
import { findAwardsTables } from '#lib/services/award-table-selection.js';

export function summarizeAwards(tables: CsvTable[]): AwardsOverview | null {
	const awardTables = findAwardsTables(tables);
	if (awardTables.length === 0) return null;

	const entriesByYear = new Map<string, number>();
	const categories = new Set<string>();
	const ceremonies = new Set<string>();
	const seenAwards = new Set<string>();
	const winnerTotals = new Map<string, number>();
	const errors: string[] = [];
	let totalEntries = 0;

	for (const table of awardTables) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const categoryIndex = columnIndex('category');
		const ceremonyIndex = columnIndex('ceremony');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		totalEntries += table.rows.length;
		errors.push(...table.errors.map((error) => `${table.name}: ${error}`));

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const category = row[categoryIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim();
			if (year) entriesByYear.set(year, (entriesByYear.get(year) ?? 0) + 1);
			if (category) categories.add(category);
			if (ceremony) ceremonies.add(ceremony);

			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			if (!year || !category || !winner || status !== 'awarded') continue;

			const awardKey = `${year}\u0000${ceremony ?? ''}\u0000${category}`;
			if (seenAwards.has(awardKey)) continue;
			seenAwards.add(awardKey);
			winnerTotals.set(winner, (winnerTotals.get(winner) ?? 0) + 1);
		}
	}

	const years = Array.from(entriesByYear.keys()).sort((a, b) => Number(a) - Number(b));
	const leadingWinners = Array.from(winnerTotals, ([name, wins]) => ({ name, wins }))
		.sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name))
		.slice(0, 5);

	return {
		name: awardTables[0].name,
		errors,
		totalEntries,
		years,
		categoryCount: categories.size,
		ceremonyCount: ceremonies.size,
		entriesByYear: years.map((year) => ({ year, count: entriesByYear.get(year) ?? 0 })),
		leadingWinners
	};
}

export function listAwardYears(tables: CsvTable[]): string[] {
	const years = new Set<string>();
	for (const table of findAwardsTables(tables)) {
		const yearIndex = table.columns.findIndex((column) => column.toLowerCase() === 'year');
		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			if (year) years.add(year);
		}
	}

	return Array.from(years).sort((a, b) => Number(b) - Number(a));
}
