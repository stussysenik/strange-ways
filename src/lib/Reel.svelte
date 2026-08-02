<script lang="ts">
	import { onMount } from 'svelte';
	import { mountReel, type Reel } from './gl/vhs';

	/**
	 * The reel.
	 *
	 * A <video> and a <canvas> stacked. The video is the source of truth and the
	 * decoder; the canvas is where the GPU pass lands. If WebGL2 is missing or
	 * the visitor asked for reduced motion, the canvas stays empty and
	 * transparent and the video below it is simply the page — the surface is
	 * whole either way, which is why the video is not hidden by a class the
	 * shader has to remove.
	 *
	 * Autoplay is muted and inline; both are required for it to start at all on
	 * iOS. Nothing here assumes it succeeded.
	 */
	type Props = {
		src: string;
		poster: string;
		/** 0 parks the pass and shows the clean transfer; 1 is the full VHS look */
		intensity?: number;
		class?: string;
	};

	let { src, poster, intensity = 1, class: klass = '' }: Props = $props();

	let video: HTMLVideoElement;
	let canvas: HTMLCanvasElement;
	let reel: Reel | null = null;
	let live = $state(false);

	onMount(() => {
		reel = mountReel(canvas, video);
		live = reel !== null;
		return () => reel?.destroy();
	});

	$effect(() => {
		reel?.setIntensity(intensity);
	});
</script>

<div class="relative overflow-hidden bg-sunk {klass}">
	<video
		bind:this={video}
		{src}
		{poster}
		class="h-full w-full object-cover"
		class:invisible={live}
		muted
		loop
		playsinline
		autoplay
		preload="metadata"
		aria-label="Strange Ways, on tape"
	></video>

	<canvas
		bind:this={canvas}
		class="pointer-events-none absolute inset-0 h-full w-full"
		aria-hidden="true"
	></canvas>

	<!--
		The tracking bar.

		A CSS-only head-switching artefact riding over the pass. It is here rather
		than in the shader because it must also appear on the fallback path, where
		there is no shader — the artefact belongs to the surface, not to WebGL.
		Transforms only: this composites and never lays out.
	-->
	<div class="tracking pointer-events-none absolute inset-x-0 h-16" aria-hidden="true"></div>
</div>

<style>
	.tracking {
		top: 0;
		background: linear-gradient(
			to bottom,
			transparent,
			color-mix(in srgb, var(--ink) 6%, transparent) 35%,
			color-mix(in srgb, var(--state-hi) 10%, transparent) 50%,
			color-mix(in srgb, var(--ink) 6%, transparent) 65%,
			transparent
		);
		mix-blend-mode: screen;
		animation: tracking 7s linear infinite;
		will-change: transform;
	}

	@media (prefers-reduced-motion: reduce) {
		.tracking {
			display: none;
		}
	}
</style>
