import { resolve } from '$app/paths';
import { listAwardCategoryDetails, listAwardYears, listCandidateDetails } from '#lib/awards.js';
import type { CsvTable } from '#lib/models/awards.js';
import type { SearchResult } from '#lib/services/search.js';

export function createSearchIndex(tables: CsvTable[]): SearchResult[] {
	return [
		...listCandidateDetails(tables).map(({ name, kind, slug }) => ({
			name,
			kind,
			href: resolve('/candidates/[candidate]', { candidate: slug })
		})),
		...listAwardCategoryDetails(tables).map(({ category, slug }) => ({
			name: category,
			kind: 'Award category',
			href: resolve('/categories/[category]', { category: slug })
		})),
		...listAwardYears(tables).map((year) => ({
			name: year,
			kind: 'Year',
			href: resolve('/by-year/[year]', { year })
		}))
	];
}
