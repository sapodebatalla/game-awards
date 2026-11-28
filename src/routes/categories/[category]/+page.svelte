<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function candidateSlug(name: string) {
		return data.candidateSlugs[
			name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
		];
	}
</script>

<svelte:head>
	<title>{data.category.category} — Game Awards</title>
	<meta
		name="description"
		content="Nominees and winners for {data.category.category}, by year and ceremony."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/winners-by-category')}>← Winners by category</a>
		<p class="eyebrow">CATEGORY HISTORY</p>
		<h1>{data.category.category}<span>.</span></h1>
		<p class="description">
			Nominees and winners across the years and ceremonies, newest first.
		</p>
	</div>

	<section class="results" aria-label="Category results">
		{#each data.category.results as result}
			<article class="result-card">
				<header>
					<p class="eyebrow">{result.ceremony || 'Unknown ceremony'}</p>
					<h2>{result.year}</h2>
				</header>
				{#if result.nominees.length}
					<ul>
						{#each result.nominees as nominee}
							<li class:winner={nominee.isWinner}>
								{#if nominee.isWinner}
									<span class="winner-icon" aria-hidden="true">🏆</span>
								{:else}
									<span class="nominee-dot" aria-hidden="true"></span>
								{/if}
								{#if nominee.isWinner}
									<strong>
										{#if candidateSlug(nominee.name)}
											<a href={resolve('/candidates/[candidate]', { candidate: candidateSlug(nominee.name) })}>{nominee.name}</a>
										{:else}
											{nominee.name}
										{/if}
									</strong>
									<span class="visually-hidden">(winner)</span>
								{:else if candidateSlug(nominee.name)}
									<a href={resolve('/candidates/[candidate]', { candidate: candidateSlug(nominee.name) })}>{nominee.name}</a>
								{:else}
									{nominee.name}
								{/if}
							</li>
						{/each}
					</ul>
				{:else}
					<p class="empty-state">No nominees recorded for this ceremony.</p>
				{/if}
			</article>
		{/each}
	</section>
</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 3rem;
	}

	.page-heading {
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
		letter-spacing: -0.05em;
	}

	h1 {
		font-size: clamp(2.5rem, 6vw, 4rem);
	}

	h1 span {
		color: #f4a33a;
	}

	h2 {
		font-size: 1.2rem;
	}

	.description {
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.results {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		align-items: start;
		gap: 1rem;
	}

	.result-card {
		padding: 1.2rem 1.35rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.result-card .eyebrow {
		color: #898694;
	}

	ul {
		display: grid;
		gap: 0.55rem;
		margin: 0.9rem 0 0;
		padding: 0;
		color: #514d5f;
		font-size: 0.8rem;
		list-style: none;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		line-height: 1.45;
	}

	li.winner {
		color: #211d31;
	}

	li a {
		color: inherit;
		text-decoration: none;
	}

	.back-link:hover, .back-link:focus-visible,
	li a:hover, li a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.winner-icon {
		flex: none;
		font-size: 0.85rem;
	}

	.nominee-dot {
		flex: none;
		width: 0.3rem;
		height: 0.3rem;
		align-self: center;
		border-radius: 50%;
		background: #d6d2df;
	}

	.empty-state {
		color: #777383;
		font-size: 0.8rem;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media (max-width: 600px) {
		main {
			padding: 1.5rem 1rem 2rem;
		}
	}
</style>
