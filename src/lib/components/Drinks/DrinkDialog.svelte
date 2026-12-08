<script lang="ts">
	import { enhance } from '$app/forms';
	import { ArrowDown, ArrowUp, Trash2, X } from '@lucide/svelte';
	import { Dialog, Portal, SegmentedControl, Switch } from '@skeletonlabs/skeleton-svelte';
	import type { SubmitFunction } from '@sveltejs/kit';
	import ClearableInput from '$lib/components/ClearableInput.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import {
		kindOf,
		optionsFor,
		sizesFor,
		STEP_KINDS,
		type Drink,
		type Step,
		type StepKind
	} from '$lib/drinks';
	import { toaster } from '$lib/toaster';

	// The owner's add / edit form (/menu?/save, ?/delete). Open while `drink` is set; {} adds one.
	// The build is edited here as a list of steps and sent as JSON; the server checks it again
	// (parseDrink).
	let {
		drink,
		menu,
		onclose
	}: { drink: Partial<Drink> | null; menu: Drink[]; onclose: () => void } = $props();

	const editing = $derived(Boolean(drink?.id));
	const KINDS = Object.keys(STEP_KINDS) as StepKind[];

	let name = $state('');
	let isHot = $state(true);
	let active = $state(true);
	let steps = $state<Step[]>([]);
	let confirmDelete = $state(false);
	let busy = $state(false);
	let message = $state('');
	$effect(() => {
		if (!drink) return;
		name = drink.name ?? '';
		isHot = drink.isHot ?? true;
		active = drink.active ?? true;
		steps = structuredClone($state.snapshot(drink.steps) ?? []);
		confirmDelete = false;
		message = '';
	});

	const sizes = $derived(sizesFor(isHot));

	// Hot has a Short that iced doesn't: drop it going iced, start it at the Tall amount going hot
	function setHot(hot: boolean) {
		if (hot === isHot) return;
		isHot = hot;
		for (const step of steps) {
			if (!step.amounts) continue;
			step.amounts = hot ? [step.amounts[0], ...step.amounts] : step.amounts.slice(1);
		}
	}

	function addStep(kind: StepKind) {
		const def = kindOf(kind);
		const step: Step = { kind };
		if (def.choices === 'yesno') step.choice = 'Yes';
		else if (def.choices || def.named) step.choice = '';
		if (def.amount === 'perSize') step.amounts = sizes.map(() => 1);
		if (def.amount === 'single') step.amount = 1;
		steps.push(step);
	}

	function move(i: number, by: -1 | 1) {
		const [step] = steps.splice(i, 1);
		steps.splice(i + by, 0, step);
	}

	const range = (max = 6) => Array.from({ length: max }, (_, i) => i + 1);

	const submit: SubmitFunction = ({ action }) => {
		busy = true;
		message = '';
		const deleting = action.search.includes('delete');
		return async ({ result, update }) => {
			busy = false;
			if (result.type === 'failure') {
				message = String(result.data?.message ?? "Couldn't save that");
				return;
			}
			if (result.type !== 'success') {
				message = "Couldn't save that. Try again in a moment.";
				return;
			}
			const title = deleting ? `Deleted ${name}` : editing ? `Saved ${name}` : `Added ${name}`;
			onclose();
			await update();
			toaster.success({ title });
		};
	};
</script>

