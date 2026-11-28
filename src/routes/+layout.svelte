<script lang="ts">
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import Footer from '#lib/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="site-shell">
	<header class="site-header">
		<a class="brand" href={resolve('/')} aria-label="Game Awards home">
			<span class="brand-mark" aria-hidden="true">G</span>
			<span>Game Awards<span class="brand-period">.</span></span>
		</a>
		<nav aria-label="Main navigation">
			<a href={resolve('/')}>Overview</a>
			<a href={resolve('/games')}>Games</a>
			<a href={resolve('/non-games')}>Non-games</a>
			<a href={resolve('/winners-by-category')}>Winners by category</a>
			<a href={resolve('/by-year')}>By year</a>
			<a href={resolve('/by-platform')}>By platform</a>
			<a href={resolve('/candidates')}>Candidates</a>
			<a href={resolve('/data')}>See full data</a>
		</nav>
	</header>

	{@render children()}
	<Footer />
</div>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(body) {
		margin: 0;
		color: #211d31;
		background: #f7f6f2;
		font-family:
			Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
	}

	:global(a) {
		color: inherit;
	}

	.site-shell {
		min-height: 100vh;
	}

	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1.25rem 1.5rem;
		border-bottom: 1px solid #e8e5de;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		font-size: 1rem;
		font-weight: 750;
		letter-spacing: -0.035em;
		text-decoration: none;
	}

	.brand-mark {
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		border-radius: 0.65rem;
		color: white;
		background: #5b42c2;
		font-size: 1rem;
	}

	.brand-period {
		color: #f4a33a;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 1.5rem;
		font-size: 0.875rem;
		font-weight: 600;
	}

	nav a {
		color: #777383;
		text-decoration: none;
		transition: color 150ms ease;
	}

	nav a:hover,
	nav a:focus-visible {
		color: #5b42c2;
	}

	@media (max-width: 480px) {
		.site-header {
			align-items: flex-start;
			gap: 1rem;
			padding: 1rem;
		}

		nav {
			gap: 0.5rem 0.9rem;
			font-size: 0.8rem;
		}
	}
</style>
