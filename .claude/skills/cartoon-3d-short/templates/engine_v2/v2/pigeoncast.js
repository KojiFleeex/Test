// pigeoncast.js - CAST + ACTING for "How A Pigeon Saved 194 Soldiers" (shorts/pigeon/REGIE.md, contract stories/pigeon_layout.js).
// makePigeonCast(scene, W) -> { P, act(f, t, {cam}), bird(f), head(name, f), where(name, f), props }   f = VOICE frame, everything a pure function of f.
// Figures: Cher Ami (own low-poly pigeon: petrol neck, red feet, dark wing bars, big eye with glint, brass capsule on the left leg, procedural flight),
// 7 basket pigeons, StickPuppets major/funker/spaeher/retter/gestuerzter/bediener/wart in olive with Brodie helmets. Helpers kf/arcIK/reachArm/costume
// copied from catscast.js (dazzlecast lineage), not imported.
import * as THREE from "three";
import { StickPuppet, hash, spr } from "./stick3d.js";
import * as PR from "./props.js";
import { canvasTex } from "./worldkit.js";
import { BRODIE, OLIVE, OLIVE_D } from "./pigeonworld.js";
import { K, KE, END, T, PK, YT, MJ, BK, WR, LOFT, WALK, GUNS, BRANCH, IMPACTS, FIRE, heightAt, slowT } from "./stories/pigeon_layout.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const INKM = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const ramp = (f, a, b) => sm((f - a) / Math.max(1e-3, b - a));
const bump = (f, a, b, c, d) => ramp(f, a, b) * (1 - ramp(f, c, d));
const l3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm3 = (a) => { const L = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / L, a[1] / L, a[2] / L]; };
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toA = (v) => [v.x, v.y, v.z];
const hdg = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
/** keyed track, smoothstep between keys */
export function kf(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f < f1) { const k = f1 > f0 ? sm((f - f0) / (f1 - f0)) : 1; return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k; } }
  return keys[keys.length - 1][1];
}
/** keyed track, LINEAR between keys (walking speed stays constant) */
const pl = (f, keys) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) { const [f0, a] = keys[i], [f1, b] = keys[i + 1]; if (f < f1) { const k = (f - f0) / Math.max(1e-3, f1 - f0); return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k; } }
  return keys[keys.length - 1][1];
};
const arr3 = (v, fb) => { if (!v) return fb; if (Array.isArray(v)) return [v[0], v[1] ?? fb[1], v[2]]; if (v.isVector3) return [v.x, v.y, v.z]; if (typeof v.x === "number") return [v.x, v.y ?? fb[1], v.z ?? fb[2]]; return fb; };
const WK = 54 / (7.85 * END / 30 / (2 * Math.PI));   // walk-cycle time scale: an integer number of 7.85 rad/s cycles per loop   // 2.17 frames-per-unit helper: breathing period = 65.1 frames = END / 20 (loop-safe)
const BREATH = (f) => Math.sin((2 * Math.PI * f) / (END / 20));

// ================================================================ rubber-hose arm IK (copied from dazzlecast.js)
const NL = 6, LL = 0.105, TIP = LL + 0.03, REACH = 5 * LL + TIP;
const _m = new THREE.Matrix4(), _rx = new THREE.Matrix4(), _t = new THREE.Matrix4().makeTranslation(0, -LL, 0);
function canon(alpha, tip, mid) { _m.identity(); for (let k = 1; k < NL; k++) { _m.multiply(_t); if (k === 3) mid.set(0, 0, 0).applyMatrix4(_m); _m.multiply(_rx.makeRotationX(alpha)); } return tip.set(0, -TIP, 0).applyMatrix4(_m); }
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
const REACHLOG = { worst: 0, who: "", over: 0, n: 0, bad: [] };
function reachArm(p, idx, tw, k, pole, stretch = 0) {
  const s = idx ? 1 : -1, L = linksOf(p, idx), sh = L[0].parent; sh.updateWorldMatrix(true, false);
  _inv.copy(sh.matrixWorld).invert(); _tl.set(tw[0], tw[1], tw[2]).applyMatrix4(_inv);
  const d = _tl.length(); const { q0, alpha } = arcIK(_tl, pole || [s * 0.75, -0.55, -0.35]);
  L[0].quaternion.slerp(q0, k);
  _qk.setFromAxisAngle(_cb.set(1, 0, 0), alpha); for (let j = 1; j < NL; j++) { _qa.copy(L[j].quaternion).slerp(_qk, k); L[j].quaternion.copy(_qa); }
  if (stretch > 0 && d > REACH) L[0].scale.y = 1 + Math.min(stretch, d / REACH - 1) * k;
  if (k > 0.5) { const ratio = d / REACH; REACHLOG.n++; if (ratio > REACHLOG.worst) { REACHLOG.worst = ratio; REACHLOG.who = p.name; } if (ratio > 1 + stretch + 0.02) { REACHLOG.over++; REACHLOG.bad.push(`${p.name}.${idx ? "A" : "B"} ${ratio.toFixed(2)}`); } }
}
const ARMX = { down: () => [[0.25, 0.25, 0.1], [0.25, 0.25, 0.1]], raise: () => [[0.9, 0.6, 1.0], [0.9, 0.6, 1.0]], grip: () => [[0.9, 0.4, 1.2], [0.9, 0.4, 1.2]], hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]] };


// ================================================================ costume (trimmed from dazzlecast.js)
const LATHE = { tunic: [[0.06, 1.63], [0.11, 1.59], [0.145, 1.52], [0.158, 1.38], [0.168, 1.2], [0.185, 1.0], [0.195, 0.9]],
  jacket: [[0.06, 1.63], [0.11, 1.59], [0.15, 1.52], [0.162, 1.38], [0.168, 1.2], [0.18, 1.0], [0.19, 0.88]],
  apron: [[0.158, 1.42], [0.162, 1.25], [0.17, 1.1], [0.2, 0.95], [0.23, 0.78]] };
function stripeTex(a, b, n) { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const x = c.getContext("2d"); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, (i * 128) / n, 4, 128 / n); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; return t; }
function lathe(body, prof, mat, { phi = null, ink = 1.12 } = {}) {
  const pts = prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), g = phi ? new THREE.LatheGeometry(pts, 16, -phi, 2 * phi) : new THREE.LatheGeometry(pts, 28);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; body.add(m); const i = new THREE.Mesh(g, INKM); i.scale.set(ink, 1, ink); m.add(i); return m; }
function addSleeves(p, col, n = 2, tex = null) {
  const U = p.inner.userData, m = M(col, 0.8, 0, tex ? { map: tex } : {}), g = new THREE.CylinderGeometry(0.058, 0.058, LL + 0.012, 10);
  for (const tip of U.hands) { const links = []; let o = tip.parent; for (let k = 5; k >= 0; k--) { links[k] = o; o = o.parent; }
    for (let k = 0; k < n; k++) { const c = new THREE.Mesh(g, m); c.position.y = -LL / 2; links[k].add(c); const i = new THREE.Mesh(g, INKM); i.scale.set(1.14, 1, 1.14); c.add(i); } }
}
/** hats in a group on the head (g), all brims at y >= 0.2 so the brows stay free (CM-04) */
function addHat(head, kind, col, band) {
  const g = new THREE.Group(); head.add(g); const m = M(col, 0.6), bm = M(band || "#c9a23a", 0.4, 0.3);
  const add = (geo, mat, x, y, z, ink = 1.07) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); if (ink) { const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(ink); o.add(i); } return o; };
  const dome = (r, y, mat) => add(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat, 0, y, 0);
  if (kind === "cap") { dome(0.355, 0.2, m); const v = add(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.215, 0.25, 1.06); v.rotation.x = -0.12;
    const b = add(new THREE.TorusGeometry(0.348, 0.03, 8, 28), bm, 0, 0.22, 0, 0); b.rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.045, 8, 6), bm, 0, 0.555, 0, 1.1); }
  if (kind === "captain") { dome(0.37, 0.2, m); add(new THREE.CylinderGeometry(0.36, 0.38, 0.13, 24), m, 0, 0.3, 0, 1.05);
    const v = add(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), M("#16181f", 0.4), 0, 0.225, 0.29, 1.06); v.rotation.x = -0.15;
    const b = add(new THREE.TorusGeometry(0.372, 0.032, 8, 28), bm, 0, 0.245, 0, 0); b.rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.06, 10, 8), bm, 0, 0.3, 0.37, 1.1); }
  if (kind === "cook") { add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 24), m, 0, 0.27, 0, 1.06); add(new THREE.CylinderGeometry(0.27, 0.3, 0.42, 22), m, 0, 0.5, 0, 1.06); const pf = add(new THREE.SphereGeometry(0.34, 18, 12), m, 0, 0.78, 0, 1.05); pf.scale.set(1, 0.7, 1); }
  if (kind === "beanie") { dome(0.36, 0.19, m); add(new THREE.SphereGeometry(0.075, 10, 8), bm, 0, 0.56, 0, 1.1); const r = add(new THREE.TorusGeometry(0.352, 0.035, 8, 28), bm, 0, 0.2, 0, 0); r.rotation.x = Math.PI / 2; }
  return { g };
}

