// The drink model, shared by the quiz, the menu page, the owner's editor and the server.
// A drink is a name, hot or iced, and its build: an ordered list of steps. Each step kind says
// what a barista has to know for it: which one (a choice) and/or how much (per size, or one
// amount for every size).

export const HOT_SIZES = ['Short', 'Tall', 'Grande', 'Venti'] as const;
export const ICED_SIZES = ['Tall', 'Grande', 'Venti'] as const;
export const sizesFor = (isHot: boolean): readonly string[] => (isHot ? HOT_SIZES : ICED_SIZES);

export const ESPRESSOS = ['Default', 'Blonde', 'Ristretto', 'Blonde Ristretto'];
export const MILKS = ['2%', 'Whole', 'Oat', 'Coconut'];
export const SAUCES = ['Mocha', 'White Chocolate Mocha', 'Caramel Brulee', 'Pumpkin Spice'];
export const SYRUPS = [
	'Vanilla',
	'Sugar-free Vanilla',
	'Caramel',
	'Pecan',
	'Sugar Cookie',
	'Cinnamon Dolce',
	'Gingerbread',
	'Brown Sugar',
	'Hazelnut',
	'Honey Blend',
	'Peppermint',
	'Classic'
];
export const TOPPINGS = [
	'Chocolate Curls',
	'Caramel',
	'Caramel Brulee',
	'Red and Green Sprinkles',
	'Pecan Crunch',
	'Pumpkin Spice',
	'Cinnamon'
];
export const COLD_FOAMS = [
	'Gingerbread Cream',
	'Vanilla Sweet Cream',
	'Chocolate Cream',
	'Pumpkin Spice Cream'
];
export const CONCENTRATES = ['Chai'];

type Kind = {
	label: string;
	/** What the quiz asks first, e.g. "Which sauce?" */
	ask?: string;
	/** The answer is one of these (a menu item), or yes/no for 'yesno' */
	choices?: string[] | 'yesno';
	/** Shown in the question instead of asked, e.g. "Chai" in "How many pumps of Chai?" */
	named?: string[];
	/** How much: one number per size, or one number for every size */
	amount?: 'perSize' | 'single';
	/** What the amount counts, e.g. "pumps" */
	unit?: string;
	/** The amount question when it isn't "How many <unit>…", e.g. "How much topping?" */
	amountAsk?: string;
	/** The biggest amount the quiz offers */
	max?: number;
};

export const STEP_KINDS = {
	espresso: {
		label: 'Espresso',
		ask: 'Which espresso?',
		choices: ESPRESSOS,
		amount: 'perSize',
		unit: 'shots',
		max: 4
	},
	sauce: {
		label: 'Sauce',
		ask: 'Which sauce?',
		choices: SAUCES,
		amount: 'perSize',
		unit: 'pumps',
		max: 6
	},
	syrup: {
		label: 'Syrup',
		ask: 'Which syrup?',
		choices: SYRUPS,
		amount: 'perSize',
		unit: 'pumps',
		max: 6
	},
	concentrate: {
		label: 'Concentrate',
		named: CONCENTRATES,
		amount: 'perSize',
		unit: 'pumps',
		max: 6
	},
	frapRoast: { label: 'Frap Roast', amount: 'perSize', unit: 'pumps', max: 6 },
	syrupBase: {
		label: 'Syrup base',
		ask: 'Which base?',
		choices: ['Coffee', 'Creme'],
		amount: 'perSize',
		unit: 'pumps',
		max: 6
	},
	milk: { label: 'Milk', ask: 'Which milk?', choices: MILKS },
	milkAmount: { label: 'Milk amount', ask: 'How much milk?', choices: ['1/2 cup', 'Full cup'] },
	hotWater: { label: 'Hot water', ask: 'How much hot water?', choices: ['1/2 cup', 'Full cup'] },
	coldFoam: { label: 'Cold foam', ask: 'Which cold foam?', choices: COLD_FOAMS },
	whippedCream: { label: 'Whipped cream', ask: 'Whipped cream?', choices: 'yesno' },
	topping: {
		label: 'Topping',
		ask: 'Which topping?',
		choices: TOPPINGS,
		amount: 'single',
		amountAsk: 'How much topping?',
		max: 3
	}
} satisfies Record<string, Kind>;

