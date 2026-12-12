// ===== camrig: deterministic camera-motion library for the shorts pipeline =====
// Every function here is PURE: a rig is built once (rig = push({...})) and then evaluated as rig(T) -> state.
// No hidden state between frames, so any frame can be rendered at any time t, in any order.
//
// Calibrated against 5 reference shorts (30 fps, optical-flow measurements, see agentK/REPORT.md):
//   * camera moves in 97-99 % of frames; in "holds" the image still creeps (median 6.5 % frame-width/s,
//     mostly push-in: median zoom +4 %/s, IQR 2.3-8.3 %/s; 72 % of holds push in, 22 % pull out)
//   * discrete moves have a sine-shaped velocity bump that peaks at ~45 % of the move (slightly front-loaded)
//     -> ease.move = skewed sine in-out (peak .45). Cubic/quint in-out are too "snappy", linear is too flat.
//   * medium moves: ~1.0 s (29 frames), peak ~130 %W/s;  fly/whip moves: ~0.6 s (18 frames), peak ~300 %W/s,
//     total zoom ~ x2.5-3.5 or a ~80 %W shift
//   * crossfades: motion continues on BOTH sides in 97 % of dissolves -> rigs never stop (see `drift`)
//   * high-frequency jitter (>2 Hz) is ~0.1 %W (≈0.03°) i.e. essentially none: "handheld" is a slow float
//   * impact shakes: ~1.5-3 %W peak (≈0.35-0.6° at fov 40 portrait), decay τ ≈ 0.2-0.5 s
//
// Phase-2 measurements (p2/camera/CAMERA_SPEC.md; same LK/LSD method on refs AND our v2, captions masked):
//   * LENS: vanishing-point focal estimate (validated on our v2: measured 39.2° vs true 34-46°) gives refs
//     vertical fov ≈ 73-85° (median ~78°, IQR 60-95°) -> wide lens close to the subject. Ours: 39°. => LENS / DEFAULTS.fov
//   * camera height: in MCU/CU the horizon passes through the character's eyes/nose (camera AT eye height, tilted
//     down ~15° so the eyes sit at ~30 % from the top). Wide shots: higher, looking down (p10 pitch -19..-36°). => frameChar
//   * dissolves: alpha per frame (aligned at .5): .05 .12 .23 .36 .50 .64 .77 .88 .94 .98 -> smootherstep over 13 frames
//     (RMSE .004). Ours: 6-frame cubic, .03 .17 .47 .75 .95 (2x too steep). => dissolveAlpha
//   * real hard cuts are rare (≈0.6/min); impacts are a 2-frame flash (+30 % luma, τ≈3 frames) + shake INSIDE a running
//     shot, not a cut. => flash
//   * per-shot screen speed median 19 %W/s (IQR 9-31), p95 peak 106 %W/s; 12 % of frames >100 %W/s. Ours 7.7 / 15 / 2.5 %.
//   * close-ups move: push ≈ +13 %/s plus tilt/arc (background parallax ratio .8-1.0; ours .2 = flat telephoto push).
//
// State object (all rigs return this):  { pos:[x,y,z], look:[x,y,z], fov:deg, roll:rad, yaw:rad, pitch:rad }
//   yaw/pitch are camera-local angular offsets applied after lookAt (used by handheld / shake / whip).
// Vectors may be passed as [x,y,z] arrays or {x,y,z} objects (e.g. THREE.Vector3).

const PI = Math.PI;
const DEG = PI / 180;

// ---------------------------------------------------------------- small vector helpers (arrays)
/** @param {number[]|{x:number,y:number,z:number}} v @returns {number[]} */
export const vec = v => Array.isArray(v) ? [v[0], v[1], v[2]] : [v.x, v.y, v.z];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const len3 = a => Math.hypot(a[0], a[1], a[2]);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- easing
/**
 * Easing curves k∈[0,1] -> [0,1].
 * `move` is the calibrated default: velocity is a sine bump peaking at 45 % of the move (measured mean peak .45,
 * sine profile RMSE .19 vs .35 cubic, .41 linear).
 */
export const ease = {
  linear: k => k,
  /** Sine in-out (symmetric). */
  inOutSine: k => .5 - .5 * Math.cos(PI * k),
  /** Cubic in-out (snappier, for graphic/UI-like moves only). */
  inOutCubic: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  outCubic: k => 1 - Math.pow(1 - k, 3),
  inCubic: k => k * k * k,
  outSine: k => Math.sin(PI / 2 * k),
  inSine: k => 1 - Math.cos(PI / 2 * k),
  /** Expo out: for landing a whip (all energy at the start). */
  outExpo: k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k),
  inExpo: k => k <= 0 ? 0 : Math.pow(2, 10 * k - 10),
  /**
   * Skewed sine in-out: velocity ∝ sin, peaking at fraction `a` of the move; C1-continuous, zero velocity at ends.
   * @param {number} a peak position (0<a<1). .5 == inOutSine.
   */
  skew: a => k => { k = clamp(k); return k < a ? a * (1 - Math.cos(PI * k / (2 * a))) : a + (1 - a) * Math.cos(PI * (1 - k) / (2 * (1 - a))); },
};
/** Smootherstep (quintic): the refs' dissolve alpha shape. */
ease.smoother = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Calibrated default for all moves (peak velocity at 45 %). */
ease.move = ease.skew(.45);
/** Fly-through / whip default: same shape, slightly more front-loaded (fast fly moves peak at .30-.46). */
ease.fly = ease.skew(.4);

const E = e => typeof e === 'function' ? e : (ease[e] || ease.move);

