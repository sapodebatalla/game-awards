<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeading from '#lib/components/PageHeading.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let name = $derived(data.platform.platform ?? 'Unknown platform');
</script>

<svelte:head>
	<title>{name} — Game Awards</title>
	<meta name="description" content="Game award results for {name}." />
</svelte:head>

<main>
	<PageHeading
		eyebrow="PLATFORM RESULTS"
		title={name}
		description="Games ranked by wins, nominations, and first-release year, newest first."
		note="Wins are included in nominations. Each game counts on every platform where it first launched; unknown release years appear last among otherwise tied games."
		backHref="/by-platform"
		backLabel="By platform"
	/>

	<section aria-label="Games by award results">
		<div class="section-heading">
			<PlatformIcon platform={name} />
			<div>
				<h2>Games</h2>
				<p>{data.platform.games.toLocaleString()} games · {data.platform.wins.toLocaleString()} wins · {data.platform.nominations.toLocaleString()} nominations</p>
			</div>
		</div>
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">Game</th>
						<th scope="col">Release year</th>
						<th scope="col">Nominations</th>
						<th scope="col">Wins</th>
					</tr>
				</thead>
				<tbody>
					{#each data.platform.candidates as candidate}
						<tr>
							<th scope="row">
								<a href={resolve('/candidates/[candidate]', { candidate: candidate.slug })}>
									{candidate.name}
								</a>
							</th>
							<td>{candidate.releaseYear ?? 'Unknown'}</td>
							<td>{candidate.nominations.toLocaleString()}</td>
							<td class="wins">{candidate.wins.toLocaleString()}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 3rem;
	}

	.section-heading {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin-bottom: 1rem;
	}

	h2 {
		margin: 0;
		color: #211d31;
		font-size: 1.5rem;
		font-weight: 750;
		letter-spacing: -0.06em;
	}

	.section-heading p {
		margin: 0.35rem 0 0;
		color: #898694;
		font-size: 0.75rem;
		line-height: 1.5;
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

	a {
		color: inherit;
		text-decoration: none;
	}

	a:hover, a:focus-visible {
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
			padding: 1.5rem 1rem 3rem;
		}

		th, td {
			padding: 0.75rem;
		}
	}
</style>
