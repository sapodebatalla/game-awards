export type * from '#lib/models/awards.js';
export { loadAwardTables } from '#lib/services/award-tables.js';
export { summarizeAwards, listAwardYears } from '#lib/services/award-overview.js';
export { listAwardWinnersByCategory, getAwardsForYear, listAwardCategoryDetails } from '#lib/services/award-categories.js';
export { listPlatformStats } from '#lib/services/platform-stats.js';
export { listWinningNonGames } from '#lib/services/non-games.js';
export { listWinningGames } from '#lib/services/games.js';
export { candidateSlug } from '#lib/services/candidate-slug.js';
export { listCandidateDetails, getCandidateDetail } from '#lib/services/candidates.js';
