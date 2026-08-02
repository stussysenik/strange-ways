<script lang="ts">
	import Head from '$lib/Head.svelte';
	import { ROUTES } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/faq')!;

	/**
	 * Four questions.
	 *
	 * Verbatim from the live site, with the "click ABOVE" navigation stripped —
	 * an answer that tells you where to click is describing a menu that has
	 * since moved. The destination is a link on the answer instead.
	 */
	const QUESTIONS = [
		{
			q: 'What exactly is Strange Ways?',
			a: "Strange Ways is something new. We're not just a comic book store or toy store. Strange Ways is a gathering place for those desperately looking for a third space. We're actively updating the inventory that we carry and the events that we hold because we want you to feel like you belong.",
			to: { href: '/about', label: 'About' }
		},
		{
			q: 'You guys have events?',
			a: 'Yes. We intend to host events every single night of the week — graphic novel book clubs, movie nights, wrestling PPV streaming, TTRPG nights, art galleries, and more.',
			to: { href: '/calendar', label: 'Calendar' }
		},
		{
			q: 'Do you offer subscription services?',
			a: 'We offer subscriptions to all upcoming comic books and graphic novels, as well as periodicals like Fangoria and Thrasher Magazine.',
			to: { href: '/subscriptions', label: 'Pull List' }
		},
		{
			q: 'Can I sell my collectibles to you?',
			a: "Absolutely. We want to take care of the items you've loved and put them in the hands of others who will love them in the years to come. We're always looking to expand our collection.",
			to: { href: '/sell', label: 'Sell' }
		}
	] as const;
</script>

<Head title="FAQ" holds={route.holds} document="Frequently asked questions" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<ul>
		{#each QUESTIONS as item, i (item.q)}
			<li class="hair-b grid gap-inline py-band md:grid-cols-12">
				<span class="chrome tnum md:col-span-1" style="color: var(--state)">
					{String(i + 1).padStart(2, '0')}
				</span>
				<h2 class="display text-d1 md:col-span-4">{item.q}</h2>
				<div class="md:col-span-7">
					<p class="max-w-text text-b1 leading-[24px]">{item.a}</p>
					<a class="chrome link mt-group inline-block" href={item.to.href}>{item.to.label}</a>
				</div>
			</li>
		{/each}
	</ul>
</section>

<style>
	.link {
		color: var(--ink-muted);
		text-decoration: none;
		box-shadow: inset 0 -1px 0 0 var(--hair-strong);
		transition:
			color var(--motion-fast) var(--motion-ease),
			box-shadow var(--motion-fast) var(--motion-ease);
	}
	.link:hover {
		color: var(--ink);
		box-shadow: inset 0 -1px 0 0 var(--state);
	}
</style>
