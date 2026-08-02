<script lang="ts">
	import { onMount } from 'svelte';
	import { standing, type Standing } from './site';

	/**
	 * Is the shop open, right now.
	 *
	 * The live site states `OPEN TUESDAYS THROUGH SUNDAYS 12:00 PM - 7:00 PM`,
	 * which is true and unhelpful at 3am. This is the same fact as a value that
	 * changes: `OPEN · CLOSES 7:00 PM`, computed against Greensboro's clock, not
	 * the visitor's.
	 *
	 * Prerendered HTML cannot know the time, so the server renders the hours line
	 * and the client replaces it on mount. That ordering matters: the static
	 * fallback is a true sentence, never a placeholder or a spinner.
	 */
	type Props = { class?: string };
	let { class: klass = '' }: Props = $props();

	let now = $state<Standing | null>(null);

	onMount(() => {
		const tick = () => (now = standing(new Date()));
		tick();
		// The value can only change on the hour. A minute's granularity is well
		// inside that and costs one function call a minute.
		const timer = setInterval(tick, 60_000);
		return () => clearInterval(timer);
	});
</script>

<span class="chrome inline-flex items-center gap-atom {klass}">
	<span
		class="dot h-atom w-atom rounded-full"
		class:live={now?.open}
		class:dark={now !== null && !now.open}
		aria-hidden="true"
	></span>
	{#if now}
		{now.label}
	{:else}
		Tue – Sun · 12:00 – 19:00
	{/if}
</span>

<style>
	/* Colour marks state and nothing else: lit while the door is open. */
	.dot {
		background: var(--ink-faint);
		transition: background-color var(--motion-base) var(--motion-ease);
	}
	.dot.live {
		background: var(--state);
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--state) 22%, transparent);
	}
	.dot.dark {
		background: var(--ink-faint);
	}
</style>
