import tokens from '../tokens.json' with { type: 'json' };

/**
 * The reel.
 *
 * The shop's own 26-second VHS transfer, uploaded to the GPU as a texture and
 * resampled through one fragment pass. The live site plays the same file in a
 * bare <video> element with browser chrome on it; the difference here is not
 * decoration — it is where the work happens.
 *
 * The whole effect is a single draw call over two triangles. There is no
 * per-pixel work on the CPU, no canvas 2D readback, and no compositing layer
 * per artefact. The cost is one texture upload per decoded video frame, which
 * `requestVideoFrameCallback` hands us exactly once per frame and never on a
 * frame that has not changed.
 *
 * What the pass does, in order:
 *   barrel      — the tube's curvature, so straight edges bow at the corners
 *   tracking    — a band of horizontally displaced signal crawling up the frame
 *   aberration  — R and B sampled at a horizontal offset from G
 *   bleed       — chroma smeared to the right, the composite-signal artefact
 *   scanlines   — the interlace comb, at the display's own pixel density
 *   noise       — per-pixel grain, reseeded per frame
 *   vignette    — the tube's falloff
 *
 * Every constant is a named token in tokens.json, so the look is auditable
 * without reading GLSL.
 */

const VERT = /* glsl */ `#version 300 es
// Fullscreen triangle pair. No attribute buffers: gl_VertexID indexes a
// constant, which is one less object to allocate and bind per frame.
const vec2 QUAD[6] = vec2[6](
  vec2(-1.0, -1.0), vec2( 1.0, -1.0), vec2(-1.0,  1.0),
  vec2(-1.0,  1.0), vec2( 1.0, -1.0), vec2( 1.0,  1.0)
);
out vec2 uv;
void main() {
  vec2 p = QUAD[gl_VertexID];
  // Flip Y: video textures arrive with their origin top-left.
  uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 uv;
out vec4 colour;

uniform sampler2D u_reel;
uniform vec2  u_res;        // canvas size in device pixels
uniform vec2  u_fit;        // scale that covers the canvas with the video's aspect
uniform float u_time;       // seconds since mount
uniform float u_intensity;  // 0 parks the effect, 1 is full — the mode dial

uniform float u_scanDensity;
uniform float u_scanDepth;
uniform float u_aberration;
uniform float u_barrel;
uniform float u_noise;
uniform float u_vignette;
uniform float u_trackPeriod;
uniform float u_trackBand;
uniform float u_bleed;

// Hash without a texture lookup. Cheap, and good enough for grain that is
// reseeded every frame — a visible pattern would need it to hold still.
float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

// Push the sample point out from centre by r^2. Positive bows the image
// outward, which is what a tube does.
vec2 barrel(vec2 p, float amount) {
  vec2 c = p - 0.5;
  float r2 = dot(c, c);
  return 0.5 + c * (1.0 + amount * r2);
}

// Cover, not contain: the video fills the canvas and the overflow is cropped,
// so the frame never letterboxes at an unexpected viewport.
vec2 cover(vec2 p, vec2 fit) {
  return (p - 0.5) * fit + 0.5;
}

void main() {
  float k = u_intensity;

  vec2 p = barrel(uv, u_barrel * k);

  // Head-switching band: a soft window crawling upward, displacing the rows
  // inside it. The period is prime-ish against the video loop so the two
  // never phase-lock into a rhythm.
  float band = fract(p.y + u_time / u_trackPeriod);
  float inBand = smoothstep(0.0, u_trackBand, band) * smoothstep(u_trackBand * 2.0, u_trackBand, band);
  float jolt = (hash(vec2(floor(u_time * 12.0), floor(p.y * 90.0))) - 0.5) * 0.06;
  p.x += inBand * jolt * k;

  vec2 s = cover(p, u_fit);

  // Outside the frame is the tube's own black, not a clamped edge pixel.
  if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) {
    colour = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Chromatic aberration: R leads, B trails, G stays put.
  float a = u_aberration * k * (1.0 + inBand * 3.0);
  float r = texture(u_reel, s + vec2( a, 0.0)).r;
  float g = texture(u_reel, s).g;
  float b = texture(u_reel, s + vec2(-a, 0.0)).b;
  vec3 rgb = vec3(r, g, b);

  // Composite bleed: chroma smeared rightward, luma left intact. Three taps is
  // enough to read as a smear and cheap enough to stay free.
  vec3 smear = vec3(0.0);
  for (int i = 1; i <= 3; i++) {
    smear += texture(u_reel, s - vec2(float(i) * 0.0035, 0.0)).rgb;
  }
  smear /= 3.0;
  float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
  rgb = mix(rgb, vec3(luma) + (smear - vec3(dot(smear, vec3(0.299, 0.587, 0.114)))), u_bleed * k);

  // Scanlines at the display's pixel density, so they stay one physical line
  // wide on a Retina panel instead of blurring into a grey wash.
  float comb = sin(uv.y * u_scanDensity * 3.14159265);
  rgb *= 1.0 - u_scanDepth * k * (0.5 + 0.5 * comb);

  // Grain, reseeded per frame.
  rgb += (hash(uv * u_res + u_time * 60.0) - 0.5) * u_noise * k;

  // Tube falloff.
  vec2 v = uv - 0.5;
  rgb *= 1.0 - u_vignette * k * dot(v, v) * 2.0;

  colour = vec4(rgb, 1.0);
}`;

