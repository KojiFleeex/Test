// ===== charanim.js — procedural 2D-card acting, deterministic per time t =====
// Numbers measured frame-by-frame on the 5 reference shorts (30 fps); see report.
// Works with core.js card(): card.setLook(key) with cast.js keys 'role|expr|pose|mouth|eyes|legs|fx'.
//
// Main entry:  act(card, t, spec)  — call once per frame AFTER the world has set the card's base position/rotation
// (world.reset() copies home each frame, so act() only ADDS offsets, except walk/arc/enter which set x/z).
// spec = {
//   role, expr='neutral', pose='idle', seed (number, default from role),
//   talk:  [[t0,t1], ...] | true      -> mouth flaps (X S W O L) at the measured 12-15 Hz change rate
//   mouths: ['X','S','O']             -> optional subset of mouth shapes (texture budget; e.g. while walking)
//   blink: true (default) | false     -> 3-frame blinks every 1.2-3.5 s, 25% double blinks; blinkAt:[t...] forces one (use on expression change)
//   blinkMode: 'full' (half,closed,half) | 'lite' (closed only, fewer textures)
//   gaze:  'L'|'R'|'U'|'D'            -> pupils (ignored while blinking)
//   idle:  true (default)             -> breathing + slow sway
//   walk:  { from:[x,z], to:[x,z], t0, t1, cadence=2.4 steps/s, run=false, bob=.047, face=true }  -> legs w1/w2/w3 + bob + sway, sets x/z, flips card toward travel direction
//   lean:  deg (+ = toward viewer's right) or { deg, t0, dur=.2 }
//   hop:   t0 | { t0, h=.10, dur=.28 }   -> surprise hop with anticipation squash / stretch / landing squash
//   shake: { t0, t1, amp=.012, hz=14 } -> angry/fear tremble
//   laugh: true | { t0, t1 }           -> lean back + 6 Hz bounce + ±3° rock (refs: 5-7 Hz, lean up to 20°)
//   enter: { t0, dur=.3, from:'left'|'right'|'bottom', dist=1.2 }  exit: { t0, dur=.3, to:'left'|'right'|'bottom', dist=1.2 }
//   turn:  { t0, dur=.13 }             -> turn-around flip (mirror) in 4 frames
//   fx:    true (default)              -> 2-phase secondary motion for steam/sweat/laugh lines (angry/worried/laugh/shocked only)
// }
// Returns { key, landed } and calls card.setLook(key).

// (v2 copy: the 2D-card helpers below are unused by char3d.js; stubs replace the old cast.js import)
const cardKey = () => '', HANDS = { idle: { l: [0, 0], r: [0, 0] } }, POSE_CYCLE = {};

const TAU = Math.PI * 2;
export const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOutBack = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
const frame = (t) => Math.floor(t * FPS + 1e-6);
function seedOf(s) { if (typeof s === 'number') return s; let h = 7; for (const c of String(s || 'x')) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; }