// ---------------------------------------------------------------- measured defaults
/** Recommended defaults (seconds, fractions, degrees) derived from the reference measurements. */
export const DEFAULTS = {
  fps: 30,
  driftRate: .04,        // continuous push-in: image scale +4 %/s (median of holds). Use .02 calm, .08 energetic.
  moveDur: 1.0,          // medium move (push / orbit step / crane): 29 frames median
  flyDur: .6,            // fly-through / whip between areas: 18 frames median (IQR 12-29)
  longMoveDur: 3.0,      // slow establishing glide (hold-length push), holds last 0.9-2 s between moves
  fadeFrames: 6,         // pipeline crossfade; refs dissolve core ≈ 7-10 frames and keep moving through it
  handheld: { amp: .22 * DEG, freq: .35, pos: 0, roll: .5, seed: 1 },   // slow float, no >2 Hz jitter (.12° at fov 40 -> .22° at fov 72: same %W)
  shake: { amp: .85 * DEG, decay: .22, freq: 11, pos: 0 },              // impact: ~2 %W peak at fov 72 (was .45° @ fov 40), τ≈.22 s
  // ---- phase 2 ----
  fov: 72,               // default vertical fov (deg) for every rig that is not given one (refs ≈ 73-85°, ours was 34-40°)
  aspect: 9 / 16,        // portrait
  dissolveFrames: 13,    // smootherstep length that reproduces the refs' alpha-per-frame (visible blend ≈ 9 frames)
  preroll: .3,           // start discrete moves this many seconds BEFORE the shot (delay:-preroll) -> shot opens in motion
  eyeY: .3,              // eyes at 30 % from the top of frame (refs 22-35 %)
  flash: { peak: .3, hold: 2 / 30, tau: 3 / 30 },                       // impact flash: +30 % luma for 2 frames, τ 3 frames
};

// ---------------------------------------------------------------- deterministic noise
const hash1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/**
 * Smooth 1-D gradient noise in [-1,1] (quintic fade). Pure function of (x, seed).
 * @param {number} x @param {number} [seed=0]
 */
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i;
  const g0 = hash1(i + seed * 101.3) * 2 - 1, g1 = hash1(i + 1 + seed * 101.3) * 2 - 1;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return 2 * lerp(g0 * f, g1 * (f - 1), u);
}
/** Fractal (3-octave) smooth noise, normalised so |peak| ≈ 1 over ~30 s (rms ≈ .4). */
export const fbm1 = (x, seed = 0) => (noise1(x, seed) + .5 * noise1(x * 2.13 + 17.1, seed + 3) + .25 * noise1(x * 4.37 + 41.7, seed + 7)) * 1.4;

// ---------------------------------------------------------------- state helpers
/**
 * Make a camera state.
 * @param {number[]|object} pos @param {number[]|object} look @param {number} [fov=DEFAULTS.fov] @param {number} [roll=0]
 * @returns {{pos:number[],look:number[],fov:number,roll:number,yaw:number,pitch:number}}
 */
export const state = (pos, look, fov = DEFAULTS.fov, roll = 0) => ({ pos: vec(pos), look: vec(look), fov, roll, yaw: 0, pitch: 0 });

/** Linear blend of two states (k∈[0,1]). */
export function mix(a, b, k) {
  return { pos: lerp3(a.pos, b.pos, k), look: lerp3(a.look, b.look, k), fov: lerp(a.fov, b.fov, k),
    roll: lerp(a.roll || 0, b.roll || 0, k), yaw: lerp(a.yaw || 0, b.yaw || 0, k), pitch: lerp(a.pitch || 0, b.pitch || 0, k) };
}

/**
 * Add an offset (from handheld / shake / whip) to a state. Returns a new state.
 * @param {object} s state @param {{pos?:number[],look?:number[],yaw?:number,pitch?:number,roll?:number,fov?:number}} o
 */
export function offset(s, o) {
  return { pos: o.pos ? add3(s.pos, o.pos) : s.pos, look: o.look ? add3(s.look, o.look) : s.look,
    fov: s.fov + (o.fov || 0), roll: (s.roll || 0) + (o.roll || 0), yaw: (s.yaw || 0) + (o.yaw || 0), pitch: (s.pitch || 0) + (o.pitch || 0) };
}

/**
 * Continuous "never stop" creep: moves the camera toward (rate>0) or away from its look point by
 * exp(-rate·T) of the camera-look distance. Applied over ALL T (also T<0 and past the move's end) so a shot
 * is still moving while it is cross-faded in/out — matching the refs (97 % of dissolves move on both sides).
 * @param {object} s state @param {number} T shot-local seconds @param {number} [rate=DEFAULTS.driftRate]
 */
export function drift(s, T, rate = DEFAULTS.driftRate) {
  if (!rate) return s;
  const d = sub3(s.pos, s.look);
  return { ...s, pos: add3(s.look, mul3(d, Math.exp(-rate * T))) };
}

// common option handling: delay, dur, ease, drift
const prog = (T, o, durDef) => E(o.ease)(clamp((T - (o.delay || 0)) / (o.dur ?? durDef)));
const fin = (s, T, o) => drift(s, T, o.drift ?? DEFAULTS.driftRate);

// ---------------------------------------------------------------- rigs (factories returning T -> state)
/**
 * Static framing that still breathes (drift). Use instead of a locked-off camAt.
 * @param {{pos, look, fov?:number, roll?:number, drift?:number}} o
 * @returns {(T:number)=>object}
 */
export const hold = o => T => fin(state(o.pos, o.look, o.fov ?? DEFAULTS.fov, o.roll ?? 0), T, o);

/**
 * Push / pull / truck: straight move of the camera (and optionally the look point and fov).
 * @param {{from, to, look, lookTo?, fov0?:number, fov1?:number, roll0?:number, roll1?:number,
 *          dur?:number, delay?:number, ease?:Function|string, drift?:number}} o
 *   dur default 1.0 s; ease default ease.move; drift default DEFAULTS.driftRate (set 0 to disable).
 * @example const cam1 = push({ from:[0,1.6,4], to:[0,1.5,2.5], look:[0,1.3,0], fov0:42, fov1:38, dur:4.3 });
 */
