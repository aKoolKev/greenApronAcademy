import { listDrinks } from '$lib/server/drinks';

// The quiz: every drink still on the menu. No account needed to play.
/** @type {import('./$types').PageServerLoad} */
export const load = async () => ({ drinks: await listDrinks({ activeOnly: true }) });
