import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
	configFile: false,
	appType: 'custom',
	server: { middlewareMode: true }
});
after(() => server.close());
const { listPlatformStats } = await server.ssrLoadModule('/src/lib/awards.ts');

const columns = [
	'year', 'ceremony', 'category', 'nominee', 'associated_games',
	'first_release_date', 'first_release_platforms', 'winner', 'winner_status'
];
const table = (rows) => ({ name: 'games.csv', columns, rows, errors: [] });

test('counts distinct game nominations and wins on each first-release platform', () => {
	const stats = listPlatformStats([
		table([
			['2024', 'Awards', 'Best game', 'Alpha', 'Alpha', 'Alpha: 2024', 'Alpha: PC, Console, PC', 'Alpha', 'awarded'],
			['2024', 'Awards', 'Best game', 'Alpha', 'Alpha', '', '', 'Alpha', 'awarded'],
			['2024', 'Awards', 'Best music', 'Alpha', 'Alpha', '', '', 'Beta', 'awarded'],
			['2024', 'Awards', 'Best game', 'Beta', 'Beta', '', '', 'Alpha', 'awarded'],
			['2025', 'Awards', 'Best game', 'Beta', 'Beta', '', 'Beta: Console', 'Beta', 'pending'],
			['2024', 'Awards', 'Best duo', 'Alpha and Beta', 'Alpha; Beta', '', 'Alpha: PC | Beta: Console', 'Alpha and Beta', 'awarded'],
			['2024', 'Awards', 'Technology', 'Console', '', '', '', 'Console', 'awarded']
		]),
		{ name: 'people.csv', columns, errors: [], rows: [
			['2024', 'Awards', 'Best person', 'Person', 'Alpha', '', 'Alpha: PC', 'Person', 'awarded']
		] }
	]);
	assert.deepEqual(stats, [
		{ platform: 'Console', games: 2, nominations: 6, wins: 3 },
		{ platform: 'PC', games: 1, nominations: 3, wins: 2 }
	]);
});

test('groups games with no recorded platform separately', () => {
	assert.deepEqual(listPlatformStats([table([
		['2024', 'Awards', 'Best game', 'Unknown game', 'Unknown game', '', '', 'Unknown game', 'awarded']
	])]), [{ platform: null, games: 1, nominations: 1, wins: 1 }]);
});

test('surfaces CSV parse errors', () => {
	assert.throws(() => listPlatformStats([{ ...table([]), errors: ['bad CSV'] }]), /bad CSV/);
});