// ================================================================ costume
function brodieHat(head, col) { col = "#72744a";
  const g = new THREE.Group(); head.add(g); const m = M(col, 0.55, 0.1, { side: THREE.DoubleSide }), geo = BRODIE();
  const h = new THREE.Mesh(geo, m); h.position.y = 0.34; h.scale.setScalar(1.22); h.castShadow = true; g.add(h);
  const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(1.05); h.add(i); return { g };
}
function dress(p, L) {
  const U = p.inner.userData, body = U.body, head = U.head, c = p.costume = { L };
  if (L.coat) c.coat = lathe(body, LATHE[L.coatKind || "tunic"], M(L.coat, 0.8, 0, { side: THREE.DoubleSide }), { ink: 1.13 });
  if (L.sleeves) addSleeves(p, L.sleeves[0], L.sleeves[1]);
  if (L.hat === "brodie") c.hat = brodieHat(head, L.hatCol || OLIVE_D); else if (L.hat) c.hat = addHat(head, L.hat, L.hatCol || "#f2f0ea", L.band);
  if (L.collar) U.scarf[0].material = M(L.collar, 0.7);
  if (L.base) U.base.children[0].material = M(L.base, 0.3, 0.05);
  if (L.apron) c.apron = lathe(body, LATHE.apron, M(L.apron, 0.85, 0, { side: THREE.DoubleSide }), { phi: 1.2, ink: 1.06 });
  const kit = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, par = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; par.add(m); const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(1.12); m.add(i); return m; };
  for (const k of L.kit || []) {
    if (k === "mapcase") { kit(PR.rbox(0.2, 0.24, 0.06, 0.02), M("#6b4a2a", 0.6), 0.2, 0.98, 0.1, 0, 0.3, 0); kit(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5), M("#4a3220", 0.7), 0.0, 1.3, 0.15, 0, 0, 0.75); }
    if (k === "binoculars") for (const s of [-1, 1]) kit(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 10), M("#2a2a26", 0.4, 0.3), s * 0.045, 1.36, 0.19, Math.PI / 2);
    if (k === "rifle") { kit(PR.rbox(0.05, 1.25, 0.07, 0.02), M("#5a3e26", 0.6), 0.02, 1.25, -0.22, 0, 0, 0.55); }
    if (k === "bedroll") kit(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 12), M("#8a7a5a", 0.85), 0, 1.58, -0.17, 0, 0, Math.PI / 2);
    if (k === "reel") kit(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), M("#3a3a30", 0.6, 0.2), -0.2, 1.05, 0.02, 0, 0, Math.PI / 2);
    if (k === "twigs" && c.hat) for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), M(["#5d7a32", "#6f8a3a", "#a8952e", "#5d7a32"][i], 0.8, 0, { flatShading: true })); l.position.set((i - 1.5) * 0.14, 0.62 + 0.04 * (i % 2), -0.05 + 0.06 * (i % 3)); c.hat.g.add(l); }
  }
  PR.shadowAll(p.inner); return p;
}
// V3 [CM-47]: every role gets its OWN silhouette (height, width, headgear, kit), not only an accent colour. Check: phone-size
// greyscale card, all five recognisable by outline (Cher Ami V3 cast sheet).
const LOOKS = {
  major:       { accent: "#c9a23a", coat: OLIVE, coatKind: "jacket", sleeves: [OLIVE, 4], hat: "brodie", base: "#4a4036", seed: 11, height: 2.7, width: 0.9, kit: ["mapcase", "binoculars"] },
  funker:      { accent: "#2a5aa8", coat: OLIVE, sleeves: [OLIVE, 3], hat: "brodie", base: "#6a5a40", seed: 3, height: 2.35, width: 1.0, kit: ["reel"] },
  spaeher:     { accent: "#4f8a4a", coat: OLIVE, sleeves: [OLIVE, 3], hat: "brodie", base: "#6a5a40", seed: 7, height: 2.15, width: 0.95, kit: ["rifle", "twigs"] },
  retter:      { accent: "#b83a32", coat: OLIVE, sleeves: [OLIVE, 3], hat: "brodie", base: "#6a5a40", seed: 5, height: 2.45, width: 1.2, kit: ["bedroll"] },
  gestuerzter: { accent: "#d8a82a", coat: OLIVE, sleeves: [OLIVE, 3], hat: null, base: "#6a5a40", seed: 9, height: 2.05, width: 0.88, kit: [] },
  bediener:    { accent: "#e06a2a", coat: OLIVE, sleeves: [OLIVE, 3], hat: "brodie", base: "#6a5a40", seed: 13, height: 2.4, width: 1.05, kit: [] },
  wart:        { accent: "#8a5aa8", coat: "#8a7a52", coatKind: "jacket", sleeves: ["#8a7a52", 4], hat: "cap", hatCol: "#6b6b3a", band: "#3a3a22", base: "#7a5a3a", seed: 15, height: 2.4, width: 1.1, apron: "#d9cfb6", kit: [] },
  offizier:    { accent: "#3a6a8a", coat: OLIVE, coatKind: "jacket", sleeves: [OLIVE, 4], hat: "brodie", base: "#4a4036", seed: 17, height: 2.55, width: 1.0, kit: ["binoculars"] },
};
const HUMANS = Object.keys(LOOKS);
// V2 looks (Cher Ami V2, commit d76950f), kept ONLY for the cast comparison sheet (stories/pigeon_castsheet.js)
const LOOKS_V2 = {
  major: { ...LOOKS.major, height: 2.5, width: 1, kit: [] }, funker: { ...LOOKS.funker, width: 1, kit: [] }, spaeher: { ...LOOKS.spaeher, height: 2.3, width: 1, kit: [] },
  retter: { ...LOOKS.retter, width: 1, kit: [] }, gestuerzter: { ...LOOKS.gestuerzter, height: 2.4, width: 1, kit: [] }, bediener: { ...LOOKS.bediener, width: 1, kit: [] },
  wart: { ...LOOKS.wart, width: 1, kit: [], apron: null } };
/** cast sheet helper: one dressed puppet per role, `v2` = the old look (IDs = role + seed) */
export function makeCastMember(scene, name, v2 = false) {
  const L = (v2 ? LOOKS_V2 : LOOKS)[name]; if (!L) return null;
  const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height, width: L.width, lidBlink: true, paint: { rough: 0.7 } });
  p.name = name; p.object.rotation.order = "YXZ"; dress(p, L); scene.add(p.object); p.look = L; return p;
}

// ================================================================ the pigeon (low-poly, realistic proportions, big eye with glint)
const IRID = () => new THREE.MeshPhysicalMaterial({ color: "#2f7470", roughness: 0.35, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [250, 650], sheen: 0.7, sheenColor: new THREE.Color("#9a4aa8") });
export function makePigeon({ body = "#8c939c", head = "#7f868f", wing = "#9ba2ab", bar = "#2e3238", tip = "#3a3f46", rump = "#b3b8bf", scale = 1 } = {}) {
  const root = new THREE.Group(); root.rotation.order = "YXZ"; root.scale.setScalar(scale);
  const mb = M(body, 0.72), mh = M(head, 0.65), mw = M(wing, 0.75), mbar = M(bar, 0.7), mtip = M(tip, 0.7), mr = M(rump, 0.75);
  const add = (par, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ink = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; par.add(m);
    if (ink) { const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(ink); m.add(i); } return m; };
  const S = (r = 1, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b);
  const torso = new THREE.Group(); root.add(torso);
  add(torso, S(), mb, 0, 0, -0.01, 0.125, 0.112, 0.2, 1.05);
  add(torso, S(), mb, 0, -0.008, 0.075, 0.116, 0.118, 0.12);
  add(torso, S(), mr, 0, 0.035, -0.12, 0.08, 0.055, 0.09);
  const neckG = new THREE.Group(); neckG.position.set(0, 0.06, 0.12); torso.add(neckG);
  add(neckG, S(), IRID(), 0, 0.03, 0, 0.082, 0.105, 0.088, 1.06);
  const headG = new THREE.Group(); headG.position.set(0, 0.115, 0.03); headG.rotation.order = "YXZ"; neckG.add(headG);
  add(headG, S(1, 20, 14), mh, 0, 0, 0, 0.068, 0.066, 0.08, 1.07);
  const lids = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.05, 0.018, 0.028); e.rotation.y = s * 0.95; headG.add(e);
    add(e, S(0.025, 14, 10), M("#e8862a", 0.3), 0, 0, 0); add(e, S(0.0145, 12, 8), M("#0c0b0b", 0.15), 0, 0, 0.0135);
    add(e, S(0.0055, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), 0.007, 0.008, 0.023);
    const ring = add(e, new THREE.TorusGeometry(0.025, 0.004, 6, 18), M("#c9c2b4", 0.6), 0, 0, 0.004);
    const lid = add(e, S(0.028, 14, 10), mh, 0, 0, 0.002); lid.visible = false; lids.push(lid); void ring; }
  { const bk = add(headG, new THREE.ConeGeometry(0.013, 0.062, 8), M("#3b3536", 0.5), 0, -0.012, 0.098); bk.rotation.x = Math.PI / 2; }
  add(headG, S(), M("#f2efe8", 0.85), 0, 0.002, 0.072, 0.017, 0.012, 0.02);
  const wings = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.085, 0.06, 0.045); sh.rotation.order = "YZX"; torso.add(sh);
    add(sh, S(1, 14, 8), mw, s * 0.1, 0, -0.045, 0.115, 0.016, 0.09, 1.08);
    add(sh, PR.rbox(0.13, 0.026, 0.02, 0.004), mbar, s * 0.11, 0.002, -0.075); add(sh, PR.rbox(0.13, 0.026, 0.02, 0.004), mbar, s * 0.11, 0.002, -0.11);
    const el = new THREE.Group(); el.position.set(s * 0.2, 0, -0.005); el.rotation.order = "YZX"; sh.add(el);
    add(el, S(1, 14, 8), mw, s * 0.09, 0, -0.06, 0.12, 0.013, 0.085, 1.08);
    add(el, S(1, 12, 8), mtip, s * 0.19, 0, -0.08, 0.07, 0.014, 0.065, 1.08);
    return { s, sh, el }; });
  const tail = new THREE.Group(); tail.position.set(0, 0.035, -0.17); torso.add(tail);
  const tailF = []; for (let i = 0; i < 7; i++) { const fp = new THREE.Group(); tail.add(fp); add(fp, PR.rbox(0.042, 0.012, 0.16, 0.005), mw, 0, 0, -0.08); add(fp, PR.rbox(0.043, 0.014, 0.03, 0.005), mbar, 0, 0, -0.145); tailF.push(fp); }
  const red = M("#c4504f", 0.5);
  const legs = [-1, 1].map((s) => { const lg = new THREE.Group(); lg.position.set(s * 0.042, -0.085, 0.03); torso.add(lg);
    add(lg, new THREE.CylinderGeometry(0.011, 0.011, 0.08, 6), red, 0, -0.04, 0);
    for (const a of [-0.5, 0, 0.5]) { const t = add(lg, PR.rbox(0.012, 0.01, 0.05, 0.004), red, Math.sin(a) * 0.02, -0.082, 0.024); t.rotation.y = a; }
    add(lg, PR.rbox(0.012, 0.01, 0.035, 0.004), red, 0, -0.082, -0.02);
    return lg; });
  const capM = new THREE.MeshPhysicalMaterial({ color: "#e8b84a", metalness: 0.85, roughness: 0.2, clearcoat: 0.6, emissive: new THREE.Color("#5a3a08"), emissiveIntensity: 0.9 });
  // V3 (review: capsule was nearly as thick as the leg was long): slim tube, strapped to the SIDE of the leg with a dark band,
  // knee joint visible above it, leg 1.6x longer -> leg and capsule read as two parts when the leg hangs
  for (const lg of legs) { lg.children[0].scale.y = 1.6; lg.children[0].position.y = -0.064; lg.children.slice(1).forEach((t) => (t.position.y -= 0.048)); add(lg, S(0.017, 10, 8), red, 0, 0, 0); }
  const capG = new THREE.Group(); capG.position.set(-0.024, -0.075, 0.004); capG.scale.setScalar(1.15); legs[0].add(capG);
  add(capG, new THREE.CylinderGeometry(0.0125, 0.0125, 0.06, 14), capM, 0, 0, 0, 1, 1, 1, 1.14);
  const capLid = add(capG, new THREE.CylinderGeometry(0.014, 0.014, 0.01, 14), capM, 0, 0.034, 0);
  { const strap = add(legs[0], new THREE.TorusGeometry(0.016, 0.004, 6, 14), M("#3a2a1c", 0.7), -0.008, -0.075, 0.002); strap.rotation.x = Math.PI / 2; strap.scale.set(1.5, 1, 1); }
  capG.visible = false;
  const bandM = M("#f4f1ea", 0.92), band = new THREE.Group(); torso.add(band);
  { const b1 = add(band, new THREE.TorusGeometry(0.118, 0.026, 8, 22), bandM, 0, -0.01, 0.04, 1.06, 1, 1); void b1; const b2 = add(legs[0], new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10), bandM, 0, -0.035, 0); band.userData.leg = b2; }
  band.visible = false; band.userData.leg.visible = false;
  PR.shadowAll(root);
  const set = (o) => {
    root.visible = o.visible !== false; if (!root.visible) return;
    root.position.set(o.pos[0], o.pos[1], o.pos[2]); root.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0);
    const fold = o.fold ?? 1, ph = o.flap ?? 0, amp = o.amp ?? 0.9, dih = o.dih ?? 0.12, sweep = o.sweep ?? 0;
    for (const w of wings) { const s = w.s, up = Math.sin(ph), cs = Math.max(0, Math.cos(ph));
      w.sh.rotation.y = s * (1.5 * fold + sweep * (1 - fold));
      w.sh.rotation.z = s * ((dih + amp * up) * (1 - fold) - 0.32 * fold);
      w.el.rotation.y = s * (0.6 * cs * amp * (1 - fold) + 0.45 * sweep * (1 - fold) + 0.08 * fold);
      w.el.rotation.z = s * (-0.3 * cs * amp * (1 - fold) + (o.elbowDown || 0)); }
    const sp = o.spread ?? 0; tailF.forEach((fp, i) => { fp.rotation.y = (i - 3) * (0.05 + 0.13 * sp); });
    tail.rotation.x = o.tailUp ?? 0;
    headG.rotation.set(o.headPitch || 0, o.headYaw || 0, o.headTilt || 0); neckG.position.z = 0.12 + (o.neckFwd || 0); neckG.rotation.x = o.neckPitch || 0;
    const tuck = o.tuck ?? 0; legs[1].rotation.x = 1.3 * tuck; legs[0].rotation.x = lerp(1.3 * tuck, o.swing || 0, o.hang || 0); legs[0].rotation.z = 0.25 * (o.hang || 0); legs[0].position.y = -0.085 - 0.05 * (o.hang || 0); legs[0].scale.y = 1 + 0.35 * (o.hang || 0);
    capG.visible = !!o.capsule; capLid.position.y = 0.036 + 0.03 * (o.capOpen || 0); capLid.rotation.z = 0.8 * (o.capOpen || 0);
    band.visible = !!o.bandage; band.userData.leg.visible = !!o.bandage;
    const bl = o.blink || 0; lids.forEach((l) => { l.visible = bl > 0.05; l.scale.set(1, Math.max(0.05, bl), 1); });
    torso.scale.set(1, 1 + (o.breathe || 0), 1 + (o.breathe || 0) * 0.5);
  };
  return { root, set, headG, torso, legs, capG };
}

