import { normalizePlatforms } from '#lib/platforms.js';
import type { CandidateDetail, CandidateNomination, CsvTable } from '#lib/models/awards.js';
import { findAwardsTables, findGamesTable } from '#lib/services/award-table-selection.js';
import { candidateKind } from '#lib/services/candidate-kind.js';
import { candidateSlug } from '#lib/services/candidate-slug.js';
import { gameDataIssues, normalizeReleaseDate, perGameValue } from '#lib/services/game-metadata.js';

export function listCandidateDetails(tables: CsvTable[]): CandidateDetail[] {
	type Entry = {
		name: string;
		kinds: Set<string>;
		nominations: CandidateNomination[];
		seenNominations: Set<string>;
		associatedGames: Set<string>;
		releaseDates: Map<string, string>;
		releasePlatforms: Set<string>;
		platformSources: Set<string>;
	};

	const candidates = new Map<string, Entry>();
	const gamesTable = findGamesTable(tables);

	for (const table of findAwardsTables(tables)) {
		const isGameTable = table === gamesTable;
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const associatedGamesIndex = columnIndex('associated_games');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');
		const awardSourceIndex = columnIndex('award_source');
		const kindIndex = columnIndex('candidate_type');
		const releaseDateIndex = columnIndex('first_release_date');
		const releasePlatformsIndex = columnIndex('first_release_platforms');
		const platformSourcesIndex = columnIndex('platform_sources');

		for (const row of table.rows) {
			const name = row[nomineeIndex]?.trim();
			const year = row[yearIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const category = row[categoryIndex]?.trim();
			if (!name || !year || !category) continue;

			const kind = row[kindIndex]?.trim() || candidateKind(table, row);
			const key = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
			let entry = candidates.get(key);
			if (!entry) {
				entry = {
					name,
					kinds: new Set(),
					nominations: [],
					seenNominations: new Set(),
					associatedGames: new Set(),
					releaseDates: new Map(),
					releasePlatforms: new Set(),
					platformSources: new Set()
				};
				candidates.set(key, entry);
			}
			entry.kinds.add(kind);

			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			const isWinner = Boolean(winner) && name === winner && status !== 'pending';
			const nominationKey = `${year}\u0000${ceremony}\u0000${category}\u0000${isWinner}`;
			if (!entry.seenNominations.has(nominationKey)) {
				entry.seenNominations.add(nominationKey);
				entry.nominations.push({
					year,
					ceremony,
					category,
					isWinner,
					awardSource: row[awardSourceIndex]?.trim() || null
				});
			}

			for (const game of (row[associatedGamesIndex]?.trim() ?? '').split(';')) {
				const gameName = game.trim();
				if (gameName && gameName !== name) entry.associatedGames.add(gameName);
			}

			if (isGameTable) {
				const gameNames = (row[associatedGamesIndex]?.trim() ?? '')
					.split(';')
					.map((game) => game.trim())
					.filter(Boolean);
				for (const gameName of gameNames) {
					const gameKey = gameName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
					let gameEntry = candidates.get(gameKey);
					if (!gameEntry) {
						gameEntry = {
							name: gameName,
							kinds: new Set(['Game']),
							nominations: [],
							seenNominations: new Set(),
							associatedGames: new Set(),
							releaseDates: new Map(),
							releasePlatforms: new Set(),
							platformSources: new Set()
						};
						candidates.set(gameKey, gameEntry);
					}
					gameEntry.kinds.add('Game');

					const gameNominationKey = `${year}\u0000${ceremony}\u0000${category}\u0000${isWinner}`;
					if (!gameEntry.seenNominations.has(gameNominationKey)) {
						gameEntry.seenNominations.add(gameNominationKey);
						gameEntry.nominations.push({
							year,
							ceremony,
							category,
							isWinner,
							awardSource: row[awardSourceIndex]?.trim() || null
						});
					}

					const date = normalizeReleaseDate(perGameValue(row[releaseDateIndex], gameName));
					if (date) gameEntry.releaseDates.set(gameName, date);
					for (const platform of normalizePlatforms(
						perGameValue(row[releasePlatformsIndex], gameName)
					)) {
						gameEntry.releasePlatforms.add(platform);
					}
				}
			}

			for (const associatedGame of entry.associatedGames) {
				const date = normalizeReleaseDate(perGameValue(row[releaseDateIndex], associatedGame));
				if (date && (!entry.releaseDates.has(associatedGame) || date < entry.releaseDates.get(associatedGame)!)) {
					entry.releaseDates.set(associatedGame, date);
				}
				for (const platform of normalizePlatforms(
					perGameValue(row[releasePlatformsIndex], associatedGame)
				)) {
					entry.releasePlatforms.add(platform);
				}
			}

			if (isGameTable) {
				for (const game of (row[associatedGamesIndex]?.trim() ?? '').split(';').map((game) => game.trim()).filter(Boolean)) {
					const date = normalizeReleaseDate(perGameValue(row[releaseDateIndex], game));
					if (date) entry.releaseDates.set(game, date);
					for (const platform of normalizePlatforms(
						perGameValue(row[releasePlatformsIndex], game)
					)) {
						entry.releasePlatforms.add(platform);
					}
				}
			}

			for (const source of (row[platformSourcesIndex]?.trim() ?? '').split('|')) {
				const url = source.trim();
				if (url) entry.platformSources.add(url);
			}
		}
	}

	const details = Array.from(candidates.values(), (entry) => {
		const nominations = entry.nominations.sort(
			(a, b) => Number(b.year) - Number(a.year) || a.category.localeCompare(b.category)
		);
		const winCount = new Set(
			nominations
				.filter((nomination) => nomination.isWinner)
				.map((nomination) => `${nomination.year}\u0000${nomination.ceremony}\u0000${nomination.category}`)
		).size;
		const earliestDate = Array.from(entry.releaseDates.values()).sort()[0] ?? null;
		const releasePlatforms = Array.from(entry.releasePlatforms).sort((a, b) => a.localeCompare(b));
		const detail: CandidateDetail = {
			name: entry.name,
			slug: candidateSlug(entry.name),
			kind: Array.from(entry.kinds).sort((a, b) => a.localeCompare(b)).join(' / '),
			isWinner: winCount > 0,
			winCount,
			nominations,
			associatedGames: Array.from(entry.associatedGames).sort((a, b) => a.localeCompare(b)),
			releaseDate: earliestDate,
			releasePlatforms,
			platformSources: Array.from(entry.platformSources).sort((a, b) => a.localeCompare(b)),
			dataIssues: gameDataIssues({
				releaseDate: earliestDate,
				releasePlatforms
			})
		};
		return detail;
	}).sort((a, b) => b.winCount - a.winCount || a.name.localeCompare(b.name));

	const slugCounts = new Map<string, number>();
	for (const detail of details) {
		const count = (slugCounts.get(detail.slug) ?? 0) + 1;
		slugCounts.set(detail.slug, count);
		if (count > 1) detail.slug += `--${count}`;
	}
	return details;
}

export function getCandidateDetail(tables: CsvTable[], slug: string): CandidateDetail | null {
	return (
		listCandidateDetails(tables).find((candidate) => candidate.slug === slug) ??
		null
	);
}
