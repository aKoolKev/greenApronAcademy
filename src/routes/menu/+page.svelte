<script lang="ts">
	import { NotebookText, Plus } from '@lucide/svelte';
	import DrinkCard from '$lib/components/Drinks/DrinkCard.svelte';
	import DrinkDialog from '$lib/components/Drinks/DrinkDialog.svelte';
	import type { Drink } from '$lib/drinks';
	import { pageTitle } from '$lib/title';

	let { data } = $props();

	const sections = $derived(
		[
			{ title: 'Hot drinks', drinks: data.drinks.filter((d) => d.active && d.isHot) },
			{ title: 'Iced and blended', drinks: data.drinks.filter((d) => d.active && !d.isHot) },
			{ title: 'Retired', drinks: data.drinks.filter((d) => !d.active) }
		].filter((s) => s.drinks.length)
	);

	// The drink open in the editor: one to edit, or a new one ({})
	let editing = $state<Partial<Drink> | null>(null);
	const onedit = $derived(data.owner ? (drink: Drink) => (editing = drink) : undefined);
</script>

<svelte:head>
	<title>{pageTitle('Menu')}</title>
</svelte:head>

<main class="page-enter mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:p-6">
	<header class="flex flex-wrap items-end justify-between gap-4">
		<div class="flex flex-col gap-1">
			<h1 class="flex items-center gap-2 h3">
				<NotebookText class="size-6 text-accent-icon" />
				Menu
			</h1>
			<p class="max-w-prose text-muted">
				Every drink the practice quiz asks about, step by step, with the amount for each size.
			</p>
		</div>
		{#if data.owner}
			<button type="button" class="btn-primary" onclick={() => (editing = {})}>
				<Plus class="size-4" /> Add drink
			</button>
		{/if}
	</header>

	{#each sections as section (section.title)}
		<section class="flex flex-col gap-3" aria-label={section.title}>
			<h2 class="h5">
				{section.title} <span class="font-normal text-muted">{section.drinks.length}</span>
			</h2>
			<div class="grid items-start gap-3 md:grid-cols-2">
				{#each section.drinks as drink (drink.id)}
					<DrinkCard {drink} {onedit} />
				{/each}
			</div>
		</section>
	{:else}
		<section
			class="flex flex-col items-center gap-2 card border border-surface-200-800 p-10 text-center"
		>
			<p class="font-semibold">No drinks yet</p>
			<p class="text-sm text-muted">The menu is being updated. Check back soon.</p>
		</section>
	{/each}
</main>

{#if data.owner}
	<DrinkDialog drink={editing} menu={data.drinks} onclose={() => (editing = null)} />
{/if}
