<script>
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { AtSign, CalendarDays, LogOut, Mail, TriangleAlert, UserRound } from '@lucide/svelte';
	import UserAvatar from '$lib/components/UserAvatar.svelte';
	import EditableField from '$lib/components/EditableField.svelte';
	import SectionNav from '$lib/components/SectionNav.svelte';
	import { pageTitle } from '$lib/title';
	import Spinner from '$lib/components/Spinner.svelte';
	import ClearableInput from '$lib/components/ClearableInput.svelte';

	// Only signed-in users get here: hooks.server.js sends everyone else to /login.
	let { data, form } = $props();

	const user = $derived(data.user);
	// The list beside the page (SectionNav). A new section goes here and gets the same id below.
	const sections = [
		{ id: 'account', label: 'Account' },
		{ id: 'delete-account', label: 'Delete account' }
	];

	// Username: how others find you. A link to /profile#username opens its form (without focusing it).
	let usernameOpen = $state(false);
	$effect(() => {
		if (page.url.hash === '#username') usernameOpen = true;
	});
	/** How the server will save a typed username: lowercase, without a leading at sign */
	const asUsername = (/** @type {string} */ text) => text.trim().replace(/^@/, '').toLowerCase();

	const memberSince = $derived(
		data.memberSince
			? new Date(data.memberSince).toLocaleDateString(undefined, {
					month: 'long',
					day: 'numeric',
					year: 'numeric'
				})
			: ''
	);

	// Delete account: a second step that asks for the password and DELETE typed out
	let confirmingDelete = $state(false);
	let deleting = $state(false);
	let deletePassword = $state('');
	let deleteConfirm = $state('');
	const canDelete = $derived(deleteConfirm.trim() === 'DELETE' && deletePassword !== '');

	/** @type {import('@sveltejs/kit').SubmitFunction} */
	const submitDelete = () => {
		deleting = true;
		return async ({ update }) => {
			// On success the action redirects home, signed out; on failure show why
			await update({ reset: false });
			deleting = false;
		};
	};
</script>

<svelte:head>
	<title>{pageTitle('Profile')}</title>
</svelte:head>

<!-- Wide screens: the section list in a sticky column on the left, the settings beside it -->
<div
	class="page-enter mx-auto max-w-2xl px-4 py-6 sm:p-6 lg:grid lg:max-w-5xl lg:grid-cols-[12rem_minmax(0,42rem)] lg:justify-center lg:gap-10"
