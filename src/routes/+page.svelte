<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let overview = $derived(data.overview);
	let years = $derived(overview?.years ?? []);
	let latestYear = $derived(years.at(-1));
	let chartEntries = $derived(overview?.entriesByYear.slice(-12) ?? []);
	let maxYearEntries = $derived(
		Math.max(1, ...chartEntries.map((entry) => entry.count))
	);
	let leadingWinners = $derived(overview?.leadingWinners ?? []);
</script>

<svelte:head>
	<title>Game Awards — The awards archive</title>
	<meta
		name="description"
		content="Explore a complete archive of video game awards, ceremonies, categories, and winners."
	/>
</svelte:head>

<main>
	<section class="hero">
		<div class="hero-copy">
			<p class="eyebrow"><span></span> THE AWARDS ARCHIVE</p>
			<h1>Every trophy<br />has a <em>story.</em></h1>
			<p class="intro">
				A living record of the games, people, and moments celebrated across video game awards.
			</p>
			<a class="primary-link" href={resolve('/data')}>
				Explore the full archive <span aria-hidden="true">↗</span>
			</a>
		</div>
		<div class="hero-art" aria-hidden="true">
			<div class="orbit orbit-one"></div>
			<div class="orbit orbit-two"></div>
			<div class="trophy">
				<div class="trophy-cup"></div>
				<div class="trophy-stem"></div>
				<div class="trophy-base"></div>
			</div>
			<div class="spark spark-one">✦</div>
			<div class="spark spark-two">✦</div>
			<div class="art-caption">THE<br />GAME<br />AWARDS</div>
		</div>
	</section>

	{#if !overview}
		<section class="empty-state" aria-live="polite">
			<h2>No awards data found</h2>
			<p>Add a CSV file to the <code>data</code> folder to populate the archive.</p>
		</section>
	{:else if overview.errors.length > 0}
		<p class="error" role="alert">
			Could not parse {overview.name}: {overview.errors.join('; ')}
		</p>
	{:else}
		<section class="dashboard" aria-label="Awards archive overview">
			<div class="section-heading">
				<div>
					<p class="eyebrow">THE BIG PICTURE</p>
					<h2>The archive, at a glance</h2>
				</div>
				{#if latestYear}
					<p class="latest-label"><span></span> Latest year <strong>{latestYear}</strong></p>
				{/if}
			</div>

			<div class="stats-grid">
				<article class="stat-card stat-primary">
					<span class="stat-icon" aria-hidden="true">✦</span>
					<p>Total entries</p>
					<strong>{overview.totalEntries.toLocaleString()}</strong>
					<span class="stat-note">nominations &amp; results</span>
				</article>
				<article class="stat-card">
					<span class="stat-icon icon-lilac" aria-hidden="true">◷</span>
					<p>Years covered</p>
					<strong>{years.length.toLocaleString()}</strong>
					<span class="stat-note">{years[0] ?? '—'}–{years.at(-1) ?? '—'}</span>
				</article>
				<article class="stat-card">
					<span class="stat-icon icon-peach" aria-hidden="true">▦</span>
					<p>Award categories</p>
					<strong>{overview.categoryCount.toLocaleString()}</strong>
					<span class="stat-note">across the archive</span>
				</article>
				<article class="stat-card">
					<span class="stat-icon icon-mint" aria-hidden="true">◎</span>
					<p>Ceremonies</p>
					<strong>{overview.ceremonyCount.toLocaleString()}</strong>
					<span class="stat-note">represented in the data</span>
				</article>
			</div>

			<div class="widgets-grid">
				<article class="widget history-widget">
					<div class="widget-heading">
						<div>
							<p class="eyebrow">THROUGH THE YEARS</p>
							<h3>Entries by year</h3>
						</div>
						<span class="widget-note">Last {chartEntries.length} years</span>
					</div>
					<div
						class="chart"
						role="img"
						aria-label="Entries per year for the last {chartEntries.length} years"
					>
						{#each chartEntries as entry}
							<div class="chart-column" title="{entry.year}: {entry.count} entries">
								<span class="bar-count">{entry.count}</span>
								<div class="bar-track">
									<div
										class:bar-latest={entry.year === latestYear}
										class="bar"
										style={`--bar-height: ${(entry.count / maxYearEntries) * 100}%`}
									></div>
								</div>
								<span class="bar-year">{entry.year}</span>
							</div>
						{/each}
					</div>
				</article>

				<article class="widget winners-widget">
					<div class="widget-heading">
						<div>
							<p class="eyebrow">THE STANDOUTS</p>
							<h3>Most awarded</h3>
						</div>
						<span class="trophy-badge" aria-hidden="true">✦</span>
					</div>
					{#if leadingWinners.length}
						<ol class="winner-list">
							{#each leadingWinners as winner, index}
								<li>
									<span class="winner-rank">{String(index + 1).padStart(2, '0')}</span>
									<span class="winner-name">{winner.name}</span>
									<strong>{winner.wins}&nbsp;<small>wins</small></strong>
								</li>
							{/each}
						</ol>
					{:else}
						<p class="no-winners">Winner data will appear here when available.</p>
					{/if}
					<a class="text-link" href={resolve('/data')}>Browse every result <span aria-hidden="true">→</span></a>
				</article>
			</div>
		</section>
	{/if}

	<footer>
		<span>Made for the love of games.</span>
		<a href={resolve('/data')}>See full data <span aria-hidden="true">↗</span></a>
	</footer>
</main>

<style>
	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 1.5rem;
	}

	.hero {
		position: relative;
		display: grid;
		min-height: 23rem;
		grid-template-columns: 1.2fr 0.8fr;
		align-items: center;
		overflow: hidden;
		margin: 1.75rem 0 3.2rem;
		padding: 3rem 4rem;
		border-radius: 1.5rem;
		background: #211d31;
		color: #fff;
	}

	.hero-copy {
		position: relative;
		z-index: 1;
		max-width: 35rem;
	}

	.eyebrow {
		margin: 0 0 0.7rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	.hero .eyebrow {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		color: #c2b5ff;
	}

	.hero .eyebrow span,
	.latest-label span {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 50%;
		background: #f4a33a;
	}

	h1 {
		margin: 0;
		font-size: clamp(3rem, 6vw, 5rem);
		font-weight: 750;
		letter-spacing: -0.075em;
		line-height: 0.98;
	}

	h1 em {
		color: #f4a33a;
		font-family: Georgia, serif;
		font-weight: 500;
	}

	.intro {
		max-width: 27rem;
		margin: 1.3rem 0 1.5rem;
		color: #c0bdca;
		font-size: 0.98rem;
		line-height: 1.65;
	}

	.primary-link {
		display: inline-flex;
		align-items: center;
		gap: 1.3rem;
		padding: 0.8rem 1rem;
		border-radius: 0.7rem;
		background: #f4a33a;
		color: #211d31;
		font-size: 0.85rem;
		font-weight: 750;
		text-decoration: none;
		transition:
			background 150ms ease,
			transform 150ms ease;
	}

	.primary-link:hover {
		transform: translateY(-2px);
		background: #ffb955;
	}

	.hero-art {
		position: relative;
		width: 17rem;
		height: 17rem;
		justify-self: center;
	}

	.orbit {
		position: absolute;
		inset: 10%;
		border: 1px solid rgb(255 255 255 / 13%);
		border-radius: 50%;
	}

	.orbit-two {
		inset: 0;
		border-color: rgb(255 255 255 / 8%);
	}

	.trophy {
		position: absolute;
		top: 22%;
		left: 50%;
		display: flex;
		align-items: center;
		flex-direction: column;
		transform: translateX(-50%);
	}

	.trophy-cup {
		position: relative;
		width: 5.2rem;
		height: 5rem;
		border: 0.3rem solid #f4a33a;
		border-top: 0;
		border-radius: 0 0 2.2rem 2.2rem;
		background: linear-gradient(135deg, #ffd074, #df8734);
		box-shadow: 0 0 2.6rem rgb(244 163 58 / 22%);
	}

	.trophy-cup::before,
	.trophy-cup::after {
		position: absolute;
		top: 0.5rem;
		width: 1.3rem;
		height: 2rem;
		border: 0.25rem solid #f4a33a;
		content: '';
	}

	.trophy-cup::before {
		right: 100%;
		border-right: 0;
		border-radius: 1rem 0 0 1rem;
	}

	.trophy-cup::after {
		left: 100%;
		border-left: 0;
		border-radius: 0 1rem 1rem 0;
	}

	.trophy-stem {
		width: 0.75rem;
		height: 1.6rem;
		background: #f4a33a;
	}

	.trophy-base {
		width: 3.7rem;
		height: 0.55rem;
		border-radius: 0.4rem;
		background: #f4a33a;
	}

	.spark {
		position: absolute;
		color: #c2b5ff;
		font-size: 1.2rem;
	}

	.spark-one {
		top: 15%;
		right: 13%;
	}

	.spark-two {
		bottom: 19%;
		left: 16%;
		color: #f4a33a;
		font-size: 0.8rem;
	}

	.art-caption {
		position: absolute;
		right: -2%;
		bottom: 16%;
		color: rgb(255 255 255 / 45%);
		font-size: 0.55rem;
		font-weight: 800;
		letter-spacing: 0.2em;
		line-height: 1.45;
	}

	.dashboard {
		padding-bottom: 3rem;
	}

	.section-heading,
	.widget-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 1rem;
	}

	.section-heading {
		margin-bottom: 1.2rem;
	}

	.section-heading .eyebrow,
	.widget-heading .eyebrow {
		margin-bottom: 0.3rem;
	}

	h2,
	h3 {
		margin: 0;
		font-weight: 720;
		letter-spacing: -0.045em;
	}

	h2 {
		font-size: 1.55rem;
	}

	h3 {
		font-size: 1.1rem;
	}

	.latest-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0 0 0.25rem;
		color: #797585;
		font-size: 0.77rem;
	}

	.latest-label strong {
		color: #211d31;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1rem;
	}

	.stat-card,
	.widget {
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.stat-card {
		position: relative;
		min-height: 8.6rem;
		padding: 1rem 1.1rem;
	}

	.stat-card p {
		margin: 0.8rem 0 0.15rem;
		color: #777383;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.stat-card strong {
		display: block;
		font-size: 1.7rem;
		font-weight: 750;
		letter-spacing: -0.06em;
		line-height: 1.2;
	}

	.stat-note {
		color: #a09daa;
		font-size: 0.68rem;
	}

	.stat-icon {
		position: absolute;
		top: 0.9rem;
		right: 1rem;
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		border-radius: 0.65rem;
		background: #f4a33a;
		color: #fff;
		font-size: 1rem;
	}

	.icon-lilac {
		background: #eeeaff;
		color: #7259cf;
	}

	.icon-peach {
		background: #fff0e4;
		color: #e58b39;
	}

	.icon-mint {
		background: #e7f4ed;
		color: #398a66;
	}

	.widgets-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(18rem, 1fr);
		gap: 1rem;
		margin-top: 1rem;
	}

	.widget {
		padding: 1.35rem;
	}

	.widget-heading {
		align-items: center;
	}

	.widget-note {
		color: #a09daa;
		font-size: 0.7rem;
	}

	.chart {
		display: grid;
		height: 12.5rem;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 0.45rem;
		margin-top: 1.4rem;
	}

	.chart-column {
		display: flex;
		min-width: 0;
		align-items: center;
		flex-direction: column;
		justify-content: end;
		gap: 0.4rem;
	}

	.bar-count {
		color: #a09daa;
		font-size: 0.58rem;
	}

	.bar-track {
		display: flex;
		width: 100%;
		height: 8.5rem;
		align-items: end;
		overflow: hidden;
		border-radius: 0.35rem;
		background: #f6f4fb;
	}

	.bar {
		width: 100%;
		height: var(--bar-height);
		min-height: 0.25rem;
		border-radius: 0.35rem 0.35rem 0 0;
		background: #c8bdf3;
		transition: height 250ms ease;
	}

	.bar-latest {
		background: #684fc9;
	}

	.bar-year {
		color: #898694;
		font-size: 0.57rem;
	}

	.trophy-badge {
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		border-radius: 0.65rem;
		background: #fff2dd;
		color: #e29434;
	}

	.winner-list {
		display: grid;
		gap: 0.75rem;
		margin: 1.2rem 0 1rem;
		padding: 0;
		list-style: none;
	}

	.winner-list li {
		display: grid;
		grid-template-columns: 1.8rem minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.55rem;
		min-width: 0;
	}

	.winner-rank {
		color: #a19daa;
		font-size: 0.65rem;
		font-weight: 700;
	}

	.winner-name {
		overflow: hidden;
		color: #514d5f;
		font-size: 0.73rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.winner-list strong {
		color: #5b42c2;
		font-size: 0.72rem;
		white-space: nowrap;
	}

	.winner-list small {
		color: #9995a1;
		font-size: 0.62rem;
		font-weight: 500;
	}

	.text-link {
		display: inline-flex;
		gap: 0.5rem;
		color: #5b42c2;
		font-size: 0.74rem;
		font-weight: 700;
		text-decoration: none;
	}

	.text-link:hover {
		text-decoration: underline;
	}

	.no-winners,
	.empty-state p {
		color: #777383;
		font-size: 0.85rem;
	}

	.empty-state,
	.error {
		margin: 2rem 0;
		padding: 1.5rem;
		border-radius: 1rem;
		background: #fff;
	}

	.error {
		color: #9c2c2c;
	}

	footer {
		display: flex;
		justify-content: space-between;
		padding: 1.5rem 0 2rem;
		border-top: 1px solid #e8e5de;
		color: #918d99;
		font-size: 0.72rem;
	}

	footer a {
		color: #5b42c2;
		font-weight: 700;
		text-decoration: none;
	}

	@media (max-width: 760px) {
		.hero {
			min-height: 21rem;
			grid-template-columns: 1fr 0.6fr;
			padding: 2.5rem;
		}

		.hero-art {
			width: 12rem;
			height: 12rem;
		}

		.trophy {
			transform: translateX(-50%) scale(0.75);
			transform-origin: top center;
		}

		.stats-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.widgets-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 520px) {
		main {
			padding: 0 1rem;
		}

		.hero {
			min-height: 19rem;
			grid-template-columns: 1fr;
			margin: 1rem 0 2.5rem;
			padding: 2rem 1.4rem;
		}

		.hero-art {
			position: absolute;
			right: -2rem;
			bottom: -2.5rem;
			width: 11rem;
			height: 11rem;
			opacity: 0.45;
		}

		h1 {
			font-size: 3.5rem;
		}

		.intro {
			max-width: 21rem;
			font-size: 0.87rem;
		}

		.section-heading {
			align-items: start;
			flex-direction: column;
			gap: 0.5rem;
		}

		h2 {
			font-size: 1.35rem;
		}

		.stat-card {
			min-height: 8rem;
			padding: 0.8rem;
		}

		.stat-card strong {
			font-size: 1.5rem;
		}

		.stat-icon {
			top: 0.7rem;
			right: 0.7rem;
			width: 1.75rem;
			height: 1.75rem;
		}

		.widget {
			padding: 1rem;
		}

		.chart {
			gap: 0.25rem;
		}

		.bar-year {
			font-size: 0.48rem;
		}
	}
</style>
