import { describe, expect, it } from 'vitest';
import { amountText, optionsFor, parseDrink, type Drink } from './drinks';
import { newRound, questionsFor } from './quiz';

const mocha: Drink = {
	id: 'a',
	name: 'Peppermint Mocha',
	isHot: true,
	active: true,
	steps: [
		{ kind: 'espresso', choice: 'Default', amounts: [1, 2, 2, 2] },
		{ kind: 'sauce', choice: 'Mocha', amounts: [2, 3, 4, 5] },
		{ kind: 'whippedCream', choice: 'Yes' },
		{ kind: 'topping', choice: 'Chocolate Curls', amount: 3 }
	]
};
const chai: Drink = {
	id: 'b',
	name: 'Iced Chai',
	isHot: false,
	active: true,
	steps: [{ kind: 'concentrate', choice: 'Chai', amounts: [3, 4, 6] }]
};

describe('parseDrink', () => {
	it('accepts a valid drink and trims it', () => {
		const { drink } = parseDrink({ ...mocha, name: '  Peppermint Mocha ' });
		expect(drink?.name).toBe('Peppermint Mocha');
		expect(drink?.steps).toHaveLength(4);
	});

	it('wants one amount per size', () => {
		const bad = { ...chai, steps: [{ kind: 'concentrate', choice: 'Chai', amounts: [3, 4] }] };
		expect(parseDrink(bad).error).toMatch(/each size/);
	});

	it('refuses unknown steps, missing choices and out-of-range amounts', () => {
		expect(parseDrink({ ...mocha, steps: [{ kind: 'ice' }] }).error).toMatch(/pick what/);
		expect(parseDrink({ ...mocha, steps: [{ kind: 'milk' }] }).error).toMatch(/which one/);
		expect(
			parseDrink({ ...mocha, steps: [{ kind: 'topping', choice: 'Caramel', amount: 9 }] }).error
		).toMatch(/1 to 3/);
		expect(parseDrink({ ...mocha, name: ' ' }).error).toMatch(/name/);
	});
});

describe('quiz', () => {
	it('asks which one, then how many for the size', () => {
		const [which, howMany] = questionsFor(mocha, mocha.steps[1], 2, [mocha]);
		expect(which.prompt).toBe('Which sauce?');
		expect(which.options).toContain('Mocha');
		expect(howMany).toMatchObject({ prompt: 'How many pumps for a Grande?', answer: '4' });
	});

	it('names a concentrate instead of asking which', () => {
		const qs = questionsFor(chai, chai.steps[0], 0, [chai]);
		expect(qs).toHaveLength(1);
		expect(qs[0]).toMatchObject({ prompt: 'How many pumps of Chai for a Tall?', answer: '3' });
	});

	it('asks yes or no for whipped cream, and one topping amount for every size', () => {
		expect(questionsFor(mocha, mocha.steps[2], 0, [mocha])[0].options).toEqual(['Yes', 'No']);
		expect(questionsFor(mocha, mocha.steps[3], 0, [mocha])[1]).toMatchObject({
			prompt: 'How much topping?',
			answer: '3'
		});
	});

	it('never repeats the last drink when there is another', () => {
		for (let i = 0; i < 20; i++) expect(newRound([mocha, chai], 'a')?.drink.id).toBe('b');
		const round = newRound([mocha], undefined, () => 0.99);
		expect(round?.step).toBe(mocha.steps[round!.stepIndex]);
		expect(newRound([])).toBeNull();
	});

	it('offers options a drink uses even when the menu list lacks them', () => {
		const odd = { ...chai, steps: [{ kind: 'milk' as const, choice: 'Almond' }] };
		expect(optionsFor('milk', [odd])).toContain('Almond');
	});

	it('writes amounts for the menu page', () => {
		expect(amountText(mocha.steps[1], 3)).toBe('5 pumps');
		expect(amountText(mocha.steps[3], 0)).toBe('3');
		expect(amountText(mocha.steps[2], 0)).toBe('');
	});
});
