// eiffelcast.js - CAST + ACTING for "Why The Eiffel Tower Grows In Summer" (shorts/eiffel/REGIE.md). Owner: cast builder.
// makeEiffelCast(scene, { tn = null }) -> { cast, P, act(f, t, ctx), where(name, f, ctx), handPos(name, hand, out), props, tune, targets(), env, reachErr }
//   f   = VOICE frame (eiffel_layout K/KE/SHOTS), t = seconds the pieces animate on (default f/30)
//   ctx = { cam (THREE camera, REQUIRED for faceCam + gaze), groundAt?(x, z) -> y, deckY?(f) -> top deck y (default TOWER.p3 + growAt),
//           deckShift?(f) -> [dx, dz] (default [0, 0]), lever?: V3 pull-lever handle, crank?: V3 kettle crank handle,
//           lid?: V3 lid rim grip point, lidAt?(f) -> V3 (optional: lets the helper's stand follow the rim only while he grips),
//           legPush?: V3 point on the front-left tower leg, sun?: V3 direction TO the sun }
//   Missing ctx points fall back to defaults derived from eiffel_layout (see defPoints) so the module works standalone.
// act() positions + poses EVERY piece; a piece is visible only inside its windows (TRACKS = acting plan of REGIE.md).
// Mirrors coppercast.js (helpers copied, not imported): costumes on StickPuppet, ARML arms + spring blend, analytic arc IK
// (+ rubber-hose stretch when a hand must hold on beyond reach), per-window tracks keyed to word frames.
// LOOP: engineer replays his hook window for f >= LOOP_IN on ff = f - END (frame END == frame 0).
import * as THREE from "three";
import { StickPuppet, hash, spr } from "./stick3d.js";
import * as PR from "./props.js";
import { K, KE, SPOT, TOWER, LUPE, BOARD, JAR, DRAWER, END, tipN, growAt, gustK, drawerOpen, lidTurn, PLOP } from "./stories/eiffel_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const INKM = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const LOOP_IN = 1180;              // engineer replays the hook (ff = f - END, -16..0) from here
const TY = BOARD.tableY;
const RELEASE = 645;                      // helper lets go of the turning lid (nearly falls), voice frame

/** keyed track: keys [[f, v], ...] (v number | array) -> smoothstep between neighbours, clamped at the ends */
export function kf(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f < f1) { const k = f1 > f0 ? sm((f - f0) / (f1 - f0)) : 1; return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k; } }
  return keys[keys.length - 1][1];
}
const ws = (t, from, d) => { const dx = from[0] - t[0], dz = from[1] - t[2], L = Math.hypot(dx, dz) || 1; return [t[0] + (dx / L) * d, t[2] + (dz / L) * d]; };
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm3 = (a) => { const L = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / L, a[1] / L, a[2] / L]; };
const l3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const toA = (v) => [v.x, v.y, v.z];
const holdS = (t, P, key) => { const x = t / P + key, n = Math.floor(x), u = (x - n) * P; const a = hash(n - 1 + key * 17.3) * 2 - 1, b = hash(n + key * 17.3) * 2 - 1; return a + (b - a) * spr(u); };
const bump = (f, a, b, c, d) => sm((f - a) / Math.max(1e-3, b - a)) * (1 - sm((f - c) / Math.max(1e-3, d - c)));

// ================================================================ rubber-hose arm IK (copied from coppercast.js) + stretch
const NL = 6, LL = 0.105, TIP = LL + 0.03, REACH = 5 * LL + TIP;
const _m = new THREE.Matrix4(), _rx = new THREE.Matrix4(), _t = new THREE.Matrix4().makeTranslation(0, -LL, 0);
function canon(alpha, tip, mid) {
  _m.identity(); for (let k = 1; k < NL; k++) { _m.multiply(_t); if (k === 3) mid.set(0, 0, 0).applyMatrix4(_m); _m.multiply(_rx.makeRotationX(alpha)); }
  return tip.set(0, -TIP, 0).applyMatrix4(_m);
}
const _ct = V(), _cm = V(), _c = V(), _mh = V(), _cb = V(), _T = V(), _ph = V(), _tb = V(), _B1 = new THREE.Matrix4(), _B2 = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _qk = new THREE.Quaternion(), _qa = new THREE.Quaternion();
function arcIK(Tl, pole) {
  const d = Math.min(Tl.length(), REACH - 1e-4); let lo = 0, hi = 1.15;
  for (let i = 0; i < 22; i++) { const mi = (lo + hi) / 2; if (canon(mi, _ct, _cm).length() > d) lo = mi; else hi = mi; }
  const alpha = Math.max(0.015, (lo + hi) / 2); canon(alpha, _ct, _cm);
  _c.copy(_ct).normalize(); _mh.copy(_cm).addScaledVector(_c, -_cm.dot(_c)).normalize(); _cb.crossVectors(_c, _mh);
  _T.copy(Tl).normalize(); _ph.set(pole[0], pole[1], pole[2]).addScaledVector(_T, -_T.dot(_ph.set(pole[0], pole[1], pole[2]))); if (_ph.lengthSq() < 1e-6) _ph.set(1, 0, 0).addScaledVector(_T, -_T.x); _ph.normalize(); _tb.crossVectors(_T, _ph);
  _B1.makeBasis(_c, _mh, _cb); _B2.makeBasis(_T, _ph, _tb); _B2.multiply(_B1.transpose());
  return { q0: _q0.setFromRotationMatrix(_B2), alpha };
}
const linksOf = (p, idx) => { const L = []; let o = p.inner.userData.hands[idx].parent; for (let k = 5; k >= 0; k--) { L[k] = o; o = o.parent; } return L; };
const _inv = new THREE.Matrix4(), _tl = V();
/** hand idx (1 = handA, 0 = handB) onto world point tw, blended by k. stretch > 0: rubber-hose arm stretches (max 1 + stretch) to hold on */
function reachArm(p, idx, tw, k, pole, stretch = 0) {
  const s = idx ? 1 : -1, L = linksOf(p, idx), sh = L[0].parent; sh.updateWorldMatrix(true, false);
  _inv.copy(sh.matrixWorld).invert(); _tl.set(tw[0], tw[1], tw[2]).applyMatrix4(_inv);
  const d = _tl.length(); const { q0, alpha } = arcIK(_tl, pole || [s * 0.75, -0.55, -0.35]);
  L[0].quaternion.slerp(q0, k);
  _qk.setFromAxisAngle(_cb.set(1, 0, 0), alpha); for (let j = 1; j < NL; j++) { _qa.copy(L[j].quaternion).slerp(_qk, k); L[j].quaternion.copy(_qa); }
  if (stretch > 0 && d > REACH) L[0].scale.y = 1 + Math.min(stretch, d / REACH - 1) * k;
}

// ================================================================ arm library ([[sa, ea, fw] L = handB, [..] R = handA])
const lerpA = (a, b, k) => a.map((arm, i) => arm.map((v, j) => v + ((b[i][j] ?? 0) - v) * k));
const holdPick = (t, sd, list, P, key = 0) => { const x = t / P + sd * 0.37 + key, n = Math.floor(x), u = (x - n) * P;
  const a = list[Math.floor(hash(n - 1 + sd * 13.1 + key) * list.length)], b = list[Math.floor(hash(n + sd * 13.1 + key) * list.length)]; return a === b ? b : lerpA(a, b, spr(u)); };
const IDLE_P = [[[0.28, 0.2, 0], [0.28, 0.2, 0]], [[0.3, 0.3, 0.1], [0.32, 0.35, 0.15]], [[0.3, 0.25, 0], [0.75, 1.9, -0.3]], [[0.38, 0.55, 0.35], [0.38, 0.55, 0.35]], [[0.75, 1.9, -0.3], [0.3, 0.25, 0]]];
const ARML = {
  idle: (t, sd) => holdPick(t, sd, IDLE_P, 2.7),
  rest: () => [[0.3, 0.3, 0.1], [0.3, 0.3, 0.1]],
  walk: (t, sd = 0) => { const p = t * 7.85 + sd; return [[0.25, 0.3, -0.38 * Math.sin(p)], [0.25, 0.3, 0.38 * Math.sin(p)]]; },
  clip: () => [[0.55, 1.3, 0.9], [0.55, 1.3, 0.9]],                 // base for the clipboard arms (IK takes over)
  pinLow: () => [[0.3, 0.3, 0.1], [0.32, 1.25, 0.75]],              // pinwheel held upright beside the hip
  pinLowL: () => [[0.6, 1.5, 0.8], [0.32, 1.25, 0.75]],
  hipsL: () => [[0.75, 1.9, -0.3], [0.32, 1.25, 0.75]],
  hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]],
  hop: (t) => [[0.9 + 0.2 * Math.sin(t * 20), 0.5, 0.3], [0.5, 1.2, 0.6]],
  rub: (t) => [[0.55, 1.95 + 0.22 * Math.sin(t * 19), 1.25], [0.55, 1.95 - 0.22 * Math.sin(t * 19), 1.25]],   // hands in front of the mouth
  push: () => [[1.0, 0.3, 1.3], [1.0, 0.3, 1.3]],
  grip: () => [[0.9, 0.4, 1.2], [0.9, 0.4, 1.2]],
  whoa: (t) => [[0.85, 1.35, 0.75 + 0.03 * Math.sin(t * 17)], [0.85, 1.35, 0.75 + 0.03 * Math.sin(t * 19)]],
  flail: (t) => [[2.1 + 0.4 * Math.sin(t * 15), 0.5, 0.3], [2.1 + 0.4 * Math.sin(t * 16 + 2), 0.5, 0.3]],
  shrug: () => [[1.15, 1.9, 0.35], [1.15, 1.9, 0.35]],
  pointup: (t) => [[0.4, 0.45, 0.2], [2.55 + 0.06 * Math.sin(t * 9), 0.05, 0.7]],
  lookup: (t) => [[0.42, 0.35, -0.3 + 0.04 * Math.sin(t * 2.1)], [0.42, 0.35, -0.3 + 0.04 * Math.sin(t * 2.3)]],
};
const BUILTIN = new Set(["idle", "walk"]);
const armsOf = (name, t, sd, si) => (ARML[name] || ARML.idle)(t, sd, si);