// ---------- talking mouth ----------
// Refs: 5 shapes (closed line X, slit S, wide W, round O, big L); each held 1-4 frames (median 2) -> 12-15 Hz changes;
// open/close syllable rhythm ~4.5 Hz; mouth closed between phrases.
export function mouthAt(t, seed = 0, t0 = 0, shapes = null) {
  const f = frame(t - t0);
  let k = 0, acc = 0;
  const lenOf = (i) => [2, 2, 3, 1, 2, 4, 2, 3][(i + seed) % 8] + (hash(i * 3.1 + seed) < .2 ? 1 : 0);
  while (acc + lenOf(k) <= f && k < 100000) { acc += lenOf(k); k++; }
  const shapeOf = (i, a) => {
    const ts = a / FPS;
    const env = Math.abs(Math.sin(Math.PI * ts * 4.5 + hash(seed) * 3));
    const open = clamp(env * .95 + .1 + (hash(i * 7.7 + seed * 1.3) - .5) * .45);
    return open < .25 ? 'X' : open < .5 ? 'S' : open < .84 ? (hash(i * 1.9 + seed) < .5 ? 'W' : 'O') : 'L';
  };
  let m = shapeOf(k, acc);
  if (k > 0 && m === shapeOf(k - 1, acc - lenOf(k - 1))) m = { X: 'S', S: 'X', W: 'O', O: 'W', L: 'O' }[m];
  if (shapes && !shapes.includes(m)) m = { L: 'O', W: 'O', O: 'W', S: 'X', X: 'S' }[m];
  if (shapes && !shapes.includes(m)) m = shapes[0];
  return m;
}
// talk can be true, [[t0,t1],...] (e.g. from timeline.json words; gaps < .12 s are bridged)
export function talkingAt(t, talk) {
  if (!talk) return null;
  if (talk === true) return 0;
  for (const [a, b] of talk) if (t >= a && t < b) return a;
  return null;
}
export function wordsToTalk(words, t0, t1, gap = .12) {   // words: [{start,end}] from timeline.json
  const out = [];
  for (const w of words) { if (w.end < t0 || w.start > t1) continue; const a = Math.max(t0, w.start), b = Math.min(t1, w.end);
    if (out.length && a - out[out.length - 1][1] < gap) out[out.length - 1][1] = b; else out.push([a, b]); }
  return out;
}

// ---------- blinks ----------
// Refs: blink = 3 frames (half, closed, half), sometimes 2; intervals 0.35-3 s; double blinks (2nd after 0.33-0.53 s)
// ~25%; a blink almost always accompanies an expression change.
export function blinkAt(t, seed = 0, mode = 'full', extra = []) {
  const st = (dt) => { const f = Math.floor(dt * FPS + 1e-6); if (f < 0 || f > 2) return ''; if (mode === 'lite') return f < 2 ? 'closed' : ''; return f === 1 ? 'closed' : 'half'; };
  for (const e of extra) { const s = st(t - e); if (s) return s; }
  // deterministic schedule: walk back from t through blink times
  let tb = -hash(seed) * 2, i = 0;
  while (tb <= t + 1e-6) {
    const s = st(t - tb); if (s) return s;
    if (hash(i * 5.3 + seed) < .25) { const t2 = tb + .33 + hash(i + seed) * .2; const s2 = st(t - t2); if (s2) return s2; }
    tb += 1.2 + hash(i * 2.7 + seed * .7) * 2.3; i++;
    if (i > 100000) break;
  }
  return '';
}

// ---------- walk ----------
// Refs: step cadence 1.9 Hz (sad walk) .. 4.3 Hz (brisk office walk); vertical bob ≈4.7% of height peak-to-peak,
// highest at the passing pose; head sway ~1% H. Leg frames: w1 (contact/stride) -> w2 (left up) -> w1 -> w3 (right up).
// Run: alternate w2/w3 only, cadence ~4, bob 6% H, lean 8° into travel.
export function walkPhase(t, t0, cadence = 2.2) { return Math.max(0, t - t0) * cadence; } // in steps
export function walkLegs(steps, run = false, classic = false) {
  if (!classic) return (run ? 'r' : 'g') + (Math.floor(steps * 4 + 1e-6) % 8);   // S07: 8-phase gait (one cycle = 2 steps)
  const q = Math.floor(steps * 2) % 4; // two leg frames per step
  if (run) return Math.floor(steps) % 2 ? 'w3' : 'w2';
  return ['w1', 'w2', 'w1', 'w3'][q];
}
export function walkBob(steps, H = 1.7, amp = .047) { return H * amp * (.5 - .5 * Math.cos(TAU * steps)) ; }

// ---------- hand anchors ----------
// HANDS[pose].l/.r are in card SVG px (512x1024). Card plane: width H*.5, height H, origin at feet centre.
// Returns local coords on the card plane (before card transform); add as child: obj.position.set(...handLocal(...)); card.add(obj)
export function handLocal(pose, side = 'r', H = 1.7, aspect = .5, z = .01) {
  const p = (HANDS[pose] || HANDS.idle)[side];
  return [(p[0] / 512 - .5) * H * aspect, (1 - p[1] / 1024) * H, z];
}
// world position of a hand for a (possibly billboarded / mirrored / leaned) card; THREE passed in to avoid import cycles
export function handWorld(THREE, card, pose, side = 'r', aspect = .5) {
  const H = card.hgt || 1.7;
  card.updateMatrixWorld(true);
  return new THREE.Vector3(...handLocal(pose, side, H, aspect)).applyMatrix4(card.matrixWorld);
}

