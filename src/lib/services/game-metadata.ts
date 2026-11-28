import type { GameCard } from '#lib/models/awards.js';

/**
 * Extract the value for one game from a per-game field such as
 * "The Orange Box: 2007-10-10 | Portal: 2007-10-10".
 */
export function perGameValue(field: string | undefined, game: string): string | null {
	if (!field) return null;
	const prefix = `${game}: `;
	for (const part of field.split(' | ')) {
		const trimmed = part.trim();
		if (trimmed.startsWith(prefix)) {
			const value = trimmed.slice(prefix.length).trim();
			if (value) return value;
		}
	}
	return null;
}

export function normalizeReleaseDate(date: string | null): string | null {
	if (!date) return null;
	const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(date.trim());
	if (!match) return null;
	const [, year, month = '01', day = '01'] = match;
	return `${year}-${month}-${day}`;
}

/** List the ways a game's data is missing or imprecise, if any. */
export function gameDataIssues(game: Pick<GameCard, 'releaseDate' | 'releasePlatforms'>): string[] {
	const issues: string[] = [];
	if (!game.releaseDate) {
		issues.push('Unknown release date');
	} else if (!/^\d{4}-\d{2}-\d{2}$/.test(game.releaseDate)) {
		issues.push('Imprecise release date');
	}
	if (game.releasePlatforms.length === 0) {
		issues.push('Unknown platform');
	}
	return issues;
}
