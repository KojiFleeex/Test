// dazzlecast.js - CAST + ACTING for "Why Warships Were Painted Like Zebras" (shorts/dazzle/REGIE.md).
// makeDazzleCast(scene, W) -> { P, act(f, t, {cam}), props }   f = STORY frame (voice frame, dazzle_layout K), W = buildDazzleWorld result.
// Six figures: officer (navy, cap), painter (white tunic), malerin (turquoise sleeves, bun - she paints the wide brush and is right),
// wilkinson (ochre sleeves, flat cap - grey model, points the wrong way), sailor, captain (U-boat). Figures point themselves (Creator
// 2026-12-15: no giant hands). Helpers (kf, arc IK reachArm, costume dress) copied from eiffelcast.js, not imported.
import * as THREE from "three";
import { StickPuppet, hash, spr } from "./stick3d.js";
import * as PR from "./props.js";
import { HOOKREL, ENDCAM, K, BOARD, JETTY, SINK, END, RAFT, TT, SCOPE, UBOAT, CABIN, FIELDS, MODEL_WIN, NAVY, RAG, SPIN, ramp, SLOW, sceneF } from "./stories/dazzle_layout.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const INKM = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const TY = BOARD.tableY;
const sm01 = (t) => t * t * (3 - 2 * t);
// V3 (ChatGPT V2 review: "Kleidung einfarbig"): fine woven-cloth bump shared by coats, sleeves and hats (reads in close-ups only)
const WEAVE = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "rgb(128,128,128)"; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) { x.fillStyle = "rgba(170,170,170,0.7)"; x.fillRect(0, i, 128, 1.5); x.fillStyle = "rgba(90,90,90,0.6)"; x.fillRect(i + 2, 0, 1.2, 128); }
  const r = PR.rng(707); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "70,70,70" : "190,190,190"},0.25)`; x.fillRect(r() * 128, r() * 128, 3, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 8); t.anisotropy = 8; return t; })();
const CLOTH = (c, r = 0.8, o = {}) => M(c, r, 0, { bumpMap: WEAVE, bumpScale: 0.9, ...o });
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
  const prof = LATHE[kind], mat = CLOTH(map ? "#ffffff" : col, 0.78, { side: THREE.DoubleSide, map });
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
  const U = p.inner.userData, m = CLOTH(col, 0.8), g = new THREE.CylinderGeometry(0.058, 0.058, LL + 0.012, 10);
  for (const tip of U.hands) { const links = []; let o = tip.parent; for (let k = 5; k >= 0; k--) { links[k] = o; o = o.parent; }
    for (let k = 0; k < n; k++) { const c = new THREE.Mesh(g, m); c.position.y = -LL / 2; links[k].add(c); const i = new THREE.Mesh(g, INKM); i.scale.set(1.14, 1, 1.14); c.add(i); }
    if (rolled) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.026, 6, 14), m); r.rotation.x = Math.PI / 2; r.position.y = -LL; links[n - 1].add(r); } }
}
/** hats in a group on the head; brims/edges at y >= 0.27 (never over the brows, CM-04) */
function addHat(head, kind, col, band) {
  const g = new THREE.Group(), top = new THREE.Object3D(); g.add(top); head.add(g);
  const m = CLOTH(col, 0.6);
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

// ================================================================ looks (ChatGPT: Malerin turquoise sleeve, Wilkinson ochre sleeve - readable at phone size)
const LOOKS = {
  officer:   { accent: "#c9a23a", coat: "#1f2a44", coatKind: "jacket", buttons: "#d9a948", sleeves: ["#1f2a44", 4, false], hat: "cap", hatCol: "#1f2a44", collar: "#f4efe4", base: "#2f3a5a", seed: 3, height: 1.85, noTail: true },
  painter:   { accent: "#b5482f", coat: "#e9e4d6", coatKind: "tunic", sleeves: ["#e9e4d6", 3, true], hat: "flat", hatCol: "#6a5a48", base: "#8a5a30", seed: 5, height: 1.8 },
  malerin:   { accent: "#2bb3b0", coat: "#f1e9d6", coatKind: "dress", sleeves: ["#2bb3b0", 5, false], hat: "bun", hatCol: "#4a2c18", band: "#2bb3b0", base: "#2b8a88", seed: 7, height: 1.72, noTail: true },
  wilkinson: { accent: "#d79a2b", coat: "#6b5440", coatKind: "jacket", buttons: "#3a2a1c", sleeves: ["#d79a2b", 5, false], hat: "flat", hatCol: "#4a3a2c", base: "#a0762e", seed: 9, height: 1.85, noTail: true },
  sailor:    { accent: "#1f3a7a", coat: "#f2f0ea", coatKind: "tunic", sleeves: ["#f2f0ea", 3, false], hat: "cap", hatCol: "#f2f0ea", collar: "#1f3a7a", base: "#3a5a8a", seed: 11, height: 1.75 },
  captain:   { accent: "#c9a23a", coat: "#26283a", coatKind: "jacket", buttons: "#d9a948", sleeves: ["#26283a", 4, false], hat: "cap", hatCol: "#f2f0ea", base: "#3a3a4a", seed: 13, height: 1.85, noTail: true },
};
const ARMX = { crossed: () => [[0.55, 1.95, 1.2], [0.55, 1.95, 1.2]], hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]], down: () => [[0.25, 0.25, 0.1], [0.25, 0.25, 0.1]],
  raise: () => [[0.9, 0.6, 1.0], [0.9, 0.6, 1.0]], behind: () => [[0.35, 0.6, -0.6], [0.35, 0.6, -0.6]] };

// ================================================================ props
const Y = V(0, 1, 0);
function brushProp(scene, { w = 0.5, col = NAVY, handle = "#8a6a48", len = 1 }) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), M(handle, 0.55)); pole.geometry.translate(0, 0.5, 0); g.add(pole);
  { const ink = new THREE.Mesh(pole.geometry, INKM); ink.scale.set(1.35, 1, 1.35); pole.add(ink); }
  const fer = new THREE.Mesh(PR.rbox(w * 0.9, 0.16, 0.16, 0.04), M("#c9ccd2", 0.25, 0.85)); fer.position.y = 0.08; g.add(fer);
  const root = new THREE.Mesh(PR.rbox(w, 0.14, 0.18, 0.04), M("#e8dcc0", 0.8)); root.position.y = -0.06; g.add(root);
  const bri = new THREE.Mesh(PR.rbox(w * 1.04, 0.2, 0.2, 0.06), M(col, 0.3)); bri.position.y = -0.22; g.add(bri);
  PR.shadowAll(g);
  return { g, set(tip, end) { const d = V(end[0] - tip[0], end[1] - tip[1], end[2] - tip[2]), L = d.length(); g.visible = true; g.position.set(tip[0], tip[1], tip[2]); g.quaternion.setFromUnitVectors(Y, d.normalize()); pole.scale.y = Math.max(0.05, L); },
    roll(a) { g.rotateY(a); } };
}
function ragProp(scene) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 96; const x = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; let last = -1;
  const draw = (k) => { const q = Math.round(k * 40); if (q === last) return; last = q; x.fillStyle = "#e2c35a"; x.fillRect(0, 0, 128, 96);
    const r = PR.rng(5); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(120,80,20,${0.06 + r() * 0.08})`; x.fillRect(r() * 128, r() * 96, 6, 1); }
    if (k > 0) { x.save(); x.beginPath(); x.rect(0, 0, 128 * k, 96); x.clip(); x.fillStyle = NAVY; x.beginPath(); x.moveTo(34, 0); x.lineTo(80, 0); x.lineTo(118, 96); x.lineTo(70, 96); x.closePath(); x.fill(); x.restore(); }
    tex.needsUpdate = true; };
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const geo = new THREE.PlaneGeometry(0.62, 0.46, 6, 4); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.03 * Math.sin(pa.getX(i) * 9) * Math.cos(pa.getY(i) * 7)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9 })); m.castShadow = true; g.add(m);
  draw(0); return { g, draw };
}