// ================================================================ wicker basket with 8 compartments + hinged lid
function wickerTex() {
  return canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#b8925a"; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = (i + j) % 2; x.fillStyle = o ? "#c9a46a" : "#9c7642"; x.beginPath(); x.ellipse(i * 16 + 8, j * 16 + 8, o ? 9 : 5, o ? 5 : 9, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "rgba(60,40,20,0.35)"; x.lineWidth = 1; x.stroke(); } }, { rep: [2, 1] });
}
function makeBasket(scene) {
  const g = new THREE.Group(), y0 = heightAt(BK.x, BK.z); g.position.set(BK.x, y0, BK.z); scene.add(g);
  const tex = wickerTex(), mW = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), mIn = new THREE.MeshStandardMaterial({ color: "#5a4128", roughness: 0.95 });
  const box = (w, h, d, x, y, z, m = mW) => { const b = new THREE.Mesh(PR.rbox(w, h, d, Math.min(w, h, d) * 0.3), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  const W = BK.w, D = BK.d, H = BK.h, t = 0.07;
  box(W, 0.08, D, 0, 0.04, 0); box(W, H, t, 0, H / 2, -D / 2); box(W, H, t, 0, H / 2, D / 2); box(t, H, D, -W / 2, H / 2, 0); box(t, H, D, W / 2, H / 2, 0);
  for (let i = 1; i < 4; i++) box(0.04, H * 0.9, D - 0.1, -W / 2 + (i * W) / 4, H * 0.45, 0, mIn);
  box(W - 0.1, H * 0.9, 0.04, 0, H * 0.45, 0, mIn);
  box(W - 0.1, 0.03, D - 0.1, 0, 0.32, 0, mIn);                             // inner floor (raised: birds peek out when they stand)
  for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 14, Math.PI), M("#6b4a2a", 0.7)); hd.position.set(s * W / 2 + s * 0.04, H - 0.02, 0); hd.rotation.y = Math.PI / 2; g.add(hd); }
  const lid = new THREE.Group(); lid.position.set(-W / 2, H, 0); g.add(lid);   // hinge on the LEFT side: back stays free for the major, front for the camera
  const lp = new THREE.Mesh(PR.rbox(W + 0.06, 0.06, D + 0.04, 0.02), mW); lp.position.set(W / 2, 0.03, 0); lp.castShadow = true; lid.add(lp);
  const strap = new THREE.Mesh(PR.rbox(0.12, 0.07, D + 0.06, 0.02), M("#5a3e22", 0.7)); strap.position.set(W / 2 + 0.4, 0.04, 0); lid.add(strap);
  // straw in Cher Ami's compartment
  const straw = new THREE.Group(); g.add(straw); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4), M("#e2c46a", 0.8)); s.rotation.set(Math.random() * 3, 0, 1.2 + i * 0.2); s.position.set(0.62 + (i % 3) * 0.04 - 0.04, 0.36, 0.2 + Math.floor(i / 3) * 0.04 - 0.04); straw.add(s); }
  const comp = (i, up = 0) => { const c = i % 4, r = Math.floor(i / 4); return [BK.x - W / 2 + W / 8 + (c * W) / 4, y0 + 0.33 + 0.18 + up, BK.z - D / 4 + (r * D) / 2]; };
  return { g, lid, straw, comp, y0, rimY: y0 + H };
}

// ================================================================ paper with the note (canvas, characters revealed over time)
let NOTE = ["Our artillery is dropping", "a barrage directly on us.", "For heaven's sake,", "stop it."];
/** V3: the note shows the POSITION first (historical text, SCRIPT.md sources): call before makePigeonCast */
export function setNote(lines) { NOTE = lines; }
function makePaper(scene) {
  const c = document.createElement("canvas"); c.width = 640; c.height = 480; const x = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = -1;
  const draw = (n, smudge) => { if (n === last) return; last = n; x.fillStyle = "#f1e8d2"; x.fillRect(0, 0, 640, 480);
    x.strokeStyle = "rgba(120,140,170,0.35)"; x.lineWidth = 2; for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(30, 110 + j * 64); x.lineTo(610, 110 + j * 64); x.stroke(); }
    x.fillStyle = "#c8b48a"; x.fillRect(0, 0, 640, 26); x.fillStyle = "#2a2622"; x.font = "bold 20px Georgia, serif"; x.fillText("PIGEON MESSAGE  -  No. ___", 40, 19);
    let left = n; NOTE.forEach((line, j) => { const big = j === 3, s = line.slice(0, Math.max(0, Math.min(line.length, left))); left -= line.length;
      x.fillStyle = "#1e2a44"; x.font = big ? "italic bold 92px 'Segoe Script', 'Brush Script MT', cursive" : "italic 40px 'Segoe Script', 'Brush Script MT', cursive";
      x.fillText(s, 40, big ? 100 + j * 64 + 60 : 100 + j * 64); });
    if (smudge) { x.fillStyle = "rgba(70,50,30,0.5)"; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(420 + i * 9 % 80, 150 + (i * 37) % 60, 3 + (i % 3) * 2, 0, 6.3); x.fill(); } }
    tex.needsUpdate = true; };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.72), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10), M("#f1e8d2", 0.85)); roll.rotation.z = Math.PI / 2; scene.add(roll);
  return { m, roll, draw, total: NOTE.join("").length };
}

