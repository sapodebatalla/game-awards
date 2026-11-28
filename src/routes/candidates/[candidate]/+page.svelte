<script lang="ts">
	import { resolve } from '$app/paths';
	import { afterNavigate } from '$app/navigation';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let canGoBack = $state(false);

	afterNavigate(({ from, type }) => {
		canGoBack = from !== null && (type === 'link' || type === 'goto');
	});

	function goBack(event: MouseEvent) {
		if (canGoBack && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
			event.preventDefault();
			history.back();
		}
	}

	const MONTHS = [
		'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
		'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
	];

	function formatRelease(date: string | null): string {
		if (!date) return 'Release date unknown';
		const [year, month, day] = date.split('-');
		if (month && day) return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
		if (month) return `${MONTHS[Number(month) - 1]} ${year}`;
		return year;
	}
</script>

<svelte:head>
	<title>{data.candidate.name} — Game Awards</title>
	<meta
		name="description"
		content="Award nominations and results for {data.candidate.name}."
	/>
</svelte:head>

<main>
	<div class="page-heading">
		<a class="back-link" href={resolve('/candidates')} onclick={goBack}>
			← {canGoBack ? 'Back' : 'Candidates'}
		</a>
		<p class="eyebrow">{data.candidate.kind.toUpperCase()}</p>
		<h1>{data.candidate.name}<span>.</span></h1>
		<p class="description">
			Every recorded nomination and award result for this candidate.
		</p>
	</div>

	<div class="detail-layout">
		<aside class="profile-card">
			<div class="profile-top">
				{#if data.candidate.releasePlatforms.length > 0}
					<PlatformIcon platform={data.candidate.releasePlatforms[0]} />
				{:else}
					<PlatformIcon platform="Unknown platform" />
				{/if}
				<div class="badges">
					{#if data.candidate.winCount > 0}
						<span
							class="win-badge"
							aria-label="{data.candidate.winCount} {data.candidate.winCount === 1 ? 'win' : 'wins'}"
						>
							<span aria-hidden="true">🏆</span> {data.candidate.winCount}
						</span>
					{/if}
					<span
						class="nomination-badge"
						aria-label="{data.candidate.nominations.length} {data.candidate.nominations.length === 1 ? 'nomination' : 'nominations'}"
					>
						<span aria-hidden="true">🎗️</span> {data.candidate.nominations.length}
					</span>
				</div>
			</div>
			<h2>Profile</h2>
			<dl>
				<div>
					<dt>Type</dt>
					<dd>{data.candidate.kind}</dd>
				</div>
				<div>
					<dt>Release</dt>
					<dd>{formatRelease(data.candidate.releaseDate)}</dd>
				</div>
				{#if data.candidate.associatedGames.length > 0}
					<div>
						<dt>Associated games</dt>
						<dd>{data.candidate.associatedGames.join(', ')}</dd>
					</div>
				{/if}
				{#if data.candidate.releasePlatforms.length > 0}
					<div>
						<dt>Platforms</dt>
						<dd>{data.candidate.releasePlatforms.join(', ')}</dd>
					</div>
				{/if}
			</dl>
			{#if data.candidate.dataIssues.length > 0}
				<ul class="issue-list" aria-label="Data issues">
					{#each data.candidate.dataIssues as issue}
						<li>{issue}</li>
					{/each}
				</ul>
			{/if}
		</aside>

		<section class="nominations" aria-label="Award nominations">
			<div class="section-heading">
				<p class="eyebrow">AWARDS HISTORY</p>
				<h2>{data.candidate.nominations.length} nominations</h2>
			</div>
			<div class="nomination-list">
				{#each data.candidate.nominations as nomination}
					<article class:winner={nomination.isWinner} class="nomination-card">
						<div class="nomination-year">{nomination.year}</div>
						<div>
							<p class="ceremony">{nomination.ceremony}</p>
							<h3>{nomination.category}</h3>
							{#if nomination.isWinner}
								<p class="winner-label">🏆 Winner</p>
							{:else}
								<p class="nominee-label">Nominee</p>
							{/if}
						</div>
						{#if nomination.awardSource}
							<a
								class="source-link"
								href={nomination.awardSource}
								target="_blank"
								rel="noreferrer"
							>
								Source ↗
							</a>
						{/if}
					</article>
				{/each}
			</div>
			{#if data.candidate.platformSources.length > 0}
				<div class="platform-sources">
					<p class="eyebrow">PLATFORM SOURCES</p>
					{#each data.candidate.platformSources as source}
						<a href={source} target="_blank" rel="noreferrer">Wikipedia release source ↗</a>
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
		padding: 2.5rem 1.5rem 3rem;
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

	h1, h2, h3 {
		margin: 0;
		color: #211d31;
		font-weight: 750;
		letter-spacing: -0.05em;
	}

	h1 {
		font-size: clamp(2.5rem, 7vw, 4.5rem);
	}

	h1 span {
		color: #f4a33a;
	}

	h2 {
		font-size: 1.2rem;
	}

	h3 {
		margin-top: 0.2rem;
		font-size: 1rem;
	}

	.description {
		max-width: 34rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.detail-layout {
		display: grid;
		grid-template-columns: 18rem minmax(0, 1fr);
		align-items: start;
		gap: 1.25rem;
		margin-top: 2rem;
	}

	.profile-card,
	.nomination-card {
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
	}

	.profile-card {
		position: sticky;
		top: 1.25rem;
		padding: 1.25rem;
	}

	.profile-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 1.2rem;
	}

	.badges {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: 0.4rem;
	}

	.win-badge,
	.nomination-badge {
		padding: 0.35rem 0.65rem;
		border-radius: 0.6rem;
		font-size: 0.78rem;
		font-weight: 750;
		white-space: nowrap;
	}

	.win-badge {
		background: #fff2dd;
		color: #a86a14;
	}

	.nomination-badge {
		background: #f0edfc;
		color: #5b42c2;
	}

	dl {
		display: grid;
		gap: 0.8rem;
		margin: 1rem 0 0;
	}

	dl div {
		display: grid;
		gap: 0.15rem;
	}

	dt {
		color: #9b97a4;
		font-size: 0.64rem;
		font-weight: 750;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	dd {
		margin: 0;
		color: #514d5f;
		font-size: 0.78rem;
		line-height: 1.5;
	}

	.issue-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.issue-list li {
		padding: 0.22rem 0.5rem;
		border-radius: 0.5rem;
		background: #fdf4e4;
		color: #a86a14;
		font-size: 0.64rem;
		font-weight: 700;
	}

	.section-heading {
		margin-bottom: 0.9rem;
	}

	.nomination-list {
		display: grid;
		gap: 0.65rem;
	}

	.nomination-card {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr) auto;
		align-items: start;
		gap: 1rem;
		padding: 1rem 1.1rem;
	}

	.nomination-card.winner {
		border-color: #ecd39c;
		background: #fffdf7;
	}

	.nomination-year {
		color: #8774dd;
		font-size: 0.78rem;
		font-weight: 800;
	}

	.ceremony,
	.winner-label,
	.nominee-label {
		margin: 0;
		font-size: 0.68rem;
	}

	.ceremony {
		color: #9b97a4;
	}

	.winner-label {
		margin-top: 0.45rem;
		color: #a86a14;
		font-weight: 750;
	}

	.nominee-label {
		margin-top: 0.45rem;
		color: #898694;
	}

	.source-link {
		color: #5b42c2;
		font-size: 0.68rem;
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}

	.source-link:hover {
		text-decoration: underline;
	}

	.platform-sources {
		display: grid;
		gap: 0.45rem;
		margin-top: 1.5rem;
	}

	.platform-sources a {
		color: #5b42c2;
		font-size: 0.72rem;
	}

	@media (max-width: 760px) {
		main {
			padding: 1.5rem 1rem 2rem;
		}

		.detail-layout {
			grid-template-columns: 1fr;
		}

		.profile-card {
			position: static;
		}

		.nomination-card {
			grid-template-columns: 3.5rem minmax(0, 1fr);
		}

		.source-link {
			grid-column: 2;
		}
	}
</style>
