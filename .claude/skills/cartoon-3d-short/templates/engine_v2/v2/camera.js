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
