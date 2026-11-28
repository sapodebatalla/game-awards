import { loadAwardTables, summarizeAwards } from '#lib/awards.js';
import { createSearchIndex } from '#lib/services/search-index.js';

export function load() {
	const tables = loadAwardTables();
	return { overview: summarizeAwards(tables), searchIndex: createSearchIndex(tables) };
}
