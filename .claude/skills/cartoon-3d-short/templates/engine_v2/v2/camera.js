// v2 CAMERA: continuous "drone / FPV" camera language, measured from the new references (motion_profile.py):
//   hold (<1.5 px/f) only 15-24 % of frames, slow creep 17-20 %, FAST (>12 px/f) 29-41 %, median speed 5.5-7.8 px/f,
//   peaks 20-73 px/f, push-in on 27-53 % of frames, ZERO hard cuts: every place change is a camera flight
//   (fly-through, follow-the-object, whip pan, rise-and-drop) smeared by motion blur.
// The v1 skill (80 % holds, glides 18-40 f) is the single biggest reason our shorts feel static next to them.
//
// Everything is a PURE function of the frame number (Remotion renders out of order). A shot = list of segments;
// the camera state is {pos:[x,y,z], look:[x,y,z], fov, roll}. Use camAt(f) for the current frame and camAt(f-1)
// for the motion-blur reprojection (post.update({ prevVP })).
import * as THREE from "three";

// ---------------------------------------------------------------- easing
export const ease = {
  linear: (t) => t,
  smooth: (t) => t * t * (3 - 2 * t),
  smoother: (t) => t * t * t * (t * (6 * t - 15) + 10),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),     // reference "burst": peak speed in the first third
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  inCubic: (t) => t * t * t,
  /** fast-in, long settle with a hair of overshoot (whip pans) */
  outBack: (t, s = 1.2) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------- splines (arc-length parameterised)
export class Path {
  /** points: [[x,y,z],...]; closed: loop; tension: catmullrom type */
  constructor(points, { closed = false, type = "centripetal" } = {}) {
    this.curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, type);
    this.curve.arcLengthDivisions = 400;
    this.length = this.curve.getLength();
  }
  at(u) { return this.curve.getPointAt(clamp01(u)).toArray(); }
  tangent(u) { return this.curve.getTangentAt(clamp01(u)).toArray(); }
  /** signed horizontal curvature (for banking): >0 = turning left */
  turn(u, du = 0.01) {
    const a = this.curve.getTangentAt(clamp01(u - du)), b = this.curve.getTangentAt(clamp01(u + du));
    return Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z) / (2 * du);
  }
}

// ---------------------------------------------------------------- rigs: each returns s(f) => state
/** static framing that still CREEPS (no dead holds): push = % of distance per frame toward look (ref: 0.15-0.35) */
export function hold({ pos, look, fov = 40, roll = 0, push = 0.25, drift = [0, 0, 0] }, f0) {
  return (f) => {
    const k = (f - f0) * push / 100;
    const p = lerp3(pos, look, k);
    return { pos: [p[0] + drift[0] * (f - f0), p[1] + drift[1] * (f - f0), p[2] + drift[2] * (f - f0)], look, fov, roll };
  };
}
/** A→B move. ease 'outExpo' = reference burst (fast start, long settle); 'smoother' = classic glide */
/** arc (m): lift the path in the middle (swoops over the scene instead of cutting through it). a may be a rig
 *  state taken from the previous rig, e.g. move(prevRig(f0), target, f0, dur) - then use blend 0 in sequence(). */
