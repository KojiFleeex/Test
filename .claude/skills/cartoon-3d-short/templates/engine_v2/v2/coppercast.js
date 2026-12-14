// coppercast.js - CAST + ACTING for "Why Old Ships Wore Copper Pants" (HMS Alarm 1761). Owner: cast builder.
// makeCopperCast(scene, { words, talk, captain = true, pantsOnLine = true })
//   -> { cast, P, act(f, t, ctx), where(name, f, ctx), handPos(name, hand, out), holds(), hatTop(name, out), props, tune, targets(), featured, reachErr }
//   f   = VOICE frame (copper_layout SHOTS / KEY / HERO), t = world seconds the pieces animate on (default f/30)
//   ctx = { cam (THREE camera, REQUIRED: faceCam + gaze), groundAt?(x, z) -> y (world heightAt), alarmDeck?(f) (unused), W?(sf) }
// act() positions + poses EVERY piece; a piece is visible only inside its windows (TRACKS below = acting plan of REGIE.md).
// Costumes are built on top of StickPuppet here (stick3d.js / icecast.js / props.js untouched; helpers copied from icecast).
// ARMS: every arm pose comes from this module (ARML library + own spring blend between seq entries); hand contacts use an
//   analytic IK on the stick3d rubber-hose chain (solved in the shoulder frame, 3 pose passes) -> hands TOUCH world points.
// HAND TARGETS come from `tune` (defaults from copper_layout SPOT + guesses where the world geometry is unknown). The story /
//   lead sets the real points once (e.g. CC.tune.boltWorld = bolt head on the real careened hull); stand spots follow the
//   targets (workstand: same direction as the contract SPOT, at arm's length), so contact survives world changes.
// LOOP: from LOOP_IN Jack (+ captain) replay their hook window on ff = f - END (<= 0): frame END == frame 0 exactly.
import * as THREE from "three";
import { StickPuppet, hash, spr } from "./stick3d.js";
import * as PR from "./props.js";
import { SPOT, SHOTS, END, PRE, BOARD, DOCK_Y, R } from "./stories/copper_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const INKM = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const LOOP_IN = 1900;              // Jack lands on his hook mark here (4 board-game hops 1872-1900), then replays f-END
const TY = BOARD.tableY;

/** keyed track: keys [[f, v], ...] (v number | array) -> smoothstep between neighbours, clamped at the ends */
export function kf(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f < f1) { const k = f1 > f0 ? sm((f - f0) / (f1 - f0)) : 1; return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k; } }
  return keys[keys.length - 1][1];
}
/** work stand: [x, z] at distance d from the 3D target t, in the direction of `from` ([x, z], the contract SPOT) */
const ws = (t, from, d) => { const dx = from[0] - t[0], dz = from[1] - t[2], L = Math.hypot(dx, dz) || 1; return [t[0] + (dx / L) * d, t[2] + (dz / L) * d]; };
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm3 = (a) => { const L = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / L, a[1] / L, a[2] / L]; };
const yawTo = (from, to) => Math.atan2(to[0] - from[0], (to.length === 3 ? to[2] : to[1]) - from[1]);

// ================================================================ rubber-hose arm IK (writes the stick3d link rotations after pose())
// The hose (6 links of LL + hand tip, total 0.66 local) is bent as a uniform planar arc whose chord = shoulder->target and whose
// bulge (elbow) points to `pole`; link 0 gets the plane rotation, links 1-5 an equal bend about local X. Pure function of the target.
const NL = 6, LL = 0.105, TIP = LL + 0.03, REACH = 5 * LL + TIP;
const _m = new THREE.Matrix4(), _rx = new THREE.Matrix4(), _t = new THREE.Matrix4().makeTranslation(0, -LL, 0);
function canon(alpha, tip, mid) {   // canonical arm (link0 identity, joints Rx(alpha)) -> tip + link3 origin
  _m.identity(); for (let k = 1; k < NL; k++) { _m.multiply(_t); if (k === 3) mid.set(0, 0, 0).applyMatrix4(_m); _m.multiply(_rx.makeRotationX(alpha)); }
  return tip.set(0, -TIP, 0).applyMatrix4(_m);
}
const _ct = V(), _cm = V(), _c = V(), _mh = V(), _cb = V(), _T = V(), _ph = V(), _tb = V(), _B1 = new THREE.Matrix4(), _B2 = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _qk = new THREE.Quaternion(), _qa = new THREE.Quaternion();
function arcIK(Tl, pole) {   // -> { q0 (link0 quaternion), alpha } for a target in shoulder-local units
  const d = Math.min(Tl.length(), REACH - 1e-4); let lo = 0, hi = 1.15;
  for (let i = 0; i < 22; i++) { const mi = (lo + hi) / 2; if (canon(mi, _ct, _cm).length() > d) lo = mi; else hi = mi; }
  const alpha = Math.max(0.015, (lo + hi) / 2); canon(alpha, _ct, _cm);
  _c.copy(_ct).normalize(); _mh.copy(_cm).addScaledVector(_c, -_cm.dot(_c)).normalize(); _cb.crossVectors(_c, _mh);
  _T.copy(Tl).normalize(); _ph.set(pole[0], pole[1], pole[2]).addScaledVector(_T, -_T.dot(_ph.set(pole[0], pole[1], pole[2]))); if (_ph.lengthSq() < 1e-6) _ph.set(1, 0, 0).addScaledVector(_T, -_T.x); _ph.normalize(); _tb.crossVectors(_T, _ph);
  _B1.makeBasis(_c, _mh, _cb); _B2.makeBasis(_T, _ph, _tb); _B2.multiply(_B1.transpose());
  return { q0: _q0.setFromRotationMatrix(_B2), alpha };
}
const linksOf = (p, idx) => { const L = []; let o = p.inner.userData.hands[idx].parent; for (let k = 5; k >= 0; k--) { L[k] = o; o = o.parent; } return L; };
const shoulderOf = (p, idx) => linksOf(p, idx)[0].parent;
const _inv = new THREE.Matrix4(), _tl = V();
/** put hand idx (1 = handA / right, 0 = handB / left) on world point tw, blended by k with the posed arm (p already posed) */
function reachArm(p, idx, tw, k, pole) {
  const s = idx ? 1 : -1, L = linksOf(p, idx), sh = L[0].parent; sh.updateWorldMatrix(true, false);
  _inv.copy(sh.matrixWorld).invert(); _tl.set(tw[0], tw[1], tw[2]).applyMatrix4(_inv);
  const { q0, alpha } = arcIK(_tl, pole || [s * 0.75, -0.55, -0.35]);
  L[0].quaternion.slerp(q0, k);
  _qk.setFromAxisAngle(_cb.set(1, 0, 0), alpha); for (let j = 1; j < NL; j++) { _qa.copy(L[j].quaternion).slerp(_qk, k); L[j].quaternion.copy(_qa); }
}

// ================================================================ arm library ([[sa, ea, fw] L = handB, [..] R = handA]); all arms are ours
const lerpA = (a, b, k) => a.map((arm, i) => arm.map((v, j) => v + ((b[i][j] ?? 0) - v) * k));
const holdPick = (t, sd, list, P, key = 0) => { const x = t / P + sd * 0.37 + key, n = Math.floor(x), u = (x - n) * P;
  const a = list[Math.floor(hash(n - 1 + sd * 13.1 + key) * list.length)], b = list[Math.floor(hash(n + sd * 13.1 + key) * list.length)]; return a === b ? b : lerpA(a, b, spr(u)); };
const IDLE_P = [[[0.28, 0.2, 0], [0.28, 0.2, 0]], [[0.3, 0.3, 0.1], [0.32, 0.35, 0.15]], [[0.3, 0.25, 0], [0.75, 1.9, -0.3]], [[0.38, 0.55, 0.35], [0.38, 0.55, 0.35]], [[0.75, 1.9, -0.3], [0.3, 0.25, 0]]];
const ARML = {
  idle: (t, sd) => holdPick(t, sd, IDLE_P, 2.7),
  rest: () => [[0.3, 0.3, 0.1], [0.3, 0.3, 0.1]],
  walk: (t, sd = 0) => { const p = t * 7.85 + sd; return [[0.25, 0.3, -0.38 * Math.sin(p)], [0.25, 0.3, 0.38 * Math.sin(p)]]; },
  lookup: (t) => [[0.42, 0.35, -0.3 + 0.04 * Math.sin(t * 2.1)], [0.42, 0.35, -0.3 + 0.04 * Math.sin(t * 2.3)]],   // hands slightly back, chest open
  hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]],
  whoa: (t) => [[0.85, 1.35, 0.75 + 0.03 * Math.sin(t * 17)], [0.85, 1.35, 0.75 + 0.03 * Math.sin(t * 19)]],   // hands fly up to the chest
  whoaR: () => [[0.85, 1.35, 0.75], [0.6, 1.6, 1.0]],
  pointDown: (t) => [[0.35, 0.45, -0.15], [0.6, 0.05, 1.05 + 0.04 * Math.sin(t * 7)]],
  present: () => [[0.75, 1.9, -0.3], [1.15, 0.25, 0.7]],
  presentL: () => [[1.2, 0.2, 0.45], [0.75, 1.9, -0.3]],     // left hand opens toward the thing on his left
  showFinger: (t) => [[0.75, 1.9, -0.3], [0.7, 2.2, 1.1 + 0.03 * Math.sin(t * 9)]],   // shows the clean finger at face height
  holdLook: () => [[0.32, 0.35, 0.15], [0.7, 1.75, 1.05]],   // looks at the thing in his right hand (chest height)
  scratchL: (t) => [[2.1, 2.3 + 0.18 * Math.sin(t * 14), 0.3], [0.7, 1.75, 1.05]],   // left hand scratches the head, right keeps the bolt head
  chin: (t) => [[0.75, 1.9, -0.3], [0.55, 2.45 + 0.05 * Math.sin(t * 3), 1.05]],
  wipe: (t) => [[2.0, 2.2 + 0.25 * Math.sin(t * 11), 0.55], [0.5, 1.5, 0.6]],      // wipes the brow
  hammerUp: () => [[0.3, 0.3, 0.1], [1.05, 2.2, 0.55]],      // hammer resting on the right shoulder
  hammerUpL: () => [[1.05, 2.2, 0.55], [0.75, 1.9, -0.3]],
  holdUp2: () => [[0.85, 1.25, 1.0], [0.85, 1.25, 1.0]],
  bolts2: (t) => [[0.75, 1.55, 1.05 + 0.03 * Math.sin(t * 5)], [0.75, 1.55, 1.05 + 0.03 * Math.sin(t * 5.6)]],
  stubLook: () => [[0.32, 0.3, 0.1], [0.75, 1.9, 1.0]],
  sad: () => [[0.1, 0.1, 0.05], [0.6, 1.6, 0.9]],
  shrug: () => [[1.15, 1.9, 0.35], [1.15, 1.9, 0.35]],
  telescope: () => [[0.75, 1.9, -0.3], [0.8, 2.3, 1.0]],
  lantern: (t) => [[0.3, 0.3, 0.1 + 0.03 * Math.sin(t * 1.7)], [0.3, 1.45, 0.75]],
  hopCrouch: () => [[0.55, 0.6, -0.55], [0.55, 0.6, -0.55]],  // arms swing back before the jump
  hopAir: (t) => [[2.3 + 0.2 * Math.sin(t * 20), 0.5, 0.35], [2.3 + 0.2 * Math.sin(t * 21), 0.5, 0.35]],
  tossL: (t, sd, si = 0) => { const k = sm(si / 0.15), k2 = sm((si - 0.15) / 0.12); return [lerpA([[0.7, 1.8, 1.0]], [[2.7, 0.2, -0.7]], k2)[0].map((v, j) => lerp([0.4, 0.4, 0.3][j], v, k)), [0.6, 1.5, 0.9]]; },
};
const BUILTIN = new Set(["idle", "walk", "run", "point", "shrug", "think", "scratch", "tada", "cheer", "wave", "clap", "reach", "grab", "carry", "hold", "beat"]);
const armsOf = (name, t, sd, si) => (ARML[name] || ARML.idle)(t, sd, si);