<Dialog open={!!drink} onOpenChange={(e) => !e.open && onclose()}>
	<Portal>
		<Dialog.Backdrop class="fixed inset-0 z-50 bg-surface-50-950/50" />
		<!-- Centered; when taller than the screen the card itself scrolls (docs/GOTCHAS.md) -->
		<Dialog.Positioner class="fixed inset-0 z-50 flex items-center justify-center p-4">
			<Dialog.Content
				class="flex max-h-full w-full max-w-xl flex-col gap-4 overflow-y-auto overscroll-contain card preset-filled-surface-100-900 p-4 shadow-xl [&>*]:shrink-0"
			>
				<div class="flex items-start justify-between gap-2">
					<Dialog.Title class="h4">{editing ? 'Edit drink' : 'Add drink'}</Dialog.Title>
					<Dialog.CloseTrigger class="-mt-1 -mr-1 btn-close" aria-label="Close">
						<X class="size-4" />
					</Dialog.CloseTrigger>
				</div>

				<form method="POST" action="?/save" use:enhance={submit} class="flex flex-col gap-4">
					{#if drink?.id}<input type="hidden" name="id" value={drink.id} />{/if}
					<input
						type="hidden"
						name="drink"
						value={JSON.stringify({ name, isHot, active, steps })}
					/>

					<div class="flex flex-col gap-1">
						<label for="drink-name" class="text-sm font-medium">Name</label>
						<ClearableInput
							id="drink-name"
							bind:value={name}
							clearLabel="Clear name"
							maxlength={120}
							required
						/>
					</div>

					<div class="flex flex-wrap items-center justify-between gap-4">
						<SegmentedControl
							value={isHot ? 'hot' : 'iced'}
							onValueChange={(details) => setHot(details.value === 'hot')}
						>
							<SegmentedControl.Label class="sr-only">Hot or iced</SegmentedControl.Label>
							<SegmentedControl.Control class="gap-1 p-1">
								<SegmentedControl.Indicator class="preset-accent" />
								{#each [{ value: 'hot', label: 'Hot' }, { value: 'iced', label: 'Iced' }] as option (option.value)}
									<SegmentedControl.Item value={option.value} class="h-10 btn-sm">
										<SegmentedControl.ItemText class="data-[state=checked]:text-on-accent">
											{option.label}
										</SegmentedControl.ItemText>
										<SegmentedControl.ItemHiddenInput />
									</SegmentedControl.Item>
								{/each}
							</SegmentedControl.Control>
						</SegmentedControl>

						<Switch
							class="flex items-center gap-3"
							checked={active}
							onCheckedChange={(details) => (active = details.checked)}
						>
							<Switch.Label class="text-sm font-medium">In the quiz</Switch.Label>
							<Switch.Control class="shrink-0"><Switch.Thumb /></Switch.Control>
							<Switch.HiddenInput />
						</Switch>
					</div>

					<fieldset class="flex flex-col gap-3">
						<legend class="mb-2 text-sm font-medium">Build, in order</legend>
						{#each steps as step, i (i)}
							{@const def = kindOf(step.kind)}
							<div class="flex flex-col gap-2 rounded-base border border-surface-200-800 p-3">
								<div class="flex items-center justify-between gap-2">
									<span class="text-sm font-semibold">{i + 1}. {def.label}</span>
									<div class="flex">
										<button
											type="button"
											class="tap-target btn-ghost btn-sm"
											aria-label="Move {def.label} up"
											disabled={i === 0}
											onclick={() => move(i, -1)}><ArrowUp class="size-4" /></button
										>
										<button
											type="button"
											class="tap-target btn-ghost btn-sm"
											aria-label="Move {def.label} down"
											disabled={i === steps.length - 1}
											onclick={() => move(i, 1)}><ArrowDown class="size-4" /></button
										>
										<button
											type="button"
											class="tap-target btn-ghost btn-sm"
											aria-label="Remove {def.label}"
											onclick={() => steps.splice(i, 1)}><Trash2 class="size-4" /></button
										>
									</div>
								</div>

								{#if def.choices === 'yesno'}
									<select
										class="select"
										aria-label="{def.label}: yes or no"
										bind:value={step.choice}
									>
										<option>Yes</option>
										<option>No</option>
									</select>
								{:else if def.choices || def.named}
									<ClearableInput
										bind:value={step.choice}
										list="choices-{step.kind}"
										aria-label="Which {def.label.toLowerCase()}"
										clearLabel="Clear {def.label.toLowerCase()}"
										placeholder={(def.choices ?? def.named)?.[0]}
										maxlength={60}
									/>
									<datalist id="choices-{step.kind}">
										{#each def.named ?? optionsFor(step.kind, menu) as option (option)}
											<option value={option}></option>
										{/each}
									</datalist>
								{/if}

								{#if def.amount === 'perSize' && step.amounts}
									<div class="grid gap-2" style:grid-template-columns="repeat({sizes.length}, 1fr)">
										{#each sizes as size, s (size)}
											<label class="flex flex-col gap-1 text-xs text-muted">
												{size}
												<select class="select tabular-nums" bind:value={step.amounts[s]}>
													{#each range(def.max) as n (n)}<option value={n}>{n}</option>{/each}
												</select>
											</label>
										{/each}
									</div>
								{:else if def.amount === 'single'}
									<label class="flex items-center gap-2 text-sm text-muted">
										Amount, every size
										<select class="select w-24 tabular-nums" bind:value={step.amount}>
											{#each range(def.max) as n (n)}<option value={n}>{n}</option>{/each}
										</select>
									</label>
								{/if}
							</div>
						{/each}
						<select
							class="select"
							aria-label="Add a step"
							value=""
							onchange={(e) => {
								const kind = e.currentTarget.value as StepKind;
								if (kind) addStep(kind);
								e.currentTarget.value = '';
							}}
						>
							<option value="" disabled>Add a step…</option>
							{#each KINDS as kind (kind)}
								<option value={kind}>{kindOf(kind).label}</option>
							{/each}
						</select>
					</fieldset>

					{#if message}<p class="text-sm text-danger" role="alert">{message}</p>{/if}

					<div class="flex flex-wrap items-center justify-end gap-2">
						{#if editing}
							{#if confirmDelete}
								<button
									type="submit"
									formaction="?/delete"
									formnovalidate
									class="mr-auto btn-danger btn-sm"
									disabled={busy}
								>
									Delete for good
								</button>
							{:else}
								<button
									type="button"
									class="mr-auto btn-ghost btn-sm"
									onclick={() => (confirmDelete = true)}
								>
									Delete
								</button>
							{/if}
						{/if}
						<Dialog.CloseTrigger type="button" class="btn-outline btn-sm"
							>Cancel</Dialog.CloseTrigger
						>
						<button type="submit" class="btn-primary btn-sm" disabled={busy}>
							{#if busy}<Spinner class="size-4" />{/if}
							{editing ? 'Save drink' : 'Add drink'}
						</button>
					</div>
				</form>
			</Dialog.Content>
		</Dialog.Positioner>
	</Portal>
</Dialog>
