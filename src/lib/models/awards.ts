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

export type PlatformGame = {
	name: string;
	wins: number;
	nominations: number;
	releaseYear: string | null;
};

export type PlatformDetail = PlatformStats & {
	slug: string;
	candidates: PlatformGame[];
};
