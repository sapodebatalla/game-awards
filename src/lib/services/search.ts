export type SearchResult = {
	name: string;
	kind: string;
	href: string;
};

function normalize(value: string): string {
	return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function searchEntities(entities: SearchResult[], query: string): SearchResult[] {
	const search = normalize(query);
	if (!search) return [];

	return entities
		.filter((entity) => normalize(entity.name).includes(search))
		.sort((a, b) => {
			const aStarts = normalize(a.name).startsWith(search);
			const bStarts = normalize(b.name).startsWith(search);
			return Number(bStarts) - Number(aStarts) || a.name.localeCompare(b.name) || a.kind.localeCompare(b.kind);
		});
}