export function push(o) {
  const a = vec(o.from), b = vec(o.to), la = vec(o.look), lb = o.lookTo ? vec(o.lookTo) : la;
  const f0 = o.fov0 ?? DEFAULTS.fov, f1 = o.fov1 ?? f0, r0 = o.roll0 ?? 0, r1 = o.roll1 ?? r0;
  return T => { const k = prog(T, o, DEFAULTS.moveDur); return fin(state(lerp3(a, b, k), lerp3(la, lb, k), lerp(f0, f1, k), lerp(r0, r1, k)), T, o); };
}

/**
 * Dolly toward/away from a subject along the current view line, specified by on-screen scale change.
 * `scale` = how much bigger the subject gets (1.25 = +25 %, 0.8 = pull-out). Distance is interpolated
 * in log space so the perceived zoom speed follows the ease exactly.
 * Measured: holds ≈ +4 %/s; medium moves ≈ +60 % over ~1 s; fly moves ≈ ×2.5-3.5 over ~0.6 s.
 * @param {{from, look, scale?:number, fov0?:number, fov1?:number, dur?:number, delay?:number, ease?, drift?:number, roll?:number}} o
 */
export function dolly(o) {
  const p = vec(o.from), l = vec(o.look), d = sub3(p, l), sc = o.scale ?? 1.25;
  const f0 = o.fov0 ?? DEFAULTS.fov, f1 = o.fov1 ?? f0;
  return T => { const k = prog(T, o, DEFAULTS.moveDur); const m = Math.exp(-Math.log(sc) * k);
    return fin(state(add3(l, mul3(d, m)), l, lerp(f0, f1, k), o.roll ?? 0), T, o); };
}

/**
 * Zoom (fov-only push, the "lens" push-in). scale>1 tightens. Interpolates tan(fov/2) in log space.
 * @param {{pos, look, fov0?:number, scale?:number, dur?:number, delay?:number, ease?, drift?:number}} o
 */
export function zoom(o) {
  const f0 = o.fov0 ?? DEFAULTS.fov, sc = o.scale ?? 1.2, t0 = Math.tan(f0 * DEG / 2);
  return T => { const k = prog(T, o, DEFAULTS.moveDur);
    const f = 2 * Math.atan(t0 * Math.exp(-Math.log(sc) * k)) / DEG;
    return fin(state(o.pos, o.look, f, o.roll ?? 0), T, o); };
}

/**
 * Orbit (arc) around a center. Angles in radians, measured from +Z toward +X (a=0 -> camera on +Z side).
 * radius/height may change over the move (radius1/height1) for a spiralling push.
 * @param {{center, radius?:number, radius1?:number, height?:number, height1?:number, a0?:number, a1?:number,
 *          lookOffset?:number[], fov?:number, fov1?:number, dur?:number, delay?:number, ease?, drift?:number, roll?:number}} o
 *   default sweep a1-a0 = 0.35 rad over dur 3 s with ease.inOutSine for slow orbits; use ease.move for 1 s arcs.
 */
export function orbit(o) {
  const c = vec(o.center), r0 = o.radius ?? 3, r1 = o.radius1 ?? r0, h0 = o.height ?? 0, h1 = o.height1 ?? h0;
  const a0 = o.a0 ?? 0, a1 = o.a1 ?? a0 + .35, lo = o.lookOffset ? vec(o.lookOffset) : [0, 0, 0];
  const f0 = o.fov ?? DEFAULTS.fov, f1 = o.fov1 ?? f0;
  return T => { const k = prog(T, { dur: DEFAULTS.longMoveDur, ...o }, DEFAULTS.longMoveDur);
    const a = lerp(a0, a1, k), r = lerp(r0, r1, k);
    return fin(state([c[0] + Math.sin(a) * r, c[1] + lerp(h0, h1, k), c[2] + Math.cos(a) * r], add3(c, lo), lerp(f0, f1, k), o.roll ?? 0), T, o); };
}

/**
 * Crane / tilt reveal: camera rises (or sinks) while the look point tilts. Classic reveal = start low
 * looking at a detail, rise and tilt up to the wide world.
 * @param {{pos, y1:number, look, lookY1?:number, fov0?:number, fov1?:number, dur?:number, delay?:number, ease?, drift?:number}} o
 *   pos = start position (its y = start height); y1 = end height; lookY1 = end look height (default: same tilt)
 */
export function crane(o) {
  const p = vec(o.pos), l = vec(o.look), y1 = o.y1 ?? p[1] + 1.5, ly1 = o.lookY1 ?? l[1] + (y1 - p[1]);
  const f0 = o.fov0 ?? DEFAULTS.fov, f1 = o.fov1 ?? f0;
  return T => { const k = prog(T, { dur: 1.6, ...o }, 1.6);
    return fin(state([p[0], lerp(p[1], y1, k), p[2]], [l[0], lerp(l[1], ly1, k), l[2]], lerp(f0, f1, k), o.roll ?? 0), T, o); };
}

/** Pure tilt (camera fixed, look point moves vertically). Thin wrapper over crane. */
export const tilt = o => crane({ ...o, y1: vec(o.pos)[1] });

