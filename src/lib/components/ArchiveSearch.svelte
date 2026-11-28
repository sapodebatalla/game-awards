<script lang="ts">
	import { resolve } from '$app/paths';
	import { searchEntities, type SearchResult } from '#lib/services/search.js';

	let { entities }: { entities: SearchResult[] } = $props();
	let query = $state('');
	let open = $state(false);
	let matches = $derived(searchEntities(entities, query));
</script>

<section class="search-section" aria-label="Search the archive">
	<div>
		<p class="eyebrow">FIND A STORY</p>
		<h2>Search the archive</h2>
		<p class="description">Find candidates, award categories, and years.</p>
	</div>
	<form action={resolve('/search')} method="GET" role="search">
		<label for="archive-search">Search the archive</label>
		<div class="search-row">
			<input
				id="archive-search"
				type="search"
				name="q"
				placeholder="Search by name or year"
				autocomplete="off"
				bind:value={query}
				onfocus={() => { open = true; }}
				oninput={() => { open = true; }}
				onkeydown={(event) => {
					if (event.key === 'Escape') open = false;
				}}
			/>
			<button type="submit">Search</button>
		</div>
		{#if open && query.trim()}
			<div class="suggestions">
				<p class="suggestion-count" aria-live="polite">
					{matches.length.toLocaleString()} {matches.length === 1 ? 'result' : 'results'}
				</p>
				{#if matches.length}
					<ul aria-label="Search suggestions">
						{#each matches.slice(0, 6) as result (result.href)}
							<li><a href={result.href}><span>{result.name}</span><small>{result.kind}</small></a></li>
						{/each}
					</ul>
					<a class="all-results" href={`${resolve('/search')}?${new URLSearchParams({ q: query })}`}>
						See all results <span aria-hidden="true">→</span>
					</a>
				{:else}
					<p class="no-results">No matches found. Try another search.</p>
				{/if}
			</div>
		{/if}
	</form>
</section>

<style>
	.search-section {
		display: grid;
		grid-template-columns: 1fr 1.2fr;
		align-items: start;
		gap: 1.5rem;
		margin: 0 0 3rem;
		padding: 1.5rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
	}
	.eyebrow {
		margin: 0 0 0.3rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}
	h2 { margin: 0; font-size: 1.35rem; letter-spacing: -0.045em; }
	.description { margin: 0.5rem 0 0; color: #777383; font-size: 0.85rem; }
	form { min-width: 0; }
	label { display: block; margin-bottom: 0.4rem; color: #514d5f; font-size: 0.75rem; font-weight: 700; }
	.search-row { display: flex; gap: 0.5rem; }
	input {
		min-width: 0;
		width: 100%;
		padding: 0.75rem 0.9rem;
		border: 1px solid #e8e5de;
		border-radius: 0.7rem;
		color: #211d31;
		font: inherit;
		font-size: 0.85rem;
	}
	input:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid #8774dd; outline-offset: 2px; }
	button {
		padding: 0.75rem 1rem;
		border: 0;
		border-radius: 0.7rem;
		background: #5b42c2;
		color: #fff;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 700;
		cursor: pointer;
	}
	button:hover { background: #4932aa; }
	.suggestions { margin-top: 0.5rem; padding: 0.75rem; border: 1px solid #eeece7; border-radius: 0.7rem; }
	.suggestion-count, .no-results { margin: 0; color: #777383; font-size: 0.75rem; }
	.no-results { margin-top: 0.5rem; }
	ul { margin: 0.5rem 0; padding: 0; list-style: none; }
	li a { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; font-size: 0.85rem; font-weight: 700; text-decoration: none; }
	li a:hover, .all-results:hover { text-decoration: underline; }
	small { color: #8774dd; font-size: 0.7rem; font-weight: 700; text-align: right; }
	.all-results { color: #5b42c2; font-size: 0.8rem; font-weight: 700; text-decoration: none; }
	@media (max-width: 760px) {
		.search-section { grid-template-columns: 1fr; gap: 1rem; }
	}
</style>
