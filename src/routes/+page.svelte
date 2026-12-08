<script lang="ts">
	import { ArrowRight, Check, CupSoda, Coffee, X } from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { kindOf } from '$lib/drinks';
	import { newRound, type Round } from '$lib/quiz';
	import { pageTitle } from '$lib/title';

	// Practice: a random drink in a random size, and one step of its build to get right. Wrong
	// answers just say try again; the score counts drinks finished this visit.
	let { data } = $props();

	let round = $state<Round | null>(null);
	// Which question of the round we're on, and the answers tried on it
	let at = $state(0);
	let tried = $state<string[]>([]);
	let score = $state(0);
	let firstTry = $state(0);
	let missed = $state(false);

	const question = $derived(round?.questions[at]);
	// Number answers (1–6) get a row of small centered buttons; words get wider, left-aligned ones
	const numbers = $derived(question?.options.every((o) => o.length <= 2) ?? false);
	const done = $derived(Boolean(round && at >= round.questions.length));

	function next() {
		round = newRound(data.drinks, round?.drink.id);
		at = 0;
		tried = [];
		missed = false;
	}

	// Picked in the browser, so the page and the first round don't disagree
	onMount(next);

	function answer(option: string) {
		if (!question || tried.includes(option)) return;
		if (option !== question.answer) {
			tried = [...tried, option];
			missed = true;
			return;
		}
		at += 1;
		tried = [];
		if (round && at >= round.questions.length) {
			score += 1;
			if (!missed) firstTry += 1;
		}
	}

	const stepLabel = $derived(round ? kindOf(round.step.kind).label : '');
	const stepNumber = $derived(round ? round.stepIndex + 1 : 0);
</script>

<svelte:head>
	<title>{pageTitle('Practice')}</title>
</svelte:head>

<main class="page-enter mx-auto flex max-w-xl flex-col gap-6 px-4 py-6 sm:p-6">
	<header class="flex flex-wrap items-end justify-between gap-3">
		<div class="flex flex-col gap-1">
			<h1 class="h3">Practice drinks</h1>
			<p class="text-muted">One step of a holiday drink at a time. Mistakes cost nothing here.</p>
		</div>
		<p class="text-sm text-muted" aria-live="polite">
			<span class="text-base font-semibold text-surface-950-50 tabular-nums">{score}</span>
			made{#if score}, {firstTry} first try{/if}
		</p>
	</header>

	{#if !data.drinks.length}
		<section
			class="flex flex-col items-center gap-2 card border border-surface-200-800 p-10 text-center"
		>
			<p class="font-semibold">No drinks on the menu</p>
			<p class="text-sm text-muted">The menu is being updated. Check back soon.</p>
		</section>
	{:else if round}
		<section
			class="flex flex-col gap-5 card preset-filled-surface-100-900 p-5 sm:p-6"
			aria-labelledby="drink-name"
		>
			<div class="flex flex-col gap-2">
				<div class="flex flex-wrap items-center gap-2 text-sm">
					<span class="badge preset-tonal">
						{#if round.drink.isHot}<Coffee class="size-3.5" aria-hidden="true" /> Hot{:else}<CupSoda
								class="size-3.5"
								aria-hidden="true"
							/> Iced{/if}
					</span>
					<span class="badge preset-accent font-semibold">{round.size}</span>
				</div>
				<h2 id="drink-name" class="h4 text-balance">{round.drink.name}</h2>
				<p class="text-sm text-muted">
					Step {stepNumber} of {round.drink.steps.length}: {stepLabel}
				</p>
			</div>

			{#if question}
				<fieldset class="flex flex-col gap-3">
					<legend class="mb-3 font-semibold">{question.prompt}</legend>
					<div
						class="grid gap-2 {question.options.length > 6
							? 'grid-cols-2 sm:grid-cols-3'
							: numbers
								? 'grid-cols-3 sm:grid-cols-6'
								: 'grid-cols-2'}"
					>
						{#each question.options as option (option)}
							{@const wrong = tried.includes(option)}
							<button
								type="button"
								class="btn min-h-11 whitespace-normal {numbers
									? 'justify-center text-center tabular-nums'
									: 'justify-start text-left'} {wrong
									? 'preset-tonal text-muted line-through'
									: 'preset-outlined-surface-400-600 hover:preset-tonal'}"
								disabled={wrong}
								aria-label={wrong ? `${option}, not it` : option}
								onclick={() => answer(option)}
							>
								{option}
							</button>
						{/each}
					</div>
					<p class="min-h-6 text-sm" aria-live="polite">
						{#if tried.length}
							<span class="inline-flex items-center gap-1 text-danger">
								<X class="size-4" aria-hidden="true" /> Not {tried.at(-1)}. Try again.
							</span>
						{:else if at > 0}
							<span class="inline-flex items-center gap-1">
								<Check class="size-4 text-tint-success" aria-hidden="true" /> Right. One more.
							</span>
						{/if}
					</p>
				</fieldset>
			{/if}

			{#if done}
				<div class="flex flex-col gap-3" aria-live="polite">
					<p class="flex items-center gap-2 font-semibold">
						<Check class="size-5 text-tint-success" aria-hidden="true" />
						{missed ? 'Got it.' : 'Got it on the first try.'}
						{round.questions.map((q) => q.answer).join(', ')}.
					</p>
					<!-- Focus moves to Next drink once the drink is done -->
					<!-- svelte-ignore a11y_autofocus -->
					<button type="button" class="btn-primary self-start" onclick={next} autofocus>
						Next drink <ArrowRight class="size-4" />
					</button>
				</div>
			{:else}
				<button type="button" class="btn-ghost self-start btn-sm" onclick={next}
					>Skip this one</button
				>
			{/if}
		</section>

		<p class="text-center text-sm text-muted">
			Want the whole build? <a href={resolve('/menu')} class="anchor">See every drink on the menu</a
			>.
		</p>
	{/if}
</main>