// ================================================================ factory
export function makeDazzleCast(scene, W) {
  const P = {};
  for (const n of Object.keys(LOOKS)) { const L = LOOKS[n]; const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height || 1.8 }); p.name = n; p.object.rotation.order = "YXZ";
    dress(p, L); P[n] = p; p.object.visible = false; scene.add(p.object); }
  const brushP = brushProp(scene, { w: 0.55, col: NAVY, handle: "#d2a66a" }), brushM = brushProp(scene, { w: 1.05, col: "#f6f1e4", handle: "#2bb3b0" }), brushS = brushProp(scene, { w: 0.1, col: NAVY, handle: "#2bb3b0" });
  const rag = ragProp(scene);
  // V3: the captain's sweat drop that lets go in slow motion
  const sdrop = new THREE.Group(); sdrop.visible = false; scene.add(sdrop);
  { const g = new THREE.SphereGeometry(0.045, 12, 8), d = new THREE.Mesh(g, M("#7fc8ff", 0.1, 0, { emissive: "#3a7ab0", emissiveIntensity: 0.45 })); d.scale.set(0.8, 1.3, 0.6); sdrop.add(d);
    const di = new THREE.Mesh(g, INKM); di.scale.set(1.0, 1.53, 0.72); sdrop.add(di); }
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), M("#e0a92a", 0.5)); pencil.visible = false; scene.add(pencil);
  // V5: loss ledger (clipboard) - one tick per sunk ship, redrawn only when the count changes
  const ledger = new THREE.Group(); ledger.visible = false; scene.add(ledger);
  const lgC = document.createElement("canvas"); lgC.width = 256; lgC.height = 320; const lgT = new THREE.CanvasTexture(lgC); lgT.colorSpace = THREE.SRGBColorSpace; let lgN = -1;
  const lgDraw = (n, wob) => { const x = lgC.getContext("2d"); x.fillStyle = "#f3ecd9"; x.fillRect(0, 0, 256, 320); x.fillStyle = "#1b2233"; x.font = "bold 34px Georgia"; x.fillText("LOSSES", 58, 48);
    x.strokeStyle = "rgba(27,34,51,0.35)"; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(24, 84 + i * 28); x.lineTo(232, 84 + i * 28); x.stroke(); }
    x.strokeStyle = "#1b2233"; x.lineWidth = 5; x.lineCap = "round"; for (let i = 0; i < n; i++) { const y = 74 + i * 28, j = Math.min(1, i / 6) * wob; x.beginPath(); x.moveTo(40 + 3 * j, y - 2); x.lineTo(52, y + 8 - 4 * j); x.lineTo(76 + 12 * j, y - 12 + 6 * j); x.stroke(); x.beginPath(); x.moveTo(96, y); x.lineTo(150 + 40 * Math.sin(i * 1.7) * j + 30, y - 2 + 4 * j); x.stroke(); }
    lgT.needsUpdate = true; };
  { const b = new THREE.Mesh(PR.rbox(0.36, 0.46, 0.03, 0.01), M("#8a5a33", 0.6)); ledger.add(b); const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshStandardMaterial({ map: lgT, roughness: 0.9 })); pp.position.z = 0.017; ledger.add(pp);
    const cl = new THREE.Mesh(PR.rbox(0.14, 0.04, 0.03, 0.01), M("#c9ccd2", 0.3, 0.8)); cl.position.set(0, 0.22, 0.025); ledger.add(cl); }
  const RY = RAFT.y + 0.08;                 // raft deck top
  const A3 = (v) => [v.x, v.y, v.z];
  const head = (p) => A3(p.anchor("head", V()));
  const emoF = (list) => list.map(([f, e, x]) => [f / 30, e, x || {}]);
  const toward = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
  const camYawFrom = (pos, cam) => { const c = cam.getWorldPosition(V()); return Math.atan2(c.x - pos[0], c.z - pos[2]); };
  /** pose one figure: o = { pos, heading, arms, faces, look (world [x,y,z]), body, fc, action, reach: [{hand, target, k, stretch}] } */
  const put = (p, t, o, cam) => {
    p.object.visible = true; p.object.position.set(o.pos[0], o.pos[1], o.pos[2]); p.object.rotation.set(0, 0, 0); p.update(cam);
    let hd = o.heading; if (hd != null && o.pull) hd += wrapA(camYawFrom(o.pos, cam) - hd) * o.pull;
    const s = { action: o.action || "idle", emotion: "neutral", actionStart: t - 5, faces: o.faces, faceCam: o.fc ?? 0.35, lifeK: o.life ?? 0.5, body: o.body || {} };
    if (o.arms) s.arms = o.arms; if (hd != null) s.heading = hd; if (o.look) s.lookAtWorld = V(...o.look);
    p.pose(t, s);
    if (o.reach) { p.object.updateMatrixWorld(true); for (const r of o.reach) if (r.k > 0.001) reachArm(p, r.hand === "handA" ? 1 : 0, r.target, r.k, r.pole, r.stretch ?? 0.8); }
  };
  const hideAll = () => { for (const p of Object.values(P)) p.object.visible = false; for (const b of [brushP, brushM, brushS]) b.g.visible = false; rag.g.visible = false; pencil.visible = false; ledger.visible = false; sdrop.visible = false; };

  // ---------------------------------------------------------------- brush tip paths over the hull (painter / Malerin)
  const front = (i, f) => FIELDS[i].k ? W.mask.front(i, FIELDS[i].k(f)) : W.mask.front(i, ramp(f, FIELDS[i].win[0], FIELDS[i].win[1]));
  const sideP = (uv, off = 0.12) => A3(W.ship.sidePoint(uv[0], uv[1], V(), off));
  /** windows [[fieldIdx, a, b]]: on the front inside a window, lifted arc between windows, rest after the last */
  const tipPath = (wins, f, rest) => {
    for (let j = 0; j < wins.length; j++) { const [i, a, b] = wins[j];
      if (f <= b && (j === 0 || f >= a)) return sideP(front(i, Math.max(f, a)));
      const nx = wins[j + 1]; if (nx && f > b && f < nx[1]) { const k = sm((f - b) / (nx[1] - b)), A = sideP(front(i, b)), B = sideP(front(nx[0], nx[1])); const m = l3(A, B, k); m[2] += 0.5 * Math.sin(Math.PI * k); return m; } }
    const [i, , b] = wins[wins.length - 1], A = sideP(front(i, b)); return l3(A, rest, sm((f - b) / 12)); };
  const FI = Object.fromEntries(FIELDS.map((F, i) => [F.id, i]));
  const PWIN = [[FI.zig, -40, 107], [FI.st2, 113, 123], [FI.st3, 121, 131]];
  const MWIN = [[FI.wide, 38, 88], [FI.bow1, 97, 108], [FI.bow2, 106, 120], [FI.bow3, 116, 127]];
  const rest = (x) => [x, RY + 0.05, 0.9];

  // ---------------------------------------------------------------- per frame
  const act = (f, t, { cam }) => {
    hideAll();
    // ================= V5 SINKING (ChatGPT V4): the officer keeps the loss ledger on a jetty; calm ticks first, then the ships go
    // faster than he can write (hectic ticks, glances), at the eighth he stops, pencil down, stares at the empty water
    if (f >= K.german - 6 && f < K.norman + 2) {
      const oPos = [JETTY.x + 0.3, RY, JETTY.z + 0.1], fleetC = [0.3, -0.4, 13.0], Ob = P.officer;
      const n = SINK.filter((s0, i) => i < 7 && f >= s0 + 5).length, last = SINK[7], stop = ramp(f, last + 2, last + 8);
      const hd = toward(oPos, [cam.position.x, 0, cam.position.z]) - 0.75,   // faces us 3/4 (ledger readable), glances back over his shoulder at the fleet
        _u = 0, fw = [Math.sin(hd), 0, Math.cos(hd)], rt = [Math.cos(hd), 0, -Math.sin(hd)];
      const lg = add3(add3(oPos, fw, 0.42), [rt[0] * 0.1, 1.02 - 0.22 * stop, rt[2] * 0.1]);
      ledger.visible = true; ledger.position.set(...lg); ledger.rotation.set(-0.95 - 0.5 * stop, hd, 0, "YXZ");
      if (n !== lgN) { lgN = n; lgDraw(n, 1); }
      // pencil: a tick stroke after each sinking (stroke gets shorter/faster as the gaps shrink)
      const prev = [...SINK.slice(0, 7)].reverse().find((s0) => f >= s0 + 1), ph = prev ? cl((f - prev - 1) / 4) : 1, row = Math.min(n, 7);
      const rowP = add3(lg, [0, 0.13 - 0.045 * row, 0], 1), tip = add3(add3(rowP, rt, -0.05 + 0.08 * Math.sin(ph * Math.PI)), [0, 0.03 + 0.04 * (1 - Math.sin(ph * Math.PI)), 0]);
      const tipD = l3(tip, add3(lg, [0, -0.35, 0]), stop); pencil.visible = true; pencil.position.set(...add3(tipD, [0, 0.16, 0.05]));
      pencil.rotation.set(0.5 + 0.9 * stop, hd, 0.25, "YXZ");
      const hectic = ramp(f, SINK[3], SINK[5]), glance = prev && f < last ? bump(f, prev + 4, prev + 5, prev + 7, prev + 9) : 0;
      const lookAt = f >= last - 1 ? [fleetC[0], fleetC[1] + 0.2, fleetC[2] - 1] : glance > 0.4 || f < SINK[0] + 2 ? fleetC : lg;
      put(Ob, t, { pos: oPos, heading: hd, pull: 0.55, fc: 0.55, arms: ARMX.down(), look: lookAt, life: 0.5,
        body: { leanF: 0.12 + 0.12 * hectic - 0.2 * stop + 0.03 * Math.sin(f * 1.3) * hectic },
        reach: [{ hand: "handB", target: add3(lg, [rt[0] * -0.12, -0.12, rt[2] * -0.12]), k: 1, stretch: 1.2 }, { hand: "handA", target: add3(pencil.position.toArray(), [0, -0.12, 0]), k: 1 - 0.5 * stop, stretch: 1.2 }],
        faces: emoF([[K.german - 6, "determined"], [SINK[2], "worried"], [SINK[4], "nervous"], [last + 2, "stare"], [last + 12, "worried", { brow: [0.5, 0.6] }]]) }, cam);
    }
    const raftOn = f < K.german, studioOn = (f >= K.norman - 2 && f < K.imagine + 4) || (f >= K.did - 4 && f < K.but2 - 2);
    const shipZ = W.ship.group.position.z;
    // ================= RAFT (hook + rag gag)
    if (raftOn) {
      // painter: brush tip on the current front, pole to his chest, he slides along the raft to stay behind the tip
      const tipP = tipPath(PWIN, f, rest(-1.4)), pPos = [cl(tipP[0] + 0.95, RAFT.x0 + 0.5, RAFT.x1 - 0.5), RY, 0.15];
      const chestP = [pPos[0] - 0.15, RY + 1.18, pPos[2] - 0.1], dP = nrm3([tipP[0] - chestP[0], tipP[1] - chestP[1], tipP[2] - chestP[2]]);
      const jit = f < HOOKREL ? 0.02 * Math.sin(t * 31) : 0;   // tug of war tremble
      const jerk = bump(f, 26, 29, 32, 40), rel = bump(f, HOOKREL, HOOKREL + 3, HOOKREL + 7, HOOKREL + 16);   // V2: brush jerks on at 1,0 s; release + spring apart
      brushP.set(tipP, add3(chestP, dP, -0.25));
      put(P.painter, t, { pos: pPos, heading: toward(pPos, tipP), pull: f < 99 ? 0.62 : 0.35, arms: ARMX.raise(), body: { leanF: f < HOOKREL ? 0.4 * ramp(f, -12, 6) + jit + 0.25 * jerk : 0.12 + 0.3 * rel },   // V4: painter pushes INTO the hull
        faces: emoF([[-60, "determined"], [5, "strain"], [95, "determined"], [135, "proud"]]), look: tipP,
        reach: [{ hand: "handA", target: add3(chestP, dP, 0.25 + jit), k: 1 }, { hand: "handB", target: add3(chestP, dP, 0.6 + jit), k: 1 }] }, cam);
      P.painter.object.position.y += 0.06 * rel;
      // officer: grabs the painter's pole (f < 95), then the rag gag, then pockets the rag
      const Q = add3(chestP, dP, 1.05), grab = f < HOOKREL;
      let oPos, oReach = [], oFaces = emoF([[-60, "angry"], [8, "strain"], [29, "shocked"], [40, "angry", { look: "sideR" }], [HOOKREL, "shocked"], [HOOKREL + 9, "deadpan"], [118, "deadpan"], [RAG.rub0, "determined"], [RAG.stroke - 2, "surprised"], [RAG.stroke + 4, "angry"],
        [RAG.lift - 6, "deadpan"], [RAG.hold + 6, "content"], [RAG.pocket + 4, "smug"]]), oLook = null, oArms = ARMX.down(), oHead = null;
      if (grab) { // V2: officer beside the painter (camera side, screen right), pulls the pole end back -> both faces turned to the camera
        const B = add3(chestP, dP, -0.15); oPos = [cl(pPos[0] + 0.45, RAFT.x0 + 0.5, RAFT.x1 - 0.5), RY, cl(pPos[2] + 0.85, RAFT.z0 + 0.45, RAFT.z1 - 0.4)]; oHead = toward(oPos, B); oLook = f > 40 && f < HOOKREL ? head(P.painter) : B;
        oReach = [{ hand: "handA", target: add3(chestP, dP, -0.05 - 0.12 * jerk), k: 1, stretch: 1.2 }, { hand: "handB", target: add3(chestP, dP, -0.25 - 0.12 * jerk), k: 1, stretch: 1.2 }]; oArms = ARMX.raise(); }
      else { const ragAt = sideP([0.55, 0.42], 0.1), x0 = -2.4; oPos = [kf(f, [[HOOKREL, pPos[0] + 0.45], [HOOKREL + 6, pPos[0] + 0.9], [125, x0], [RAG.rub0 - 10, ragAt[0] + 0.3]]), RY, kf(f, [[HOOKREL, pPos[2] + 0.85], [125, 0.45]])]; oHead = toward(oPos, [oPos[0], 1, -2]);
        oLook = [oPos[0] + 0.2, 1.2, -2]; }
      // rag: rub at the zig edge, the Malerin strokes over it, he inspects it, holds it to the hull (fits the pattern), pockets it
      if (f >= RAG.rub0 - 6 && f < RAG.pocket + 10) {
        const onHull = (u, v) => sideP([u, v], 0.1), hp = head(P.officer);
        let rp, rot = 0, sc = 1;
        if (f < RAG.stroke + 10) { rp = onHull(0.55, 0.42); if (f < RAG.rub1) rp[0] += 0.12 * Math.sin(t * 16); }
        else if (f < RAG.lift) { const k = ramp(f, RAG.stroke + 10, RAG.stroke + 18); rp = l3(onHull(0.55, 0.42), [hp[0] + 0.05, hp[1] - 0.15, hp[2] - 0.55], k); rot = 0.3 * k; }
        else if (f < RAG.pocket) { const k = ramp(f, RAG.lift, RAG.lift + 8); rp = l3([hp[0] + 0.05, hp[1] - 0.15, hp[2] - 0.55], onHull(0.535, 0.5), k); }   // V2: held within arm reach (QA 8,0 s: rag had left the hand)
        else { const k = ramp(f, RAG.pocket, RAG.pocket + 8); rp = l3(onHull(0.535, 0.5), [oPos[0] + 0.2, RY + 0.85, oPos[2] + 0.1], k); sc = 1 - k; }
        rag.g.visible = sc > 0.02; rag.g.position.set(...rp); rag.g.rotation.set(0, 0, rot); rag.g.scale.setScalar(Math.max(1e-4, sc)); rag.draw(ramp(f, RAG.stroke - 2, RAG.stroke + 8));
        oReach = [{ hand: "handA", target: add3(rp, [0.18, -0.12, 0.05]), k: 1, stretch: 1.4 }]; oArms = ARMX.down(); oLook = rp; }
      const dp = bump(f, RAG.lift - 13, RAG.lift - 10, RAG.lift - 2, RAG.lift + 2);   // V3 (ChatGPT V2): slow head turn to the lens, deadpan pause
      if (dp > 0.01) { const cw = cam.getWorldPosition(V()); oLook = l3(oLook || [oPos[0], 1.5, -2], [cw.x, cw.y, cw.z], dp); }
      put(P.officer, t, { pos: oPos, heading: oHead, pull: (f < 99 ? 0.62 : 0.3) + 0.4 * dp, fc: 0.35 + 0.5 * dp, arms: oArms, faces: oFaces, look: oLook, reach: oReach, body: grab ? { leanF: -0.8 - 0.2 * jerk } : { leanF: -0.45 * rel } }, cam);   // V4: officer hauls back -> two opposite silhouettes
      if (rel > 0) P.officer.object.position.y += 0.07 * rel;
      // Malerin: second, double-wide brush from the right; quick bow strokes; the stroke over the rag
      let tipM; if (f >= RAG.stroke - 6 && f < RAG.stroke + 14) tipM = l3(sideP([0.6, 0.62], 0.18), sideP([0.49, 0.24], 0.18), ramp(f, RAG.stroke - 2, RAG.stroke + 8));
      else tipM = tipPath(MWIN, Math.max(f, 30), rest(4.8));
      if (f < 30) tipM = l3([7.5, 2.5, 0.5], tipM, ramp(f, 14, 30));
      const mPos = [cl(tipM[0] + 1.05, RAFT.x0 + 0.5, RAFT.x1 - 0.45), RY, 0.55], chestM = [mPos[0] - 0.12, RY + 1.12, mPos[2] - 0.1], dM = nrm3([tipM[0] - chestM[0], tipM[1] - chestM[1], tipM[2] - chestM[2]]);
      brushM.set(tipM, add3(chestM, dM, -0.25));
      put(P.malerin, t, { pos: mPos, heading: toward(mPos, tipM), pull: 0.45, arms: ARMX.raise(), faces: emoF([[-60, "determined"], [60, "smug"], [RAG.stroke - 8, "cocky"], [RAG.hold, "smug"]]), look: tipM,
        reach: [{ hand: "handA", target: add3(chestM, dM, 0.22), k: 1 }, { hand: "handB", target: add3(chestM, dM, 0.55), k: 1 }] }, cam);
      // sailor: left end of the raft; notices the periscope wake (Vorbote) before "German U-boats"
      const sPos = [RAFT.x1 - 0.5, RY, -0.55], peri = A3(W.peri.position);
      const sees = f >= K.never && f < K.german;
      put(P.sailor, t, { pos: sPos, heading: sees ? toward(sPos, peri) : toward(sPos, [0, 1.5, -2]), pull: 0.4, action: sees ? "point" : "idle", look: sees ? peri : head(P.officer),
        faces: emoF([[-60, "content"], [100, "surprised"], [140, "laugh"], [180, "content"], [K.never + 4, "curious"], [K.hide, "worried"]]) }, cam);
    }
    // ================= STUDIO
    const Wk = P.wilkinson, Ma = P.malerin, T0 = [TT.x, TT.y, TT.z];
    if (studioOn && f < K.imagine + 4) {
      // model: lifted by Wilkinson, slid in front of the light then the dark half of the card, taken by the Malerin back to the disc
      // V4 (ChatGPT V3): Wilkinson sets the grey model in front of the grey backdrop (it "hides"), the Malerin pulls the light blind
      // down (model pops), he shoves it around in a panic, she pulls the dark blind (pops again), his arms drop, she already holds the brush
      const front = [TT.x + 0.2, TT.y + 0.3, TT.z - 1.08], home = [TT.x, TT.y, TT.z], wig = bump(f, 382, 385, 396, 400) * (0.32 * Math.sin((f - 382) * 0.75));
      const BL1 = [371, 379], BL2 = [397, 405];
      const mW = f < 350 ? home : f < 360 ? l3(home, front, ramp(f, 350, 360)) : f < 430 ? add3(front, [wig, 0.05 * Math.abs(wig), 0]) : f < 446 ? l3(front, home, ramp(f, 430, 446)) : home;
      const lifted = f >= 350 && f < 446; W.model.group.position.copy(W.disc.worldToLocal(V(mW[0], mW[1] + (lifted ? 0.06 : 0), mW[2]))); W.model.group.rotation.set(0, 0, 0);
      const grip = [mW[0] - 0.05, mW[1] + 0.55, mW[2] + 0.05];
      { const bl = W.blinds.userData, kL = f < 436 ? sm01(ramp(f, BL1[0], BL1[1])) : 0, kD = f < 436 ? sm01(ramp(f, BL2[0], BL2[1])) : 0;
        bl.light.scale.y = Math.max(1e-3, kL); bl.light.visible = kL > 0.002; bl.dark.scale.y = Math.max(1e-3, kD); bl.dark.visible = kD > 0.002; }
      // Wilkinson
      let wPos = [TT.x - 1.7, 0, TT.z + 1.85], wHd = toward(wPos, T0), wReach = [], wArms = ARMX.down(), wLook = T0, wBody = {}, wAct = "idle";
      if (f < 436) { wPos = [TT.x - 0.85, 0, TT.z + 2.05]; wHd = toward(wPos, [TT.x + 0.7, 0, TT.z + 4.2]);   // V5: in FRONT of the table (was inside the disc radius -> 'stuck in the table')   // 3/4 to camera: faces readable
        const drop = ramp(f, 408, 416);   // arms drop after the second blind
        if (f >= 346) wReach = [{ hand: "handA", target: grip, k: ramp(f, 346, 354) * (1 - drop), stretch: 1.6 }, { hand: "handB", target: add3(grip, [-0.25, -0.05, 0.1]), k: bump(f, 380, 383, 397, 402), stretch: 1.6 }];
        wLook = f > 364 && f < 371 ? [cam.position.x, cam.position.y, cam.position.z] : mW; wBody = { leanF: 0.15 * bump(f, 380, 384, 398, 404) - 0.22 * drop }; }
      else if (f < K.spun) { wArms = ARMX.behind(); wLook = sideP0(W.model); }
      else if (f < K.then) { // reaches for the spinning disc, gets his hand pushed away
        const rim = [TT.x - 1.0, TT.y + 0.12, TT.z + 1.1], k = bump(f, SPIN.flick + 8, SPIN.flick + 14, SPIN.flick + 24, SPIN.flick + 30);
        wReach = [{ hand: "handA", target: l3([wPos[0] + 0.3, 0.95, wPos[2] - 0.2], rim, k), k: 1, stretch: 1.2 }]; wLook = rim; }
      else if (f < K.what - 5) { wPos = [SCOPE.x, 0, SCOPE.z + 0.62]; wHd = Math.PI; wBody = { leanF: 0.32 * ramp(f, K.then, K.then + 12) };
        const eye = [SCOPE.x, SCOPE.eyeY, SCOPE.z + 0.36]; wReach = [{ hand: "handA", target: [eye[0] + 0.16, eye[1] - 0.06, eye[2] - 0.02], k: ramp(f, K.then + 4, K.then + 12), stretch: 1 }, { hand: "handB", target: [eye[0] - 0.16, eye[1] - 0.06, eye[2] - 0.02], k: ramp(f, K.then + 4, K.then + 12), stretch: 1 }]; wLook = eye; }
      else { wPos = [TT.x - 0.72, 0, 36.6]; wHd = toward(wPos, [TT.x - 3, 1, 40]); const gl = bump(f, K.looking + 4, K.looking + 7, K.looking + 14, K.looking + 17);   // V2: closer, hand in frame, glance at her
        wLook = gl > 0.5 ? head(Ma) : [TT.x - 6, 1.4, 36]; wReach = [{ hand: "handA", target: [wPos[0] - 0.5, 1.5, wPos[2] + 0.55], k: ramp(f, K.what + 2, K.what + 7), stretch: 0.6 }]; }
      put(Wk, t, { pos: wPos, heading: wHd, pull: 0.3, arms: wArms, look: wLook, body: wBody, action: wAct, reach: wReach,
        faces: emoF([[300, "determined"], [361, "smug"], [377, "surprised"], [383, "nervous"], [402, "surprised"], [409, "deadpan"], [K.team, "curious"], [SPIN.flick + 6, "nervous"], [SPIN.flick + 26, "surprised"],
          [K.then + 6, "curious", { eyes: "half" }], [K.submarine, "smug"], [K.what + 2, "cocky"], [K.looking + 4, "worried"]]) }, cam);
      // Malerin
      let mPos = [TT.x + 2.0, 0, TT.z + 1.85], mHd = toward(mPos, T0), mReach = [], mArms = ARMX.crossed(), mLook = T0, mBody = {};
      if (f < 420) { mPos = [TT.x + 0.95, 0, TT.z + 2.05]; mHd = toward(mPos, [TT.x - 0.6, 0, TT.z + 4.2]); mArms = ARMX.down(); mLook = f > 365 && f < 371 ? head(Wk) : mW;
        const pull = Math.max(bump(f, BL1[0] - 3, BL1[0], BL1[1] - 3, BL1[1] + 2), bump(f, BL2[0] - 3, BL2[0], BL2[1] - 3, BL2[1] + 2)), knob = [TT.x + 1.45, 1.62 - 0.38 * pull, TT.z + 1.55];
        const bl = W.blinds.userData; bl.knob.position.set(...knob); const top = bl.top, d = [knob[0] - top[0], knob[1] - top[1], knob[2] - top[2]], L = Math.hypot(...d);
        bl.cord.position.set(...top); bl.cord.scale.set(1, L, 1); bl.cord.quaternion.setFromUnitVectors(V(0, 1, 0), V(d[0] / L, d[1] / L, d[2] / L));
        mReach = [{ hand: "handB", target: knob, k: ramp(f, 362, 368) * (1 - ramp(f, 406, 410)), stretch: 1.3 }];
        if (f >= 408) { const hb = [mPos[0] + 0.32, 1.72, mPos[2] - 0.05], up = ramp(f, 408, 414); brushS.set(add3(hb, [0.06, 0.45, 0.02]), add3(hb, [-0.02, -0.18, 0])); brushS.g.visible = up > 0.05;
          mReach = [{ hand: "handB", target: hb, k: up, stretch: 1 }]; } }
      else if (f < 446) { mPos = l3([TT.x + 0.95, 0, TT.z + 2.05], [TT.x + 1.5, 0, TT.z + 1.85], ramp(f, 418, 426)); mReach = [{ hand: "handA", target: grip, k: ramp(f, 422, 430), stretch: 1.4 }]; mArms = ARMX.down(); mLook = mW; }
      else if (f < K.spun) { mPos = [TT.x + 1.4, 0, TT.z + 1.85]; mHd = toward(mPos, T0); mArms = ARMX.down();   // paints the model: small brush on the current field front
        const wi = MODEL_WIN.findIndex(([a, b]) => f < b + 2), i = wi < 0 ? FIELDS.length - 1 : wi, [a, b] = MODEL_WIN[i], uv = W.mmask.front(i, ramp(f, a, b));
        const tip = A3(W.model.sidePoint(uv[0], uv[1], V(), 0.02)); brushS.set(tip, add3(tip, nrm3([0.6, 0.55, 0.6]), 0.5)); mReach = [{ hand: "handA", target: add3(tip, nrm3([0.6, 0.55, 0.6]), 0.42), k: 1, stretch: 1.5 }]; mLook = tip; mBody = { leanF: 0.2 }; }
      else if (f < K.then) { mPos = [TT.x + 1.4, 0, TT.z + 1.85]; mArms = ARMX.down();
        const flick = bump(f, SPIN.flick - 6, SPIN.flick - 1, SPIN.flick + 2, SPIN.flick + 8), rimF = [TT.x + 1.1, TT.y + 0.1, TT.z + 1.0];
        const push = bump(f, SPIN.flick + 20, SPIN.flick + 25, SPIN.flick + 28, SPIN.flick + 36), wh = A3(Wk.anchor("handA", V()));
        const hand = l3(l3([mPos[0] - 0.2, 0.9, mPos[2] - 0.2], rimF, flick), [mPos[0] - 0.35, 1.0, mPos[2] - 0.25], push);
        mReach = [{ hand: "handA", target: hand, k: 1, stretch: 1.2 }];
        if (push > 0.01) { const tip = l3([hand[0] - 0.3, hand[1] - 0.05, hand[2]], wh, push); brushS.set(add3(hand, nrm3([1, 0.1, 0.2]), 0.3), tip); } mLook = push > 0.2 ? head(Wk) : T0; }
      else if (f < K.what - 5) { mPos = [SCOPE.x + 1.35, 0, SCOPE.z - 0.2]; mHd = toward(mPos, [SCOPE.x, 1, SCOPE.z + 0.6]); mLook = head(Wk); }
      else { mPos = [TT.x + 0.72, 0, 36.6]; mHd = toward(mPos, [TT.x + 3, 1, 40]); const gl = bump(f, K.looking + 6, K.looking + 9, K.looking + 14, K.looking + 17);
        mLook = gl > 0.5 ? head(Wk) : [TT.x + 6, 1.4, 36]; mArms = ARMX.down();
        mReach = [{ hand: "handB", target: [mPos[0] + 0.5, 1.5, mPos[2] + 0.55], k: ramp(f, K.looking + 1, K.looking + 6), stretch: 0.6 }]; }
      put(Ma, t, { pos: mPos, heading: mHd, pull: 0.35, arms: mArms, look: mLook, body: mBody, reach: mReach,
        faces: emoF([[300, "curious"], [364, "smug"], [379, "smug"], [384, "deadpan"], [404, "smug"], [412, "happy"], [420, "determined"], [446, "curious"], [K.models, "proud"], [SPIN.flick - 4, "cocky"], [SPIN.flick + 22, "determined"], [SPIN.flick + 38, "smug"], [K.then, "deadpan"],
          [K.looking + 2, "smug", { brow: [0.5, -0.3] }]]) }, cam);
    } else W.model.group.position.set(0, 0, 0);
    // notebook beat: pencil over the empty box, no tick, pencil down
    if (f >= K.did - 4 && f < K.but2 - 2) {
      const nb = W.note.position, box = [nb.x + 0.28, nb.y + 0.03, nb.z + 0.18], wPos = [nb.x - 0.35, 0, nb.z + 1.0];
      const down = ramp(f, K.prove + 8, K.prove + 18), hover = [box[0], box[1] + 0.09 - 0.065 * bump(f, K.nobody + 2, K.nobody + 8, K.nobody + 11, K.prove) + 0.015 * Math.sin(t * 9) * (1 - down), box[2]], put0 = [nb.x - 0.1, nb.y + 0.04, nb.z - 0.15];
      const pt = l3(hover, put0, down); pencil.visible = true; pencil.position.set(pt[0], pt[1] + 0.12 * (1 - down), pt[2]); pencil.rotation.set(down * Math.PI / 2, 0, 0.4 * (1 - down));
      put(Wk, t, { pos: wPos, heading: toward(wPos, box), pull: 0.35, look: box, arms: ARMX.down(), body: { leanF: 0.18 },
        reach: [{ hand: "handA", target: [pt[0], pt[1] + 0.2 * (1 - down), pt[2]], k: 1 - ramp(f, K.prove + 18, K.prove + 26), stretch: 1.2 }],
        faces: emoF([[K.did - 6, "curious"], [K.nobody, "worried"], [K.prove + 6, "sad"]]) }, cam);
      put(Ma, t, { pos: [TT.x + 1.9, 0, TT.z + 1.85], heading: toward([TT.x + 1.9, 0, TT.z + 1.85], [nb.x, 0, nb.z]), pull: 0.4, arms: ARMX.crossed(), look: head(Wk), faces: emoF([[K.did - 6, "curious"], [K.prove, "sad"]]) }, cam);
    }
    // ================= CABIN: captain at the periscope (visible while the flap is open). f = SCENE frame: keys go through R()
    const R = sceneF;
    if (f >= K.imagine + 10 && f < END) {
      const cPos = [UBOAT.x + 0.98, CABIN.y0, UBOAT.z], y0 = CABIN.y0;
      const lookSide = f >= K.course - 10 && f < K.aim ? Math.sin((f - K.course + 10) / 9) : 0;
      // V3 close-up: he leans back from the eyepiece, eyes dart left/right (thinking), narrow on "guesses", slams the button on "fires"
      const off = ramp(f, K.heading - 8, K.heading - 3) * (1 - ramp(f, R(SLOW.btn + 12), R(SLOW.btn + 20))), dart = f >= K.heading - 4 && f < K.guesses ? Math.sign(Math.sin((f - K.heading) / 2.4)) * (1 - ramp(f, K.guesses - 3, K.guesses)) : 0;
      const fireK = bump(f, R(SLOW.btn - 3), R(SLOW.btn + 1), R(SLOW.btn + 7), R(SLOW.btn + 14));
      const eyeK = ramp(f, K.scope + 3, K.scope + 9) * (1 - ramp(f, K.did - 8, K.did)) * (1 - off);
      const nod = bump(f, R(SLOW.btn - 1), R(SLOW.btn + 1), R(SLOW.btn + 3), R(SLOW.btn + 8)) * 0.35;
      const cw = cam.getWorldPosition(V()), eyeT = [cw.x + 0.9 * dart, cw.y + 0.05, cw.z - 0.9 * dart];   // darts left/right past the lens
      put(P.captain, t, { pos: cPos, heading: -Math.PI / 2, pull: 0.35 + 0.45 * off, fc: 0.3 + 0.6 * off, arms: ARMX.raise(),
        look: off > 0.5 ? eyeT : l3([UBOAT.x + 3, y0 + 1.7, UBOAT.z + 4 + 2.5 * lookSide], [UBOAT.x + 0.5, y0 + 1.68, UBOAT.z], eyeK), body: { nod, leanF: 0.12 + 0.12 * eyeK - 0.1 * off },
        reach: [{ hand: "handB", target: [UBOAT.x + 0.28, y0 + 1.38, UBOAT.z - 0.6], k: 1, stretch: 1.2 }, { hand: "handA", target: l3([UBOAT.x + 0.28, y0 + 1.38, UBOAT.z + 0.6], [UBOAT.x + 1.25, y0 + 1.12, UBOAT.z + 0.85], fireK), k: 1, stretch: 1.4 }],
        faces: emoF([[K.imagine, "determined"], [K.captain + 6, "dazed"], [K.eye, "determined"], [K.course - 8, "worried"], [K.aim, "determined"], [K.heading - 6, "nervous"],
          [K.guesses + 1, "determined", { eyes: "half", brow: [0.6, 0.15] }], [R(SLOW.cap0 + 3), "determined", { eyes: "half", brow: [0.75, -0.1] }], [R(SLOW.btn - 1), "wince"], [R(SLOW.btn + 10), "shocked"], [R(K.did), "deadpan"]]) }, cam);
      // cap slides over the eyes on "captain", pushed back up on "eye"
      const hat = P.captain.costume.hat?.g; if (hat) { const k = ramp(f, 711, 715) * (1 - ramp(f, K.scope - 2, K.scope + 4)); hat.position.y = -0.17 * k; hat.rotation.x = 0.35 * k; }
      // sweat drop: forms on "guesses", lets go in slow motion, falls past the collar
      if (f >= K.guesses - 2 && f < R(SLOW.btn)) { const hp = head(P.captain), cp = cam.getWorldPosition(V()), rt = V().setFromMatrixColumn(cam.matrixWorld, 0), tc = nrm3([cp.x - hp[0], cp.y - hp[1], cp.z - hp[2]]);
        const base = [hp[0] + rt.x * 0.31 + tc[0] * 0.12, hp[1] + 0.12, hp[2] + rt.z * 0.31 + tc[2] * 0.12], a = Math.max(0, f - R(SLOW.cap0 + 2)) / 30;
        sdrop.visible = true; sdrop.position.set(base[0] + rt.x * 0.03 * a * 30 / 8, base[1] - 0.08 * ramp(f, K.guesses - 2, R(SLOW.cap0 + 2)) - 4.9 * a * a - 0.2 * a, base[2] + rt.z * 0.03 * a * 30 / 8); sdrop.scale.setScalar(0.7 + 0.5 * ramp(f, K.guesses - 2, K.guesses + 3)); }
    }
    // ================= SHIP STERN. V3 slow motion (scene frames): both at the rail, the torpedo crosses behind the stern, the officer
    // flinches and his cap floats up, the sailor clings to him; real time again: the cap drops back, both freeze. Later: the rag ("safer").
    const slowOn = f >= R(SLOW.ship) && f < R(SLOW.end - 0.01), safer = f >= K.but2 - 2 && f < K.stripes3 - 2;
    if (slowOn || safer) {
      const e1 = W.ship.edge(0.1), e2 = W.ship.edge(0.045);
      const oPos = A3(W.ship.toWorld(e1.x, e1.h, e1.hb - 0.55)), sPos0 = A3(W.ship.toWorld(e2.x, e2.h, e2.hb - 0.55));
      const rail = (e, dx) => A3(W.ship.toWorld(e.x + dx, e.h + 0.42, e.hb - 0.05));
      const tp = A3(W.torp.position), T0 = R(SLOW.ship + 2), T1 = R(SLOW.back0 - 2), B0 = R(SLOW.back0), B1 = R(SLOW.end);
      // V5 (ChatGPT V4): the officer composes himself (dignity) while his cap still floats, the cap stays up until the camera has
      // arrived (~12 frames readable), drops, he blinks and glances down at the sailor who still clings to his arm; staggered reactions
      const CAPD = R(SLOW.back0 - 6), CAPF = R(SLOW.back1 - 1), CAPL = R(SLOW.back1 + 1), GLA = R(SLOW.back1 + 3);   // V5b (ChatGPT V5): cap lands ~5 frames earlier -> longer glance before the cut
      const flinch = slowOn ? ramp(f, T0 + 1.2, T0 + 3.5) : 0, cling = slowOn ? ramp(f, T0 + 2.5, T0 + 6) : 0, freeze = slowOn ? ramp(f, B0 + 4, B0 + 7) : 0;
      const relax = safer ? ramp(f, K.crews, K.crews + 8) : 0, mop = safer ? bump(f, (K.crews + 6), (K.crews + 6) + 6, K.safer + 10, K.safer + 18) : 0;
      let reach = [{ hand: "handB", target: rail(e1, -0.25), k: (1 - relax) * (1 - 0.7 * flinch), stretch: 1 }, { hand: "handA", target: rail(e1, 0.25), k: (1 - relax) * (1 - 0.7 * flinch), stretch: 1 }];
      if (safer) { const hp = head(P.officer), rp = l3([oPos[0] + 0.25, oPos[1] + 0.9, oPos[2] + 0.2], [hp[0] + 0.12, hp[1] + 0.34, hp[2] + 0.2], mop);   // V2: wipes the forehead, smile stays visible
        rag.g.visible = mop > 0.02; rag.g.position.set(...rp); rag.g.rotation.set(0.4, 0.6, 0.3); rag.g.scale.setScalar(Math.max(1e-4, 0.75 * ramp(f, K.crews + 2, K.crews + 8))); rag.draw(1);
        reach = [{ hand: "handA", target: add3(rp, [0, -0.1, 0]), k: ramp(f, K.crews + 2, K.crews + 6), stretch: 1.2 }]; }
      const water = slowOn ? A3(W.ship.toWorld(-W.ship.L / 2 - 1.6, 0.6, 3.2)) : [tp[0], tp[1], tp[2]];   // they stare down at the water just behind the stern (faces toward the aft camera)
      put(P.officer, t, { pos: oPos, heading: toward(oPos, safer ? [oPos[0] + 1, oPos[1], oPos[2] + 4] : [oPos[0] - 3, oPos[1], oPos[2] + 1.5]), pull: 0.45, fc: safer ? 0.35 : 0.5, arms: flinch > 0.5 ? ARMX.raise() : ARMX.down(), look: safer ? null : (f >= GLA ? head(P.sailor) : f >= CAPD ? [cam.position.x, cam.position.y + 0.3, cam.position.z] : water), reach,
        life: slowOn ? 0.5 * (1 - freeze) : 0.5, body: { leanF: safer ? -0.05 : 0.15 - 0.45 * flinch * (1 - 0.8 * ramp(f, CAPD, CAPD + 4)) },
        faces: safer ? emoF([[K.but2 - 4, "worried"], [K.crews, "content"], [K.safer, "happy"]]) : [[(T0 - 6) / 30, "worried", {}], [(T0 + 1.2) / 30, "scared", {}], [CAPD / 30, "determined", { brow: [0.2, 0.4] }], [(CAPL + 1) / 30, "stare", {}], [(GLA) / 30, "deadpan", { brow: [0.6, -0.2] }]] }, cam);
      // officer's cap floats up in the slow motion, drops back when real time returns (small bounce)
      const oh = P.officer.costume.hat?.g; if (oh) { const up = slowOn ? ramp(f, T0 + 1.5, T0 + 7) * (1 - Math.pow(ramp(f, CAPF, CAPL), 2)) : 0, bounce = slowOn ? bump(f, CAPL, CAPL + 1, CAPL + 2, CAPL + 5) : 0;
        oh.position.y = 0.62 * up + 0.06 * bounce; oh.position.x = -0.08 * up; oh.rotation.set(-0.45 * up, 0, 0.5 * up + 0.12 * Math.sin(f * 0.35) * up); }
      const sPos = l3(sPos0, [oPos[0] - 0.5, oPos[1], oPos[2] - 0.58], cling);   // V4: beside him (left in the crane shot), grabbing his arm - no overlap
      const oc = head(P.officer);
      put(P.sailor, t, { pos: sPos, heading: toward(sPos, water), pull: 0.6, fc: 0.5, action: "idle", look: f >= CAPF ? head(P.officer) : water, life: slowOn ? 0.5 : 0.5,
        arms: cling > 0.3 ? ARMX.raise() : ARMX.down(), body: { leanF: 0.1 + 0.2 * cling, lean: 0.18 * cling },
        reach: cling > 0.01 ? [{ hand: "handA", target: add3(A3(P.officer.anchor("handB", V())), [0.0, 0.05, 0.02]), k: cling, stretch: 1.4 }, { hand: "handB", target: [oc[0] - 0.22, oc[1] - 0.62, oc[2] - 0.05], k: cling, stretch: 1.4 }] : [],
        faces: safer ? emoF([[K.but2, "content"]]) : [[(T0 - 6) / 30, "curious", {}], [(T0 + 3) / 30, "scared", {}], [(CAPL + 2) / 30, "scared", { eyes: "wide" }]] }, cam);
    }
    // ================= END (V2, ChatGPT review): both LARGE left/right facing the lens, the zebra ship sails between them;
    // on "they hid where it was going" they point opposite ways (he: back, she: ahead = right), then glance at each other
    if (f >= K.stripes3 - 10 && f < END) {
      const ship = A3(W.ship.group.position), C = ENDCAM, wPos = [-16.95, 0, 26.19], mPos = [-16.03, 0, 27.51], rt = [0.572, 0, 0.82];
      const pt = ramp(f, K.they - 2, K.they + 5), glance = ramp(f, K.going + 1, K.going + 5), fold = ramp(f, K.going + 3, K.going + 9);
      const side = (p, s, k) => [p[0] + rt[0] * 0.4 * s - 0.82 * 0.45, 1.72 + 0.1 * k, p[2] + rt[2] * 0.4 * s + 0.572 * 0.45];   // out to the side, a bit toward the lens, raised
      put(Wk, t, { pos: wPos, heading: toward(wPos, [C[0] + 2, 0, C[2]]), pull: 0.2, arms: ARMX.down(), look: glance > 0.5 ? head(Ma) : pt > 0.3 ? side(wPos, -2, 0) : ship,
        reach: [{ hand: "handA", target: l3(add3(side(wPos, -1, 1), [-0.572, 0, -0.82], 0.18), [wPos[0] - 0.2, 0.95, wPos[2] + 0.1], fold), k: pt, stretch: 0.6 }],
        faces: emoF([[K.stripes3 - 4, "curious"], [K.hid, "cocky"], [K.they, "determined"], [K.going + 2, "surprised"], [K.going + 8, "deadpan"]]) }, cam);
      put(Ma, t, { pos: mPos, heading: toward(mPos, [C[0] - 2, 0, C[2]]), pull: 0.2, arms: ARMX.down(), look: glance > 0.5 ? head(Wk) : pt > 0.3 ? side(mPos, 2, 0) : ship,
        reach: [{ hand: "handB", target: side(mPos, 1, 1), k: pt, stretch: 0.6 }],
        faces: emoF([[K.stripes3 - 4, "smug"], [K.they, "determined"], [K.going + 2, "smug"], [K.going + 7, "happy"]]) }, cam);
    }
  };
  function sideP0(model) { return A3(model.sidePoint(0.5, 0.5, V(), 0.02)); }
  return { P, act, props: { brushP, brushM, brushS, rag, pencil } };
}
