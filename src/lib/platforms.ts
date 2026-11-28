const PLATFORM_ALIASES: Record<string, string> = {
	'360': 'Xbox 360',
	'cd-i': 'CD-i',
	'philipscd-i': 'CD-i',
	j2me: 'Java ME',
	javame: 'Java ME',
	genesis: 'Mega Drive/Genesis',
	segagenesis: 'Mega Drive/Genesis',
	megadrive: 'Mega Drive/Genesis',
	segamegadrive: 'Mega Drive/Genesis',
	'megadrive/genesis': 'Mega Drive/Genesis',
	x360: 'Xbox 360',
	xbox360: 'Xbox 360',
	'xbox360(xbla)': 'Xbox 360',
	xbox: 'Xbox',
	'xbox(original)': 'Xbox',
	xbo: 'Xbox One',
	xone: 'Xbox One',
	xboxone: 'Xbox One',
	mobile: 'Mobile',
	mobilegame: 'Mobile',
	mobilephone: 'Mobile',
	mobilephones: 'Mobile',
	ns: 'Nintendo Switch',
	nintendoswitch: 'Nintendo Switch',
	'x/s': 'Xbox Series X/S',
	'xbx/s': 'Xbox Series X/S',
	xsxs: 'Xbox Series X/S',
	'xsx/s': 'Xbox Series X/S',
	xboxseries: 'Xbox Series X/S',
	xboxseriesx: 'Xbox Series X/S',
	'xboxseriesx/s': 'Xbox Series X/S'
};

const NON_PLATFORM_LABELS = new Set([
	'1994',
	'episode1:chrysalis',
	'originalversion',
	'uncagededition'
]);

export function normalizePlatforms(platforms: string | null): string[] {
	if (!platforms) return [];
	return Array.from(
		new Set(
			platforms
				.split(',')
				.map((platform) => {
					const name = platform.trim().replace(/\s+/g, ' ');
					const alias = name.toLowerCase().replace(/\s/g, '');
					if (NON_PLATFORM_LABELS.has(alias)) return '';
					return PLATFORM_ALIASES[alias] ?? name;
				})
				.filter(Boolean)
		)
	);
}