// ================================================================ costume (copied + extended from icecast.js)
const LATHE = {
  short: [[0.06, 1.63], [0.11, 1.59], [0.145, 1.52], [0.155, 1.38], [0.16, 1.22], [0.165, 1.08], [0.16, 1.0]],     // sailor's short jacket
  waist: [[0.06, 1.63], [0.11, 1.59], [0.14, 1.52], [0.15, 1.38], [0.155, 1.2], [0.158, 1.03], [0.152, 0.97]],
  tunic: [[0.06, 1.63], [0.11, 1.59], [0.145, 1.52], [0.158, 1.38], [0.168, 1.2], [0.185, 1.0], [0.195, 0.9]],
  long:  [[0.06, 1.64], [0.11, 1.6], [0.145, 1.52], [0.155, 1.4], [0.16, 1.22], [0.18, 1.04], [0.205, 0.86], [0.225, 0.72]],
};
const rAt = (prof, y) => { for (let i = 0; i + 1 < prof.length; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y <= y0 && y >= y1) return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return prof[prof.length - 1][0]; };
function stripeTex(a, b, n) { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const x = c.getContext("2d");
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, (i * 128) / n, 4, 128 / n); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; return t; }
function lathe(body, prof, mat, { phi = null, ink = 1.12 } = {}) {
  const g = phi ? new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 16, -phi, 2 * phi) : new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 28);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; body.add(m); const i = new THREE.Mesh(g, INKM); i.scale.set(ink, 1, ink); m.add(i); return m; }
function addCoat(body, kind, col, { buttons = null, trim = null, map = null, open = 0 } = {}) {
  const prof = LATHE[kind], mat = M(map ? "#ffffff" : col, 0.78, 0, { side: THREE.DoubleSide, map });
  const m = open ? (() => { const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r + 0.012, y)).reverse(), 24, open, 2 * Math.PI - 2 * open); const o = new THREE.Mesh(g, mat); body.add(o);
    const i = new THREE.Mesh(g, INKM); i.scale.set(1.1, 1, 1.1); o.add(i); return o; })() : lathe(body, prof, mat, { ink: 1.13 });
  if (buttons) { const bg = new THREE.SphereGeometry(0.02, 8, 6), bm = M(buttons, 0.3, 0.9); for (const y of [1.44, 1.3, 1.16, 1.02]) { if (y < prof[prof.length - 1][1]) continue; const b = new THREE.Mesh(bg, bm); b.position.set(0, y, rAt(prof, y) + 0.008); body.add(b); } }
  if (trim) { const tg = new THREE.TorusGeometry(1, 0.022, 6, 28); const yb = prof[prof.length - 1][1] + 0.03; const t = new THREE.Mesh(tg, M(trim, 0.6)); t.rotation.x = Math.PI / 2; const r = rAt(prof, yb) + 0.004; t.scale.set(r, r, 1); t.position.y = yb; body.add(t); }
  return m;
}
/** apron: front part of a lathe (bib + skirt), `bib` adds a neck strap */
function addApron(body, col, y0, y1, flare) {
  const prof = [[0.158, y0], [0.162, y0 - 0.15], [0.17, (y0 + y1) / 2], [0.17 + flare * 0.6, y1 + 0.12], [0.17 + flare, y1]];
  const a = lathe(body, prof, M(col, 0.72, 0, { side: THREE.DoubleSide }), { phi: 1.15, ink: 1.06 });
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 5, 18, Math.PI), M(col, 0.7)); strap.position.set(0, y0 + 0.01, 0.05); strap.rotation.x = -0.35; body.add(strap);
  return a;
}
/** sleeves on the first n hose links of both arms (+ a rolled cuff) */
function addSleeves(p, col, { n = 2, rolled = false } = {}) {
  const U = p.inner.userData, m = M(col, 0.8), g = new THREE.CylinderGeometry(0.058, 0.058, LL + 0.012, 10);
  for (const tip of U.hands) { const links = []; let o = tip.parent; for (let k = 5; k >= 0; k--) { links[k] = o; o = o.parent; }
    for (let k = 0; k < n; k++) { const c = new THREE.Mesh(g, m); c.position.y = -LL / 2; links[k].add(c); const i = new THREE.Mesh(g, INKM); i.scale.set(1.14, 1, 1.14); c.add(i); }
    if (rolled) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.026, 6, 14), m); r.rotation.x = Math.PI / 2; r.position.y = -LL; links[n - 1].add(r); } }
}
/** hats in a group on the head; every brim/edge sits at y >= 0.29 (brows top out at ~0.22) -> never over the brows (CM-04) */
function addHat(head, kind, col, band) {
  const g = new THREE.Group(), top = new THREE.Object3D(); g.add(top); head.add(g);
  const m = M(col, 0.5);
  const add = (geo, mat, x, y, z, ink = 1.07) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); if (ink) { const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(ink); o.add(i); } return o; };
  if (kind === "sailor") {   // low round tarred hat, narrow brim, red ribbon; tipped back so the front brim rides high
    add(new THREE.CylinderGeometry(0.225, 0.245, 0.15, 24), M(col, 0.25, 0.1), 0, 0.395, 0); add(new THREE.CylinderGeometry(0.315, 0.315, 0.022, 28), M(col, 0.25, 0.1), 0, 0.325, 0, 1.05);
    add(new THREE.CylinderGeometry(0.248, 0.248, 0.045, 24), M(band, 0.5), 0, 0.35, 0, 0); g.rotation.x = -0.14; top.position.y = 0.48; }
  if (kind === "tricorne") {
    const c = add(new THREE.SphereGeometry(0.27, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.3, 0); c.scale.y = 0.62;
    for (let i = 0; i < 3; i++) { const a = Math.PI / 3 + (i * 2 * Math.PI) / 3, pn = new THREE.Group(); pn.rotation.y = a; g.add(pn);
      const w = add(PR.rbox(0.6, 0.2, 0.03, 0.014), m, 0, 0, 0); g.remove(w); pn.add(w); w.position.set(0, 0.4, 0.2); w.rotation.x = -0.5;
      const e = new THREE.Mesh(PR.rbox(0.6, 0.03, 0.04, 0.012), M(band || "#e0b050", 0.35, 0.8)); e.position.set(0, 0.49, 0.152); e.rotation.x = -0.5; pn.add(e); }
    const brim = add(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 3), m, 0, 0.31, 0, 1.04); brim.rotation.y = Math.PI / 6;
    top.position.y = 0.52; }
  // head-hugging shell (lathe on the bean's ellipsoid, edge at y0) - caps never overhang like berets and never cover the brows
  const hug = (mat, y0 = 0.26, gap = 0.018) => { const pts = []; for (let i = 0; i <= 10; i++) { const y = lerp(y0, 0.374 + gap, i / 10), r = 0.34 * Math.sqrt(Math.max(0, 1 - (y / (0.374 + gap)) ** 2)) + gap; pts.push(new THREE.Vector2(Math.max(r, 0.001), y)); } pts.push(new THREE.Vector2(0.0005, 0.374 + gap));
    const geo = new THREE.LatheGeometry(pts, 28); const o = add(geo, mat, 0, 0, 0, 1.05); o.scale.z = 0.96; return o; };
  const roll = (mat, y, r, tube) => { const o = add(new THREE.TorusGeometry(r, tube, 8, 28), mat, 0, y, 0, 1.06); o.rotation.x = Math.PI / 2; o.scale.y = 0.96; return o; };
  if (kind === "cap") { hug(m, 0.27); roll(m, 0.275, 0.262, 0.03);
    const v = add(new THREE.CylinderGeometry(0.2, 0.2, 0.026, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.29, 0.2, 1.06); v.rotation.x = -0.3; v.scale.set(1, 1, 0.9);
    add(new THREE.SphereGeometry(0.04, 8, 6), m, 0, 0.405, 0); top.position.y = 0.42; }
  if (kind === "flat") { const c = add(new THREE.SphereGeometry(0.33, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.29, -0.04); c.scale.set(1.04, 0.4, 1.08);
    const v = add(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.3, 0.17, 1.06); v.rotation.x = -0.16; top.position.y = 0.42; }
  if (kind === "monmouth") { const c = hug(m, 0.26, 0.025); c.scale.y = 1.12; roll(m, 0.27, 0.27, 0.042); add(new THREE.SphereGeometry(0.05, 8, 6), m, 0, 0.45, -0.02); top.position.y = 0.48; }
  if (kind === "kerchief") { hug(m, 0.26); roll(m, 0.27, 0.262, 0.024);
    const k = add(new THREE.SphereGeometry(0.055, 8, 6), m, 0.0, 0.28, -0.27); k.scale.set(1.4, 1, 0.8); const tl = add(PR.rbox(0.07, 0.15, 0.02, 0.01), m, 0.04, 0.19, -0.29); tl.rotation.z = 0.3; top.position.y = 0.42; }
  if (kind === "headband") { roll(m, 0.27, 0.26, 0.04);   // smith: rolled bandana round the head above the brows, knot at the back
    const k = add(new THREE.SphereGeometry(0.055, 8, 6), m, 0.0, 0.27, -0.27); k.scale.set(1.4, 1, 0.8);
    for (const s2 of [-1, 1]) { const tl = add(PR.rbox(0.07, 0.17, 0.02, 0.01), m, s2 * 0.04, 0.17, -0.29); tl.rotation.z = s2 * 0.35; } top.position.y = 0.4; }
  return { g, top };
}
/** dress a StickPuppet. L = { coat, coatKind, coatMap, open, vest, apron:[col, y0, y1, flare], hat, hatCol, band, base, sleeves:[col, n, rolled], pencil, soot } */
function dress(p, L) {
  const U = p.inner.userData, body = U.body, head = U.head, c = p.costume = { L };
  if (L.coat) c.coat = addCoat(body, L.coatKind || "waist", L.coat, { buttons: L.buttons, trim: L.trim, map: L.coatMap || null });
  if (L.vest) c.vest = addCoat(body, "waist", L.vest, { open: 0.5 });
  if (L.apron) c.apron = addApron(body, ...L.apron);
  if (L.sleeves) addSleeves(p, L.sleeves[0], { n: L.sleeves[1], rolled: L.sleeves[2] });
  if (L.hat) c.hat = addHat(head, L.hat, L.hatCol || "#1b1b20", L.band);
  if (L.pencil) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6), M("#c8402a", 0.5)); pc.position.set(0.33, 0.04, -0.04); pc.rotation.set(0.5, 0, 0.75); head.add(pc);
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 6), M("#2a2420", 0.6)); tp.position.y = 0.13; pc.add(tp); }
  if (L.soot) { for (const [x, y, r] of [[-0.19, -0.07, 0.06], [-0.13, -0.13, 0.035]]) { const s = new THREE.Mesh(new THREE.CircleGeometry(r, 14), new THREE.MeshBasicMaterial({ color: "#3a3430", transparent: true, opacity: 0.75 })); s.position.set(x, y, 0.29); s.rotation.y = -0.55; head.add(s); } }
  // scarf tail on a pivot so wind can lift it (icecast)
  const tail = U.scarf[1], piv = new THREE.Group(); piv.position.set(0.07, 1.6, 0.11); body.add(piv); body.remove(tail); tail.position.set(0, -0.15, 0); tail.rotation.set(0, 0, 0); piv.add(tail);
  const t2 = tail.clone(); t2.position.set(0, -0.36, 0.0); t2.scale.set(0.9, 0.8, 1); piv.add(t2); c.scarfPivot = piv;
  if (L.base) U.base.children[0].material = M(L.base, 0.3, 0.05);
  PR.shadowAll(p.inner);
  return p;
}

