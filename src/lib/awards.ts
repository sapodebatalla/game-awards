import Papa from 'papaparse';
import { normalizePlatforms } from '#lib/platforms.js';

export type CsvTable = {
	name: string;
	columns: string[];
	rows: string[][];
	errors: string[];
};

export type AwardsOverview = {
	name: string;
	errors: string[];
	totalEntries: number;
	years: string[];
	categoryCount: number;
	ceremonyCount: number;
	entriesByYear: { year: string; count: number }[];
	leadingWinners: { name: string; wins: number }[];
};

export type YearNominee = {
	name: string;
	isWinner: boolean;
};

export type YearCategory = {
	ceremony: string;
	category: string;
	nominees: YearNominee[];
};

export type CategoryWinner = {
	year: string;
	ceremony: string;
	name: string;
};

export type AwardCategoryWinners = {
	category: string;
	winners: CategoryWinner[];
	gameCount: number;
};

export type AwardCategoryDetail = {
	category: string;
	slug: string;
	results: { year: string; ceremony: string; nominees: YearNominee[] }[];
};

export type GameCategoryWin = {
	year: string;
	ceremony: string;
	category: string;
};

export type GameCard = {
	name: string;
	wins: number;
	categories: GameCategoryWin[];
	releaseDate: string | null;
	releasePlatforms: string[];
	dataIssues: string[];
};

export type NonGameCard = {
	name: string;
	candidateName: string;
	kind: string;
	wins: number;
	categories: GameCategoryWin[];
	associatedGames: string[];
};

export type CandidateNomination = {
	year: string;
	ceremony: string;
	category: string;
	isWinner: boolean;
	awardSource: string | null;
};

export type CandidateDetail = {
	name: string;
	slug: string;
	kind: string;
	isWinner: boolean;
	winCount: number;
	nominations: CandidateNomination[];
	associatedGames: string[];
	releaseDate: string | null;
	releasePlatforms: string[];
	platformSources: string[];
	dataIssues: string[];
};

export type PlatformStats = {
	platform: string | null;
	games: number;
	nominations: number;
	wins: number;
};

const files = import.meta.glob<string>('../../data/*.csv', {
	eager: true,
	query: '?raw',
	import: 'default'
});

export function loadAwardTables(): CsvTable[] {
	return Object.entries(files)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([path, csv]) => {
			const name = path.split('/').pop() ?? path;
			const result = Papa.parse<string[]>(csv, { skipEmptyLines: 'greedy' });
			const [header = [], ...rows] = result.data;
			const width = Math.max(header.length, ...rows.map((row) => row.length));
			const columns = Array.from({ length: width }, (_, index) =>
				header[index]?.trim() || `Column ${index + 1}`
			);

			const table: CsvTable = {
				name,
				columns,
				rows,
				errors: result.errors.map((error) => error.message)
			};
			if (!isAwardsTable(table)) return table;

			return {
				...table,
				columns: [...columns, 'candidate_type'],
				rows: rows.map((row) => {
					const paddedRow = Array.from({ length: columns.length }, (_, index) => row[index] ?? '');
					return [...paddedRow, candidateKind(table, paddedRow)];
				})
			};
		});
}

function isAwardsTable(candidate: CsvTable): boolean {
	return ['year', 'category', 'winner'].every((name) =>
		candidate.columns.some((column) => column.toLowerCase() === name)
	);
}

/** The table of game nominations (the only one carrying release/platform data). */
function findGamesTable(tables: CsvTable[]): CsvTable | undefined {
	return tables.find(
		(candidate) =>
			isAwardsTable(candidate) &&
			candidate.columns.some((column) => column.toLowerCase() === 'first_release_date')
	);
}

/**
 * All award tables (games plus esports teams/players, adaptations, people, …),
 * with the games table first.
 */
function findAwardsTables(tables: CsvTable[]): CsvTable[] {
	const awards = tables.filter(isAwardsTable);
	const games = findGamesTable(tables);
	return games ? [games, ...awards.filter((table) => table !== games)] : awards;
}

