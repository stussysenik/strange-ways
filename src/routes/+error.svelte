<script lang="ts">
	import { page } from '$app/state';
	import Mark from '$lib/Mark.svelte';
	import { PRIMARY } from '$lib/site';
</script>

<svelte:head>
	<title>{page.status} · Strange Ways</title>
</svelte:head>

<!--
	A missing route says which route is missing and lists the ones that exist.
	No apology, no illustration, no "oops".
-->
<section class="mx-auto max-w-[var(--grid-max)] px-row pt-section">
	<Mark height={64} label={null} />
	<p class="chrome tnum mt-band" style="color: var(--state)">{page.status}</p>
	<h1 class="display mt-inline text-d3">Nothing at {page.url.pathname}</h1>

	<ul class="mt-band">
		{#each PRIMARY as r (r.href)}
			<li class="row hair-b justify-between">
				<a class="text-c3 link" href={r.href}>{r.label}</a>
				<span class="chrome" style="color: var(--ink-faint)">{r.holds}</span>
			</li>
		{/each}
	</ul>
</section>

<style>
	.link {
		color: inherit;
		text-decoration: none;
	}
	.link:hover {
		color: var(--state);
	}
</style>
