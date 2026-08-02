<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { EVENTS, HOURS, PROGRAMME, ROUTES, clockLabel } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/calendar')!;

	/**
	 * The week, as seven rows.
	 *
	 * The shop's stated cadence is an event every night; the published list holds
	 * one. Rather than apologise for the gap, the page renders the week's real
	 * structure — seven days, each with its door hours — and hangs the published
	 * events on it. A day with nothing booked shows its hours, which is still a
	 * true and useful row.
	 */
	const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

	const week = DAYS.map((name, index) => ({
		name,
		hours: HOURS[index],
		events: EVENTS.filter((e) => new Date(`${e.date}T${e.start}:00`).getDay() === index)
	}));

	const dated = (iso: string) =>
		new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
			new Date(`${iso}T12:00:00`)
		);
</script>

<Head title="Calendar" holds={route.holds} />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<!-- Published events first: the rows a visitor can act on today. -->
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">
		Published · {EVENTS.length}
	</h2>

	<ul>
		{#each EVENTS as e (e.date + e.title)}
			<li class="hair-b grid gap-inline py-row md:grid-cols-12 md:items-baseline">
				<span class="chrome tnum md:col-span-2" style="color: var(--state)">{dated(e.date)}</span>
				<span class="chrome tnum md:col-span-1" style="color: var(--ink-muted)">
					{clockLabel(Number(e.start.slice(0, 2)))}
				</span>
				<div class="md:col-span-6">
					<h3 class="display text-d2">{e.title}</h3>
					<p class="mt-atom max-w-text text-c3" style="color: var(--ink-muted)">{e.note}</p>
				</div>
				<span class="text-c3 md:col-span-3" style="color: var(--ink-muted)">{e.venue}</span>
			</li>
		{/each}
	</ul>
</section>

<!--
	The week.

	Seven rows whatever happens. This is the structure the calendar fills into,
	and it is legible at zero published events.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">The week</h2>

	<ul>
		{#each week as day (day.name)}
			<li class="hair-b grid gap-inline py-group md:grid-cols-12 md:items-baseline">
				<span class="display text-d1 md:col-span-3" class:shut={!day.hours}>{day.name}</span>

				<span class="chrome tnum md:col-span-3" style="color: var(--ink-muted)">
					{#if day.hours}
						{clockLabel(day.hours[0])} – {clockLabel(day.hours[1])}
					{:else}
						Closed
					{/if}
				</span>

				<span class="md:col-span-6">
					{#if day.events.length}
						{#each day.events as e (e.title)}
							<span class="chrome" style="color: var(--state)">{e.title}</span>
						{/each}
					{:else}
						<span class="chrome" style="color: var(--ink-faint)">—</span>
					{/if}
				</span>
			</li>
		{/each}
	</ul>
</section>

<!--
	What runs here.

	The five kinds of night the shop names in its own FAQ, as a ledger. A kind
	with no date attached is still a fact about the room.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">Kinds</h2>
	<ul class="grid gap-inline pt-inline sm:grid-cols-2 lg:grid-cols-3">
		{#each PROGRAMME as kind (kind)}
			<li class="row hair-b justify-between">
				<span class="text-c3">{kind}</span>
				<Icon name="clock" size={12} class="opacity-30" />
			</li>
		{/each}
	</ul>
</section>

<style>
	/* Monday is a value, not an absence. It reads dimmer and stays on the grid. */
	.shut {
		color: var(--ink-faint);
	}
</style>
