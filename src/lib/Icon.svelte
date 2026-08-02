<script lang="ts" module>
	/**
	 * The icon set.
	 *
	 * Closed vocabulary, hand-typed on a 16px box with a 1.5px stroke so a glyph
	 * sits on the same optical weight as 11px chrome type beside it. Adding a
	 * name here is a decision; there is no dynamic import and no icon font.
	 *
	 * Every icon appears beside a text label. An icon alone is a puzzle the
	 * visitor has to learn — a 24px row fits a 16px glyph and an 11px noun, so
	 * legibility costs no density.
	 */
	export const GLYPHS = {
		phone: 'M4 3h3l1.5 4L6.8 8.2a9 9 0 0 0 4 4L12 10.5 16 12v3a1 1 0 0 1-1.1 1A12.5 12.5 0 0 1 3 4.1 1 1 0 0 1 4 3Z',
		mail: 'M2.5 4.5h13v10h-13zM2.5 5.5 9 10.5l6.5-5',
		pin: 'M9 16.5S3.5 11.6 3.5 7.8a5.5 5.5 0 1 1 11 0C14.5 11.6 9 16.5 9 16.5ZM9 9.8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
		clock: 'M9 16.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM9 4.8V9l3 1.8',
		grid: 'M2.5 2.5h13v13h-13zM7 2.5v13M11.5 2.5v13M2.5 7h13M2.5 11.5h13',
		instagram:
			'M5.5 2.5h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3ZM9 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12.9 5.1h.01',
		arrow: 'M3.5 9h11M10 4.5 14.5 9 10 13.5',
		tape: 'M2.5 4.5h13v9h-13zM5.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12.5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
		bolt: 'M10.5 1.5 3.5 10h4l-1 6.5L14.5 8h-4l1-6.5Z'
	} as const;

	export type GlyphName = keyof typeof GLYPHS;
</script>

<script lang="ts">
	type Props = { name: GlyphName; size?: number; class?: string };
	let { name, size = 16, class: klass = '' }: Props = $props();
</script>

<svg
	class="shrink-0 {klass}"
	width={size}
	height={size}
	viewBox="0 0 18 18"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<path d={GLYPHS[name]} />
</svg>
