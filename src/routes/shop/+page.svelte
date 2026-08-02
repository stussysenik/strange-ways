<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { ROUTES } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/shop')!;

	const STORE = 'https://strangewayscomics.bigcartel.com/';

	/**
	 * Three garments.
	 *
	 * The live page shows the same three shots with one shared "CLICK HERE TO
	 * PURCHASE" underneath, so a visitor cannot tell which link belongs to which
	 * shirt. Here each row carries its own art and its own command.
	 *
	 * The names are descriptive, not the shop's own — the source page publishes
	 * no product titles. Recorded as such in DOCS/CONTENT.md; the shop replaces
	 * them with real names by editing this array.
	 */
	const GOODS = [
		{
			art: '/brand/tee-blast.webp',
			name: 'Blast tee',
			line: 'Black · Strange Ways Comics & More',
			alt: 'Black t-shirt printed with a mushroom-cloud blast and the words Strange Ways Comics and More'
		},
		{
			art: '/brand/tee-mascot.webp',
			name: 'Mascot tee',
			line: 'Natural · cat with placard',
			alt: 'Natural-coloured t-shirt printed with a cartoon cat holding a Strange Ways placard'
		},
		{
			art: '/brand/tee-ringer.webp',
			name: 'Ringer tee',
			line: 'White and black · wordmark',
			alt: 'White ringer t-shirt with black trim printed with the Strange Ways wordmark'
		}
	] as const;
</script>

<Head title="Shop" holds={route.holds} document="Shop online" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="hair-b flex items-baseline justify-between gap-row pb-inline">
		<h2 class="chrome" style="color: var(--ink-faint)">Garments · {GOODS.length}</h2>
		<a class="chrome nav-link" href={STORE}>Big Cartel</a>
	</div>

	<ul class="grid gap-band pt-band sm:grid-cols-2 lg:grid-cols-3">
		{#each GOODS as g (g.name)}
			<li>
				<a class="good block" href={STORE}>
					<div class="frame">
						<img src={g.art} alt={g.alt} width="1000" height="1000" loading="lazy" decoding="async" />
					</div>
					<div class="row mt-inline justify-between">
						<span class="text-c3">{g.name}</span>
						<span class="chrome inline-flex items-center gap-atom" style="color: var(--ink-muted)">
							Purchase
							<Icon name="arrow" size={12} />
						</span>
					</div>
					<p class="chrome" style="color: var(--ink-faint)">{g.line}</p>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.frame {
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--paper-sunk);
		border: 1px solid var(--hair);
		border-radius: 2px;
	}

	.frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		/* Scale on the compositor, never on layout. */
		transition: transform var(--motion-slow) var(--motion-out);
	}

	.good {
		color: inherit;
		text-decoration: none;
	}

	.good:hover .frame img {
		transform: scale(1.03);
	}
</style>
