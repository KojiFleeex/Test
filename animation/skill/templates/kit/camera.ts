// camera.ts — camera + transition helpers v2, measured on 7 reference shorts (animation/analysis/motion.md).
// Drop-in for story.ts (same Cam shape as the bridge template). Rules in one line each:
// - The camera is never still: ~2-3 % hold frames, ~22 % slow drift, ~75 % visible moves. Every hold creeps (pushIn 0.3 %/f).
// - ~8 small moves per 10 s (peak median 21 px/f at 720p, p90 57), path ~600-700 px; fast moves are SHORTER, not farther.
// - Mix move shapes: ~40 % ease-out "nudge", ~40 % ease-in, ~20 % symmetric smootherstep. Peak sits mid-move, wide shoulders.
// - Whips ~1/min, mostly VERTICAL tilts, 7-18 f, 55-100 px/f peak, 30-60 px motion blur, hide the cut in the peak frame.
// - Impact kicks flip sign every frame, decay x0.7/f, 4-7 f, A 5-15 px, + roll 0.35° + zoom pulse 0.6 %.
// - Roll 2-4° (not 4-5°), never permanent dutch; 10-40° only for one big fall/storm beat.
// - Transitions: crossfade 6 f default (4-11), centred within +-2 f of the narrator's sentence start; hard cuts for
//   reactions / punch; storm lightning = 2 f on, 1 f off, 2 f on (+30-40 luma, blue-white). No fade from black, no logo.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoother = (x: number) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOutExpo = (x: number) => { x = clamp01(x); return (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)); };
/** ease-out "nudge": attack ~1/3 of release (measured 40 % of moves) */
export const easeOutSoft = (x: number) => { x = clamp01(x); return 1 - Math.pow(1 - x, 2.2); };
/** ease-in "lean": slow start, fast arrival (measured 40 % of moves; good into a cut or a whip) */
export const easeInSoft = (x: number) => { x = clamp01(x); return Math.pow(x, 2.2); };
export const EASES = { smoother, easeOutExpo, easeOutSoft, easeInSoft } as const;

const mixV = (a: V3, b: V3, t: number) => a.map((v, i) => lerp(v, b[i], t)) as V3;
export const mixCam = (A: Cam, B: Cam, t: number): Cam => ({ pos: mixV(A.pos, B.pos, t), look: mixV(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll, B.roll, t) });

/** move between two framings over T frames. T: 18-40 for normal (<25 px/f), 14 for fast nudges. */
export const move = (A: Cam, B: Cam, f: number, T: number, ease: (x: number) => number = smoother): Cam => mixCam(A, B, ease(f / T));

/** never-static hold: zoom creep via fov. r 0.002-0.006 (median 0.003), punch words 0.006-0.012; r<0 = pull-out (15 %). */
export const pushIn = (C: Cam, f: number, r = 0.003): Cam => ({ ...C, fov: C.fov / Math.pow(1 + r, Math.max(0, f)) });

/** punch-word ramp: creep at r, raised to `punch` for n frames starting at fp (soft 6 f edges) */
export const pushPunch = (C: Cam, f: number, r: number, fp: number, punch = 0.009, n = 24): Cam => {
  let s = 0;
  for (let i = 0; i < f; i++) { const k = i - fp, w = k < 0 || k >= n ? 0 : Math.min(1, (k + 0.5) / 6, (n - k - 0.5) / 6); s += Math.log(1 + r + (punch - r) * w); }
  return { ...C, fov: C.fov / Math.exp(s) };
};

/** screen-space impact kick (convert px@720p to your offset units with px720 * (outputHeight / 1280)). */
export const flipKick = (f: number, f0: number, A = 8, decay = 0.7, len = 7) => {
  const k = f - f0;
  if (k < 0 || k >= len) return { dx: 0, dy: 0, roll: 0, zoom: 0 };
  const d = Math.pow(decay, k), s = k % 2 === 0 ? 1 : -1;
  return { dx: s * A * d, dy: -s * A * 0.4 * d, roll: s * 0.35 * d, zoom: 0.006 * s * d };
};
/** sum of all kicks at frame f; KICKS = [[frame, amplitude px@720p], ...] */
export const kicksAt = (f: number, kicks: [number, number][]) => kicks.reduce((o, [f0, A]) => {
  const k = flipKick(f, f0, A); return { dx: o.dx + k.dx, dy: o.dy + k.dy, roll: o.roll + k.roll, zoom: o.zoom + k.zoom };
}, { dx: 0, dy: 0, roll: 0, zoom: 0 });

/** vehicle rumble (train/cart/ship engine): groups of 5-8 f with pauses, horizontal +-amp px */
export const rumble = (f: number, amp = 12, seed = 1) => {
  const grp = Math.floor(f / 7), on = Math.sin(grp * 12.9898 + seed) > -0.2;
  return on ? { dx: (f % 2 ? 1 : -1) * amp * (0.5 + 0.5 * Math.abs(Math.sin(f * 3.1 + seed))), dy: 0 } : { dx: 0, dy: 0 };
};

/** vertical whip: returns eased progress (0..1) and motion-blur length (px@720p) for the post pass. Cut at the peak (f = T/2). */
export const whip = (f: number, T = 12, peak = 70) => {
  const u = smoother(f / T), v = (smoother((f + 1) / T) - smoother(f / T)) * T / 1.875; // v = 1 at the peak
  return { u, blur: clamp01(v) * peak * 0.6, cutHere: Math.round(T / 2) === f };
};

/** crossfade alpha for incoming shot B; default 6 f (4-11). Keep BOTH cameras moving through the blend. */
export const xfade = (f: number, fStart: number, len = 6) => clamp01((f - fStart + 0.5) / len);
/** place a crossfade so its middle lands on a word start (seconds) */
export const xfadeOnWord = (wordStart: number, fps = 30, len = 6) => Math.round(wordStart * fps - len / 2);

/** storm lightning luma add: 2 on, 1 off, 2 on; returns 0..1 (scale to +30..40 luma, tint #dfe6ff) */
export const lightning = (f: number, f0: number) => { const k = f - f0; return k === 0 || k === 1 || k === 3 || k === 4 ? (k < 2 ? 1 : 0.7) : 0; };

/** fly-through / crane zoom reveal: 40-70 f, fov scale 0.8-2.5x, smoother */
export const craneZoom = (C: Cam, f: number, T = 55, scale = 1.8): Cam => ({ ...C, fov: C.fov / lerp(1, scale, smoother(f / T)) });
