import type { AwardCategoryDetail, AwardCategoryWinners, CategoryWinner, CsvTable, YearCategory, YearNominee } from '#lib/models/awards.js';
import { findAwardsTables, findGamesTable } from '#lib/services/award-table-selection.js';
import { candidateSlug } from '#lib/services/candidate-slug.js';

export function listAwardWinnersByCategory(tables: CsvTable[]): AwardCategoryWinners[] {
	const gamesTable = findGamesTable(tables);
	const categories = new Map<
		string,
		{ winners: Map<string, CategoryWinner>; games: Set<string> }
	>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');
		const candidateTypeIndex = columnIndex('candidate_type');

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const category = row[categoryIndex]?.trim();
			const winner = row[winnerIndex]?.trim();
			if (!year || !category || !winner || row[statusIndex]?.trim() === 'pending') continue;

			let categoryWinners = categories.get(category);
			if (!categoryWinners) {
				categoryWinners = { winners: new Map(), games: new Set() };
				categories.set(category, categoryWinners);
			}

			const key = `${year}\u0000${ceremony}\u0000${winner}`;
			if (!categoryWinners.winners.has(key)) {
				categoryWinners.winners.set(key, { year, ceremony, name: winner });
			}
			if (
				table === gamesTable &&
				row[nomineeIndex]?.trim() === winner &&
				row[candidateTypeIndex]?.trim() === 'Game'
			) {
				categoryWinners.games.add(winner);
			}
		}
	}

	return Array.from(categories, ([category, { winners, games }]) => ({
		category,
		gameCount: games.size,
		winners: Array.from(winners.values()).sort(
			(a, b) => Number(b.year) - Number(a.year) || a.ceremony.localeCompare(b.ceremony)
		)
	})).sort((a, b) => {
		const aIsGameOfTheYear = a.category.toLowerCase() === 'game of the year';
		const bIsGameOfTheYear = b.category.toLowerCase() === 'game of the year';
		if (aIsGameOfTheYear !== bIsGameOfTheYear) return aIsGameOfTheYear ? -1 : 1;
		return b.gameCount - a.gameCount || a.category.localeCompare(b.category);
	});
}

export function getAwardsForYear(tables: CsvTable[], year: string): YearCategory[] {
	const categories = new Map<string, YearCategory>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			if (row[yearIndex]?.trim() !== year) continue;
			const category = row[categoryIndex]?.trim();
			const nominee = row[nomineeIndex]?.trim();
			if (!category || !nominee) continue;

			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const key = `${ceremony}\u0000${category}`;
			let entry = categories.get(key);
			if (!entry) {
				entry = { ceremony, category, nominees: [] };
				categories.set(key, entry);
			}

			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			entry.nominees.push({
				name: nominee,
				isWinner: Boolean(winner) && nominee === winner && status !== 'pending'
			});
		}
	}

	return Array.from(categories.values());
}

export function listAwardCategoryDetails(tables: CsvTable[]): AwardCategoryDetail[] {
	type Result = {
		year: string;
		ceremony: string;
		nominees: Map<string, YearNominee>;
		winners: Set<string>;
	};
	const categories = new Map<string, Map<string, Result>>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const category = row[categoryIndex]?.trim();
			if (!year || !category) continue;
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			let results = categories.get(category);
			if (!results) {
				results = new Map();
				categories.set(category, results);
			}
			const key = `${year}\u0000${ceremony}`;
			let result = results.get(key);
			if (!result) {
				result = { year, ceremony, nominees: new Map(), winners: new Set() };
				results.set(key, result);
			}
			const nominee = row[nomineeIndex]?.trim();
			if (nominee && !result.nominees.has(nominee)) {
				result.nominees.set(nominee, { name: nominee, isWinner: false });
			}
			if (row[statusIndex]?.trim() !== 'pending') {
				for (const winner of (row[winnerIndex] ?? '').split(';')) {
					if (winner.trim()) result.winners.add(winner.trim());
				}
			}
		}
	}

	const normalizeName = (name: string) =>
		name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const slugCounts = new Map<string, number>();
	return Array.from(categories, ([category, results]) => ({ category, results }))
		.sort((a, b) => a.category.localeCompare(b.category))
		.map(({ category, results }) => {
			const baseSlug = candidateSlug(category);
			const count = (slugCounts.get(baseSlug) ?? 0) + 1;
			slugCounts.set(baseSlug, count);
			return {
				category,
				slug: count > 1 ? `${baseSlug}--${count}` : baseSlug,
				results: Array.from(results.values(), ({ year, ceremony, nominees, winners }) => {
					for (const winner of winners) {
						const matchingNominees = Array.from(nominees.values()).filter(
							(nominee) => normalizeName(nominee.name) === normalizeName(winner)
						);
						if (matchingNominees.length) {
							for (const nominee of matchingNominees) nominee.isWinner = true;
						} else {
							nominees.set(winner, { name: winner, isWinner: true });
						}
					}
					return { year, ceremony, nominees: Array.from(nominees.values()) };
				}).sort(
					(a, b) =>
						Number(b.year) - Number(a.year) ||
						b.year.localeCompare(a.year) ||
						a.ceremony.localeCompare(b.ceremony)
				)
			};
		});
}
