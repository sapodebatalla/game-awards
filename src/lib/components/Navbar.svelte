<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<header class="site-header">
	<div class="header-content">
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
	</div>
</header>

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 10;
		border-bottom: 1px solid #e8e5de;
		background: rgb(255 255 255 / 94%);
		backdrop-filter: blur(0.75rem);
	}

	.header-content {
		display: flex;
		align-items: center;
		justify-content: space-between;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1rem 1.5rem;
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
		gap: 1rem 1.25rem;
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
		.header-content {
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
