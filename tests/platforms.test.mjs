import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({
	configFile: false,
	appType: 'custom',
	server: { middlewareMode: true }
});
after(() => server.close());
const { listAwardWinnersByCategory, listCandidateDetails, listPlatformStats, loadAwardTables } =
	await server.ssrLoadModule('/src/lib/awards.ts');
const { normalizePlatforms } = await server.ssrLoadModule('/src/lib/platforms.ts');

const columns = [
	'year', 'ceremony', 'category', 'nominee', 'associated_games',
	'first_release_date', 'first_release_platforms', 'winner', 'winner_status'
];
const table = (rows) => ({ name: 'games.csv', columns, rows, errors: [] });

test('lists category winners newest-first with Game of the Year first and no duplicate rows', () => {
	const winners = listAwardWinnersByCategory([{
		name: 'awards.csv',
		columns: [
			'year', 'ceremony', 'category', 'nominee', 'winner', 'winner_status',
			'first_release_date', 'candidate_type'
		],
		errors: [],
		rows: [
			['2023', 'Awards', 'Best Game', 'Alpha', 'Alpha', 'awarded', '', 'Game'],
			['2023', 'Awards', 'Best Game', 'Beta', 'Alpha', 'awarded', '', 'Game'],
			['2024', 'Awards', 'Best Game', 'Gamma', 'Gamma', 'awarded', '', 'Game'],
			['2022', 'Awards', 'game of the year', 'Delta', 'Delta', 'awarded', '', 'Game'],
			['2022', 'Awards', 'Most Winners', 'Delta', 'Delta', 'awarded', '', 'Game'],
			['2023', 'Awards', 'Most Winners', 'Alpha', 'Alpha', 'awarded', '', 'Game'],
			['2024', 'Awards', 'Most Winners', 'Gamma', 'Gamma', 'awarded', '', 'Game'],
			['2024', 'Awards', 'Best Game', 'Epsilon', 'Epsilon', 'pending', '', 'Game']
		]
	}]);
	assert.deepEqual(
		winners.map(({ category }) => category),
		['game of the year', 'Most Winners', 'Best Game']
	);
	assert.equal(winners[1].gameCount, 3);
	assert.deepEqual(
		winners.find(({ category }) => category === 'Best Game')?.winners,
		[
			{ year: '2024', ceremony: 'Awards', name: 'Gamma' },
			{ year: '2023', ceremony: 'Awards', name: 'Alpha' }
		]
	);
});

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

test('merges Mega Drive and Genesis aliases without duplicate platforms', () => {
	assert.deepEqual(
		normalizePlatforms('Mega Drive/Genesis, Mega Drive, Genesis, Sega Genesis, Sega Mega Drive'),
		['Mega Drive/Genesis']
	);
	const stats = listPlatformStats([table([
		['1994', 'Awards', 'Game', 'Game', 'Game', '', 'Game: Mega Drive, Genesis', 'Game', 'awarded']
	])]);
	assert.deepEqual(stats, [{ platform: 'Mega Drive/Genesis', games: 1, nominations: 1, wins: 1 }]);
});

test('merges Mobile game with Mobile', () => {
	assert.deepEqual(normalizePlatforms('Mobile game, Mobile'), ['Mobile']);
});

test('parses Pokémon Y and the Mortal Kombat DLC as their actual games', () => {
	const games = loadAwardTables().find(({ name }) => name === 'geoff-keighley-awards.csv');
	assert.ok(games);
	assert.deepEqual(games.errors, []);
	const nomineeIndex = games.columns.indexOf('nominee');
	const associatedGamesIndex = games.columns.indexOf('associated_games');
	const rows = games.rows.filter((row) =>
		['Pokémon X/Y', 'Mortal Kombat: Freddy Krueger'].includes(row[nomineeIndex])
	);
	assert.equal(rows.length, 3);
	assert.ok(rows.some((row) => row[associatedGamesIndex] === 'Pokémon X; Pokémon Y'));
	assert.ok(rows.some((row) => row[associatedGamesIndex] === 'Mortal Kombat (2011)'));
	const stats = listPlatformStats([{ ...games, rows }]);
	assert.ok(!stats.some(({ platform }) => platform === null));
	assert.equal(stats.find(({ platform }) => platform === 'Nintendo 3DS')?.games, 2);
	assert.equal(stats.find(({ platform }) => platform === 'PlayStation 3')?.games, 1);
});

test('merges Faker name variants into one candidate with correct totals', () => {
	const faker = listCandidateDetails(loadAwardTables()).find(
		({ name }) => name === 'Lee "Faker" Sang-hyeok'
	);
	assert.ok(faker);
	assert.equal(faker.nominations.length, 7);
	assert.equal(faker.winCount, 3);
});

test('exposes candidate types and associated games in award data and profiles', () => {
	const tables = loadAwardTables();
	const games = tables.find(({ name }) => name === 'geoff-keighley-awards.csv');
	assert.ok(games);

	const nomineeIndex = games.columns.indexOf('nominee');
	const typeIndex = games.columns.indexOf('candidate_type');
	const gameIndex = games.columns.indexOf('associated_games');
	assert.ok(typeIndex >= 0);

	const performer = games.rows.find((row) =>
		row[nomineeIndex].startsWith('Jenna Jameson, Grand Theft Auto: Vice City')
	);
	assert.ok(performer);
	assert.equal(performer[typeIndex], 'Performer');
	assert.equal(performer[gameIndex], 'Grand Theft Auto: Vice City');
	const voicePerformer = games.rows.find((row) =>
		row[nomineeIndex].startsWith('Ray Liotta, Grand Theft Auto: Vice City')
	);
	assert.ok(voicePerformer);
	assert.equal(voicePerformer[typeIndex], 'Performer');

	const soundtrack = games.rows.find((row) => row[nomineeIndex] === 'Doom Eternal – Mick Gordon');
	assert.ok(soundtrack);
	assert.equal(soundtrack[typeIndex], 'Soundtrack');

	const profiles = listCandidateDetails(tables);
	assert.equal(
		profiles.find(({ name }) => name === 'Jenna Jameson, Grand Theft Auto: Vice City')?.kind,
		'Performer'
	);
	assert.deepEqual(
		profiles.find(({ name }) => name === 'Doom Eternal – Mick Gordon')?.associatedGames,
		['Doom Eternal']
	);
});
