<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { ROUTES, WEDNESDAY } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/releases')!;

	/**
	 * New comic book day.
	 *
	 * The live site links NEW RELEASES to an empty blog. There is no list to
	 * publish yet, so this page publishes the only fact that is true every week —
	 * when the boxes are cut — and shows the structure a list will fill.
	 *
	 * An empty surface shows its real structure with zero rows. It does not
	 * apologise, and it does not say "coming soon".
	 */
	const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

	/** Days until the next Wednesday, computed at render on the client. */
	let until = $state<number | null>(null);

	$effect(() => {
		const today = new Date().getDay();
		until = (WEDNESDAY - today + 7) % 7;
	});
</script>

<Head title="Releases" holds={route.holds} document="New releases" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<div class="md:col-span-7">
			<p class="chrome" style="color: var(--ink-faint)">New comic book day</p>
			<p class="display mt-group text-d3 md:text-d4">{DAY_NAMES[WEDNESDAY]}</p>
			<p class="chrome mt-group tnum" style="color: var(--ink-muted)">
				{#if until === null}
					Weekly
				{:else if until === 0}
					Today
				{:else if until === 1}
					Tomorrow
				{:else}
					In {until} days
				{/if}
			</p>
		</div>

		<div class="md:col-span-5">
			<p class="chrome hair-b pb-inline" style="color: var(--ink-faint)">The week's shape</p>
			<ul class="mt-inline">
				<li class="row hair-b justify-between">
					<span class="text-c3">Boxes cut</span>
					<span class="chrome" style="color: var(--ink-muted)">Wednesday</span>
				</li>
				<li class="row hair-b justify-between">
					<span class="text-c3">Pull lists ready</span>
					<span class="chrome" style="color: var(--ink-muted)">Wednesday</span>
				</li>
				<li class="row hair-b justify-between">
					<span class="text-c3">Shelved through</span>
					<span class="chrome" style="color: var(--ink-muted)">Sunday</span>
				</li>
			</ul>
		</div>
	</div>
</section>

<!--
	The list.

	Zero rows today. The header, the columns, and the count are the structure the
	titles arrive into — a reader can see what a filled week will look like
	without a sentence describing it.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<div class="hair-b grid gap-inline pb-inline md:grid-cols-12">
		<span class="chrome md:col-span-6" style="color: var(--ink-faint)">Title</span>
		<span class="chrome md:col-span-3" style="color: var(--ink-faint)">Publisher</span>
		<span class="chrome md:col-span-2" style="color: var(--ink-faint)">Issue</span>
		<span class="chrome md:col-span-1" style="color: var(--ink-faint)">Pull</span>
	</div>
	<p class="chrome tnum py-row" style="color: var(--ink-faint)">0 titles</p>

	<a class="cta" href="/subscriptions">
		<span class="chrome">Get them pulled for you</span>
		<Icon name="arrow" size={14} />
	</a>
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
</style>
