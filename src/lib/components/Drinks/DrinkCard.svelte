<script lang="ts">
	import { Pencil } from '@lucide/svelte';
	import { amountText, kindOf, sizesFor, type Drink } from '$lib/drinks';

	// One drink's full build: each step, which one, and how much in every size.
	// onedit: the owner's Edit button.
	let { drink, onedit }: { drink: Drink; onedit?: (drink: Drink) => void } = $props();
	const sizes = $derived(sizesFor(drink.isHot));
</script>

<article class="flex flex-col gap-3 card preset-filled-surface-100-900 p-4">
	<div class="flex items-start justify-between gap-2">
		<div class="flex flex-col gap-1">
			<h3 class="text-lg leading-snug font-semibold text-balance">{drink.name}</h3>
			{#if !drink.active}<span class="badge self-start preset-tonal text-xs">Retired</span>{/if}
		</div>
		{#if onedit}
			<button
				type="button"
				class="tap-target -mt-1 -mr-1 btn-ghost shrink-0 btn-sm"
				aria-label="Edit {drink.name}"
				onclick={() => onedit(drink)}
			>
				<Pencil class="size-4" />
			</button>
		{/if}
	</div>

	<div class="-mx-1 overflow-x-auto">
		<table class="w-full text-sm">
			<thead>
				<tr class="text-xs text-muted">
					<th scope="col" class="px-1 pb-1 text-left font-medium">Step</th>
					{#each sizes as size (size)}
						<th scope="col" class="px-1 pb-1 text-right font-medium">{size}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each drink.steps as step, i (i)}
					{@const def = kindOf(step.kind)}
					<tr class="border-t border-surface-200-800 align-top">
						<th scope="row" class="px-1 py-1.5 text-left font-normal">
							<span class="text-muted">{def.label}</span>
							{#if step.choice}<span class="block font-medium">{step.choice}</span>{/if}
						</th>
						{#if def.amount === 'perSize'}
							{#each sizes as size, s (size)}
								<td class="px-1 py-1.5 text-right tabular-nums">{step.amounts?.[s]}</td>
							{/each}
						{:else if def.amount === 'single'}
							<td colspan={sizes.length} class="px-1 py-1.5 text-right tabular-nums">
								{amountText(step, 0)} in every size
							</td>
						{:else}
							<td colspan={sizes.length}></td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</article>
