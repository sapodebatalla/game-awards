import { error } from '@sveltejs/kit';
import { listAwardCategoryDetails, listCandidateDetails, loadAwardTables } from '#lib/awards.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	listAwardCategoryDetails(loadAwardTables()).map(({ slug }) => ({ category: slug }));

export const load: PageServerLoad = ({ params }) => {
	const tables = loadAwardTables();
	const category = listAwardCategoryDetails(tables).find(({ slug }) => slug === params.category);
	if (!category) error(404, 'Category not found');

	const normalizeName = (name: string) =>
		name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const nomineeNames = new Set(
		category.results.flatMap((result) => result.nominees.map((nominee) => normalizeName(nominee.name)))
	);
	const candidateSlugs = Object.fromEntries(
		listCandidateDetails(tables)
			.filter(({ name }) => nomineeNames.has(normalizeName(name)))
			.map(({ name, slug }) => [normalizeName(name), slug])
	);
	return { category, candidateSlugs };
};