export type StepKind = keyof typeof STEP_KINDS;
export const kindOf = (kind: StepKind): Kind => STEP_KINDS[kind];
export const isStepKind = (k: unknown): k is StepKind =>
	typeof k === 'string' && Object.hasOwn(STEP_KINDS, k);

export interface Step {
	kind: StepKind;
	/** The choice ("Mocha", "Whole", "Yes"), or the named item ("Chai") */
	choice?: string;
	/** One per size, in sizesFor(isHot) order */
	amounts?: number[];
	/** One amount for every size */
	amount?: number;
}

export interface Drink {
	id: string;
	name: string;
	isHot: boolean;
	/** Retired drinks stay on the menu page for the owner but leave the quiz */
	active: boolean;
	steps: Step[];
}

/** The options a quiz question offers: the menu list, plus any value a drink uses that's not on it */
export function optionsFor(kind: StepKind, drinks: Pick<Drink, 'steps'>[]): string[] {
	const def = kindOf(kind);
	if (def.choices === 'yesno') return ['Yes', 'No'];
	const used = drinks.flatMap((d) => d.steps.filter((s) => s.kind === kind).map((s) => s.choice));
	return [...new Set([...(def.choices ?? []), ...used].filter((c): c is string => Boolean(c)))];
}

/** "2 pumps", per size or single; '' for steps with no amount */
export function amountText(step: Step, sizeIndex: number) {
	const def = kindOf(step.kind);
	const n = def.amount === 'perSize' ? step.amounts?.[sizeIndex] : step.amount;
	if (n == null) return '';
	return def.unit ? `${n} ${def.unit}` : String(n);
}

/**
 * Checks a drink from the owner's editor (JSON from the form) and returns it tidied, or an error
 * in plain words. The server runs this before saving.
 */
export function parseDrink(
	input: unknown
): { drink: Omit<Drink, 'id'>; error?: undefined } | { error: string; drink?: undefined } {
	if (!input || typeof input !== 'object') return { error: 'Missing drink' };
	const raw = input as Record<string, unknown>;
	const name = typeof raw.name === 'string' ? raw.name.trim() : '';
	if (!name) return { error: 'Give the drink a name' };
	if (name.length > 120) return { error: 'Keep the name under 120 characters' };
	const isHot = raw.isHot === true;
	const active = raw.active !== false;
	if (!Array.isArray(raw.steps) || !raw.steps.length) return { error: 'Add at least one step' };
	if (raw.steps.length > 20) return { error: 'That is a lot of steps; keep it under 20' };
	const sizes = sizesFor(isHot).length;

	const steps: Step[] = [];
	for (const [i, s] of raw.steps.entries()) {
		const at = `Step ${i + 1}`;
		if (!s || typeof s !== 'object' || !isStepKind((s as Step).kind)) {
			return { error: `${at}: pick what the step is` };
		}
		const { kind } = s as Step;
		const def = kindOf(kind);
		const step: Step = { kind };
		if (def.choices || def.named) {
			const choice = typeof (s as Step).choice === 'string' ? (s as Step).choice!.trim() : '';
			if (!choice) return { error: `${at} (${def.label}): pick which one` };
			if (choice.length > 60) return { error: `${at} (${def.label}): that name is too long` };
			if (def.choices === 'yesno' && choice !== 'Yes' && choice !== 'No') {
				return { error: `${at} (${def.label}): Yes or No` };
			}
			step.choice = choice;
		}
		const ok = (n: unknown): n is number =>
			typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= (def.max ?? 10);
		if (def.amount === 'perSize') {
			const amounts = (s as Step).amounts;
			if (!Array.isArray(amounts) || amounts.length !== sizes || !amounts.every(ok)) {
				return {
					error: `${at} (${def.label}): give a whole number from 1 to ${def.max} for each size`
				};
			}
			step.amounts = amounts;
		} else if (def.amount === 'single') {
			const amount = (s as Step).amount;
			if (!ok(amount))
				return { error: `${at} (${def.label}): give an amount from 1 to ${def.max}` };
			step.amount = amount;
		}
		steps.push(step);
	}
	return { drink: { name, isHot, active, steps } };
}
