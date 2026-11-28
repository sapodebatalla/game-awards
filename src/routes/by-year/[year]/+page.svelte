<script lang="ts">
	import { resolve } from '$app/paths';
	import { candidateSlug } from '#lib/awards.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let nomineeCount = $derived(
		data.categories.reduce((total, category) => total + category.nominees.length, 0)
	);
</script>

<svelte:head>
	<title>{data.year} awards — Game Awards</title>
	<meta
		name="description"
		content="All award categories, nominees, and winners from the {data.year} ceremony."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">YEAR BY YEAR</p>
		<h1>By year<span>.</span></h1>
		<p class="description">
			Every category from a single year, with each winner marked with a trophy.
		</p>
	</div>

	<div class="year-layout">
		<aside>
			<nav class="year-nav" aria-label="Award years">
				<p class="eyebrow">SELECT A YEAR</p>
				<ul>
					{#each data.years as year}
						<li>
							<a href={resolve('/by-year/[year]', { year })} aria-current={year === data.year ? 'page' : undefined}>
								{year}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</aside>

		<section class="year-results" aria-label="Awards for {data.year}">
			<div class="year-heading">
				<div>
					<p class="eyebrow">THE {data.year} AWARDS</p>
					<h2>{data.year}</h2>
				</div>
				<p class="year-note">
					{data.categories.length.toLocaleString()} categories ·
					{nomineeCount.toLocaleString()} nominees
				</p>
			</div>

			{#if data.categories.length === 0}
				<p class="empty-state">No award categories found for this year.</p>
			{:else}
				<div class="category-grid">
					{#each data.categories as category}
						<article class="category-card">
							<p class="eyebrow">{category.ceremony}</p>
							<h3>{category.category}</h3>
							<ul class="nominee-list">
								{#each category.nominees as nominee}
									<li class:winner={nominee.isWinner}>
										{#if nominee.isWinner}
											<span class="winner-icon" aria-hidden="true">🏆</span>
											<a class="nominee-link" href={resolve('/candidates/[candidate]', { candidate: candidateSlug(nominee.name) })}>
												<strong>{nominee.name}</strong>
											</a>
											<span class="visually-hidden">(winner)</span>
										{:else}
											<span class="nominee-dot" aria-hidden="true"></span>
											<a class="nominee-link" href={resolve('/candidates/[candidate]', { candidate: candidateSlug(nominee.name) })}>
												{nominee.name}
											</a>
										{/if}
									</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>
			{/if}
		</section>
	</div>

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

	h1 span {
		color: #f4a33a;
	}

	h2 {
		font-size: 1.55rem;
		letter-spacing: -0.045em;
	}

	h3 {
		margin-top: 0.1rem;
		font-size: 1rem;
		letter-spacing: -0.03em;
	}

	.description {
		max-width: 34rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.year-layout {
		display: grid;
		grid-template-columns: 9rem minmax(0, 1fr);
		align-items: start;
		gap: 1.5rem;
	}

	.year-nav {
		position: sticky;
		top: 1.25rem;
		padding: 1.1rem 1.2rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.year-nav ul {
		display: grid;
		max-height: 60vh;
		gap: 0.15rem;
		margin: 0.6rem 0 0;
		padding: 0;
		overflow: auto;
		list-style: none;
	}

	.year-nav a {
		display: block;
		padding: 0.4rem 0.6rem;
		border-radius: 0.5rem;
		color: #777383;
		font-size: 0.82rem;
		font-weight: 600;
		text-decoration: none;
		transition:
			background 150ms ease,
			color 150ms ease;
	}

	.year-nav a:hover,
	.year-nav a:focus-visible {
		color: #5b42c2;
		background: #f6f4fb;
	}

	.year-nav a[aria-current='page'] {
		color: #fff;
		background: #5b42c2;
		font-weight: 750;
	}

	.year-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.2rem;
	}

	.year-heading .eyebrow {
		margin-bottom: 0.3rem;
	}

	.year-note {
		margin: 0 0 0.25rem;
		color: #898694;
		font-size: 0.72rem;
	}

	.category-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
		gap: 1rem;
	}

	.category-card {
		padding: 1.2rem 1.35rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.category-card .eyebrow {
		margin-bottom: 0.25rem;
		color: #a09daa;
		font-size: 0.6rem;
	}

	.nominee-list {
		display: grid;
		gap: 0.55rem;
		margin: 0.9rem 0 0;
		padding: 0;
		color: #514d5f;
		font-size: 0.8rem;
		list-style: none;
	}

	.nominee-list li {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		line-height: 1.45;
	}

	.nominee-list li.winner {
		color: #211d31;
	}

	.nominee-list strong {
		font-weight: 750;
	}

	.nominee-link {
		color: inherit;
		text-decoration: none;
	}

	.nominee-link:hover,
	.nominee-link:focus-visible {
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

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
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

		.year-layout {
			grid-template-columns: 1fr;
		}

		.year-nav {
			position: static;
		}

		.year-nav ul {
			grid-template-columns: repeat(auto-fill, minmax(4.25rem, 1fr));
			max-height: none;
		}

		.year-nav a {
			text-align: center;
		}

		.year-heading {
			align-items: start;
			flex-direction: column;
			gap: 0.35rem;
		}

		.category-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
