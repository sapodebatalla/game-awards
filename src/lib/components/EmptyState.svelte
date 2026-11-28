<script lang="ts">
	let { message }: { message: string } = $props();
</script>

<p class="empty-state">{message}</p>

<style>
	.empty-state {
		padding: 1.25rem;
		border: 1px solid #eeece7;
		border-radius: 1rem;
		background: #fff;
		color: #777383;
		font-size: 0.85rem;
	}
</style>
