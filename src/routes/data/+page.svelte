<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let query = $state('');
	let filteredRows = $derived(
		data.tables.map((table) =>
			table.rows.filter((row) =>
				row.some((cell) => cell.toLowerCase().includes(query.trim().toLowerCase()))
			)
		)
	);
</script>

<svelte:head>
	<title>See full data — Game Awards</title>
	<meta name="description" content="Search and browse the complete video game awards dataset." />
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/')}>← Overview</a>
		<p class="eyebrow">THE COMPLETE ARCHIVE</p>
		<h1>See full data<span>.</span></h1>
		<p class="description">
			Every nomination and result in one place. Search across years, categories, nominees, and winners.
		</p>
	</div>

	{#if data.tables.length === 0}
		<p class="empty-state">No CSV files found. Add a file to the <code>data</code> folder and rebuild.</p>
	{:else}
		{#each data.tables as table, tableIndex}
			<section class="data-section" aria-label={table.name}>
				<div class="table-heading">
					<div>
						<p class="eyebrow">DATASET</p>
						<h2>{table.name}</h2>
					</div>
					{#if table.errors.length === 0 && table.columns.length > 0}
						<label class="search">
							<span aria-hidden="true">⌕</span>
							<input
								bind:value={query}
								type="search"
								placeholder="Search the data"
								aria-label="Search the data"
							/>
						</label>
					{/if}
				</div>

				{#if table.errors.length > 0}
					<p class="error" role="alert">Could not parse this file: {table.errors.join('; ')}</p>
				{:else if table.columns.length === 0}
					<p class="empty-state">This file is empty.</p>
				{:else}
					<p class="result-count">
						Showing {filteredRows[tableIndex].length.toLocaleString()} of {table.rows.length.toLocaleString()} entries
					</p>
					<div class="table-container">
						<table>
							<thead>
								<tr>
									{#each table.columns as column}
										<th scope="col">{column}</th>
									{/each}
								</tr>
							</thead>
							<tbody>
								{#each filteredRows[tableIndex] as row}
									<tr>
										{#each table.columns as _, index}
											<td>{row[index] ?? ''}</td>
										{/each}
									</tr>
								{:else}
									<tr>
										<td class="no-results" colspan={table.columns.length}>No matching entries found.</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</section>
		{/each}
	{/if}

	<footer>
		<a href={resolve('/')}>← Back to overview</a>
		<span>Game Awards archive</span>
	</footer>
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

	.back-link,
	footer a {
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 700;
		text-decoration: none;
	}

	.back-link {
		display: inline-block;
		margin-bottom: 1.8rem;
	}

	.back-link:hover,
	footer a:hover {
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
	h2 {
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
		font-size: 1.15rem;
		letter-spacing: -0.035em;
	}

	.description {
		max-width: 34rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.data-section {
		overflow: hidden;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.table-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.25rem 1.4rem;
		border-bottom: 1px solid #eeece7;
	}

	.search {
		display: flex;
		width: min(100%, 18rem);
		align-items: center;
		gap: 0.5rem;
		padding: 0.6rem 0.75rem;
		border: 1px solid #e8e5de;
		border-radius: 0.65rem;
		color: #8d8997;
	}

	.search:focus-within {
		border-color: #9b8add;
		box-shadow: 0 0 0 3px rgb(91 66 194 / 10%);
	}

	input {
		width: 100%;
		border: 0;
		outline: 0;
		background: transparent;
		color: #211d31;
		font: inherit;
		font-size: 0.8rem;
	}

	input::placeholder {
		color: #aaa6b1;
	}

	.result-count {
		margin: 0;
		padding: 0.75rem 1.4rem;
		color: #898694;
		font-size: 0.7rem;
	}

	.table-container {
		max-height: 70vh;
		overflow: auto;
		border-top: 1px solid #eeece7;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		background: #fff;
		text-align: left;
		font-size: 0.75rem;
	}

	th,
	td {
		padding: 0.75rem 0.9rem;
		border-bottom: 1px solid #f0eef2;
		vertical-align: top;
	}

	th {
		position: sticky;
		z-index: 1;
		top: 0;
		background: #f7f6f2;
		color: #625e6d;
		font-size: 0.66rem;
		font-weight: 750;
		white-space: nowrap;
	}

	td {
		max-width: 23rem;
		color: #514d5f;
		line-height: 1.5;
	}

	tbody tr:hover {
		background: #fbfaff;
	}

	.no-results {
		padding: 2rem;
		color: #898694;
		text-align: center;
	}

	.empty-state,
	.error {
		padding: 1.25rem;
		color: #777383;
	}

	.error {
		color: #9c2c2c;
	}

	footer {
		display: flex;
		justify-content: space-between;
		margin-top: 2.5rem;
		padding: 1.5rem 0 2rem;
		border-top: 1px solid #e8e5de;
		color: #918d99;
		font-size: 0.72rem;
	}

	@media (max-width: 600px) {
		main {
			padding: 1.5rem 1rem 0;
		}

		.table-heading {
			align-items: stretch;
			flex-direction: column;
			padding: 1rem;
		}

		.search {
			width: 100%;
		}

		.result-count {
			padding: 0.7rem 1rem;
		}

		th,
		td {
			padding: 0.65rem;
		}
	}
</style>
