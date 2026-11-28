<script lang="ts">
	type Family = 'playstation' | 'xbox' | 'nintendo' | 'pc' | 'mobile' | 'arcade' | 'vr' | 'other';

	let { platform }: { platform: string } = $props();

	function familyOf(name: string): Family {
		const p = name.toLowerCase();
		if (/playstation|^ps[1-5p]?\b|\bvita\b/.test(p)) return 'playstation';
		if (/xbox|^x360|^360$|^xb[1ox]|^xsx|^xone$|^x\/s$|^xbx/.test(p)) return 'xbox';
		if (
			/nintendo|switch|wii|game ?boy|gamecube|^gba$|^gcn$|^n64$|^(3)?ds$|famicom|^nes$|^snes$|^ns$/.test(
				p
			)
		)
			return 'nintendo';
		if (/quest|vive|rift|steamvr|valve index|mixed reality|\bvr\b/.test(p)) return 'vr';
		if (/arcade/.test(p)) return 'arcade';
		if (
			/ios|ipad|android|mobile|phone|j2me|java me|n-gage|blackberry|zune|webos|xperia|brew|doja|kindle|harmonyos/.test(
				p
			)
		)
			return 'mobile';
		if (/windows|dos|linux|^pc$|^'pc$|mac|os x|amiga|browser|flash|facebook|steam|stadia|luna/.test(p))
			return 'pc';
		return 'other';
	}

	let family = $derived(familyOf(platform));
</script>

<span class="platform-icon {family}" role="img" aria-label="Original platform: {platform}" title={platform}>
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		{#if family === 'playstation'}
			<path d="M7 9.5 9.5 5 12 9.5Z" />
			<circle cx="17.5" cy="7.5" r="2.4" />
			<path d="m4.8 14.8 4.4 4.4m0-4.4-4.4 4.4" />
			<rect x="14.8" y="14.5" width="5" height="5" rx="0.6" />
		{:else if family === 'xbox'}
			<circle cx="12" cy="12" r="8.5" />
			<path d="M8.2 7.6c2.4 1.7 5.2 4.6 7 7.6M15.8 7.6c-2.4 1.7-5.2 4.6-7 7.6" />
		{:else if family === 'nintendo'}
			<path d="M9.6 4.5h4.8v5.1h5.1v4.8h-5.1v5.1H9.6v-5.1H4.5V9.6h5.1Z" />
			<circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
		{:else if family === 'mobile'}
			<rect x="7.5" y="3.5" width="9" height="17" rx="1.8" />
			<path d="M10.8 6h2.4" />
			<circle cx="12" cy="17.4" r="0.9" fill="currentColor" stroke="none" />
		{:else if family === 'arcade'}
			<path d="M6 20.5v-3.2h12v3.2" />
			<path d="M12 17.3v-6" />
			<circle cx="12" cy="7.8" r="3" />
			<path d="M6 20.5h12" />
		{:else if family === 'vr'}
			<path d="M3.5 9.5A2.5 2.5 0 0 1 6 7h12a2.5 2.5 0 0 1 2.5 2.5v4A2.5 2.5 0 0 1 18 16h-2.6l-2-2.4a1.8 1.8 0 0 0-2.8 0L8.6 16H6a2.5 2.5 0 0 1-2.5-2.5Z" />
		{:else if family === 'pc'}
			<rect x="3.5" y="4.5" width="17" height="11.5" rx="1.5" />
			<path d="M9.5 20h5M12 16v4" />
		{:else}
			<path d="M7.5 7h9a5 5 0 0 1 4.9 6l-.7 3a2.6 2.6 0 0 1-4.5 1.1L14.6 15H9.4l-1.6 2.1A2.6 2.6 0 0 1 3.3 16l-.7-3A5 5 0 0 1 7.5 7Z" />
			<path d="M8 10.4v3M6.5 11.9h3" />
			<circle cx="16.1" cy="10.9" r="0.7" fill="currentColor" stroke="none" />
			<circle cx="18.1" cy="12.9" r="0.7" fill="currentColor" stroke="none" />
		{/if}
	</svg>
</span>

<style>
	.platform-icon {
		display: grid;
		width: 2.1rem;
		height: 2.1rem;
		flex: none;
		place-items: center;
		border-radius: 0.65rem;
		background: #f1eff8;
		color: #6a6577;
	}

	.platform-icon svg {
		width: 1.25rem;
		height: 1.25rem;
	}

	.playstation {
		background: #e8edfb;
		color: #2f58c3;
	}

	.xbox {
		background: #e7f4ed;
		color: #2f7d4f;
	}

	.nintendo {
		background: #fdeaea;
		color: #cc3b3b;
	}

	.pc {
		background: #eeeaff;
		color: #5b42c2;
	}

	.mobile {
		background: #fff0e4;
		color: #e58b39;
	}

	.arcade {
		background: #fff2dd;
		color: #d08a1f;
	}

	.vr {
		background: #e6f2f7;
		color: #2f7b9b;
	}
</style>
