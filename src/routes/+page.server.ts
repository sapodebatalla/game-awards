import { loadAwardTables, summarizeAwards } from '#lib/awards.js';

export function load() {
	return { overview: summarizeAwards(loadAwardTables()) };
}