// ================================================================ costume (copied from coppercast.js; + glasses, bun, collar)
const LATHE = {
  waist: [[0.06, 1.63], [0.11, 1.59], [0.14, 1.52], [0.15, 1.38], [0.155, 1.2], [0.158, 1.03], [0.152, 0.97]],
  tunic: [[0.06, 1.63], [0.11, 1.59], [0.145, 1.52], [0.158, 1.38], [0.168, 1.2], [0.185, 1.0], [0.195, 0.9]],
  jacket: [[0.06, 1.63], [0.11, 1.59], [0.15, 1.52], [0.162, 1.38], [0.168, 1.2], [0.18, 1.0], [0.19, 0.88]],
  dress: [[0.06, 1.63], [0.11, 1.59], [0.14, 1.52], [0.148, 1.4], [0.15, 1.26], [0.2, 1.06], [0.25, 0.86], [0.285, 0.7]],
};
const rAt = (prof, y) => { for (let i = 0; i + 1 < prof.length; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y <= y0 && y >= y1) return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return prof[prof.length - 1][0]; };
function stripeTex(a, b, n) { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const x = c.getContext("2d");
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, (i * 128) / n, 4, 128 / n); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; return t; }
function lathe(body, prof, mat, { phi = null, ink = 1.12 } = {}) {
  const g = phi ? new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 16, -phi, 2 * phi) : new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 28);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; body.add(m); const i = new THREE.Mesh(g, INKM); i.scale.set(ink, 1, ink); m.add(i); return m; }
function addCoat(body, kind, col, { buttons = null, map = null, open = 0 } = {}) {
  const prof = LATHE[kind], mat = M(map ? "#ffffff" : col, 0.78, 0, { side: THREE.DoubleSide, map });
  const m = open ? (() => { const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r + 0.012, y)).reverse(), 24, open, 2 * Math.PI - 2 * open); const o = new THREE.Mesh(g, mat); body.add(o);
    const i = new THREE.Mesh(g, INKM); i.scale.set(1.1, 1, 1.1); o.add(i); return o; })() : lathe(body, prof, mat, { ink: 1.13 });
  if (buttons) { const bg = new THREE.SphereGeometry(0.02, 8, 6), bm = M(buttons, 0.3, 0.9); for (const y of [1.4, 1.27, 1.14]) { const b = new THREE.Mesh(bg, bm); b.position.set(0, y, rAt(prof, y) + 0.02); body.add(b); } }
  return m;
}
function addApron(body, col, y0, y1, flare) {
  const prof = [[0.158, y0], [0.162, y0 - 0.15], [0.17, (y0 + y1) / 2], [0.17 + flare * 0.6, y1 + 0.12], [0.17 + flare, y1]];
  const a = lathe(body, prof, M(col, 0.72, 0, { side: THREE.DoubleSide }), { phi: 1.15, ink: 1.06 });
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 5, 18, Math.PI), M(col, 0.7)); strap.position.set(0, y0 + 0.01, 0.05); strap.rotation.x = -0.35; body.add(strap);
  const pk = new THREE.Mesh(PR.rbox(0.13, 0.08, 0.02, 0.008), M("#244f8f", 0.75)); pk.position.set(0, (y0 + y1) / 2 - 0.02, 0.19 + flare * 0.3); body.add(pk);   // pocket
  return a;
}
function addSleeves(p, col, { n = 2, rolled = false } = {}) {
  const U = p.inner.userData, m = M(col, 0.8), g = new THREE.CylinderGeometry(0.058, 0.058, LL + 0.012, 10);
  for (const tip of U.hands) { const links = []; let o = tip.parent; for (let k = 5; k >= 0; k--) { links[k] = o; o = o.parent; }
    for (let k = 0; k < n; k++) { const c = new THREE.Mesh(g, m); c.position.y = -LL / 2; links[k].add(c); const i = new THREE.Mesh(g, INKM); i.scale.set(1.14, 1, 1.14); c.add(i); }
    if (rolled) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.026, 6, 14), m); r.rotation.x = Math.PI / 2; r.position.y = -LL; links[n - 1].add(r); } }
}
/** hats in a group on the head; brims/edges at y >= 0.27 (never over the brows, CM-04) */
function addHat(head, kind, col, band) {
  const g = new THREE.Group(), top = new THREE.Object3D(); g.add(top); head.add(g);
  const m = M(col, 0.6);
  const add = (geo, mat, x, y, z, ink = 1.07) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); if (ink) { const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(ink); o.add(i); } return o; };
  const hug = (mat, y0 = 0.26, gap = 0.018) => { const pts = []; for (let i = 0; i <= 10; i++) { const y = lerp(y0, 0.374 + gap, i / 10), r = 0.34 * Math.sqrt(Math.max(0, 1 - (y / (0.374 + gap)) ** 2)) + gap; pts.push(new THREE.Vector2(Math.max(r, 0.001), y)); } pts.push(new THREE.Vector2(0.0005, 0.374 + gap));
    const geo = new THREE.LatheGeometry(pts, 28); const o = add(geo, mat, 0, 0, 0, 1.05); o.scale.z = 0.96; return o; };
  const roll = (mat, y, r, tube) => { const o = add(new THREE.TorusGeometry(r, tube, 8, 28), mat, 0, y, 0, 1.06); o.rotation.x = Math.PI / 2; o.scale.y = 0.96; return o; };
  if (kind === "cap") { hug(m, 0.27); roll(m, 0.275, 0.262, 0.03);
    const v = add(new THREE.CylinderGeometry(0.2, 0.2, 0.026, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.29, 0.2, 1.06); v.rotation.x = -0.3; v.scale.set(1, 1, 0.9);
    add(new THREE.SphereGeometry(0.04, 8, 6), m, 0, 0.405, 0); top.position.y = 0.42; }
  if (kind === "flat") { const c = add(new THREE.SphereGeometry(0.33, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.29, -0.04); c.scale.set(1.04, 0.4, 1.08);
    const v = add(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.3, 0.17, 1.06); v.rotation.x = -0.16;
    if (band) add(new THREE.SphereGeometry(0.03, 8, 6), M(band, 0.5), 0, 0.43, -0.02, 0); top.position.y = 0.42; }
  if (kind === "bun") { const hc = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }); hug(hc, 0.27, 0.012);   // hair cap + bun at the back
    const b = add(new THREE.SphereGeometry(0.12, 14, 10), hc, 0, 0.3, -0.27); b.scale.set(1, 0.9, 0.9);
    const r = add(new THREE.TorusGeometry(0.085, 0.022, 6, 16), M(band || "#d23a2b", 0.5), 0, 0.27, -0.24, 0); r.rotation.x = 0.5; top.position.y = 0.42; }
  return { g, top };
}
/** round brass glasses: two rims in front of the ring eyes, glints, bridge, temples - readable at phone size (engineer) */
function addGlasses(head) {
  const g = new THREE.Group(); head.add(g);
  const rimM = M("#c89a3a", 0.3, 0.85), dk = new THREE.MeshBasicMaterial({ color: "#2a1a08" });
  const lensM = new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.16, depthWrite: false });
  const glM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.118, 0.02, 0.352); e.rotation.y = s * 0.3; g.add(e);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 8, 32), rimM); e.add(rim);
    const rimI = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.024, 6, 32), dk); rimI.position.z = -0.006; e.add(rimI);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.104, 28), lensM); lens.position.z = 0.002; e.add(lens);
    const gl = new THREE.Mesh(PR.rbox(0.022, 0.08, 0.002, 0.01), glM); gl.position.set(-0.045, 0.045, 0.012); gl.rotation.z = -0.7; e.add(gl);
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.3, 6), rimM); tm.rotation.x = Math.PI / 2; tm.position.set(s * 0.1, 0.02, -0.14); e.add(tm); }
  const br = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.013, 6, 12, Math.PI), rimM); br.position.set(0, 0.05, 0.37); g.add(br);
  return g;
}
/** dress a StickPuppet. L = { coat, coatKind, coatMap, vest, apron:[col, y0, y1, flare], hat, hatCol, band, base, sleeves:[col, n, rolled], glasses, noTail, collar } */
function dress(p, L) {
  const U = p.inner.userData, body = U.body, head = U.head, c = p.costume = { L };
  if (L.coat) c.coat = addCoat(body, L.coatKind || "waist", L.coat, { buttons: L.buttons, map: L.coatMap || null });
  if (L.vest) c.vest = addCoat(body, "waist", L.vest, { open: 0.42, buttons: null });
  if (L.apron) c.apron = addApron(body, ...L.apron);
  if (L.sleeves) addSleeves(p, L.sleeves[0], { n: L.sleeves[1], rolled: L.sleeves[2] });
  if (L.hat) c.hat = addHat(head, L.hat, L.hatCol || "#1b1b20", L.band);
  if (L.glasses) c.glasses = addGlasses(head);
  if (L.collar) U.scarf[0].material = M(L.collar, 0.7);
  // scarf tail on a pivot so wind can lift it (coppercast); tourist gets a longer double tail
  const tail = U.scarf[1], piv = new THREE.Group(); piv.position.set(0.07, 1.6, 0.11); body.add(piv); body.remove(tail); tail.position.set(0, -0.15, 0); tail.rotation.set(0, 0, 0); piv.add(tail);
  const t2 = tail.clone(); t2.position.set(0, -0.36, 0.0); t2.scale.set(0.9, 0.8, 1); piv.add(t2); c.scarfPivot = piv;
  if (L.longScarf) { const t3 = tail.clone(); t3.position.set(0, -0.56, 0); t3.scale.set(0.8, 0.7, 1); piv.add(t3); U.scarf[0].scale.set(1.2, 1.2, 1.35); }
  if (L.noTail) piv.visible = false;
  if (L.base) U.base.children[0].material = M(L.base, 0.3, 0.05);
  PR.shadowAll(p.inner);
  if (c.glasses) c.glasses.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return p;
}
const _x = V(), _y = V(), _z = V(), _mb = new THREE.Matrix4();
/** orient obj so local +Y -> Y and local +Z -> Z (orthogonalised) */
function orient(obj, Y, Z) { _y.set(Y[0], Y[1], Y[2]).normalize(); _z.set(Z[0], Z[1], Z[2]); _z.addScaledVector(_y, -_z.dot(_y)).normalize(); _x.crossVectors(_y, _z); _mb.makeBasis(_x, _y, _z); obj.quaternion.setFromRotationMatrix(_mb); }