// --- Catmull-Rom (centripetal) with arc-length parametrisation
function catmull(P, alpha = .5) {
  const pts = P.map(vec);
  if (pts.length === 1) return () => pts[0];
  const ext = [sub3(mul3(pts[0], 2), pts[1]), ...pts, sub3(mul3(pts[pts.length - 1], 2), pts[pts.length - 2])];
  const segs = pts.length - 1;
  const evalSeg = (i, u) => {
    const [p0, p1, p2, p3] = [ext[i], ext[i + 1], ext[i + 2], ext[i + 3]];
    const tj = (a, b) => Math.pow(Math.max(len3(sub3(b, a)), 1e-6), alpha);
    const t0 = 0, t1 = t0 + tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    const t = lerp(t1, t2, u);
    const L = (a, b, ta, tb) => lerp3(a, b, (t - ta) / (tb - ta));
    const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
    const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
    return L(B1, B2, t1, t2);
  };
  // arc-length table (built once at rig construction -> still pure at eval time)
  const N = 64 * segs, tab = [0]; let prev = evalSeg(0, 0);
  for (let j = 1; j <= N; j++) { const s = j / N * segs, i = Math.min(segs - 1, Math.floor(s)); const q = evalSeg(i, s - i); tab.push(tab[j - 1] + len3(sub3(q, prev))); prev = q; }
  const total = tab[N] || 1;
  return k => {
    const target = clamp(k) * total; let lo = 0, hi = N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m] < target) lo = m; else hi = m; }
    const f = (target - tab[lo]) / ((tab[hi] - tab[lo]) || 1), s = (lo + f) / N * segs, i = Math.min(segs - 1, Math.floor(s));
    return evalSeg(i, s - i);
  };
}

/**
 * Fly-through along a smooth spline (centripetal Catmull-Rom, constant speed in arc length, then eased).
 * Use for travelling between areas of the same world (hall -> bench -> furnace) instead of a cut.
 * @param {{points:Array, looks:Array, fovs?:number[], fov?:number, rolls?:number[], dur?:number, delay?:number, ease?, drift?:number}} o
 *   looks: either one point, or a list (its own spline, same parametrisation k). Default dur = DEFAULTS.flyDur*2.5 (1.5 s)
 *   for multi-point paths; for a 2-point A->B fly use flyTo.
 */
export function path(o) {
  const P = catmull(o.points), multi = Array.isArray(o.looks) && typeof o.looks[0] !== 'number';
  const Lk = multi ? catmull(o.looks) : (() => { const l = vec(o.looks); return () => l; })();
  const fovAt = k => { const f = o.fovs; if (!f) return o.fov ?? DEFAULTS.fov; const s = clamp(k) * (f.length - 1), i = Math.min(f.length - 2, Math.floor(s)); return lerp(f[i], f[i + 1], ease.inOutSine(s - i)); };
  const rollAt = k => { const r = o.rolls; if (!r) return 0; const s = clamp(k) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(s)); return lerp(r[i], r[i + 1], ease.inOutSine(s - i)); };
  return T => { const k = prog(T, o, DEFAULTS.flyDur * 2.5); return fin(state(P(k), Lk(k), fovAt(k), rollAt(k)), T, o); };
}

/**
 * Fly from one framing to another (A -> B) with an optional arc (lift) and a mid-move fov breath.
 * Reference fly/whip moves: 0.6 s median (0.4-1.0 s), peak 300 %W/s, ease.fly.
 * @param {object} a start state (see `state`) @param {object} b end state
 * @param {{dur?:number, delay?:number, ease?, arc?:number, fovBreath?:number, drift?:number}} [o]
 *   arc: metres of upward lift at mid-flight; fovBreath: degrees added at mid-flight (wider = speed feel)
 */
export function flyTo(a, b, o = {}) {
  return T => { const k = prog(T, o, DEFAULTS.flyDur); const s = mix(a, b, k);
    const bump = Math.sin(PI * k);
    if (o.arc) s.pos = add3(s.pos, [0, o.arc * bump, 0]);
    if (o.fovBreath) s.fov += o.fovBreath * bump;
    return fin(s, T, o); };
}

/**
 * Chain several rigs on one shot timeline. Each segment runs on its own local time; segment i is evaluated
 * with T - at_i. An optional `blend` (s) cross-mixes the previous segment into the next for C0/C1 continuity.
 * @param {Array<{at:number, rig:(T:number)=>object, blend?:number}>} segs sorted by `at`
 * @example chain([{at:0, rig: hold({...})}, {at:1.2, rig: flyTo(A, B), blend:.15}])
 */
export function chain(segs) {
  return T => {
    let i = 0; for (let j = 0; j < segs.length; j++) if (T >= segs[j].at) i = j;
    const s = segs[i], cur = s.rig(T - s.at);
    if (i > 0 && s.blend && T - s.at < s.blend) { const p = segs[i - 1]; return mix(p.rig(T - p.at), cur, ease.inOutSine((T - s.at) / s.blend)); }
    return cur;
  };
}

// ---------------------------------------------------------------- additive layers (pure offsets)
/**
 * Handheld / "operator float": slow smooth angular drift (plus optional positional sway). Deterministic.
 * The refs show essentially no >2 Hz jitter (≈0.03°), so keep this slow (0.2-0.6 Hz) and small (0.05-0.25°).
 * @param {number} t global or shot time (s) @param {number} [amp=0.12°] angular amplitude (rad)
 * @param {number} [freq=.35] base frequency (Hz) @param {number} [seed=1]
 * @param {{pos?:number, roll?:number}} [o] pos: positional sway in metres; roll: roll amp as fraction of amp
 * @returns {{yaw:number,pitch:number,roll:number,pos:number[]}} offset for `offset()`
 */
export function handheld(t, amp = DEFAULTS.handheld.amp, freq = DEFAULTS.handheld.freq, seed = DEFAULTS.handheld.seed, o = {}) {
  const x = t * freq, pa = o.pos ?? DEFAULTS.handheld.pos, ra = o.roll ?? DEFAULTS.handheld.roll;
  return { yaw: amp * fbm1(x, seed), pitch: amp * .8 * fbm1(x * 1.07 + 5.3, seed + 11), roll: amp * ra * fbm1(x * .83 + 9.1, seed + 23),
    pos: pa ? [pa * fbm1(x * .9 + 2.2, seed + 31), pa * .6 * fbm1(x * 1.1 + 7.7, seed + 37), pa * fbm1(x * .95 + 4.4, seed + 41)] : [0, 0, 0] };
}

