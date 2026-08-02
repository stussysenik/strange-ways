/**
 * Every route is prerendered to a directory on disk.
 *
 * Declared once at the layout so a new page under src/routes is static by
 * default; a page that ever needs a server has to say so and justify it.
 */
export const prerender = true;

/**
 * A route is a directory, not a file.
 *
 * `always` emits `build/calendar/index.html` instead of `build/calendar.html`,
 * so `strangewayscomics.com/calendar` resolves on any static host — nginx,
 * S3, GitHub Pages — without a clean-URL rewrite rule the host has to be told
 * about. The flat form only works where the host is configured to try `.html`.
 */
export const trailingSlash = 'always';
