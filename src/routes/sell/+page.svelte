<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { ROUTES, SHOP } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/sell')!;

	/** What the shop names by category on its own page. */
	const BUYING = [
		'Classic comics',
		'Vintage VHS tapes',
		'Old school action figures',
		'Collectibles'
	] as const;
</script>

<Head title="Sell" holds={route.holds} document="Sell us your collections" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<div class="md:col-span-7">
			<p class="max-w-text text-b2 leading-[28px]">
				We're always buying. Our goal is to take care of your collections — you've loved them, and we
				want to connect them with someone else who will love them too.
			</p>

			<div class="mt-band flex flex-wrap gap-inline">
				<a class="cta" href={SHOP.phoneHref}>
					<Icon name="phone" size={14} />
					<span class="chrome tnum">{SHOP.phone}</span>
				</a>
				<a class="cta" href="{SHOP.emailHref}?subject=Appointment%20%E2%80%94%20selling%20a%20collection">
					<Icon name="mail" size={14} />
					<span class="chrome">Set up an appointment</span>
				</a>
			</div>
		</div>

		<div class="md:col-span-5">
			<p class="chrome hair-b pb-inline" style="color: var(--ink-faint)">Buying</p>
			<ul class="mt-inline">
				{#each BUYING as kind (kind)}
					<li class="row hair-b justify-between">
						<span class="text-c3">{kind}</span>
						<Icon name="tape" size={12} class="opacity-30" />
					</li>
				{/each}
			</ul>
		</div>
	</div>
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
