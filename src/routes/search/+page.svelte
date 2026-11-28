<script lang="ts">
	import { browser } from '$app/env';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import { searchEntities } from '#lib/services/search.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let query = $derived(browser ? page.url.searchParams.get('q') ?? '' : '');
	let results = $derived(searchEntities(data.searchIndex, query));
</script>

<svelte:head>
	<title>Search — Game Awards</title>
	<meta name="description" content="Search candidates, award categories, and years in the archive." />
</svelte:head>

<main>
	<PageHeading
		eyebrow="THE AWARDS ARCHIVE"
		title="Search"
		description="Find candidates, award categories, and years across the archive."
	/>
	<form action={resolve('/search')} method="GET" role="search">
		<label for="search-query">Search the archive</label>
		<div class="search-row">
			<input id="search-query" type="search" name="q" value={query} placeholder="Search by name or year" />
			<button type="submit">Search</button>
		</div>
	</form>
	{#if query.trim()}
		<p class="result-count" aria-live="polite">
			{results.length.toLocaleString()} {results.length === 1 ? 'result' : 'results'} for “{query}”
		</p>
		{#if results.length}
			<ul class="results">
				{#each results as result (result.href)}
					<li><a href={result.href}><span>{result.name}</span><small>{result.kind}</small></a></li>
				{/each}
			</ul>
		{:else}
			<EmptyState message="No results found. Try another search." />
		{/if}
	{:else}
		<EmptyState message="Enter a search term to find results." />
	{/if}
</main>

<style>
	main { max-width: 76rem; margin: 0 auto; padding: 2.5rem 1.5rem 3rem; }
	form { max-width: 38rem; }
	label { display: block; margin-bottom: 0.4rem; color: #514d5f; font-size: 0.75rem; font-weight: 700; }
	.search-row { display: flex; gap: 0.5rem; }
	input { min-width: 0; width: 100%; padding: 0.75rem 0.9rem; border: 1px solid #e8e5de; border-radius: 0.7rem; color: #211d31; font: inherit; font-size: 0.85rem; }
	input:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid #8774dd; outline-offset: 2px; }
	button { padding: 0.75rem 1rem; border: 0; border-radius: 0.7rem; background: #5b42c2; color: #fff; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; }
	button:hover { background: #4932aa; }
	.result-count { margin: 1.5rem 0 0.75rem; color: #777383; font-size: 0.8rem; }
	.results { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 0.75rem; margin: 0; padding: 0; list-style: none; }
	.results a { display: flex; height: 100%; flex-direction: column-reverse; gap: 0.5rem; padding: 1.2rem; border: 1px solid #eeece7; border-radius: 1rem; background: #fff; font-weight: 750; text-decoration: none; }
	.results a:hover span { text-decoration: underline; }
	small { color: #8774dd; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }
	@media (max-width: 760px) { main { padding: 1.5rem 1rem 3rem; } }
</style>
