import { listWinningNonGames, loadAwardTables } from '#lib/awards.js';

export function load() {
	return { winners: listWinningNonGames(loadAwardTables()) };
}
