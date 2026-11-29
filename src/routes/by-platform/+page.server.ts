import { loadAwardTables } from '#lib/services/award-tables.js';
import { listPlatformDetails } from '#lib/services/platform-stats.js';

export function load() {
	return {
		platforms: listPlatformDetails(loadAwardTables()).map(
			({ platform, slug, games, nominations, wins }) => ({ platform, slug, games, nominations, wins })
		)
	};
}
