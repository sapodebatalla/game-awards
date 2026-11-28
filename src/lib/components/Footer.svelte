<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<footer>
	<span>Made for the love of games.</span>
	<span class="footer-links">
		<a href="https://github.com/sapodebatalla/game-awards" target="_blank" rel="noreferrer">
			GitHub <span aria-hidden="true">↗</span>
		</a>
		<a href={resolve('/data')}>See full data <span aria-hidden="true">↗</span></a>
	</span>
</footer>

<style>
	footer {
		display: flex;
		justify-content: space-between;
		max-width: 76rem;
		margin: 2.5rem auto 0;
		padding: 1.5rem 1.5rem 2rem;
		border-top: 1px solid #e8e5de;
		color: #918d99;
		font-size: 0.72rem;
	}

	a {
		color: #5b42c2;
		font-weight: 700;
		text-decoration: none;
	}

	a:hover,
	a:focus-visible {
		text-decoration: underline;
	}

	.footer-links {
		display: flex;
		gap: 1.25rem;
	}

	@media (max-width: 480px) {
		footer {
			padding-inline: 1rem;
		}
	}
</style>
