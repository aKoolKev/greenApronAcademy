import { error } from '@sveltejs/kit';

// Runs on the server before /app renders. What it returns becomes `data` in +page.svelte.
// Load the app's own rows here, always filtered by locals.user.id.
/** @type {import('./$types').PageServerLoad} */
export const load = async ({ locals }) => {
	// locals.user comes from the session cookie (hooks.server.js), so it can't be faked.
	// The hook already sent signed-out users to /login; this check just tells TypeScript.
	if (!locals.user) error(401, 'Sign in first');
	return {};
};
