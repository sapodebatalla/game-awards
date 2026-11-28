<script lang="ts">
	import { resolve } from '$app/paths';
	import { candidateSlug } from '#lib/awards.js';
	import PlatformIcon from '#lib/PlatformIcon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let totalWins = $derived(data.games.reduce((total, game) => total + game.wins, 0));
	let completeGames = $derived(data.games.filter((game) => game.dataIssues.length === 0));
	let missingDataGames = $derived(data.games.filter((game) => game.dataIssues.length > 0));

	const MONTHS = [
		'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
		'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
	];

	function formatRelease(date: string | null): string {
		if (!date) return 'Release date unknown';
		const [year, month, day] = date.split('-');
		if (month && day) return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
		if (month) return `${MONTHS[Number(month) - 1]} ${year}`;
		return year;
	}
</script>

<svelte:head>
	<title>Games — Game Awards</title>
	<meta
		name="description"
		content="Every award-winning game with the categories it won and its original release platform."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">THE WINNERS' CIRCLE</p>
		<h1>Games<span>.</span></h1>
		<p class="description">
			Every game that took home an award, ranked by trophies won, with the categories it
			conquered and the platform where it first launched.
		</p>
		<p class="page-note">
			{data.games.length.toLocaleString()} winning games ·
			{totalWins.toLocaleString()} awards
		</p>
	</div>

	{#if data.games.length === 0}
		<p class="empty-state">No winning games found in the archive.</p>
	{:else}
		<section class="game-grid" aria-label="Award-winning games">
			{#each completeGames as game, index}
				<article class="game-card">
					<header class="card-top">
						{#if game.releasePlatforms.length > 0}
							<PlatformIcon platform={game.releasePlatforms[0]} />
						{:else}
							<PlatformIcon platform="Unknown platform" />
						{/if}
						<div class="card-badges">
							<span
								class="win-badge"
								aria-label="{game.wins} {game.wins === 1 ? 'win' : 'wins'}"
							>
								<span aria-hidden="true">🏆</span> {game.wins}
							</span>
							<span
								class="nomination-badge"
								aria-label="{game.nominationCount} {game.nominationCount === 1 ? 'nomination' : 'nominations'}"
							>
								<span aria-hidden="true">🎗️</span> {game.nominationCount}
							</span>
						</div>
					</header>
					<p class="game-rank">#{String(index + 1).padStart(2, '0')}</p>
					<h3>
						<a class="name-link" href={resolve('/candidates/[candidate]', { candidate: candidateSlug(game.name) })}>
							{game.name}
						</a>
					</h3>
					<p class="release-line">
						{formatRelease(game.releaseDate)}
						{#if game.releasePlatforms.length > 0}
							· {game.releasePlatforms.join(', ')}
						{/if}
					</p>
					<ul class="category-list">
						{#each game.categories as win}
							<li>
								<span class="win-year">{win.year}</span>
								<span class="win-category">{win.category}</span>
							</li>
						{/each}
					</ul>
				</article>
			{/each}
		</section>

		{#if missingDataGames.length > 0}
			<section class="missing-data" aria-label="Winning games with missing data">
				<div class="section-heading">
					<p class="eyebrow">INCOMPLETE RECORDS</p>
					<h2>Missing data</h2>
					<p class="description">
						Winners whose archive entry has an unknown platform, an unknown release year, or
						otherwise imprecise data.
					</p>
					<p class="page-note">
						{missingDataGames.length.toLocaleString()}
						{missingDataGames.length === 1 ? 'entry' : 'entries'} with incomplete data
					</p>
				</div>
				<div class="game-grid">
					{#each missingDataGames as game}
						<article class="game-card missing-card">
							<header class="card-top">
								{#if game.releasePlatforms.length > 0}
									<PlatformIcon platform={game.releasePlatforms[0]} />
								{:else}
									<PlatformIcon platform="Unknown platform" />
								{/if}
								<div class="card-badges">
									<span
										class="win-badge"
										aria-label="{game.wins} {game.wins === 1 ? 'win' : 'wins'}"
									>
										<span aria-hidden="true">🏆</span> {game.wins}
									</span>
									<span
										class="nomination-badge"
										aria-label="{game.nominationCount} {game.nominationCount === 1 ? 'nomination' : 'nominations'}"
									>
										<span aria-hidden="true">🎗️</span> {game.nominationCount}
									</span>
								</div>
							</header>
							<h3>
								<a class="name-link" href={resolve('/candidates/[candidate]', { candidate: candidateSlug(game.name) })}>
									{game.name}
								</a>
							</h3>
							<p class="release-line">
								{formatRelease(game.releaseDate)}
								{#if game.releasePlatforms.length > 0}
									· {game.releasePlatforms.join(', ')}
								{:else}
									· Platform unknown
								{/if}
							</p>
							<ul class="issue-list" aria-label="Data issues">
								{#each game.dataIssues as issue}
									<li class="issue-badge">{issue}</li>
								{/each}
							</ul>
							<ul class="category-list">
								{#each game.categories as win}
									<li>
										<span class="win-year">{win.year}</span>
										<span class="win-category">{win.category}</span>
									</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			</section>
		{/if}
	{/if}

</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 0;
	}

	.page-heading {
		max-width: 42rem;
		margin: 0 0 2rem;
	}

	.back-link {
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 700;
		text-decoration: none;
	}

	.back-link {
		display: inline-block;
		margin-bottom: 1.8rem;
	}

	.back-link:hover {
		text-decoration: underline;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h1,
	h2,
	h3 {
		margin: 0;
		color: #211d31;
		font-weight: 750;
		letter-spacing: -0.06em;
	}

	h1 {
		font-size: clamp(2.5rem, 6vw, 4rem);
	}

	h2 {
		font-size: clamp(1.5rem, 3.5vw, 2.1rem);
	}

	h1 span {
		color: #f4a33a;
	}

	h3 {
		font-size: 1.05rem;
		letter-spacing: -0.03em;
		line-height: 1.3;
	}

	.name-link {
		text-decoration: none;
	}

	.name-link:hover,
	.name-link:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.description {
		max-width: 34rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.page-note {
		margin: 0.9rem 0 0;
		color: #898694;
		font-size: 0.72rem;
	}

	.game-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
	}

	.game-card {
		display: flex;
		flex-direction: column;
		padding: 1.2rem 1.35rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.9rem;
	}

	.card-badges {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: 0.4rem;
	}

	.win-badge {
		display: inline-flex;
		align-items: baseline;
		gap: 0.3rem;
		padding: 0.3rem 0.6rem;
		border-radius: 0.6rem;
		background: #fff2dd;
		color: #a86a14;
		font-size: 0.78rem;
		font-weight: 750;
		white-space: nowrap;
	}

	.nomination-badge {
		display: inline-flex;
		align-items: baseline;
		gap: 0.3rem;
		padding: 0.3rem 0.6rem;
		border-radius: 0.6rem;
		background: #f0edfc;
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 750;
		white-space: nowrap;
	}

	.game-rank {
		margin: 0 0 0.15rem;
		color: #a19daa;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}

	.release-line {
		margin: 0.35rem 0 0;
		color: #898694;
		font-size: 0.72rem;
		line-height: 1.5;
	}

	.category-list {
		display: grid;
		gap: 0.45rem;
		margin: 0.9rem 0 0;
		padding: 0.9rem 0 0;
		border-top: 1px solid #f1efe9;
		list-style: none;
	}

	.category-list li {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		font-size: 0.76rem;
		line-height: 1.45;
	}

	.win-year {
		flex: none;
		color: #8774dd;
		font-size: 0.66rem;
		font-weight: 750;
	}

	.win-category {
		color: #514d5f;
	}

	.empty-state {
		padding: 1.5rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		color: #777383;
		font-size: 0.85rem;
	}

	.missing-data {
		margin-top: 3rem;
		padding-top: 2.5rem;
		border-top: 1px solid #e8e5de;
	}

	.section-heading {
		max-width: 42rem;
		margin: 0 0 1.6rem;
	}

	.missing-card {
		border-style: dashed;
		border-color: #e4d9c4;
		background: #fffdf8;
	}

	.issue-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0.7rem 0 0;
		padding: 0;
		list-style: none;
	}

	.issue-badge {
		padding: 0.22rem 0.55rem;
		border: 1px solid #f0dcc0;
		border-radius: 0.5rem;
		background: #fdf4e4;
		color: #a86a14;
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.04em;
	}

	@media (max-width: 760px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.game-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