// ================================================================ clipboard sheet (canvas, redrawn only when the drawn state changes)
const SW = 200, SH = 256;
const wrUV = (u) => [0.4 + 0.5 * u, 0.3 + 0.03 * Math.sin(u * 38) - 0.01 * u];          // handwriting row (cursive loops)
const CROOK = [[0.9, 0.29], [0.83, 0.47], [0.95, 0.6], [0.88, 0.7]];                    // pencil slip on "weird"
const TICK = [[0.5, 0.79], [0.6, 0.9], [0.86, 0.6]];                                    // the clean check on "taller"
const polyAt = (pts, u) => { const n = pts.length - 1, x = cl(u) * n, i = Math.min(n - 1, Math.floor(x)), v = x - i; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v)]; };
function drawSheet(x, st) {
  x.fillStyle = "#f7f2e2"; x.fillRect(0, 0, SW, SH);
  x.strokeStyle = "#b9cde0"; x.lineWidth = 2; for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(8, i * 28 + 6); x.lineTo(SW - 8, i * 28 + 6); x.stroke(); }
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#2a2a33";
  const P = (u, v) => [u * SW, v * SH];
  const line = (pts, w = 5) => { x.lineWidth = w; x.beginPath(); pts.forEach(([u, v], i) => { const [a, b] = P(u, v); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); };
  line([[0.08, 0.92], [0.2, 0.18], [0.32, 0.92]], 6); line([[0.2, 0.08], [0.2, 0.18]], 4);                 // tower sketch
  line([[0.12, 0.62], [0.28, 0.62]], 4); line([[0.15, 0.4], [0.25, 0.4]], 4); line([[0.17, 0.27], [0.23, 0.27]], 3);
  x.setLineDash([9, 8]); line([[0.36, 0.5], [0.95, 0.5]], 3); x.setLineDash([]);                           // neutral line
  x.fillStyle = "#c0392b"; x.beginPath(); x.moveTo(0.36 * SW, 0.5 * SH); x.lineTo(0.42 * SW, 0.46 * SH); x.lineTo(0.42 * SW, 0.54 * SH); x.fill();   // notch
  if (st.w > 0) { const pts = []; for (let i = 0; i <= Math.round(st.w * 60); i++) pts.push(wrUV(i / 60)); if (pts.length > 1) line(pts, 4); }
  if (st.c > 0) { const pts = []; for (let i = 0; i <= Math.round(st.c * 24); i++) pts.push(polyAt(CROOK, i / 24)); if (pts.length > 1) line(pts, 5); }
  if (st.k > 0) { const pts = []; for (let i = 0; i <= Math.round(st.k * 24); i++) pts.push(polyAt(TICK, i / 24)); if (pts.length > 1) line(pts, 11); }
}

// ================================================================ hand props
function makeProps(scene) {
  const g = (f) => { const o = f(); o.visible = false; PR.shadowAll(o); scene.add(o); return o; };
  const ink = (o, s = 1.08) => { const i = new THREE.Mesh(o.geometry, INKM); i.scale.setScalar(s); o.add(i); return o; };
  const P = {};
  // clipboard: centre origin, writing face +Z, sheet "up" +Y; 0.36 x 0.46, metal clip at the top
  P.clipboard = g(() => { const o = new THREE.Group();
    const b = new THREE.Mesh(PR.rbox(0.38, 0.48, 0.018, 0.012), M("#9a6a3c", 0.7)); b.position.z = -0.01; o.add(ink(b, 1.04));
    const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.41), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); sh.position.set(0, -0.015, 0.0015); o.add(sh);
    const clip = new THREE.Mesh(PR.rbox(0.15, 0.05, 0.03, 0.01), M("#b8bcc4", 0.3, 0.9)); clip.position.set(0, 0.215, 0.01); o.add(ink(clip, 1.1));
    o.userData = { cv, ctx: cv.getContext("2d"), tex: tx, key: "" }; return o; });
  // pencil: TIP at the origin, body along +Y (0.17)
  const pencil = () => { const o = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.15, 6), M("#e8b020", 0.5)); b.position.y = 0.1; o.add(ink(b, 1.2));
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.03, 6), M("#e6c9a0", 0.6)); tp.position.y = 0.015; tp.rotation.x = Math.PI; o.add(tp);
    const lead = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 6), M("#222", 0.5)); lead.position.y = 0.004; lead.rotation.x = Math.PI; o.add(lead);
    const er = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.025, 6), M("#e0707a", 0.7)); er.position.y = 0.185; o.add(er); return o; };
  P.pencil = g(pencil);
  // pinwheel: GRIP at the origin, stick +Y; wheel group at y 0.5 (normal +Z), userData.tilt (rotation.x of the wheel), userData.spin (rotation.z)
  P.pinwheel = g(() => { const o = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 6), M("#f2ede0", 0.6)); st.position.y = 0.2; o.add(ink(st, 1.25));
    const tilt = new THREE.Group(); tilt.position.y = 0.5; o.add(tilt); const spin = new THREE.Group(); spin.position.z = 0.035; tilt.add(spin);
    const RB = 0.32, red = M("#d8312a", 0.55, 0, { side: THREE.DoubleSide }), red2 = M("#f05a45", 0.55, 0, { side: THREE.DoubleSide });
    const blade = (() => { const N = 6, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const u = i / N, v = j / N;
        const ax = lerp(0, RB, u), ay = lerp(0, RB * 0.95, u * v), z = 0.11 * u * v * v; pos.push(ax - ay * 0.15, ay, z); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); return ge; })();
    const edge = new THREE.MeshBasicMaterial({ color: "#3a0c08", side: THREE.BackSide });
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(blade, k % 2 ? red2 : red); m.rotation.z = (k * Math.PI) / 2; spin.add(m);
      const e = new THREE.Mesh(blade, edge); e.scale.setScalar(1.06); e.position.z = -0.004; m.add(e); }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M("#f2c418", 0.4)); hub.position.z = 0.06; spin.add(ink(hub, 1.2));
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 5), M("#cccccc", 0.3, 0.8)); pin.rotation.x = Math.PI / 2; pin.position.z = 0.02; tilt.add(pin);
    o.userData.tilt = tilt; o.userData.spin = spin; o.userData.R = RB; return o; });
  // thumb + index for the "few millimeters" gesture: origin at the hand, fingers point +Y, gap along X (userData.set(gap))
  P.pinch = g(() => { const o = new THREE.Group(), lm = M("#151517", 0.45); const fg = [];
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, s > 0 ? 0.09 : 0.06, 4, 8), lm); f.rotation.z = Math.PI / 2; o.add(f); fg.push(f); }
    o.userData.set = (gap) => { fg[0].position.set(0.07, -gap / 2 - 0.026, 0); fg[1].position.set(0.08, gap / 2 + 0.026, 0); fg[0].rotation.z = Math.PI / 2 - 0.25; fg[1].rotation.z = Math.PI / 2 + 0.2; }; return o; });
  // breath puffs (winter): 3 soft spheres in front of the mouth
  P.puffs = g(() => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.7, depthWrite: false }));
    s.userData.noShadow = true; o.add(s); } return o; });
  P.puffs.traverse((c) => { if (c.isMesh) c.castShadow = false; });
  return P;
}

// ================================================================ the cast (one accent per role, extras muted)
const LOOKS = {
  engineer: { accent: "#6b4a33", coat: "#efe9dc", coatKind: "waist", vest: "#7a5232", sleeves: ["#7a5232", 4, false], hat: "flat", hatCol: "#5c4632", band: "#8a6a4a", glasses: true, noTail: true, collar: "#f4efe4", base: "#6b4a33", seed: 4, height: 1.8 },
  tourist:  { accent: "#ffcc12", coat: "#ffffff", coatKind: "dress", stripes: ["#f4f1ea", "#2a3e6e"], sleeves: ["#2a3e6e", 2, false], hat: "bun", hatCol: "#5a3420", band: "#d23a2b", longScarf: true, base: "#c9a24a", seed: 7, height: 1.75 },
  helper:   { accent: "#2f6fc0", coat: "#f2eee4", coatKind: "tunic", apron: ["#2f6fc0", 1.42, 0.62, 0.07], sleeves: ["#f2eee4", 2, true], hat: "cap", hatCol: "#2f6fc0", base: "#3a5a8a", seed: 9, height: 1.8 },
  q0: { accent: "#8a8f7a", coat: "#b9ad98", coatKind: "tunic", sleeves: ["#b9ad98", 3, false], hat: "flat", hatCol: "#6a6258", base: "#8a8070", seed: 11, height: 1.75 },
  q1: { accent: "#9aa4a8", coat: "#a9b4b8", coatKind: "jacket", sleeves: ["#a9b4b8", 4, false], base: "#7d8a8e", seed: 12, height: 1.65, noTail: true },
  q2: { accent: "#a8947c", coat: "#c4b49c", coatKind: "dress", sleeves: ["#c4b49c", 2, false], hat: "bun", hatCol: "#3a2a20", band: "#8a7a6a", base: "#9a8a72", seed: 13, height: 1.6 },
  w0: { accent: "#8f9a86", coat: "#9aa58e", coatKind: "jacket", sleeves: ["#9aa58e", 4, false], hat: "cap", hatCol: "#6e7666", base: "#7a8270", seed: 14, height: 1.75, noTail: true },
  w1: { accent: "#b0a2a8", coat: "#bcaeb4", coatKind: "tunic", sleeves: ["#bcaeb4", 3, false], base: "#9a8c92", seed: 15, height: 1.7 },
};
const MAIN = ["engineer", "tourist", "helper"], EXTRAS = ["q0", "q1", "q2", "w0", "w1"];
const LOOPY = new Set(["engineer"]);
const WIDE = [[99, 297], [675, 903], [1056, END]];

/** contract defaults for the ctx points (the story overrides each with the real world points) */
const defTune = () => ({
  engineerReveal: true,               // engineer stays (idle, small) on the deck 1056-1180 so he does not pop off in the reveal
  leverL: 1.1, leverStand: 0.46,      // default lever: pivot at SPOT.knob (y 0), handle at leverL, tilts +z by DRAWER.leverTilt * drawerOpen
  pushStand: 0.5, pushH: 1.15, legC: [TOWER.x - 8, TOWER.z + 8],   // front-left leg centre (default push point lies toward it)
  touristSpot: SPOT.tourist.slice(), helperSpot: SPOT.helper.slice(),
  winterSpot: [-6.4, 11.4],           // tourist on the lawn near the tower foot in the snow
  jarAxis: SPOT.coaster.slice(), lidTopY: TY + JAR.H + JAR.lidH, lidR: JAR.lidR,
  lidStand: 0.34, crankStand: 0.42,   // stand distance from the lid rim / crank handle
  crankR: 0.22, crankOut: 0.32, crankH: 0.85,   // default crank (test only): axle just outside the rim toward the kettle, at lid top + crankH
  helperMode: "auto",                 // "auto" | "lid" (stands ON the lid top) | "table" (stands on the ground, lid at chest)
});

