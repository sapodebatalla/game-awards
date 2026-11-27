import Papa from 'papaparse';

const files = import.meta.glob<string>('../../data/*.csv', {
	eager: true,
	query: '?raw',
	import: 'default'
});

export function load() {
	const tables = Object.entries(files)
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

	return { tables };
}