export function summarizeAwards(tables: CsvTable[]): AwardsOverview | null {
	const awardTables = findAwardsTables(tables);
	if (awardTables.length === 0) return null;

	const entriesByYear = new Map<string, number>();
	const categories = new Set<string>();
	const ceremonies = new Set<string>();
	const seenAwards = new Set<string>();
	const winnerTotals = new Map<string, number>();
	const errors: string[] = [];
	let totalEntries = 0;

	for (const table of awardTables) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const categoryIndex = columnIndex('category');
		const ceremonyIndex = columnIndex('ceremony');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		totalEntries += table.rows.length;
		errors.push(...table.errors.map((error) => `${table.name}: ${error}`));

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const category = row[categoryIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim();
			if (year) entriesByYear.set(year, (entriesByYear.get(year) ?? 0) + 1);
			if (category) categories.add(category);
			if (ceremony) ceremonies.add(ceremony);

			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			if (!year || !category || !winner || status !== 'awarded') continue;

			const awardKey = `${year}\u0000${ceremony ?? ''}\u0000${category}`;
			if (seenAwards.has(awardKey)) continue;
			seenAwards.add(awardKey);
			winnerTotals.set(winner, (winnerTotals.get(winner) ?? 0) + 1);
		}
	}

	const years = Array.from(entriesByYear.keys()).sort((a, b) => Number(a) - Number(b));
	const leadingWinners = Array.from(winnerTotals, ([name, wins]) => ({ name, wins }))
		.sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name))
		.slice(0, 5);

	return {
		name: awardTables[0].name,
		errors,
		totalEntries,
		years,
		categoryCount: categories.size,
		ceremonyCount: ceremonies.size,
		entriesByYear: years.map((year) => ({ year, count: entriesByYear.get(year) ?? 0 })),
		leadingWinners
	};
}

export function listAwardYears(tables: CsvTable[]): string[] {
	const years = new Set<string>();
	for (const table of findAwardsTables(tables)) {
		const yearIndex = table.columns.findIndex((column) => column.toLowerCase() === 'year');
		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			if (year) years.add(year);
		}
	}

	return Array.from(years).sort((a, b) => Number(b) - Number(a));
}

export function listAwardWinnersByCategory(tables: CsvTable[]): AwardCategoryWinners[] {
	const gamesTable = findGamesTable(tables);
	const categories = new Map<
		string,
		{ winners: Map<string, CategoryWinner>; games: Set<string> }
	>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');
		const candidateTypeIndex = columnIndex('candidate_type');

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const category = row[categoryIndex]?.trim();
			const winner = row[winnerIndex]?.trim();
			if (!year || !category || !winner || row[statusIndex]?.trim() === 'pending') continue;

			let categoryWinners = categories.get(category);
			if (!categoryWinners) {
				categoryWinners = { winners: new Map(), games: new Set() };
				categories.set(category, categoryWinners);
			}

			const key = `${year}\u0000${ceremony}\u0000${winner}`;
			if (!categoryWinners.winners.has(key)) {
				categoryWinners.winners.set(key, { year, ceremony, name: winner });
			}
			if (
				table === gamesTable &&
				row[nomineeIndex]?.trim() === winner &&
				row[candidateTypeIndex]?.trim() === 'Game'
			) {
				categoryWinners.games.add(winner);
			}
		}
	}

	return Array.from(categories, ([category, { winners, games }]) => ({
		category,
		gameCount: games.size,
		winners: Array.from(winners.values()).sort(
			(a, b) => Number(b.year) - Number(a.year) || a.ceremony.localeCompare(b.ceremony)
		)
	})).sort((a, b) => {
		const aIsGameOfTheYear = a.category.toLowerCase() === 'game of the year';
		const bIsGameOfTheYear = b.category.toLowerCase() === 'game of the year';
		if (aIsGameOfTheYear !== bIsGameOfTheYear) return aIsGameOfTheYear ? -1 : 1;
		return b.gameCount - a.gameCount || a.category.localeCompare(b.category);
	});
}

export function getAwardsForYear(tables: CsvTable[], year: string): YearCategory[] {
	const categories = new Map<string, YearCategory>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			if (row[yearIndex]?.trim() !== year) continue;
			const category = row[categoryIndex]?.trim();
			const nominee = row[nomineeIndex]?.trim();
			if (!category || !nominee) continue;

			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const key = `${ceremony}\u0000${category}`;
			let entry = categories.get(key);
			if (!entry) {
				entry = { ceremony, category, nominees: [] };
				categories.set(key, entry);
			}

			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			entry.nominees.push({
				name: nominee,
				isWinner: Boolean(winner) && nominee === winner && status !== 'pending'
			});
		}
	}

	return Array.from(categories.values());
}