// ================================================================ the acting plan (voice frames)
// window: { a, b, at(ff) -> [x, z, y], head: [x,z] | fn, fc, bodyPull, look(ff, p) -> [x,y,z], lookPull, maxOff, seq:[[f, arms, emo]],
//   faces:[[f, emo, {look, hold, ...}]], beats, cust(ff, tt, p) -> { reach:[{hand, k, target, pole, stretch}], body, legs, yAdd, sq, tilt, fc } }
function buildTracks(env, tune) {
  const T = {}, up = [0, 1, 0];
  // ------------------------------------------------------------------ ENGINEER (top platform)
  const E = (ff) => env.engAt(ff);
  T.engineer = [
    { a: -20, b: 99, at: E, head: (ff) => [LUPE.pos[0] - 1.2, LUPE.pos[2] + 3.5], fc: 0.5, bodyPull: 0.5, lookPull: 0.1, maxOff: 0.7,   // HOOK (+ loop tail)
      look: (ff) => (ff < 83 ? env.dotW(ff) : l3(env.dotW(ff), add3(env.dotW(ff), [1.6, -0.3, 0.4]), spr((ff - 83) / 30, 0.5))),
      seq: [[-20, "clip", "curious"], [79, "clip", "surprised"], [88, "clip", "curious"]],
      faces: [[-20, "curious", { look: "world" }], [43, "proud", { look: "world" }], [56, "content", { look: "world" }], [79, "surprised", { look: [0.95, 0.35], hold: 1 }], [83, "surprised", { look: "world" }],
        [90, "curious", { look: "world", brow: [-0.6, 0.3] }]],
      beats: [43, 79],
      cust: (ff, tt, p) => env.engCust(ff, tt, p) },
    { a: 675, b: 903, at: E, head: (ff) => (ff < 801 ? [SPOT.engineer[0], SPOT.engineer[1] + 5] : [LUPE.pos[0] - 1.2, LUPE.pos[2] + 3.5]), fc: 0.5, bodyPull: 0.4, lookPull: 0.08, maxOff: 0.9,   // SUNNY / SHADY / TIPS (small)
      look: (ff, p) => (ff < 801 ? env.sideLook(ff) : env.traceLook(ff, p)),
      seq: [[675, "clip", "curious"], [801, "clip", "determined"], [880, "clip", "proud"]],
      faces: [[675, "curious", { look: "world" }], [683, "curious", { look: "world" }], [720, "content", { look: "cam" }], [748, "curious", { look: "world" }], [779, "deadpan", { look: "world" }],
        [790, "curious", { look: "world" }], [801, "determined", { look: "world" }], [866, "surprised", { look: "world" }], [880, "proud", { look: "cam" }]],
      beats: [683, 750, 866], cust: (ff, tt, p) => env.engCust(ff, tt, p) },
    { a: 903, b: 999, at: E, head: (ff) => [LUPE.pos[0] - 1.2, LUPE.pos[2] + 3.5], fc: 0.5, bodyPull: 0.5, lookPull: 0.1, maxOff: 0.7,   // AGAIN (same view as the hook)
      look: (ff, p) => (ff < 922 ? env.dotW(ff) : ff < 942 ? env.boardPt(p, ff, TICK[1]) : ff < 962 ? env.dotW(ff) : toA(p.anchor("handA", V()))),
      seq: [[903, "clip", "curious"]],
      faces: [[903, "curious", { look: "world" }], [922, "determined", { look: "world" }], [940, "proud", { look: "cam" }], [952, "happy", { look: "world" }], [963, "smug", { look: "world" }], [975, "proud", { look: "cam" }], [990, "content", { look: "world" }]],
      beats: [939, 965, 975], cust: (ff, tt, p) => env.engCust(ff, tt, p) },
    { a: 999, b: 1056, at: E, head: (ff) => [LUPE.pos[0] - 1.2, LUPE.pos[2] + 3.5], fc: 0.6, bodyPull: 0.55, lookPull: 0.15, maxOff: 0.7,   // WINTER
      look: (ff) => (ff < 1040 ? add3(env.dotW(ff), [0, 0.8, 0]) : env.dotW(ff)),
      seq: [[999, "clip", "surprised"], [1006, "rub", "sad"], [1044, "clip", "content"]],
      faces: [[999, "surprised", { look: "world" }], [1008, "sad", { look: "world", mouth: "oh" }], [1018, "sad", { look: "cam", mouth: "flat" }], [1024, "sad", { look: "world", mouth: "oh" }],
        [1034, "deadpan", { look: "cam", mouth: "flat", lid: 0.35 }], [1044, "curious", { look: "world" }]],
      beats: [1004, 1014], cust: (ff, tt, p) => env.engCust(ff, tt, p) },
    { a: 1056, b: LOOP_IN, at: E, head: (ff) => [LUPE.pos[0] - 1.2, LUPE.pos[2] + 3.5], fc: 0.5, bodyPull: 0.5, lookPull: 0.1, maxOff: 0.7,   // REVEAL (small): back to the frame-0 pose
      look: (ff) => env.dotW(ff - END), seq: [[1056, "clip", "curious"]], faces: [[1056, "curious", { look: "world" }]],
      cust: (ff, tt, p) => env.engCust(ff, tt, p) },
  ];
  // ------------------------------------------------------------------ TOURIST
  T.tourist = [
    { a: 99, b: 297, at: (ff) => env.tourAt(ff), head: (ff) => (ff < 176 ? [TOWER.x, TOWER.z] : ff < 214 ? [env.lever0[0], env.lever0[2]] : [env.lever0[0], env.lever0[2] + 6]),   // TOTALE + LEVER
      fc: (ff) => (ff < 176 ? 0.5 : 0.3), bodyPull: (ff) => (ff < 176 ? 0.7 : 0.45), lookPull: 0.1, maxOff: (ff) => (ff < 176 ? 0.75 : 1.1),
      look: (ff) => (ff < 176 ? [TOWER.x, 30, TOWER.z] : ff < 214 ? env.leverP() : [env.lever0[0], -3, env.lever0[2] + 5]),
      seq: [[99, "pinLow", "curious"], [176, "hop", "determined"], [188, "pinLow", "determined"], [214, "pinLow", "surprised"], [224, "pinLow", "happy"]],
      faces: [[99, "curious", { look: "world" }], [132, "content", { look: "cam" }], [146, "curious", { look: "world" }], [176, "determined", { look: "world" }], [204, "surprised", { look: "world" }],
        [222, "happy", { look: "cam" }], [236, "curious", { look: "world" }], [270, "happy", { look: "world" }]],
      beats: [156, 196, 206], cust: (ff, tt, p) => env.tourCust1(ff, tt, p) },
    { a: 297, b: 441, at: () => tune.touristSpot, head: [TOWER.x, TOWER.z], fc: 0.5, bodyPull: 0.75, lookPull: 0.1, maxOff: 0.75,   // WIND / STILL
      look: (ff, p) => (ff < 300 || (ff >= 321 && ff < 330) || (ff >= 425 && ff < 436) ? [TOWER.x, 30, TOWER.z] : env.pwHub(p)),
      seq: [[297, "pinLowL", "curious"], [321, "pinLowL", "happy"], [390, "pinLowL", "curious"]],
      faces: [[297, "curious", { look: "world", brow: [-0.7, 0.35] }], [305, "curious", { look: "world", brow: [-0.7, 0.35] }], [321, "surprised", { look: "world" }], [330, "happy", { look: "world" }],
        [352, "happy", { look: "cam" }], [376, "content", { look: "world" }], [393, "curious", { look: "world" }], [408, "deadpan", { look: "world" }], [416, "deadpan", { look: "cam" }],
        [425, "curious", { look: "world" }], [436, "worried", { look: "world", sweat: 0 }]],
      beats: [305, 323, 405, 416], cust: (ff, tt, p) => env.tourCust2(ff, tt, p) },
    { a: 441, b: 480, at: (ff) => env.pushAt(ff), head: () => [env.legP()[0], env.legP()[2]], fc: (ff) => (ff < 466 ? 0.2 : 0.8), bodyPull: (ff) => (ff < 466 ? 0.2 : 0.55), lookPull: 0.1, maxOff: (ff) => (ff < 466 ? 1.0 : 0.6),   // PUSH
      look: (ff) => (ff < 466 ? add3(env.legP(), [0, 2.5, 0]) : env.legP()),
      seq: [[441, "push", "determined"], [462, "whoa", "surprised"], [468, "rest", "deadpan"]],
      faces: [[441, "determined", { look: "world" }], [448, "strain", { look: "world" }], [462, "surprised", { look: "world" }], [468, "deadpan", { look: "cam", lid: 0.55 }]],
      beats: [448, 462, 470], cust: (ff, tt, p) => env.pushCust(ff, tt, p) },
    { a: 999, b: 1056, at: () => tune.winterSpot, head: [tune.winterSpot[0] + 1, tune.winterSpot[1] + 6], fc: 0.7, bodyPull: 0.6, lookPull: 0.2, maxOff: 0.7,   // WINTER umbrella
      look: (ff, p) => (ff < 1010 ? add3(toA(p.anchor("head", V())), [0.6, 2.5, 1.5]) : env.pwHub(p)),
      seq: [[999, "hipsL", "surprised"], [1008, "hipsL", "smug"]],
      faces: [[999, "surprised", { look: "world" }], [1010, "smug", { look: "cam" }], [1026, "content", { look: "world" }], [1038, "smug", { look: "cam" }]],
      beats: [1004, 1012], cust: (ff, tt, p) => env.umbCust(ff, tt, p) },
    { a: 1056, b: END + 1, at: () => tune.touristSpot, head: (ff) => (ff < 1080 ? [tune.touristSpot[0] + 1, tune.touristSpot[1] + 6] : [tune.touristSpot[0] - 6, tune.touristSpot[1] - 4]), fc: 0.5, bodyPull: 0.55, lookPull: 0.1, maxOff: 0.8,   // REVEAL
      look: (ff, p) => (ff < 1080 ? [SPOT.coaster[0], TY + 10, SPOT.coaster[1]] : env.pwHub(p)),
      seq: [[1056, "pinLow", "content"], [1080, "hipsL", "happy"]],
      faces: [[1056, "content", { look: "cam" }], [1068, "curious", { look: "world" }], [1084, "happy", { look: "world" }], [1112, "content", { look: "cam" }], [1130, "happy", { look: "world" }], [1160, "proud", { look: "cam" }]],
      beats: [1084, 1145], cust: (ff, tt, p) => env.sunCust(ff, tt, p) },
  ];
  // ------------------------------------------------------------------ HELPER (garden table / jar)
  T.helper = [
    { a: 543, b: 675, at: (ff) => env.helpAt(ff), head: (ff) => env.helpHead(ff), fc: (ff) => (ff >= 584 && ff < 589) || ff >= 668 ? 0.7 : 0.15, bodyPull: (ff) => (ff >= 668 ? 0.5 : 0.1), lookPull: 0.05, maxOff: 1.5,
      look: (ff) => env.helpLook(ff),
      seq: [[543, "rub", "determined"], [553, "grip", "determined"], [584, "shrug", "worried"], [589, "grip", "determined"], [604, "rest", "curious"], [616, "grip", "determined"],
        [RELEASE, "flail", "scared"], [662, "whoa", "surprised"], [670, "hips", "happy"]],
      faces: [[543, "determined", { look: "world" }], [550, "smug", { look: "cam" }], [556, "determined", { look: "cam" }], [562, "strain", { look: "cam" }], [584, "worried", { look: "cam", sweat: 1 }],
        [589, "determined", { look: "world" }], [604, "curious", { look: "world" }], [618, "determined", { look: "world" }], [626, "strain", { look: "cam" }], [RELEASE, "scared", { look: "world" }],
        [654, "nervous", { look: "world" }], [PLOP, "surprised", { look: "world" }], [670, "happy", { look: "cam" }]],
      beats: [562, 590, 626, PLOP], cust: (ff, tt, p) => env.helpCust(ff, tt, p) },
    { a: 1056, b: END + 1, at: () => [tune.helperSpot[0], tune.helperSpot[1]], head: [tune.helperSpot[0] + 2, tune.helperSpot[1] + 6], fc: 0.6, bodyPull: 0.4, lookPull: 0.1, maxOff: 1.2,   // REVEAL: proud next to the jar
      look: () => [SPOT.coaster[0], TY + 11, SPOT.coaster[1]],
      seq: [[1056, "hips", "proud"]], faces: [[1056, "proud", { look: "cam" }], [1090, "content", { look: "world" }], [1110, "proud", { look: "cam" }], [1145, "happy", { look: "world" }]],
      beats: [1118, 1145] },
  ];
  return T;
}

