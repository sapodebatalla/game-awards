import { error } from '@sveltejs/kit';
import {
	getCandidateDetail,
	listCandidateDetails,
	loadAwardTables
} from '#lib/awards.js';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	listCandidateDetails(loadAwardTables()).map((candidate) => ({ candidate: candidate.slug }));

export const load: PageServerLoad = ({ params }) => {
	const candidate = getCandidateDetail(loadAwardTables(), params.candidate);
	if (!candidate) error(404, 'Candidate not found');
	return { candidate };
};
