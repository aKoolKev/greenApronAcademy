<script>
	import { pageTitle } from '$lib/title';
	import { LayoutGrid } from '@lucide/svelte';

	// Only signed-in users get here: hooks.server.js sends everyone else to /login for any path
	// under /app. This is the app's main screen: replace the empty state with the real thing.
</script>

<svelte:head>
	<title>{pageTitle('App')}</title>
</svelte:head>

<main class="page-enter mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 sm:p-6">
	<header>
		<h1 class="flex items-center gap-2 h3">
			<LayoutGrid class="size-6 text-accent-icon" />
			App
		</h1>
		<p class="text-muted">The app's main screen goes here.</p>
	</header>

	<section
		class="flex flex-col items-center gap-2 card border border-surface-200-800 p-10 text-center"
	>
		<p class="font-semibold">Nothing here yet</p>
		<p class="max-w-sm text-sm text-muted">
			Build the first feature in <code>src/routes/app/</code>. Its data loads in
			<code>+page.server.js</code>.
		</p>
	</section>
</main>