export function move(a, b, f0, dur, e = "outExpo", arc = 0) {
  return (f) => {
    const t = (ease[e] || e)(clamp01((f - f0) / dur));
    const p = lerp3(a.pos, b.pos, t); p[1] += Math.sin(Math.PI * t) * arc;
    return { pos: p, look: lerp3(a.look, b.look, t), fov: lerp(a.fov ?? 40, b.fov ?? 40, t), roll: lerp(a.roll ?? 0, b.roll ?? 0, t) };
  };
}
/** FPV fly-through along a path: looks ahead along the path, banks into turns. heightAt(x,z) keeps min clearance. */
export function flyThrough(path, f0, dur, { lookAhead = 0.06, bank = 0.35, maxRoll = 18, fov = 55, e = "inOutSine", heightAt = null, clearance = 1.5, lookOffset = [0, -0.6, 0] } = {}) {
  return (f) => {
    const u = (ease[e] || e)(clamp01((f - f0) / dur));
    const p = path.at(u), la = path.at(Math.min(1, u + lookAhead));
    if (heightAt) p[1] = Math.max(p[1], heightAt(p[0], p[2]) + clearance);
    const roll = Math.max(-maxRoll, Math.min(maxRoll, path.turn(u) * bank * 10));
    return { pos: p, look: [la[0] + lookOffset[0], la[1] + lookOffset[1], la[2] + lookOffset[2]], fov, roll };
  };
}
/** drone pass: travel along a straight line at height h while tilting from far to near (road-to-horizon shots) */
export function drone({ from, to, look, lookTo = look, fov = 50, roll = 0 }, f0, dur, e = "inOutSine") {
  return (f) => {
    const t = (ease[e] || e)(clamp01((f - f0) / dur));
    return { pos: lerp3(from, to, t), look: lerp3(look, lookTo, t), fov, roll };
  };
}
/** follow an animated object analytically: target(f) => [x,y,z]. lag in frames (sample the target in the past). */
export function follow(target, { offset = [0, 2, -6], lookOffset = [0, 1, 0], lag = 6, fov = 45, roll = 0, orbitDeg = 0, f0 = 0 } = {}) {
  return (f) => {
    const p = target(f - lag), q = target(f);
    const a = (orbitDeg * Math.PI / 180) * (f - f0) / 30;
    const ox = offset[0] * Math.cos(a) - offset[2] * Math.sin(a), oz = offset[0] * Math.sin(a) + offset[2] * Math.cos(a);
    return { pos: [p[0] + ox, p[1] + offset[1], p[2] + oz], look: [q[0] + lookOffset[0], q[1] + lookOffset[1], q[2] + lookOffset[2]], fov, roll };
  };
}
/** orbit around a point (reveal / hero shots) */
export function orbit({ center, radius, height, a0, a1, fov = 40, lookY = 1.2, roll = 0 }, f0, dur, e = "inOutSine") {
  return (f) => {
    const t = (ease[e] || e)(clamp01((f - f0) / dur)), a = (a0 + (a1 - a0) * t) * Math.PI / 180;
    return { pos: [center[0] + Math.sin(a) * radius, center[1] + height, center[2] + Math.cos(a) * radius], look: [center[0], center[1] + lookY, center[2]], fov, roll };
  };
}
/** whip pan: camera stays, look swings fast (motion blur does the rest). 8-14 frames in the reference. */
export function whipPan(a, lookB, f0, dur = 10, rollKick = 6) {
  return (f) => {
    const t = clamp01((f - f0) / dur), k = ease.outBack(t, 0.6);
    return { pos: a.pos, look: lerp3(a.look, lookB, k), fov: a.fov ?? 40, roll: (a.roll ?? 0) + Math.sin(Math.PI * t) * rollKick };
  };
}
/** crane: rise + tilt down (establishing reveals: start low behind a prop, rise over it) */
export function crane({ base, look, h0, h1, back0 = 0, back1 = 0, fov = 45 }, f0, dur, e = "smoother") {
  return (f) => {
    const t = (ease[e] || e)(clamp01((f - f0) / dur));
    return { pos: [base[0], base[1] + lerp(h0, h1, t), base[2] + lerp(back0, back1, t)], look, fov, roll: 0 };
  };
}
/** dolly zoom (vertigo) on a subject: keeps subject size while fov changes */
export function dollyZoom({ subject, dir = [0, 0, 1], dist0, fov0 = 30, fov1 = 70, y = 1.4 }, f0, dur, e = "smoother") {
  const w = 2 * dist0 * Math.tan((fov0 * Math.PI) / 360);
  return (f) => {
    const t = (ease[e] || e)(clamp01((f - f0) / dur)), fov = lerp(fov0, fov1, t);
    const d = w / (2 * Math.tan((fov * Math.PI) / 360));
    return { pos: [subject[0] + dir[0] * d, y, subject[2] + dir[2] * d], look: [subject[0], y, subject[2]], fov, roll: 0 };
  };
}

