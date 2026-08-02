import { defineConfig, presetWind3, transformerDirectives } from 'unocss';
import tokens from './src/lib/tokens.json' with { type: 'json' };

/**
 * The utility layer.
 *
 * Ideology is Tachyons': a class does one thing, styles live at the call site,
 * and there is no component stylesheet to drift out of sync with the markup.
 * UnoCSS supplies the engine and the on-demand compile; the vocabulary below is
 * closed to the token scale, so `p-7` does not exist and cannot be typed by
 * accident.
 *
 * Colours resolve to CSS custom properties rather than hex. That is what makes
 * the two modes a single attribute flip on <html> instead of two compiled
 * stylesheets — see src/app.css, where tokens.json is expanded per mode.
 */

const t = tokens;
const px = (n: number) => `${n}px`;

/** space scale, named by role rather than by step — `p-row`, not `p-6` */
const space = Object.fromEntries(
	Object.entries(t.space)
		.filter(([k]) => k !== '_')
		.map(([k, v]) => [k, px(v as number)])
);

/** type scale; c* is chrome, b* is body, d* is display. Leading is paired, never guessed. */
const fontSize = Object.fromEntries(
	Object.entries(t.type.size).map(([k, v]) => [
		k,
		[px(v as number), px((t.type.leading as Record<string, number>)[k])]
	])
);

/** every colour is a variable, so a mode switch is one attribute on <html> */
const modeVar = (name: string) => `var(--${name})`;

export default defineConfig({
	presets: [presetWind3({ preflight: false })],
	transformers: [transformerDirectives()],

	theme: {
		colors: {
			paper: modeVar('paper'),
			raised: modeVar('paper-raised'),
			sunk: modeVar('paper-sunk'),
			ink: modeVar('ink'),
			muted: modeVar('ink-muted'),
			faint: modeVar('ink-faint'),
			hair: modeVar('hair'),
			'hair-strong': modeVar('hair-strong'),
			state: modeVar('state'),
			'state-hi': modeVar('state-hi'),
			plate: modeVar('plate'),
			'plate-ink': modeVar('plate-ink'),
			shade: modeVar('shade')
		},
		spacing: space,
		fontSize,
		fontFamily: {
			sans: t.type.sans,
			display: t.type.display,
			mono: t.type.mono
		},
		letterSpacing: t.track,
		borderRadius: {
			s: px(t.radius.s),
			m: px(t.radius.m),
			l: px(t.radius.l)
		},
		maxWidth: t.measure,
		duration: {
			fast: t.motion.fast,
			base: t.motion.base,
			slow: t.motion.slow,
			reel: t.motion.reel
		},
		easing: { ease: t.motion.ease, out: t.motion.out }
	},

	/**
	 * Shortcuts are the density primitives, not component styles. Each one is a
	 * measurement from CLAUDE.md's Face Law made typeable once: a 24px control,
	 * a 1px hairline, an 11px chrome label. A shortcut that described a *thing*
	 * ("card", "hero") would be a component stylesheet wearing a utility hat.
	 */
	shortcuts: {
		// a 24px row: the unit every control and list line is built from
		row: 'h-row flex items-center gap-inline',
		// a 24px control that fits a 16px glyph and an 11px label
		ctl: 'h-ctl inline-flex items-center gap-atom px-inline rounded-s select-none',
		// chrome string: 11px, caps, tracked. A noun, a value, or a command.
		chrome: 'font-mono text-c1 uppercase tracking-wide',
		'chrome-lg': 'font-mono text-c2 uppercase tracking-wide',
		// 1px hairlines, named by edge so intent is legible in the markup
		hair: 'border-hair',
		'hair-b': 'border-b border-b-hair',
		'hair-t': 'border-t border-t-hair',
		'hair-r': 'border-r border-r-hair',
		// the display voice: heavy, tight, italic — the wordmark's posture
		display: 'font-display font-black uppercase tracking-display italic leading-none',
		// page gutter, snapped to the grid margin
		gutter: 'px-row md:px-band',
		// a focusable surface states its focus; never `outline: none` alone
		focusable:
			'outline-none focus-visible:ring-2 focus-visible:ring-state-hi focus-visible:ring-offset-2 focus-visible:ring-offset-paper'
	},

	rules: [
		// vertical rhythm: snap a block to the 24px baseline grid
		[/^snap-(\d+)$/, ([, n]) => ({ 'min-height': `${Number(n) * t.grid.rhythm}px` })],
		// the 12-column magnetic grid, gutter fixed at the token value
		[
			'grid-12',
			{
				display: 'grid',
				'grid-template-columns': `repeat(${t.grid.cols}, minmax(0,1fr))`,
				gap: px(t.grid.gutter)
			}
		],
		// the film grain that carries the grunge ground without an image request
		[/^grain-(\d+)$/, ([, n]) => ({ '--grain': String(Number(n) / 1000) })]
	],

	safelist: ['grid-12']
});