// ---------- body motion pieces (return offsets; units = metres / radians, H = card height) ----------
export function idleOffsets(t, seed = 0, H = 1.7) {
  // refs: head drift 1-2% H at 0.5-2 Hz; we keep the card subtle: breath ±0.8% scaleY @0.35 Hz, sway ±0.8° @0.3 Hz
  const ph = hash(seed) * TAU;
  return { sy: 1 + .026 * Math.sin(TAU * .5 * t + ph), rz: .04 * Math.sin(TAU * .3 * t + ph * 1.7) + .014 * Math.sin(TAU * .83 * t + ph), x: H * .011 * Math.sin(TAU * .4 * t + ph * .7) };
}
export function talkOffsets(t, seed = 0, H = 1.7) {
  // head nods while talking: ±1.5° at ~2 Hz plus 0.5% H bounce on syllables
  const ph = hash(seed + 9) * TAU;
  return { rz: .04 * Math.sin(TAU * 1.9 * t + ph), y: H * .009 * Math.abs(Math.sin(TAU * 2.25 * t + ph)) };
}
export function hopOffsets(t, t0, h = .10, dur = .28, H = 1.7) {
  // anticipation squash (2 frames) -> stretch in air -> land squash decaying over .15 s  (refs: pop-up/hop ≈0.25 s)
  const d = t - t0, ant = .066;
  if (d < 0 || d > ant + dur + .18) return { y: 0, sx: 1, sy: 1, airborne: false };
  if (d < ant) { const k = d / ant; return { y: 0, sx: 1 + .06 * k, sy: 1 - .08 * k, airborne: false }; }
  const a = d - ant;
  if (a < dur) { const u = a / dur; return { y: H * h * 4 * u * (1 - u), sx: .96, sy: 1.06, airborne: true }; }
  const l = (a - dur) / .18; const k = Math.exp(-4 * l) * Math.cos(l * 9);
  return { y: 0, sx: 1 + .07 * k, sy: 1 - .09 * k, airborne: false };
}
export function shakeOffsets(t, amp = .012, hz = 14, H = 1.7, seed = 0) {
  const f = frame(t * hz / 15); // change twice per oscillation
  return { x: H * amp * (hash(f + seed) - .5) * 2, rz: .02 * (hash(f * 1.3 + seed) - .5) };
}
export function laughOffsets(t, t0 = 0, H = 1.7) {
  // refs (Jar court): lean back up to ~20°, head/torso bounce 5-7 Hz, rock
  const k = ease((t - t0) / .2);
  return { rz: k * (-.12 + .05 * Math.sin(TAU * 3 * t)), y: k * H * .018 * Math.abs(Math.sin(TAU * 3 * t)), sy: 1 - k * .02 * Math.abs(Math.sin(TAU * 3 * t)) };
}
export function slide(t, t0, dur, dist, inOut = 'in') {
  // refs: slide-in/pop-in entrances ≈0.3 s, overshoot; exits ≈0.3 s ease-in
  const u = clamp((t - t0) / dur);
  return inOut === 'in' ? (1 - easeOutBack(u)) * dist : (u * u) * dist;
}
// throw/jump arc between two points (refs: thrown inventor 0.5 s, ±20° tumble, land squash + dust)
export function arc(t, t0, dur, from, to, h = 1.0) {
  const u = clamp((t - t0) / dur);
  return { x: from[0] + (to[0] - from[0]) * u, y: (from[1] || 0) + ((to[1] || 0) - (from[1] || 0)) * u + 4 * h * u * (1 - u), z: from[2] + (to[2] - from[2]) * u, rz: Math.sin(u * Math.PI * 2) * .35 * (1 - u), done: u >= 1 };
}

