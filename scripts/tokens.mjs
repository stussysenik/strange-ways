/**
 * tokens.json → src/tokens.css
 *
 * The two modes are the same stylesheet with a different set of custom
 * properties, so a mode switch is one attribute on <html> and never a second
 * compiled stylesheet. This generator exists so tokens.json stays the only
 * place a colour is written down; hand-maintaining the CSS beside it would be
 * two homes for one fact, and two homes disagree within a week.
 *
 * Runs from `prebuild` and `predev`. The file it writes is generated output —
 * edit tokens.json, never src/tokens.css.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const tokens = JSON.parse(readFileSync(root + 'src/lib/tokens.json', 'utf8'));

/** `_` keys are notes to the reader, not values. */
const values = (obj) => Object.entries(obj).filter(([k]) => k !== '_');

const block = (mode) =>
	values(tokens.mode[mode])
		.filter(([k]) => k !== 'scheme')
		.map(([k, v]) => `\t--${k}: ${v};`)
		.join('\n') + `\n\tcolor-scheme: ${tokens.mode[mode].scheme};`;

const scale = () =>
	[
		...values(tokens.space).map(([k, v]) => `\t--space-${k}: ${v}px;`),
		...values(tokens.motion).map(([k, v]) => `\t--motion-${k}: ${v};`),
		...values(tokens.track).map(([k, v]) => `\t--track-${k}: ${v};`),
		`\t--grid-cols: ${tokens.grid.cols};`,
		`\t--grid-gutter: ${tokens.grid.gutter}px;`,
		`\t--grid-rhythm: ${tokens.grid.rhythm}px;`,
		`\t--grid-max: ${tokens.grid.max}px;`,
		`\t--grid-margin: ${tokens.grid.margin}px;`,
		`\t--font-sans: ${tokens.type.sans};`,
		`\t--font-display: ${tokens.type.display};`,
		`\t--font-mono: ${tokens.type.mono};`
	].join('\n');

const css = `/* GENERATED from src/lib/tokens.json by scripts/tokens.mjs — do not edit. */

:root {
${scale()}
}

/* CRT — black ground, white line art. The wordmark's own scheme, and the default. */
:root,
[data-mode='crt'] {
${block('crt')}
}

/* PRESS — newsprint. The page the comics are printed on. */
[data-mode='press'] {
${block('press')}
}

/* A visitor who has never touched the switch gets the mode their system asks for. */
@media (prefers-color-scheme: light) {
\t:root:not([data-mode]) {
${block('press')}
\t}
}
`;

writeFileSync(root + 'src/tokens.css', css);
console.log(`tokens.css  ${css.split('\n').length} lines  ${values(tokens.mode).length} modes`);
