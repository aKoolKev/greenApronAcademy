<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { page } from '$app/state';
	import { Switch } from '@skeletonlabs/skeleton-svelte';
	import { RETRO_COOKIE, RETRO_THEME } from '$lib/themes';

	// The footer's Retro switch: the app's first look (green page, brown cards). Saved in a
	// cookie for a year so it works without an account; the server reads it to draw the page in
	// Retro from the start (pageTheme in $lib/themes.js). Off goes back to the saved theme.
	let on = $state(Boolean(page.data.retro));

	async function set(value: boolean) {
		on = value;
		document.cookie = value
			? `${RETRO_COOKIE}=1; path=/; max-age=31536000; samesite=lax`
			: `${RETRO_COOKIE}=; path=/; max-age=0; samesite=lax`;
		if (value) document.documentElement.dataset.theme = RETRO_THEME;
		// Re-runs the layout load, which hands the right theme back to +layout.svelte
		await invalidate('app:theme');
	}
</script>

<Switch class="flex items-center gap-2" checked={on} onCheckedChange={(e) => set(e.checked)}>
	<Switch.Control class="shrink-0"><Switch.Thumb /></Switch.Control>
	<Switch.Label>Retro look</Switch.Label>
	<Switch.HiddenInput />
</Switch>