// ---------------------------------------------------------------- sequencing
/** Chain rigs. keys: [{f, rig, blend}] — at key.f the camera hands over from the previous rig to rig over `blend`
 *  frames (smoother blend of BOTH live rigs, so there is never a dead stop). blend 0 = hard cut (avoid: ref has 0). */
export function sequence(keys) {
  return (f) => {
    let i = 0;
    while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
    const cur = keys[i].rig(f);
    const k = keys[i], prev = i > 0 ? keys[i - 1] : null;
    if (prev && k.blend > 0 && f < k.f + k.blend) {
      const t = ease.smoother(clamp01((f - k.f) / k.blend)), a = prev.rig(f);
      return { pos: lerp3(a.pos, cur.pos, t), look: lerp3(a.look, cur.look, t), fov: lerp(a.fov, cur.fov, t), roll: lerp(a.roll, cur.roll, t) };
    }
    return cur;
  };
}

/** impact shake: sign flips every frame, decays over `len` frames (v1 rule kept) + low-freq handheld option */
export function withShake(rig, kicks = [], { amp = 0.06, len = 7, handheld = 0 } = {}) {
  return (f) => {
    const s = rig(f);
    let dy = 0, dr = 0;
    for (const k of kicks) {
      const d = f - k.f;
      if (d >= 0 && d < (k.len ?? len)) { const a = (k.amp ?? amp) * Math.pow(1 - d / (k.len ?? len), 2) * (d % 2 ? -1 : 1); dy += a; dr += a * 20; }
    }
    if (handheld > 0) { dy += handheld * (Math.sin(f * 0.13) * 0.6 + Math.sin(f * 0.31 + 1) * 0.4) * 0.02; dr += handheld * Math.sin(f * 0.07 + 2) * 0.4; }
    return { ...s, pos: [s.pos[0], s.pos[1] + dy, s.pos[2]], roll: s.roll + dr };
  };
}

