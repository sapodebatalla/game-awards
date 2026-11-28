<script lang="ts">
	let {
		value = $bindable(''),
		label = 'Search',
		placeholder = 'Search...',
		compact = false
	}: {
		value?: string;
		label?: string;
		placeholder?: string;
		compact?: boolean;
	} = $props();
</script>

<label class:compact>
	{#if !compact}
		<span>{label}</span>
	{:else}
		<span class="icon" aria-hidden="true">⌕</span>
	{/if}
	<input bind:value type="search" {placeholder} aria-label={label} />
</label>

<style>
	label {
		display: grid;
		width: min(100%, 24rem);
		gap: 0.4rem;
		color: #514d5f;
		font-size: 0.75rem;
		font-weight: 700;
	}

	label.compact {
		display: flex;
		width: min(100%, 18rem);
		align-items: center;
		gap: 0.5rem;
		padding: 0.6rem 0.75rem;
		border: 1px solid #e8e5de;
		border-radius: 0.65rem;
		color: #8d8997;
	}

	label.compact:focus-within {
		border-color: #9b8add;
		box-shadow: 0 0 0 3px rgb(91 66 194 / 10%);
	}

	input {
		width: 100%;
		padding: 0.75rem 0.9rem;
		border: 1px solid #e8e5de;
		border-radius: 0.7rem;
		background: #fff;
		color: #211d31;
		font: inherit;
		font-size: 0.8rem;
	}

	.compact input {
		padding: 0;
		border: 0;
		outline: 0;
		background: transparent;
	}

	input:focus-visible {
		outline: 2px solid #8774dd;
		outline-offset: 2px;
	}

	.compact input:focus-visible {
		outline: 0;
	}

	input::placeholder {
		color: #aaa6b1;
	}
</style>
