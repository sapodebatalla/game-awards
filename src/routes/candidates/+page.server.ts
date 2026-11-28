import { listCandidateDetails, loadAwardTables } from '#lib/awards.js';

export function load() {
	const candidates = listCandidateDetails(loadAwardTables())
		.map(({ name, slug, kind, winCount, nominations }) => ({
			name,
			slug,
			kind,
			winCount,
			nominationCount: nominations.length
		}))
		.sort((a, b) => a.name.localeCompare(b.name));

	return { candidates };
}
