<script lang="ts">
	import { resolve } from '$app/paths';

	let winnersMenu: HTMLDetailsElement;

	function closeWinnersMenu(event: MouseEvent) {
		if (winnersMenu?.open && event.target instanceof Node && !winnersMenu.contains(event.target)) {
			winnersMenu.open = false;
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && winnersMenu?.open && winnersMenu.contains(document.activeElement)) {
			winnersMenu.open = false;
			winnersMenu.querySelector('summary')?.focus();
		}
	}
</script>

<svelte:window onclick={closeWinnersMenu} onkeydown={handleKeydown} />

<header class="site-header">
	<div class="header-content">
		<a class="brand" href={resolve('/')} aria-label="Game Awards home">
			<span class="brand-mark" aria-hidden="true">G</span>
			<span>Game Awards<span class="brand-period">.</span></span>
		</a>
		<nav aria-label="Main navigation">
			<a href={resolve('/')}>Overview</a>
			<details bind:this={winnersMenu}>
				<summary>Winners</summary>
				<div class="dropdown">
					<a href={resolve('/games')} onclick={() => (winnersMenu.open = false)}>Games</a>
					<a href={resolve('/non-games')} onclick={() => (winnersMenu.open = false)}>Non-games</a>
					<a href={resolve('/winners-by-category')} onclick={() => (winnersMenu.open = false)}>Categories</a>
				</div>
			</details>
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
		align-items: center;
		justify-content: flex-end;
		gap: 1rem 1.25rem;
		font-size: 0.875rem;
		font-weight: 600;
	}

	nav a,
	summary {
		color: #777383;
		text-decoration: none;
		transition: color 150ms ease;
	}

	nav a:hover,
	nav a:focus-visible,
	summary:hover,
	summary:focus-visible {
		color: #5b42c2;
	}

	details {
		position: relative;
	}

	summary {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		width: 0.4rem;
		height: 0.4rem;
		border-right: 1.5px solid currentColor;
		border-bottom: 1.5px solid currentColor;
		content: '';
		transform: rotate(45deg) translateY(-0.1rem);
	}

	.dropdown {
		position: absolute;
		top: calc(100% + 0.75rem);
		right: 0;
		display: grid;
		min-width: 10rem;
		padding: 0.4rem;
		border: 1px solid #e8e5de;
		border-radius: 0.65rem;
		background: white;
		box-shadow: 0 0.5rem 1.5rem rgb(33 29 49 / 12%);
	}

	.dropdown a {
		padding: 0.6rem 0.75rem;
		border-radius: 0.35rem;
		white-space: nowrap;
	}

	.dropdown a:hover,
	.dropdown a:focus-visible {
		background: #f7f6f2;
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
