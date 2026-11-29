import { error } from '@sveltejs/kit';
import { loadAwardTables } from '#lib/services/award-tables.js';
import { listCandidateDetails } from '#lib/services/candidates.js';
import { listPlatformDetails } from '#lib/services/platform-stats.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	listPlatformDetails(loadAwardTables()).map(({ slug }) => ({ platform: slug }));

export const load: PageServerLoad = ({ params }) => {
	const tables = loadAwardTables();
	const platform = listPlatformDetails(tables).find(({ slug }) => slug === params.platform);
	if (!platform) error(404, 'Platform not found');

	const normalizeName = (name: string) =>
		name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const slugs = new Map(
		listCandidateDetails(tables).map(({ name, slug }) => [normalizeName(name), slug])
	);
	const candidates = platform.candidates.map((candidate) => {
		const slug = slugs.get(normalizeName(candidate.name));
		if (!slug) throw new Error(`Missing candidate profile for game "${candidate.name}".`);
		return { ...candidate, slug };
	});

	return { platform: { ...platform, candidates } };
};