/**
 * Impact shake: decaying smooth noise starting at tHit (zero before). Pure function of t.
 * Measured: peak ≈ 1.5-3 %W (0.35-0.6° at fov 40 portrait), decay τ ≈ 0.2-0.5 s.
 * @param {number} t @param {number} tHit impact time (same clock as t)
 * @param {number} [amp=.45°] peak angular amplitude (rad) @param {number} [decay=.22] e-folding time (s)
 * @param {{freq?:number, pos?:number, seed?:number, fovKick?:number}} [o] pos: metres of positional shake;
 *   fovKick: degrees of instant fov punch (negative = punch-in) decaying with the same envelope
 * @returns offset for `offset()`
 */
export function shake(t, tHit, amp = DEFAULTS.shake.amp, decay = DEFAULTS.shake.decay, o = {}) {
  const d = t - tHit;
  if (d < 0 || d > decay * 7) return { yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0], fov: 0 };
  const env = 2 * Math.exp(-d / decay) * Math.min(1, d / .02 + .3), f = o.freq ?? DEFAULTS.shake.freq, sd = (o.seed ?? 0) + Math.floor(tHit * 97);
  const x = d * f, pa = o.pos ?? DEFAULTS.shake.pos;
  return { yaw: amp * env * noise1(x, sd), pitch: amp * env * noise1(x + 3.7, sd + 5), roll: amp * .5 * env * noise1(x + 8.1, sd + 9),
    pos: pa ? [pa * env * noise1(x + 1.3, sd + 2), pa * env * noise1(x + 5.9, sd + 4), 0] : [0, 0, 0], fov: (o.fovKick || 0) * env };
}

/** Sum of shakes for several hit times (e.g. repeated hammer blows). */
export function shakes(t, hits, amp, decay, o) {
  return hits.reduce((acc, h) => { const s = shake(t, h, amp, decay, o); return { yaw: acc.yaw + s.yaw, pitch: acc.pitch + s.pitch, roll: acc.roll + s.roll, pos: add3(acc.pos, s.pos), fov: acc.fov + s.fov }; },
    { yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0], fov: 0 });
}

/**
 * Dutch angle: eased roll toward `angle` (rad) starting at t0 over dur. Returns a roll offset.
 * Typical: 3-6° (0.05-0.1 rad) for tension beats.
 * @param {number} t @param {number} angle @param {number} [t0=0] @param {number} [dur=.8] @returns {{roll:number}}
 */
export const dutch = (t, angle, t0 = 0, dur = .8) => ({ roll: angle * ease.move(clamp((t - t0) / dur)) });

/**
 * Whip pan for transitions: angular yaw/pitch offset that accelerates out of a shot (mode 'out', ends at
 * the cut / crossfade) or decelerates into one (mode 'in', starts at t0). Pair 'out' on the outgoing shot
 * and 'in' (same direction sign) on the incoming one; the 6-frame crossfade hides the seam.
 * @param {number} T shot-local time @param {{at:number, dur?:number, yaw?:number, pitch?:number, mode?:'in'|'out', fovKick?:number}} o
 *   at: 'out' -> time the whip ENDS (usually the shot's end), 'in' -> time it STARTS (usually 0)
 *   yaw default 0.5 rad; dur default 0.3 s; fovKick widens fov at the fastest point (deg).
 *   Past `at` (during the crossfade) 'out' holds the full offset; 'in' before `at` holds the full offset.
 * @returns offset for `offset()`
 */
export function whip(T, o) {
  const dur = o.dur ?? .3, yaw = o.yaw ?? .5, pitch = o.pitch ?? 0, kick = o.fovKick ?? 6;
  if (o.mode === 'in') { const k = clamp((T - o.at) / dur); const r = 1 - ease.outExpo(k); return { yaw: -yaw * r, pitch: -pitch * r, fov: kick * r }; }
  const k = clamp((T - (o.at - dur)) / dur); const r = ease.inExpo(k); return { yaw: yaw * r, pitch: pitch * r, fov: kick * r };
}

/**
 * Rack focus helper: eased focus distance between f0 and f1 (for a DOF/bokeh pass, or to drive a
 * subtle fov "breath" if no DOF pass exists). @returns {number}
 */
export const rack = (t, t0, dur, f0, f1, e = ease.inOutSine) => lerp(f0, f1, e(clamp((t - t0) / dur)));

/**
 * Snap-zoom punch (pure fov offset in degrees): quick tighten on a beat then hold. Ref fast zooms reach
 * 3-9 %/frame; a 0.2 s punch of -6° at fov 40 ≈ +17 % scale.
 */
export const punch = (t, t0, deg = -6, dur = .2) => ({ fov: deg * ease.outCubic(clamp((t - t0) / dur)) });

// ---------------------------------------------------------------- lenses & framing (phase 2)
/**
 * Lens presets = VERTICAL fov in degrees for a 9:16 portrait frame (three.js PerspectiveCamera.fov).
 * Refs measured (vanishing points): median ≈ 78°, IQR 60-95° -> wide lenses close to the subject.
 * Our v2 used 30-46° (tele look: flat cards, little parallax). hfov = 2·atan(tan(v/2)·9/16).
 */