export function listAwardCategoryDetails(tables: CsvTable[]): AwardCategoryDetail[] {
	type Result = {
		year: string;
		ceremony: string;
		nominees: Map<string, YearNominee>;
		winners: Set<string>;
	};
	const categories = new Map<string, Map<string, Result>>();
	for (const table of findAwardsTables(tables)) {
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			const year = row[yearIndex]?.trim();
			const category = row[categoryIndex]?.trim();
			if (!year || !category) continue;
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			let results = categories.get(category);
			if (!results) {
				results = new Map();
				categories.set(category, results);
			}
			const key = `${year}\u0000${ceremony}`;
			let result = results.get(key);
			if (!result) {
				result = { year, ceremony, nominees: new Map(), winners: new Set() };
				results.set(key, result);
			}
			const nominee = row[nomineeIndex]?.trim();
			if (nominee && !result.nominees.has(nominee)) {
				result.nominees.set(nominee, { name: nominee, isWinner: false });
			}
			if (row[statusIndex]?.trim() !== 'pending') {
				for (const winner of (row[winnerIndex] ?? '').split(';')) {
					if (winner.trim()) result.winners.add(winner.trim());
				}
			}
		}
	}

	const normalizeName = (name: string) =>
		name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
	const slugCounts = new Map<string, number>();
	return Array.from(categories, ([category, results]) => ({ category, results }))
		.sort((a, b) => a.category.localeCompare(b.category))
		.map(({ category, results }) => {
			const baseSlug = candidateSlug(category);
			const count = (slugCounts.get(baseSlug) ?? 0) + 1;
			slugCounts.set(baseSlug, count);
			return {
				category,
				slug: count > 1 ? `${baseSlug}--${count}` : baseSlug,
				results: Array.from(results.values(), ({ year, ceremony, nominees, winners }) => {
					for (const winner of winners) {
						const matchingNominees = Array.from(nominees.values()).filter(
							(nominee) => normalizeName(nominee.name) === normalizeName(winner)
						);
						if (matchingNominees.length) {
							for (const nominee of matchingNominees) nominee.isWinner = true;
						} else {
							nominees.set(winner, { name: winner, isWinner: true });
						}
					}
					return { year, ceremony, nominees: Array.from(nominees.values()) };
				}).sort(
					(a, b) =>
						Number(b.year) - Number(a.year) ||
						b.year.localeCompare(a.year) ||
						a.ceremony.localeCompare(b.ceremony)
				)
			};
		});
}

/**
 * Extract the value for one game from a per-game field such as
 * "The Orange Box: 2007-10-10 | Portal: 2007-10-10".
 */
