import {
	listAwardWinnersByCategory,
	listCandidateDetails,
	loadAwardTables
} from '#lib/awards.js';

export function load() {
	const tables = loadAwardTables();
	return {
		categories: listAwardWinnersByCategory(tables),
		candidateSlugs: Object.fromEntries(
			listCandidateDetails(tables).map(({ name, slug }) => [name, slug])
		)
	};
}
