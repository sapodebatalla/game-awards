<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Winners by category — Game Awards</title>
	<meta
		name="description"
		content="Browse award winners by category, with the newest results first."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">THE WINNERS' CIRCLE</p>
		<h1>Winners by category<span>.</span></h1>
		<p class="description">
			Every award-winning game, person, team, and more, grouped by category and ordered from newest to
			oldest.
		</p>
	</div>

	{#if data.categories.length === 0}
		<p class="empty-state">No award winners found in the archive.</p>
	{:else}
		<details class="category-toc">
			<summary>Table of contents</summary>
			<nav aria-label="Award categories">
				<ol>
					{#each data.categories as category, index}
						<li><a href="#category-{index}">{category.category}</a></li>
					{/each}
				</ol>
			</nav>
		</details>

		<div class="category-sections" aria-label="Award winners by category">
			{#each data.categories as category, index}
				<section
					class="category-section"
					class:featured={category.category.toLowerCase() === 'game of the year'}
					id="category-{index}"
					aria-labelledby="category-heading-{index}"
				>
					<header class="category-heading">
						<h2 id="category-heading-{index}">
							<a href={resolve('/categories/[category]', { category: data.categorySlugs[category.category] })}>
								{category.category}
							</a>
						</h2>
						<span>{category.gameCount} {category.gameCount === 1 ? 'game' : 'games'}</span>
					</header>
					<ul class="winner-list">
						{#each category.winners as winner}
							<li>
								<strong class="winner-year">{winner.year}</strong>
								<div class="winner-detail">
									{#if data.candidateSlugs[winner.name]}
										<a
											href={resolve('/candidates/[candidate]', {
												candidate: data.candidateSlugs[winner.name]
											})}
										>
											{winner.name}
										</a>
									{:else}
										<strong>{winner.name}</strong>
									{/if}
									<span>{winner.ceremony}</span>
								</div>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	{/if}
</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 3rem;
	}

	.page-heading {
		max-width: 42rem;
		margin: 0 0 2rem;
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
	.winner-detail a:hover,
	.winner-detail a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h1,
	h2 {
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
		max-width: 36rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.category-toc {
		margin-bottom: 1.5rem;
		padding: 0.9rem 0;
		border-top: 1px solid #eeece7;
		border-bottom: 1px solid #eeece7;
	}

	.category-toc summary {
		color: #777383;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.1em;
		cursor: pointer;
		text-transform: uppercase;
	}

	.category-toc ol {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
		gap: 0.45rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.category-toc nav {
		padding-top: 0.8rem;
	}

	.category-toc a {
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 650;
		text-decoration: none;
	}

	.category-toc a:hover,
	.category-toc a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.category-section {
		padding: 1.35rem 0;
		border-top: 1px solid #e8e5de;
		scroll-margin-top: 1rem;
	}

	.category-section.featured h2 {
		color: #5b42c2;
	}

	.category-heading h2 a {
		color: inherit;
		text-decoration: none;
	}

	.category-heading h2 a:hover,
	.category-heading h2 a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.category-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
	}

	h2 {
		font-size: 1rem;
		letter-spacing: -0.03em;
	}

	.category-heading span {
		color: #898694;
		font-size: 0.67rem;
		white-space: nowrap;
	}

	.winner-list {
		display: grid;
		gap: 0.7rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.winner-list li {
		display: grid;
		grid-template-columns: 2.8rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.75rem;
	}

	.winner-year {
		color: #5b42c2;
		font-size: 0.77rem;
		font-weight: 750;
		font-variant-numeric: tabular-nums;
	}

	.winner-detail {
		display: grid;
		gap: 0.15rem;
		min-width: 0;
	}

	.winner-detail a {
		color: #211d31;
		font-size: 0.82rem;
		font-weight: 700;
		text-decoration: none;
	}

	.winner-detail span {
		color: #898694;
		font-size: 0.68rem;
	}

	.empty-state {
		padding: 1.25rem 0;
		color: #777383;
		font-size: 0.85rem;
	}

	@media (max-width: 600px) {
		main {
			padding: 1.5rem 1rem 2rem;
		}

		.category-toc ol {
			grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		}
	}
</style>