// ================================================================ factory
export function makeEiffelCast(scene, { tn = null } = {}) {
  const P = {};
  for (const n of [...MAIN, ...EXTRAS]) { const L = LOOKS[n]; const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height || 1.8 }); p.name = n; p.object.rotation.order = "YXZ";
    dress(p, { ...L, coatMap: L.stripes ? stripeTex(L.stripes[0], L.stripes[1], 11) : null }); P[n] = p;
    p._l0 = [linksOf(p, 0)[0], linksOf(p, 1)[0]]; }
  const cast = Object.values(P); for (const p of cast) { p.object.visible = false; scene.add(p.object); }
  const props = makeProps(scene);
  { const pe = new THREE.Group(); const pc = props.pencil.clone(); pc.visible = true; pc.position.set(0, -0.09, 0); pe.add(pc);   // pencil behind the engineer's ear
    pe.position.set(0.3, 0.12, -0.02); pe.rotation.set(0.35, 0, -0.95); P.engineer.inner.userData.head.add(pe); pe.visible = false; props.pencilEar = pe; }
  const tune = defTune(), env = { reachErr: {}, tn, f: 0, ctx: {} };
  // ---------------------------------------------------------------- ctx points with contract defaults
  const ground = (x, z) => (env.ctx.groundAt ? env.ctx.groundAt(x, z) : x >= BOARD.x0 && x <= BOARD.x1 && z >= BOARD.z0 && z <= BOARD.z1 ? 0 : TY);
  env.deckY = (f) => (env.ctx.deckY ? env.ctx.deckY(f) : TOWER.p3 + growAt(f));
  env.deckShift = (f) => (env.ctx.deckShift ? env.ctx.deckShift(f) : [0, 0]);
  const leverDef = (f) => { const a = DRAWER.leverTilt * drawerOpen(f), Lh = tune.leverL; return [SPOT.knob[0], Lh * Math.cos(a), SPOT.knob[1] + Lh * Math.sin(a)]; };
  env.leverP = () => (env.ctx.lever ? toA(env.ctx.lever) : leverDef(env.f));
  env.legP = () => { if (env.ctx.legPush) return toA(env.ctx.legPush); const S = SPOT.touristPush, d = nrm3([tune.legC[0] - S[0], 0, tune.legC[1] - S[1]]); return [S[0] + d[0] * tune.pushStand, tune.pushH, S[1] + d[2] * tune.pushStand]; };
  const lidDef = (f) => { const A = tune.jarAxis, a0 = Math.atan2(tune.helperSpot[0] - A[0], tune.helperSpot[1] - A[1]) + lidTurn(f); return [A[0] + Math.sin(a0) * tune.lidR, tune.lidTopY, A[1] + Math.cos(a0) * tune.lidR]; };
  env.lidP = (f = env.f) => (env.ctx.lidAt ? toA(env.ctx.lidAt(f)) : env.ctx.lid ? toA(env.ctx.lid) : lidDef(f));
  env.crankAngle = (f) => 2 * Math.PI * 1.5 * sm((f - 590) / 13);
  const crankAxleDef = () => { const A = tune.jarAxis, d = nrm3([SPOT.kettle[0] - A[0], 0, SPOT.kettle[1] - A[1]]); return [A[0] + d[0] * (tune.lidR + tune.crankOut), tune.lidTopY + tune.crankH, A[1] + d[2] * (tune.lidR + tune.crankOut)]; };
  const crankDef = (f) => { const ax = crankAxleDef(), A = tune.jarAxis, n = nrm3([ax[0] - A[0], 0, ax[2] - A[1]]), tg = [n[2], 0, -n[0]], a = env.crankAngle(f);
    return add3(add3(ax, tg, Math.cos(a) * tune.crankR), [0, 1, 0], Math.sin(a) * tune.crankR); };
  env.crankP = () => (env.ctx.crank ? toA(env.ctx.crank) : crankDef(env.f));
  env.sunD = () => (env.ctx.sun ? nrm3(toA(env.ctx.sun)) : nrm3([Math.sin(295 * Math.PI / 180) * 0.77, 0.64, Math.cos(295 * Math.PI / 180) * 0.77]));

  // ---------------------------------------------------------------- body frame helpers
  const fwdOf = (p) => { const y = p.object.rotation.y; return [Math.sin(y), 0, Math.cos(y)]; }, rightOf = (p) => { const y = p.object.rotation.y; return [Math.cos(y), 0, -Math.sin(y)]; };
  const headOf = (p) => toA(p.anchor("head", V()));
  const camP = () => (env.cam ? toA(env.cam.getWorldPosition(V())) : [0, 40, 60]);

  // ---------------------------------------------------------------- ENGINEER staging
  env.engAt = (ff) => { const s = env.deckShift(env.f); return [SPOT.engineer[0] + s[0], SPOT.engineer[1] + s[1], env.deckY(env.f)]; };
  env.dotW = (ff) => { const n = tipN(Math.max(0, ff)); return [LUPE.pos[0] + n[0] * LUPE.R, LUPE.pos[1] + n[1] * LUPE.R, LUPE.pos[2] + 0.05]; };
  env.sideLook = (ff) => { const b = env.engAt(ff), s = ff < 744 ? -1 : ff < 790 ? 1 : -1; return [b[0] + s * 4, b[1] + 0.6, b[2] + 2.0]; };
  env.tracePt = (ff, p) => { const b = p.object.position, f = fwdOf(p), r = rightOf(p), u = sm((ff - 806) / 62), v = sm((ff - 866) / 16);
    const P0 = [0.2, 1.0], P1 = [0.16, 1.5], P2 = [0.36, 1.6]; const x = u < 1 ? lerp(P0[0], P1[0], u) : P1[0], y = lerp(P0[1], P1[1], u);
    const xx = lerp(x, P2[0], v), yy = lerp(y, P2[1], v); return add3(add3([b.x, b.y + yy, b.z], r, xx), f, 0.36); };
  env.traceLook = (ff, p) => (ff < 806 ? env.dotW(ff) : env.tracePt(ff, p));
  // clipboard frame (world): pos C, normal N (writing face), Y (sheet up), X (sheet right)
  env.board = (p, ff) => { const b = p.object.position, f = fwdOf(p), r = rightOf(p), up = [0, 1, 0];
    let C = add3(add3([b.x, b.y + 0.92, b.z], f, 0.29), r, -0.01), N = nrm3(add3(up, f, 0.55)), Y = nrm3(add3(f, up, 0.3).map((v) => -v));
    const show = ff >= 903 && ff < 999 ? bump(ff, 941, 948, 958, 965) : 0;   // shows the tick to the lens
    if (show > 0) { const cd = nrm3([camP()[0] - C[0], 0.35 * (camP()[1] - C[1]), camP()[2] - C[2]]); C = add3(C, up, 0.14 * show); N = nrm3(l3(N, cd, show)); Y = nrm3(add3(l3(Y, up, show), N, -0.0)); }
    const tk = ff >= 999 && ff < 1056 ? bump(ff, 1003, 1010, 1043, 1050) : 0;   // winter: tucked under the left arm
    if (tk > 0) { const Ct = add3(add3([b.x, b.y + 0.95, b.z], r, -0.2), f, 0.0), Nt = nrm3(add3(r, f, -0.3).map((v) => -v)); C = l3(C, Ct, tk); N = nrm3(l3(N, Nt, tk)); Y = nrm3(l3(Y, up, tk)); }
    Y = nrm3(add3(Y, N, -(Y[0] * N[0] + Y[1] * N[1] + Y[2] * N[2]))); const X = [Y[1] * N[2] - Y[2] * N[1], Y[2] * N[0] - Y[0] * N[2], Y[0] * N[1] - Y[1] * N[0]];
    return { C, N, Y, X, tk, show }; };
  env.boardPt = (p, ff, uv, lift = 0) => { const B = env.board(p, ff), x = (uv[0] - 0.5) * 0.33, y = (0.5 - uv[1]) * 0.41 - 0.015; return add3(add3(add3(B.C, B.X, x), B.Y, y), B.N, 0.004 + lift); };
  // sheet state + pencil tip (uv + lift) per frame; null = pencil free in the hand
  const wrU = (ff) => cl((ff + 20) / 99, 0, 0.99);
  env.sheet = (ff) => { if (ff < 99) return { w: wrU(ff), c: ff >= 79 ? sm((ff - 79) / 6) : 0, k: 0 };
    if (ff >= 1100) return { w: wrU(-16), c: 0, k: 0 };   // fresh page while small in the reveal (loop: == frame -16)
    return { w: 1, c: 1, k: ff >= 903 ? cl((ff - 926) / 13) : 0 }; };
  env.tipUV = (ff) => {
    if (ff < 79) return { uv: wrUV(wrU(ff)), lift: 0.004 * Math.max(0, Math.sin(ff * 1.7)) };
    if (ff < 99) { const c = sm((ff - 79) / 6); return { uv: polyAt(CROOK, c), lift: ff < 86 ? 0 : 0.035 * sm((ff - 86) / 6) }; }
    if (ff < 903) return { uv: [0.62, 0.55], lift: 0.05 };
    if (ff < 1000) { const k = cl((ff - 926) / 13); return { uv: ff < 926 ? TICK[0] : polyAt(TICK, k), lift: ff < 920 ? 0.05 * (1 - sm((ff - 912) / 8)) : ff >= 939 ? 0.04 * sm((ff - 939) / 5) : 0 }; }
    return { uv: wrUV(wrU(-16)), lift: 0.05 * (1 - sm((ff - 1052) / 8)) };   // winter end + reveal: back on the writing row (== loop frame -16)
  };
  // right-hand target sources, crossfaded (no hand jumps): pencil on the sheet / finger trace / pencil to the ear / pinch
  env.rW = (ff) => ({ tip: ff < 800 || ff >= 1100 ? 1 : kf(ff, [[800, 1], [806, 0], [893, 0], [902, 1], [944, 1], [950, 0], [1048, 0], [1053, 1]]),
    trace: ff >= 800 && ff < 903 ? kf(ff, [[800, 0], [806, 1], [893, 1], [902, 0]]) : 0,
    ear: ff >= 944 && ff < 1056 ? kf(ff, [[944, 0], [950, 1], [953, 1], [959, 0], [1043, 0], [1047, 1], [1048, 1], [1053, 0]]) : 0,
    pinch: ff >= 953 && ff < 999 ? kf(ff, [[953, 0], [959, 1], [990, 1], [997, 0]]) : 0 });
  env.pencilState = (ff) => (ff >= 951 && ff < 1047 ? "ear" : "hand");
  const pencilDir = (B, r) => nrm3(add3(add3(B.N, r, 0.45), B.Y, 0.3));
  env.engCust = (ff, tt, p) => {
    const reach = [], body = {}; let sq = 0;
    const r = rightOf(p), f = fwdOf(p);
    // left hand: clipboard grip (left edge), released when tucked (winter: arm presses it to the side)
    const B0 = env.board(p, ff); const kL = 1 - B0.tk;
    if (kL > 0.01) reach.push({ hand: "handB", k: kL, target: (pp) => { const B = env.board(pp, ff); return add3(add3(B.C, B.X, -0.18), B.Y, 0.02); }, pole: [-0.8, -0.5, -0.1], stretch: 0.2 });
    // right hand: crossfaded targets (k = total weight; 0 = free ARML arm, e.g. blowing into the hands in winter)
    const wR = env.rW(ff), sw = wR.tip + wR.trace + wR.ear + wR.pinch;
    if (sw > 0.001) reach.push({ hand: "handA", k: Math.min(1, sw), stretch: 0.2, target: (pp) => { let acc = [0, 0, 0];
      if (wR.tip) { const tip = env.tipUV(ff), B = env.board(pp, ff); acc = add3(acc, add3(env.boardPt(pp, ff, tip.uv, tip.lift), pencilDir(B, rightOf(pp)), 0.11), wR.tip); }
      if (wR.trace) acc = add3(acc, env.tracePt(ff, pp), wR.trace);
      if (wR.ear) { const h = headOf(pp), rr = rightOf(pp), ffw = fwdOf(pp); acc = add3(acc, add3(add3(add3(h, rr, 0.3), [0, 1, 0], 0.08), ffw, -0.02), wR.ear); }
      if (wR.pinch) acc = add3(acc, env.pinchPt(pp), wR.pinch);
      return acc.map((v) => v / sw); } });
    const kRub = ff >= 1004 && ff < 1050 ? bump(ff, 1006, 1012, 1040, 1045) : 0;
    if (kRub > 0) for (const s of [1, -1]) reach.push({ hand: s > 0 ? "handA" : "handB", k: kRub, pole: [s * 0.8, -0.6, -0.2], target: (pp) => { const h = headOf(pp), rr = rightOf(pp), ffw = fwdOf(pp);
      return add3(add3(add3(h, ffw, 0.34), [0, 1, 0], -0.3 + 0.025 * s * Math.sin(tt * 19)), rr, s * 0.06); } });
    // body: rises with the point (stretch), proud nod on "taller", slip jolt on "weird", shiver in winter
    if (ff < 99) { sq = 0.035 * sm((ff - 2) / 50) * (1 - sm((ff - 58) / 12)); body.nod = 0.22 * bump(ff, 43, 46, 48, 54) - 0.05 * sm((ff - 2) / 50) * (1 - sm((ff - 58) / 12));
      body.lean = 0.08 * bump(ff, 79, 81, 82, 92); }
    if (ff >= 963 && ff < 992) body.tilt = 0.12 * sm((ff - 963) / 6);
    if (ff >= 1004 && ff < 1046) { const k = bump(ff, 1004, 1008, 1040, 1046); body.lean = 0.03 * k * Math.sin(tt * 47); body.leanF = 0.06 * k; body.nod = 0.1 * k + 0.05 * k * Math.sin(tt * 2 * Math.PI / 0.55); sq = -0.04 * k; }
    return { reach, body, sq };
  };
  env.pinchPt = (p) => { const h = headOf(p), r = rightOf(p), f = fwdOf(p); return add3(add3(add3(h, r, 0.36), f, 0.22), [0, 1, 0], -0.12); };

  // ---------------------------------------------------------------- TOURIST staging
  env.lever0 = leverDef(0);
  const LS = () => { const l = env.ctx.lever ? toA(env.ctx.lever) : env.lever0; return [l[0] + tune.leverStand, Math.min(l[2] - 0.12, 39.35)]; };
  const hopXY = (ff, a, b, A, B, n) => { const u = cl((ff - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(u)), v = u - i; return { xz: [lerp(A[0], B[0], (i + v) / n), lerp(A[1], B[1], (i + v) / n)], y: 0.42 * 4 * v * (1 - v) * (ff > a && ff < b ? 1 : 0), v, hop: ff > a && ff < b }; };
  env.tourAt = (ff) => { const S = tune.touristSpot, L = LS();
    if (ff < 176) return S; if (ff < 188) return hopXY(ff, 176, 188, S, L, 3).xz;
    const d = nrm3([L[0] - env.lever0[0], 0, L[1] - env.lever0[2]]), sl = 0.05 * sm((ff - 197) / 5) + 0.012 * Math.sin(cl((ff - 197) / 8) * Math.PI); return [L[0] + d[0] * sl, L[1] + d[2] * sl]; };
  const pwGripRaise = (p) => { const h = headOf(p), r = rightOf(p), f = fwdOf(p); return add3(add3(add3(h, r, 0.56), f, 0.08), [0, 1, 0], -0.42); };
  env.pwHub = (p) => { const g = toA(p.anchor("handA", V())); return add3(g, [0, 1, 0], 0.5); };
  env.tourCust1 = (ff, tt, p) => { const R = []; let yAdd = 0, sq = 0, legs;
    const kS = kf(ff, [[103, 0], [110, 1], [168, 1], [176, 0]]);   // shading the eyes
    if (kS > 0) R.push({ hand: "handB", k: kS, pole: [-0.9, 0.4, -0.1], stretch: 0.25, target: (pp) => { const h = headOf(pp), r = rightOf(pp), f = fwdOf(pp); return add3(add3(add3(h, f, 0.3), [0, 1, 0], 0.17), r, -0.03); } });
    if (ff >= 176 && ff < 188) { const h = hopXY(ff, 176, 188, tune.touristSpot, LS(), 3); yAdd = h.y; sq = 0.08 * Math.sin(Math.PI * h.v) - 0.12 * Math.exp(-((h.v / 0.12) ** 2)); legs = [[0.5, 0.9, 0.2], [0.5, 0.9, 0.2]]; }
    const kL = kf(ff, [[186, 0], [193, 1], [212, 1], [219, 0]]);
    if (kL > 0) R.push({ hand: "handB", k: kL, pole: [-0.7, -0.6, -0.2], stretch: 0.6, target: () => env.leverP() });
    const pull = bump(ff, 193, 198, 205, 212);
    return { reach: R, yAdd, sq, legs: legs || (pull > 0 ? [[-0.25 * pull, 0.1, 0.2], [0.35 * pull, 0.3 * pull, 0.2]] : undefined),
      body: { leanF: 0.12 * kL + 0.2 * pull + (ff >= 214 && ff < 297 ? 0.16 : 0), nod: ff >= 214 && ff < 297 ? 0.25 : 0 } };
  };
  env.tourCust2 = (ff, tt, p) => { const R = []; const g = gustK(ff);
    const kR = kf(ff, [[297, 0], [304, 1]]);
    R.push({ hand: "handA", k: kR, stretch: 0.2, target: (pp) => pwGripRaise(pp) });
    const kT = bump(ff, 398, 403, 407, 413);   // tap a blade (it only twitches)
    if (kT > 0) R.push({ hand: "handB", k: kT, pole: [-0.8, -0.4, -0.2], stretch: 0.35, target: (pp) => { const hub = add3(pwGripRaise(pp), [0, 1, 0], 0.5), r = rightOf(pp), f = fwdOf(pp); return add3(add3(add3(hub, r, -0.28), [0, 1, 0], 0.05), f, 0.06 - 0.03 * Math.exp(-((ff - 405) ** 2) / 2)); } });
    return { reach: R, body: { leanF: 0.04 + 0.1 * g, lean: -0.13 * g + 0.02 * g * Math.sin(tt * 13), nod: -0.04 * kR } };
  };
  env.pushAt = (ff) => { const L = env.legP(), S = ws(L, SPOT.touristPush, tune.pushStand), d = nrm3([S[0] - L[0], 0, S[1] - L[2]]);
    const sl = 0.15 * spr((ff - 458) / 30, 0.6) * (ff >= 458 ? 1 : 0); return [S[0] + d[0] * sl, S[1] + d[2] * sl]; };
  env.pushCust = (ff, tt, p) => { const L = env.legP(), k = kf(ff, [[441, 0], [446, 1], [461, 1], [465, 0]]), r = rightOf(p);
    const push = bump(ff, 446, 451, 458, 462), shake = ff >= 448 && ff < 460 ? 0.012 * Math.sin(tt * 61) : 0;
    return { reach: k > 0 ? [{ hand: "handA", k, stretch: 0.4, target: add3(L, r, 0.11) }, { hand: "handB", k, stretch: 0.4, target: add3(L, r, -0.11) }] : [],
      legs: [[-0.35 * push, 0.12, 0.22], [0.45 * push, 0.35 * push, 0.22]], body: { leanF: 0.3 * push - 0.1 * bump(ff, 458, 461, 463, 470) + shake, bodyY: -0.04 * push } };
  };
  env.umbCust = (ff, tt, p) => { const k = kf(ff, [[999, 0.3], [1005, 1]]);
    return { reach: [{ hand: "handA", k, target: (pp) => { const h = headOf(pp), r = rightOf(pp); return add3(add3(h, r, 0.2), [0, 1, 0], 0.02); }, pole: [0.9, 0.1, -0.2] }],
      body: { lean: 0.025 * Math.sin(tt * 43) * sm((ff - 1004) / 6), nod: -0.12 } }; };
  env.sunCust = (ff, tt, p) => { const k = kf(ff, [[1078, 0], [1088, 1]]), s = env.sunD();
    return { reach: k > 0 ? [{ hand: "handA", k, target: (pp) => { const h = headOf(pp); return add3(add3(h, [s[0], 0, s[2]], 0.32), [0, 1, 0], 0.05); } }] : [], body: { leanF: -0.06 * k, nod: -0.1 * k } }; };

  // ---------------------------------------------------------------- HELPER staging (lid on the jar, kettle crank)
  env.helpMode = () => { if (tune.helperMode !== "auto") return tune.helperMode; const l = env.lidP(); return l[1] - ground(tune.helperSpot[0], tune.helperSpot[1]) > 1.7 ? "lid" : "table"; };
  const inward = (pt) => nrm3([tune.jarAxis[0] - pt[0], 0, tune.jarAxis[1] - pt[2]]);
  const standFor = (pt, d) => { if (env.helpMode() === "lid") { const n = inward(pt); return [pt[0] + n[0] * d, pt[2] + n[2] * d, tune.lidTopY]; }
    const s = ws(pt, tune.helperSpot, d); return [s[0], s[1], ground(s[0], s[1])]; };
  env.lidStandAt = (ff) => standFor(env.lidP(Math.min(ff, RELEASE)), tune.lidStand);
  env.crankStand = () => { const ax = env.ctx.crank ? toA(env.ctx.crank) : crankAxleDef(); return standFor(ax, tune.crankStand); };
  env.helpAt = (ff) => { const A = env.lidStandAt(ff), C = env.crankStand();
    let s = ff < 584 ? A : ff < 590 ? (() => { const h = hopXY(ff, 584, 590, [A[0], A[1]], [C[0], C[1]], 2); return [h.xz[0], h.xz[1], lerp(A[2], C[2], (ff - 584) / 6)]; })()
      : ff < 604 ? C : ff < 611 ? (() => { const h = hopXY(ff, 604, 611, [C[0], C[1]], [A[0], A[1]], 2); return [h.xz[0], h.xz[1], lerp(C[2], A[2], (ff - 604) / 7)]; })() : A;
    if (ff >= RELEASE) { const L = env.lidP(RELEASE), n = inward(L), st = 0.12 * spr((ff - RELEASE) / 30, 0.5) + 0.22 * sm((ff - PLOP) / 7); s = [s[0] + n[0] * st, s[1] + n[2] * st, s[2]]; }
    return s; };
  env.helpHead = (ff) => { if (ff >= 584 && ff < 590) return undefined; const t = ff >= 590 && ff < 604 ? env.crankP() : env.lidP(Math.min(ff, RELEASE)); return [t[0], t[2]]; };
  env.helpLook = (ff) => { if (ff >= 590 && ff < 604) return env.crankP(); const L = env.lidP(Math.min(ff, RELEASE)); return ff >= 604 && ff < 616 ? add3(L, [0, 0.8, 0]) : L; };
  env.helpCust = (ff, tt, p) => { const R = []; let yAdd = 0, sq = 0, legs, tiltA = 0;
    const lidM = env.helpMode() === "lid", L = env.lidP(Math.min(ff, RELEASE)), n = inward(L), tg = [n[2], 0, -n[0]];
    const base = p.object.position, dy = L[1] - base.y, crouch = cl((0.95 - dy) / 0.95);
    const kG = ff < 604 ? kf(ff, [[553, 0], [558, 1], [582, 1], [586, 0]]) : kf(ff, [[616, 0], [622, 1], [RELEASE - 2, 1], [RELEASE + 2, 0]]);
    const heave = ff < 604 ? bump(ff, 560, 566, 578, 584) : bump(ff, 624, 630, RELEASE - 4, RELEASE);
    if (kG > 0) for (const s of [1, -1]) R.push({ hand: s > 0 ? "handA" : "handB", k: kG, stretch: lidM ? 1.0 : 0.5, pole: [s * 0.8, -0.3, -0.4], target: add3(add3(L, tg, -s * 0.13), [0, 1, 0], 0.02) });
    const kC = kf(ff, [[589, 0], [592, 1], [602, 1], [605, 0]]);
    if (kC > 0) R.push({ hand: "handA", k: kC, target: () => env.crankP() });
    const hp = (a, b) => { const h = hopXY(ff, a, b, [0, 0], [1, 0], 2); yAdd = h.y; sq = 0.08 * Math.sin(Math.PI * h.v) - 0.12 * Math.exp(-((h.v / 0.12) ** 2)); legs = [[0.5, 0.9, 0.2], [0.5, 0.9, 0.2]]; };
    if (ff >= 584 && ff < 590) hp(584, 590); if (ff >= 604 && ff < 611) hp(604, 611);
    if (ff >= PLOP && ff < PLOP + 8) { const v = (ff - PLOP) / 8; yAdd = 0.4 * 4 * v * (1 - v); legs = [[0.4, 0.8, 0.25], [0.4, 0.8, 0.25]]; }
    if (ff >= RELEASE && ff < PLOP) tiltA = -0.42 * Math.exp(-(ff - RELEASE) / 7) * Math.sin(cl((ff - RELEASE) / 14) * Math.PI * 1.5);   // tips onto the base rim, catches himself
    const kc = kG * crouch;
    if (kc > 0.01 && !legs) legs = [[0.6 * kc - 0.2 * heave, 1.4 * kc, 0.3 + 0.25 * kc], [0.6 * kc + 0.1 * heave, 1.4 * kc, 0.3 + 0.25 * kc]];
    const shake = heave > 0 ? 0.015 * Math.sin(tt * 57) : 0;
    return { reach: R, yAdd, sq, legs, tilt: tiltA, body: { bodyY: -0.42 * kc, leanF: kG * (0.1 + 0.2 * crouch) - heave * 0.32 + shake + 0.12 * kC, nod: -0.25 * kG } };
  };

  // ---------------------------------------------------------------- EXTRAS (cheap: one pose pass, no IK)
  const extraPos = (name, f) => { if (name[0] === "q") { const i = +name[1], [x, z] = SPOT.queue[i]; return [x + 0.12 * holdS(f / 30, 3.1, i * 2.3), z + 0.08 * holdS(f / 30, 3.7, i * 1.7 + 4)]; }
    const i = +name[1], [x, z] = SPOT.walkers[i]; return [x + (i ? -1 : 1) * 0.018 * (f - 99), z]; };
  const inWide = (f) => WIDE.some(([a, b]) => f >= a && f < b);

  const TR = buildTracks(env, tune);
  const loopF = (name, f) => (LOOPY.has(name) && f >= LOOP_IN ? f - END : f);
  const winOf = (name, ff) => { const L = TR[name]; if (!L) return null; for (const w of L) if (ff >= w.a && ff < w.b) { if (name === "engineer" && w.a === 1056 && !tune.engineerReveal) return null; return w; } return null; };
  const posOf = (w, ff) => { const a = w.at(ff); const y = a[2] != null ? a[2] : ground(a[0], a[1]); return [a[0], y, a[1]]; };
  /** where(name, f, ctx) -> [x, y, z] base position (no posing) or null when hidden - for cameras / DOF */
  const where = (name, f, ctx = {}) => { env.ctx = ctx; env.f = f;
    if (EXTRAS.includes(name)) { if (!inWide(f)) return null; const [x, z] = extraPos(name, f); return [x, ground(x, z), z]; }
    const ff = loopF(name, f), w = winOf(name, ff); return w ? posOf(w, ff) : null; };

  // pinwheel spin: integral of a per-frame rate table (pure function of f)
  const SPIN = new Float32Array(END + 4); { let a = 0; for (let f = 0; f < SPIN.length; f++) { SPIN[f] = a;
    const still = f >= 385 && f < 441, cold = f >= 999 && f < 1056;
    a += (still || cold ? 0 : f >= 1080 ? 0.05 : 0.025) + 0.75 * gustK(f) + (f >= 297 && f < 312 ? 0.12 : 0) + (f >= 176 && f < 190 ? 0.18 : 0); } }
  env.spinAt = (f) => { const i = cl(Math.floor(f), 0, SPIN.length - 2), u = f - Math.floor(f); return lerp(SPIN[i], SPIN[i + 1], cl(u)) + (f >= 405 ? 0.28 * Math.exp(-(f - 405) / 6) * Math.sin((f - 405) * 0.9) : 0); };

  function act(f, t = f / 30, ctx = {}) {
    const W = ctx.W || ((sf) => sf / 30), cam = ctx.cam || ctx.camera;
    env.ctx = ctx; env.f = f; env.cam = cam;
    for (const p of cast) { p.object.visible = false; p.object.rotation.x = p.object.rotation.z = 0; p._l0[0].scale.y = p._l0[1].scale.y = 1; }
    for (const o of Object.values(props)) o.visible = false;
    for (const name of MAIN) {
      const p = P[name], ff = loopF(name, f), w = winOf(name, ff); if (!w) continue;
      const tt = LOOPY.has(name) && f >= LOOP_IN ? ff / 30 : t, sd = p.seed;
      const [x, y, z] = posOf(w, ff);
      p.object.visible = true; p.object.position.set(x, y, z); p.object.rotation.set(0, 0, 0); if (cam) p.update(cam);
      const c = w.cust ? w.cust(ff, tt, p) || {} : {};
      if (c.yAdd) p.object.position.y += c.yAdd;
      let i = 0; while (i + 1 < w.seq.length && ff >= w.seq[i + 1][0]) i++;
      const cur = w.seq[i], prv = i > 0 ? w.seq[i - 1] : null, si = tt - W(cur[0]);
      let arms = armsOf(cur[1], tt, sd, si); if (prv && si < 0.9) arms = lerpA(armsOf(prv[1], tt, sd, tt - W(prv[0])), arms, spr(si));
      const o = { action: BUILTIN.has(cur[1]) ? cur[1] : "idle", emotion: cur[2], actionStart: tt - 5, arms, faces: w.faces.map(([sf, e, x]) => [W(sf), e, x || {}]),
        beats: w.beats ? w.beats.map(W) : undefined, faceCam: c.fc ?? (typeof w.fc === "function" ? w.fc(ff) : w.fc ?? 0.6), lifeK: 0.5 };
      if (c.legs) o.legs = c.legs;
      const hd = c.heading ?? (typeof w.head === "function" ? w.head(ff) : w.head);
      if (Array.isArray(hd)) o.heading = Math.atan2(hd[0] - x, hd[1] - z); else if (hd != null) o.heading = hd;
      const bpl = c.heading == null ? (typeof w.bodyPull === "function" ? w.bodyPull(ff) : w.bodyPull || 0) : 0;
      if (o.heading != null && bpl) o.heading += wrapA(p.camYaw - o.heading) * bpl;
      o.body = {}; for (const [k, v] of Object.entries(c.body || {})) o.body[k] = (o.body[k] || 0) + v;
      const reach = (c.reach || []).filter((r) => r && r.k > 0.001);
      p.pose(tt, o);                                               // pass 1: body, heading
      let curF = null; for (const F of o.faces) if (F[0] <= tt) curF = F;
      if (curF && (curF[2].look === "world" || curF[2].hold) && w.look) { const tg = w.look(ff, p);
        if (tg) { const lw = V(tg[0], tg[1], tg[2]); const hp = p.anchor("head", V()); const pitch = Math.atan2(lw.y - hp.y, Math.hypot(lw.x - hp.x, lw.z - hp.z));
          if (cam) { const cp = cam.getWorldPosition(V()); lw.lerp(cp, w.lookPull ?? 0.2);   // CM-04 guard: gaze never more than maxOff off the lens
            const mo = (typeof w.maxOff === "function" ? w.maxOff(ff) : w.maxOff) ?? 1.0, ty = Math.atan2(lw.x - hp.x, lw.z - hp.z), cy = Math.atan2(cp.x - hp.x, cp.z - hp.z), dy = wrapA(ty - cy);
            if (Math.abs(dy) > mo) { const r = Math.hypot(lw.x - hp.x, lw.z - hp.z), ny = cy + Math.sign(dy) * mo; lw.x = hp.x + Math.sin(ny) * r; lw.z = hp.z + Math.cos(ny) * r; } }
          o.lookAtWorld = lw; o.body.nod = (o.body.nod || 0) - cl(pitch, -0.9, 0.9) * 0.5; } }
      p.pose(tt, o);                                               // pass 2: final body + gaze
      if (c.tilt) {   // tip onto the base rim (pivot = rim edge), catches himself
        const a = c.tilt, rb = 0.5 * p.k0; p.object.rotation.x = a; p.object.position.y += rb * Math.abs(Math.sin(a)); p.object.updateMatrixWorld(true); }
      if (reach.length) {
        p.object.updateMatrixWorld(true);
        const tg = reach.map((r) => (typeof r.target === "function" ? r.target(p) : r.target));
        reach.forEach((r, j) => reachArm(p, r.hand === "handA" ? 1 : 0, tg[j], r.k, r.pole, r.stretch || 0));
        const e = reach.map((r, j) => (r.k > 0.99 ? p.anchor(r.hand, V()).distanceTo(V(...tg[j])) : 0)); env.reachErr[name] = Math.max(env.reachErr[name] || 0, ...e);
      }
      if (c.sq) { const s = p.inner.scale; s.y *= 1 + c.sq; s.x *= 1 - 0.5 * c.sq; s.z *= 1 - 0.5 * c.sq; }
      const wind = name === "tourist" ? 0.18 + 0.85 * gustK(ff) + (ff >= 999 && ff < 1056 ? 0.25 : 0) : name === "engineer" ? 0.12 : 0.1;
      p.costume.scarfPivot.rotation.set(-0.25 - 0.9 * wind - 0.14 * Math.sin(tt * 11 + sd) * wind, 0.2 * Math.sin(tt * 7.3 + sd) * wind, 0.25 + 0.5 * wind + 0.12 * Math.sin(tt * 9.1) * wind);
      placeProps(name, p, ff, tt);
    }
    // extras: muted, wide shots only
    if (inWide(f)) for (const name of EXTRAS) {
      const p = P[name], [x, z] = extraPos(name, f), sd = p.seed, isW = name[0] === "w", i = +name[1];
      p.object.visible = true; p.object.position.set(x, ground(x, z), z); p.object.rotation.set(0, 0, 0); if (cam) p.update(cam);
      const point = name === "q0" && ((f >= 125 && f < 200) || (f >= 700 && f < 770) || (f >= 1095 && f < 1160));
      const lc = TOWER.z + 8, hd = isW ? (i ? -Math.PI / 2 : Math.PI / 2) : Math.atan2(TOWER.x - 8 - x, lc - z) + (hash(sd) - 0.5) * 0.8;
      const emo = point ? "happy" : ["content", "curious", "neutral"][Math.floor(hash(sd + Math.floor(f / 90)) * 3)];
      const arms = isW ? ARML.walk(t, sd) : point ? ARML.pointup(t) : ARML.idle(t, sd);
      p.pose(t, { action: isW ? "walk" : "idle", emotion: emo, actionStart: -5, arms, heading: hd, faceCam: isW ? 0 : 0.3, lifeK: 0.8,
        faces: [[0, emo, { look: point ? "up" : hash(sd + Math.floor(f / 70)) < 0.5 ? "cam" : "up" }]], body: point ? { nod: -0.4, leanF: -0.08 } : {} });
      p.costume.scarfPivot.rotation.set(-0.3, 0, 0.3);
    }
    return env.reachErr;
  }

  // ---------------------------------------------------------------- props per piece / window
  const _h = V();
  function placeProps(name, p, ff, tt) {
    const hand = (k) => toA(p.anchor(k, _h)), f = fwdOf(p), r = rightOf(p), up = [0, 1, 0], PRP = props;
    const put = (o, pos, Y, Z) => { o.visible = true; o.position.set(pos[0], pos[1], pos[2]); orient(o, Y, Z); };
    if (name === "engineer") {
      const B = env.board(p, ff); put(PRP.clipboard, B.C, B.Y, B.N);
      const st = env.sheet(ff), U = PRP.clipboard.userData, key = `${Math.round(st.w * 60)}|${Math.round(st.c * 24)}|${Math.round(st.k * 24)}`;
      if (key !== U.key) { drawSheet(U.ctx, st); U.tex.needsUpdate = true; U.key = key; }
      const ps = env.pencilState(ff); PRP.pencilEar.visible = ps === "ear";
      if (ps === "hand") { const tip = env.tipUV(ff), ha = hand("handA"), wT = env.rW(ff).tip, tp = env.boardPt(p, ff, tip.uv, tip.lift);
        const Dt = nrm3([ha[0] - tp[0], ha[1] - tp[1], ha[2] - tp[2]]), Df = nrm3(add3(add3(f, up, 0.35), r, 0.1)).map((v) => -v), D = nrm3(l3(Df, Dt, sm(wT * 1.4 - 0.2)));
        put(PRP.pencil, add3(ha, D, -0.11), D, B.N); }
      const kP = bump(ff, 960, 966, 990, 995);
      if (ff >= 903 && ff < 999 && kP > 0.05) { const ha = hand("handA"), cp = camP(), cd = nrm3([cp[0] - ha[0], 0, cp[2] - ha[2]]);
        put(PRP.pinch, ha, up, cd); { const xr = [up[1] * cd[2] - up[2] * cd[1], up[2] * cd[0] - up[0] * cd[2], up[0] * cd[1] - up[1] * cd[0]]; if (xr[0] * r[0] + xr[2] * r[2] < 0) PRP.pinch.rotateY(Math.PI); } PRP.pinch.userData.set(lerp(0.13, 0.03, sm((ff - 965) / 9))); }
      if (ff >= 1008 && ff < 1044) { const ph = ((ff - 1008) % 16) / 16; const h = headOf(p), m = add3(add3(h, f, 0.32), up, -0.12); PRP.puffs.visible = ph < 0.75; PRP.puffs.position.set(m[0], m[1], m[2]);
        PRP.puffs.children.forEach((s, i) => { const u = cl(ph * 1.4 - i * 0.12); s.position.set(f[0] * u * 0.35 + (i - 1) * 0.05, 0.03 * i + u * 0.08, f[2] * u * 0.35); s.scale.setScalar(0.3 + u * 1.3); s.material.opacity = 0.75 * (1 - u); }); }
    }
    if (name === "tourist") {
      const P_ = PRP.pinwheel, U = P_.userData; let tilt = 0;
      if (ff >= 441 && ff < 480) { const b = p.object.position, pp = add3(add3([b.x, 0, b.z], r, 0.62), f, -0.25); pp[1] = ground(pp[0], pp[2]) + 0.12; put(P_, pp, up, f); }   // planted in the lawn
      else { const ha = hand("handA"), umb = ff >= 999 && ff < 1056, sun = ff >= 1080;
        const cp = camP(), cd = nrm3([cp[0] - ha[0], 0, cp[2] - ha[2]]), sd = nrm3(env.sunD().map((v, i) => (i === 1 ? 0 : v)));
        const Z = sun ? nrm3(l3(f, l3(sd, cd, 0.45), sm((ff - 1080) / 10))) : f, low = ff < 297 || (ff >= 1056 && ff < 1084) ? 1 : 0;
        put(P_, ha, nrm3(add3(add3(up, r, 0.85 * low), f, (ff >= 176 && ff < 297 ? -0.45 : 0.1) * low)), Z); tilt = umb ? -1.2 * sm((ff - 1000) / 6) : sun ? -0.6 * sm((ff - 1080) / 10) : 0; }
      U.tilt.rotation.x = tilt; U.spin.rotation.z = -env.spinAt(ff);
    }
  }

  const handPos = (piece, which = "handA", out = V()) => { const p = typeof piece === "string" ? P[piece] : piece; return p.anchor(which, out); };
  /** points + timings the story / FX can align to (re-derived from ctx/tune; pass the same ctx you pass to act) */
  const targets = (ctx = env.ctx) => { env.ctx = ctx; return {
    lever: env.leverP(), leverStand: LS(), leverGripF: [193, 212], pullF: K.over,
    legPush: env.legP(), pushF: [446, 461], pushSlideF: [458, 470],
    lid: env.lidP(), lidGripF: [[558, 582], [622, RELEASE]], lidRelease: RELEASE, plop: PLOP, helperMode: env.helpMode(), lidStand: env.lidStandAt(560),
    crank: env.crankP(), crankF: [590, 603], crankAngle: env.crankAngle, crankStand: env.crankStand(),
    pinwheelSpin: env.spinAt, sheet: env.sheet, tickF: [926, 939], slipF: [79, 85], pinchF: [965, 990], puffsF: [1008, 1044],
    dotW: env.dotW, deckY: env.deckY }; };
  return { cast, P, act, where, handPos, props, tune, targets, env, reachErr: env.reachErr, LOOP_IN };
}
