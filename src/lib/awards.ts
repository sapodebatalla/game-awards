import Papa from 'papaparse';

export type CsvTable = {
	name: string;
	columns: string[];
	rows: string[][];
	errors: string[];
};

export type AwardsOverview = {
	name: string;
	errors: string[];
	totalEntries: number;
	years: string[];
	categoryCount: number;
	ceremonyCount: number;
	entriesByYear: { year: string; count: number }[];
	leadingWinners: { name: string; wins: number }[];
};

const files = import.meta.glob<string>('../../data/*.csv', {
	eager: true,
	query: '?raw',
	import: 'default'
});

export function loadAwardTables(): CsvTable[] {
	return Object.entries(files)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([path, csv]) => {
			const name = path.split('/').pop() ?? path;
			const result = Papa.parse<string[]>(csv, { skipEmptyLines: 'greedy' });
			const [header = [], ...rows] = result.data;
			const width = Math.max(header.length, ...rows.map((row) => row.length));
			const columns = Array.from({ length: width }, (_, index) =>
				header[index]?.trim() || `Column ${index + 1}`
			);

			return {
				name,
				columns,
				rows,
				errors: result.errors.map((error) => error.message)
			};
		});
}

export function summarizeAwards(tables: CsvTable[]): AwardsOverview | null {
	const table = tables.find((candidate) =>
		['year', 'category', 'winner'].every((name) =>
			candidate.columns.some((column) => column.toLowerCase() === name)
		)
	);
	if (!table) return null;

	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const yearIndex = columnIndex('year');
	const categoryIndex = columnIndex('category');
	const ceremonyIndex = columnIndex('ceremony');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');
	const entriesByYear = new Map<string, number>();
	const categories = new Set<string>();
	const ceremonies = new Set<string>();
	const seenAwards = new Set<string>();
	const winnerTotals = new Map<string, number>();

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

	const years = Array.from(entriesByYear.keys()).sort((a, b) => Number(a) - Number(b));
	const leadingWinners = Array.from(winnerTotals, ([name, wins]) => ({ name, wins }))
		.sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name))
		.slice(0, 5);

	return {
		name: table.name,
		errors: table.errors,
		totalEntries: table.rows.length,
		years,
		categoryCount: categories.size,
		ceremonyCount: ceremonies.size,
		entriesByYear: years.map((year) => ({ year, count: entriesByYear.get(year) ?? 0 })),
		leadingWinners
	};
}
