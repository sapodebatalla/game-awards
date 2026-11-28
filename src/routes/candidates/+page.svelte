<script lang="ts">
	import { resolve } from '$app/paths';
	import { snapshot } from '$app/navigation';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let query = $state('');
	let filteredCandidates = $derived(
		data.candidates.filter((candidate) =>
			candidate.name.toLowerCase().includes(query.trim().toLowerCase())
		)
	);

	snapshot({
		capture: () => query,
		restore: (value) => { query = value; }
	});
</script>

<svelte:head>
	<title>Candidates — Game Awards</title>
	<meta name="description" content="Search all candidates in the video game awards archive." />
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">THE AWARDS ARCHIVE</p>
		<h1>Candidates<span>.</span></h1>
		<p class="description">
			Explore every game, person, team, and other candidate nominated across the archive.
		</p>
	</div>

	<div class="results-heading">
		<label class="search">
			<span>Search candidates</span>
			<input bind:value={query} type="search" placeholder="Search by name" />
		</label>
		<p class="result-count" aria-live="polite">
			Showing {filteredCandidates.length.toLocaleString()} of {data.candidates.length.toLocaleString()} candidates
		</p>
	</div>

	{#if filteredCandidates.length === 0}
		<p class="empty-state">No candidates found.</p>
	{:else}
		<section class="candidate-grid" aria-label="Candidates">
			{#each filteredCandidates as candidate}
				<article class="candidate-card">
					<div class="card-top">
						<span class="kind">{candidate.kind}</span>
						<div class="badges">
							{#if candidate.winCount > 0}
								<span
									class="win-badge"
									aria-label="{candidate.winCount} {candidate.winCount === 1 ? 'win' : 'wins'}"
								>
									<span aria-hidden="true">🏆</span> {candidate.winCount}
								</span>
							{/if}
							<span
								class="nomination-badge"
								aria-label="{candidate.nominationCount} {candidate.nominationCount === 1 ? 'nomination' : 'nominations'}"
							>
								<span aria-hidden="true">🎗️</span> {candidate.nominationCount}
							</span>
						</div>
					</div>
					<h2>
						<a href={resolve('/candidates/[candidate]', { candidate: candidate.slug })}>
							{candidate.name}
						</a>
					</h2>
				</article>
			{/each}
		</section>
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
		margin-bottom: 2rem;
	}

	.back-link {
		display: inline-block;
		margin-bottom: 1.8rem;
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 700;
		text-decoration: none;
	}

	.back-link:hover,
	.back-link:focus-visible,
	h2 a:hover,
	h2 a:focus-visible {
		text-decoration: underline;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h1, h2 {
		margin: 0;
		color: #211d31;
		font-weight: 750;
	}

	h1 {
		font-size: clamp(2.5rem, 6vw, 4rem);
		letter-spacing: -0.06em;
	}

	h1 span {
		color: #f4a33a;
	}

	.description {
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.results-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.search {
		display: grid;
		width: min(100%, 24rem);
		gap: 0.4rem;
		color: #514d5f;
		font-size: 0.75rem;
		font-weight: 700;
	}

	.search input {
		width: 100%;
		padding: 0.75rem 0.9rem;
		border: 1px solid #e8e5de;
		border-radius: 0.7rem;
		background: #fff;
		color: #211d31;
		font: inherit;
	}

	.search input:focus-visible {
		outline: 2px solid #8774dd;
		outline-offset: 2px;
	}

	.result-count {
		margin: 0 0 0.25rem;
		color: #898694;
		font-size: 0.72rem;
	}

	.candidate-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1rem;
	}

	.candidate-card, .empty-state {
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
		margin-bottom: 1rem;
	}

	.badges {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: 0.4rem;
	}

	.kind {
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.win-badge,
	.nomination-badge {
		padding: 0.3rem 0.6rem;
		border-radius: 0.6rem;
		font-size: 0.7rem;
		font-weight: 750;
		white-space: nowrap;
	}

	.win-badge {
		background: #fff2dd;
		color: #a86a14;
	}

	.nomination-badge {
		background: #f0edfc;
		color: #5b42c2;
	}

	h2 {
		font-size: 1rem;
		letter-spacing: -0.03em;
		line-height: 1.3;
	}

	h2 a {
		text-decoration: none;
		text-underline-offset: 0.15em;
	}

	.empty-state {
		color: #898694;
		font-size: 0.75rem;
	}

	@media (max-width: 760px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.results-heading {
			align-items: stretch;
			flex-direction: column;
		}
	}
</style>
