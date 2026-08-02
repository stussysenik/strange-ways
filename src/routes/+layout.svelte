<script lang="ts">
	import '../app.css';
	import 'virtual:uno.css';

	import { page } from '$app/state';
	import Icon from '$lib/Icon.svelte';
	import Mark from '$lib/Mark.svelte';
	import Mode from '$lib/Mode.svelte';
	import Standing from '$lib/Standing.svelte';
	import { PRIMARY, SECONDARY, SHOP } from '$lib/site';

	let { children } = $props();

	/** The nav marks where you are. A link to the current page is a value, not a command. */
	const here = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

	/**
	 * The grid overlay.
	 *
	 * ` paints the 12 columns and the 24px baseline over the live page. It ships
	 * because a layout that only looks aligned is a layout nobody checked — and
	 * because the owner reviewing this redesign should be able to see the grid
	 * the claim rests on.
	 */
	let grid = $state(false);

	const toggleGrid = () => {
		grid = !grid;
		document.documentElement.dataset.grid = grid ? 'on' : 'off';
	};

	const key = (e: KeyboardEvent) => {
		const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable]');
		if (e.key === '`' && !e.metaKey && !e.ctrlKey && !typing) {
			e.preventDefault();
			toggleGrid();
		}
	};
</script>

<svelte:window onkeydown={key} />

<svelte:head>
	<meta
		name="description"
		content="Comics, cult VHS, TTRPG, sofubi and zines at 335 South Davie Street, Greensboro. Open Tuesday through Sunday, noon to seven."
	/>
</svelte:head>

<a
	href="#main"
	class="chrome sr-only focus:not-sr-only focus:fixed focus:left-row focus:top-row focus:z-100 focus:bg-ink focus:px-inline focus:py-atom focus:text-paper"
>
	Skip to content
</a>

<!--
	The toolbar.

	40px, hairline under, sticky. Left is identity, centre is the route registry,
	right is state and the one control. Nothing here explains itself: each string
	is a noun, a value, or a one-word command.
-->
<header class="hair-b sticky top-0 z-50 h-toolbar w-full backdrop-blur-[6px]" style="background: var(--shade)">
	<div class="mx-auto flex h-full max-w-[var(--grid-max)] items-center gap-band px-row">
		<a href="/" class="flex shrink-0 items-center gap-inline" aria-label={SHOP.name}>
			<Mark height={18} label={null} />
			<span class="chrome hidden tracking-wider sm:inline" style="color: var(--ink-muted)">
				Comics and More
			</span>
		</a>

		<nav
			class="scroll-x flex min-w-0 flex-1 items-center gap-inline overflow-x-auto"
			aria-label="Sections"
		>
			{#each PRIMARY as r (r.href)}
				<a
					href={r.href}
					class="chrome nav-item h-ctl shrink-0 rounded-s px-inline leading-[24px]"
					class:on={here(r.href)}
					aria-current={here(r.href) ? 'page' : undefined}
				>
					{r.label}
				</a>
			{/each}
		</nav>

		<div class="flex shrink-0 items-center gap-inline">
			<Standing class="hidden lg:inline-flex" />
			<Mode />
		</div>
	</div>
</header>

<main id="main" class="relative">
	{@render children()}
</main>

<!--
	The plate.

	The live site's magenta footer band, kept — it is the one place the brand
	spends a field of colour, and deleting it would be redesigning the brand
	rather than the site. Here it carries the three facts a visitor leaves with.
-->
<footer class="mt-section">
	<div class="plate">
		<div class="mx-auto grid max-w-[var(--grid-max)] gap-row px-row py-band sm:grid-cols-3">
			<a class="foot-link row" href={SHOP.phoneHref}>
				<Icon name="phone" />
				<span class="chrome-lg tnum">{SHOP.phone}</span>
			</a>
			<a class="foot-link row" href={SHOP.emailHref}>
				<Icon name="mail" />
				<span class="chrome-lg lowercase">{SHOP.email}</span>
			</a>
			<a
				class="foot-link row"
				href="https://maps.apple.com/?address={encodeURIComponent(
					`${SHOP.street}, ${SHOP.city}, ${SHOP.region} ${SHOP.postal}`
				)}"
			>
				<Icon name="pin" />
				<span class="chrome-lg">{SHOP.street}</span>
			</a>
		</div>
	</div>

	<div class="mx-auto max-w-[var(--grid-max)] px-row">
		<nav class="flex flex-wrap items-center gap-band py-row" aria-label="More">
			{#each SECONDARY as r (r.href)}
				<a href={r.href} class="chrome nav-item h-ctl rounded-s px-inline leading-[24px]">
					{r.label}
				</a>
			{/each}
		</nav>
	</div>

	<!-- The status bar. 24px, three values, no prose. -->
	<div class="hair-t">
		<div
			class="mx-auto flex h-statusbar max-w-[var(--grid-max)] items-center justify-between gap-row px-row"
		>
			<Standing />
			<span class="chrome hidden sm:inline" style="color: var(--ink-faint)">
				{SHOP.city}, {SHOP.region}
			</span>
			<button
				type="button"
				class="chrome ctl"
				style="color: var(--ink-faint)"
				aria-pressed={grid}
				onclick={toggleGrid}
			>
				<Icon name="grid" size={12} />
				Grid
			</button>
		</div>
	</div>
</footer>

<style>
	/* A nav item is a noun that marks whether you are standing on it. */
	.nav-item {
		color: var(--ink-muted);
		transition: color var(--motion-fast) var(--motion-ease);
		white-space: nowrap;
	}
	.nav-item:hover {
		color: var(--ink);
	}
	.nav-item.on {
		color: var(--ink);
		box-shadow: inset 0 -1px 0 0 var(--state);
	}

	/* Horizontal nav scroll on narrow viewports, without a scrollbar in the chrome. */
	.scroll-x {
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}
	.scroll-x::-webkit-scrollbar {
		display: none;
	}

	.plate {
		background: var(--plate);
		color: var(--plate-ink);
	}

	.foot-link {
		color: inherit;
		text-decoration: none;
		transition: opacity var(--motion-fast) var(--motion-ease);
	}
	.foot-link:hover {
		opacity: 0.68;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}
</style>
