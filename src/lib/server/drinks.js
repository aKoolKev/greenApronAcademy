import { asc } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { drinks } from '$lib/server/db/schema';

/**
 * Drinks for a page, sorted by name. activeOnly: just the ones in the quiz.
 *
 * @param {{ activeOnly?: boolean }} [options]
 * @returns {Promise<import('$lib/drinks').Drink[]>}
 */
export async function listDrinks({ activeOnly = false } = {}) {
	const rows = await db
		.select({
			id: drinks.id,
			name: drinks.name,
			isHot: drinks.isHot,
			active: drinks.active,
			steps: drinks.steps
		})
		.from(drinks)
		.orderBy(asc(drinks.name));
	const all = rows.map((row) => ({
		...row,
		steps: /** @type {import('$lib/drinks').Step[]} */ (row.steps)
	}));
	return activeOnly ? all.filter((d) => d.active) : all;
}