// ================================================================ hand props (built here; the story may hide any via CC.props.<name>.visible after act)
function makeProps(scene) {
  const g = (f) => { const o = f(); o.visible = false; PR.shadowAll(o); scene.add(o); return o; };
  const wood = M("#9a6a3e", 0.75), dark = M("#2a2420", 0.6), iron = M("#5a5c62", 0.45, 0.8), rust = M("#6b3a22", 0.85, 0.2), rust2 = M("#8a4a22", 0.9, 0.1);
  const copper = M("#de7c3a", 0.3, 0.95), brass = M("#d8a640", 0.28, 0.9);
  const ink = (o, s = 1.08) => { const i = new THREE.Mesh(o.geometry, INKM); i.scale.setScalar(s); o.add(i); return o; };
  // hammer: grip at the origin, handle +Y (0.34), head along local Z, striking face at +Z (0.07)
  const hammer = () => { const o = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 8), wood); h.position.y = 0.15; o.add(ink(h, 1.15));
    const hd = new THREE.Mesh(PR.rbox(0.07, 0.07, 0.17, 0.012), iron); hd.position.set(0, 0.34, 0.0); o.add(ink(hd)); return o; };
  const P = {};
  P.hammer = g(hammer); P.hammer2 = g(hammer);   // worker / smith
  P.scraper = g(() => { const o = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), wood); h.position.y = 0.12; o.add(ink(h, 1.15));
    const b = new THREE.Mesh(PR.rbox(0.17, 0.035, 0.025, 0.008), iron); b.position.y = 0.28; o.add(ink(b)); return o; });
  P.lantern = g(() => { const o = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.7, 8), wood); pole.position.y = 0.3; o.add(ink(pole, 1.15));
    const sw = new THREE.Group(); sw.position.set(0, 1.12, 0.0); o.add(sw); o.userData.swing = sw;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), iron); arm.rotation.z = Math.PI / 2; arm.position.set(0.08, 0, 0); sw.add(arm);
    const lg = new THREE.Group(); lg.position.set(0.16, 0, 0); sw.add(lg); o.userData.lamp = lg;
    const fr = new THREE.Mesh(PR.rbox(0.13, 0.17, 0.13, 0.02), M("#2a2a2e", 0.5, 0.6)); fr.position.y = -0.12; lg.add(ink(fr));
    const core = new THREE.Mesh(PR.rbox(0.1, 0.12, 0.1, 0.02), new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb040", emissiveIntensity: 2.2 })); core.position.y = -0.12; lg.add(core); core.userData.noShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.07, 4), M("#2a2a2e", 0.5, 0.6)); cap.position.y = -0.0; cap.rotation.y = Math.PI / 4; lg.add(cap); return o; });
  // copper plate: centre origin, normal +Z, rivet dots round the edge
  P.plate = g(() => { const o = new THREE.Group(); const b = new THREE.Mesh(PR.rbox(0.44, 0.32, 0.018, 0.006), copper); o.add(ink(b, 1.04));
    const rg = new THREE.SphereGeometry(0.012, 6, 4); for (let i = 0; i < 6; i++) for (const y of [-0.13, 0.13]) { const r = new THREE.Mesh(rg, copper); r.position.set(-0.19 + i * 0.076, y, 0.01); o.add(r); } return o; });
  // note: yellow paper square, normal +Z, centre origin
  P.note = g(() => { const o = new THREE.Group(); const b = new THREE.Mesh(PR.rbox(0.32, 0.32, 0.012, 0.004), M("#f6d33c", 0.85)); o.add(ink(b, 1.05));
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(PR.rbox(0.2, 0.016, 0.004, 0.002), M("#7a6a2a", 0.9)); l.position.set(-0.02, 0.06 - k * 0.06, 0.008); o.add(l); } return o; });
  // broken rusty bolt head (comes off the hull): flat disc + ragged stub, centre origin, stub along -Y
  P.boltHead = g(() => { const o = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.045, 10), rust); o.add(ink(h, 1.12));
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.06, 6), rust2); s.position.y = -0.05; o.add(s);
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), rust2); c.position.set(Math.cos(i * 1.7) * 0.06, 0.02, Math.sin(i * 1.7) * 0.06); o.add(c); } return o; });
  // whole bolts (old rusty iron / new brass): grip origin at the shank middle, head at +Y
  const bolt = (head, shank, pit) => () => { const o = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.36, 8), shank); o.add(ink(sh, 1.15));
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), head); hd.position.y = 0.2; o.add(ink(hd, 1.1));
    if (pit) for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.02, 5, 4), rust2); c.position.set(Math.cos(i * 2.1) * 0.024, -0.14 + i * 0.06, Math.sin(i * 2.1) * 0.024); o.add(c); }
    return o; };
  P.oldBolt = g(bolt(rust, rust, true)); P.brassBolt = g(bolt(brass, brass, false)); P.ironBolt = P.oldBolt;
  // clothes pin: clamp point at the origin (bottom), body up +Y
  P.pin = g(() => { const o = new THREE.Group(); for (const s of [-1, 1]) { const b = new THREE.Mesh(PR.rbox(0.022, 0.12, 0.018, 0.006), M("#d8b880", 0.7)); b.position.set(s * 0.013, 0.06, 0); b.rotation.z = -s * 0.08; o.add(ink(b, 1.1)); }
    const sp = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 5, 10), iron); sp.position.y = 0.065; sp.rotation.y = Math.PI / 2; o.add(sp); return o; });
  // mini copper pants: waistband top centre at the origin, hang down -Y, front +Z
  P.pants = g(() => { const o = new THREE.Group(); const k = 1.25;
    const w = new THREE.Mesh(PR.rbox(0.34 * k, 0.06 * k, 0.11 * k, 0.015), copper); w.position.y = -0.03 * k; o.add(ink(w, 1.06));
    const hip = new THREE.Mesh(PR.rbox(0.32 * k, 0.1 * k, 0.1 * k, 0.02), copper); hip.position.y = -0.1 * k; o.add(ink(hip, 1.06));
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.066 * k, 0.058 * k, 0.26 * k, 10), copper); l.position.set(s * 0.098 * k, -0.26 * k, 0); l.rotation.z = s * 0.1; o.add(ink(l, 1.08)); }   // V2: clear gap between the legs (150 px read)
    const rg = new THREE.SphereGeometry(0.011, 6, 4); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(rg, brass); r.position.set((-0.15 + i * 0.06) * k, -0.03 * k, 0.057 * k); o.add(r); }
    return o; });
  // telescope: grip origin, tube along +Z (objective end), eyepiece at -Z
  P.telescope = g(() => { const o = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.3, 10), brass); a.rotation.x = Math.PI / 2; a.position.z = 0.1; o.add(ink(a, 1.12));
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 10), brass); b.rotation.x = Math.PI / 2; b.position.z = -0.12; o.add(ink(b, 1.12)); return o; });
  // stand-in plank with worm tunnels (FX may hide it and use plankPose): centre origin, long axis X, broad face +Z
  const plankG = (L) => () => { const o = new THREE.Group(); const b = new THREE.Mesh(PR.rbox(L, 0.24, 0.07, 0.01), M("#b98a56", 0.8)); o.add(ink(b, 1.04));
    const hg = new THREE.CircleGeometry(0.022, 10), hm = new THREE.MeshBasicMaterial({ color: "#2a1a10" });
    for (let i = 0; i < Math.round(L * 9); i++) for (const zs of [1, -1]) { const h = new THREE.Mesh(hg, hm); h.position.set(-L / 2 + 0.05 + ((i + 0.5) / Math.round(L * 9)) * (L - 0.1), (hash(i * 3.1 + L) - 0.5) * 0.16, zs * 0.037); if (zs < 0) h.rotation.y = Math.PI; o.add(h); }
    return o; };
  // V2: the held board gets ONE real through-hole (the tunnel exit; the carpenter peeks through it) with a bright tunnel lining
  P.plank = g(() => { const o = plankG(1.0)(); const HX = 0.2, HY = 0.0, HR = 0.05;
    o.children.slice().forEach((c) => { if (c.geometry?.type === "CircleGeometry" && Math.abs(c.position.x - HX) < 0.06) o.remove(c); });
    const body = o.children[0]; const sh = new THREE.Shape(); sh.moveTo(-0.5, -0.12); sh.lineTo(0.5, -0.12); sh.lineTo(0.5, 0.12); sh.lineTo(-0.5, 0.12); sh.closePath();
    const hp = new THREE.Path(); hp.absarc(HX, HY, HR, 0, 2 * Math.PI, true); sh.holes.push(hp);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 20 }); eg.translate(0, 0, -0.035);
    body.geometry.dispose(); body.geometry = eg; body.children.forEach((c) => { if (c.geometry) c.geometry = eg; });
    const lin = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.99, HR * 0.99, 0.072, 20, 1, true), M("#f4e6c8", 0.7, 0, { side: THREE.BackSide, emissive: "#8a6a40", emissiveIntensity: 0.35 }));
    lin.rotation.x = Math.PI / 2; lin.position.set(HX, HY, 0); o.add(lin);
    for (const zs of [1, -1]) { const rg = new THREE.Mesh(new THREE.RingGeometry(HR, HR * 1.35, 24), M("#efe0c2", 0.85)); rg.position.set(HX, HY, zs * 0.0425); if (zs < 0) rg.rotation.y = Math.PI; o.add(rg); }
    o.userData.hole = [HX, HY, HR]; return o; }); P.stub = g(plankG(0.3)); P.piece1 = g(plankG(0.42)); P.piece2 = g(plankG(0.28));
  P.pantsLine = g(() => P.pants.clone()); P.pinLine = g(() => P.pin.clone());
  return P;
}
const _x = V(), _y = V(), _z = V(), _mb = new THREE.Matrix4();
/** orient obj so local +Y -> Y and local +Z -> Z (orthogonalised) */
function orient(obj, Y, Z) { _y.set(Y[0], Y[1], Y[2]).normalize(); _z.set(Z[0], Z[1], Z[2]); _z.addScaledVector(_y, -_z.dot(_y)).normalize(); _x.crossVectors(_y, _z); _mb.makeBasis(_x, _y, _z); obj.quaternion.setFromRotationMatrix(_mb); }
const toA = (v) => [v.x, v.y, v.z];

// ================================================================ the cast (one accent per role = scarf + hat)
const LOOKS = {
  jack:      { accent: "#cf2f2a", coat: "#ffffff", coatKind: "short", stripes: ["#f4f0e6", "#22325e"], sleeves: ["#22325e", 3, false], hat: "sailor", hatCol: "#16161a", band: "#cf2f2a", base: "#6a3a2a", seed: 3, height: 1.8 },
  worker:    { accent: "#6f8296", coat: "#cdbf9f", coatKind: "waist", apron: ["#6b4428", 1.42, 0.72, 0.05], sleeves: ["#cdbf9f", 2, true], hat: "cap", hatCol: "#6f8296", base: "#5a6a7a", seed: 5, height: 1.8 },
  carpenter: { accent: "#3f8f4a", coat: "#e6dcc4", coatKind: "waist", vest: "#6b4a2e", sleeves: ["#e6dcc4", 2, true], hat: "flat", hatCol: "#3f8f4a", pencil: true, base: "#7a5a32", seed: 8, height: 1.8 },
  smith:     { accent: "#e2792a", coat: "#d6cdbb", coatKind: "tunic", apron: ["#3e2a1c", 1.45, 0.42, 0.09], sleeves: ["#d6cdbb", 2, true], hat: "kerchief", hatCol: "#e2792a", soot: true, base: "#4a3a30", seed: 11, height: 1.85 },
  mate1:     { accent: "#e8c02a", coat: "#efe8d8", coatKind: "tunic", sleeves: ["#efe8d8", 2, true], hat: "monmouth", hatCol: "#e8c02a", base: "#b08a50", seed: 6, height: 1.75 },
  mate2:     { accent: "#1f9a9a", coat: "#a9bccc", coatKind: "tunic", sleeves: ["#a9bccc", 3, false], hat: "kerchief", hatCol: "#1f9a9a", base: "#b08a50", seed: 9, height: 1.75 },
  captain:   { accent: "#f2ede0", coat: "#1f2f5c", coatKind: "long", buttons: "#d8a640", trim: "#e8e0c8", sleeves: ["#1f2f5c", 4, false], hat: "tricorne", hatCol: "#18181d", band: "#d8a640", base: "#1f2f5c", seed: 4, height: 1.8 },
};
const ORDER = ["jack", "captain", "worker", "carpenter", "smith", "mate1", "mate2"];   // jack first: the mates read his head
const LOOPY = new Set(["jack", "captain"]);
export const FEATURED = { hook: "jack", dock: "worker", eating: "carpenter", clam: "carpenter", tunnels: "carpenter", counter: "carpenter", beach: "jack", bolt: "jack",
  wait: "jack", soap: "jack", bolts: "smith", pants: "jack" };