function perGameValue(field: string | undefined, game: string): string | null {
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

function normalizeReleaseDate(date: string | null): string | null {
	if (!date) return null;
	const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(date.trim());
	if (!match) return null;
	const [, year, month = '01', day = '01'] = match;
	return `${year}-${month}-${day}`;
}

/** List the ways a game's data is missing or imprecise, if any. */
function gameDataIssues(game: Pick<GameCard, 'releaseDate' | 'releasePlatforms'>): string[] {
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

/** Count game award entries for every platform on which each game first launched. */
export function listPlatformStats(tables: CsvTable[]): PlatformStats[] {
	const table = findGamesTable(tables);
	if (!table) return [];
	if (table.errors.length > 0) {
		throw new Error(`Could not parse ${table.name}: ${table.errors.join('; ')}`);
	}

	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const yearIndex = columnIndex('year');
	const ceremonyIndex = columnIndex('ceremony');
	const categoryIndex = columnIndex('category');
	const nomineeIndex = columnIndex('nominee');
	const gamesIndex = columnIndex('associated_games');
	const platformsIndex = columnIndex('first_release_platforms');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');

	const games = new Map<string, { platforms: Set<string>; nominations: Map<string, boolean> }>();
	for (const row of table.rows) {
		const nominee = row[nomineeIndex]?.trim();
		const year = row[yearIndex]?.trim();
		const category = row[categoryIndex]?.trim();
		if (!nominee || !year || !category) continue;

		const ceremony = row[ceremonyIndex]?.trim() ?? '';
		const key = `${year}\u0000${ceremony}\u0000${category}`;
		const isWinner = nominee === row[winnerIndex]?.trim() && row[statusIndex]?.trim() !== 'pending';
		for (const name of (row[gamesIndex] ?? '').split(';').map((game) => game.trim()).filter(Boolean)) {
			let game = games.get(name);
			if (!game) {
				game = { platforms: new Set(), nominations: new Map() };
				games.set(name, game);
			}
			game.nominations.set(key, (game.nominations.get(key) ?? false) || isWinner);
			for (const platform of normalizePlatforms(perGameValue(row[platformsIndex], name))) {
				game.platforms.add(platform);
			}
		}
	}

	const platforms = new Map<string | null, PlatformStats>();
	for (const game of games.values()) {
		const names: (string | null)[] = game.platforms.size ? [...game.platforms] : [null];
		const wins = [...game.nominations.values()].filter(Boolean).length;
		for (const platform of names) {
			let stats = platforms.get(platform);
			if (!stats) {
				stats = { platform, games: 0, nominations: 0, wins: 0 };
				platforms.set(platform, stats);
			}
			stats.games += 1;
			stats.nominations += game.nominations.size;
			stats.wins += wins;
		}
	}
	return [...platforms.values()].sort(
		(a, b) => b.wins - a.wins || b.nominations - a.nominations ||
			(a.platform ?? '').localeCompare(b.platform ?? '')
	);
}

const NON_GAME_KINDS: Record<string, string> = {
	adaptations: 'Adaptation',
	'esports-events': 'Esports event',
	'esports-players': 'Esports player',
	'esports-teams': 'Esports team',
	people: 'Person',
	publications: 'Publication',
	studios: 'Studio'
};

/** Human-readable kind for a non-game awards table, derived from its file name. */
function nonGameKind(tableName: string): string {
	const slug = tableName.replace(/\.csv$/, '').split('awards-').pop() ?? tableName;
	return (
		NON_GAME_KINDS[slug] ??
		slug.replace(/-/g, ' ').replace(/^./, (first) => first.toUpperCase())
	);
}

function candidateKind(table: CsvTable, row: string[]): string {
	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const category = row[columnIndex('category')]?.toLowerCase() ?? '';

	if (columnIndex('first_release_date') < 0) return nonGameKind(table.name);

	const nominee = row[columnIndex('nominee')]?.trim() ?? '';
	const associatedGames = row[columnIndex('associated_games')]?.trim() ?? '';
	if (
		/(performance|voice|actor|actress)/.test(category) &&
		associatedGames &&
		nominee !== associatedGames
	) {
		return 'Performer';
	}
	if (
		/(score|soundtrack|music)/.test(category) &&
		!/music game/.test(category)
	) {
		return 'Soundtrack';
	}
	return 'Game';
}

function nonGameIdentity(kind: string, nominee: string): { key: string; name: string } {
	const name =
		kind === 'Person' || kind === 'Esports player'
			? nominee.replace(/\s+\([^()]*\)$/, '').trim()
			: nominee;
	const normalizedName = name
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
	return { key: `${kind}\u0000${normalizedName}`, name };
}

/** Winners from every award table that isn't about games themselves. */
export function listWinningNonGames(tables: CsvTable[]): NonGameCard[] {
	const gamesTable = findGamesTable(tables);
	const nonGameTables = findAwardsTables(tables).filter((table) => table !== gamesTable);

	type Entry = NonGameCard & { seenWins: Set<string>; games: Set<string> };
	const entries = new Map<string, Entry>();

	for (const table of nonGameTables) {
		const kind = nonGameKind(table.name);
		const columnIndex = (name: string) =>
			table.columns.findIndex((column) => column.toLowerCase() === name);
		const yearIndex = columnIndex('year');
		const ceremonyIndex = columnIndex('ceremony');
		const categoryIndex = columnIndex('category');
		const nomineeIndex = columnIndex('nominee');
		const gamesIndex = columnIndex('associated_games');
		const winnerIndex = columnIndex('winner');
		const statusIndex = columnIndex('winner_status');

		for (const row of table.rows) {
			const nominee = row[nomineeIndex]?.trim();
			const winner = row[winnerIndex]?.trim();
			const status = row[statusIndex]?.trim();
			if (!nominee || !winner || nominee !== winner || status === 'pending') continue;

			const year = row[yearIndex]?.trim();
			const ceremony = row[ceremonyIndex]?.trim() ?? '';
			const category = row[categoryIndex]?.trim();
			if (!year || !category) continue;

			const identity = nonGameIdentity(kind, nominee);
			const key = identity.key;
			let entry = entries.get(key);
			if (!entry) {
				entry = {
					name: identity.name,
					candidateName: nominee,
					kind,
					wins: 0,
					categories: [],
					associatedGames: [],
					seenWins: new Set(),
					games: new Set()
				};
				entries.set(key, entry);
			}

			const winKey = `${year}\u0000${ceremony}\u0000${category}`;
			if (!entry.seenWins.has(winKey)) {
				entry.seenWins.add(winKey);
				entry.wins += 1;
				entry.categories.push({ year, ceremony, category });
			}

			for (const game of (row[gamesIndex]?.trim() ?? '').split(';')) {
				const name = game.trim();
				// Some tables repeat the nominee itself (e.g. publications); skip it.
				if (name && name !== nominee) entry.games.add(name);
			}
		}
	}

	return Array.from(entries.values(), ({ seenWins: _seenWins, games, ...card }) => ({
		...card,
		categories: card.categories.sort(
			(a, b) => Number(a.year) - Number(b.year) || a.category.localeCompare(b.category)
		),
		associatedGames: Array.from(games).sort((a, b) => a.localeCompare(b))
	})).sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name));
}

