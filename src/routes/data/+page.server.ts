import { loadAwardTables } from '#lib/awards.js';

export function load() {
	return { tables: loadAwardTables() };
}
