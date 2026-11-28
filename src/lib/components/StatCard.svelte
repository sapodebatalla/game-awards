<script lang="ts">
	let {
		label,
		value,
		note,
		icon,
		tone = ''
	}: {
		label: string;
		value: string;
		note: string;
		icon: string;
		tone?: 'lilac' | 'peach' | 'mint' | '';
	} = $props();
</script>

<article class:stat-primary={tone === ''} class="stat-card">
	<span class="stat-icon" class:icon-lilac={tone === 'lilac'} class:icon-peach={tone === 'peach'} class:icon-mint={tone === 'mint'} aria-hidden="true">{icon}</span>
	<p>{label}</p>
	<strong>{value}</strong>
	<span class="stat-note">{note}</span>
</article>

<style>
	.stat-card {
		position: relative;
		min-height: 8.6rem;
		padding: 1rem 1.1rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		box-shadow: 0 5px 18px rgb(34 29 49 / 3%);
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

	@media (max-width: 520px) {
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
	}
</style>
