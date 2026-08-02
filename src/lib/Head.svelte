<script lang="ts">
	import { SHOP } from './site';

	/**
	 * The page title row.
	 *
	 * Structure answering the questions prose used to answer: *what is this* is
	 * the name in the title row, *what is behind it* is the one-line holds
	 * value beneath. Both come from the route registry, so a page cannot title
	 * itself something the nav does not call it.
	 *
	 * The row is the same 24px chrome line on every page, and the display line
	 * is the only editorial size above it. That repetition is the point: a
	 * visitor learns the shape once.
	 */
	type Props = {
		/** the noun, as the nav says it */
		title: string;
		/** the one-line answer to "what is behind this link" */
		holds: string;
		/** the browser tab title; falls back to the noun */
		document?: string;
	};

	let { title, holds, document: doc }: Props = $props();
</script>

<svelte:head>
	<title>{doc ?? title} · {SHOP.short}</title>
	<meta name="description" content={holds} />
</svelte:head>

<header class="hair-b mx-auto max-w-[var(--grid-max)] px-row pb-band pt-section">
	<p class="chrome" style="color: var(--ink-faint)">{holds}</p>
	<h1 class="display display-lg mt-group text-d3 md:text-d4">{title}</h1>
</header>