export const featured = (f) => { let n = SHOTS[0][0]; for (const s of SHOTS) if (f >= s[1]) n = s[0]; return FEATURED[n] || null; };

/** hand-target defaults (the lead overrides with the real world points: CC.tune.x = [...]) */
const defTune = () => ({
  hoistTop: [0, 10.5, 43], hullLow: [-0.8, 0.5, 44.7],               // hook gaze: sheerlegs head / copper bottom near side
  boltWorld: SPOT.boltWorld.slice(), hullN: [0, 0, 1], beachStand: 0.5,   // iron bolt head on the careened hull + outward normal
  note: [83.0, TY + 1.3, 22.9], soapFrom: [81.6, 24.2], soapStand: 0.56,   // note on the soap face; Jack stands toward soapFrom
  pantsClip: [5.3, 1.55, 53.4], pantsStand: 0.42,
  dockPlate: [-27.5, DOCK_Y + 1.25, 33.7], dockN: [0, 0, 1], dockStand: 0.74,   // last copper plate centre on the hull (guess: hull side z ~33.7)
  plankRest: [SPOT.bench[0], 0.95 + 0.035, SPOT.bench[1]],
  boardTop: [SPOT.counters[3][0], 0.82, SPOT.counters[3][1]],          // top edge of the sacrificial board (pats)
  brassHole: [SPOT.anvil[0] + 0.05, 0.84, SPOT.anvil[1]], hammerRest: [SPOT.anvil[0] - 0.3, 0.86, SPOT.anvil[1] + 0.06], smithStand: 0.58,
  scrape1: [47.0, 0.85, 42.7], mateStand: 0.42,
});

// ================================================================ the acting plan (voice frames). One entry per window:
// { a, b, at(ff, env) -> [x, z(, yExplicit)], head: [x,z] | angle | ff => ..., fc, seq:[[f, armPose, emotion, {body}]], faces, beats, look(ff, p, env) -> [x,y,z],
//   cust(ff, tt, p, env) -> { reach:[{hand, k, target:[x,y,z] | p=>[..]}], arms, body, legs, heading, fc, yAdd, sq, lifeK }, post(ff, tt, p, env), holds:[[hand, prop, f0, f1]] }
function buildTracks(env, tune) {
  const T = {}, S = SPOT, HOOK = S.sailorHook;
  const up = [0, 1, 0];
  // ------------------------------------------------------------------ JACK
  const hookLook = (ff) => kf(ff, [[-14, tune.hoistTop], [37, tune.hoistTop], [39, tune.hullLow], [41, tune.hullLow], [43, tune.hoistTop], [45, tune.hoistTop], [47, tune.hullLow]]);
  T.jack = [
    { a: -30, b: 66, at: () => HOOK, head: (ff) => (env.tn?.headAt ? [HOOK[0] + env.tn.headAt[0], HOOK[1] + env.tn.headAt[1]] : env.pantsHead(ff)), bodyPull: 0.45, fc: env.tn?.fc ?? 0.55,
      look: (ff, p) => (env.tn && p ? env.pantsT(p, ff, 0.32) : env.pantsLook(ff)), lookPull: env.tn ? 1 : 0.35, maxOff: 0.72,   // HOOK (+ loop tail ff -30..0): V2 pants beside the face
      seq: env.tn ? [[-30, "rest", env.tn.emo]] : [[-30, "rest", "curious"], [26, "rest", "curious"], [47, "rest", "surprised"], [56, "rest", "curious"]],
      faces: env.tn ? [[-30, env.tn.emo, { look: "world", ...env.tn.face }]] : [[-30, "curious", { look: "cam" }], [-12, "curious", { look: "world" }], [47, "surprised", { look: "world" }], [57, "curious", { look: "cam", brow: [-0.55, 0.25] }]],
      beats: env.tn ? [] : [47],
      cust: (ff) => env.pantsHold(ff),
      holds: [["handA", "pants", -30, 66]] },
    { a: 861, b: 1107, at: (ff) => kf(ff, [[878, S.beachSailor], [894, env.JB]]), fc: (ff) => (ff < 878 ? 0.75 : ff < 1052 ? 0.5 : 0.95), bodyPull: (ff) => (ff < 878 || ff >= 1052 ? 0 : 0.35),   // BEACH / BOLT / WAIT
      head: (ff) => (ff < 878 ? [env.HULLMID[0], env.HULLMID[2]] : ff < 894 ? env.JB : ff < 1026 ? [tune.boltWorld[0], tune.boltWorld[2]] : ff < 1062 ? [env.JB[0] + 0.5, env.JB[1] + 2.0] : undefined),   // 1026: turns 3/4 to the lens to show the bolt (Review Copper Nr. 1)
      look: (ff, p) => (ff < 894 ? env.HULLMID : ff < 950 ? env.beachHandT(ff) : ff < 957 && env.firstCrumb ? env.firstCrumb(ff) : ff < 1020 ? tune.boltWorld : ff < 1045 ? toA(p.anchor("handA", V())) : tune.boltWorld),
      seq: [[861, "hips", "proud"], [878, "walk", "happy"], [894, "idle", "content"], [945, "showFinger", "happy"], [952, "hips", "content"], [963, "rest", "curious"],
        [1020, "holdLook", "surprised"], [1052, "scratchL", "curious"]],
      faces: [[861, "proud", { look: "world" }], [870, "happy", { look: "cam" }], [880, "happy", { look: "world" }], [897, "content", { look: "world" }], [907, "content", { look: "cam" }],
        [915, "content", { look: "world" }], [925, "smug", { look: "cam" }], [934, "content", { look: "world" }], [945, "happy", { look: "cam" }], [951, "curious", { look: "world" }], [957, "nervous", { look: "world", brow: [0.5, 0.5] }],
        [964, "curious", { look: "world" }], [986, "nervous", { look: "world" }], [1020, "surprised", { look: "world" }], [1030, "surprised", { look: "world" }],
        [1038, "surprised", { look: "world" }], [1046, "shocked", { look: "cam" }], [1055, "curious", { look: "cam", brow: [-0.6, 0.3] }], [1083, "curious", { look: "cam", mouth: "oh", brow: [-0.65, 0.35] }]],
      beats: [908, 927, 929, 947, 955, 1020, 1056, 1084],
      cust: (ff, tt) => { const k = env.beachReachK(ff), ks = kf(ff, [[1052, 0], [1058, 1], [1100, 1], [1106, 0.6]]);
        const scratch = { hand: "handB", k: ks, pole: [-0.7, -0.2, -0.6], target: (p) => { const h = p.anchor("head", V()), y = p.object.rotation.y, w = 0.03 * Math.sin(ff * 2.4);
          return [h.x - Math.cos(y) * 0.27 + Math.sin(y) * (0.02 + w), h.y + 0.24 + w, h.z + Math.sin(y) * 0.27 + Math.cos(y) * (0.02 + w)]; } };
        const show = (p) => { const h = p.anchor("head", V()), y = p.object.rotation.y, r = [Math.cos(y), 0, -Math.sin(y)], fw = [Math.sin(y), 0, Math.cos(y)]; return [h.x + r[0] * 0.34 + fw[0] * 0.12, h.y - 0.5, h.z + r[2] * 0.34 + fw[2] * 0.12]; };   // bolt beside the face, lens side
        return { reach: [k > 0 && { hand: "handA", k, target: ff < 1024 ? env.beachHandT(ff) : show }, ks > 0 && scratch].filter(Boolean), body: { leanF: 0.12 * k + (ff >= 1020 && ff < 1030 ? -0.12 * Math.sin(cl((ff - 1020) / 10) * Math.PI) : 0),
        nod: ff >= 951 && ff < 957 ? -0.18 * sm((ff - 951) / 4) : ff >= 957 && ff < 963 ? -0.18 + 0.3 * sm((ff - 957) / 5) : 0 } }; },   // V2: head dips after the falling crumb, then tips up to the bolt
      holds: [["handA", "boltHead", 1020, 1107]] },
    { a: 1250, b: 1325, at: () => [env.JS[0], env.JS[1], TY], head: [tune.note[0], tune.note[2]], fc: (ff) => (ff < 1286 ? 0.25 : 0.55), bodyPull: (ff) => kf(ff, [[1296, 0], [1304, 0.55]]),   // SOAP (on the garden table)
      look: (ff) => env.notePos(ff),
      seq: [[1250, "holdUp2", "determined"], [1298, "rest", "smug"], [1304, "idle", "deadpan"]],
      faces: [[1250, "determined", { look: "world" }], [1288, "smug", { look: "cam" }], [1299, "smug", { look: "world" }], [1304, "deadpan", { look: "world" }], [1314, "deadpan", { look: "cam" }]],
      beats: [1281, 1291, 1305],
      cust: (ff) => { const k = kf(ff, [[1296, 1], [1302, 0]]); const n = env.notePos(ff), side = env.soapSide, N = env.soapN;
        return { reach: k > 0 ? [{ hand: "handA", k, target: add3(add3(n, side, 0.13), N, 0.045) }, { hand: "handB", k, target: add3(add3(n, side, -0.13), N, 0.045) }] : [],
          body: { leanF: kf(ff, [[1274, -0.06], [1278, -0.14], [1281, -0.04], [1296, -0.06], [1302, 0]])   /* EMO determined adds +0.1 */ } }; },
      holds: [["handA", "note", 1250, 1298], ["handB", "note", 1250, 1298]] },
    { a: 1810, b: LOOP_IN, at: () => HOOK, head: (ff) => env.pantsHead(ff), bodyPull: 0.45, fc: 0.55, look: (ff) => env.pantsLook(ff), lookPull: 0.35, maxOff: 0.72,   // V2 END: pants beside the face -> in front of the hull -> (cut) -> start pose
      seq: [[1810, "rest", "content"], [1871, "rest", "determined"], [1896, "rest", "proud"]],
      faces: [[1810, "content", { look: "cam" }], [1849, "curious", { look: "world" }], [1871, "determined", { look: "world" }], [1886, "proud", { look: "cam" }]],
      beats: [1849, 1896],
      cust: (ff) => env.pantsHold(ff),
      holds: [["handA", "pants", 1810, LOOP_IN]] },
  ];
  // ------------------------------------------------------------------ CAPTAIN (optional extra on the hoist quay, hook + loop tail)
  T.captain = [{ a: -30, b: 63, at: () => [-6.2, 52.6], head: [0, 43], bodyPull: 0.6, fc: 0.5, lookPull: 0.2, maxOff: 0.8, look: (ff) => (ff < 47 ? [0, 2.4, 43] : tune.hullLow),
    seq: [[-30, "telescope", "curious"], [44, "rest", "surprised"], [54, "hips", "proud"]],
    faces: [[-30, "curious", { look: "world" }], [47, "surprised", { look: "world" }], [56, "proud", { look: "cam" }]], beats: [47],
    cust: (ff) => { const k = kf(ff, [[42, 1], [47, 0]]); return { reach: k > 0 ? [{ hand: "handA", k, target: (p) => env.eyePt(p, 0.2) }] : [] }; },
    holds: [["handA", "telescope", -30, 63]] }];
  // ------------------------------------------------------------------ WORKER (dry dock): presses the last plate, two hammer pairs, steps aside
  T.worker = [{ a: 63, b: 203, at: (ff) => kf(ff, [[124, env.WS], [136, env.WS2]]), head: (ff) => (ff < 124 ? [tune.dockPlate[0], tune.dockPlate[2]] : ff < 137 ? undefined : [env.WS2[0] - 3, env.WS2[1] - 2]),
    fc: (ff) => (ff < 112 ? 0.3 : 0.75), look: (ff) => (ff < 84 ? env.R1 : ff < 112 ? env.R2 : ff < 137 ? tune.dockPlate : add3(tune.dockPlate, [-3.5, 0.3, -0.3])),
    seq: [[63, "rest", "determined"], [104, "wipe", "content"], [118, "rest", "proud"], [124, "walk", "proud"], [127, "presentL", "proud"], [142, "hammerUp", "proud"]],
    faces: [[63, "determined", { look: "world" }], [78, "proud", { look: "cam" }], [87, "determined", { look: "world" }], [104, "content", { look: "world" }], [115, "proud", { look: "cam" }],
      [126, "happy", { look: "cam" }], [140, "proud", { look: "world" }], [160, "proud", { look: "cam" }], [184, "happy", { look: "cam" }]],
    beats: [70, 76, 96, 102, 126, 134, 186],
    cust: (ff, tt, p) => env.workerCust(ff, tt, p), holds: [["handA", "hammer", 63, 203], ["handB", "plate", 63, 106]] }];
  // ------------------------------------------------------------------ CARPENTER
  T.carpenter = [
    { a: 203, b: 376, at: () => [S.carpenter[0] - 0.9, S.carpenter[1] - 0.15], head: [tune.plankRest[0], tune.plankRest[2]], fc: 0.7, look: () => tune.plankRest,   // eating / clam (background)
      seq: [[203, "rest", "curious"], [226, "chin", "curious"], [266, "whoa", "wince"], [282, "rest", "worried"], [294, "chin", "curious"], [328, "whoa", "surprised"], [345, "hips", "smug"]],
      faces: [[203, "curious", { look: "world" }], [240, "curious", { look: "cam" }], [268, "wince", { look: "world", mouth: "wavy" }], [286, "worried", { look: "cam" }],
        [296, "curious", { look: "world" }], [331, "surprised", { look: "cam" }], [346, "smug", { look: "cam" }], [362, "proud", { look: "world" }]],
      beats: [270, 331, 349], cust: (ff) => ({ body: { leanF: kf(ff, [[203, 0.16], [262, 0.16], [268, -0.14], [284, 0.04], [328, 0.04], [332, -0.1], [345, -0.02]]) } }) },
    { a: 376, b: 475, at: (ff) => kf(ff, [[376, [S.carpenter[0] - 0.9, S.carpenter[1] - 0.15]], [385, env.BENCH], [391, env.BENCH], [402, S.carpenter]]),   // tunnels: plank to camera, it breaks
      head: (ff) => (ff < 392 ? [tune.plankRest[0], tune.plankRest[2]] : undefined), fc: (ff) => (ff < 392 ? 0.2 : 0.85),
      look: (ff, p) => (ff < 392 ? tune.plankRest : ff < 441 ? env.plankPose(ff, p).pos : ff < 449 ? env.pieceAt(ff, 0, env.plankPose(440.99, p)).pos : toA(p.anchor("handA", V()))),
      seq: [[376, "walk", "proud"], [385, "rest", "proud"], [392, "walk", "proud"], [402, "rest", "proud"], [441, "whoaR", "shocked"], [449, "stubLook", "sad"]],
      faces: [[376, "proud", { look: "world" }], [398, "proud", { look: "cam" }], [412, "happy", { look: "cam" }], [427, "proud", { look: "cam" }], [441, "shocked", { look: "world" }],
        [449, "sad", { look: "world" }], [461, "sad", { look: "cam", lid: 0.5 }]],
      beats: [398, 414, 441, 462], cust: (ff, tt, p) => env.plankCust(ff, tt, p),
      holds: [["handA", "plank", 386, 441], ["handB", "plank", 386, 441], ["handA", "plank", 441, 475]] },
    { a: 475, b: 622, at: () => [-44.8, 52.88], head: [-44.95, 56.0], fc: 0.55, bodyPull: 0.5, look: (ff) => (ff >= 596 && ff < 612 ? [-44.92, 0.98, 53.57] : [-45.0, 0.88, 53.55]), lookPull: 0.3, maxOff: 0.8,   // V2 REMEDY BENCH: one board, one motion per remedy
      seq: [[475, "rest", "proud"], [486, "rest", "determined"], [509, "rest", "proud"], [530, "rest", "curious"], [552, "rest", "proud"], [592, "rest", "content"], [603, "whoa", "shocked"], [610, "rest", "worried"]],
      faces: [[475, "proud", { look: "cam" }], [486, "determined", { look: "world" }], [508, "proud", { look: "cam" }], [512, "curious", { look: "world" }], [530, "curious", { look: "world" }],
        [550, "proud", { look: "cam" }], [557, "determined", { look: "world" }], [588, "smug", { look: "cam" }], [603, "shocked", { look: "world" }], [612, "worried", { look: "world" }]],
      beats: [488, 509, 531, 557, 603],
      cust: (ff) => { const G = env.remedyGrip ? env.remedyGrip(ff) : null, R = [];
        if (G && G.A) R.push({ hand: "handA", k: 1, target: G.A }); if (G && G.B) R.push({ hand: "handB", k: 1, target: G.B });
        return { reach: R, body: { leanF: (G ? 0.14 : 0) + (ff >= 603 && ff < 611 ? -0.12 * Math.sin(cl((ff - 603) / 8) * Math.PI) : 0) } }; } },

  ];
  // ------------------------------------------------------------------ SMITH (bolts)
  T.smith = [{ a: 1729, b: 1810, at: () => env.SM, head: [tune.brassHole[0], tune.brassHole[2]], fc: (ff) => (ff < 1776 ? 0.7 : 0.4), bodyPull: (ff) => (ff < 1776 ? 0.62 : ff < 1797 ? 0.3 : 0.55),
    look: (ff, p) => (ff < 1745 ? toA(p.anchor("handB", V())) : ff < 1776 ? toA(p.anchor(env.smithLookHand(ff), V())) : tune.brassHole),
    seq: [[1729, "rest", "wince"], [1745, "bolts2", "proud"], [1776, "tossL", "determined"], [1786, "rest", "determined"], [1798, "hammerUpL", "happy"]],
    faces: [[1729, "wince", { look: "world" }], [1741, "curious", { look: "cam" }], [1747, "proud", { look: "world" }], [1755, "wince", { look: "world" }], [1763, "happy", { look: "world" }],
      [1770, "proud", { look: "cam" }], [1777, "determined", { look: "world" }], [1797, "happy", { look: "cam", mouth: "grin" }]],
    beats: [1748, 1774, 1796], cust: (ff, tt, p) => env.smithCust(ff, tt, p),
    holds: [["handB", "oldBolt", 1729, 1779], ["handA", "brassBolt", 1729, 1786], ["handB", "hammer", 1786, 1810]] }];
  // ------------------------------------------------------------------ MATES (beach extras)
  T.mate1 = [{ a: 861, b: 1107, at: () => env.M1, head: [tune.scrape1[0], tune.scrape1[2]], fc: (ff) => (ff < 1022 ? 0.35 : 0.6),
    look: (ff) => (ff < 1022 ? env.scrapeT(ff, true) : env.jackHeadNow()),
    seq: [[861, "rest", "content"], [1022, "whoaR", "surprised"], [1036, "rest", "worried"], [1072, "shrug", "curious"]],
    faces: [[861, "content", { look: "world" }], [898, "happy", { look: "cam" }], [912, "content", { look: "world" }], [1023, "surprised", { look: "world" }], [1036, "worried", { look: "world" }],
      [1048, "worried", { look: "cam" }], [1062, "curious", { look: "world" }], [1080, "curious", { look: "cam" }]], beats: [1023, 1074],
    cust: (ff, tt) => { const k = kf(ff, [[1021, 1], [1026, 0]]); return { reach: k > 0 ? [{ hand: "handA", k, target: env.scrapeT(ff) }] : [], body: { leanF: 0.1 * k } }; },
    holds: [["handA", "scraper", 861, 1107]] }];
  T.mate2 = [{ a: 861, b: 1107, at: () => S.beachMates[1], head: (ff) => [env.JB[0], env.JB[1]], fc: 0.55, look: (ff) => (ff < 1022 && ff % 120 > 70 ? env.HULLMID : env.jackHeadNow()),
    seq: [[861, "lantern", "content"]],
    faces: [[861, "content", { look: "world" }], [904, "happy", { look: "cam" }], [930, "curious", { look: "world" }], [1023, "surprised", { look: "world" }], [1038, "nervous", { look: "cam" }], [1060, "curious", { look: "world" }]],
    beats: [1023], cust: (ff) => ({ body: { leanF: ff >= 1022 && ff < 1034 ? -0.12 * Math.sin(cl((ff - 1022) / 12) * Math.PI) : 0 } }),
    holds: [["handA", "lantern", 861, 1107]] }];
  return T;
}

