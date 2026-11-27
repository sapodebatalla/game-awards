import { listWinningGames, loadAwardTables } from '#lib/awards.js';

export function load() {
	return { games: listWinningGames(loadAwardTables()) };
}
