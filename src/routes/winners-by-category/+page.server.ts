import {
	listAwardWinnersByCategory,
	listAwardCategoryDetails,
	listCandidateDetails,
	loadAwardTables
} from '#lib/awards.js';

export function load() {
	const tables = loadAwardTables();
	return {
		categories: listAwardWinnersByCategory(tables),
		categorySlugs: Object.fromEntries(
			listAwardCategoryDetails(tables).map(({ category, slug }) => [category, slug])
		),
		candidateSlugs: Object.fromEntries(
			listCandidateDetails(tables).map(({ name, slug }) => [name, slug])
		)
	};
}