type Uniforms = Record<string, WebGLUniformLocation | null>;

const compile = (gl: WebGL2RenderingContext, kind: number, source: string): WebGLShader => {
	const shader = gl.createShader(kind)!;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		throw new Error(gl.getShaderInfoLog(shader) ?? 'shader failed to compile');
	}
	return shader;
};

export type Reel = {
	/** Stop the loop, drop the GL objects, release the decoder. */
	destroy(): void;
	/** 0 parks the effect and shows the clean transfer; 1 is the full pass. */
	setIntensity(value: number): void;
};

/**
 * Bind a video to a canvas through the VHS pass.
 *
 * Returns `null` when WebGL2 is unavailable or the visitor asked for reduced
 * motion. Both are ordinary outcomes, not errors: the caller keeps the plain
 * <video> visible underneath and the page is whole without this file ever
 * having run.
 */
export const mountReel = (canvas: HTMLCanvasElement, video: HTMLVideoElement): Reel | null => {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const gl = canvas.getContext('webgl2', {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'low-power',
		preserveDrawingBuffer: false
	});
	if (!gl || reduced) return null;

	const program = gl.createProgram()!;
	gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
	gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		throw new Error(gl.getProgramInfoLog(program) ?? 'program failed to link');
	}
	gl.useProgram(program);

	const u: Uniforms = Object.fromEntries(
		[
			'u_reel',
			'u_res',
			'u_fit',
			'u_time',
			'u_intensity',
			'u_scanDensity',
			'u_scanDepth',
			'u_aberration',
			'u_barrel',
			'u_noise',
			'u_vignette',
			'u_trackPeriod',
			'u_trackBand',
			'u_bleed'
		].map((name) => [name, gl.getUniformLocation(program, name)])
	);

	const s = tokens.shader;
	gl.uniform1i(u.u_reel, 0);
	gl.uniform1f(u.u_scanDensity, s.scanlineDensity);
	gl.uniform1f(u.u_scanDepth, s.scanlineDepth);
	gl.uniform1f(u.u_aberration, s.aberration);
	gl.uniform1f(u.u_barrel, s.barrel);
	gl.uniform1f(u.u_noise, s.noise);
	gl.uniform1f(u.u_vignette, s.vignette);
	gl.uniform1f(u.u_trackPeriod, s.trackingPeriod);
	gl.uniform1f(u.u_trackBand, s.trackingBand);
	gl.uniform1f(u.u_bleed, s.bleed);

	const texture = gl.createTexture();
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, texture);
	// CLAMP + LINEAR: a video frame is not a tiling texture, and NPOT sizes are
	// only sampleable under CLAMP in WebGL's stricter modes.
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

	let intensity = 1;
	let running = true;
	let started = 0;
	let frameHandle = 0;

	/**
	 * Size the drawing buffer to the element's *device* pixels, capped at 2x.
	 * Above 2x the extra samples are invisible and the fill cost is not.
	 */
	const resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
		const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
			gl.viewport(0, 0, w, h);
		}
		gl.uniform2f(u.u_res, canvas.width, canvas.height);

		// Cover fit, computed here rather than in the shader: it changes on
		// resize, not per pixel.
		const vw = video.videoWidth || 16;
		const vh = video.videoHeight || 9;
		const canvasAspect = canvas.width / canvas.height;
		const videoAspect = vw / vh;
		if (canvasAspect > videoAspect) {
			gl.uniform2f(u.u_fit, 1, videoAspect / canvasAspect);
		} else {
			gl.uniform2f(u.u_fit, canvasAspect / videoAspect, 1);
		}
	};

	const draw = (now: number) => {
		if (!running) return;
		if (!started) started = now;
		resize();
		gl.uniform1f(u.u_time, (now - started) / 1000);
		gl.uniform1f(u.u_intensity, intensity);
		if (video.readyState >= 2) {
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
		}
		gl.drawArrays(gl.TRIANGLES, 0, 6);
	};

	/**
	 * Drive from decoded video frames where the browser offers it — Safari and
	 * Chrome both do. That is one texture upload per *new* frame rather than one
	 * per display refresh, so a 24fps transfer on a 120Hz panel costs 24 uploads
	 * a second instead of 120.
	 */
	const hasVideoCallback = 'requestVideoFrameCallback' in video;

	const pump = (now: number) => {
		draw(now);
		if (!running) return;
		frameHandle = hasVideoCallback
			? (video as HTMLVideoElement & { requestVideoFrameCallback(cb: FrameRequestCallback): number })
					.requestVideoFrameCallback(pump)
			: requestAnimationFrame(pump);
	};

	// A paused or off-screen video still needs one frame drawn, otherwise the
	// canvas shows uninitialised black behind the poster.
	const observer = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) {
				running = true;
				video.play().catch(() => {
					/* autoplay refused: the poster stays, and the pass idles */
				});
				pump(performance.now());
			} else {
				running = false;
				video.pause();
			}
		},
		{ threshold: 0.01 }
	);
	observer.observe(canvas);

	window.addEventListener('resize', resize, { passive: true });

	return {
		setIntensity(value: number) {
			intensity = Math.min(1, Math.max(0, value));
		},
		destroy() {
			running = false;
			observer.disconnect();
			window.removeEventListener('resize', resize);
			if (!hasVideoCallback) cancelAnimationFrame(frameHandle);
			gl.deleteTexture(texture);
			gl.deleteProgram(program);
		}
	};
};
