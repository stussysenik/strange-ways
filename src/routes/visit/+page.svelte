<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import Standing from '$lib/Standing.svelte';
	import { HOURS, ROUTES, SHOP, clockLabel } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/visit')!;

	/**
	 * The door.
	 *
	 * New route. On the live site the address and the hours exist only in the
	 * footer, under every page — which means the two facts a visitor most often
	 * arrives for are the two facts with no page of their own.
	 */
	const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	const address = `${SHOP.street}, ${SHOP.city}, ${SHOP.region} ${SHOP.postal}`;
	const maps = `https://maps.apple.com/?address=${encodeURIComponent(address)}`;
</script>

<Head title="Visit" holds={route.holds} document="Visit · 335 South Davie Street" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<!-- 60: the address, at the size of the thing you came for. -->
		<div class="md:col-span-7">
			<p class="chrome" style="color: var(--ink-faint)">Address</p>
			<p class="display mt-group text-d2 md:text-d3">{SHOP.street}</p>
			<p class="display text-d2 md:text-d3" style="color: var(--ink-muted)">
				{SHOP.city}, {SHOP.region} {SHOP.postal}
			</p>

			<div class="mt-band flex flex-wrap gap-inline">
				<a class="cta" href={maps}>
					<Icon name="pin" size={14} />
					<span class="chrome">Directions</span>
				</a>
				<a class="cta" href={SHOP.phoneHref}>
					<Icon name="phone" size={14} />
					<span class="chrome tnum">{SHOP.phone}</span>
				</a>
				<a class="cta" href={SHOP.emailHref}>
					<Icon name="mail" size={14} />
					<span class="chrome lowercase">{SHOP.email}</span>
				</a>
			</div>
		</div>

		<!-- 30: the hours, as seven rows with today marked. -->
		<div class="md:col-span-5">
			<div class="hair-b flex items-center justify-between pb-inline">
				<p class="chrome" style="color: var(--ink-faint)">Hours</p>
				<Standing />
			</div>
			<ul>
				{#each DAYS as name, index (name)}
					<li class="row hair-b justify-between">
						<span class="text-c3">{name}</span>
						<span class="chrome tnum" style="color: var(--ink-muted)">
							{#if HOURS[index]}
								{clockLabel(HOURS[index][0])} – {clockLabel(HOURS[index][1])}
							{:else}
								Closed
							{/if}
						</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<!--
	Getting in.

	Three facts a first-time visitor asks at the door, each one line. Written as
	values, not as reassurance.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">At the door</h2>
	<ul class="grid gap-inline pt-inline sm:grid-cols-3">
		<li class="hair-b py-group">
			<p class="chrome" style="color: var(--ink-faint)">New comic day</p>
			<p class="mt-atom text-c3">Wednesday</p>
		</li>
		<li class="hair-b py-group">
			<p class="chrome" style="color: var(--ink-faint)">Neighbourhood</p>
			<p class="mt-atom text-c3">Downtown Greensboro, South Davie Street</p>
		</li>
		<li class="hair-b py-group">
			<p class="chrome" style="color: var(--ink-faint)">Sibling shop</p>
			<p class="mt-atom text-c3">Acme Comics Downtown</p>
		</li>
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
</style>
