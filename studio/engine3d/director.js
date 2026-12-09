// ===== director.js — camera moves with intent + crowds (S06+) =====
// Reviews/user: "camera moves can still get better", "more figures in frame so it isn't lifeless".
//
// CAMERA (all return rigs T -> state, usable in R.run / R.chain like camrig rigs)
//   arcMove(A, B, { arc, rise, dur, ease, look })  curved path A->B: sideways bow (arc m) + vertical bow (rise m) =
//                                                   parallax instead of a straight slide; look target interpolates
//   follow(getPos, t0, { offset, look, fov, lead, sway })  track a moving subject (getPos(absTime) -> Vector3);
//                                                   offset is world-relative; lead = look ahead along velocity (s)
//   revolve(center, { r, h, a0, a1, fov, dur, lookY, r1, h1 })  orbit with radius/height change (spiral in/out)
//   speedRamp(rig, { at, dur, factor })            time-remap a rig: fast push then slow-mo glide (ramped T)
//   passBehind(subj, target, t0, { r, h, side, dur, fov, fov1 })  front of the subject -> over its shoulder: reveal
//                                                   what it is looking at (a person, the tower, a door)
// CROWDS
//   crowd(core, parent, { n, area | ring | line, roles, h, y, seed, exclude, prefix }) -> cards (with .home)
//   crowdAct(act, cards, t, { expr, pose, poses, hopAt, stagger, gaze, cheer, wave })  varied, staggered reactions
import * as THREE from 'three';
import * as R from './camrig.js';

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const v3 = a => Array.isArray(a) ? new THREE.Vector3(...a) : a.clone();
const sm = k => k * k * (3 - 2 * k);
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const h01 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function arcMove(A, B, { arc = 1.5, rise = .6, dur = 2, ease = sm, fov = null } = {}) {
  const pa = v3(A.pos), pb = v3(B.pos), la = v3(A.look), lb = v3(B.look);
  const dir = pb.clone().sub(pa); const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
  return T => { const k = ease(clamp(T / dur)), b = Math.sin(Math.PI * k);
    const p = pa.clone().lerp(pb, k).addScaledVector(side, arc * b); p.y += rise * b;
    const l = la.clone().lerp(lb, k);
    return R.state(p.toArray(), l.toArray(), fov ? lerp(fov[0], fov[1], k) : lerp(A.fov, B.fov, k)); };
}
export function follow(getPos, t0, { offset = [3, 1.6, 4], look = [0, 1.2, 0], fov = 46, lead = .25, sway = .15, offset1 = null, dur = 3 } = {}) {
  return T => { const t = t0 + T, p = getPos(t), p2 = getPos(t + lead); const k = sm(clamp(T / dur));
    const off = offset1 ? new THREE.Vector3(...offset).lerp(new THREE.Vector3(...offset1), k) : new THREE.Vector3(...offset);
    const pos = p.clone().add(off); pos.x += sway * Math.sin(T * .9); pos.y += sway * .4 * Math.sin(T * 1.3 + 1);
    const lk = p2.clone().add(new THREE.Vector3(...look));
    return R.state(pos.toArray(), lk.toArray(), fov); };
}
export function revolve(center, { r = 6, r1 = null, h = 1.6, h1 = null, a0 = 0, a1 = .6, fov = 46, fov1 = null, dur = 3, lookY = 1.2, ease = io } = {}) {
  const c = v3(center);
  return T => { const k = ease(clamp(T / dur)), a = lerp(a0, a1, k), rr = lerp(r, r1 ?? r, k), hh = lerp(h, h1 ?? h, k);
    return R.state([c.x + Math.sin(a) * rr, c.y + hh, c.z + Math.cos(a) * rr], [c.x, c.y + lookY, c.z], lerp(fov, fov1 ?? fov, k)); };
}
// S07 (user: "camera moves that go BEHIND the person so something new in front of him appears"):
// start in front of the subject (face visible, the target is behind the lens), swing round the subject on radius r
// and end over its shoulder looking past it at the target, which is revealed. subj/target: Vector3 or fn(absT)->Vector3.
export function passBehind(subj, target, t0, { r = 2.6, r1 = null, h = 1.55, h1 = null, side = 1, a0 = .35, a1 = null, dur = 2.4, fov = 40, fov1 = null, lookH = 1.35, shoulder = .3, lookMix = .82, ease = io } = {}) {
  const P = x => typeof x === 'function' ? x : () => v3(x);
  const S = P(subj), X = P(target);
  return T => { const t = t0 + T, s = S(t), x = X(t), k = ease(clamp(T / dur));
    const d = x.clone().sub(s); d.y = 0; d.normalize();
    const base = Math.atan2(d.x, d.z), ang = base + side * lerp(a0, a1 ?? (Math.PI - .18), k), rr = lerp(r, r1 ?? r * 1.15, k);
    const pos = new THREE.Vector3(s.x + Math.sin(ang) * rr, s.y + lerp(h, h1 ?? h + .25, k), s.z + Math.cos(ang) * rr);
    const sideV = new THREE.Vector3(d.z, 0, -d.x).multiplyScalar(side * shoulder * k); pos.add(sideV);   // settle off the shoulder
    const head = s.clone(); head.y += lookH;
    // blend the viewing DIRECTION (not the point): a far target (a 260 m tower) would otherwise drag the aim off the
    // subject at k = 0.01 already. lookMix < 1 keeps the subject's shoulder in frame.
    const dh = head.sub(pos).normalize(), dx = x.clone().sub(pos).normalize(), m = lookMix * Math.pow(k, 1.6);
    const qd = new THREE.Quaternion().setFromUnitVectors(dh, dx), qm = new THREE.Quaternion().slerp(qd, m);
    const lk = pos.clone().add(dh.applyQuaternion(qm).multiplyScalar(10));
    return R.state(pos.toArray(), lk.toArray(), lerp(fov, fov1 ?? fov, k)); };
}
// S07 (user: "characters are sometimes not properly in the shot"): after the rig has placed the camera, nudge its
// aim (yaw/pitch) and, if needed, widen the fov so every listed subject (cards or Vector3) sits inside the safe box
// (default x .12-.88, heads y .12-.62 = above the caption band). Deterministic, no smoothing needed because subjects
// and rigs are continuous. Call: DR.keepInFrame(cam, [card, card, V(...)], { x, y, maxFov, weight })
export function keepInFrame(cam, subjects, o = {}) {
  // S07 v2: continuous by construction — subjects count even while post() hides them (no jumps when a card is culled
  // near the lens), points behind the camera are clamped instead of dropped, and an optional `extra` target list is
  // BLENDED in with `extraW` 0..1 (slerp between the two corrected orientations) so a reveal never snaps.
  const { extra = null, extraW = 0 } = o;
  if (extra && extraW > 0) {
    const q0 = cam.quaternion.clone(), f0 = cam.fov;
    keepCore(cam, subjects, o); const qa = cam.quaternion.clone(), fa = cam.fov;
    cam.quaternion.copy(q0); cam.fov = f0; cam.updateProjectionMatrix();
    keepCore(cam, [...subjects, ...extra], o); const qb = cam.quaternion.clone(), fb = cam.fov;
    const w = Math.min(1, Math.max(0, extraW)), k = w * w * (3 - 2 * w);
    cam.quaternion.copy(qa).slerp(qb, k); cam.fov = fa + (fb - fa) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return;
  }
  keepCore(cam, subjects, o);
}
function keepCore(cam, subjects, { x = [.12, .88], y = [.12, .62], maxFov = 62, weight = 1, feet = false } = {}) {
  if (!subjects || !subjects.length) return;
  const pts = []; for (const s of subjects) { if (!s) continue; if (s.isVector3) { pts.push(s.clone()); continue; }
    const w = s.getWorldPosition(new THREE.Vector3()), H = s.hgt || 1.7; pts.push(w.clone().add(new THREE.Vector3(0, H * .9, 0)), w.clone().add(new THREE.Vector3(0, H * (feet ? .05 : .45), 0))); }
  if (!pts.length) return;
  const fwd = new THREE.Vector3(), rel = new THREE.Vector3();
  for (let pass = 0; pass < 3; pass++) {
    cam.updateMatrixWorld(); cam.getWorldDirection(fwd); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      rel.copy(p).sub(cam.position); const d = rel.dot(fwd);
      if (d < .2) rel.addScaledVector(fwd, .2 - d);        // behind / beside the lens: clamp just in front (continuous)
      const q = rel.add(cam.position).project(cam); const sx = (q.x + 1) / 2, sy = (1 - q.y) / 2;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    const cl = v => Math.max(-1.5, Math.min(2.5, v)); x0 = cl(x0); x1 = cl(x1); y0 = cl(y0); y1 = cl(y1);
    let dx = 0, dy = 0; if (x0 < x[0]) dx = x0 - x[0]; if (x1 > x[1]) dx = (x1 - x[1]) + (dx < 0 ? dx : 0); if (x0 < x[0] && x1 > x[1]) dx = (x0 + x1) / 2 - .5;
    if (y0 < y[0]) dy = y0 - y[0]; if (y1 > y[1]) dy = y1 - y[1]; if (y0 < y[0] && y1 > y[1]) dy = (y0 + y1) / 2 - (y[0] + y[1]) / 2;
    const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
    const yaw = -Math.atan(dx * 2 * th) * weight * .7, pitch = -Math.atan(dy * 2 * tv) * weight * .7;
    if (Math.abs(yaw) > 1e-5) cam.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), yaw);
    if (Math.abs(pitch) > 1e-5) cam.rotateX(pitch);
    const need = Math.max((x1 - x0) / (x[1] - x[0]), (y1 - y0) / (y[1] - y[0]));
    if (need > 1 && cam.fov < maxFov) { cam.fov = Math.min(maxFov, 2 * Math.atan(tv * Math.min(need, 1.6)) * 180 / Math.PI); cam.updateProjectionMatrix(); }
  }
}
export function speedRamp(rig, { at = .3, dur = .5, factor = 3 } = {}) {
  // T' advances `factor`x faster inside [at, at+dur], then normal: a punchy whoosh into a slow glide
  return T => { const extra = (factor - 1) * (T < at ? 0 : T < at + dur ? (T - at) - (T - at) ** 2 / (2 * dur) : dur / 2); return rig(T + extra); };
}

