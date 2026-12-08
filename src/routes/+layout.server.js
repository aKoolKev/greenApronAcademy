import { pageTheme, RETRO_COOKIE } from '$lib/themes';

export const load = async ({ locals, cookies, depends }) => {
	// ThemePicker.svelte re-runs just this load after saving a theme
	depends('app:theme');
	return {
		user: locals.user,
		theme: pageTheme(locals.profile?.theme, cookies.get(RETRO_COOKIE)),
		retro: cookies.get(RETRO_COOKIE) === '1',
		username: locals.profile?.username ?? null
	};
};