// ---------------------------------------------------------------- apply
const _v = new THREE.Vector3();
export function applyCam(camera, s) {
  camera.position.set(...s.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(_v.set(...s.look));
  if (s.roll) camera.rotateZ((s.roll * Math.PI) / 180);
  if (camera.fov !== s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();
  return camera;
}
/** view-projection at an arbitrary frame (for motion blur: prevVP = vpAt(rig, f - 1, camera)) */
export function vpAt(rig, f, camera) {
  const c = camera.clone(); applyCam(c, rig(f)); c.updateProjectionMatrix();
  return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
}

/** screen-speed audit of a rig against the reference profile (px/frame at 1080 wide, projected look point + parallax proxy) */
export function auditRig(rig, f0, f1, camera) {
  const c = camera.clone(), sp = [];
  let prev = null;
  for (let f = f0; f <= f1; f++) {
    applyCam(c, rig(f));
    const q = new THREE.Vector3(...rig(f).look).add(new THREE.Vector3(0.7, 0.3, 0)).project(c);
    if (prev) sp.push(Math.hypot(q.x - prev.x, q.y - prev.y) * 540);
    prev = q;
  }
  const hold = sp.filter((s) => s < 1.5).length / sp.length, fast = sp.filter((s) => s >= 12).length / sp.length;
  return { holdPct: +(hold * 100).toFixed(1), fastPct: +(fast * 100).toFixed(1), median: sp.sort((a, b) => a - b)[sp.length >> 1] };
}

// ---------------------------------------------------------------- KEY TRACK (Standard ab Copper V2; vorher in jeder Story kopiert, CM-07)
// keys: [f, S | (f) => S, ease, burstY, noCreep]
//   S = { pos:[x,y,z], look:[x,y,z], fov, roll }. A function key MUST be pure (where/head/SPOT): never read state that
//   cast.act() writes (handPos), because pick/partial renders then see the previous frame's value (CM-29).
//   ease: "inOutSine" (default) | "linear" | "hold" | "burst" (fast start, long settle) | "cut" (hold the previous key
//   until this frame, then jump) | any ease name / function.
//   burstY: lifts the path in an arc (sin) by this many units.
//   noCreep: "linear"/"hold" keys >= 12 f get a baked creep (arc ±arcDeg/f + push) so holds never die; set 1 for framed holds
//   where the subject must stay put (CM-28: creep pushed Jack out of frame / the camera into his head).
//   end: loop length; the calm drift is periodic over `end` so a looping short closes exactly (drift: false = off).
const _cl01 = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const _D2R = Math.PI / 180, _TAU = Math.PI * 2;
export const burstEase = (() => { const n = 400, tab = new Float32Array(n + 1); let acc = 0; const v = (t) => (t < 0.1 ? t / 0.1 : Math.exp(-(t - 0.1) * 5.5));
  for (let i = 0; i <= n; i++) { tab[i] = acc; acc += v(i / n) / n; } for (let i = 0; i <= n; i++) tab[i] /= acc; return (t) => tab[Math.round(_cl01(t) * n)]; })();
export function camTrack(keys, { end = Infinity, arcDeg = 0.12, push: PUSH = 0.07, drift = true } = {}) {
  const ARC = (i) => (i % 2 ? 1 : -1) * arcDeg * _D2R;
  const wrap = (f) => (f < 0 ? f + end : f >= end ? f - end : f);
  const st = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  const bake = (s, arc, push) => { let pos = lerp3(s.pos, s.look, push); const ox = pos[0] - s.look[0], oz = pos[2] - s.look[2], c = Math.cos(arc), sn = Math.sin(arc);
    pos = [s.look[0] + ox * c - oz * sn, pos[1], s.look[2] + ox * sn + oz * c]; return { ...s, pos }; };
  for (let i = 0; i + 1 < keys.length; i++) { const a = keys[i], b = keys[i + 1], n = b[0] - a[0];
    if ((b[2] === "linear" || b[2] === "hold") && n >= 12 && b[0] < end && !b[4]) { const s0 = b[1], arc = ARC(i) * Math.min(n, 60), push = PUSH * Math.min(1, n / 40);
      b[1] = (f) => bake(typeof s0 === "function" ? s0(f) : s0, arc, push); } }
  const dA = new THREE.Vector3(), dB = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();
  return (f) => {
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1]; let s;
    if (!b || f < a[0]) s = { ...st(a, f) };
    else if (b[2] === "cut") s = { ...st(a, f) };
    else {
      const en = b[2] || "inOutSine", e = en === "hold" || en === "lin" || en === "linear" ? ease.linear : en === "burst" ? burstEase : ease[en] || en;
      const t = e(_cl01((f - a[0]) / (b[0] - a[0]))), A = st(a, f), B = st(b, f), p = lerp3(A.pos, B.pos, t);
      p[1] += Math.sin(Math.PI * t) * (b[3] || 0);
      dA.set(A.look[0] - A.pos[0], A.look[1] - A.pos[1], A.look[2] - A.pos[2]); dB.set(B.look[0] - B.pos[0], B.look[1] - B.pos[1], B.look[2] - B.pos[2]);
      const la = dA.length(), lb = dB.length(); dA.normalize(); dB.normalize();
      if (dA.dot(dB) < -0.999) dB.x += 0.02;
      qa.setFromUnitVectors(dA, dB.normalize()); q.identity().slerp(qa, t); const d = dA.clone().applyQuaternion(q).multiplyScalar(lerp(la, lb, t));
      s = { pos: p, look: [p[0] + d.x, p[1] + d.y, p[2] + d.z], fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) };
    }
    if (drift) {   // calm drift, periodic over `end` (less on macros + ultra-wides)
      const fw = isFinite(end) ? wrap(f) : f, P = isFinite(end) ? end : 1920, th = (0.8 * Math.sin(_TAU * 6 * fw / P) + 0.2 * Math.sin(_TAU * 16 * fw / P + 1.3)) * _D2R;
      const dx = s.look[0] - s.pos[0], dz = s.look[2] - s.pos[2], dh = Math.hypot(dx, dz) || 1, k = Math.min(dh, 20) / dh, cx = s.pos[0] + dx * k, cz = s.pos[2] + dz * k;
      const ox = s.pos[0] - cx, oz = s.pos[2] - cz, small = s.fov > 80 ? 0.35 : s.fov < 30 ? 0.25 : 1, c = Math.cos(th * small), sn = Math.sin(th * small);
      s.pos = [cx + ox * c - oz * sn, s.pos[1] + 0.02 * small * Math.sin(_TAU * 13 * fw / P + 0.7), cz + ox * sn + oz * c]; }
    return s;
  };
}
/** camera state helper for camTrack keys */
export const camS = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// ---------------------------------------------------------------- camShots (2026-12-17, Cher Ami V3 root cause [CM-46])
// camTrack eases EVERY key (inOutSine default) -> multi-key moves stop at each key. camShots keeps shots separate (cuts are
// exact) and inside a shot runs a Catmull-Rom spline through the keys, POSITION and TARGET each on their own curve
// (continuous tangents, no stop at inner keys). Optional ease only at the shot ends: {ease: "in"|"out"|"inOut"} per shot.
// shots: [{ f: firstFrame, keys: [[f, {pos, look, fov, roll}] | [f, (f)=>state], ...], ease? }, ...]  (keys may be functions of f)
// returns rig(f) with rig.cuts = [first frames of shots 2..n]
export function camShots(shots, { end = Infinity } = {}) {
  const S = shots.slice().sort((a, b) => a.f - b.f);
  const val = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return p1.map((_, i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u3)); };
  const ez = { in: (t) => t * t, out: (t) => 1 - (1 - t) * (1 - t), inOut: (t) => t * t * (3 - 2 * t) };
  const rig = (f) => {
    let si = 0; for (let i = 0; i < S.length; i++) if (f >= S[i].f) si = i;
    const sh = S[si], K = sh.keys, a = K[0][0], b = K[K.length - 1][0];
    if (K.length === 1) return { roll: 0, ...val(K[0], f) };
    let tf = Math.min(b, Math.max(a, f));
    if (sh.ease && ez[sh.ease]) tf = a + (b - a) * ez[sh.ease]((tf - a) / Math.max(1e-6, b - a));
    let i = 0; while (i + 2 < K.length && tf >= K[i + 1][0]) i++;
    const k1 = K[i], k2 = K[i + 1], k0 = K[i - 1] || null, k3 = K[i + 2] || null, u = (tf - k1[0]) / Math.max(1e-6, k2[0] - k1[0]);
    const A = val(k1, f), B = val(k2, f), P0 = k0 ? val(k0, f) : null, P3 = k3 ? val(k3, f) : null;
    const ext = (p, q) => p.map((v, j) => 2 * v - q[j]);   // mirrored end point = natural end tangent
    const pick = (key) => cr(P0 ? P0[key] : ext(A[key], B[key]), A[key], B[key], P3 ? P3[key] : ext(B[key], A[key]), u);
    const fv = cr([P0 ? P0.fov ?? 40 : 2 * (A.fov ?? 40) - (B.fov ?? 40)], [A.fov ?? 40], [B.fov ?? 40], [P3 ? P3.fov ?? 40 : 2 * (B.fov ?? 40) - (A.fov ?? 40)], u)[0];
    return { pos: pick("pos"), look: pick("look"), fov: fv, roll: (A.roll ?? 0) + ((B.roll ?? 0) - (A.roll ?? 0)) * u };
  };
  rig.cuts = S.slice(1).map((s) => s.f); rig.shots = S;
  return rig;
}