export const LENS = {
  ultra: 95,     // hfov 64°: establishing / aerial / interiors, dramatic low angles
  wide: 82,      // hfov 53°: wide + full shots, fly-throughs
  standard: 72,  // hfov 45°: DEFAULT (medium, MCU, two-shots)
  close: 62,     // hfov 38°: CU / ECU faces (keeps cards from keystoning too hard)
  macro: 55,     // hfov 33°: small-prop inserts (drop, tail tip) with near foreground
  tele: 36,      // hfov 21°: ONLY for deliberate compression gags; the refs almost never look like this
};
/** Shot sizes as head-width fraction of frame width (card heads are .324·h wide). */
export const SIZE = { ecu: .9, cu: .62, mcu: .45, ms: .32, fs: .22, ws: .12, ews: .05 };
/** Camera height relative to the character's EYE, in units of character height h (refs: CU/MCU at eye height). */
export const HEIGHT = { eye: 0, chest: -.2, low: -.45, worm: -.7, high: .35, over: .8, bird: 1.6 };
/** Recommended defaults per shot size (lens, height, eyeY). See CAMERA_SPEC.md. */
export const SHOT = {
  ecu: { fov: LENS.close, height: 'eye', eyeY: .38 },
  cu: { fov: LENS.close, height: 'eye', eyeY: .32 },
  mcu: { fov: LENS.standard, height: 'eye', eyeY: .3 },
  ms: { fov: LENS.standard, height: 'eye', eyeY: .28 },
  fs: { fov: LENS.wide, height: 'high', eyeY: .3 },
  ws: { fov: LENS.wide, height: 'over', eyeY: .4 },
  ews: { fov: LENS.ultra, height: 'bird', eyeY: .5 },
};
/** Blender-style focal length (mm, sensor fit on the long = vertical side) <-> vertical fov. 24 mm ≈ 74°, 50 mm ≈ 40°. */
export const mmToFov = (mm, sensor = 36) => 2 * Math.atan(sensor / 2 / mm) / DEG;
export const fovToMm = (fov, sensor = 36) => sensor / 2 / Math.tan(fov * DEG / 2);
/** Horizontal fov (deg) for a vertical fov in portrait. */
export const hfov = (fov, aspect = DEFAULTS.aspect) => 2 * Math.atan(Math.tan(fov * DEG / 2) * aspect) / DEG;
/** Width (m) of the visible frame at distance d. */
export const frameWidthAt = (d, fov = DEFAULTS.fov, aspect = DEFAULTS.aspect) => 2 * d * Math.tan(fov * DEG / 2) * aspect;
/** Distance at which an object of width `size` fills `frac` of the frame width. */
export const distFor = (size, frac, fov = DEFAULTS.fov, aspect = DEFAULTS.aspect) => size / (frac * frameWidthAt(1, fov, aspect));
/** Lateral camera speed (m/s) that makes a subject at distance d cross `pctW` % of frame width per second. */
export const truckSpeed = (d, pctW, fov = DEFAULTS.fov, aspect = DEFAULTS.aspect) => pctW / 100 * frameWidthAt(d, fov, aspect);
/** Orbit rate (rad/s) around a subject at distance d giving `pctW` %W/s of background sweep (approx). */
export const orbitRate = (d, pctW, fov = DEFAULTS.fov, aspect = DEFAULTS.aspect) => truckSpeed(d, pctW, fov, aspect) / d;

function basis(s) {
  const f = sub3(s.look, s.pos), fl = len3(f) || 1, F = mul3(f, 1 / fl);
  const r = s.roll || 0, up = [Math.sin(r), Math.cos(r), 0];
  let R = [F[1] * up[2] - F[2] * up[1], F[2] * up[0] - F[0] * up[2], F[0] * up[1] - F[1] * up[0]]; const rl = len3(R) || 1; R = mul3(R, 1 / rl);
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  return { F, R, U };
}
/**
 * Where does world point p land on screen for state s? (ignores the yaw/pitch offset layers)
 * @returns {{x:number,y:number,depth:number}} x,y in 0..1 from the top-left; depth along the view axis (m)
 */
export function screenOf(s, p, aspect = DEFAULTS.aspect) {
  const { F, R, U } = basis(s), v = sub3(vec(p), s.pos), z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2];
  const t = Math.tan(s.fov * DEG / 2);
  const nx = (v[0] * R[0] + v[1] * R[1] + v[2] * R[2]) / (z * t * aspect), ny = (v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / (z * t);
  return { x: (nx + 1) / 2, y: (1 - ny) / 2, depth: z };
}

/**
 * Generic framing solver: put world point `point` at screen position `screen` ([x,y] 0..1 from top-left) so that an
 * object of width `size` (m) at that point fills `frac` of the frame width. The camera sits on the horizontal
 * bearing `yaw` (rad, 0 = on +Z side, +π/2 = +X side) at height point.y + dy and is pitched/turned so the point lands
 * exactly at `screen`. Horizon therefore passes through the point when dy = 0 (eye-line framing).
 * @param {number[]|object} point
 * @param {{size?:number, frac?:number, dist?:number, screen?:number[], fov?:number, yaw?:number, dy?:number, roll?:number, aspect?:number}} o
 *   dist overrides size/frac. Defaults: frac .45, size .55, screen [.5,.3], fov DEFAULTS.fov, yaw 0, dy 0.
 */
