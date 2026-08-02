<script lang="ts">
	import Head from '$lib/Head.svelte';
	import Icon from '$lib/Icon.svelte';
	import { ROUTES, SHOP } from '$lib/site';

	const route = ROUTES.find((r) => r.href === '/transmissions')!;

	/**
	 * The list.
	 *
	 * The live site runs SMS through SimpleTexting and buries the consent copy
	 * above the fold on an unrelated page. The form below posts nowhere yet — it
	 * is the surface, and the endpoint is one attribute when the shop's provider
	 * is wired up. What is real here is the consent language, which is a legal
	 * requirement rather than a design decision and is therefore stated in full.
	 */
	const CARRIES = [
		{ what: 'Tonight', when: 'Day of' },
		{ what: 'New comic day', when: 'Wednesday' },
		{ what: 'Drops and restocks', when: 'As they land' }
	] as const;
</script>

<Head title="Transmissions" holds={route.holds} document="Get texted" />

<section class="mx-auto max-w-[var(--grid-max)] px-row pt-band">
	<div class="grid gap-band md:grid-cols-12">
		<div class="md:col-span-7">
			<p class="max-w-text text-b2 leading-[28px]">
				Texts from the shop. What's on tonight, what came in on Wednesday, and nothing else.
			</p>

			<form class="mt-band flex max-w-narrow flex-wrap items-center gap-inline" method="post">
				<label class="sr-only" for="tel">Mobile number</label>
				<input
					id="tel"
					name="tel"
					type="tel"
					inputmode="tel"
					autocomplete="tel"
					placeholder="743 209 0940"
					class="field tnum"
					required
				/>
				<button type="submit" class="cta">
					<span class="chrome">Subscribe</span>
					<Icon name="arrow" size={14} />
				</button>
			</form>

			<p class="mt-group max-w-text text-c1 leading-[16px]" style="color: var(--ink-faint)">
				Message and data rates may apply. Reply STOP to unsubscribe, HELP for help. No mobile
				information is shared with third parties or affiliates for marketing or promotional
				purposes.
			</p>
		</div>

		<div class="md:col-span-5">
			<p class="chrome hair-b pb-inline" style="color: var(--ink-faint)">Carries</p>
			<ul class="mt-inline">
				{#each CARRIES as row (row.what)}
					<li class="row hair-b justify-between">
						<span class="text-c3">{row.what}</span>
						<span class="chrome" style="color: var(--ink-muted)">{row.when}</span>
					</li>
				{/each}
			</ul>

			<a class="chrome link mt-band inline-flex items-center gap-atom" href={SHOP.emailHref}>
				<Icon name="mail" size={12} />
				Email instead
			</a>
		</div>
	</div>
</section>

<style>
	.field {
		height: var(--space-ctl);
		min-width: 200px;
		flex: 1 1 200px;
		padding-inline: var(--space-inline);
		background: var(--paper-raised);
		border: 1px solid var(--hair-strong);
		border-radius: 2px;
		color: var(--ink);
		font: inherit;
		font-size: 14px;
	}
	.field::placeholder {
		color: var(--ink-faint);
	}

	.cta {
		display: inline-flex;
		align-items: center;
		gap: var(--space-inline);
		height: var(--space-ctl);
		padding-inline: var(--space-inline);
		border: 1px solid var(--hair-strong);
		border-radius: 2px;
		background: transparent;
		color: var(--ink);
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color var(--motion-fast) var(--motion-ease),
			color var(--motion-fast) var(--motion-ease);
	}
	.cta:hover {
		background: var(--ink);
		color: var(--paper);
	}

	.link {
		color: var(--ink-muted);
		text-decoration: none;
	}
	.link:hover {
		color: var(--ink);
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
