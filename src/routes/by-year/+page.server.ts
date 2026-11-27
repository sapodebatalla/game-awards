import { error, redirect } from '@sveltejs/kit';
import { listAwardYears, loadAwardTables } from '#lib/awards.js';

export function load() {
	const [latestYear] = listAwardYears(loadAwardTables());
	if (!latestYear) error(404, 'No awards data found');
	redirect(307, `/by-year/${latestYear}`);
}
