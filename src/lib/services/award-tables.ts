import Papa from 'papaparse';
import type { CsvTable } from '#lib/models/awards.js';
import { isAwardsTable } from '#lib/services/award-table-selection.js';
import { candidateKind } from '#lib/services/candidate-kind.js';

const files = import.meta.glob<string>('../../../data/*.csv', {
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

			const table: CsvTable = {
				name,
				columns,
				rows,
				errors: result.errors.map((error) => error.message)
			};
			if (!isAwardsTable(table)) return table;

			return {
				...table,
				columns: [...columns, 'candidate_type'],
				rows: rows.map((row) => {
					const paddedRow = Array.from({ length: columns.length }, (_, index) => row[index] ?? '');
					return [...paddedRow, candidateKind(table, paddedRow)];
				})
			};
		});
}
