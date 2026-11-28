import type { CsvTable } from '#lib/models/awards.js';

const NON_GAME_KINDS: Record<string, string> = {
	adaptations: 'Adaptation',
	'esports-events': 'Esports event',
	'esports-players': 'Esports player',
	'esports-teams': 'Esports team',
	people: 'Person',
	publications: 'Publication',
	studios: 'Studio'
};

/** Human-readable kind for a non-game awards table, derived from its file name. */
export function nonGameKind(tableName: string): string {
	const slug = tableName.replace(/\.csv$/, '').split('awards-').pop() ?? tableName;
	return (
		NON_GAME_KINDS[slug] ??
		slug.replace(/-/g, ' ').replace(/^./, (first) => first.toUpperCase())
	);
}

export function candidateKind(table: CsvTable, row: string[]): string {
	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const category = row[columnIndex('category')]?.toLowerCase() ?? '';

	if (columnIndex('first_release_date') < 0) return nonGameKind(table.name);

	const nominee = row[columnIndex('nominee')]?.trim() ?? '';
	const associatedGames = row[columnIndex('associated_games')]?.trim() ?? '';
	if (
		/(performance|voice|actor|actress)/.test(category) &&
		associatedGames &&
		nominee !== associatedGames
	) {
		return 'Performer';
	}
	if (
		/(score|soundtrack|music)/.test(category) &&
		!/music game/.test(category)
	) {
		return 'Soundtrack';
	}
	return 'Game';
}

export function nonGameIdentity(kind: string, nominee: string): { key: string; name: string } {
	const name =
		kind === 'Person' || kind === 'Esports player'
			? nominee.replace(/\s+\([^()]*\)$/, '').trim()
			: nominee;
	const normalizedName = name
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
	return { key: `${kind}\u0000${normalizedName}`, name };
}
