import { error, fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { parseDrink } from '$lib/drinks';
import { db } from '$lib/server/db';
import { drinks } from '$lib/server/db/schema';
import { listDrinks } from '$lib/server/drinks';
import { isOwner } from '$lib/server/owner';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Everyone sees the drinks in the quiz; the owner also sees retired ones and the edit controls.
/** @type {import('./$types').PageServerLoad} */
export const load = async ({ locals }) => {
	const owner = isOwner(locals.user);
	return { drinks: await listDrinks({ activeOnly: !owner }), owner };
};

/** @param {App.Locals} locals */
function ownerOnly(locals) {
	if (!isOwner(locals.user)) error(403, 'Only the owner can change drinks');
}

/** @type {import('./$types').Actions} */
export const actions = {
	// The editor sends the drink as JSON (field "drink"); add when there's no id, else update
	save: async ({ request, locals }) => {
		ownerOnly(locals);
		const form = await request.formData();
		const text = String(form.get('drink') ?? '');
		if (text.length > 20_000) return fail(400, { message: 'That drink is too big to save' });
		let input;
		try {
			input = JSON.parse(text);
		} catch {
			return fail(400, { message: 'Missing drink' });
		}
		const { drink, error: message } = parseDrink(input);
		if (!drink) return fail(400, { message });

		const id = String(form.get('id') ?? '');
		if (id) {
			if (!UUID.test(id)) return fail(400, { message: 'That drink is gone' });
			const updated = await db
				.update(drinks)
				.set({ ...drink, updatedAt: new Date() })
				.where(eq(drinks.id, id))
				.returning({ id: drinks.id });
			if (!updated.length) return fail(404, { message: 'That drink is gone' });
			return { saved: id };
		}
		const [added] = await db.insert(drinks).values(drink).returning({ id: drinks.id });
		return { saved: added.id };
	},

	delete: async ({ request, locals }) => {
		ownerOnly(locals);
		const id = String((await request.formData()).get('id') ?? '');
		if (!UUID.test(id)) return fail(400, { message: 'Missing drink' });
		await db.delete(drinks).where(eq(drinks.id, id));
		return { deleted: id };
	}
};
