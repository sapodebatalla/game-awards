import { candidateSlug, listCandidateDetails, listWinningGames, loadAwardTables } from '#lib/awards.js';

export function load() {
	const tables = loadAwardTables();
	const nominationCounts = new Map(
		listCandidateDetails(tables).map(({ slug, nominations }) => [slug, nominations.length])
	);
	const games = listWinningGames(tables).map((game) => {
		const nominationCount = nominationCounts.get(candidateSlug(game.name));
		if (nominationCount === undefined) {
			throw new Error(`Missing nomination count for game "${game.name}".`);
		}
		return { ...game, nominationCount };
	});

	return { games };
}