// ---------- automatic acting beats (v3: "alive" pass) ----------
// Refs (10 fps study of 5 shorts): pose/expression changes SNAP in 2-3 frames with a squash -> stretch overshoot and
// a blink; holds in between are never dead (weight shift every 2-3 s); talkers dip/nod on word onsets, harder on
// long (stressed) words. Change times are recorded per (shot, card) while frames are evaluated in time order
// (page.html dry pass runs 0..dur first, so every worker sees the same history -> deterministic).
const HIST = new Map();
function changeTime(card, t, sig, ns = '') {   // -> { t, from } of the latest change of sig at or before t (from = previous sig)
  const k = (globalThis.__shotId ?? '') + '|' + (card.name || card.role || card.uuid) + ns;
  let h = HIST.get(k); if (!h) { h = { sig, tl: t, ch: [] }; HIST.set(k, h); return null; }
  if (t > h.tl + 1e-4) { if (sig !== h.sig) { h.ch.push({ t, from: h.sig }); h.sig = sig; } h.tl = t; }
  let tc = null; for (const c of h.ch) if (c.t <= t + 1e-6) tc = c; else break;
  return tc;
}
// arm blend 'A>B.k' (k tenths) quantized to q levels so cycles stay cheap in textures
function blendKey(a, b, k, q = 5) { k = Math.round(clamp(k, 0, 1.2) * (q - 1)) / (q - 1); if (k <= 0) return a; if (Math.abs(k - 1) < 1e-6) return b; return `${a}>${b}.${Math.round(k * 10)}`; }
const TALK_GEST = ['gesture', 'gesture3', 'shrug', 'gesture2', 'hold_out', 'point'];
function strongWordAt(t, hold = .85) {   // latest stressed narrator word (>=6 letters) whose onset is within `hold` s
  const W = globalThis.__WORDS; if (!W) return null;
  let lo = 0, hi = W.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].start <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  for (let j = i; j >= 0 && t - W[j].start < hold; j--) if ((W[j].w || '').replace(/[^a-z]/gi, '').length >= 6) return { w: j, d: t - W[j].start };
  return null;
}
function wordBeat(t) {   // narrator word onsets (timeline.json) -> { d: s since onset, w: word index, strong }
  const W = globalThis.__WORDS; if (!W) return null;
  let lo = 0, hi = W.length - 1, i = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (W[m].start <= t) { i = m; lo = m + 1; } else hi = m - 1; }
  if (i < 0) return null; const d = t - W[i].start; if (d > .32) return null;
  return { d, w: i, strong: (W[i].w || '').replace(/[^a-z]/gi, '').length >= 6 };
}
export function weightShift(t, seed = 0) {   // slow contrapposto: hold ~2.4 s, shift in .45 s, ±1.6-2.6°
  const P = 2.4, i = Math.floor((t + hash(seed) * P) / P), u = ((t + hash(seed) * P) % P) / P * P;
  const side = j => (hash(j * 3.7 + seed) < .5 ? -1 : 1) * (.048 + .028 * hash(j * 1.3 + seed));
  return side(i - 1) + (side(i) - side(i - 1)) * ease(u / .45);
}

