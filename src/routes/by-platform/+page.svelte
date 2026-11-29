<script lang="ts">
	import { resolve } from '$app/paths';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import SearchField from '#lib/components/SearchField.svelte';
	import EmptyState from '#lib/components/EmptyState.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let search = $state('');
	let platforms = $derived(
		data.platforms.filter(({ platform }) =>
			(platform ?? 'Unknown platform').toLowerCase().includes(search.trim().toLowerCase())
		)
	);
</script>

<svelte:head>
	<title>By platform — Game Awards</title>
	<meta
		name="description"
		content="Explore game award wins and nominations by original release platform."
	/>
</svelte:head>

<main>
	<PageHeading
		eyebrow="WHERE IT ALL BEGAN"
		title="By platform"
		description="Game awards, counted on the platforms where each game first launched. Wins are included in nominations; games released on multiple platforms count on each one."
		note="Platform names are shown as recorded. Games without a known platform are listed separately; non-game award tables and entries without an associated game are excluded."
	/>

	<section aria-label="Award results by original release platform">
		<div class="section-heading">
			<div>
				<p class="eyebrow">THE LEADERBOARD</p>
				<h2>Platform results</h2>
				<p class="results-note">{platforms.length.toLocaleString()} platforms · ranked by wins</p>
			</div>
			<SearchField bind:value={search} label="Search platforms" placeholder="Search platforms..." />
		</div>

		{#if platforms.length === 0}
			<EmptyState message="No platforms found." />
		{:else}
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th scope="col">Platform</th>
							<th scope="col">Games</th>
							<th scope="col">Nominations</th>
							<th scope="col">Wins</th>
						</tr>
					</thead>
					<tbody>
						{#each platforms as entry (entry.platform)}
							<tr>
								<th scope="row">
									<div class="platform">
										<PlatformIcon platform={entry.platform ?? 'Unknown platform'} />
										<a href={resolve('/by-platform/[platform]', { platform: entry.slug })}>
											{entry.platform ?? 'Unknown platform'}
										</a>
									</div>
								</th>
								<td>{entry.games.toLocaleString()}</td>
								<td>{entry.nominations.toLocaleString()}</td>
								<td class="wins">{entry.wins.toLocaleString()}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 0;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h2 {
		margin: 0;
		color: #211d31;
		font-weight: 750;
		letter-spacing: -0.06em;
	}

	h2 {
		font-size: 1.5rem;
	}

	.results-note {
		color: #898694;
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.section-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.results-note {
		margin: 0.35rem 0 0;
	}

	.table-wrap {
		overflow-x: auto;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		text-align: right;
	}

	th, td {
		padding: 0.8rem 1.2rem;
		border-bottom: 1px solid #f1efe9;
		font-size: 0.85rem;
		white-space: nowrap;
	}

	thead th {
		color: #898694;
		font-size: 0.7rem;
		font-weight: 700;
	}

	th:first-child {
		width: 100%;
		text-align: left;
	}

	tbody th {
		color: #211d31;
		font-weight: 700;
	}

	tbody tr:last-child th, tbody tr:last-child td {
		border-bottom: 0;
	}

	.platform {
		display: flex;
		align-items: center;
		gap: 0.8rem;
	}

	.platform a {
		color: inherit;
		text-decoration: none;
	}

	.platform a:hover {
		text-decoration: underline;
	}

	td {
		color: #777383;
		font-variant-numeric: tabular-nums;
	}

	.wins {
		color: #a86a14;
		font-weight: 750;
	}

	@media (max-width: 600px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.section-heading {
			align-items: stretch;
			flex-direction: column;
		}


		th, td {
			padding: 0.75rem;
		}
	}
</style>
