<script lang="ts">
	import { resolve } from '$app/paths';
	import { candidateSlug, type YearCategory } from '#lib/awards.js';

	let { category, categorySlug }: { category: YearCategory; categorySlug: string } = $props();
</script>

<article class="category-card">
	<p class="eyebrow">{category.ceremony}</p>
	<h3>
		<a class="category-link" href={resolve('/categories/[category]', { category: categorySlug })}>
			{category.category}
		</a>
	</h3>
	<ul class="nominee-list">
		{#each category.nominees as nominee}
			<li class:winner={nominee.isWinner}>
				{#if nominee.isWinner}
					<span class="winner-icon" aria-hidden="true">🏆</span>
					<a
						class="nominee-link"
						href={resolve('/candidates/[candidate]', {
							candidate: candidateSlug(nominee.name)
						})}
					>
						<strong>{nominee.name}</strong>
					</a>
					<span class="visually-hidden">(winner)</span>
				{:else}
					<span class="nominee-dot" aria-hidden="true"></span>
					<a
						class="nominee-link"
						href={resolve('/candidates/[candidate]', {
							candidate: candidateSlug(nominee.name)
						})}
					>
						{nominee.name}
					</a>
				{/if}
			</li>
		{/each}
	</ul>
</article>

<style>
	.category-card {
		padding: 1.2rem 1.35rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.eyebrow {
		margin: 0 0 0.25rem;
		color: #a09daa;
		font-size: 0.6rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h3 {
		margin: 0.1rem 0 0;
		color: #211d31;
		font-size: 1rem;
		font-weight: 750;
		letter-spacing: -0.03em;
	}

	.category-link {
		color: inherit;
		text-decoration: none;
	}

	.category-link:hover,
	.category-link:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.15em;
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
</style>