export function frameAt(point, o = {}) {
  const P = vec(point), fov = o.fov ?? DEFAULTS.fov, asp = o.aspect ?? DEFAULTS.aspect;
  const [sx, sy] = o.screen ?? [.5, DEFAULTS.eyeY], yaw = o.yaw ?? 0, dy = o.dy ?? 0;
  const d = o.dist ?? distFor(o.size ?? .55, o.frac ?? .45, fov, asp);
  const t = Math.tan(fov * DEG / 2);
  const dh = Math.sqrt(Math.max(1e-6, d * d - dy * dy));
  const C = [P[0] + Math.sin(yaw) * dh, P[1] + dy, P[2] + Math.cos(yaw) * dh];
  const beta = Math.atan2(P[1] - C[1], dh);                 // elevation of the point seen from the camera
  const alpha = Math.atan((1 - 2 * sy) * t);                // required elevation of the point above the optical axis
  const gam = Math.atan((2 * sx - 1) * t * asp);            // required azimuth of the point right of the axis
  const th = beta - alpha;                                  // camera pitch
  const h0 = [-Math.sin(yaw), -Math.cos(yaw)];              // heading toward the point (x,z)
  const hx = h0[0] * Math.cos(gam) + h0[1] * Math.sin(gam), hz = -h0[0] * Math.sin(gam) + h0[1] * Math.cos(gam);
  const look = [C[0] + hx * Math.cos(th) * d, C[1] + Math.sin(th) * d, C[2] + hz * Math.cos(th) * d];
  return state(C, look, fov, o.roll ?? 0);
}

/**
 * Frame a card character like the refs. Card = PlaneGeometry(height·.5, height) with its base at `pos`
 * (core.card(): head centre ≈ .744·h, head width ≈ .324·h). Eyes are put at `eyeY` of the frame height and the
 * camera height is relative to the EYE line (HEIGHT preset name or a number in units of h).
 * @param {{pos:number[]|object, height?:number, headY?:number, headW?:number}|object} c character (a THREE card
 *   with .position and .hgt works too)
 * @param {{size?:string|number, fov?:number, height?:string|number, eyeY?:number, x?:number, yaw?:number, roll?:number, facing?:number}} [o]
 *   size: SIZE key or head-width fraction (default 'mcu'); yaw: camera bearing around the character relative to
 *   `facing` (card normal bearing, default 0 = card faces +Z). Keep |yaw| ≤ .6 rad for cards. x: eye screen x (.5).
 *   Missing fov/height/eyeY come from SHOT[size].
 * @example run(cam, hold(frameChar({pos:[0,0,-3], height:1.7}, {size:'mcu', yaw:.25})), T)
 */
export function frameChar(c, o = {}) {
  const pos = vec(c.pos ?? c.position), h = (c.height ?? c.hgt ?? 1.7) * (c.scale && c.scale.y ? c.scale.y : 1);
  const key = typeof o.size === 'string' ? o.size : (o.size == null ? 'mcu' : null);
  const def = (key && SHOT[key]) || SHOT.mcu, frac = key ? SIZE[key] : o.size;
  const hy = c.headY ?? .744, hw = (c.headW ?? .324) * h;
  const H0 = o.height ?? def.height, dy = (typeof H0 === 'string' ? HEIGHT[H0] : H0) * h;
  const eye = [pos[0], pos[1] + hy * h, pos[2]];
  return frameAt(eye, { size: hw, frac, fov: o.fov ?? def.fov, screen: [o.x ?? .5, o.eyeY ?? def.eyeY], yaw: (o.facing ?? 0) + (o.yaw ?? 0), dy, roll: o.roll });
}

/**
 * Match cut / match dissolve: frame subject B exactly where (and as big as) subject A sits in state sA.
 * @param {object} sA outgoing state @param {number[]} pA outgoing subject point @param {number} sizeA its width (m)
 * @param {number[]} pB incoming subject point @param {number} sizeB its width (m) @param {{yaw?:number, dy?:number, fov?:number}} [o]
 */
export function matchFrame(sA, pA, sizeA, pB, sizeB, o = {}) {
  const sc = screenOf(sA, pA), fov = o.fov ?? sA.fov, frac = sizeA / frameWidthAt(sc.depth, sA.fov);
  return frameAt(pB, { size: sizeB, frac, screen: [sc.x, sc.y], fov, yaw: o.yaw ?? 0, dy: o.dy ?? 0, roll: sA.roll });
}

// ---------------------------------------------------------------- transitions (phase 2)
/**
 * Dissolve alpha of the INCOMING shot, T = seconds since the incoming shot started (core.composite's T).
 * Reproduces the refs' measured alpha-per-frame (smootherstep over 13 frames; frames n=0..13 ->
 * 0 .004 .029 .084 .173 .291 .428 .572 .709 .827 .916 .971 .996 1; refs aligned at .5: .05 .12 .23 .36 .50 .64 .77 .88 .94 .98,
 * RMSE .004). Our v2 used 6-frame inOutCubic: .03 .17 .47 .75 .95 (twice as steep). Both shots must keep moving (drift).
 * @param {number} T @param {number} [frames=DEFAULTS.dissolveFrames] @param {number} [fps=30]
 */
export const dissolveAlpha = (T, frames = DEFAULTS.dissolveFrames, fps = DEFAULTS.fps) => ease.smoother(T * fps / frames);
/** Seconds of overlap a dissolve needs (pass as core.composite's `fade`). */
export const dissolveDur = (frames = DEFAULTS.dissolveFrames, fps = DEFAULTS.fps) => frames / fps;

/**
 * Push-through transition. 'out' (end of the outgoing shot): the camera accelerates along the view line INTO
 * `through` (a foreground object: a jar mouth, a pillar, a crack, the drop's glass) and `overshoot` metres past
 * it, fov widening by `fovKick` -> the screen fills with the object; start the dissolve so alpha=.5 lands at k≈.8.
 * 'in' (start of the incoming shot): the camera starts `overshoot` behind/inside `through` and decelerates out
 * to `to` (state) -> the shot opens on a full-frame occluder that slides off. Both ends never stop (drift).
 * @param {{mode?:'out'|'in', from?:object, to?:object, through:number[], overshoot?:number, dur?:number, at?:number, fovKick?:number, drift?:number}} o
 *   'out': from = state the shot is in until `at - dur`; 'in': to = state reached at `at + dur`. dur default .45 s.
 * @returns {(T:number)=>object}
 * @example // outgoing ends at T=2.0, incoming starts at 0; set incoming shot start = outgoing end - dissolveDur()*.5
 *   const A = pushThrough({mode:'out', from: frameChar(king,{size:'mcu'}), through:[0,1.2,-2.6], at:2.0});
 */
