<script>
	import Welcome from '$lib/components/Home/Welcome.svelte';
	import { pageTitle } from '$lib/title';
	import { resolve } from '$app/paths';
	import { ArrowRight } from '@lucide/svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{pageTitle()}</title>
</svelte:head>

<!-- Signed in: a starting point into the app. Signed out: what the app is (Welcome). -->
<main class="mx-auto flex max-w-3xl flex-col px-4 py-6 sm:p-6">
	{#if data.user}
		<section class="page-enter flex flex-col gap-4">
			<h1 class="h2">Hi, {data.user.name.split(' ')[0]}</h1>
			<p class="text-muted">A summary of the user's things goes here.</p>
			<a href={resolve('/app')} class="btn-primary self-start">
				Open the app <ArrowRight class="size-4" />
			</a>
		</section>
	{:else}
		<Welcome />
	{/if}
</main>
