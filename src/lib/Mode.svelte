<script lang="ts">
	import { onMount } from 'svelte';

	/**
	 * The mode switch.
	 *
	 * Two modes, both real: CRT is the black ground the wordmark was drawn for,
	 * PRESS is the newsprint the comics are printed on. Neither is a "dark mode"
	 * of the other — they are two finishes of one design system, which is the
	 * thing being sold.
	 *
	 * The control shows the value it holds, not only its name: the segment that
	 * is lit *is* the current mode. No dialog, no dropdown, one click to flip.
	 */
	const MODES = [
		{ id: 'crt', label: 'CRT' },
		{ id: 'press', label: 'Press' }
	] as const;

	type Id = (typeof MODES)[number]['id'];

	let mode = $state<Id>('crt');

	onMount(() => {
		// The inline script in app.html already applied any stored mode; read it
		// back rather than deciding again, so the two cannot disagree.
		const applied = document.documentElement.dataset.mode as Id | undefined;
		mode = applied ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'press' : 'crt');
	});

	const set = (next: Id) => {
		mode = next;
		document.documentElement.dataset.mode = next;
		try {
			localStorage.setItem('sw:mode', next);
		} catch {
			/* private mode: the choice holds for this page only */
		}
	};
</script>

<div class="hair inline-flex h-ctl items-center rounded-s border p-px" role="group" aria-label="Mode">
	{#each MODES as m (m.id)}
		<button
			type="button"
			class="chrome h-[20px] rounded-[1px] px-inline transition-colors duration-fast"
			class:on={mode === m.id}
			aria-pressed={mode === m.id}
			onclick={() => set(m.id)}
		>
			{m.label}
		</button>
	{/each}
</div>

<style>
	button {
		color: var(--ink-muted);
		background: transparent;
		cursor: pointer;
	}
	button:hover {
		color: var(--ink);
	}
	button.on {
		color: var(--paper);
		background: var(--ink);
	}
</style>
