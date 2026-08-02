<script lang="ts">
	import { MARK } from './mark';

	/**
	 * The wordmark.
	 *
	 * One traced path, 29 contours, rendered under fill-rule evenodd so the
	 * keyline around each letter reads as a hole rather than a second shape.
	 *
	 * `draw` runs the hand-typed CSS animation in app.css: the outline strokes
	 * itself on, then the fill arrives behind it. This works at all only because
	 * `pathLength="1"` renormalises every contour's perimeter to the same unit —
	 * without it a 29-contour path needs 29 dasharrays and a timeline, which is
	 * the JavaScript this deliberately does not have.
	 *
	 * `height` is the only size input. Width follows the mark's own ratio, so a
	 * caller cannot squash it.
	 */
	type Props = {
		/** rendered height in px; width derives from the mark's 820:360 ratio */
		height?: number;
		/** run the draw-on animation once, on mount */
		draw?: boolean;
		/** seconds the outline takes to run on */
		duration?: number;
		/** seconds before the run starts */
		delay?: number;
		/** the accessible name; the mark is the shop's name in every context but decoration */
		label?: string | null;
		class?: string;
	};

	let {
		height = 24,
		draw = false,
		duration = 2.2,
		delay = 0.1,
		label = 'Strange Ways',
		class: klass = ''
	}: Props = $props();

	const width = $derived((height * MARK.width) / MARK.height);

	/**
	 * The draw pass needs the same geometry twice — once filled, once stroked.
	 * The path data is 24 KB, so it is written once into <defs> and referenced,
	 * rather than emitted twice into the document. An id per instance keeps two
	 * marks on one page from colliding.
	 */
	const id = $props.id();
</script>

<svg
	class={klass}
	class:draw
	{width}
	{height}
	viewBox="0 0 {MARK.width} {MARK.height}"
	role={label ? 'img' : 'presentation'}
	aria-label={label ?? undefined}
	aria-hidden={label ? undefined : 'true'}
	style="--draw-duration:{duration}s; --draw-delay:{delay}s"
>
	<defs>
		<path id="mark-{id}" d={MARK.d} pathLength="1" />
	</defs>

	<use href="#mark-{id}" fill="currentColor" fill-rule="evenodd" />
	{#if draw}
		<use
			href="#mark-{id}"
			fill="none"
			stroke="currentColor"
			stroke-width="3"
			vector-effect="non-scaling-stroke"
		/>
	{/if}
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}

	/* The fill waits out most of the stroke, then arrives under it. */
	.draw use:first-of-type {
		fill-opacity: 0;
		animation: mark-fill calc(var(--draw-duration) * 0.5) var(--motion-ease) forwards;
		animation-delay: calc(var(--draw-delay) + var(--draw-duration) * 0.55);
	}

	.draw use:last-of-type {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: mark-draw var(--draw-duration) var(--motion-out) forwards;
		animation-delay: var(--draw-delay);
	}

	/* Reduced motion gets the finished state, not a faster animation. */
	@media (prefers-reduced-motion: reduce) {
		.draw use:first-of-type {
			fill-opacity: 1;
			animation: none;
		}
		.draw use:last-of-type {
			display: none;
		}
	}
</style>
