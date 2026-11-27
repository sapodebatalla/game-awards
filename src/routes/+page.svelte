<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Game Awards</title>
	<meta name="description" content="Browse game award data from static CSV files." />
</svelte:head>

<main>
	<h1>Game Awards</h1>
	<p>Data from the CSV files in the <code>data</code> folder.</p>

	{#if data.tables.length === 0}
		<p>No CSV files found. Add a file to the <code>data</code> folder and rebuild.</p>
	{/if}

	{#each data.tables as table}
		<section>
			<h2>{table.name}</h2>
			{#if table.errors.length > 0}
				<p role="alert">Could not parse this file: {table.errors.join('; ')}</p>
			{:else if table.columns.length === 0}
				<p>This file is empty.</p>
			{:else}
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
							{#each table.rows as row}
								<tr>
									{#each table.columns as _, index}
										<td>{row[index] ?? ''}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				{#if table.rows.length === 0}
					<p>No data rows found.</p>
				{/if}
			{/if}
		</section>
	{/each}
</main>

<style>
	:global(body) {
		margin: 0;
		color: #20232a;
		background: #f7f8fa;
		font-family: system-ui, sans-serif;
	}

	main {
		max-width: 70rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}

	section {
		margin-top: 2rem;
	}

	.table-container {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		background: white;
		text-align: left;
	}

	th,
	td {
		padding: 0.75rem;
		border: 1px solid #d6dae1;
	}

	th {
		background: #eef0f4;
	}
</style>
