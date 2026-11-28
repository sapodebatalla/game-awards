import { error } from '@sveltejs/kit';
import { getAwardsForYear, listAwardCategoryDetails, listAwardYears, loadAwardTables } from '#lib/awards.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	listAwardYears(loadAwardTables()).map((year) => ({ year }));

export const load: PageServerLoad = ({ params }) => {
	const tables = loadAwardTables();
	const years = listAwardYears(tables);
	if (!years.includes(params.year)) error(404, 'No awards found for this year');

	return {
		year: params.year,
		years,
		categories: getAwardsForYear(tables, params.year),
		categorySlugs: Object.fromEntries(
			listAwardCategoryDetails(tables).map(({ category, slug }) => [category, slug])
		)
	};
};
