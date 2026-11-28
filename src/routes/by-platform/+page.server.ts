import { listPlatformStats, loadAwardTables } from '#lib/awards.js';

export function load() {
	return { platforms: listPlatformStats(loadAwardTables()) };
}
