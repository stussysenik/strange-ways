<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { ROUTES, SHOP } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/subscriptions')!;

	const LEAGUE = 'https://leagueofcomicgeeks.com';

	/**
	 * The pull list, as four steps.
	 *
	 * The live page states the same thing as six centred paragraphs. Four
	 * numbered rows say it once each and let a visitor find the step they are on.
	 */
	const STEPS = [
		{ n: '01', do: 'Create a free League of Comic Geeks account', why: 'Phone or computer, no cost' },
		{ n: '02', do: 'Connect it to Strange Ways Comics & More', why: 'One link, once' },
		{ n: '03', do: 'Subscribe to ongoing series, drop what you finish', why: 'Anytime, anyplace' },
		{ n: '04', do: 'Collect on Wednesday', why: 'Your books are pulled and waiting' }
	] as const;

	/** Periodicals the shop names by title on the live page. */
	const PERIODICALS = ['Fangoria', 'Thrasher Magazine'] as const;
</script>

<Head title="Pull List" holds={route.holds} document="Pull list and subscriptions" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<div class="md:col-span-7">
			<p class="max-w-text text-b2 leading-[28px]">
				Managing your pull list at Strange Ways has never been easier. In fact, it's why we were
				voted the <em class="not-italic" style="color: var(--state)">{SHOP.accolade}</em>.
			</p>

			<p class="mt-band max-w-text text-b1 leading-[24px]" style="color: var(--ink-muted)">
				We'll do the lifting and make sure your favorite books are ready and waiting each Wednesday.
			</p>

			<a class="cta mt-band" href={LEAGUE}>
				<span class="chrome">Strange Ways on League of Comic Geeks</span>
				<Icon name="arrow" size={14} />
			</a>
		</div>

		<div class="md:col-span-5">
			<p class="chrome hair-b pb-inline" style="color: var(--ink-faint)">Also subscribable</p>
			<ul class="mt-inline">
				{#each PERIODICALS as title (title)}
					<li class="row hair-b justify-between">
						<span class="text-c3">{title}</span>
						<span class="chrome" style="color: var(--ink-faint)">Periodical</span>
					</li>
				{/each}
				<li class="row hair-b justify-between">
					<span class="text-c3">Upcoming graphic novels</span>
					<span class="chrome" style="color: var(--ink-faint)">Request</span>
				</li>
			</ul>
		</div>
	</div>
</section>

<!-- Four steps, numbered. The visitor finds the one they are on. -->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<h2 class="chrome hair-b pb-inline" style="color: var(--ink-faint)">How it runs</h2>
	<ol>
		{#each STEPS as step (step.n)}
			<li class="hair-b grid gap-inline py-group md:grid-cols-12 md:items-baseline">
				<span class="chrome tnum md:col-span-1" style="color: var(--state)">{step.n}</span>
				<span class="text-b1 md:col-span-7">{step.do}</span>
				<span class="text-c3 md:col-span-4" style="color: var(--ink-muted)">{step.why}</span>
			</li>
		{/each}
	</ol>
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
