<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, CircleDashed, Monitor, Smartphone, Tablet } from '@lucide/svelte';
	import { APP_NAME } from '$lib/title';

	// The signed-out home page: what the app is, for visitors before they sign up.
	// Keep it in step with what the app does (CLAUDE.md): pitch the best features, don't list
	// everything. Swap the tagline, pitch and features below for the app's own.
	const TAGLINE = 'A one-line promise of what the app does.';
	const PITCH = 'Who it is for and why they would use it, in a sentence or two.';
	// The closing heading: the first step, made concrete ("Your first run takes a minute"), not a
	// stock closer like "Ready when you are"
	const CLOSING = 'What the first step is and how quick it is.';

	// Three or six cards (a 3-wide grid on wider screens): the app's best features. Give each its
	// own Lucide icon (CircleDashed is only a placeholder; no Sparkles)
	const features = [
		{
			icon: CircleDashed,
			title: 'First feature',
			text: 'What it does for the person, in plain words.'
		},
		{
			icon: CircleDashed,
			title: 'Second feature',
			text: 'What it does for the person, in plain words.'
		},
		{
			icon: CircleDashed,
			title: 'Third feature',
			text: 'What it does for the person, in plain words.'
		}
	];

	// Works anywhere: the same app in any browser, phone to desktop
	const devices = [
		{ icon: Smartphone, name: 'Phone' },
		{ icon: Tablet, name: 'Tablet' },
		{ icon: Monitor, name: 'Desktop' }
	];
</script>

<div class="flex w-full flex-col items-center gap-12">
	<!-- Hero: fills most of the first screen, rises in on load, and zooms back and fades as
	     you scroll on (see the styles below) -->
	<header
		class="hero flex min-h-[50svh] max-w-lg flex-col items-center justify-center gap-4 text-center"
	>
		<div class="flex flex-col items-center gap-2">
			<h1 class="intro h1" style:--i={0}>{APP_NAME}</h1>
			<p class="intro h4 font-semibold text-balance" style:--i={1}>{TAGLINE}</p>
		</div>
		<p class="intro max-w-sm text-balance text-muted" style:--i={2}>{PITCH}</p>
		<a href={resolve('/login')} class="intro btn preset-accent" style:--i={3}>
			Get started
			<ArrowRight class="size-4" />
		</a>
	</header>

	<!-- The best features. Show the real thing where you can: a preview built from the app's own
	     components with sample data reads better than words. -->
	<section aria-labelledby="features-heading" class="flex w-full flex-col gap-4">
		<h2 id="features-heading" class="reveal text-center h4">What's in {APP_NAME}</h2>
		<div class="grid w-full gap-3 sm:grid-cols-3">
			{#each features as feature (feature.title)}
				<div class="reveal flex flex-col gap-2 card preset-filled-surface-100-900 p-4">
					<span class="flex size-10 items-center justify-center rounded-full preset-tonal">
						<feature.icon class="size-5 text-accent-icon" aria-hidden="true" />
					</span>
					<h3 class="font-semibold">{feature.title}</h3>
					<p class="text-sm text-muted">{feature.text}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Any device: three icons and one line -->
	<section
		aria-labelledby="devices-heading"
		class="reveal flex w-full max-w-lg flex-col items-center gap-4 text-center"
	>
		<h2 id="devices-heading" class="h4">In your browser</h2>
		<ul class="flex items-start justify-center gap-6">
			{#each devices as device (device.name)}
				<li class="flex w-16 flex-col items-center gap-2">
					<span class="flex size-12 items-center justify-center rounded-full preset-tonal">
						<device.icon class="size-6 text-accent-icon" aria-hidden="true" />
					</span>
					<span class="text-sm font-medium">{device.name}</span>
				</li>
			{/each}
		</ul>
		<p class="text-sm text-balance text-muted">
			It runs in your browser, fits any screen, and your things are saved to your account.
		</p>
	</section>

	<!-- Closing call to action -->
	<section class="reveal flex flex-col items-center gap-4 pb-8 text-center">
		<h2 class="h3 text-balance">{CLOSING}</h2>
		<a href={resolve('/login')} class="cta btn preset-accent">
			Create a free account
			<ArrowRight class="arrow size-4" />
		</a>
	</section>
</div>

<style>
	/* Scroll animations, in the spirit of a product page: what's in the middle of the screen is
	   in focus, what's coming focuses in, and what's leaving drifts back.
	   - .intro: the hero's lines rise in one after another when the page opens
	   - .hero: zooms back and fades as it scrolls up and away
	   - .reveal: fades, grows and sharpens as it scrolls into view, and fades back as it leaves
	   Scroll-driven (animation-timeline: view()), so the browser runs them off the scroll
	   position with no JavaScript. Browsers without it, and anyone who asked for reduced
	   motion, get the page as is, with nothing hidden. */
	@media (prefers-reduced-motion: no-preference) {
		.intro {
			animation: intro 500ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
			animation-delay: calc(var(--i) * 110ms);
		}

		/* The closing button: the arrow nudges toward where it goes */
		.cta:hover :global(.arrow) {
			transform: translateX(4px);
		}

		@supports (animation-timeline: view()) {
			.hero {
				animation: hero-out linear both;
				animation-timeline: view();
				animation-range: exit 0% exit 100%;
			}

			/* Two animations: in while entering, out while leaving. The out one only fills
			   forwards, so before it starts it doesn't undo the in one. The in one finishes 40%
			   of the way into its entry: things at the very bottom of the page can't scroll any
			   higher, and a tall one shouldn't stay faded while half of it is showing. No blur
			   on these: on something partly on screen it looks like a rendering glitch. */
			.reveal {
				animation:
					reveal-in linear both,
					reveal-out linear forwards;
				animation-timeline: view(), view();
				animation-range:
					entry 0% entry 40%,
					exit 20% exit 100%;
			}
		}
	}

	.cta :global(.arrow) {
		transition: transform 200ms ease;
	}

	@keyframes intro {
		from {
			opacity: 0;
			transform: translateY(24px);
			filter: blur(6px);
		}
	}

	@keyframes hero-out {
		to {
			opacity: 0;
			transform: scale(0.88);
		}
	}

	@keyframes reveal-in {
		from {
			opacity: 0;
			transform: translateY(48px) scale(0.92);
		}
	}

	@keyframes reveal-out {
		to {
			opacity: 0.25;
			transform: scale(0.96);
		}
	}
</style>
