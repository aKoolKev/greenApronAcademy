import { kindOf, optionsFor, sizesFor, type Drink, type Step } from './drinks';

// The practice quiz: a random drink in a random size, and one random step of its build to get
// right. A step asks which one (Which sauce?) and then how much (How many pumps for a Grande?),
// whichever of the two it has.

export interface Question {
	prompt: string;
	options: string[];
	answer: string;
}

export interface Round {
	drink: Drink;
	size: string;
	step: Step;
	/** Where the step sits in the drink's build, from 0 */
	stepIndex: number;
	questions: Question[];
}

type Random = () => number;
const pick = <T>(list: readonly T[], random: Random) => list[Math.floor(random() * list.length)];

/** The questions for one step of a drink, in a size. menu: every drink, for the choices. */
export function questionsFor(
	drink: Drink,
	step: Step,
	sizeIndex: number,
	menu: Drink[]
): Question[] {
	const def = kindOf(step.kind);
	const size = sizesFor(drink.isHot)[sizeIndex];
	const questions: Question[] = [];
	if (def.choices && step.choice) {
		questions.push({
			prompt: def.ask ?? `Which ${def.label.toLowerCase()}?`,
			options: optionsFor(step.kind, menu),
			answer: step.choice
		});
	}
	const amount = def.amount === 'perSize' ? step.amounts?.[sizeIndex] : step.amount;
	if (def.amount && amount != null) {
		const of = def.named && step.choice ? ` of ${step.choice}` : '';
		const forSize = def.amount === 'perSize' ? ` for a ${size}` : '';
		questions.push({
			prompt: def.amountAsk ?? `How many ${def.unit ?? ''}${of}${forSize}?`.replace(/ {2,}/g, ' '),
			options: Array.from({ length: def.max ?? 6 }, (_, i) => String(i + 1)),
			answer: String(amount)
		});
	}
	return questions;
}

/** A new round from the active drinks, not the same drink as last time when there's a choice */
export function newRound(
	menu: Drink[],
	previousId?: string,
	random: Random = Math.random
): Round | null {
	const pool = menu.length > 1 ? menu.filter((d) => d.id !== previousId) : menu;
	if (!pool.length) return null;
	const drink = pick(pool, random);
	const sizes = sizesFor(drink.isHot);
	const sizeIndex = Math.floor(random() * sizes.length);
	const askable = drink.steps
		.map((step, stepIndex) => ({ step, stepIndex }))
		.filter(({ step }) => questionsFor(drink, step, sizeIndex, menu).length);
	if (!askable.length) return null;
	const { step, stepIndex } = pick(askable, random);
	return {
		drink,
		size: sizes[sizeIndex],
		step,
		stepIndex,
		questions: questionsFor(drink, step, sizeIndex, menu)
	};
}