// ================================================================ factory
export function makeCopperCast(scene, { words = [], talk = [], captain = true, pantsOnLine = false, tn = null } = {}) {
  const P = {};
  for (const [n, L] of Object.entries(LOOKS)) { const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height || 1.8 }); p.name = n; p.object.rotation.order = "YXZ";
    dress(p, { ...L, coatMap: L.stripes ? stripeTex(L.stripes[0], L.stripes[1], 9) : null }); P[n] = p; }
  const cast = Object.values(P); for (const p of cast) { p.object.visible = false; scene.add(p.object); }
  const props = makeProps(scene);
  const tune = defTune(), env = { reachErr: {}, tn };   // tn: thumbnail variant (story THUMBS), never set in the video
  const holdsNow = [];
  // ---------------------------------------------------------------- derived spots + per-window helpers (re-derived every act() from tune)
  function derive() {
    const S = SPOT, B = tune.boltWorld, N = nrm3(tune.hullN), up = [0, 1, 0];
    env.JB = ws(B, S.beachSailor, tune.beachStand);
    env.HULLMID = [B[0] + 1.2, B[1] - 0.2, B[2] - 0.2];
    const along = nrm3([N[2], 0, -N[0]]);   // along the hull (horizontal, perpendicular to the normal) -> +X for N = +Z
    // Jack's right hand on the beach: stroke (895-924), knock (924-931), finger stroke (935-945), grab (990-1020), jerk back (1020-1034)
    env.beachHandT = (ff) => { const base = (dx, dy, dn) => add3(add3(add3(B, along, dx), up, dy), N, dn);
      if (ff < 924) { const u = cl((ff - 904) / 20); return base(-0.5 + 0.38 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u)), -0.12, 0.05); }
      if (ff < 932) { const tap = Math.min(1, Math.abs(ff - 927) / 1.5, Math.abs(ff - 929) / 1.5); return base(-0.3, 0.1, 0.05 + 0.08 * tap); }
      if (ff < 948) return base(kf(ff, [[935, -0.55], [945, -0.12]]), -0.05, 0.05);
      if (ff < 1020) return add3(base(0, 0, 0.075), up, ff >= 1009 ? 0.012 * Math.sin((ff - 1009) * 2.2) : 0);
      return add3(base(0, 0.04 * sm((ff - 1020) / 4), 0.075 + 0.26 * spr((ff - 1020) / 30, 0.5)), [0, 0, 0]); };
    env.beachReachK = (ff) => kf(ff, [[894, 0], [904, 1], [944, 1], [949, 0], [990, 0], [1003, 1], [1060, 1], [1070, 0]]);   // holds the bolt up beside the face 1032-1060
    // soap: stand spot + note path (Jack's note; FX may replace it, see notePos)
    const NT = tune.note; env.JS = ws(NT, tune.soapFrom, tune.soapStand);
    env.soapN = nrm3([env.JS[0] - NT[0], 0, env.JS[1] - NT[2]]); env.soapSide = nrm3([env.soapN[2], 0, -env.soapN[0]]);
    const chest = add3([env.JS[0], TY + 1.12, env.JS[1]], env.soapN, -0.3);
    env.notePos = (ff) => { if (ff < 1300) return kf(ff, [[1266, chest], [1276, add3(NT, env.soapN, 0.16)], [1279, add3(NT, env.soapN, 0.2)], [1282, add3(NT, env.soapN, 0.008)]]);
      const u = cl((ff - 1300) / 22); return add3(add3(NT, env.soapN, 0.008), up, -(NT[1] - TY - 0.2) * u * u); };
    // pants: stand in front of the line (camera side), hops home
    const C = tune.pantsClip; env.JP = ws(C, [C[0], C[2] - 3], tune.pantsStand);   // behind the line, facing the camera side: pants swing in front of him env.JPv = [env.JP[0], 0, env.JP[1]];
    const H0 = env.JP, H1 = S.sailorHook;
    env.hop = (ff) => { const n = 4, u = cl((ff - 1872) / (LOOP_IN - 1872)) * n, i = Math.min(n - 1, Math.floor(u)), v = u - i;
      const k = (i + v) / n; return { xz: [lerp(H0[0], H1[0], k), lerp(H0[1], H1[1], k)], y: 0.85 * 4 * v * (1 - v), v, i, last: i === n - 1 }; };
    // worker: plate on the hull, stand, rivets, side step
    const DP = tune.dockPlate, DN = nrm3(tune.dockN), dAl = nrm3([DN[2], 0, -DN[0]]);
    env.WS = ws(DP, S.dockWorker, tune.dockStand); env.WS2 = [env.WS[0] + dAl[0] * 0.95 + DN[0] * 0.35, env.WS[1] + dAl[2] * 0.95 + DN[2] * 0.35];
    env.R1 = add3(add3(DP, dAl, -0.1), up, 0.07); env.R2 = add3(add3(DP, dAl, 0.12), up, -0.06); env.DN = DN; env.dAl = dAl;
    // carpenter
    env.BENCH = [tune.plankRest[0], tune.plankRest[2] + 0.62];
    // counter stops: beside each item (item on his left), slightly behind it
    env.STOPS = S.counters.map(([x, z]) => [x + 0.6, z - 0.2]);
    // smith
    env.SM = ws(tune.brassHole, S.smith, tune.smithStand);
    // mates
    env.M1 = ws(tune.scrape1, S.beachMates[0], tune.mateStand);
  }
  // shared hammer staging: hand target + hammer pose for a contact point
  const swingKeys = (hits) => { const k = []; for (let i = 0; i < hits.length; i += 2) { const h1 = hits[i], h2 = hits[i + 1];
    k.push([h1 - 8, 0.45], [h1 - 3, 0], [h1 - 1, 0.8], [h1, 1], [h1 + 1, 1], [h1 + 3, 0], [h2 - 1, 0.8], [h2, 1], [h2 + 1, 1], [h2 + 4, 0.45]); } return k; };
  function hammerStage(contact, face, Dimp, wind, Dwind, Fwind, k) {   // face = striking direction (into the surface); returns {hand, D, F}
    const L3 = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    const handImp = add3(add3(contact, Dimp, -0.34), face, -0.075);
    return { hand: L3(wind, handImp), D: nrm3(L3(Dwind, Dimp)), F: nrm3(L3(Fwind, face)) };
  }
  const placeHammer = (o, hand, D, F) => { o.visible = true; o.position.set(hand[0], hand[1], hand[2]); orient(o, D, F); };
  const fwdOf = (p) => { const y = p.object.rotation.y; return [Math.sin(y), 0, Math.cos(y)]; }, rightOf = (p) => { const y = p.object.rotation.y; return [Math.cos(y), 0, -Math.sin(y)]; };
  env.eyePt = (p, d) => { const h = p.anchor("head", V()), f = fwdOf(p); return [h.x + f[0] * d, h.y - 0.02, h.z + f[2] * d]; };

  // ---------------------------------------------------------------- per-window custom staging that needs the posed piece
  env.workerCust = (ff, tt, p) => {
    const DN = env.DN, up = [0, 1, 0], bp = p.object.position;
    const k = ff < 108 ? kf(ff, swingKeys([70, 76, 96, 102])) : 0;
    const R = ff < 88 ? env.R1 : env.R2, contact = add3(R, DN, 0.012);
    const Dimp = nrm3(add3([0, 0.8, 0], DN, -0.55)), Dw = nrm3(add3([0, 0.45, 0], DN, 1.0)), Fw = nrm3(add3([0, 1, 0], DN, -0.45));
    const wind = add3(add3([bp.x, bp.y + 1.5, bp.z], DN, 0.16), env.dAl, -0.14);
    const st = hammerStage(contact, [-DN[0], -DN[1], -DN[2]], Dimp, wind, Dw, Fw, k); env._hw = st;
    const kR = kf(ff, [[104, 1], [110, 0]]), kL = kf(ff, [[103, 1], [108, 0]]);
    const lh = add3(add3(tune.dockPlate, env.dAl, 0.1), DN, 0.05);
    return { reach: [kR > 0 && { hand: "handA", k: kR, target: st.hand }, kL > 0 && { hand: "handB", k: kL, target: lh }].filter(Boolean),
      body: { leanF: -0.1 + 0.06 * kL + 0.05 * Math.max(0, k - 0.6) } };   // EMO determined already leans 0.1
  };
  env.plankPose = (ff, p) => {   // stand-in plank (and the pose FX should use for the real plank): {pos, Y(up), Z(face)}
    const rest = { pos: tune.plankRest, Y: [0, 0, -1], Z: [0, 1, 0] };   // lying on the bench, broad face up, long axis X
    if (ff < 388) return rest;
    const f = fwdOf(p), r = rightOf(p), base = p.object.position;
    const held = { pos: [base.x + f[0] * 0.44, base.y + 1.22, base.z + f[2] * 0.44], Y: [0, 1, 0], Z: f };
    const k = sm((ff - 388) / 8), tilt = ff >= 402 ? 0.05 * Math.sin((ff - 402) * 0.21) : 0;
    const pos = [lerp(rest.pos[0], held.pos[0], k), lerp(rest.pos[1], held.pos[1], k) + 0.12 * Math.sin(k * Math.PI), lerp(rest.pos[2], held.pos[2], k)];
    const Y = nrm3([lerp(rest.Y[0], held.Y[0], k) + r[0] * tilt, lerp(rest.Y[1], held.Y[1], k), lerp(rest.Y[2], held.Y[2], k) + r[2] * tilt]);
    let Zf = nrm3([lerp(rest.Z[0], held.Z[0], k), lerp(rest.Z[1], held.Z[1], k), lerp(rest.Z[2], held.Z[2], k)]), Yf = Y, P0 = pos;
    // V2 (REGIE_V2 Test 2): tilt the face into the light (404-418), then raise the hole to his eye (414-432) and lower again (-440)
    const kT = ff >= 404 && ff < 441 ? sm((ff - 404) / 6) * (1 - sm((ff - 413) / 5)) : 0;
    if (kT > 0) { Zf = nrm3(add3(Zf, [0, 1, 0], 0.65 * kT)); Yf = nrm3(add3(Yf, Zf, -0.65 * kT)); }
    const kP = ff >= 414 && ff < 441 ? sm((ff - 414) / 7) * (1 - sm((ff - 432) / 7)) : 0;
    if (kP > 0) { const h = p.anchor("head", V()), X = nrm3([held.Y[1] * f[2] - held.Y[2] * f[1], held.Y[2] * f[0] - held.Y[0] * f[2], held.Y[0] * f[1] - held.Y[1] * f[0]]);
      const eye = [h.x + f[0] * 0.19 + X[0] * 0.075, h.y + 0.105, h.z + f[2] * 0.19 + X[2] * 0.075], hole = add3(eye, f, 0.13), pc = add3(hole, X, -0.2);
      P0 = [lerp(pos[0], pc[0], kP), lerp(pos[1], pc[1], kP), lerp(pos[2], pc[2], kP)]; Yf = nrm3([lerp(Yf[0], 0, kP), lerp(Yf[1], 1, kP), lerp(Yf[2], 0, kP)]); Zf = nrm3([lerp(Zf[0], f[0], kP), lerp(Zf[1], 0, kP), lerp(Zf[2], f[2], kP)]); }
    return { pos: P0, Y: Yf, Z: Zf, right: r };
  };
  const plankPt = (pp, lx, ly = 0, lz = 0) => { const Y = pp.Y, Z = pp.Z, X = nrm3([Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]]); return add3(add3(add3(pp.pos, X, lx), Y, ly), Z, lz); };
  env.plankCust = (ff, tt, p) => {
    const k = kf(ff, [[385, 0], [388, 1]]), kL = ff < 441 ? k : kf(ff, [[441, 1], [445, 0]]), kR = ff < 441 ? k : kf(ff, [[441, 1], [447, 0]]);
    const tgt = (lx) => (pp) => plankPt(env.plankPose(Math.min(ff, 440.99), pp), lx, -0.06, -0.05);
    return { reach: [kR > 0 && { hand: "handA", k: kR, target: tgt(0.34) }, kL > 0 && { hand: "handB", k: kL, target: tgt(-0.34) }].filter(Boolean),
      body: { leanF: (ff < 392 ? 0.12 * k : 0) + (ff >= 441 && ff < 452 ? -0.14 * Math.sin(cl((ff - 441) / 11) * Math.PI) : 0) } };
  };
  // counter: stops + hops (2 hops per move)
  const CMOV = [[497, 504, 0, 1], [518, 525, 1, 2], [538, 554, 2, 3]];
  env.counterHop = (ff) => { for (const [a, b, i, j] of CMOV) if (ff >= a && ff < b) return { a, b, i, j }; return null; };
  env.counterStop = (ff) => (ff < 504 ? 0 : ff < 525 ? 1 : ff < 554 ? 2 : 3);
  env.counterAt = (ff) => { const h = env.counterHop(ff); if (!h) return env.STOPS[env.counterStop(ff)];
    const u = (ff - h.a) / (h.b - h.a), A = env.STOPS[h.i], B = env.STOPS[h.j]; return [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; };
  env.counterHead = (ff) => (env.counterHop(ff) ? Math.PI / 2 : undefined);
  env.counterLook = (ff) => { const i = env.counterStop(ff), [x, z] = SPOT.counters[i]; return ff >= 566 ? tune.boardTop : [x, 0.55, z]; };
  env.counterCust = (ff, tt, p) => { const h = env.counterHop(ff); let yAdd = 0, sq = 0, legs;
    if (h) { const n = 2, u = ((ff - h.a) / (h.b - h.a)) * n, v = u - Math.floor(u); yAdd = 0.55 * 4 * v * (1 - v); sq = 0.08 * Math.sin(Math.PI * v) - 0.12 * Math.exp(-((v / 0.12) ** 2)); legs = [[0.5, 0.9, 0.2], [0.5, 0.9, 0.2]]; }
    // pats on the sacrificial board (left hand), 568-590
    const kP = kf(ff, [[566, 0], [570, 1], [587, 1], [591, 0]]), pat = Math.min(1, Math.abs(ff - 572) / 2, Math.abs(ff - 578) / 2, Math.abs(ff - 584) / 2);
    const tgt = add3(tune.boardTop, [0, 1, 0], 0.07 + 0.1 * pat);
    return { yAdd, sq, legs, reach: kP > 0 ? [{ hand: "handB", k: kP, target: tgt }] : [], body: { leanF: 0.1 * kP } };
  };
  // smith: bolts side by side, toss the old one, set the brass bolt, left-hand hammer on "zinc"
  env.smithLookHand = (ff) => (ff < 1752 ? "handA" : ff < 1760 ? "handB" : "handA");
  env.smithCust = (ff, tt, p) => {
    const BH = tune.brassHole, up = [0, 1, 0], f = nrm3([BH[0] - env.SM[0], 0, BH[2] - env.SM[1]]), rS = [f[2], 0, -f[0]], bp = p.object.position;
    const kSet = kf(ff, [[1778, 0], [1783, 1], [1786, 1], [1790, 0]]);
    const setT = add3(BH, up, kf(ff, [[1779, 0.35], [1784, 0.2]]));
    const kH = kf(ff, [[1782, 0], [1786, 1], [1802, 1], [1807, 0]]);
    const hk = kf(ff, [[1786, 0.5], [1789, 0.5], [1793, 0], [1795, 0.8], [1796, 1], [1797, 1], [1800, 0.4]]);
    const boltTop = add3(BH, up, env.brassBoltY(ff) + 0.2 + 0.025);
    const Dimp = nrm3(add3(f, up, 0.15)), Dw = nrm3(add3(up, f, -0.6)), Fw = nrm3(add3(f, up, 0.6));
    const wind = add3(add3([bp.x, bp.y, bp.z], up, 1.72), rS, -0.15);
    const st = hammerStage(boltTop, [0, -1, 0], Dimp, wind, Dw, Fw, hk); env._sw = st;
    const grab = kf(ff, [[1786, 0], [1789, 1]]);
    const handH = ff < 1789 ? [lerp(tune.hammerRest[0], st.hand[0], grab), lerp(tune.hammerRest[1] + 0.02, st.hand[1], grab), lerp(tune.hammerRest[2], st.hand[2], grab)] : st.hand;
    return { reach: [kSet > 0 && { hand: "handA", k: kSet, target: setT }, kH > 0 && { hand: "handB", k: kH, target: handH }].filter(Boolean),
      body: { leanF: 0.14 * Math.max(kSet, kH * 0.8) + (ff >= 1796 && ff < 1800 ? 0.05 : 0) }, sq: ff >= 1796 && ff < 1802 ? -0.07 * Math.exp(-(ff - 1796) / 2) : 0 };
  };
  env.brassBoltY = (ff) => (ff < 1796 ? 0.13 : 0.13 - 0.1 * spr((ff - 1796) / 30, 0.7));   // shank-middle height above the hole: sticks out, driven in on 1796
  env.scrapeT = (ff, look) => { const N = nrm3(tune.hullN), ph = Math.sin(((ff / 30) * 2 * Math.PI) / 0.8);
    const c = add3(add3(tune.scrape1, [N[2], 0, -N[0]], 0.2 * ph), [0, 1, 0], 0.05 * Math.cos(((ff / 30) * 2 * Math.PI) / 0.8));
    return look ? c : add3(add3(c, N, 0.27), [0, 1, 0], -0.08); };
  // pants
  env.pantsCust = (ff, tt, p) => {
    const C = tune.pantsClip, up = [0, 1, 0], f = nrm3([C[0] - env.JP[0], 0, C[2] - env.JP[1]]), r = [f[2], 0, -f[0]];
    if (ff >= 1866) { // crouch + hops
      if (ff < 1872) { const k = sm((ff - 1866) / 5); return { legs: [[0.6 * k, 1.1 * k, 0.2], [0.6 * k, 1.1 * k, 0.2]], body: { bodyY: -0.12 * k, leanF: 0.15 * k }, heading: lerp(yawTo(env.JP, C) + Math.PI, yawTo(env.JP, SPOT.sailorHook), k), fc: 0 }; }
      const h = env.hop(ff), hy = yawTo(env.JP, SPOT.sailorHook), hookYaw = env.hookYaw(p);
      const heading = h.last ? hy + wrapA(hookYaw - hy) * sm(h.v) : hy;
      return { yAdd: h.y, sq: 0.1 * Math.sin(Math.PI * h.v) - 0.15 * Math.exp(-((h.v / 0.1) ** 2)) - 0.15 * Math.exp(-(((1 - h.v) / 0.1) ** 2)),
        legs: [[0.55, 1.0, 0.22], [0.35, 1.2, 0.22]].map((l) => l.map((v, j) => (j < 2 ? v * Math.sin(Math.PI * Math.min(1, h.v * 1.3)) : v))), heading, fc: 0 };
    }
    const kL = kf(ff, [[1815, 0], [1820, 1], [1852, 1], [1857, 0]]), kR = kf(ff, [[1836, 0], [1842, 1], [1852, 1], [1856, 0]]);
    const lT = (pp) => { if (ff < 1822) { const sh = shoulderOf(pp, 0).getWorldPosition(V()); return [sh.x + f[0] * 0.08, sh.y + 0.06, sh.z + f[2] * 0.08]; }
      const front = add3(add3([env.JP[0], 0, env.JP[1]], up, 1.42), f, 0.3);
      return kf(ff, [[1822, (() => { const sh = shoulderOf(pp, 0).getWorldPosition(V()); return [sh.x + f[0] * 0.08, sh.y + 0.06, sh.z + f[2] * 0.08]; })()], [1829, add3(front, r, -0.12)], [1836, add3(front, r, -0.12)], [1846, add3(add3(C, r, -0.16), f, -0.03)]]); };
    const rT = kf(ff, [[1838, add3(add3(C, up, 0.22), f, -0.12)], [1846, add3(add3(C, up, 0.1), f, -0.03)], [1850, add3(add3(C, up, 0.02), f, -0.03)]]);
    return { reach: [kL > 0 && { hand: "handB", k: kL, target: lT }, kR > 0 && { hand: "handA", k: kR, target: rT }].filter(Boolean),
      body: { leanF: 0.08 * kR, nod: ff >= 1854 ? 0.3 * Math.max(0, Math.sin(cl((ff - 1855) / 8) * Math.PI)) + 0.3 * Math.max(0, Math.sin(cl((ff - 1862) / 8) * Math.PI)) : 0 } };
  };
  // V2 pants (hook + end): right hand holds the mini pants by the waistband beside the face (frame right)
  env.pantsK = (ff) => (ff < 1000 ? 1 - sm((ff - 47) / 8) : 1);                     // 1 = beside the face, 0 = lowered (hook "pants?")
  env.pantsOut = (ff) => (ff > 1000 ? sm((ff - 1871) / 19) * (ff < 1917 ? 1 : 0) : 0);   // end: arm out toward the hull on "was a pair of"
  env.pantsT = (p, ff, dropY = 0) => { const h = p.anchor("head", V()), k = env.pantsK(ff), o = env.pantsOut(ff), tp = env.tn?.pantsAt;   // dropY: point on the pants (look target)
    const face = tp ? [h.x + tp[0], h.y + tp[1] - dropY * (env.tn.pantsScale || 1), h.z + tp[2]] : [h.x + 0.42, h.y + 0.1, h.z + 0.16], low = [h.x + 0.32, h.y - 0.7, h.z + 0.16], out = [h.x + 0.56, h.y - 0.28, h.z + 0.05];   // arm out to the side: pants sit in front of the copper band (camera perspective)
    const l3 = (a, c, t) => [lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t)]; return l3(l3(low, face, k), out, o); };
  env.pantsHold = (ff) => ({ reach: [{ hand: "handA", k: 1, target: (p) => env.pantsT(p, ff) }], body: { leanF: -0.08 * (ff < 1000 ? sm((ff - 47) / 5) * (1 - sm((ff - 56) / 10)) : 0) } });
  env.pantsHead = (ff) => { const H = SPOT.sailorHook; return ff > 1000 && ff >= 1866 && ff < 1917 ? [H[0] + 2.6, H[1] - 2.0] : [H[0] + 3.0, H[1] + 0.9]; };   // end "pair of": turns to the hull
  env.pantsLook = (ff) => { const H = SPOT.sailorHook, P = [H[0] + 0.4, 1.35, H[1] + 0.15], ship = [H[0] + 0.8, 1.2, 44.5];
    if (ff < 1000) return ff < 26 ? P : ship;                                     // on "wear" the eyes go from the pants to the ship
    return ff < 1849 ? P : ff < 1866 ? ship : [H[0] + 1.5, 0.7, 44.5]; };
  env.hookYaw = (p) => { const hd = yawTo(SPOT.sailorHook, [0, 43]), h1 = hd + wrapA(p.camYaw - hd) * 0.6; return h1 + wrapA(p.camYaw - h1) * 0.25; };

  const TR = buildTracks(env, tune);
  const loopF = (name, f) => (LOOPY.has(name) && f >= LOOP_IN ? f - END : f);
  const winOf = (name, ff) => { const L = TR[name]; if (!L) return null; for (const w of L) if (ff >= w.a && ff < w.b) return w; return null; };
  const ground = (x, z, ctx) => (ctx.groundAt ? ctx.groundAt(x, z) : (x >= R.drydock[0] && x <= R.drydock[1] && z >= R.drydock[2] && z <= R.drydock[3]) ? DOCK_Y : x > BOARD.x1 ? TY : 0);
  const posOf = (w, ff, ctx) => { const a = w.at(ff, env); const y = a[2] != null ? a[2] : ground(a[0], a[1], ctx); return [a[0], y, a[1]]; };
  /** where(name, f, ctx) -> [x, y, z] base position (no posing) or null when hidden - for cameras / DOF */
  const where = (name, f, ctx = {}) => { if (name === "captain" && !captain) return null; derive(); const ff = loopF(name, f), w = winOf(name, ff); return w ? posOf(w, ff, ctx) : null; };

  function act(f, t = f / 30, ctx = {}) {
    const W = ctx.W || ((sf) => sf / 30), cam = ctx.cam || ctx.camera;
    holdsNow.length = 0; derive();
    for (const p of cast) { p.object.visible = false; p.object.rotation.x = p.object.rotation.z = 0; }
    for (const o of Object.values(props)) o.visible = false;
    for (const name of ORDER) {
      if (name === "captain" && !captain) continue;
      const p = P[name], ff = loopF(name, f), w = winOf(name, ff); if (!w) continue;
      const tt = LOOPY.has(name) && f >= LOOP_IN ? ff / 30 : t, sd = p.seed;
      const [x, y, z] = posOf(w, ff, ctx);
      p.object.visible = true; p.object.position.set(x, y, z); p.object.rotation.set(0, 0, 0); if (cam) p.update(cam);
      const c = w.cust ? w.cust(ff, tt, p, ctx) || {} : {};
      if (c.yAdd) p.object.position.y += c.yAdd;
      // seq -> arms (own spring blend), action for stick3d legs / body
      let i = 0; while (i + 1 < w.seq.length && ff >= w.seq[i + 1][0]) i++;
      const cur = w.seq[i], prv = i > 0 ? w.seq[i - 1] : w.prev0 ? [w.a, w.prev0, cur[2]] : null, si = tt - W(cur[0]);
      let arms = armsOf(cur[1], tt, sd, si); if (prv && si < 0.9) arms = lerpA(armsOf(prv[1], tt, sd, tt - W(prv[0])), arms, spr(si));
      if (c.arms) arms = c.arms;
      const o = { action: BUILTIN.has(cur[1]) ? cur[1] : "idle", emotion: cur[2], actionStart: tt - 5, arms, faces: w.faces.map(([sf, e, x]) => [W(sf), e, x || {}]),
        beats: w.beats ? w.beats.map(W) : undefined, faceCam: c.fc ?? (typeof w.fc === "function" ? w.fc(ff) : w.fc ?? 0.6) };
      if (c.legs) o.legs = c.legs; if (c.lifeK != null) o.lifeK = c.lifeK;
      const hd = c.heading ?? (typeof w.head === "function" ? w.head(ff) : w.head);
      if (Array.isArray(hd)) o.heading = Math.atan2(hd[0] - x, hd[1] - z); else if (hd != null) o.heading = hd;
      const bpl = c.heading == null ? (typeof w.bodyPull === "function" ? w.bodyPull(ff) : w.bodyPull || 0) : 0;
      if (o.heading != null && bpl) o.heading += wrapA(p.camYaw - o.heading) * bpl;   // body 3/4 to the lens, head still finds the target
      o.body = { ...(cur[3] || {}) }; for (const [k, v] of Object.entries(c.body || {})) o.body[k] = (o.body[k] || 0) + v;
      const reach = (c.reach || []).filter((r) => r && r.k > 0.001);
      p.pose(tt, o);                                               // pass 1: body, heading (hands for look targets)
      // gaze: the head turns to the world target only while the active face says look:"world"; pitch -> nod; pulled toward the lens
      let curF = null; for (const F of o.faces) if (F[0] <= tt) curF = F;
      if (curF && curF[2].look === "world" && w.look) { const tg = w.look(ff, p, env);
        if (tg) { const lw = V(tg[0], tg[1], tg[2]); const hp = p.anchor("head", V()); const pitch = Math.atan2(lw.y - hp.y, Math.hypot(lw.x - hp.x, lw.z - hp.z));
          if (cam) { const cp = cam.getWorldPosition(V()); lw.lerp(cp, w.lookPull ?? 0.2);   // CM-04 guard: gaze never more than maxOff off the lens
            const mo = w.maxOff ?? 1.0, ty = Math.atan2(lw.x - hp.x, lw.z - hp.z), cy = Math.atan2(cp.x - hp.x, cp.z - hp.z), dy = wrapA(ty - cy);
            if (Math.abs(dy) > mo) { const r = Math.hypot(lw.x - hp.x, lw.z - hp.z), ny = cy + Math.sign(dy) * mo; lw.x = hp.x + Math.sin(ny) * r; lw.z = hp.z + Math.cos(ny) * r; } }
          o.lookAtWorld = lw; o.body.nod = (o.body.nod || 0) - cl(pitch, -0.9, 0.9) * 0.5; } }
      p.pose(tt, o);                                               // pass 2: final body + gaze
      if (reach.length) {                                          // hands onto world points (overrides the posed hose links)
        p.object.updateMatrixWorld(true);
        const tg = reach.map((r) => (typeof r.target === "function" ? r.target(p) : r.target));
        reach.forEach((r, j) => reachArm(p, r.hand === "handA" ? 1 : 0, tg[j], r.k, r.pole));
        const e = reach.map((r, j) => (r.k > 0.99 ? p.anchor(r.hand, V()).distanceTo(V(...tg[j])) : 0)); env.reachErr[name] = Math.max(0, ...e);
      }
      if (c.sq) { const s = p.inner.scale; s.y *= 1 + c.sq; s.x *= 1 - 0.5 * c.sq; s.z *= 1 - 0.5 * c.sq; }
      // scarf flutter (Jack: hook whoosh + wind at the wash line)
      const wind = name === "jack" ? (ff < 63 ? 0.35 + 0.4 * Math.exp(-Math.max(0, ff - 40) / 12) * (ff > 40 ? 1 : 0) : ff >= 1810 ? 0.55 : 0.2) : 0.15;
      p.costume.scarfPivot.rotation.set(-0.25 - 0.9 * wind - 0.12 * Math.sin(tt * 11 + sd) * wind, 0.2 * Math.sin(tt * 7.3 + sd) * wind, 0.25 + 0.5 * wind + 0.1 * Math.sin(tt * 9.1) * wind);
      if (w.holds) for (const [hand, prop, a, b] of w.holds) if (ff >= a && ff < b) holdsNow.push({ piece: name, hand, prop });
      placeProps(name, p, ff, tt);
    }
    // the pinned pants (+ pin) hang on the line from the clip to END and (loop) through the hook: f >= 1850 or f < 63
    if (pantsOnLine && (f >= 1850 || f < 63)) { const fA = f < 63 ? f + END : f, A = 0.05 + 0.45 * Math.exp(-(fA - 1850) / 22), ang = A * Math.sin(((fA - 1850) / 30) * 2 * Math.PI * 0.85);
      const C = tune.pantsClip, pl = props.pantsLine, pn = props.pinLine; pl.visible = pn.visible = true;
      pl.position.set(C[0], C[1] - 0.015, C[2]); pl.rotation.set(ang, 0, 0.04 * Math.sin(fA * 0.11)); pn.position.set(C[0], C[1] - 0.03, C[2]); pn.rotation.set(0, 0, 0); }
    return holdsNow;
  }
  // ---------------------------------------------------------------- props per piece / window
  const _h = V();
  function placeProps(name, p, ff, tt) {
    const hand = (k) => toA(p.anchor(k, _h)), f = fwdOf(p), r = rightOf(p), up = [0, 1, 0], PRP = props;
    const put = (o, pos, Y, Z) => { o.visible = true; o.position.set(pos[0], pos[1], pos[2]); orient(o, Y, Z); };
    if (name === "jack") {
      if (ff >= 1020 && ff < 1107) put(PRP.boltHead, hand("handA"), env.hullNorm(), up);
      if (ff >= 1250 && ff < 1325) put(PRP.note, env.notePos(ff), up, env.soapN);
      if (ff < 66 || ff >= 1810) { const ha = hand("handA"); put(PRP.pants, [ha[0] + 0.19, ha[1] + 0.03, ha[2] + 0.02], up, [0.15, 0, 1]); }   // V2: waistband in the hand, legs hang, front to the lens
    }
    if (name === "captain") { const k = kf(ff, [[42, 1], [47, 0]]), hp = hand("handA"), aim = nrm3([0 - hp[0], 1.2 - hp[1], 43 - hp[2]]), low = nrm3(add3(f, up, -0.8));
      put(PRP.telescope, hp, up, nrm3([lerp(low[0], aim[0], k), lerp(low[1], aim[1], k), lerp(low[2], aim[2], k)])); }
    if (name === "worker") {
      put(PRP.plate, tune.dockPlate, up, env.DN);
      const hw = hand("handA");
      if (ff < 110) { const D = env._hw.D; placeHammer(PRP.hammer, hw, D, env._hw.F); }
      else { const k = ff < 142 ? 0 : 1; placeHammer(PRP.hammer, hw, nrm3(k ? add3(up, f, -0.9) : add3(up, f, 0.2)), k ? up : f); }
    }
    if (name === "carpenter") {
      if (ff >= 376 && ff < 441) { const pp = env.plankPose(ff, p); put(PRP.plank, pp.pos, pp.Y, pp.Z); }
      if (ff >= 441 && ff < 475) { const pp = env.plankPose(440.99, p);
        put(PRP.stub, hand("handA"), pp.Y, pp.Z);
        for (const [o, i] of [[PRP.piece1, 0], [PRP.piece2, 1]]) { const s = env.pieceAt(ff, i, pp); put(o, s.pos, s.Y, s.Z); } }
    }
    if (name === "smith") {
      if (ff < 1779) put(PRP.oldBolt, hand("handB"), add3(up, r, -0.35), f);
      else { const u = cl((ff - 1779) / 12);
        const o0 = add3(add3([env.SM[0], 1.75, env.SM[1]], f, -0.1), r, -0.2), land = add3(add3([env.SM[0], ground(env.SM[0], env.SM[1], {}) + 0.03, env.SM[1]], f, -1.2), r, -0.6);
        const pos = [lerp(o0[0], land[0], u), lerp(o0[1], land[1], u) + 0.9 * 4 * u * (1 - u), lerp(o0[2], land[2], u)];
        put(PRP.oldBolt, pos, u < 1 ? [Math.cos(u * 9), Math.sin(u * 9), 0] : r, f); }
      if (ff < 1786) put(PRP.brassBolt, hand("handA"), add3(up, r, 0.35), f);
      else put(PRP.brassBolt, add3(tune.brassHole, up, env.brassBoltY(ff)), up, f);
      if (ff < 1786) put(PRP.hammer2, tune.hammerRest, r, up);
      else if (ff < 1802) placeHammer(PRP.hammer2, hand("handB"), env._sw.D, env._sw.F);
      else placeHammer(PRP.hammer2, hand("handB"), nrm3(add3(up, f, -0.9)), up);
    }
    if (name === "mate1") { const hp = hand("handA"), N = env.hullNorm(); const tip = env.scrapeT(ff, true), k = kf(ff, [[1021, 1], [1026, 0]]);
      const D = k > 0.5 ? nrm3([tip[0] - hp[0], tip[1] - hp[1], tip[2] - hp[2]]) : nrm3(add3(up, f, 0.4)); put(PRP.scraper, hp, D, k > 0.5 ? up : f); void N; }
    if (name === "mate2") { const hp = hand("handA"); put(PRP.lantern, hp, up, f);
      const jerk = ff >= 1022 ? 0.55 * Math.exp(-(ff - 1022) / 14) * Math.sin((ff - 1022) * 0.45) : 0;
      PRP.lantern.userData.swing.rotation.set(0.1 * Math.sin(tt * 2.3), 0, 0.12 * Math.sin(tt * 2.1) + jerk); }
  }
  env.hullNorm = () => nrm3(tune.hullN);
  // plank pieces fall from their place in the plank at 441, tumble and lie flat on the ground by ~452
  env.pieceAt = (ff, i, pp) => { const lx = i ? 0.05 : -0.29, p0 = plankPt(pp, lx), u = Math.max(0, (ff - 441) / 30), g = 26;
    const gy = ground(p0[0], p0[2], {}) + 0.035, side = pp.right || [1, 0, 0];
    const drop = Math.min(p0[1] - gy, 0.5 * g * u * u + 0 * u), land = p0[1] - drop <= gy + 1e-3;
    const pos = add3([p0[0], p0[1] - drop, p0[2]], side, (i ? 0.15 : -0.2) * Math.min(1, u * 3.5));
    const k = sm(Math.min(1, u * 3)); return { pos, Y: nrm3([lerp(pp.Y[0], 0, k), lerp(pp.Y[1], 0, k), lerp(pp.Y[2], -1, k)]), Z: nrm3([lerp(pp.Z[0], 0, k), lerp(pp.Z[1], 1, k), lerp(pp.Z[2], 0, k)]), land }; };
  env.jackHeadNow = () => toA(P.jack.anchor("head", V()));

  const handPos = (piece, which = "handA", out = V()) => { const p = typeof piece === "string" ? P[piece] : piece; return p.anchor(which, out); };
  const hatTop = (piece, out = V()) => { const p = typeof piece === "string" ? P[piece] : piece; p.object.updateMatrixWorld(true);
    if (p.costume?.hat) return p.costume.hat.top.getWorldPosition(out); p.anchor("head", out); out.y += 0.4 * (p.k0 || 1); return out; };
  /** hand targets the story / FX can align to (world points, re-derived from tune) */
  const targets = () => { derive(); return { boltGrab: add3(tune.boltWorld, nrm3(tune.hullN), 0.075), boltGrabF: [1003, 1020], boltBreakF: 1020,
    note: tune.note, notePressF: [1282, 1298], noteSlideF: [1300, 1322], notePos: env.notePos,
    pantsClip: tune.pantsClip, pantsClipF: 1850, pantsHandsF: [1836, 1852],
    plankHeldF: [388, 441], plankBreakF: 441, plankPose: (f) => env.plankPose(f, P.carpenter),
    dockPlate: tune.dockPlate, plateHits: [70, 76, 96, 102], brassHole: tune.brassHole, brassInF: 1796, boardTop: tune.boardTop, boardPats: [572, 578, 584],
    stands: { jackBeach: env.JB, jackSoap: env.JS, jackPants: env.JP, worker: env.WS, workerAside: env.WS2, smith: env.SM, mate1: env.M1, counters: env.STOPS, carpenterBench: env.BENCH } }; };
  return { cast, P, act, where, handPos, holds: () => holdsNow, hatTop, props, tune, targets, featured, FEATURED, env, reachErr: env.reachErr, words, LOOP_IN };
}
