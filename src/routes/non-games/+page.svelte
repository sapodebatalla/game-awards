<script lang="ts">
	import { resolve } from '$app/paths';
	import { candidateSlug } from '#lib/awards.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let totalWins = $derived(data.winners.reduce((total, winner) => total + winner.wins, 0));

	type KindGroup = { kind: string; winners: typeof data.winners; wins: number };

	let groups = $derived.by(() => {
		const byKind = new Map<string, KindGroup>();
		for (const winner of data.winners) {
			let group = byKind.get(winner.kind);
			if (!group) {
				group = { kind: winner.kind, winners: [], wins: 0 };
				byKind.set(winner.kind, group);
			}
			group.winners.push(winner);
			group.wins += winner.wins;
		}
		return Array.from(byKind.values()).sort(
			(a, b) => b.wins - a.wins || a.kind.localeCompare(b.kind)
		);
	});

	const KIND_PLURALS: Record<string, string> = { Person: 'People' };

	function kindPlural(kind: string): string {
		return KIND_PLURALS[kind] ?? `${kind}s`;
	}

	const KIND_ICONS: Record<string, string> = {
		Person: '👤',
		Studio: '🏢',
		'Esports player': '🕹️',
		'Esports team': '🤝',
		'Esports event': '🏟️',
		Adaptation: '🎬',
		Publication: '📰'
	};

	function kindIcon(kind: string): string {
		return KIND_ICONS[kind] ?? '✦';
	}
</script>

<svelte:head>
	<title>Non-games — Game Awards</title>
	<meta
		name="description"
		content="Every award-winning person, studio, esports team, adaptation, and publication, with the categories they won."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">BEYOND THE GAMES</p>
		<h1>Non-games<span>.</span></h1>
		<p class="description">
			The awards that didn't go to a game: the people, studios, esports players, teams and
			events, adaptations, and publications that took home a trophy.
		</p>
		<p class="page-note">
			{data.winners.length.toLocaleString()} winners ·
			{totalWins.toLocaleString()} awards
		</p>
	</div>

	{#if data.winners.length === 0}
		<p class="empty-state">No non-game winners found in the archive.</p>
	{:else}
		{#each groups as group}
			<section class="kind-section" aria-label="{group.kind} winners">
				<div class="section-heading">
					<h2>
						<span class="kind-icon" aria-hidden="true">{kindIcon(group.kind)}</span>
						{kindPlural(group.kind)}
					</h2>
					<p class="page-note">
						{group.winners.length.toLocaleString()}
						{group.winners.length === 1 ? 'winner' : 'winners'} ·
						{group.wins.toLocaleString()} {group.wins === 1 ? 'award' : 'awards'}
					</p>
				</div>
				<div class="card-grid">
					{#each group.winners as winner, index}
						<article class="winner-card">
							<header class="card-top">
								<span class="kind-badge">
									<span aria-hidden="true">{kindIcon(winner.kind)}</span>
									{winner.kind}
								</span>
								<div class="card-badges">
									<span
										class="win-badge"
										aria-label="{winner.wins} {winner.wins === 1 ? 'win' : 'wins'}"
									>
										<span aria-hidden="true">🏆</span> {winner.wins}
									</span>
									<span
										class="nomination-badge"
										aria-label="{winner.nominationCount} {winner.nominationCount === 1 ? 'nomination' : 'nominations'}"
									>
										<span aria-hidden="true">🎗️</span> {winner.nominationCount}
									</span>
								</div>
							</header>
							<p class="winner-rank">#{String(index + 1).padStart(2, '0')}</p>
							<h3>
								<a class="name-link" href={resolve('/candidates/[candidate]', { candidate: candidateSlug(winner.candidateName) })}>
									{winner.name}
								</a>
							</h3>
							{#if winner.associatedGames.length > 0}
								<p class="games-line">{winner.associatedGames.join(' · ')}</p>
							{/if}
							<ul class="category-list">
								{#each winner.categories as win}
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
		{/each}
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
		display: flex;
		align-items: center;
		gap: 0.55rem;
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

	.kind-icon {
		font-size: 0.8em;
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

	.kind-section {
		margin-top: 2.5rem;
	}

	.kind-section:first-of-type {
		margin-top: 0;
	}

	.section-heading {
		margin: 0 0 1.2rem;
	}

	.section-heading .page-note {
		margin-top: 0.4rem;
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
	}

	.winner-card {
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

	.kind-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.3rem 0.6rem;
		border-radius: 0.6rem;
		background: #efecfb;
		color: #5b42c2;
		font-size: 0.68rem;
		font-weight: 750;
		letter-spacing: 0.04em;
		white-space: nowrap;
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

	.winner-rank {
		margin: 0 0 0.15rem;
		color: #a19daa;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}

	.games-line {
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

	@media (max-width: 760px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.card-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