// ================================================================ the cast
export function makePigeonCast(scene, W = {}) {
  const A = W.anchors || {};
  const P = {};
  for (const n of HUMANS) { const L = LOOKS[n]; const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height, width: L.width, lidBlink: true, paint: { rough: 0.7 } }); p.name = n; p.object.rotation.order = "YXZ"; dress(p, L); P[n] = p; scene.add(p.object); }
  P.offizier.object.visible = false;   // V3 only (battery officer), placed by stories/pigeon3.js
  const cher = makePigeon({ scale: 1.15 }); scene.add(cher.root); P.cher = cher;
  const FLOCK = [["#7c838c", "#6f767f"], ["#a6abb2", "#9aa0a7"], ["#5c6168", "#50555c"], ["#8c8070", "#7d7264"], ["#b8bcc2", "#adb1b7"], ["#6e757d", "#646b73"], ["#96887a", "#8a7c6e"]]
    .map(([b, h]) => { const q = makePigeon({ body: b, head: h, wing: b, scale: 1.05 }); scene.add(q.root); return q; });
  const basket = makeBasket(scene), paper = makePaper(scene);
  // props: the dented helmet (gag), pencil, rifle (helmet test), note for the keeper, leaf, three lost feathers, shaking leaves at the branch, shadow decal, log
  const helmGeo = BRODIE(); { const p = helmGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (x > 0.12 && z > 0.02 && y > 0.06) p.setY(i, y - 0.05 * Math.min(1, (x - 0.12) / 0.1)); } helmGeo.computeVertexNormals(); }
  const helmet = new THREE.Mesh(helmGeo, M(OLIVE_D, 0.55, 0.15)); helmet.scale.setScalar(1.22 * 1.18 * (LOOKS.gestuerzter.height / 2.15)); helmet.castShadow = true; { const i = new THREE.Mesh(helmGeo, INKM); i.scale.setScalar(1.05); helmet.add(i); } scene.add(helmet);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), M("#c99a4a", 0.6)); pencil.castShadow = true; scene.add(pencil);
  { const tipm = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 6), M("#3a2f28", 0.6)); tipm.position.y = -0.24; tipm.rotation.x = Math.PI; pencil.add(tipm); }
  const rifle = new THREE.Group(); { const st = new THREE.Mesh(PR.rbox(0.09, 1.6, 0.12, 0.03), M("#5a3e26", 0.6)); st.position.y = 0.2; rifle.add(st); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), M("#2c2c30", 0.4, 0.6)); br.position.y = 1.3; rifle.add(br); PR.shadowAll(rifle); } scene.add(rifle);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ map: paper.m.material.map, roughness: 0.85, side: THREE.DoubleSide })); scene.add(note);
  const leafOnHelm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), M("#c0862e", 0.8, 0, { side: THREE.DoubleSide })); leafOnHelm.castShadow = true; scene.add(leafOnHelm);
  const feathers = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(PR.rbox(0.09, 0.012, 0.26, 0.006), M(i % 2 ? "#e9ebee" : "#9aa1aa", 0.8)); m.castShadow = true; scene.add(m); return m; });
  const hitPuff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#fff4dc", transparent: true, opacity: 0.8, depthWrite: false })); scene.add(hitPuff);
  const twig = new THREE.Group(); { for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), M(["#6f8a3a", "#a8952e", "#5d7a32", "#c0862e"][k], 0.8, 0, { flatShading: true })); l.position.set((k - 1.5) * 0.3, 0.1 * (k % 2), (k % 2) * 0.2); l.castShadow = true; twig.add(l); } }
  twig.position.set(...BRANCH.tip); scene.add(twig);
  const shadowTex = canvasTex(256, 128, (x) => { x.fillStyle = "rgba(0,0,0,0)"; x.fillRect(0, 0, 256, 128); x.fillStyle = "rgba(20,24,30,0.85)"; x.beginPath();
    x.moveTo(128, 70); x.quadraticCurveTo(70, 30, 6, 20); x.quadraticCurveTo(70, 58, 112, 84); x.lineTo(118, 118); x.lineTo(138, 118); x.lineTo(144, 84); x.quadraticCurveTo(186, 58, 250, 20); x.quadraticCurveTo(186, 30, 128, 70); x.fill();
    x.beginPath(); x.ellipse(128, 62, 10, 14, 0, 0, 6.3); x.fill(); }, { srgb: true });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.6 })); shadow.renderOrder = 3; scene.add(shadow);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 3.4, 10), M("#5e4836", 0.85)); log.rotation.z = Math.PI / 2; log.rotation.y = 0.5; { const lx = -11.6, lz = 13.2; log.position.set(lx, heightAt(lx, lz) + 0.28, lz); } log.castShadow = log.receiveShadow = true; scene.add(log);
  const WRbox = new THREE.Mesh(PR.rbox(WR.w, WR.h, WR.d, 0.05), [0, 1, 2, 3, 4, 5].map(() => new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (x) => { x.fillStyle = "#6b6b3a"; x.fillRect(0, 0, 128, 128); x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(0, 60, 128, 6); }), roughness: 0.75 })));
  const WRy = heightAt(WR.x, WR.z); WRbox.position.set(WR.x, WRy + WR.h / 2, WR.z); WRbox.castShadow = WRbox.receiveShadow = true; scene.add(WRbox);
  const boxTop = WRy + WR.h;

  // ============================================================ helpers
  const V3 = (a) => V(a[0], a[1], a[2]);
  const gy = (x, z) => heightAt(x, z);
  const at = (x, z, dy = 0) => [x, gy(x, z) + dy, z];
  const camYawFrom = (pos, cam) => { const c = cam.getWorldPosition(V()); return Math.atan2(c.x - pos[0], c.z - pos[2]); };
  const put = (p, f, o, cam) => {
    const t = f / 30; p.object.visible = o.visible !== false; if (!p.object.visible) return;
    p.object.position.set(o.pos[0], o.pos[1], o.pos[2]); p.object.rotation.set(0, 0, 0); p.update(cam);
    const s = { action: o.action || "idle", emotion: o.emo || "neutral", actionStart: (o.aS ?? f - 150) / 30, faces: o.faces, faceCam: o.fc ?? 0.3, lifeK: o.life ?? 0.5, body: o.body || {} };
    if (o.prev) s.prev = { action: o.prev, actionStart: (o.pS ?? f - 150) / 30 };
    if (o.arms) s.arms = o.arms; if (o.legs) s.legs = o.legs; if (o.heading != null) s.heading = o.heading; if (o.look) s.lookAtWorld = V3(o.look); if (o.look && o.headLook) s.headLookWorld = V3(o.headLook);
    if (o.face) s.face = o.face; if (o.blinks) s.blinks = o.blinks.map((b) => b / 30); if (o.noBlink) s.noBlink = 1; if (o.talk != null) s.talk = o.talk; if (o.eyes) s.eyes = o.eyes; if (o.mouth) s.mouth = o.mouth;
    p.pose(t, s);
    if (o.reach) { p.object.updateMatrixWorld(true); for (const r of o.reach) if (r.k > 0.001) reachArm(p, r.hand === "handA" ? 1 : 0, r.target, r.k, r.pole, r.stretch ?? 0.6); }
    p.object.updateMatrixWorld(true);
  };
  const hand = (n, w = "handA") => toA(P[n].anchor(w, V()));
  const headW = (n) => toA(P[n].anchor("head", V()));
  const crouch = (k = 1) => ({ bodyY: -0.48 * k, leanF: 0.22 * k, nod: 0.08 * k });
  const nearImpact = (f, x, z, r = 9) => { for (const [F, ix, iz] of IMPACTS_L) { const u = f - F; if (u >= -1 && u < 26 && Math.hypot(ix - x, iz - z) < r) return 1 - u / 26; } return 0; };
  const IMPACTS_L = IMPACTS;
  const hdgTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);

  // ============================================================ bird flight (pure, analytic): Catmull-Rom over keys, param = slowT(f)
  const LAND = A.landing || [LOFT.x - LOFT.wx / 2 - 0.62, gy(LOFT.x, LOFT.z) + LOFT.holeY - LOFT.holeR, LOFT.z];
  const FP = [[T.flyUp, at(-14.25, 21.05, 1.75)], [T.flyUp + 14, at(-13.7, 20.0, 3.4)], [T.fireRidge, [-11.8, 6.2, 17.4]], [T.hit - 6, [-8.8, 7.6, 15.6]], [T.hit, [-7.7, 7.85, 15.3]],
    [T.hit + 18, [-6.1, 6.3, 15.7]], [T.legHang + 4, [-3.4, 5.75, 17.0]], [T.legHang + 40, [-0.4, 5.35, 19.0]], [T.branch, [2.3, 6.55, 20.6]], [T.branch + 12, [3.9, 6.75, 21.3]],
    [T.wings0 + 20, [8.6, 7.2, 22.6]], [T.wings0 + 60, [17.0, 7.6, 23.0]], [K.home - 10, [25.0, 5.6, 23.0]], [T.landing - 20, [29.7, 3.7, 23.0]], [T.landing, [LAND[0], LAND[1] + 0.2, LAND[2]]]];
  const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return p1.map((_, i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u3)); };
  const flightPos = (g) => { if (g <= FP[0][0]) return FP[0][1]; for (let i = 0; i + 1 < FP.length; i++) { const [f0, a] = FP[i], [f1, b] = FP[i + 1]; if (g < f1) { const p0 = (FP[i - 1] || FP[i])[1], p3 = (FP[i + 2] || FP[i + 1])[1]; return cr(p0, a, b, p3, (g - f0) / (f1 - f0)); } } return FP[FP.length - 1][1]; };
  const SIL = { lastBoom: K.shelling - 6, duck: K.shelling - 4, relax: K.stopped + 6, eye: K.stopped + 16, rise: K.stopped + 26 };   // V2 silence beat (voice frames)
  const inFlight = (f) => f >= T.flyUp && f < T.landing;
  /** chest / front wing root at the hit (forward of the body centre along the flight direction) */
  const chestAt = () => { const a = flightPos(T.hit - 1.5), b = flightPos(T.hit + 1.5), p = flightPos(T.hit), d = nrm3([b[0] - a[0], 0, b[2] - a[2]]); return [p[0] + d[0] * 0.13, p[1] - 0.02, p[2] + d[2] * 0.13]; };
  const BIRD_REST = { rim: [BK.x + BK.w / 2 - 0.02, basket.rimY + 0.2, BK.z + 0.05], box: [WR.x - 0.5, boxTop + 0.2, WR.z - 0.25] };
  /** analytic bird position (for cameras / focus): flight path, otherwise fixed rest places */
  const birdPos = (f) => { if (inFlight(f)) return flightPos(slowT(f));
    if (f < 200) return [basket.comp(7)[0], basket.y0 + 0.33 + 0.18 + 0.36 * ramp(f, T.birdRise0, T.birdRise1), basket.comp(7)[2]];
    if (f < T.foot) return basket.comp(7, 0.12);
    if (f < T.hop) return BIRD_REST.rim; if (f < T.flyUp) return [WR.x - 0.55, boxTop + 0.45, WR.z - 0.45];
    if (f < 1330) return [LAND[0] + 1.0, LAND[1] + 0.1, LAND[2] + 0.9];
    return [30.95, gy(30.6, 24.4) + 1.62, 24.75]; };

  // ============================================================ act
  const act = (f, t, { cam }) => {
    const sF = slowT(f);
    // ---------------- MAJOR
    { const M0 = at(MJ.x, MJ.z), MB = at(-15.45, 19.6), MW = at(-13.75, 20.55), o = { pos: M0, heading: hdgTo(M0, [BK.x, 0, BK.z]), body: crouch(0.8), fc: 0.2, life: 0.6 };
      if (f < 160) { o.look = f < 92 ? [-13.5, 2.5, 9] : birdPos(f); o.headLook = o.look; o.emo = "nervous"; }
      else if (f < T.wave0) { o.look = [YT.x, 3, YT.z]; o.headLook = o.look; o.emo = f > 280 ? "scared" : "nervous"; const ni = nearImpact(f, M0[0], M0[2], 12); if (ni > 0) { o.action = "duck"; o.aS = f - 4; } }
      else if (f < T.waveBack + 14) { const up = ramp(f, T.wave0, T.wave0 + 6) * (1 - ramp(f, T.waveBack, T.waveBack + 10)); o.body = crouch(0.85 - 0.75 * up);
        o.heading = hdgTo(M0, [28, 0, -22]); o.action = f < T.waveBack ? "wave" : "idle"; o.aS = T.wave0; o.prev = "idle"; o.pS = T.wave0 - 10;
        if (f >= T.waveBack) { o.arms = [[0.4, 1.6, 0.6], [0.5, 1.9, 0.5]]; } o.look = [28, 6, -22]; o.emo = f < T.waveBack - 4 ? "determined" : "worried"; o.faces = [[(T.waveBack - 4) / 30, "worried", { browAdd: [0.2, 0.2] }]]; }
      else if (f < T.lid - 20) { const k = ramp(f, T.waveBack + 14, T.lid - 24); o.pos = [lerp(M0[0], MB[0], k), lerp(M0[1], MB[1], k), lerp(M0[2], MB[2], k)]; o.body = crouch(0.7); o.action = k > 0.02 && k < 0.98 ? "walk" : "idle"; o.heading = hdgTo(M0, MB); o.look = [BK.x, basket.rimY, BK.z]; }
      else if (f < T.write0 - 6) { o.pos = MB; o.heading = hdgTo(MB, [BK.x, 0, BK.z + 2]); o.body = { ...crouch(0.55), leanF: 0.18 }; o.look = [BK.x, basket.rimY, BK.z]; o.headLook = o.look;
        if (f < T.lid + 2) { o.reach = [{ hand: "handA", target: [BK.x + 0.3, basket.rimY + 0.05, BK.z - 0.4], k: ramp(f, T.lid - 18, T.lid - 12), pole: [0.6, -0.6, -0.4] }]; o.emo = "strain"; }
        else if (f < T.send[0] - 4) { o.body = { ...crouch(0.55), leanF: -0.15 + 0.3 * ramp(f, T.lid + 8, T.lid + 26) }; o.emo = "surprised"; o.faces = [[(T.lid + 1) / 30, "surprised"], [(T.lid + 22) / 30, "happy"]]; }
        else if (f < T.emptyHand - 4) { let si = 0; for (const F of T.send.slice(0, 3)) if (f >= F - 6) si = F; o.action = "toss"; o.aS = si - 4; o.look = [BK.x + 2, 8, BK.z - 6]; o.emo = "determined"; }
        else if (f < T.straw) { o.arms = [[0.3, 0.3, 0.1], [2.0 + 0.04 * Math.sin(f * 0.2), 0.4, 0.9]]; o.look = [BK.x + 1, 9, BK.z - 4]; o.headLook = o.look; o.emo = "worried"; o.faces = [[T.emptyHand / 30, "sad", { mouthWob: 0.4 }]]; }
        else if (f < T.foot + 18) { o.body = { ...crouch(0.6), leanF: 0.24 }; o.look = basket.comp(7); o.headLook = o.look; o.emo = "worried"; }
        else { o.body = { ...crouch(0.45), leanF: 0.2 }; o.look = toA(cher.headG.getWorldPosition(V())); o.headLook = o.look; o.emo = "content"; o.blinks = [T.blink - 2]; o.faces = [[T.foot / 30, "curious"], [(T.blink + 4) / 30, "determined"]]; } }
      else if (f < T.flyUp + 30) { o.pos = MW; o.heading = hdgTo(MW, [WR.x, 0, WR.z]); o.body = { ...crouch(0.62), leanF: 0.15 }; o.emo = "determined";
        const pP = paperPen(f), hold = ramp(f, T.write0 - 4, T.write0 + 2) * (1 - ramp(f, T.jolt, T.jolt + 2)) + ramp(f, T.stopPencil + 4, T.stopPencil + 10) * (1 - ramp(f, T.write1, T.write1 + 4));
        o.look = [WR.x, boxTop, WR.z]; o.headLook = o.look;
        o.reach = [{ hand: "handA", target: [pP[0], pP[1] + 0.06, pP[2]], k: Math.max(hold, ramp(f, T.jolt + 2, T.jolt + 4) * 0.8 * (1 - ramp(f, T.stopPencil + 4, T.stopPencil + 8))), pole: [0.4, -0.7, -0.5] },
          { hand: "handB", target: f < T.jolt ? [WR.x - 0.38, boxTop + 0.05, WR.z + 0.2] : f < T.stopPencil + 6 ? pencilRest(f) : [WR.x - 0.25, boxTop + 0.06, WR.z + 0.05], k: ramp(f, T.write0, T.write0 + 6) * (1 - ramp(f, T.write1, T.write1 + 6)), pole: [-0.6, -0.6, -0.4] }];
        if (f >= T.jolt && f < T.jolt + 8) o.body = { ...o.body, leanF: 0.2, bodyY: -0.2 };
        if (f >= T.write1) { const bp = birdNow(f); o.reach = [{ hand: "handB", target: f < T.flyUp ? [bp[0], bp[1] - 0.2, bp[2]] : [bp[0], bp[1] - 0.2, bp[2]], k: ramp(f, T.finger - 12, T.finger - 4) * (1 - ramp(f, T.flyUp + 2, T.flyUp + 10)), pole: [-0.5, -0.7, -0.3] },
          { hand: "handA", target: f < T.capsule0 - 14 ? [WR.x + 0.5, boxTop + 0.14, WR.z - 0.32] : f < T.capsule0 + 8 ? [WR.x - 0.1, boxTop + 0.1, WR.z] : [bp[0] - 0.05, bp[1] - 0.12, bp[2] + 0.04], k: ramp(f, T.write1, T.write1 + 6) * (1 - ramp(f, T.click + 8, T.click + 16)), pole: [0.5, -0.6, -0.4] }];
          o.look = f < T.flyUp + 4 ? bp : flightPos(sF); o.headLook = o.look; o.emo = f < T.flyUp ? "content" : "worried"; if (f > T.flyUp) o.body = { ...crouch(0.4), leanF: -0.1 }; } }
      else { o.pos = MW; o.heading = hdgTo(MW, [-12, 0, 12]); const up = ramp(f, T.helmetUp + 10, T.pullOut + 10); o.body = crouch(0.8 * (1 - up)); o.emo = f < T.stopped ? "scared" : f < T.helmetUp ? "worried" : "happy";
        o.look = f < T.stopped ? [-10, 6, 14] : [YT.x, 2, YT.z]; if (f >= T.fireRidge && f < T.fireRidge + 30) { o.action = "duck"; o.aS = T.fireRidge; } if (f > T.column) o.look = [-6, 2, 24]; }
      put(P.major, f, o, cam); }
    // ---------------- RETTER + GESTUERZTER (hook pull, helmet gag, pull-out at the end)
    const R0 = at(-15.35, 17.95), G0 = at(-13.75, 17.45);
    { const g = P.gestuerzter, o = { pos: G0, heading: Math.PI, fc: 0.25, life: 0.7 };
      const fall = ramp(f, 3, 16) * (1 - ramp(f, T.pullOut, T.pullOut + 16));
      o.pos = [lerp(G0[0], G0[0] - 0.6, fall), G0[1], G0[2]]; o.body = f < 22 ? { leanF: -0.55 * fall, lean: 0.25 * fall, bodyY: -0.3 * fall } : crouch(0.9);
      if (f < 22) { o.action = "flail"; o.aS = 2; o.emo = "shocked"; o.faces = [[0, "stare"], [6 / 30, "shocked"]]; o.look = [-13, 3, 6]; }
      else if (f < 70) { o.emo = "surprised"; o.reach = [{ hand: "handA", target: add3(headW("gestuerzter"), [0.05, 0.42, 0.05]), k: ramp(f, 36, 44) * (1 - ramp(f, 60, 68)), pole: [0.6, -0.4, -0.5] }]; o.look = [BK.x, basket.rimY, BK.z]; o.headLook = [-13.8, 3.5, 17.5]; o.faces = [[40 / 30, "curious"]]; }
      else if (f < T.helmetUp - 10) { o.heading = hdgTo(G0, [BK.x, 0, BK.z]); o.look = f > 330 && f < 380 ? helmetPos(f) : [-12, 4, 8]; o.emo = f > 350 && f < 380 ? "happy" : "nervous";
        const ni = nearImpact(f, G0[0], G0[2], 12); if (ni > 0 || (f >= T.fireRidge && f < T.stopped)) { o.action = "duck"; o.aS = f - 3; }
        if (f >= T.helmetBack - 10 && f < 382) o.reach = [{ hand: "handA", target: f < 362 ? helmetPos(Math.max(f, T.helmetBack + 6)) : add3(headW("gestuerzter"), [0, 0.35, 0.05]), k: ramp(f, T.helmetBack - 8, T.helmetBack) * (1 - ramp(f, 374, 382)), pole: [0.6, -0.5, -0.4] }]; }
      else if (f < T.pullOut) { o.heading = Math.PI * 0.9; o.emo = "nervous"; o.look = [-13.5, 4, 10]; o.headLook = o.look; o.body = crouch(0.95);
        o.reach = [{ hand: "handA", target: add3(G0, [0.35, 1.9 + 0.9 * ramp(f, T.helmetUp - 8, T.helmetUp + 4), -0.35]), k: ramp(f, T.helmetUp - 12, T.helmetUp - 4), pole: [0.7, -0.4, -0.3] }];
        o.faces = [[(T.helmetUp + 22) / 30, "surprised"]]; }
      else { const up = ramp(f, T.pullOut, T.pullOut + 12); o.body = crouch(0.9 * (1 - up)); o.heading = hdgTo(G0, R0); o.emo = "happy"; o.look = headW("retter"); o.headLook = o.look;
        o.reach = [{ hand: "handB", target: hand("retter"), k: ramp(f, T.pullOut - 6, T.pullOut) * (1 - ramp(f, T.pullOut + 24, T.pullOut + 30)), pole: [-0.5, -0.6, -0.4] },
          { hand: "handA", target: add3(headW("gestuerzter"), [0.05, 0.42, 0.05]), k: bump(f, T.pullOut + 26, T.pullOut + 30, T.pullOut + 38, T.pullOut + 44), pole: [0.6, -0.4, -0.5] }]; }
      put(g, f, o, cam); }
    { const r = P.retter, o = { pos: R0, heading: hdgTo(R0, G0), fc: 0.25, life: 0.6, body: crouch(0.75) };
      if (f < 26) { o.body = { leanF: -0.35 * ramp(f, 2, 12), bodyY: -0.25 * ramp(f, 8, 24) }; o.emo = "determined"; o.reach = [{ hand: "handA", target: add3(toA(P.gestuerzter.anchor("head", V())), [0.25, -0.55, 0.1]), k: ramp(f, 0, 3) * (1 - ramp(f, 18, 24)), pole: [0.5, -0.6, -0.5] }]; o.look = headW("gestuerzter"); }
      else if (f < T.pullOut - 8) { o.look = [-12, 4, 9]; o.emo = "nervous"; const ni = nearImpact(f, R0[0], R0[2], 12); if (ni > 0 || (f >= T.fireRidge && f < T.stopped)) { o.action = "duck"; o.aS = f - 3; } if (f > T.helmetUp) { o.look = add3(G0, [0.35, 2.9, -0.35]); o.headLook = o.look; o.emo = "worried"; } }
      else { const up = ramp(f, T.pullOut + 4, T.pullOut + 22); o.body = crouch(0.85 * (1 - up)); o.emo = up > 0.6 ? "happy" : "nervous"; o.look = headW("gestuerzter"); o.headLook = o.look;
        o.reach = [{ hand: "handA", target: hand("gestuerzter", "handB"), k: ramp(f, T.pullOut - 6, T.pullOut) * (1 - ramp(f, T.pullOut + 24, T.pullOut + 30)), pole: [0.5, -0.6, -0.4] }]; }
      put(r, f, o, cam); }
    // ---------------- FUNKER + SPAEHER (no radio, the scout slides back; under the log at the shells)
    { const F0 = at(-12.65, 14.75), S0 = at(-12.3, 12.0), S1 = at(-12.55, 8.3), S2 = at(-12.45, 13.55);
      const fu = P.funker, s = P.spaeher, os = { pos: S0, heading: Math.PI, body: crouch(0.7), fc: 0.2, emo: "nervous", look: [-13, 4, 4] };
      if (f >= T.scoutUp && f < T.scoutBack + 18) { const up = ramp(f, T.scoutUp, T.scoutUp + 22), back = ramp(f, T.scoutBack - 2, T.scoutBack + 14), k = up * (1 - back);
        os.pos = [lerp(S0[0], S1[0], up) + (S2[0] - S0[0]) * back, 0, lerp(S0[2], S1[2], up) * (1 - back) + S2[2] * back]; os.pos[1] = gy(os.pos[0], os.pos[2]);
        os.body = { leanF: 0.3 * k - 0.4 * bump(f, T.scoutBack - 2, T.scoutBack + 2, T.scoutBack + 12, T.scoutBack + 16), bodyY: -0.2 }; os.action = up < 1 && back < 0.01 ? "walk" : back > 0 ? "flail" : "idle"; os.aS = T.scoutUp;
        os.emo = f < T.scoutUp + 20 ? "determined" : "shocked"; os.faces = [[(T.scoutUp + 20) / 30, "shocked"]]; os.look = [-12.8, 3.6, 3.6]; }
      else if (f >= T.scoutBack + 18) { os.pos = S2; os.heading = hdgTo(S2, [YT.x, 0, YT.z]); os.body = crouch(0.9); const ni = nearImpact(f, S2[0], S2[2], 12); if (ni > 0 || (f >= T.fireRidge && f < T.stopped)) { os.action = "duck"; os.aS = f - 3; } os.emo = "scared"; os.look = [-9, 5, 10]; }
      if (f >= T.helmetUp) { const up = ramp(f, T.helmetUp + 20, T.pullOut + 20); os.body = crouch(0.9 * (1 - up)); os.emo = up > 0.5 ? "happy" : "worried"; os.action = "idle"; }
      // V2 (ChatGPT 7): the expected next shell never comes. Reflex duck, eyes shut, wait, shoulders drop, one eye opens, looks up, rises, offers the funker a hand
      const Q = SIL; if (f >= Q.duck - 6 && f < T.helmetUp + 20) { const rel = ramp(f, Q.relax, Q.relax + 10), rise = ramp(f, Q.rise, Q.rise + 14);
        const reflex = ramp(f, Q.duck, Q.duck + 3); os.action = "idle"; os.body = { ...crouch(0.75 + 0.25 * reflex - 0.3 * rel - 0.35 * rise), nod: 0.3 * reflex * (1 - rel) };   // one continuous crouch (a "duck" clip runs out at T.stopped and pops him upright)
        os.heading = hdgTo(S2, [-11.3, 0, 11.3]); os.fc = 0.6;
        if (f < Q.relax) { os.emo = "wince"; os.eyes = "x"; } else if (f < Q.eye) { os.emo = "worried"; os.eyes = "half"; } else if (f < Q.rise) { os.emo = "surprised"; os.look = [-12.3, 6, 12]; os.headLook = os.look; } else { os.emo = "happy"; os.look = headW("funker"); os.headLook = os.look; }
        if (f >= Q.rise) { os.emo = "happy"; os.faces = [[Q.rise / 30, "happy", { mouthWob: 0.3 }]]; os.headLook = add3(headW("funker"), [0, 0.3, 0]); os.look = [-11.3, 0.5, 11.3]; os.arms = [[0.3, 0.3, 0.1], [0.5, 0.9, 0.4]]; } }
      put(s, f, os, cam);
      { const u = f - SIL.lastBoom; if (u > 0 && u < 40) { s.object.rotation.z += 0.09 * Math.exp(-u * 0.09) * Math.sin(u * 0.85); s.object.rotation.x += 0.05 * Math.exp(-u * 0.09) * Math.sin(u * 0.85 + 1); s.object.updateMatrixWorld(true); } }
      const of = { pos: F0, heading: Math.PI, body: crouch(0.75), fc: 0.3, emo: "worried", look: [-12.5, 4, 6] };
      if (f >= T.ringClose0 + 20 && f < T.scoutBack + 4) { of.body = crouch(0.35); of.arms = [[0.95, 1.2, 1.1], [0.95, 1.2, 1.1]]; of.heading = 0.4; of.emo = "worried"; of.look = null; of.fc = 0.6; of.faces = [[(T.ringClose0 + 22) / 30, "worried", { browAdd: [0.25, 0.25] }]]; }
      else if (f >= T.scoutBack + 4 && f < T.majorPull + 20) { of.heading = hdgTo(F0, toA(s.object.position)); of.body = crouch(0.55); of.emo = "scared"; of.look = headW("spaeher");
        of.reach = [{ hand: "handA", target: add3(toA(s.object.position), [0.1, 1.3, 0]), k: ramp(f, T.scoutBack + 6, T.scoutBack + 12) * (1 - ramp(f, T.scoutBack + 30, T.scoutBack + 38)), pole: [0.6, -0.5, -0.4] }];
        if (f >= T.majorPull - 10) { of.reach = [{ hand: "handA", target: add3(toA(s.object.position), [0.1, 1.2, 0]), k: ramp(f, T.majorPull - 10, T.majorPull - 4), pole: [0.6, -0.5, -0.4] }]; of.action = "duck"; of.aS = T.majorPull - 2; } }
      else if (f >= T.majorPull + 20) { of.heading = hdgTo(F0, [YT.x, 0, YT.z]); const ni = nearImpact(f, F0[0], F0[2], 12); if (ni > 0 || (f >= T.fireRidge && f < T.stopped)) { of.action = "duck"; of.aS = f - 3; } of.emo = "scared";
        if (f >= T.helmetUp) { const up = ramp(f, T.helmetUp + 26, T.pullOut + 26); of.body = crouch(0.75 * (1 - up)); of.emo = "happy"; of.action = "idle"; }
        if (f >= SIL.rise + 6 && f < T.helmetUp + 30) { of.action = "idle"; of.heading = hdgTo(F0, S2); of.look = headW("spaeher"); of.headLook = of.look; of.emo = "content"; of.body = crouch(0.75 - 0.3 * ramp(f, SIL.rise + 12, SIL.rise + 26));
          of.reach = [{ hand: "handB", target: hand("spaeher"), k: ramp(f, SIL.rise + 8, SIL.rise + 14), pole: [-0.5, -0.6, -0.4] }]; } }
      put(fu, f, of, cam); }
    // ---------------- BEDIENER at gun 0
    { const g0 = GUNS[0], yaw = Math.atan2(PK.x - g0.x, PK.z - g0.z), pos = at(g0.x - Math.sin(yaw) * 1.6 + Math.cos(yaw) * 1.25, g0.z - Math.cos(yaw) * 1.6 - Math.sin(yaw) * 1.25);
      let rec = 0; for (const F of FIRE) { const u = f - F; if (u >= 0 && u < 20) rec = Math.max(rec, Math.exp(-u * 0.22)); }
      put(P.bediener, f, { pos, heading: yaw + 0.3, body: { leanF: -0.25 * rec, bodyY: -0.1 * rec }, arms: rec > 0.05 ? [[2.4, 2.4, 0.2], [2.4, 2.4, 0.2]] : [[1.0, 0.5, 1.1], [0.4, 0.4, 0.3]], emo: rec > 0.1 ? "wince" : "determined", fc: 0.15, visible: f < 400 }, cam); }
    // ---------------- WART at the loft
    { const Wp = at(30.55, 24.45), o = { pos: Wp, heading: hdgTo(Wp, [LAND[0], 0, LAND[2]]), fc: 0.25, life: 0.6, emo: "neutral", visible: f >= 950 };
      if (f < T.landing - 34) { o.look = [10, 7, 20]; o.headLook = o.look; o.emo = "curious"; }
      else if (f < T.read) { o.look = birdNow(f); o.headLook = o.look; o.emo = "surprised"; o.reach = [{ hand: "handA", target: add3(LAND, [-0.15, 0.22, 0.16]), k: ramp(f, T.landing - 30, T.landing - 22), pole: [0.5, -0.6, -0.4] }, { hand: "handB", target: add3(LAND, [-0.15, 0.22, -0.16]), k: ramp(f, T.landing - 28, T.landing - 20), pole: [-0.5, -0.6, -0.4] }]; }
      else if (f < 1300) { o.heading = hdgTo(Wp, [20, 0, 22]); o.arms = [[0.3, 0.3, 0.2], [0.75, 1.45 + 0.03 * Math.sin(f * 0.3), 1.05]]; o.look = toA(note.position); o.headLook = o.look; o.emo = "determined";
        if (f > T.read + 8) { o.look = [0, 6, 18]; o.headLook = o.look; o.emo = "shocked"; o.faces = [[(T.read + 8) / 30, "shocked"]]; } }
      else { o.pos = at(30.6, 24.4); o.heading = hdgTo(o.pos, [33.4, 0, 26.9]); o.reach = [{ hand: "handA", target: [30.95, gy(30.6, 24.4) + 1.42, 24.75], k: 1, pole: [0.5, -0.7, -0.4] }]; o.look = f < T.tilt2 - 10 ? birdNow(f) : null; o.emo = "content"; o.fc = 0.5; o.faces = [[(T.tilt2 - 10) / 30, "happy"]]; }
      put(P.wart, f, o, cam); }
    // ---------------- helmet gag
    { const hd0 = P.gestuerzter.inner.userData.head; hd0.updateWorldMatrix(true, false); helmet.scale.setScalar(1.22 * 1.18 * hd0.getWorldScale(V()).x); const hp = helmetPos(f), hq = helmetRot(f); helmet.position.set(hp[0], hp[1], hp[2]); helmet.rotation.set(hq[0], hq[1], hq[2]); helmet.visible = true;
      if (f < T.helmetOff || (f >= 382 && f < T.helmetUp - 12) || f >= T.pullOut + 40) { const hd = P.gestuerzter.inner.userData.head; hd.updateWorldMatrix(true, false); helmet.position.copy(hd.localToWorld(V(0, 0.34, 0))); helmet.quaternion.copy(hd.getWorldQuaternion(new THREE.Quaternion())); } }
    rifle.visible = f >= T.helmetUp - 12 && f < T.pullOut; if (rifle.visible) { const h = hand("gestuerzter"); rifle.position.set(h[0], h[1] - 0.5, h[2]); rifle.rotation.set(0, 0, 0); }
    leafOnHelm.visible = f >= T.helmetUp && f < T.pullOut + 40; if (leafOnHelm.visible) { const u = ramp(f, T.helmetUp, T.helmetUp + 14), hp = toA(helmet.position); leafOnHelm.position.set(hp[0] + (1 - u) * 0.6 + 0.08 * Math.sin(f * 0.4) * (1 - u), hp[1] + 0.3 + (1 - u) * 2.2, hp[2] + 0.05); leafOnHelm.rotation.set(-Math.PI / 2 + (1 - u) * Math.sin(f * 0.3), f * 0.02 * (1 - u), 0.2); }
    // ---------------- basket, lid, straw, flock
    { const lidA = f < T.lid ? -0.32 - 0.05 * Math.sin(f * 1.7) * bump(f, T.lid - 18, T.lid - 16, T.lid - 4, T.lid) : -lerp(0.32, 1.95, spr((f - T.lid) / 30, 0.38));
      basket.lid.rotation.z = f >= END - 4 ? 0.32 : -lidA;
      basket.straw.rotation.y = 0.15 * Math.sin(f * 0.9) * bump(f, T.straw, T.straw + 4, T.foot - 6, T.foot); }
    FLOCK.forEach((q, i) => { const c = basket.comp(i), F = i < 3 ? T.send[0] + i * 2 : i < 6 ? T.send[1] + (i - 3) * 2 : T.send[2];
      if (f < T.lid || f > F + 70 || f >= END - 4) { q.set({ visible: f < T.lid && f > 0 ? false : false, pos: c }); return; }
      const u = f - F, pop = spr((f - T.lid - i * 1.5) / 30, 0.45);
      if (u < 0) { q.set({ pos: [c[0], c[1] - 0.25 + 0.3 * pop, c[2]], yaw: 0.6 * Math.sin(i * 2 + f * 0.05) + (i % 2 ? 0.4 : -0.4), fold: 1, headTilt: 0.3 * Math.sin(f * 0.13 + i), headYaw: 0.4 * Math.sin(f * 0.07 + i * 1.3), neckFwd: 0.01 * Math.sin(f * 0.4 + i) }); return; }
      const k = Math.pow(cl(u / 60), 1.6), dir = [1.5 + hash(i) * 3, 10 + hash(i + 3) * 4, -5 - hash(i + 7) * 5];
      q.set({ pos: [c[0] + dir[0] * k, c[1] + 0.05 + dir[1] * k + 0.4 * cl(u / 6), c[2] + dir[2] * k], yaw: Math.atan2(dir[0], dir[2]), pitch: -0.5, fold: 1 - cl(u / 4), flap: u * 1.15 + i, amp: 1.0, tuck: cl(u / 8), spread: 0.6 }); });
    // ---------------- Cher Ami
    cherAct(f, sF);
    // ---------------- paper, pencil, note
    { const vis = f >= T.write0 - 30 && f < T.capsule0 + 2; paper.m.visible = vis; if (vis) { paper.m.position.set(WR.x + 0.05, boxTop + 0.012, WR.z); const n = Math.floor(paper.total * writeK(f)); paper.draw(n, f >= T.jolt); }
      const rv = f >= T.capsule0 - 10 && f < T.click; paper.roll.visible = rv; if (rv) { const bp = birdNow(f), k = ramp(f, T.capsule0, T.click - 6), a = [WR.x, boxTop + 0.04, WR.z]; paper.roll.position.set(lerp(a[0], bp[0] - 0.08, k), lerp(a[1], bp[1] - 0.12, k), lerp(a[2], bp[2], k)); paper.roll.scale.setScalar(1 - 0.6 * k); paper.m.scale.set(1, 1, 1); }
      if (f >= T.capsule0 - 12 && f < T.capsule0 + 2) paper.m.scale.set(1, 1 - 0.95 * ramp(f, T.capsule0 - 12, T.capsule0), 1); else paper.m.scale.set(1, 1, 1);
      pencil.visible = f >= T.write0 - 20 && f < T.write1 + 30; if (pencil.visible) { if (f >= T.jolt && f < T.stopPencil + 6) { const r = pencilRest(f); pencil.position.set(r[0], r[1] + 0.02, r[2]); pencil.rotation.set(0, 0.3, Math.PI / 2 + (f - T.jolt) * 0.5); }
        else if (f >= T.write1) { pencil.position.set(WR.x + 0.4, boxTop + 0.03, WR.z - 0.25); pencil.rotation.set(0, 0.8, Math.PI / 2); }
        else { const h = hand("major"); pencil.position.set(h[0], h[1] + 0.12, h[2]); pencil.rotation.set(0.35, 0, -0.35); } }
      note.visible = f >= T.read - 4 && f < 1300; if (note.visible) { const h = hand("wart"); note.position.set(h[0], h[1] + 0.14, h[2] + 0.02); note.rotation.set(-0.3, P.wart.object.rotation.y, 0); } }
    // ---------------- feathers, branch leaves, shadow decal
    feathers.forEach((m, i) => { const u = sF - T.hit; m.visible = u >= 0 && f < T.hit + 110; if (!m.visible) return; const b = chestAt();
      m.position.set(b[0] + (i - 2) * 0.1 * Math.min(u, 40) / 10 - 0.008 * u, b[1] + 0.05 * Math.min(u, 6) - 0.01 * u - 0.04 * i + 0.03 * Math.sin(u * 0.3 + i), b[2] + 0.025 * Math.min(u, 30) * ((i % 3) - 1)); m.rotation.set(Math.sin(u * 0.25 + i) * 0.8, u * 0.08 + i, Math.cos(u * 0.2 + i) * 0.6); });
    { const u = sF - T.hit, on = u >= 0 && u < 9; hitPuff.visible = on; if (on) { const b = chestAt(); hitPuff.position.set(b[0], b[1], b[2]); hitPuff.scale.setScalar(0.07 + 0.025 * u); hitPuff.material.opacity = 0.7 * (1 - u / 9); } }
    { const u = f - (T.branch + 6); twig.rotation.set(0.25 * Math.exp(-Math.max(0, u) * 0.12) * Math.sin(Math.max(0, u) * 0.9) * (u > 0 ? 1 : 0), 0, 0.15 * Math.exp(-Math.max(0, u) * 0.12) * Math.sin(Math.max(0, u) * 1.1) * (u > 0 ? 1 : 0)); }
    { const on = f >= T.wings0 + 6 && f < T.landing - 2, b = flightPos(sF); shadow.visible = on; if (on) { const wallX = (A.loftWallX ?? LOFT.x - LOFT.wx / 2) - 0.04, sx = b[0] + (b[1] - 0.3) * 0.45, sz = b[2] + (b[1] - 0.3) * 0.12;
        if (sx < wallX) { shadow.position.set(sx, WALK.y + 0.2, sz); shadow.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); const s = 1 + 0.08 * (b[1] - 0.3); shadow.scale.set(s, s, 1); }
        else { shadow.position.set(wallX, b[1] - (b[1] - 0.3) * 0.1 + (sx - wallX) * 0.5, sz); shadow.rotation.set(0, -Math.PI / 2, 0); shadow.scale.set(1, 1, 1); }
        shadow.material.opacity = 0.55 * ramp(f, T.wings0 + 6, T.wings0 + 26); } }
  };
  // ---- pencil position on the paper while writing (pure)
  const writeK = (f) => { const a = T.write0, j = T.jolt, s = T.stopPencil + 8, b = T.write1; const n1 = 0.42; if (f < a) return 0; if (f < j) return n1 * (f - a) / (j - a); if (f < s) return n1; return n1 + (1 - n1) * cl((f - s) / (b - s - 6)); };
  const paperPen = (f) => { const k = writeK(f), N = paper.total, n = Math.floor(N * k); let line = 0, c = n; for (const L of NOTE) { if (c <= L.length) break; c -= L.length; line++; } line = Math.min(line, 3);
    const u = c / Math.max(1, NOTE[line].length), px = -0.48 + 0.06 + 0.8 * u * (line === 3 ? 0.9 : 1), pz = -0.36 + (100 + line * 64 + (line === 3 ? 30 : 0)) / 480 * 0.72;
    return [WR.x + 0.05 + px, boxTop + 0.02 + 0.015 * Math.abs(Math.sin(f * 1.3)), WR.z + pz]; };
  const pencilRest = (f) => { const u = cl((f - T.jolt) / (T.stopPencil - T.jolt)); return [WR.x - 0.05 - 0.35 * u, boxTop + 0.03, WR.z + 0.1 + 0.12 * u]; };
  // ---- helmet path (pure): head -> arc -> basket rim (wobble) -> rolls to the hand -> head ... rifle tip ... head
  const RIM = [BK.x - 0.5, basket.rimY + 0.1, BK.z - 0.2];
  function helmetPos(f) {
    const G0 = at(-13.75, 17.45);
    if (f < T.helmetOff) return add3(G0, [0, 2.45, 0]);
    if (f < T.helmetLand) { const u = (f - T.helmetOff) / (T.helmetLand - T.helmetOff), a = add3(G0, [-0.3, 2.45, 0]); return [lerp(a[0], RIM[0], u), lerp(a[1], RIM[1], u) + 1.4 * Math.sin(Math.PI * u), lerp(a[2], RIM[2], u)]; }
    if (f < T.helmetBack - 6) return RIM;
    if (f < 362) { const u = cl((f - T.helmetBack + 6) / 22), b = add3(G0, [0.45, 0.55, 0.35]); return [lerp(RIM[0], b[0], u), lerp(RIM[1], gy(b[0], b[2]) + 0.25, sm(u * 1.6)) + (u > 0.6 ? lerp(0, b[1] - gy(b[0], b[2]) - 0.25, (u - 0.6) / 0.4) : 0), lerp(RIM[2], b[2], u)]; }
    if (f >= T.helmetUp - 12 && f < T.pullOut + 40) { if (f < T.pullOut) { const h = hand("gestuerzter"); return [h[0], h[1] + 1.32, h[2]]; } const u = ramp(f, T.pullOut, T.pullOut + 36); return add3(G0, [0.3, 0.9 + 1.4 * u, 0]); }
    return add3(G0, [0, 2.0, 0]);
  }
  function helmetRot(f) {
    if (f >= T.helmetOff && f < T.helmetLand) { const u = f - T.helmetOff; return [u * 0.45, u * 0.3, u * 0.2]; }
    if (f >= T.helmetLand && f < T.helmetBack - 6) { const u = f - T.helmetLand, dec = Math.exp(-u * 0.05), wob = u < T.helmetSpinEnd - T.helmetLand ? 1 : 0; return [0.35 * dec * Math.cos(u * 0.8) * wob + 0.12, u * 0.25 * dec * wob + 2.0, 0.35 * dec * Math.sin(u * 0.8) * wob]; }
    if (f >= T.helmetBack - 6 && f < 362) { const u = f - T.helmetBack + 6; return [0, 2.0, u * 0.35]; }
    return [0, 0, 0];
  }
  // ---- Cher Ami (pure function of f)
  const birdNow = (f) => birdPos(f);
  function cherAct(f, sF) {
    const o = { capsule: f >= T.capsule0 + 14, capOpen: bump(f, T.capsule0 + 14, T.capsule0 + 18, T.click - 6, T.click), bandage: f >= 1300, visible: true, fold: 1, breathe: 0.02 * Math.sin(f * 0.21) };
    if (f < 200) { const c = basket.comp(7), up = ramp(f, T.birdRise0, T.birdRise1);
      // V2 hook: head + eye above the rim from frame 0, jerky pigeon head turns at once, then rises fully
      o.pos = [c[0], c[1] - 0.32 + 0.5 * (0.75 + 0.25 * up), c[2] + 0.02]; o.yaw = -0.55 + 0.25 * up; o.neckFwd = 0.03 * up; o.headTilt = 0.42 * bump(f, T.tilt1, T.tilt1 + 6, T.tilt1 + 30, T.tilt1 + 40);
      o.headYaw = f < 34 ? [0.0, 0.45, 0.45, -0.35, -0.35, 0.2][Math.min(5, Math.floor(f / 6))] : 0.25 * Math.sin(f * 0.05);
      o.blink = (f > 112 && f < 116) || (f >= 9 && f < 12) ? 1 : 0; o.visible = f < 168; }
    else if (f < T.lid) { o.visible = false; }
    else if (f < T.foot) { const c = basket.comp(7), pop = spr((f - T.lid) / 30, 0.45), duck = ramp(f, T.send[0] - 4, T.send[0] + 4) * (1 - ramp(f, T.straw - 6, T.straw + 8)), peek = ramp(f, T.straw + 8, T.foot - 4);
      o.pos = [c[0], c[1] - 0.25 + 0.3 * pop - 0.3 * duck + 0.1 * peek, c[2]]; o.yaw = -0.4; o.headYaw = 0.5 * Math.sin(f * 0.06); o.headTilt = 0.25 * peek; }
    else if (f < T.hop) { const c = basket.comp(7), k = ramp(f, T.foot, T.foot + 14), h = Math.sin(Math.PI * k) * 0.18;
      o.pos = [lerp(c[0], BIRD_REST.rim[0], k), lerp(c[1] - 0.1, BIRD_REST.rim[1], k) + h, lerp(c[2], BIRD_REST.rim[2], k)];
      o.yaw = lerp(-0.4, -2.78, ramp(f, T.foot + 6, 575)); o.headTilt = 0.38 * bump(f, 580, 590, 612, 622); o.headPitch = -0.15; o.blink = f >= T.blink + 3 && f < T.blink + 8 ? 1 : 0;
      o.fold = 1 - 0.6 * bump(f, T.foot, T.foot + 2, T.foot + 10, T.foot + 14); o.amp = 0.5; o.flap = f * 0.9; o.neckFwd = 0.02 * Math.sin(f * 0.12);
      if (f > 622) { o.yaw = -2.78 - 1.9 * ramp(f, 640, 660); o.headYaw = 0.3 * Math.sin(f * 0.07); } }
    else if (f < T.finger) { const k = ramp(f, T.hop, T.hop + 10), h = Math.sin(Math.PI * k) * 0.3, to = [WR.x - 0.55, boxTop + 0.2, WR.z - 0.42];
      o.pos = [lerp(BIRD_REST.rim[0], to[0], k), lerp(BIRD_REST.rim[1], to[1], k) + h, lerp(BIRD_REST.rim[2], to[2], k)]; o.yaw = Math.PI - 0.6; o.fold = 1 - 0.7 * bump(f, T.hop, T.hop + 2, T.hop + 8, T.hop + 11); o.flap = f; o.headTilt = 0.2; }
    else if (f < T.flyUp) { const h = hand("major", "handB"), k = ramp(f, T.finger, T.finger + 5), from = [WR.x - 0.55, boxTop + 0.2, WR.z - 0.42];
      o.pos = [lerp(from[0], h[0], k), lerp(from[1], h[1] + 0.2, k) + 0.08 * Math.sin(Math.PI * k), lerp(from[2], h[2], k)]; o.yaw = Math.PI - 0.6 + 0.2 * k; o.headTilt = 0.2 * Math.sin(f * 0.1); o.headPitch = -0.1; }
    else if (f < T.landing) { const g = sF, p = flightPos(g), q = flightPos(g + 1.5), pq = flightPos(g - 1.5), v = [q[0] - pq[0], q[1] - pq[1], q[2] - pq[2]], hv = Math.hypot(v[0], v[2]) || 1e-3;
      const take = ramp(f, T.flyUp, T.flyUp + 6), h = hand("major", "handB"); o.pos = take < 1 ? [lerp(h[0], p[0], take), lerp(h[1] + 0.2, p[1], take), lerp(h[2], p[2], take)] : p;
      const turn = Math.atan2(v[0], v[2]) - Math.atan2(pq[0] - flightPos(g - 4)[0], pq[2] - flightPos(g - 4)[2]);
      o.yaw = Math.atan2(v[0], v[2]); o.pitch = -Math.atan2(v[1], hv) * 0.8; o.roll = cl(-turn * 4, -0.5, 0.5) * (1 - 0.75 * bump(f, T.fireRidge, T.fireRidge + 8, T.legHang + 30, T.legHang + 50)); o.fold = 1 - ramp(f, T.flyUp - 2, T.flyUp + 3); o.tuck = ramp(f, T.flyUp + 4, T.flyUp + 12);
      // wingbeat: 3.4 Hz, hit = beat breaks off (wings half folded, roll), slow recovery, strong beats at the branch, glide V over the walkway, landing flare
      const hitK = bump(sF, T.hit, T.hit + 1, T.hit + 16, T.hit + 34), glide = bump(f, T.wings0 + 24, T.wings0 + 34, K.home - 26, K.home - 14), land = ramp(f, T.landing - 22, T.landing - 6);
      o.flap = g * 0.72 * (1 + 0.5 * bump(f, T.branch - 22, T.branch - 14, T.branch + 4, T.branch + 12)) + 0.6 * hash(Math.floor(g / 9)) * hitK;
      o.amp = lerp(0.95, 0.25, hitK) * (1 - glide) + 0.25 * land; o.fold = Math.max(o.fold, 0.45 * hitK); o.dih = 0.12 + 0.28 * glide; o.sweep = 0.38 * glide;
      o.roll += -0.3 * hitK + 0.05 * Math.sin(g * 0.3); o.pitch += 0.35 * hitK - 0.5 * land; o.spread = 0.3 + 0.7 * land + 0.4 * hitK; o.tailUp = -0.2 * land;
      o.hang = ramp(sF, T.hit + 2, T.hit + 10); o.swing = 0.25 + 0.55 * Math.sin((sF - T.hit) * 0.21) * Math.exp(-Math.max(0, sF - T.legHang - 50) * 0.01) + 0.25 * Math.sin(o.flap) * (1 - glide);
      if (land > 0) o.tuck = 1 - land; o.headPitch = 0.3 * hitK; o.neckFwd = 0.02;
      // V2 (ChatGPT 1+3): eye squeezes shut, head pulls in, ONE beat missing (wings frozen high), body drops; then uneven heavy beats until the branch
      const shut = bump(f, T.hit + 3, T.hit + 5, T.hit + 22, T.hit + 40), miss = bump(f, T.hit + 7, T.hit + 9, T.hit + 17, T.hit + 20), strug = bump(f, T.hit + 18, T.hit + 26, T.branch - 4, T.branch + 6);
      o.blink = Math.max(shut, 0.55 * bump(f, T.hit + 40, T.hit + 44, T.branch - 26, T.branch - 18));
      o.neckFwd = 0.02 - 0.05 * shut; o.headPitch = 0.3 * hitK + 0.35 * shut - 0.35 * ramp(f, T.branch - 24, T.branch - 10) * (1 - ramp(f, T.branch + 20, T.branch + 40));
      if (miss > 0) { o.flap = lerp(o.flap, Math.PI / 2, miss); o.amp = lerp(o.amp, 0.7, miss); o.fold = Math.min(o.fold, 0.2); o.roll -= 0.2 * miss; o.pitch += 0.4 * miss; }
      if (strug > 0) { const beat = (Math.sin(f * 0.55) + 0.6 * Math.sin(f * 0.23 + 1)) ; o.amp = lerp(o.amp, 0.75 + 0.25 * beat, strug); o.roll += 0.18 * strug * Math.sin(f * 0.19); }
      { const legShot = bump(f, T.legHang - 18, T.legHang - 14, T.legHang + 22, T.legHang + 26); if (legShot > 0) o.amp = lerp(o.amp, 0.32, legShot); }
      o.roll = cl(o.roll, -0.6, 0.6); o.pitch = cl(o.pitch, -0.55, 0.55); }
    else if (f < 1330) { const h1 = hand("wart"), h2 = hand("wart", "handB"), k = ramp(f, T.landing, T.landing + 4), mid = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2 + 0.12, (h1[2] + h2[2]) / 2];
      o.pos = [lerp(LAND[0], mid[0], k), lerp(LAND[1] + 0.2, mid[1], k), lerp(LAND[2], mid[2], k)]; o.yaw = -Math.PI / 2 + 0.3; o.hang = 0.6; o.swing = 0.2; o.fold = 1 - 0.8 * bump(f, T.landing, T.landing + 1, T.landing + 4, T.landing + 8); o.amp = 0.7; o.flap = f * 1.2; o.visible = true;
      if (f >= T.read - 8) { const kb = ramp(f, T.read - 8, T.read), bd = [LAND[0] + 0.05, LAND[1] + 0.2, LAND[2] + 0.15]; o.pos = [lerp(o.pos[0], bd[0], kb), lerp(o.pos[1], bd[1], kb) + 0.15 * Math.sin(Math.PI * kb), lerp(o.pos[2], bd[2], kb)]; o.hang = 0.6 * (1 - kb) + 0.35 * kb; o.headTilt = 0.3 * Math.sin(f * 0.05); o.blink = (f % 70) < 4 ? 1 : 0; }
      o.capsule = f < T.read - 4; }
    else { const h = hand("wart"); o.pos = [h[0], h[1] + 0.2, h[2]]; o.yaw = P.wart.object.rotation.y + 0.9; o.capsule = false; o.hang = 0.15; o.swing = 0.1;
      o.headTilt = 0.42 * bump(f, T.tilt2, T.tilt2 + 6, T.tilt2 + 30, T.tilt2 + 40); o.headYaw = -0.35 + 0.3 * ramp(f, T.tilt2 - 20, T.tilt2); o.blink = f > T.tilt2 + 44 && f < T.tilt2 + 49 ? 1 : 0;
      const wipe = ramp(f, T.wipe, END - 2); o.fold = 1 - wipe; o.amp = 0.2; o.flap = 1.2; o.dih = 0.5 * wipe; }
    cher.set(o);
  }
  const headFn = (n, f) => (n === "cher" ? birdPos(f) : headW(n));
  return { P, act, props: { basket, paper, helmet, pencil, rifle, note, feathers, twig, shadow, log, WRbox }, bird: birdPos, flight: flightPos, head: headFn, reach: REACHLOG, boxTop, LAND };
}