export function pushThrough(o) {
  const thr = vec(o.through), dur = o.dur ?? .45, ov = o.overshoot ?? .25, kick = o.fovKick ?? 10;
  if ((o.mode ?? 'out') === 'out') {
    const a = o.from, dir = sub3(thr, a.pos), L = len3(dir), u = mul3(dir, 1 / (L || 1));
    const end = add3(thr, mul3(u, ov)), at = o.at ?? dur;
    const a0 = fin(a, at - dur, o);   // drift frozen at the start of the push -> C0-continuous
    return T => { if (T < at - dur) return fin(a, T, o);
      const e = ease.inCubic(clamp((T - (at - dur)) / dur)), p = lerp3(a0.pos, end, e);
      return { ...a0, pos: p, look: add3(p, mul3(u, Math.max(1, L))), fov: a0.fov + kick * e }; };
  }
  const b = o.to, dir = sub3(b.pos, thr), L = len3(dir), u = mul3(dir, 1 / (L || 1)), start = sub3(thr, mul3(u, ov)), at = o.at ?? 0;
  const lookDir = sub3(b.look, b.pos);
  return T => { const k = clamp((T - at) / dur), e = ease.outCubic(k), p = lerp3(start, b.pos, e);
    return fin({ ...b, pos: p, look: add3(p, lookDir), fov: b.fov + kick * (1 - e) }, T - dur, o); };
}

/**
 * Foreground lens-pass ("wipe" by a near object, e.g. a pillar / barrel / courtier sliding past the lens — the refs
 * hide ~50 % of their location changes this way). Returns the WORLD position for an occluder at `dist` metres in
 * front of the camera state s, crossing the frame horizontally (dir +1 = left->right) centred on tMid.
 * It travels ±2.2 half-frame-widths over `dur`, i.e. it is on screen for ≈ dur/2.2 (0.4 s -> ~5 frames). Put a big
 * dark prop there (width ≥ frame width at `dist` = frameWidthAt(dist)) and dissolve/cut behind it while it covers the frame.
 * @param {object} s current camera state @param {number} T @param {{tMid:number, dur?:number, dist?:number, dir?:number, y?:number}} o
 */
export function lensPass(s, T, o) {
  const { F, R, U } = basis(s), dist = o.dist ?? .5, dur = o.dur ?? .4, dir = o.dir ?? 1;
  const half = dist * Math.tan(s.fov * DEG / 2) * DEFAULTS.aspect, k = (T - o.tMid) / dur;   // -.5..+.5 over dur
  const x = dir * k * 2 * half * 2.2, y = (o.y ?? 0) * dist * Math.tan(s.fov * DEG / 2);
  return add3(add3(add3(s.pos, mul3(F, dist)), mul3(R, x)), mul3(U, y));
}

/**
 * Impact flash (refs: lightning / explosion / hammer = +30 % luma for 2 frames then decays τ≈3 frames, INSIDE a
 * running shot — refs almost never hard-cut on an impact). Returns 0..peak: use as white overlay alpha or as an
 * exposure add (renderer.toneMappingExposure *= 1 + 2*flash).
 */
export function flash(t, tHit, o = {}) {
  const c = { ...DEFAULTS.flash, ...o }, d = t - tHit;
  if (d < 0) return 0; if (d < c.hold) return c.peak;
  return c.peak * Math.exp(-(d - c.hold) / c.tau);
}

/**
 * Lead-in helper: a rig option bag that makes a discrete move START BEFORE the shot (refs open shots already moving,
 * median 15 %W/s in the first third; ours 8). Usage: push({...opts, ...leadIn()}).
 */
export const leadIn = (pre = DEFAULTS.preroll) => ({ delay: -pre });

// ---------------------------------------------------------------- output
/**
 * Write a state into a THREE.PerspectiveCamera (same convention as core.camAt, plus local yaw/pitch).
 * @param {import('three').PerspectiveCamera} cam @param {object} s state
 */
export function apply(cam, s) {
  cam.position.set(s.pos[0], s.pos[1], s.pos[2]);
  cam.fov = s.fov; cam.updateProjectionMatrix();
  const r = s.roll || 0; cam.up.set(Math.sin(r), Math.cos(r), 0);
  cam.lookAt(s.look[0], s.look[1], s.look[2]);
  if (s.yaw) cam.rotateY(s.yaw);
  if (s.pitch) cam.rotateX(s.pitch);
  return cam;
}

/**
 * Convenience: evaluate a rig at T, add layers, apply. layers are offset objects (or null).
 * @example shot(S('arrive'), (T, t) => { reset(t); run(cam, arrive, T, handheld(t)); });
 */
export function run(cam, rig, T, ...layers) {
  let s = typeof rig === 'function' ? rig(T) : rig;
  for (const l of layers) if (l) s = offset(s, l);
  return apply(cam, s);
}

export default { ease, DEFAULTS, vec, state, mix, offset, drift, hold, push, dolly, zoom, orbit, crane, tilt, path, flyTo, chain,
  handheld, shake, shakes, dutch, whip, rack, punch, noise1, fbm1, apply, run,
  LENS, SIZE, HEIGHT, SHOT, mmToFov, fovToMm, hfov, frameWidthAt, distFor, truckSpeed, orbitRate, screenOf, frameAt, frameChar, matchFrame,
  dissolveAlpha, dissolveDur, pushThrough, lensPass, flash, leadIn };
