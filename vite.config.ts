import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';

/**
 * Static site generation.
 *
 * `adapter-static` walks every prerenderable route at build time and writes
 * `build/<route>/index.html`. That is what makes `strangewayscomics.com/calendar`
 * a URL a server hands back without running JavaScript — the requirement the old
 * site's `#faqs` anchors and `/new-page94550e52` slugs both fail.
 *
 * No SPA `fallback`: a typo'd path must 404 rather than render the shell and
 * look alive.
 *
 * The same `build/` directory is the input to the Tauri shells, so web and
 * native ship identical bytes.
 */
export default defineConfig({
	plugins: [
		// UnoCSS runs first so class names inside .svelte templates are scanned
		// in the same pass that compiles them.
		UnoCSS(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				precompress: false,
				strict: true
			}),
			prerender: {
				// A link to a route that does not exist is a build failure, not a
				// runtime 404 someone finds in production.
				handleHttpError: 'fail'
			}
		})
	],
	build: {
		// The shader and the mode switch are the entire client bundle. If this
		// number climbs, something started shipping a framework to the browser.
		chunkSizeWarningLimit: 64
	}
});