// ---------- the all-in-one driver ----------
export function act(card, t, s = {}) {
  const H = card.hgt || 1.7;
  const role = s.role || card.role;
  const seed = s.seed != null ? s.seed : seedOf(card.name || role);
  let expr = s.expr || 'neutral', pose = s.pose || 'idle';
  let mouth = '', eyes = s.gaze || '', legs = '', fx = '';
  let dx = 0, dy = 0, dz = 0, rz = 0, sx = 1, sy = 1, landed = false, flip = 1;

  // walk / run (sets x,z)
  if (s.walk) {
    const w = s.walk, t0 = w.t0 ?? 0, t1 = w.t1 ?? t0 + 1, cad = w.cadence ?? (w.run ? 4 : 2.4);
    const u = clamp((t - t0) / (t1 - t0));
    const moving = t >= t0 && t < t1;
    card.position.x = w.from[0] + (w.to[0] - w.from[0]) * u;
    card.position.z = w.from[1] + (w.to[1] - w.from[1]) * u;
    if (moving) {
      const st = walkPhase(t, t0, cad);
      legs = walkLegs(st, w.run, w.classic);
      dy += walkBob(st, H, w.run ? .06 : (w.bob ?? .047));
      rz += .02 * Math.sin(Math.PI * st) - (w.run ? .14 : .03) * Math.sign(w.to[0] - w.from[0] || 0);
    }
    if (w.face !== false && (w.to[0] - w.from[0]) < 0) flip = -1;
  }
  if (s.idle !== false) { const o = idleOffsets(t, seed, H); sy *= o.sy; rz += o.rz; dx += o.x; if (!s.walk) rz += weightShift(t, seed); }
  // snap-change overshoot on any pose/expression switch (+ blink on the change)
  // --- S07 arms: talk gestures, cyclic arm animation, eased pose tweens ---
  const talkingNow = talkingAt(t, s.talk) != null;
  if (talkingNow && pose === 'idle' && !s.walk && s.gest !== false) { const b = strongWordAt(t); if (b) pose = TALK_GEST[(b.w + seed) % TALK_GEST.length]; }
  const basePose = pose;
  const ch = s.alive === false ? null : changeTime(card, t, expr + '|' + basePose);
  const tc = ch ? ch.t : null;
  const cyc = s.cycle === false ? null : (s.cycle || (POSE_CYCLE[pose] && (pose === 'wave' || s.pump || (talkingNow && /^(gesture|shrug|point)$/.test(pose))) ? { b: POSE_CYCLE[pose] } : null));
  if (cyc) {   // A<->B arm loop: wave ~2.6 Hz, pumps follow s.pump hz, talking hands ~1.6 Hz
    const hz = cyc.hz ?? (pose === 'wave' ? 2.6 : s.pump ? (s.pump.hz ?? 1.7) : 1.6), ph0 = cyc.ph ?? (s.pump?.ph ?? hash(seed) * TAU);
    pose = blendKey(pose, cyc.b, .5 - .5 * Math.cos(TAU * hz * t + ph0), cyc.q ?? (s.lod ? 3 : 5));
  }
  if (ch && t - tc < .14 && s.tween !== false) {   // 4-frame eased in-between from the previous pose (+ small overshoot)
    const from = ch.from.split('|')[1], to = basePose;
    if (from && from !== to) { const fr = Math.floor((t - tc) * FPS + 1e-6); pose = blendKey(from, to, (s.lod ? [.5, .5, 1, 1] : [.3, .68, 1.08, 1])[fr] ?? 1, 26); }
  }
  let tcBlink = null;
  if (tc != null && t - tc < .4) { const u = t - tc, a = u < .066 ? -.06 * Math.sin(Math.PI * u / .066) : .13 * Math.exp(-(u - .066) * 10) * Math.cos((u - .066) * 26); sx *= 1 - a * .8; sy *= 1 + a; dy += H * .018 * Math.exp(-u * 9) * Math.sin(Math.min(Math.PI, u * 18)); rz += (hash(tc * 7.1 + seed) < .5 ? -1 : 1) * .05 * Math.exp(-u * 8) * Math.sin(u * 20); tcBlink = tc; }
  // pose-switch anticipation: damped squash/stretch for 0.25 s after punch.t0
  if (s.punch && t >= s.punch.t0 && t < s.punch.t0 + .25) { const u = t - s.punch.t0, a = (s.punch.amp ?? .06) * Math.exp(-u * 12) * Math.cos(u * 30); sx *= 1 + a; sy *= 1 - a; }

  // talking
  const tStart = talkingAt(t, s.talk);
  if (tStart != null) { mouth = mouthAt(t, seed, tStart, s.mouths || null); const o = talkOffsets(t, seed, H); rz += o.rz * .5; dy += o.y * .5;
    const b = wordBeat(t); if (b) { const k = Math.sin(Math.PI * Math.min(1, b.d / .3)) * (b.strong ? 1.6 : 1); dy -= H * .010 * k; sy *= 1 - .012 * k; rz += (b.w % 2 ? 1 : -1) * .035 * k; } }

  // blink (overrides gaze)
  if (tStart != null && !eyes && s.brows !== false) { const b = wordBeat(t); if (b && b.strong && b.d < .26) eyes = 'B'; }   // brow flash on stressed words
  if (s.blink !== false && !/^(laugh|sleepy|proud|dizzy)$/.test(expr)) { const b = blinkAt(t, seed, s.blinkMode || 'full', tcBlink != null ? [...(s.blinkAt || []), tcBlink] : (s.blinkAt || [])); if (b) eyes = b; }
  if (eyes && mouth && (eyes === 'half' || eyes === 'closed')) mouth = 'S'; // fewer combos while blinking

  if (s.lean != null) { const L = typeof s.lean === 'number' ? { deg: s.lean } : s.lean; const k = L.t0 != null ? ease((t - L.t0) / (L.dur || .2)) : 1; rz -= k * L.deg * Math.PI / 180; }
  if (s.laugh) { const L = s.laugh === true ? { t0: -1, t1: 1e9 } : s.laugh; if (t >= L.t0 && t < (L.t1 ?? 1e9)) { const o = laughOffsets(t, L.t0, H); rz += o.rz; dy += o.y; sy *= o.sy; } }
  if (s.shake) { const S = s.shake; if (t >= (S.t0 ?? -1e9) && t < (S.t1 ?? 1e9)) { const o = shakeOffsets(t, S.amp ?? .012, S.hz ?? 14, H, seed); dx += o.x; rz += o.rz; } }
  if (s.hop != null) { const h = typeof s.hop === 'number' ? { t0: s.hop } : s.hop; const o = hopOffsets(t, h.t0, h.h ?? .10, h.dur ?? .28, H); dy += o.y; sx *= o.sx; sy *= o.sy; landed = !o.airborne && t > h.t0 + .066; }
  if (s.enter) { const e = s.enter, d = slide(t, e.t0, e.dur || .3, e.dist ?? 1.2, 'in'); if (e.from === 'left') dx -= d; else if (e.from === 'right') dx += d; else dy -= d; }
  if (s.exit) { const e = s.exit, d = slide(t, e.t0, e.dur || .3, e.dist ?? 1.2, 'out'); if (e.to === 'left') dx -= d; else if (e.to === 'right') dx += d; else dy -= d; }
  if (s.turn) { const u = clamp((t - s.turn.t0) / (s.turn.dur || .13)); const c = Math.cos(Math.PI * u); flip *= c >= 0 ? 1 : -1; sx *= Math.max(.08, Math.abs(c)); }

  // secondary 2-phase fx (refs: steam puffs re-emitted every 8-10 frames ≈3.5 Hz; sweat/laugh lines similar)
  if (s.fx !== false && /^(angry|worried|laugh|shocked|excited|proud|dizzy|exhausted|scared)$/.test(expr)) fx = (Math.floor(t * 7 + hash(seed) * 2) % 2) ? '2' : '';

  card.position.x += dx; card.position.y += dy; card.position.z += dz;
  card.rotation.z += rz;
  card.scale.x *= sx * flip; card.scale.y *= sy;
  const key = cardKey(role, expr, pose, { mouth, eyes, legs, fx });
  card.setLook(key);
  return { key, landed, legs, mouth, eyes };
}

// texture budget helper: list every key a spec can produce over [t0,t1] (sampled at 30 fps)
export function keysFor(card, spec, t0, t1) {
  const set = new Set();
  const fake = { position: { x: 0, y: 0, z: 0 }, rotation: { z: 0 }, scale: { x: 1, y: 1 }, hgt: card.hgt, role: card.role, name: card.name, setLook: (k) => set.add(k) };
  for (let t = t0; t < t1; t += 1 / FPS) { fake.position.x = fake.position.y = fake.position.z = 0; fake.rotation.z = 0; fake.scale.x = fake.scale.y = 1; act(fake, t, spec); }
  return [...set];
}
