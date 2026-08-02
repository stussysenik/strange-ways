<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import Mark from '$lib/Mark.svelte';
	import { CARRIES, ROUTES, SHOP } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/about')!;
</script>

<Head title="About" holds={route.holds} document="About Strange Ways" />

<!--
	The client's own words.

	Verbatim from strangewayscomics.com, with one typo corrected — the source
	reads "We intend specialize". The correction is recorded in DOCS/CONTENT.md
	so the shop can veto it.
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<div class="prose md:col-span-7">
			<p class="max-w-text text-b2 leading-[28px]">
				{SHOP.name} isn't just a comic book store, toy store, or video store. Strange Ways is a
				gathering space for those who have felt left out of conventional third space. We specialize
				in a diverse range of comics, graphic novels, collectibles, and vintage VHS tapes, ensuring
				there's something for everyone. From the latest in comics and graphic novels, to cult VHS,
				TTRPG necessities, Sofubi Vinyl Toys, Local Zines, and so much more.
			</p>

			<p class="mt-band max-w-text text-b1 leading-[24px]" style="color: var(--ink-muted)">
				With events happening every night of the week, we want to foster a vibrant community where
				fans can connect, share, and celebrate their passion for everything they love.
			</p>

			<p class="display mt-band text-d2">We can't wait to meet you</p>
		</div>

		<!--
			The mark, at reading size.

			The wordmark is the shop's only piece of art and it is line work, so it
			belongs on the page at a size where the line is visible — not shrunk to
			a header logo and never seen again.
		-->
		<div class="md:col-span-5">
			<div class="plate flex items-center justify-center rounded-m p-band">
				<Mark height={140} label={null} class="h-auto w-full" />
			</div>
			<p class="chrome mt-inline" style="color: var(--ink-faint)">
				{SHOP.accolade}
			</p>
		</div>
	</div>
</section>

<!-- What is on the shelves, as a ledger rather than a paragraph. -->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">
		Carries · {CARRIES.length}
	</h2>
	<ul class="grid gap-inline pt-inline sm:grid-cols-2 lg:grid-cols-4">
		{#each CARRIES as item (item)}
			<li class="row hair-b justify-between">
				<span class="text-c3">{item}</span>
				<Icon name="bolt" size={12} class="opacity-30" />
			</li>
		{/each}
	</ul>
</section>

<style>
	.plate {
		background: var(--paper-sunk);
		color: var(--ink);
		border: 1px solid var(--hair);
	}
</style>