// ---------------- crowds ----------------
export function crowd(core, parent, { n = 12, area = null, ring = null, line = null, roles = ['helper1', 'helper2', 'helper3'], h = [1.55, 1.8], y = null, seed = 1, exclude = null, prefix = 'crowd' } = {}) {
  const out = []; let guard = 0, i = 0;
  while (out.length < n && guard++ < n * 20) {
    const r = k => h01(seed * 31.7 + i * 7.3 + k); i++;
    let x, z;
    if (line) { const u = out.length / Math.max(1, n - 1); x = lerp(line[0], line[2], u) + (r(1) - .5) * (line[4] ?? .4); z = lerp(line[1], line[3], u) + (r(2) - .5) * (line[4] ?? .4); }
    else if (ring) { const a = r(1) * Math.PI * 2, rr = Math.sqrt(ring[2] ** 2 + r(2) * (ring[3] ** 2 - ring[2] ** 2)); x = ring[0] + Math.cos(a) * rr; z = ring[1] + Math.sin(a) * rr; }
    else { x = lerp(area[0], area[2], r(1)); z = lerp(area[1], area[3], r(2)); }
    if (exclude && exclude(x, z)) continue;
    if (out.some(c => Math.hypot(c.position.x - x, c.position.z - z) < .55)) continue;
    const hh = lerp(h[0], h[1], r(3)); const m = core.card(hh); m.hgt = hh; m.role = roles[out.length % roles.length]; m.name = `${prefix}_${out.length}_${seed}`;
    parent.add(m); m.position.set(x, y ? y(x, z) : 0, z); m.userData.seed = r(4); out.push(m);
  }
  return out;
}
const POSES = ['raise', 'wave', 'cheeks', 'point', 'laugh', 'hips', 'gesture', 'clap', 'fists'];
// S07: cheering crowds pump their arms in time with their hops (raise<->raise2, clap<->clap2 ...), idle crowds fidget
// (idle/hips/think/gesture every 2.5-5 s, eased by act()'s pose tweens); blinks are 'lite' to save textures.
export function crowdAct(act, cards, t, { expr = 'happy', pose = null, poses = null, hopAt = null, stagger = .07, gaze = '', cheer = false, wave = false, still = false, fidget = true } = {}) {
  cards.forEach((c, i) => { const s = c.userData.seed ?? h01(i);
    let P = pose || (cheer ? (poses || POSES)[Math.floor(s * (poses || POSES).length)] : wave ? 'wave' : (s < .5 ? 'idle' : 'hips'));
    if (!pose && !cheer && !wave && fidget) { const per = 2.5 + s * 2.5, k = Math.floor((t + s * 9) / per); P = ['idle', 'hips', 'idle', 'think', 'idle', 'gesture'][(k + Math.floor(s * 6)) % 6]; }
    const spec = { expr: Array.isArray(expr) ? expr[Math.floor(s * expr.length)] : expr, pose: P, gaze, blinkMode: 'lite', lod: true };
    if (hopAt != null) spec.hop = { t0: hopAt + i * stagger * (.6 + s * .8), h: .05 + s * .06 };
    if (cheer && !still) { const per = 1.1 + s * .6; spec.hop = { t0: Math.floor((t + s * per) / per) * per - s * per, h: .04 + s * .05 }; spec.pump = { hz: 2 / per, ph: s * 6.28 }; }
    act(c, t, spec); });
}