export function listWinningGames(tables: CsvTable[]): GameCard[] {
	const table = findGamesTable(tables);
	if (!table) return [];

	const columnIndex = (name: string) =>
		table.columns.findIndex((column) => column.toLowerCase() === name);
	const yearIndex = columnIndex('year');
	const ceremonyIndex = columnIndex('ceremony');
	const categoryIndex = columnIndex('category');
	const nomineeIndex = columnIndex('nominee');
	const gamesIndex = columnIndex('associated_games');
	const releaseDateIndex = columnIndex('first_release_date');
	const releasePlatformsIndex = columnIndex('first_release_platforms');
	const winnerIndex = columnIndex('winner');
	const statusIndex = columnIndex('winner_status');

	type GameEntry = GameCard & { seenWins: Set<string> };
	const games = new Map<string, GameEntry>();

	for (const row of table.rows) {
		const nominee = row[nomineeIndex]?.trim();
		const winner = row[winnerIndex]?.trim();
		const status = row[statusIndex]?.trim();
		if (!nominee || !winner || nominee !== winner || status === 'pending') continue;

		const year = row[yearIndex]?.trim();
		const ceremony = row[ceremonyIndex]?.trim() ?? '';
		const category = row[categoryIndex]?.trim();
		if (!year || !category) continue;

		const names = (row[gamesIndex]?.trim() ?? '')
			.split(';')
			.map((name) => name.trim())
			.filter(Boolean);

		for (const name of names) {
			let entry = games.get(name);
			if (!entry) {
				entry = {
					name,
					wins: 0,
					categories: [],
					releaseDate: null,
					releasePlatforms: [],
					dataIssues: [],
					seenWins: new Set()
				};
				games.set(name, entry);
			}

			const winKey = `${year}\u0000${ceremony}\u0000${category}`;
			if (!entry.seenWins.has(winKey)) {
				entry.seenWins.add(winKey);
				entry.wins += 1;
				entry.categories.push({ year, ceremony, category });
			}

			if (!entry.releaseDate) {
				entry.releaseDate = normalizeReleaseDate(perGameValue(row[releaseDateIndex], name));
			}
			if (entry.releasePlatforms.length === 0) {
				entry.releasePlatforms = normalizePlatforms(
					perGameValue(row[releasePlatformsIndex], name)
				);
			}
		}
	}

	return Array.from(games.values(), ({ seenWins: _seenWins, ...card }) => ({
		...card,
		categories: card.categories.sort(
			(a, b) => Number(a.year) - Number(b.year) || a.category.localeCompare(b.category)
		),
		dataIssues: gameDataIssues(card)
	})).sort((a, b) => {
		if (a.wins !== b.wins) return b.wins - a.wins;
		if (a.releaseDate !== b.releaseDate) {
			if (!a.releaseDate) return 1;
			if (!b.releaseDate) return -1;
			return a.releaseDate.localeCompare(b.releaseDate);
		}
		return a.name.localeCompare(b.name);
	});
}

export function candidateSlug(name: string): string {
	return (
		name
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '') || 'candidate'
	);
}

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
