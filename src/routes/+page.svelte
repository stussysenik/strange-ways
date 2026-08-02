<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import Mark from '$lib/Mark.svelte';
	import Reel from '$lib/Reel.svelte';
	import Standing from '$lib/Standing.svelte';
	import { CARRIES, EVENTS, PRIMARY, PROGRAMME, SHOP, clockLabel } from '$lib/site';

	/**
	 * The one-pager.
	 *
	 * Arrival order is the argument. A visitor lands on the reel, learns what
	 * the room is, sees what is on next, and finds the door — in that order,
	 * before any request is made of them. Selling a collection and joining a
	 * pull list are further down because they are the fourth and fifth things
	 * a stranger wants, not the second.
	 *
	 * Every band here has a full page behind it. This is the index, not a
	 * replacement for the routes.
	 */

	const next = EVENTS[0];
	const nextDate = new Date(`${next.date}T${next.start}:00`);
	const nextLabel = new Intl.DateTimeFormat('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric'
	}).format(nextDate);
</script>

<svelte:head>
	<title>{SHOP.name} · Greensboro</title>
</svelte:head>

<!--
	The reel.

	Full-bleed, the shop's own tape, resampled on the GPU. The mark draws itself
	over it once on arrival — the one flourish on the site, and it is the logo
	rather than an ornament.
-->
<section class="relative">
	<Reel
		src="/brand/reel.mp4"
		poster="/brand/reel-poster.jpg"
		class="h-[68svh] min-h-[420px] w-full md:h-[78svh]"
	/>

	<div class="pointer-events-none absolute inset-0 flex items-center justify-center">
		<div class="w-[min(72vw,760px)]" style="filter: drop-shadow(0 2px 24px rgba(0,0,0,0.55))">
			<Mark height={260} draw duration={2.4} class="h-auto w-full text-white" />
		</div>
	</div>

	<!-- Bottom-left, on the reel: the one value a visitor checks before leaving the house. -->
	<div class="pointer-events-none absolute inset-x-0 bottom-0">
		<div class="mx-auto flex max-w-[var(--grid-max)] items-end justify-between gap-row px-row pb-row">
			<span class="chrome rounded-s bg-black/60 px-inline py-atom text-white backdrop-blur-[4px]">
				<Standing />
			</span>
			<span class="chrome hidden rounded-s bg-black/60 px-inline py-atom text-white backdrop-blur-[4px] sm:inline">
				{SHOP.street}
			</span>
		</div>
	</div>
</section>

<!--
	What it is.

	The client's own sentence, unedited except for one typo, at the size it
	deserves. Everything else on this band is a ledger, not a paragraph.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<div class="grid gap-band md:grid-cols-12">
		<div class="md:col-span-7">
			<p class="chrome" style="color: var(--ink-faint)">A third space in Greensboro</p>
			<p class="mt-group max-w-text text-b2 leading-[28px]">
				Strange Ways is a gathering space for those who have felt left out of conventional third
				space — comics, graphic novels, collectibles and vintage VHS, with events happening every
				night of the week.
			</p>
			<a href="/about" class="cta mt-band" data-sveltekit-preload-data="hover">
				<span class="chrome">Read about the room</span>
				<Icon name="arrow" size={14} />
			</a>
		</div>

		<!-- The inventory ledger. Nine rows, one per thing the shop carries. -->
		<div class="md:col-span-5">
			<p class="chrome hair-b pb-inline" style="color: var(--ink-faint)">Carries</p>
			<ul class="mt-inline">
				{#each CARRIES as item (item)}
					<li class="row hair-b justify-between">
						<span class="text-c3">{item}</span>
						<Icon name="bolt" size={12} class="opacity-30" />
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<!--
	Tonight.

	One published event, and the structure of the week behind it. An empty
	calendar shows its real shape with zero rows; it never explains itself.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<div class="hair-b flex items-baseline justify-between gap-row pb-inline">
		<h2 class="display text-d1">Next</h2>
		<a href="/calendar" class="chrome nav-link">Calendar</a>
	</div>

	<a href="/calendar" class="event grid gap-inline py-row md:grid-cols-12 md:items-baseline">
		<span class="chrome tnum md:col-span-2" style="color: var(--state)">{nextLabel}</span>
		<span class="chrome tnum md:col-span-1" style="color: var(--ink-muted)">
			{clockLabel(Number(next.start.slice(0, 2)))}
		</span>
		<span class="display text-d2 md:col-span-6">{next.title}</span>
		<span class="text-c3 md:col-span-3" style="color: var(--ink-muted)">{next.venue}</span>
	</a>

	<!-- The week the shop says it runs. Five kinds, stated as structure, not as a promise. -->
	<ul class="mt-band flex flex-wrap gap-inline">
		{#each PROGRAMME as kind (kind)}
			<li class="chrome hair ctl border" style="color: var(--ink-muted)">{kind}</li>
		{/each}
	</ul>
</section>

<!--
	The rest of the site, as a ledger.

	Every route with the one line that says what is behind it. This replaces the
	old MORE ▾ dropdown: the same destinations, all visible, none nested.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="display hair-b pb-inline text-d1">Rooms</h2>
	<ul>
		{#each PRIMARY as r (r.href)}
			<li>
				<a href={r.href} class="room hair-b grid gap-inline py-group md:grid-cols-12 md:items-baseline">
					<span class="display text-d1 md:col-span-4">{r.label}</span>
					<span class="text-c3 md:col-span-7" style="color: var(--ink-muted)">{r.holds}</span>
					<span class="hidden justify-self-end md:col-span-1 md:block">
						<Icon name="arrow" size={14} />
					</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.cta {
		display: inline-flex;
		align-items: center;
		gap: var(--space-inline);
		height: var(--space-ctl);
		padding-inline: var(--space-inline);
		border: 1px solid var(--hair-strong);
		border-radius: 2px;
		color: var(--ink);
		text-decoration: none;
		transition:
			background-color var(--motion-fast) var(--motion-ease),
			color var(--motion-fast) var(--motion-ease);
	}
	.cta:hover {
		background: var(--ink);
		color: var(--paper);
	}

	.nav-link {
		color: var(--ink-muted);
		text-decoration: none;
	}
	.nav-link:hover {
		color: var(--ink);
	}

	/* A whole row is the target. The state colour arrives on the leading edge
	 * rather than on the text, so the type never shifts weight under a cursor. */
	.event,
	.room {
		color: inherit;
		text-decoration: none;
		box-shadow: inset 2px 0 0 -2px var(--state);
		padding-inline-start: 0;
		transition:
			box-shadow var(--motion-base) var(--motion-ease),
			padding-inline-start var(--motion-base) var(--motion-ease);
	}
	.event:hover,
	.room:hover {
		box-shadow: inset 2px 0 0 0 var(--state);
		padding-inline-start: var(--space-inline);
	}
</style>