>
	<SectionNav {sections} variant="list" class="sticky top-24 hidden self-start lg:block" />
	<main class="flex min-w-0 flex-col gap-6">
		<!-- Who you are. Sign out shares the name's row, so the email and date below get the
	     full width. -->
		<header class="flex items-center gap-4">
			<!-- Your initial (the "Profile pictures" recipe swaps in an upload here) -->
			<UserAvatar name={user?.name || user?.email || '?'} class="size-16 text-2xl" decorative />
			<div class="flex min-w-0 flex-1 flex-col gap-1">
				<div class="flex items-start justify-between gap-3">
					<h1 class="min-w-0 h3 break-words">{user?.name || 'Your profile'}</h1>
					<form method="POST" action="/login?/signOut" class="shrink-0">
						<button class="btn-outline btn-sm"><LogOut class="size-4" /> Sign out</button>
					</form>
				</div>
				<p class="flex items-center gap-1.5 text-sm text-muted">
					<Mail class="size-4 shrink-0" />
					<span class="truncate">{user?.email}</span>
				</p>
				{#if memberSince}
					<p class="flex items-center gap-1.5 text-sm text-muted">
						<CalendarDays class="size-4 shrink-0" />
						Member since {memberSince}
					</p>
				{/if}
			</div>
		</header>
		<!-- Phones: the same sections as a row of links, to jump down the page -->
		<SectionNav {sections} variant="chips" class="lg:hidden" />

		<!-- Name and username: a compact row each; a pencil opens its form in place -->
		<section
			id="account"
			aria-labelledby="account-heading"
			class="reveal-in flex scroll-mt-6 flex-col gap-3"
		>
			<h2 id="account-heading" class="flex items-center gap-2 h6">
				<UserRound class="size-4 text-accent-icon" aria-hidden="true" /> Account
			</h2>
			<div
				class="flex flex-col divide-y divide-surface-200-800 card preset-filled-surface-100-900 px-4 [&>*]:py-3"
			>
				<EditableField
					id="name"
					icon={UserRound}
					label="Name"
					value={user?.name ?? ''}
					action="?/updateName"
					name="name"
					error={form && 'message' in form ? form.message : null}
					saveLabel="Save name"
					savedTitle="Name saved"
					inputProps={{ maxlength: 50 }}
				/>
				<!-- Its own form, so saving one field never resends the other -->
				<EditableField
					id="username"
					icon={AtSign}
					label="Username"
					value={data.username}
					prefix="@"
					action="?/updateUsername"
					name="username"
					error={form && 'usernameMessage' in form ? form.usernameMessage : null}
					hint="How others find you. Lowercase letters, numbers, - or _."
					saveLabel={data.username ? 'Save username' : 'Set username'}
					savedTitle="Username saved"
					normalize={asUsername}
					bind:open={usernameOpen}
					inputProps={{
						placeholder: 'your-name',
						autocapitalize: 'none',
						spellcheck: false,
						maxlength: 31
					}}
				/>
			</div>
		</section>

		<!-- Delete account: two steps, the second asks for the password and DELETE typed out -->
		<section
			id="delete-account"
			aria-labelledby="danger-heading"
			class="reveal-in flex scroll-mt-6 flex-col gap-3 card border border-error-500/40 p-4"
		>
			<div class="flex flex-col gap-1">
				<h2 id="danger-heading" class="flex items-center gap-2 h6 text-danger">
					<TriangleAlert class="size-4" />
					Delete account
				</h2>
				<p class="text-sm text-muted">Permanently deletes your account and everything in it.</p>
			</div>
			{#if !confirmingDelete}
				<button
					type="button"
					class="btn-outline btn self-start text-danger"
					onclick={() => (confirmingDelete = true)}
				>
					Delete my account
				</button>
			{:else}
				<form
					method="POST"
					action="?/deleteAccount"
					use:enhance={submitDelete}
					class="flex flex-col gap-3"
				>
					<div class="label">
						<label class="label-text" for="delete-password">Password</label>
						<ClearableInput
							id="delete-password"
							name="password"
							type="password"
							required
							clearLabel="Clear password"
							bind:value={deletePassword}
						/>
					</div>
					<div class="label">
						<label class="label-text" for="delete-confirm">Type DELETE to confirm</label>
						<ClearableInput
							id="delete-confirm"
							name="confirm"
							autocomplete="off"
							autocapitalize="characters"
							required
							clearLabel="Clear confirmation"
							bind:value={deleteConfirm}
						/>
					</div>
					{#if form?.deleteMessage}
						<p class="text-sm text-danger" role="alert">{form.deleteMessage}</p>
					{/if}
					<!-- Cancel first, the action last (on the right), like every other dialog -->
					<div class="flex flex-wrap gap-2">
						<button
							type="button"
							class="btn-outline btn"
							onclick={() => {
								confirmingDelete = false;
								deletePassword = '';
								deleteConfirm = '';
							}}
						>
							Cancel
						</button>
						<button class="btn preset-danger" disabled={!canDelete || deleting}>
							{#if deleting}<Spinner label="Deleting" />{/if}
							Delete account forever
						</button>
					</div>
				</form>
			{/if}
		</section>

		<footer class="flex flex-wrap justify-center gap-x-2 text-sm text-muted">
			<a class="p-3 anchor" href={resolve('/terms')}>Terms of Service</a>
			<a class="p-3 anchor" href={resolve('/privacy')}>Privacy Policy</a>
		</footer>
	</main>
</div>
