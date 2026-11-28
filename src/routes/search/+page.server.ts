import { loadAwardTables } from '#lib/awards.js';
import { createSearchIndex } from '#lib/services/search-index.js';

export function load() {
	return { searchIndex: createSearchIndex(loadAwardTables()) };
}
