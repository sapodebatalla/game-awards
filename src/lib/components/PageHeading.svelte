<script lang="ts">
	import { resolve } from '$app/paths';

	let {
		eyebrow,
		title,
		description,
		backHref = '/',
		backLabel = 'Overview',
		note
	}: {
		eyebrow: string;
		title: string;
		description: string;
		backHref?: '/' | '/by-platform' | '/candidates' | '/winners-by-category';
		backLabel?: string;
		note?: string;
	} = $props();
</script>

<div class="page-heading">
	<a class="back-link" href={resolve(backHref)}>← {backLabel}</a>
	<p class="eyebrow">{eyebrow}</p>
	<h1>{title}<span>.</span></h1>
	<p class="description">{description}</p>
	{#if note}
		<p class="page-note">{note}</p>
	{/if}
</div>

<style>
	.page-heading {
		max-width: 42rem;
		margin: 0 0 2rem;
	}

	.back-link {
		display: inline-block;
		margin-bottom: 1.8rem;
		color: #5b42c2;
		font-size: 0.78rem;
		font-weight: 700;
		text-decoration: none;
	}

	.back-link:hover,
	.back-link:focus-visible {
		text-decoration: underline;
	}

	.eyebrow {
		margin: 0 0 0.45rem;
		color: #8774dd;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.15em;
	}

	h1 {
		margin: 0;
		color: #211d31;
		font-size: clamp(2.5rem, 6vw, 4rem);
		font-weight: 750;
		letter-spacing: -0.06em;
	}

	h1 span {
		color: #f4a33a;
	}

	.description {
		max-width: 34rem;
		margin: 0.65rem 0 0;
		color: #777383;
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.page-note {
		margin: 0.9rem 0 0;
		color: #898694;
		font-size: 0.72rem;
	}

	@media (max-width: 760px) {
		.page-heading {
			margin-bottom: 1.5rem;
		}
	}
</style>
