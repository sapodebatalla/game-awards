import { candidateSlug, listCandidateDetails, listWinningNonGames, loadAwardTables } from '#lib/awards.js';

export function load() {
	const tables = loadAwardTables();
	const nominationCounts = new Map(
		listCandidateDetails(tables).map(({ slug, nominations }) => [slug, nominations.length])
	);
	const winners = listWinningNonGames(tables).map((winner) => {
		const nominationCount = nominationCounts.get(candidateSlug(winner.candidateName));
		if (nominationCount === undefined) {
			throw new Error(`Missing nomination count for candidate "${winner.candidateName}".`);
		}
		return { ...winner, nominationCount };
	});

	return { winners };
}
