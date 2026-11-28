<script lang="ts">
	import { resolve } from '$app/paths';
	import PlatformIcon from '#lib/PlatformIcon.svelte';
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
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">WHERE IT ALL BEGAN</p>
		<h1>By platform<span>.</span></h1>
		<p class="description">
			Game awards, counted on the platforms where each game first launched. Wins are included
			in nominations; games released on multiple platforms count on each one.
		</p>
		<p class="page-note">
			Platform names are shown as recorded. Games without a known platform are listed separately;
			non-game award tables and entries without an associated game are excluded.
		</p>
	</div>

	<section aria-label="Award results by original release platform">
		<div class="section-heading">
			<div>
				<p class="eyebrow">THE LEADERBOARD</p>
				<h2>Platform results</h2>
				<p class="results-note">{platforms.length.toLocaleString()} platforms · ranked by wins</p>
			</div>
			<label>
				<span>Search platforms</span>
				<input type="search" placeholder="Search platforms..." bind:value={search} />
			</label>
		</div>

		{#if platforms.length === 0}
			<p class="empty-state">No platforms found.</p>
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
										<span>{entry.platform ?? 'Unknown platform'}</span>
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

	.page-heading {
		max-width: 44rem;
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

	h1, h2 {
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
		font-size: 1.5rem;
	}

	.description {
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.page-note, .results-note {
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

	label span {
		display: block;
		margin-bottom: 0.35rem;
		color: #777383;
		font-size: 0.72rem;
		font-weight: 700;
	}

	input {
		width: 15rem;
		padding: 0.7rem 0.8rem;
		border: 1px solid #e8e5de;
		border-radius: 0.65rem;
		background: #fff;
		color: #211d31;
		font: inherit;
		font-size: 0.85rem;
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

	td {
		color: #777383;
		font-variant-numeric: tabular-nums;
	}

	.wins {
		color: #a86a14;
		font-weight: 750;
	}

	.empty-state {
		padding: 1.5rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		color: #777383;
		font-size: 0.85rem;
	}

	@media (max-width: 600px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.section-heading {
			align-items: stretch;
			flex-direction: column;
		}

		input {
			width: 100%;
		}

		th, td {
			padding: 0.75rem;
		}
	}
</style>
