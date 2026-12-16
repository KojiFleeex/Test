// catscast.js - CAST + ACTING for "Why Ships Carried Cats" (shorts/cats/REGIE.md, contract stories/cats_layout.js).
// makeCatsCast(scene, W) -> { P, act(f, t, {cam}), props, where(name, f), head(name, f), ropeHands(f), reach }   f = VOICE frame.
// Figures: cat, simon (own cat model: bean head + ears + tail on a round base), blau/hinter/matrose3/ausguck/kapitaen/koch (StickPuppet,
// dressed), knickohr/ratte2/ratte3/grauratte (own rat model). All acting is a pure function of f. Helpers (kf, arc IK reachArm, costume)
// are copied from dazzlecast.js, not imported. W may be minimal: W.anchors = { deckY, plankTop, plankBottom, holdFloorY, shelf, holeIn,
// holeOut, barrel[], cookieAt(f), bowlAt(f), holdRope, notch, splash(f), rollBarrel(f) }, W.hold.cookHand(f); every one has a fallback.
import * as THREE from "three";
import { StickPuppet, hash, spr } from "./stick3d.js";
import * as PR from "./props.js";
import { K, KE, END, QUAY, SHIP, PLANK, BED, ROPE, ROPE_COIL, HOLD, HOLE_IN, HOLE_OUT, BARRELS, SHELF, AMETHYST, HONOUR, GAP } from "./stories/cats_layout.js";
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
function dress(p, L) {
  const U = p.inner.userData, body = U.body, head = U.head, c = p.costume = { L };
  const tex = L.stripes ? stripeTex(L.stripes[0], L.stripes[1], 9) : null;
  if (L.coat) c.coat = lathe(body, LATHE[L.coatKind || "tunic"], M(L.coat, 0.78, 0, { side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) }), { ink: 1.13 });
  if (L.apron) c.apron = lathe(body, LATHE.apron, M(L.apron, 0.72, 0, { side: THREE.DoubleSide }), { phi: 1.15, ink: 1.07 });
  if (L.sleeves) addSleeves(p, L.sleeves[0], L.sleeves[1], tex && L.stripes ? null : null);
  if (L.hat) c.hat = addHat(head, L.hat, L.hatCol || "#f2f0ea", L.band);
  if (L.collar) U.scarf[0].material = M(L.collar, 0.7);
  if (L.base) U.base.children[0].material = M(L.base, 0.3, 0.05);
  if (L.noTail) U.scarf[1].visible = false;
  PR.shadowAll(p.inner); return p;
}
const LOOKS = {
  blau:      { accent: "#2a5aa8", coat: "#f0eee6", coatKind: "tunic", sleeves: ["#f0eee6", 3], hat: "cap", hatCol: "#f2f0ea", band: "#2a5aa8", base: "#7a5a3a", seed: 3, height: 2.4 },
  hinter:    { accent: "#b83a32", coat: "#ffffff", coatKind: "tunic", stripes: ["#f2efe6", "#c23a34"], sleeves: ["#e8e0d4", 3], hat: "beanie", hatCol: "#3a4a6a", band: "#c9a23a", base: "#6a4a30", seed: 5, height: 2.45 },
  matrose3:  { accent: "#4f8a4a", coat: "#a8845a", coatKind: "tunic", sleeves: ["#a8845a", 3], hat: "cap", hatCol: "#d8c9a0", band: "#4f8a4a", base: "#7a5a3a", seed: 7, height: 2.35 },
  ausguck:   { accent: "#d8a82a", coat: "#d9d2c0", coatKind: "tunic", sleeves: ["#d9d2c0", 3], hat: "beanie", hatCol: "#b84a2a", band: "#d8a82a", base: "#6a4a30", seed: 9, height: 2.3 },
  kapitaen:  { accent: "#c9a23a", coat: "#26324f", coatKind: "jacket", sleeves: ["#26324f", 4], hat: "captain", hatCol: "#1c2540", band: "#d9a948", collar: "#f4efe4", base: "#3a3a4a", seed: 11, height: 2.6, noTail: true },
  koch:      { accent: "#e8e4d8", coat: "#f6f3ec", coatKind: "tunic", apron: "#ffffff", sleeves: ["#f6f3ec", 3], hat: "cook", hatCol: "#ffffff", base: "#8a6a40", seed: 13, height: 2.35 },
};
const HUMANS = Object.keys(LOOKS);

// ================================================================ cat model (cat + simon): bean head + ears, round base narrower than the head
function makeCatFig({ fur, head = fur, belly = null, bellyCol = "#f6e8d0", ear = "#f0a0a0", H = 1.0, base = "#8a5a30" }) {
  const g = new THREE.Group(), pivot = new THREE.Group(), PY = 0.62; pivot.position.y = PY; g.add(pivot);
  const baseG = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.37, 0.12, 40), M(base, 0.3, 0.05)); baseG.position.y = 0.06; g.add(baseG);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 8, 40), M("#e0b050", 0.3, 1)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; g.add(rim);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.0, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  const furM = M(fur, 0.8), headM = M(head, 0.7);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 18), furM); torso.position.y = -0.14; pivot.add(torso);
  const tInk = new THREE.Mesh(torso.geometry, INKM); tInk.scale.setScalar(1.06); torso.add(tInk);
  let bel = null; if (belly) { bel = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), M(bellyCol, 0.8)); bel.scale.set(0.95, 1.05, 0.5); bel.position.set(0, -0.12, 0.34); pivot.add(bel); }
  const hd = new THREE.Group(); pivot.add(hd);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 18), headM); sk.scale.set(1.05, 0.95, 0.95); hd.add(sk);
  const sInk = new THREE.Mesh(sk.geometry, INKM); sInk.scale.set(1.07, 1.07, 1.07); sk.add(sInk);
  const earsG = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.25, 0.3, -0.02); hd.add(e);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 3), furM); c.position.y = 0.18; c.scale.z = 0.5; e.add(c); const ci = new THREE.Mesh(c.geometry, INKM); ci.scale.set(1.18, 1.1, 1.3); c.add(ci);
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 3), M(ear, 0.7)); inn.position.set(0, 0.15, 0.055); inn.scale.z = 0.3; e.add(inn); e.rotation.z = -s * 0.32; return { e, s }; });
  const muz = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), M(belly ? bellyCol : "#f6e8d0", 0.75)); muz.scale.set(1.2, 0.8, 0.8); muz.position.set(0, -0.12, 0.31); hd.add(muz);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M("#e87a86", 0.5)); nose.scale.set(1.2, 0.8, 0.8); nose.position.set(0, -0.06, 0.4); hd.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: "#121010" })); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.12, 0.4); hd.add(mouth);
  const blk = new THREE.MeshBasicMaterial({ color: "#121010" }), wht = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.15, 0.06, 0.34); e.rotation.y = s * 0.38; hd.add(e);
    const open = new THREE.Group(); e.add(open); const wh = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), wht); open.add(wh);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 6, 28), blk); rr.position.z = 0.004; open.add(rr);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), blk); pu.position.z = 0.008; open.add(pu); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.014, 8), wht); gl.position.set(0.016, 0.016, 0.002); pu.add(gl);
    const sl = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 14, Math.PI), blk); sl.rotation.z = Math.PI; sl.position.set(0, 0.015, 0.008); e.add(sl);   // closed: smile-shaped arc
    const lidTop = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), headM); lidTop.position.set(0, 0.055, 0.012); open.add(lidTop);   // half-lid: skin plane over the upper half
    return { s, e, open, pu, sl, lidTop, wh }; });
  const paws = [-1, 1].map((s) => { const sp = new THREE.Group(); sp.position.set(s * 0.22, -0.02, 0.26); pivot.add(sp);
    const L = 0.34, seg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, L, 10), furM); seg.position.y = -L / 2; sp.add(seg);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), belly ? M(bellyCol, 0.8) : furM); ball.position.y = -L; sp.add(ball);
    const bi = new THREE.Mesh(ball.geometry, INKM); bi.scale.setScalar(1.13); ball.add(bi); const si = new THREE.Mesh(seg.geometry, INKM); si.scale.set(1.14, 1.02, 1.14); seg.add(si);
    return { s, sp, seg, ball, L }; });
  const NT = 7, TL = 0.16, tailLinks = []; { const tb = new THREE.Group(); tb.position.set(0, -0.3, -0.34); pivot.add(tb); let par = tb;
    for (let k = 0; k < NT; k++) { const l = new THREE.Group(); if (k) l.position.y = TL; par.add(l); const r = 0.07 - 0.004 * k, c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, TL, 8), furM); c.position.y = TL / 2; l.add(c);
      const j = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), furM); l.add(j); const ji = new THREE.Mesh(j.geometry, INKM); ji.scale.setScalar(1.18); j.add(ji); tailLinks.push(l); par = l; } tailLinks.root = tb; }
  PR.shadowAll(g); [tInk, sInk].forEach((o) => (o.castShadow = false));
  const headPos = (post) => [0, lerp(0.14, 0.55, post), lerp(0.46, 0.04, post)];   // head centre in the pivot frame
  const api = { g, pivot, hd, eyes, earsG, paws, tailLinks, torso, bel, headPos, PY, baseMesh: baseG, mouth };
  /** s: post 0 curled .. 1 sitting, roll, flip 0-1 (on its back), breath, nod, yaw, tilt, ears [{tw, sw}, {tw, sw}], eyeOpen [l, r] 0-1, pupil [x, y], paw [[dx,dy,dz,len]|null x2], tail {amp, rate, lift, curl, ph}, crouch, mouthOpen */
  api.set = (s, f) => {
    const post = s.post ?? 1, flip = s.flip || 0, cr = s.crouch || 0, br = 1 + 0.045 * (s.breath || 0);
    pivot.rotation.set(-1.5 * flip + (s.lean || 0), 0, (s.roll || 0)); pivot.position.y = PY + 0.02 - 0.26 * flip - 0.1 * cr; pivot.position.z = -0.18 * flip;
    const pe = Math.max(post, flip);
    torso.scale.set(lerp(1.16, 1.0, post) * br, lerp(lerp(0.66, 1.08, post) * (1 - 0.18 * cr), 1.0, flip) * br, lerp(lerp(1.0, 0.92, post), 0.66, flip)); torso.position.y = lerp(-0.2, -0.14, post);
    if (bel) { bel.visible = post > 0.3 || flip > 0.3; bel.position.y = -0.12 - 0.1 * (1 - post) * (1 - flip); }
    const hp = headPos(pe); hd.position.set(hp[0], hp[1] - 0.14 * cr, hp[2] + 0.04 * cr); hd.rotation.set((s.nod ?? lerp(0.5, 0, post)), s.yaw || 0, s.tilt || 0);
    for (const E of earsG) { const o = (s.ears || [])[E.s < 0 ? 0 : 1] || {}; E.e.rotation.set(0.1 * (o.fold || 0), (o.sw || 0), -E.s * (0.32 + (o.fold || 0) * 0.55) + (o.tw || 0) * E.s); }
    const eo = s.eyeOpen || [1, 1], pu = s.pupil || [0, 0];
    eyes.forEach((E, i) => { const o = cl(eo[i]); E.open.visible = o > 0.18; E.sl.visible = o <= 0.18; E.pu.position.set(cl(pu[0], -1, 1) * 0.04, cl(pu[1], -1, 1) * 0.04, 0.008);
      E.lidTop.position.y = 0.055 + 0.11 * (o < 0.6 ? 0 : 1) - 0.0; E.lidTop.visible = o < 0.6 && o > 0.18; E.lidTop.scale.y = 1 - o * 0.4; });
    paws.forEach((P, i) => { const a = (s.paw || [])[i]; let dx, dy, dz, len;
      if (a) [dx, dy, dz, len] = a; else { dx = P.s * 0.15; dy = -0.7; dz = 0.7; len = 0.62; }
      const d = V(dx, dy, dz).normalize(); P.sp.quaternion.setFromUnitVectors(V(0, -1, 0), d); P.sp.scale.y = cl(len / 0.62, 0.3, 1.8); P.ball.position.y = -P.L; });
    const T = s.tail || {}, amp = T.amp ?? 0.12, rate = T.rate ?? 0.07, lift = T.lift ?? 0.25, curl = T.curl ?? 0.2, ph = T.ph ?? 0;
    tailLinks.root.rotation.set(lerp(0.5 - lift * 0.5, Math.PI - 0.7, flip) + (s.tailX || 0), 0, 0); tailLinks.root.position.set(0, lerp(-0.3 + 0.05 * (1 - post), -0.42, flip), lerp(-0.34, -0.05, flip));
    tailLinks.forEach((l, k) => { l.rotation.set(-0.12, 0, curl * 0.4 + amp * Math.sin(f * rate * 6.28 - k * 0.55 + ph) * (0.4 + 0.2 * k) + (T.over || 0) * 0.28); });
    mouth.scale.y = 1 + 5 * (s.mouthOpen || 0);
  };
  api.headWorld = (out = V()) => { g.updateMatrixWorld(true); return hd.getWorldPosition(out); };
  api.eyeLocal = (i) => eyes[i].e.position.clone();
  return api;
}

// ================================================================ rat model: long snout, round ears, thin long tail; own game scale (about half a cat)
function makeRat({ fur = "#7a5a46", belly = "#c9b09a", earCol = "#e0a0a0", fat = 1, bent = false, tail = "#d8a8a0", glow = "#ffe9a0" } = {}) {
  const g = new THREE.Group(), rot = new THREE.Group(); g.add(rot);
  const fm = M(fur, 0.85), bodyG = new THREE.Group(); rot.add(bodyG);
  const bd = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), fm); bd.scale.set(0.82 * fat, 0.74 * fat, 1.3); bd.position.set(0, 0.28 * fat, -0.05); bodyG.add(bd); const bi = new THREE.Mesh(bd.geometry, INKM); bi.scale.setScalar(1.07); bd.add(bi);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), M(belly, 0.85)); bl.scale.set(0.85, 0.5, 1.25); bl.position.set(0, 0.16 * fat, 0.02); bodyG.add(bl);
  const hd = new THREE.Group(); hd.position.set(0, 0.3 * fat, 0.36); rot.add(hd);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), fm); sk.scale.set(1, 0.95, 1.1); hd.add(sk); const si = new THREE.Mesh(sk.geometry, INKM); si.scale.setScalar(1.08); sk.add(si);
  const sn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 12), M(fur, 0.8)); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.03, 0.26); hd.add(sn); const sni = new THREE.Mesh(sn.geometry, INKM); sni.scale.setScalar(1.12); sn.add(sni);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M("#e8869a", 0.5)); nose.position.set(0, -0.03, 0.44); hd.add(nose);
  const cheeks = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), fm); c.position.set(s * 0.15, -0.06, 0.12); c.scale.setScalar(0.0001); hd.add(c); const ci = new THREE.Mesh(c.geometry, INKM); ci.scale.setScalar(1.08); c.add(ci); return c; });
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.12, 0.15, -0.03); hd.add(e); const d = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), M(fur, 0.8)); d.scale.set(0.35, 1, 0.9); e.add(d); const di = new THREE.Mesh(d.geometry, INKM); di.scale.setScalar(1.1); d.add(di);
    const inn = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), M(earCol, 0.6)); inn.position.set(s * 0.045, 0, 0.02); inn.rotation.y = s * 1.25; inn.scale.set(0.8, 1, 1); d.add(inn); e.rotation.z = -s * 0.3; return { e, s, d }; });
  if (bent) { ears[0].d.scale.set(0.35, 0.5, 0.9); ears[0].e.rotation.z = 1.25; ears[0].d.position.y = 0.0; }
  const gm = new THREE.MeshBasicMaterial({ color: glow }), eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.085, 0.045, 0.145); hd.add(e);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); e.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshBasicMaterial({ color: "#121010" })); p.position.z = 0.026; e.add(p);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.0, depthWrite: false })); e.add(gl); return { e, w, p, gl }; });
  const feet = [[-1, 0.12], [1, 0.12], [-1, -0.2], [1, -0.2]].map(([s, z]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M("#d8a8a0", 0.7)); f.scale.set(1, 0.6, 1.5); f.position.set(s * 0.14, 0.03, z); bodyG.add(f); return { f, s, z }; });
  const tl = [], TN = 8, TLL = 0.13; { const tb = new THREE.Group(); tb.position.set(0, 0.2 * fat, -0.42); rot.add(tb); let par = tb; tl.root = tb;
    for (let k = 0; k < TN; k++) { const l = new THREE.Group(); if (k) l.position.z = -TLL; par.add(l); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03 - 0.0025 * k, 0.034 - 0.0025 * k, TLL, 6), M(tail, 0.7)); c.rotation.x = Math.PI / 2; c.position.z = -TLL / 2; l.add(c); tl.push(l); par = l; } }
  PR.shadowAll(g); const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.25, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.01; shadow.scale.set(0.8, 1.2, 1); g.add(shadow);
  const api = { g, rot, hd, bodyG, tl, ears, eyes, cheeks, feet, sn, shadow };
  /** s: run phase, headDown, chew 0-1, cheek 0-1, tail {amp, ph, up}, eyesOnly (dark hide-out: just eyes + ears), flash 0-1 (eyes glow), sit 0-1 (sitting up), tailTip 0-1 (how much of the tail is out) */
  api.set = (s, f) => {
    const eo = !!s.eyesOnly, ph = s.run || 0, sit = s.sit || 0;
    bodyG.visible = !eo; tl.root.visible = !eo; sn.visible = true; sk.material.color.set(eo ? "#1a1410" : fur);
    rot.rotation.set(-0.7 * sit, 0, s.roll || 0); rot.position.y = 0.04 * Math.abs(Math.sin(ph)) * (s.run ? 1 : 0) + 0.18 * sit;
    bodyG.scale.set(1, 1 - 0.04 * Math.sin(ph * 2), 1 + 0.06 * Math.sin(ph));
    hd.position.set(0, (0.3 + 0.06 * sit) * fat - 0.1 * (s.headDown || 0), 0.36 - 0.1 * sit); hd.rotation.set(0.35 * (s.headDown || 0) + 0.15 * Math.sin(f * 1.3 * (s.chew || 0) * 3) * (s.chew || 0), s.yaw || 0, 0);
    for (const E of ears) E.e.rotation.set((s.earBack || 0) * 0.7, 0, bent && E.s < 0 ? 1.25 : -E.s * (0.3 + (s.earBack || 0) * 0.4) + (s.earTw || 0) * E.s * 0.25);
    cheeks.forEach((c) => c.scale.setScalar(Math.max(0.0001, (s.cheek || 0))));
    feet.forEach((F) => { F.f.position.z = F.z + 0.1 * Math.sin(ph + (F.s * (F.z > 0 ? 1 : -1)) * 1.6) * (s.run ? 1 : 0); F.f.position.y = 0.03 + 0.05 * Math.max(0, Math.sin(ph + (F.s * (F.z > 0 ? 1 : -1)) * 1.6)) * (s.run ? 1 : 0); });
    eyes.forEach((E) => { E.gl.material.opacity = 0.7 * (s.flash || 0); E.gl.scale.setScalar(1 + 1.4 * (s.flash || 0)); E.w.scale.setScalar(eo ? 1.45 : 1); E.p.visible = !eo; E.w.material.color.set(eo ? glow : "#ffffff"); const sq = s.eyeSq ?? 1; E.e.scale.y = sq; });
    const T = s.tail || {}; tl.root.rotation.x = -(T.up ?? 0.15); tl.forEach((l, k) => { l.rotation.set(0, (T.amp ?? 0.18) * Math.sin(f * 0.25 + k * 0.7 + (T.ph || 0)) * (0.5 + k * 0.15) + (T.side || 0) * 0.18, 0); });
    shadow.visible = !eo;
  };
  return api;
}

// ================================================================ props
const Y = V(0, 1, 0);
function mopProp(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10), M("#c29a62", 0.55)); pole.geometry.translate(0, 0.5, 0); g.add(pole);
  const pi = new THREE.Mesh(pole.geometry, INKM); pi.scale.set(1.35, 1, 1.35); pole.add(pi);
  const head = new THREE.Mesh(PR.rbox(0.75, 0.14, 0.34, 0.05), M("#7a5a3a", 0.6)); g.add(head);
  const bri = new THREE.Mesh(PR.rbox(0.8, 0.16, 0.36, 0.06), M("#d8c9a0", 0.9)); bri.position.y = -0.12; g.add(bri);
  const wet = new THREE.Mesh(PR.rbox(0.82, 0.05, 0.4, 0.02), M("#5a86a8", 0.2)); wet.position.y = -0.2; g.add(wet);
  PR.shadowAll(g);
  return { g, set(tip, end) { const d = V(end[0] - tip[0], end[1] - tip[1], end[2] - tip[2]), L = d.length(); g.visible = true; g.position.set(tip[0], tip[1], tip[2]); g.quaternion.setFromUnitVectors(Y, d.normalize());
    pole.scale.y = L; head.position.y = 0.16; } };
}
function tubeProp(scene) {   // spyglass: three telescoping segments
  const g = new THREE.Group(); g.visible = false; scene.add(g); const mats = [M("#7a4a2a", 0.5), M("#c9a23a", 0.3, 0.9), M("#7a4a2a", 0.5)];
  [[0.075, 0.42, 0], [0.062, 0.34, 0.42], [0.052, 0.3, 0.76]].forEach(([r, L, y], i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), mats[i]); c.position.y = y + L / 2; g.add(c); const ci = new THREE.Mesh(c.geometry, INKM); ci.scale.set(1.2, 1.02, 1.2); c.add(ci); });
  PR.shadowAll(g);
  return { g, set(p0, dir) { g.visible = true; g.position.set(...p0); g.quaternion.setFromUnitVectors(Y, V(...nrm3(dir))); } };
}
function trayProp(scene) {
  const g = new THREE.Group(); scene.add(g);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.62, 0.2, 36), M("#8a5a30", 0.55)); tray.position.y = 0.1; g.add(tray); const ti = new THREE.Mesh(tray.geometry, INKM); ti.scale.set(1.04, 1.1, 1.04); tray.add(ti);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 8, 40), M("#d9a948", 0.35, 0.7)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.2; g.add(rim);
  const cush = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 14), M("#b3262d", 0.85)); cush.scale.set(1, 0.3, 1); cush.position.y = 0.3; g.add(cush); const ci = new THREE.Mesh(cush.geometry, INKM); ci.scale.setScalar(1.025); cush.add(ci);
  for (const c of [[1.1, 0.1], [-1.1, 0.1], [0, 1.1], [0, -1.1]]) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M("#e8c050", 0.4, 0.6)); t.position.set(c[0], 0.52, c[1]); g.add(t); }
  const poles = new THREE.Group(); g.add(poles); poles.visible = false;
  for (const z of [-0.55, 0.55]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.4, 10), M("#c29a62", 0.5)); p.rotation.z = Math.PI / 2; p.position.set(0, 0.28, z); poles.add(p); const pi = new THREE.Mesh(p.geometry, INKM); pi.scale.set(1.3, 1.01, 1.3); p.add(pi); }
  PR.shadowAll(g); g.userData.poles = poles; g.userData.top = 0.55;   // cushion top above the tray origin
  return g;
}
function crateProp(scene) { const g = new THREE.Group(); g.visible = false; scene.add(g); const b = new THREE.Mesh(PR.rbox(1.1, 0.8, 0.8, 0.08), M("#b3814b", 0.7)); g.add(b); const bi = new THREE.Mesh(b.geometry, INKM); bi.scale.setScalar(1.05); b.add(bi);
  for (const y of [-0.2, 0.2]) { const s = new THREE.Mesh(PR.rbox(1.14, 0.08, 0.84, 0.02), M("#8a5a32", 0.7)); s.position.y = y; g.add(s); } PR.shadowAll(g); return g; }
function discProp(scene, r, h, col, rough = 0.7, metal = 0) { const g = new THREE.Group(); g.visible = false; scene.add(g); const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), M(col, rough, metal)); g.add(d); const di = new THREE.Mesh(d.geometry, INKM); di.scale.set(1.06, 1.3, 1.06); d.add(di); PR.shadowAll(g); return g; }
function medalProp(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const rib = new THREE.Group(); g.add(rib); const rm = M("#2f6a8a", 0.7, 0, { side: THREE.DoubleSide });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1), rm), rp = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1), rm); rib.add(lp); rib.add(rp);
  const mv = new THREE.Group(); g.add(mv);   // pendulum: pivot at the neck front, medal hangs below
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.045, 32), new THREE.MeshStandardMaterial({ color: "#e8c050", roughness: 0.22, metalness: 1, emissive: "#6a4a10", emissiveIntensity: 0.35 })); disc.rotation.x = Math.PI / 2; mv.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 32), M("#b88a20", 0.25, 1)); mv.add(ring); const star = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.055, 5), M("#fff0b0", 0.2, 1)); star.rotation.x = Math.PI / 2; mv.add(star);
  const bar = new THREE.Mesh(PR.rbox(0.14, 0.05, 0.04, 0.01), M("#b88a20", 0.3, 1)); mv.add(bar);
  PR.shadowAll(g);
  return { g, mv, rib, lp, rp, disc, set(neck, chest, ang, len = 0.55) {   // neck = hang point (world), chest = ribbon shoulder spread centre; ang = swing around z (rad)
    g.visible = true; g.position.set(...neck); mv.position.set(0, 0, 0); mv.rotation.z = ang; disc.position.set(0, -len - 0.12, 0); ring.position.copy(disc.position); star.position.copy(disc.position); star.position.z = 0.025; bar.position.set(0, -len + 0.06, 0);
    const half = 0.34; [[lp, -1], [rp, 1]].forEach(([p, s]) => { const a = V(s * half, 0.05, -0.02), b = V(Math.sin(ang) * (len), -Math.cos(ang) * len, 0), d = b.clone().sub(a), L = d.length(); p.scale.y = L; p.position.copy(a).addScaledVector(d, 0.5); p.quaternion.setFromUnitVectors(Y, d.normalize()); }); },
    mid() { const v = V(); disc.getWorldPosition(v); return toA(v); } };
}

// ================================================================ factory
export function makeCatsCast(scene, W = {}) {
  const A = W.anchors || {};
  const DECKY = A.deckY ?? SHIP.deckY, HOLDY = A.holdFloorY ?? HOLD.y, QY = QUAY.y;
  const HIN = arr3(A.holeIn, HOLE_IN), HOUT = arr3(A.holeOut, HOLE_OUT), BAR = (A.barrel && A.barrel.length >= 3 ? A.barrel.map((b, i) => arr3(b, BARRELS[i])) : BARRELS).map((b) => [b[0], HOLDY, b[2]]), BAR_H = A.barrelH ?? 1.7;
  const SH = (() => { const s = A.shelf; if (!s) return SHELF; if (Array.isArray(s)) return { x0: s[0], x1: s[1], y: s[2] ?? SHELF.y, z: s[3] ?? SHELF.z }; return { x0: s.x0 ?? SHELF.x0, x1: s.x1 ?? SHELF.x1, y: s.y ?? SHELF.y, z: s.z ?? SHELF.z }; })();
  const P = {}, CATS = {}, RATS = {};
  // ---- humans
  for (const n of HUMANS) { const L = LOOKS[n]; const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height, lidBlink: true, paint: { rough: 0.7 } }); p.name = n; p.object.rotation.order = "YXZ"; dress(p, L); P[n] = p; p.object.visible = false; scene.add(p.object); }
  // ---- cats
  CATS.cat = makeCatFig({ fur: "#e0872b", head: "#e8963a", belly: true, bellyCol: "#f6e2c0", ear: "#f2a8a0" });
  CATS.simon = makeCatFig({ fur: "#1d1d22", head: "#26262c", belly: true, bellyCol: "#f4f1ea", ear: "#c07a86", base: "#4a5a6a" });
  for (const n of ["cat", "simon"]) { const c = CATS[n]; c.name = n; const sc = 1.05; c.g.scale.setScalar(sc); c.k = sc; c.object = c.g; c.g.visible = false; scene.add(c.g); P[n] = c; }
  // ---- rats
  RATS.knickohr = makeRat({ fur: "#7b5238", fat: 1.3, bent: true, belly: "#d2b79a" }); RATS.ratte2 = makeRat({ fur: "#6a5d52" }); RATS.ratte3 = makeRat({ fur: "#8a6e4a", fat: 0.9 }); RATS.grauratte = makeRat({ fur: "#8c9199", belly: "#bcc0c6", earCol: "#d6a8b0", tail: "#c8a8a8" });
  for (const n of Object.keys(RATS)) { const r = RATS[n]; r.name = n; const sc = n === "knickohr" ? 0.9 : 0.72; r.g.scale.setScalar(sc); r.k = sc; r.object = r.g; r.g.visible = false; scene.add(r.g); P[n] = r; }
  // ---- props
  const props = { tray: trayProp(scene), mop: mopProp(scene), spy: tubeProp(scene), crate: crateProp(scene), medal: medalProp(scene), lid: discProp(scene, 1.3, 0.14, "#9a6a3a", 0.6), treat: discProp(scene, 0.34, 0.12, "#c98a4a", 0.8) };
  props.drop = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), M("#7fc8ff", 0.1, 0, { emissive: "#3a7ab0", emissiveIntensity: 0.45 })); props.drop.visible = false; scene.add(props.drop);
  props.fibres = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), M("#d8c28a", 0.9)); m.visible = false; scene.add(m); return m; });
  props.chips = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), M("#b3814b", 0.8)); m.visible = false; scene.add(m); return m; });
  props.shock = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 20), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6 })); props.shock.visible = false; scene.add(props.shock);
  props.tray.visible = false;
  // ---- helpers
  const head = (p) => toA(p.anchor("head", V()));
  const emoF = (list) => list.map(([f, e, x]) => [f / 30, e, x || {}]);
  const camYawFrom = (pos, cam) => { const c = cam.getWorldPosition(V()); return Math.atan2(c.x - pos[0], c.z - pos[2]); };
  const hideAll = () => {
    for (const n of HUMANS) { const p = P[n]; p.object.visible = false; for (const ix of [0, 1]) { const l0 = linksOf(p, ix)[0]; l0.scale.y = 1; } const h = p.costume.hat?.g; if (h) { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.set(1, 1, 1); } }
    for (const n of ["cat", "simon"]) CATS[n].g.visible = false; for (const n of Object.keys(RATS)) RATS[n].g.visible = false;
    props.tray.visible = false; props.tray.userData.poles.visible = false; props.mop.g.visible = false; props.spy.g.visible = false; props.crate.visible = false; props.medal.g.visible = false; props.lid.visible = false; props.treat.visible = false;
    props.drop.visible = false; props.fibres.forEach((m) => (m.visible = false)); props.chips.forEach((m) => (m.visible = false)); props.shock.visible = false;
  };
  const put = (p, t, o, cam) => {
    p.object.visible = true; p.object.position.set(o.pos[0], o.pos[1], o.pos[2]); p.object.rotation.set(0, 0, 0); p.update(cam);
    let hd = o.heading; if (hd != null && o.pull) hd += wrapA(camYawFrom(o.pos, cam) - hd) * o.pull;
    const s = { action: o.action || "idle", emotion: "neutral", actionStart: t - 5, faces: o.faces, faceCam: o.fc ?? 0.35, lifeK: o.life ?? 0.5, body: o.body || {} };
    if (o.arms) s.arms = o.arms; if (o.legs) s.legs = o.legs; if (hd != null) s.heading = hd; if (o.look) s.lookAtWorld = V(...o.look); if (o.look && o.headLook) s.headLookWorld = V(...o.headLook);
    if (o.face) s.face = o.face; if (o.blinks) s.blinks = o.blinks; if (o.noBlink) s.noBlink = 1; if (o.talk != null) s.talk = o.talk; if (o.nose) { s.nose = true; s.noseK = 1; } if (o.mouth) s.mouth = o.mouth; if (o.eyes) s.eyes = o.eyes;
    p.pose(t, s);
    if (o.yawAdd) p.object.rotation.y += o.yawAdd;
    if (o.reach) { p.object.updateMatrixWorld(true); for (const r of o.reach) if (r.k > 0.001) reachArm(p, r.hand === "handA" ? 1 : 0, r.target, r.k, r.pole, r.stretch ?? 0.6); }
  };
  const hatWorld = (p, w, k = 1, tilt = 0) => { const h = p.costume.hat?.g; if (!h || k < 0.001) return; const hd = p.inner.userData.head; hd.updateWorldMatrix(true, false); const l = hd.worldToLocal(V(...w)); h.position.set(lerp(h.position.x, l.x, k), lerp(h.position.y, l.y, k), lerp(h.position.z, l.z, k)); h.rotation.x = tilt * k; };
  const catPut = (n, o, f) => {   // cat / simon: o = { pos, yaw, set, hop }
    const c = CATS[n]; c.g.visible = true; c.g.position.set(o.pos[0], o.pos[1] + (o.hop || 0), o.pos[2]); c.g.rotation.set(o.tiltX || 0, o.yaw || 0, o.tiltZ || 0); c.set(o.set, f); };
  const ratPut = (n, o, f) => { const r = RATS[n]; r.g.visible = true; r.g.position.set(o.pos[0], o.pos[1], o.pos[2]); r.g.rotation.set(o.tiltX || 0, o.yaw || 0, 0); r.g.scale.setScalar(r.k * (o.scale ?? 1)); r.set(o.set || {}, f); };

  // ============================================================ positions (pure functions of f)
  const ZL = 21.4, XB0 = -5.5, DXH = 2.3, SPD = 0.0833;   // pullers' line z, blau start x, hinter lag, walking speed per frame
  const hookBlau = (f) => ({ x: pl(f, [[0, XB0], [20, -7.2], [36, -8.4], [46, -10.3], [60, -12.1], [76, -13.4], [100, -14.6], [200, -17]]),
    z: kf(f, [[0, ZL], [12, ZL + 0.5], [26, ZL + 1.5], [38, ZL + 1.55], [50, ZL + 1.0], [74, ZL]]) });
  const hookHinter = (f) => ({ x: pl(f, [[0, XB0 + DXH], [34, -7.25], [38, -7.0], [48, -7.3], [60, -9.9], [76, -11.0], [100, -12.4], [200, -14.8]]), z: ZL });
  // callback: walk in until 1200, stand at XB0+2 = -3.5 until 1278, from 1278 on x = XB0 + SPD*(1302-f) (= -3.5 at 1278, = start x at 1302)
  const blauCb = (f) => (f < 1200 ? XB0 + 2.0 + SPD * (1200 - f) : f < 1278 ? XB0 + 2.0 : XB0 + SPD * (1302 - f));
  const SCRUB = [-12.9, QY, 22.3];
  const PATH = [[-9.5, QY, 18.5], [-14.0, QY, 14.6], [-14.0, QY, 13.4], [-14.0, DECKY, 8.2], [-14.0, DECKY, 6.6]];
  const SEGL = PATH.slice(1).map((p, i) => dist3(p, PATH[i])), LTOT = SEGL.reduce((a, b) => a + b, 0);
  const hz = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
  const pathAt = (s) => {   // s < 0 extrapolates backwards, s > LTOT forwards; returns {p, dir (horizontal unit), pitch}
    const segs = PATH.slice(1).map((p, i) => [PATH[i], p]);
    if (s <= 0) { const [a, b] = segs[0], d = nrm3([b[0] - a[0], 0, b[2] - a[2]]); return { p: [a[0] + d[0] * s, a[1], a[2] + d[2] * s], d, pitch: 0 }; }
    if (s >= LTOT) { const [a, b] = segs[segs.length - 1], d = nrm3([b[0] - a[0], 0, b[2] - a[2]]); const e = s - LTOT; return { p: [b[0] + d[0] * e, b[1], b[2] + d[2] * e], d, pitch: 0 }; }
    let acc = 0; for (let i = 0; i < segs.length; i++) { const [a, b] = segs[i], L = SEGL[i]; if (s <= acc + L) { const k = (s - acc) / L, d = nrm3([b[0] - a[0], 0, b[2] - a[2]]); return { p: l3(a, b, k), d, pitch: Math.atan2(b[1] - a[1], hz(a, b)) }; } acc += L; }
    return { p: PATH[PATH.length - 1], d: [0, 0, -1], pitch: 0 };
  };
  const TS0 = 190, TS1 = 240, TLIFT = [180, 190], TDOWN = [238, 248];
  const sTray = (f) => LTOT * ramp(f, TS0, TS1);
  const carryH = (f) => 0.55 * ramp(f, TLIFT[0], TLIFT[1]) * (1 - ramp(f, TDOWN[0], TDOWN[1]));
  const CD = 3.1;   // carrier distance from the tray centre
  const deckSpot = { blau: [-10.9, DECKY, 5.2], matrose3: [-17.1, DECKY, 4.6], kapitaen: [-11.2, DECKY, 8.0], ausguck: [-7.6, DECKY, 7.5], koch: [-8.2, DECKY, 5.6] };
  const crateWalk = (f) => { const x = -21 + 3.6 * Math.sin((2 * Math.PI * f) / (END / 10)); const dx = Math.cos((2 * Math.PI * f) / (END / 10)); return { x, z: 14.9, hd: dx >= 0 ? Math.PI / 2 : -Math.PI / 2 }; };
  const AM = { kap: [-25.9, AMETHYST.deckY, 30.1], hin: [-26.8, AMETHYST.deckY, 32.1], aus: [-30.4, AMETHYST.deckY, 30.2], mat: [-29.6, AMETHYST.deckY, 32.3], sim: [HONOUR.x, HONOUR.y, HONOUR.z] };
  const BED3 = [BED.x, BED.y, BED.z];
  const NOTCH = arr3(A.notch, [-6.4, QY + 0.5, ZL - 1.2]);
  const BAR_R = A.barrelR ?? 1.1, COOK0 = [BAR[0][0] - BAR_R - 0.6, HOLDY, BAR[0][2] + 0.25];
  const CAT_H = { post: 0.7 };

  const posOf = (n, f) => {
    const hb = hookBlau(f), hh = hookHinter(f);
    if (n === "blau") { if (f < 106) return [hb.x, QY, hb.z]; if (f < 168) return SCRUB; if (f < 186) { const k = ramp(f, 168, 184), e = pathAt(sTray(186) + CD).p; return l3(SCRUB, e, k); } if (f < 246) { const s = sTray(f), q = pathAt(s + CD); return q.p; } if (f < 300) return l3(pathAt(sTray(246) + CD).p, deckSpot.blau, ramp(f, 244, 254)); if (f >= 1137) return [blauCb(f), QY, ZL]; return [0, -50, 0]; }
    if (n === "hinter") { if (f < 106) return [hh.x, QY, ZL]; if (f >= 1030 && f < 1137) return AM.hin; if (f >= 1137) return [blauCb(f) + DXH, QY, ZL]; return [0, -50, 0]; }
    if (n === "matrose3") { if (f < 168) { const c = crateWalk(f); return [c.x, QY, c.z]; } if (f < 186) { const c = crateWalk(168), e = pathAt(sTray(186) - CD).p; return l3([c.x, QY, c.z], e, ramp(f, 168, 184)); } if (f < 246) return pathAt(sTray(f) - CD).p; if (f < 300) return l3(pathAt(sTray(246) - CD).p, deckSpot.matrose3, ramp(f, 244, 256)); if (f >= 1030 && f < 1137) return AM.mat; if (f >= 1137) { const c = crateWalk(f); return [c.x, QY, c.z]; } return [0, -50, 0]; }
    if (n === "ausguck") { if (f >= 110 && f < 170) return deckSpot.ausguck; if (f >= 1030 && f < 1137) return AM.aus; return [0, -50, 0]; }
    if (n === "kapitaen") { if (f >= 170 && f < 300) return deckSpot.kapitaen; if (f >= 1030 && f < 1137) return AM.kap; return [0, -50, 0]; }
    if (n === "koch") { if (f >= 262 && f < 345) return deckSpot.koch; if (f >= 540 && f < 760) return COOK0; return [0, -50, 0]; }
    return [0, -50, 0];
  };
  const hh_ = { blau: 2.4, hinter: 2.45, matrose3: 2.35, ausguck: 2.3, kapitaen: 2.6, koch: 2.35 };
  const whereFn = (n, f) => {
    if (LOOKS[n]) return posOf(n, f);
    if (n === "cat") { if (f < 186) return [BED.x, QY + 0.55, BED.z]; if (f < 250) { const s = sTray(f), q = pathAt(s); return [q.p[0], q.p[1] + carryH(f) + 0.55, q.p[2]]; } if (f < 270) return [PATH[4][0], DECKY + 0.55, PATH[4][2]]; if (f >= 1137) return [BED.x, QY + 0.55, BED.z]; return [HIN[0] + 1.0, HOLDY, HIN[2] - 4.4]; }
    return [0, 0, 0];
  };
  const headFn = (n, f) => { const p = whereFn(n, f); const h = hh_[n]; return h ? [p[0], p[1] + 0.907 * h, p[2]] : [p[0], p[1] + 1.4, p[2]]; };

  // ============================================================ rat paths (hold)
  const LONG = [HIN, [HIN[0] + 4.5, HOLDY, HIN[2] + 5.4], [BAR[1][0] - 3, HOLDY, BAR[1][2] + 3.0], [BAR[1][0], HOLDY, BAR[1][2] + 3.2], [BAR[1][0] + 3.0, HOLDY, BAR[1][2] + 0.6], [BAR[1][0] + 1.3, HOLDY, BAR[1][2] - 3.6], [BAR[2][0] - 2.9, HOLDY, BAR[2][2] + 0.4], [BAR[2][0] - 2.3, HOLDY, BAR[2][2] - 3.2], [BAR[2][0] + 1.0, HOLDY, BAR[2][2] - 3.4], [HOUT[0] - 1.4, HOLDY, HOUT[2] - 0.6]];
  const polyAt = (pts, u) => { const n = pts.length - 1, L = []; let tot = 0; for (let i = 0; i < n; i++) { L[i] = dist3(pts[i], pts[i + 1]); tot += L[i]; } let s = cl(u) * tot, i = 0; while (i < n - 1 && s > L[i]) { s -= L[i]; i++; } const k = L[i] > 0 ? s / L[i] : 0; const a = pts[i], b = pts[i + 1]; return { p: l3(a, b, k), yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), tot }; };
  const RUN = (f, sp = 0.7) => f * sp;

  // ============================================================ per frame
  const act = (f, t, { cam }) => {
    hideAll(); props.crate.visible = false;
    const cw = cam.getWorldPosition(V()), camA = [cw.x, cw.y, cw.z];
    const hb = hookBlau(f), hh = hookHinter(f);
    // ================= HOOK (0..105): pullers detour around the tray
    if (f < 106 || (f >= 1137)) {
      const cb = f >= 1137;
      let bx, bz = ZL, hx, hz2 = ZL;
      if (!cb) { bx = hb.x; bz = hb.z; hx = hh.x; } else { bx = blauCb(f); hx = bx + DXH; }
      const bPos = [bx, QY, bz], hPos = [hx, QY, hz2];
      const walkB = cb ? (f < 1198 || f >= 1278) : true, walkH = cb ? (f < 1198 || f >= 1278) : true;
      const bump34 = !cb ? bump(f, 30, 35, 36, 46) : 0;
      // rope grips (two hands each, in front of the body along -x, chest height)
      const gp = (x, z, lean) => [x - 0.32, QY + 1.1, z - 0.2];
      const gB = gp(bx, bz, 0), gH = gp(hx, hz2, 0);
      const straining = !cb && f >= 52;
      // --- blau
      const aBlau = cb ? "walk" : "pull";
      let look = !cb ? (f < 28 ? [bx - 1.6, QY + 0.1, bz - 1.2] : f < 70 ? [BED.x, QY + 1.6, BED.z] : [bx - 3, QY + 1.5, bz]) : null;
      let facesB = !cb ? emoF([[-40, "worried"], [32, "shocked", { noFaceBlink: 1 }], [40, "angry", { brow: [0.9, 0.5], noFaceBlink: 1 }], [66, "strain", { mouth: "teeth" }]]) : null;
      let rx = [{ hand: "handA", target: gB, k: 1, stretch: 0.9 }, { hand: "handB", target: add3(gB, [-0.25, 0.0, 0.1]), k: 1, stretch: 0.9 }];
      let headingB = !cb ? Math.atan2(-1, -0.4 * (f > 12 && f < 46 ? (f < 38 ? 1 : -1) : 0)) : -Math.PI / 2;
      let bBody = { leanF: !cb ? -0.02 - 0.06 * ramp(f, 46, 60) + 0.3 * bump34 : 0.0 };
      if (cb) {
        // callback: sees Knickohr at the notch (K.saving), freezes, ear turns, hat off (K.just), looks from notch to cat, smiles
        const sees = ramp(f, K.saving, K.saving + 8), step = bump(f, 1203, 1210, 1214, 1220), frz = ramp(f, 1212, 1216);
        look = f < K.saving ? [bx - 3, QY + 1.4, bz] : f < 1230 ? [NOTCH[0], NOTCH[1], NOTCH[2]] : f < 1246 ? [BED.x, QY + 1.4, BED.z] : f < 1262 ? [BED.x, QY + 1.2, BED.z] : f < 1278 ? [BED.x, QY + 1.2, BED.z] : [bx - 3, QY + 1.4, bz];
        facesB = emoF([[1137, "determined"], [K.saving, "surprised", { noFaceBlink: 1 }], [1204, "worried", { brow: [-0.6, 0.6] }], [1226, "stare", { noFaceBlink: 1 }], [1243, "content", { browY: [0.4, 0.4] }], [1250, "happy", { blush: 1 }], [1274, "content"]]);
        const stand = f >= 1198 && f < 1278;
        headingB = stand ? hdg(bPos, [NOTCH[0], 0, NOTCH[2]]) : -Math.PI / 2;
        bBody = { leanF: stand ? 0.1 + 0.2 * step : -0.12, nod: stand ? -0.06 * ramp(f, 1243, 1250) : 0 };
        const capOff = ramp(f, K.just - 3, K.just + 5) * (1 - ramp(f, 1270, 1280)), capLift = ramp(f, K.just - 6, K.just + 2) * (1 - ramp(f, 1268, 1278));
        const reachOut = [bx - 0.62, QY + 1.3, bz - 0.35], capT = [bx - 0.3, QY + 1.9, bz + 0.4], drop = ramp(f, 1203, 1210) * (1 - ramp(f, 1276, 1282));
        let tA = l3(gB, reachOut, bump(f, 1203, 1210, 1224, 1234)); tA = l3(tA, capT, capLift);
        rx = [{ hand: "handA", target: tA, k: 1, stretch: 0.9 }, { hand: "handB", target: l3(add3(gB, [-0.25, 0, 0.1]), [bx - 0.1, QY + 0.95, bz], drop), k: 1, stretch: 0.9 }];
        P.blau._capK = capOff; P.blau._capT = capLift;
      }
      put(P.blau, cb ? t * WK : t, { pos: bPos, heading: headingB, pull: cb ? 0.25 : 0.35, fc: 0.3, action: cb && f >= 1198 && f < 1278 ? "idle" : aBlau, arms: ARMX.grip(), look, faces: facesB, body: bBody, reach: rx, life: 0.4 }, cam);
      if (cb) { const k = P.blau._capK || 0, tk = P.blau._capT || 0; if (tk > 0.02) { const hp = P.blau.anchor("handA", V()); hatWorld(P.blau, [hp.x, hp.y + 0.05, hp.z], 1, 0.4); } }
      // --- hinter
      const hb2 = cb ? (f >= 1198 && f < 1278) : false;
      put(P.hinter, cb ? t * WK : t, { pos: hPos, heading: !cb && f < 33 ? -Math.PI / 2 : !cb && f < 70 ? -Math.PI / 2 + 0.25 * (1 - ramp(f, 40, 60)) : -Math.PI / 2, pull: 0.35, fc: 0.3, action: hb2 ? "idle" : (cb ? "walk" : "pull"), arms: ARMX.grip(),
        look: !cb ? (f < 30 ? [hx - 3, QY + 1.3, hz2] : f < 52 ? [bx, QY + 1.8, bz] : null) : (hb2 ? [NOTCH[0], NOTCH[1], NOTCH[2]] : null),
        faces: !cb ? emoF([[-40, "determined"], [33, "surprised", { noFaceBlink: 1 }], [44, "angry"], [60, "strain", { mouth: "teethWide" }]]) : emoF([[1137, "determined"], [K.saving + 6, "curious"], [1226, "nervous"], [1262, "content"]]),
        reach: [{ hand: "handA", target: gH, k: 1, stretch: 0.9 }, { hand: "handB", target: add3(gH, [-0.25, 0, 0.1]), k: 1, stretch: 0.9 }], body: { leanF: !cb ? -0.02 - 0.06 * ramp(f, 46, 60) + 0.2 * bump34 : 0.0 }, life: 0.4 }, cam);
      if (!cb) { P.hinter.object.position.x += 0.12 * bump(f, 34, 36, 37, 44); }
      // matrose3 in the background carrying a crate
      const cwk = crateWalk(f), mp = [cwk.x, QY, cwk.z];
      put(P.matrose3, t * WK, { pos: mp, heading: cwk.hd, pull: 0.2, action: "carry", fc: 0.2, look: [mp[0] + Math.sign(Math.sin(cwk.hd)) * 3, QY + 1.5, mp[2]],
        arms: [[0.9, 0.7, 1.1], [0.9, 0.7, 1.1]], reach: [{ hand: "handA", target: [mp[0] + 0.3 * Math.sign(Math.sin(cwk.hd)), QY + 1.35, mp[2] + 0.25], k: 1, stretch: 0.6 }, { hand: "handB", target: [mp[0] + 0.3 * Math.sign(Math.sin(cwk.hd)), QY + 1.35, mp[2] - 0.25], k: 1, stretch: 0.6 }],
        faces: emoF([[-40, "content"]]) }, cam);
      props.crate.visible = true; props.crate.position.set(mp[0] + 0.45 * Math.sign(Math.sin(cwk.hd)), QY + 1.3, mp[2]); props.crate.rotation.set(0, cwk.hd + Math.PI / 2, 0);
      // cat on the tray (BED): sleeps curled, flips onto its back around f 50-90
      if (!cb || true) {
        props.tray.visible = true; props.tray.position.set(BED.x, QY, BED.z); props.tray.rotation.set(0, 0.0, 0);
        const flipK = cb ? 0 : ramp(f, 56, 90), roll = 0.22 * Math.sin((2 * Math.PI * f) / (END / 10)) * (1 - flipK), wig = 0.22 * flipK * bump(f, 60, 72, 84, 98) * Math.sin(f * 0.6);
        const eyeLidOpen = cb ? bump(f, 1218, 1222, 1262, 1270) : 0;
        const earT = cb ? bump(f, 1204, 1207, 1215, 1222) : 0;
        const catSet = { post: 0, flip: flipK, roll: roll + wig, breath: BREATH(f), nod: lerp(0.5, -0.3, flipK), ears: [{ tw: 0.12 * bump(f, 20, 22, 24, 28) }, { sw: 0.5 * earT, tw: -0.25 * earT }], eyeOpen: [eyeLidOpen * 0.95, 0], pupil: [0.5 * eyeLidOpen, -0.4 * eyeLidOpen],
          tail: { amp: 0.1 + 0.12 * flipK * Math.sin(f * 0.4), rate: 60 / END, lift: 0.1, curl: 0.5 * (1 - flipK), ph: 1 }, mouthOpen: flipK * 0.2,
          paw: flipK > 0.1 ? [[-0.25, 0.25 + 0.2 * Math.sin(f * 0.37), 1, 0.6], [0.25, 0.25 + 0.2 * Math.sin(f * 0.31 + 1), 1, 0.6]] : [[-0.3, -0.5, 0.8, 0.5], [0.3, -0.5, 0.8, 0.5]] };
        const top = QY + props.tray.userData.top;
        catPut("cat", { pos: [BED.x, top, BED.z], yaw: lerp(0.35, Math.PI / 2, flipK), set: catSet }, f);
      }
      if (cb) {
        // knickohr nibbles the rope at the notch until the cat's ear turns; closes his mouth, backs into a crack
        const nib = f < 1226 ? 1 : 0, back = ramp(f, 1226, 1250), gone = f >= 1252;
        const crack = [NOTCH[0] - 1.2, QY, ZL - 0.9], u = ramp(f, 1228, 1250);
        const rp = l3([NOTCH[0] + 0.1, QY, NOTCH[2] - 0.4], crack, u);
        if (!gone && f >= 1137) ratPut("knickohr", { pos: [rp[0], QY, rp[2]], yaw: f < 1228 ? Math.PI / 2 + 0.2 : -Math.PI / 2 - 0.3 + 0, set: { headDown: f < 1228 ? 0.9 : 0.3, chew: f < 1220 ? 1 : 0, cheek: f < 1226 ? 0.6 : 0.1, run: u > 0 && u < 1 ? RUN(f, 0.55) : 0, tail: { up: 0.2, amp: 0.1 }, earBack: bump(f, 1214, 1218, 1228, 1236) * 0.8, eyeSq: 1 } }, f);
      }
      return;
    }
    // ================= SCRUB (106..168) + sedan carry etc.
    if (f < 300) {
      if (f >= 106 && f < 186) {
        const bPos = f < 168 ? SCRUB : posOf("blau", f), sc = f < 168;
        const sw = 0.5 * Math.sin(f * 0.7 + 1), tip = [bPos[0] + 0.1 + 0.9 * sw, QY + 0.1, bPos[2] + 1.15];
        const hd = Math.atan2(0.1, 1.0) + 0.55, chest = [bPos[0] + 0.1, QY + 1.4, bPos[2] + 0.3], dir = nrm3([tip[0] - chest[0], tip[1] - chest[1], tip[2] - chest[2]]);
        if (sc) { props.mop.set(tip, add3(chest, dir, -0.25)); }
        const dropU = ramp(f, K.scrubbed + 2, K.scrubbed + 11);
        const nosePos = (() => { P.blau.inner.userData.head.updateWorldMatrix(true, false); return toA(P.blau.inner.userData.head.localToWorld(V(0, -0.085, 0.38))); })();
        put(P.blau, t, { pos: bPos, heading: sc ? hd : hdg(bPos, [BED.x, 0, BED.z]), pull: 0.55, fc: 0.5, arms: ARMX.grip(), look: sc ? (f >= K.scrubbed + 10 && f < 142 ? nosePos : tip) : null, nose: sc && f >= K.scrubbed + 6 && f < 150,
          faces: emoF([[100, "determined", { mouth: "flat" }], [K.scrubbed + 9, "surprised", { noFaceBlink: 1, pupilCross: 1, eyes: "open" }], [K.scrubbed + 22, "deadpan", { lid: 0.4, pupilCross: 1 }], [150, "angry", { brow: [0.7, 0.7] }]]),
          body: { leanF: sc ? 0.28 + 0.12 * Math.sin(f * 0.7) : 0.05, twist: sc ? 0.1 * Math.sin(f * 0.7 + 1) : 0 },
          reach: sc ? [{ hand: "handA", target: add3(chest, dir, 0.3), k: 1, stretch: 0.9 }, { hand: "handB", target: add3(chest, dir, 0.65), k: 1, stretch: 0.9 }] : [] }, cam);
        if (sc && dropU > 0 && dropU < 1) { const a = add3(tip, [0, 0.2, 0]), b = add3(nosePos, [0, 0, 0.0]); const p = l3(a, b, dropU); p[1] += 0.9 * Math.sin(Math.PI * dropU); props.drop.visible = true; props.drop.position.set(...p); props.drop.scale.set(1, 1 + 0.5 * Math.sin(Math.PI * dropU), 1); }
        else if (sc && f >= K.scrubbed + 11 && f < K.scrubbed + 40) { const k = ramp(f, K.scrubbed + 11, K.scrubbed + 38); props.drop.visible = true; props.drop.position.set(nosePos[0], nosePos[1] - 0.25 * k, nosePos[2] + 0.02); props.drop.scale.set(1.2, 1.5 - 0.4 * k, 0.9); }
        // the cat, on her back (dry) behind him
        const catSet = { post: 0, flip: 1, roll: 0, breath: BREATH(f), ears: [{ tw: 0.12 * bump(f, 120, 122, 124, 128) }, {}], eyeOpen: [0, 0], tail: { amp: 0.2, rate: 0.05, lift: 0.1, curl: 0.2 }, paw: [[-0.25, 0.25 + 0.2 * Math.sin(f * 0.37), 1, 0.6], [0.25, 0.3, 1, 0.6]], mouthOpen: 0.15 };
        props.tray.visible = true; props.tray.position.set(BED.x, QY, BED.z); catPut("cat", { pos: [BED.x, QY + props.tray.userData.top, BED.z], yaw: Math.PI / 2, set: catSet }, f);
      }
    }
    if (f >= 106 && f < 168) { const cwk = crateWalk(f), mp = [cwk.x, QY, cwk.z], sg = Math.sign(Math.sin(cwk.hd));
      put(P.matrose3, t * WK, { pos: mp, heading: cwk.hd, pull: 0.2, action: "carry", fc: 0.2, look: [mp[0] + sg * 3, QY + 1.5, mp[2]], arms: [[0.9, 0.7, 1.1], [0.9, 0.7, 1.1]], reach: [{ hand: "handA", target: [mp[0] + 0.3 * sg, QY + 1.35, mp[2] + 0.25], k: 1, stretch: 0.6 }, { hand: "handB", target: [mp[0] + 0.3 * sg, QY + 1.35, mp[2] - 0.25], k: 1, stretch: 0.6 }], faces: emoF([[-40, "content"]]) }, cam);
      props.crate.visible = true; props.crate.position.set(mp[0] + 0.45 * sg, QY + 1.3, mp[2]); props.crate.rotation.set(0, cwk.hd + Math.PI / 2, 0); }
    // ================= LOOKOUT (110..165)
    if (f >= 110 && f < 170) {
      const p = deckSpot.ausguck, k = ramp(f, 124, 132), nod = bump(f, K.stood + 2, K.stood + 12, K.stood + 14, K.stood + 15) * 1, jolt = bump(f, K.stood + 12, K.stood + 14, K.watch + 6, K.watch + 12);
      const eyeP = (() => { const hh2 = head(P.ausguck); return hh2; })();
      const tgt = [BED.x, QY + 0.8, BED.z], hh0 = hdg(p, [BED.x, 0, BED.z]), hp0 = [p[0] + Math.sin(hh0) * 0.38 + Math.cos(hh0) * 0.12, DECKY + 2.05, p[2] + Math.cos(hh0) * 0.38 - Math.sin(hh0) * 0.12];
      const droop = bump(f, K.stood + 2, K.stood + 14, K.stood + 14.5, K.stood + 15) + 0.2 * Math.sin(f * 0.3) * 0;
      const dirTo = nrm3([tgt[0] - hp0[0], tgt[1] - hp0[1], tgt[2] - hp0[2]]), dd = nrm3(add3(dirTo, [0.0, -0.5, 0], droop * 1.2));
      const handB = add3(hp0, dd, 0.55), tubeP = add3(hp0, dd, 0.25);
      props.spy.set(add3(hp0, dd, 0.2), dd);
      const nodK = bump(f, 137, 146, 148, 152), sleepy = ramp(f, K.stood - 4, K.stood + 8) * (1 - ramp(f, K.stood + 12, K.stood + 14));
      put(P.ausguck, t, { pos: p, heading: hdg(p, [BED.x, 0, BED.z]), pull: 0.4, fc: 0.4, arms: ARMX.grip(), look: sleepy > 0.5 ? null : [BED.x, QY + 1, BED.z], body: { nod: 0.4 * nodK, leanF: -0.08 + 0.1 * nodK - 0.2 * jolt, bodyY: 0.04 * jolt },
        faces: emoF([[100, "determined"], [K.stood + 2, "deadpan", { eyes: "half", lid: 0.7 }], [K.stood + 7, "sad", { lidLR: [1, 1], eyes: "half", lid: 0.95, noFaceBlink: 1 }], [K.stood + 14, "shocked", { noFaceBlink: 1 }], [K.stood + 24, "nervous"]]),
        reach: [{ hand: "handA", target: add3(hp0, dd, 0.5), k: 1, stretch: 0.9 }, { hand: "handB", target: add3(hp0, dd, 0.2), k: 1, stretch: 0.9 }] }, cam);
    }
    // ================= CAT NAP (156..186) paw over the eyes + tray at BED
    if (f >= 156 && f < 186) {
      const k = ramp(f, K.napped - 4, K.napped + 6), roll = 0.0;
      props.tray.visible = true; props.tray.position.set(BED.x, QY, BED.z);
      const cp = hdPaw(k);
      catPut("cat", { pos: [BED.x, QY + props.tray.userData.top, BED.z], yaw: Math.PI / 2, set: { post: 0, flip: 1, roll, breath: BREATH(f) * 1.4, ears: [{ fold: 0.5 * k }, { tw: 0.1 * bump(f, 176, 178, 180, 184) }], eyeOpen: [0, 0], tail: { amp: 0.25, rate: 0.05, lift: 0.1, curl: 0.2 }, paw: [cp, [0.25, 0.3, 1, 0.6]], nod: -0.3 } }, f);
    }
    // ================= SEDAN (170..300) + captain: carriers walk the path, the tray hangs between their hands (centre + pitch from the two carriers)
    if (f >= 170 && f < 300) {
      const s = sTray(f), qB = pathAt(s + CD), qM = pathAt(s - CD), ch = carryH(f), bob = f > TS0 && f < TS1 ? 0.06 * Math.sin(f * 0.75) : 0;
      const dh = [qB.p[0] - qM.p[0], qB.p[2] - qM.p[2]], dl = Math.hypot(dh[0], dh[1]) || 1, dirT = [dh[0] / dl, 0, dh[1] / dl], pitch = Math.atan2(qB.p[1] - qM.p[1], dl), hdT = Math.atan2(dirT[0], dirT[2]);
      const down = ramp(f, TDOWN[0], TDOWN[1]), settle = f >= TDOWN[1];
      let tp = [(qB.p[0] + qM.p[0]) / 2, (qB.p[1] + qM.p[1]) / 2 + ch + bob, (qB.p[2] + qM.p[2]) / 2];
      if (f >= TDOWN[0]) tp = l3(tp, [PATH[4][0], DECKY, PATH[4][2]], down);
      const pit = f >= TS0 && f < TDOWN[1] ? pitch * (1 - down) : 0;
      props.tray.visible = true; props.tray.position.set(tp[0], tp[1], tp[2]); props.tray.userData.poles.visible = f >= 176 && f < 248; props.tray.userData.poles.rotation.y = 0;
      props.tray.rotation.set(0, Math.atan2(-dirT[2], dirT[0]), pit, "YXZ");
      catPut("cat", { pos: [tp[0], tp[1] + props.tray.userData.top * Math.cos(pit), tp[2]], yaw: hdT, tiltX: -pit,
        set: { post: 0, flip: 1, roll: 0.05 * Math.sin(f * 0.75) * (f >= TS0 && f < TS1 ? 1 : 0), breath: BREATH(f) * 1.4, ears: [{ fold: 0.5 }, { tw: 0.1 * bump(f, 212, 214, 216, 220) }], eyeOpen: [0, 0], tail: { amp: 0.3, rate: 0.05, lift: 0.2, curl: 0.2 }, paw: [hdPaw(1), [0.25, 0.3, 1, 0.6]], nod: -0.3 } }, f);
      const latV = [dirT[2], 0, -dirT[0]], c3 = [Math.cos(pit) * dirT[0], Math.sin(pit), Math.cos(pit) * dirT[2]];
      const grip = (sd, lat) => [tp[0] + c3[0] * sd * 2.5 + latV[0] * lat, tp[1] + c3[1] * sd * 2.5 + 0.3, tp[2] + c3[2] * sd * 2.5 + latV[2] * lat];
      const bP = posOf("blau", f), mP = posOf("matrose3", f), walking = f >= 190 && f < 240, kk = ramp(f, 176, 186) * (1 - ramp(f, 240, 246));
      if (f < 252) {
        put(P.blau, t, { pos: bP, heading: walking ? hdT : hdg(bP, [tp[0], 0, tp[2]]), pull: 0, fc: 0, action: walking ? "walk" : "idle", look: f < 236 ? [tp[0], tp[1] + 1.2, tp[2]] : camA, arms: ARMX.grip(), life: 0.3,
          faces: emoF([[168, "determined"], [192, "deadpan", { eyes: "half", lid: 0.7 }], [214, "angry", { brow: [0.5, 0.4], mouth: "flat" }], [240, "deadpan"]]), body: { leanF: 0.05 + 0.08 * kk },
          reach: [{ hand: "handA", target: grip(1, 0.5), k: kk, stretch: 1.0 }, { hand: "handB", target: grip(1, -0.5), k: kk, stretch: 1.0 }] }, cam);
      }
      put(P.matrose3, t, { pos: mP, heading: walking ? hdT : hdg(mP, [tp[0], 0, tp[2]]), pull: 0, fc: 0, action: walking ? "walk" : "idle", look: f < 244 ? [tp[0], tp[1] + 1.3, tp[2]] : null, arms: ARMX.grip(), life: 0.3, faces: emoF([[168, "content"], [200, "nervous"], [246, "content"]]),
        body: { leanF: 0.05 + 0.06 * kk }, reach: [{ hand: "handA", target: grip(-1, 0.5), k: kk, stretch: 1.0 }, { hand: "handB", target: grip(-1, -0.5), k: kk, stretch: 1.0 }] }, cam);
      // captain on the deck: flat hand = stop until ~214, salutes K.sail..K.him, then smiles
      const kp = deckSpot.kapitaen, stop = bump(f, 186, 194, 210, 220), sal = bump(f, K.sail - 2, K.sail + 6, K.him + 2, K.him + 14);
      const hC = hdg(kp, [PATH[3][0], 0, PATH[3][2] + 8]) + 0.2, fC = [Math.sin(hC), Math.cos(hC)], rC = [Math.cos(hC), -Math.sin(hC)], handTop = [kp[0] + fC[0] * 0.3 + rC[0] * 0.3, DECKY + 2.55, kp[2] + fC[1] * 0.3 + rC[1] * 0.3];
      put(P.kapitaen, t, { pos: kp, heading: hC, pull: 0.3, fc: 0.3, arms: ARMX.down(), look: f < 214 ? [BED.x, QY + 1.2, BED.z] : f < K.sail + 4 ? [tp[0], tp[1] + 1, tp[2]] : camA,
        faces: emoF([[170, "deadpan"], [192, "determined", { brow: [0.8, 0.8] }], [218, "curious"], [K.sail, "proud"], [K.him + 6, "content"]]), body: { leanF: -0.04 * stop },
        reach: [{ hand: "handA", target: stop > sal ? [kp[0] + fC[0] * 0.8 + rC[0] * 0.2, DECKY + 1.75 + 0.1 * stop, kp[2] + fC[1] * 0.8 + rC[1] * 0.2] : handTop, k: Math.max(stop, sal), stretch: 0.6 }] }, cam);
    }
    // ================= WHY: blau salutes unwillingly (K.why-2 .. K.why+12)
    if (f >= 246 && f < 300) {
      const bp = posOf("blau", f), why = bump(f, K.why - 3, K.why + 3, K.why + 10, K.why + 20), lensK = ramp(f, K.why - 2, K.why + 2) * (1 - ramp(f, K.why + 12, K.why + 20));
      const hB = hdg(bp, [bp[0], 0, bp[2] + 5]), handHead = [bp[0] + Math.sin(hB) * 0.3 + Math.cos(hB) * 0.3, DECKY + 2.38, bp[2] + Math.cos(hB) * 0.3 - Math.sin(hB) * 0.3];
      put(P.blau, t, { pos: bp, heading: hdg(bp, [bp[0], 0, bp[2] + 5]), pull: 0.55, fc: 0.7, arms: ARMX.down(), look: lensK > 0.4 ? camA : [PATH[4][0], DECKY + 0.8, PATH[4][2]], headLook: lensK > 0.3 ? camA : null,
        faces: emoF([[246, "deadpan", { eyes: "half" }], [K.why - 2, "deadpan", { eyes: "half", lid: 0.55, brow: [0.9, -0.4], noFaceBlink: 1 }], [K.why + 12, "deadpan", { lid: 0.4 }], [K.why + 20, "angry"]]), body: { leanF: -0.04, tilt: 0.1 * why },
        reach: [{ hand: "handA", target: handHead, k: why, stretch: 0.8 }] }, cam);
      const mp = posOf("matrose3", f); put(P.matrose3, t, { pos: mp, heading: hdg(mp, [bp[0], 0, bp[2] + 3]), pull: 0.3, arms: ARMX.down(), look: [bp[0], DECKY + 1.7, bp[2]], faces: emoF([[246, "content"], [K.why + 6, "smug"]]) }, cam);
      props.tray.visible = true; props.tray.position.set(PATH[4][0], DECKY, PATH[4][2]); props.tray.rotation.set(0, 0, 0);
      catPut("cat", { pos: [PATH[4][0], DECKY + props.tray.userData.top, PATH[4][2]], yaw: Math.PI / 2, set: { post: 0, flip: 1, roll: 0, breath: BREATH(f) * 1.4, ears: [{ fold: 0.5 }, {}], eyeOpen: [0, 0], tail: { amp: 0.2, rate: 0.05, lift: 0.1 }, paw: [hdPaw(1), [0.25, 0.3, 1, 0.6]], nod: -0.3 } }, f);
      const kp = deckSpot.kapitaen; put(P.kapitaen, t, { pos: kp, heading: hdg(kp, [bp[0], 0, bp[2] + 4]), pull: 0.3, arms: ARMX.down(), look: camA, faces: emoF([[246, "content"]]) }, cam);
    }
    // ================= COOK on the deck: rolling-barrel slip (K.barrels - 8 .. K.grain+12)
    if (f >= 262 && f < 345) {
      const kp = deckSpot.koch, rb = A.rollBarrel ? arr3(A.rollBarrel(f), [kp[0] + 3, DECKY + 1, kp[2]]) : [kp[0] + 6 - 7 * ramp(f, K.barrels - 4, K.barrels + 14), DECKY + 1.1, kp[2] + 0.3];
      const slip = bump(f, K.barrels + 6, K.barrels + 10, K.barrels + 16, K.barrels + 26), catchK = bump(f, K.biscuits + 6, K.biscuits + 14, K.sacks + 4, K.sacks + 14);
      const sx = lerp(0, 1.2, slip);
      put(P.koch, t, { pos: [kp[0] - 0.4 * slip, kp[1], kp[2]], heading: hdg(kp, rb) + 0.1, pull: 0.3, fc: 0.3, arms: slip > 0.1 ? ARMX.raise() : ARMX.down(), look: rb, action: "idle",
        legs: slip > 0.05 ? [[0.55 * slip + 0.4, 0.5, 0.18], [-0.5 * slip, 0.7 * slip, 0.5]] : null, body: { leanF: -0.35 * slip + 0.1 * catchK, bodyY: -0.05 * slip, lean: 0.12 * slip },
        reach: slip > 0.3 ? [{ hand: "handA", target: [kp[0] + 0.5, DECKY + 2.2, kp[2] + 0.1], k: 0.6, stretch: 0.8 }] : [],
        faces: emoF([[262, "content"], [K.barrels + 2, "surprised", { noFaceBlink: 1 }], [K.barrels + 10, "shocked"], [K.biscuits + 6, "happy"], [K.sacks + 10, "content"]]) }, cam);
    }
    // ================= HOLD: rats in the dark, knickohr on the cookie, chew, cook, cat climax
    holdActs(f, t, cam, camA);
    // ================= AMETHYST + medal
    riverActs(f, t, cam, camA);
  };
  // paw target (cat's left paw over her eyes) in the pivot frame: from the paw shoulder to the left eye
  const hdPaw = (k) => { const hp = CATS.cat.headPos(0), eye = [hp[0] + 0.08, hp[1] + 0.08, hp[2] + 0.34], sh = [-0.22, -0.02, 0.26]; const d = [eye[0] - sh[0], eye[1] - sh[1], eye[2] - sh[2]], L = Math.hypot(...d); const rest = [-0.15, -0.7, 0.7, 0.62]; return [lerp(rest[0], d[0] / L, k), lerp(rest[1], d[1] / L, k), lerp(rest[2], d[2] / L, k), lerp(rest[3], L * 1.02, k)]; };

  // ---------------------------------------------------------------- HOLD acts
  function holdActs(f, t, cam, camA) {
    const cookie = W.cookieAt ? arr3(W.cookieAt(f), [BAR[0][0] + 2.6, HOLDY + 0.5, BAR[0][2] - 1.2]) : [BAR[0][0] + 2.6, HOLDY + 0.5, BAR[0][2] - 1.2];
    // --- hide-outs: three pairs of eyes (K.small, K.hungry, K.everywhere) - just eyes + ears in the dark
    if (f >= K.enemy && f < K.rats + 4) {
      const H = [[BAR[0][0] + BAR_R + 0.3, HOLDY, BAR[0][2] - 0.4, 0.5], [BAR[1][0] - BAR_R - 0.3, HOLDY, BAR[1][2] - 0.4, 0.2], [BAR[2][0] + BAR_R + 0.3, HOLDY, BAR[2][2] - 0.4, -0.4]];   /* peek from the barrel's side edge (world barrels r 2.0) */
      const T = [K.small - 4, K.hungry - 4, K.everywhere - 4], names = ["knickohr", "ratte2", "ratte3"];
      names.forEach((n, i) => { if (f < T[i]) return; const u = f - T[i], fl = u < 3 ? 0.4 : u < 10 ? 1 : 0.55 + 0.1 * Math.sin(u * 0.3), blink = u > 22 && u < 25 ? 0.15 : 1;
        const yy = 0.28 * Math.sin(i + 1), up = f >= K.everywhere + 10 && f < K.rats - 2 ? ramp(f, K.everywhere + 10, K.everywhere + 18) : 0;
        const look = f >= K.everywhere + 8 ? Math.atan2(BAR[0][0] + 2.6 - H[i][0], 3) : 0.1;
        const hide = [H[i][0], HOLDY + 0.9 + 0.0, H[i][2]]; if (n === "knickohr" && f >= K.rats - 8) return;
        ratPut(n, { pos: hide, yaw: look + H[i][3] * 0.4, set: { eyesOnly: true, flash: fl, eyeSq: blink, earTw: 0.4 * Math.sin(u * 0.2), yaw: 0 } }, f); }); }
    // --- knickohr sits ON the cookie (K.rats .. K.ate+14), full cheeks; then the cookie vanishes between the paws
    if (f >= K.rats - 8 && f < K.gnawed - 2) {
      const sit = ramp(f, K.rats - 8, K.rats + 2), ck = cookie, cheek = ramp(f, K.ate - 6, K.ate + 18), bite = f >= K.ate - 4 ? 0.5 + 0.5 * Math.sin((f - K.ate) * 1.4) : 0;
      ratPut("knickohr", { pos: [ck[0], ck[1] + 0.52 * sit, ck[2]], yaw: -0.15 + 0.1 * Math.sin(f * 0.1), set: { sit: 0.8, cheek: 0.85 * cheek, chew: f >= K.ate - 4 ? 1 : 0, headDown: 0.2 + 0.2 * bite, tail: { up: 0.3, amp: 0.2 }, earTw: 0.3 * Math.sin(f * 0.35), earBack: 0.0 } }, f);
      const side = f < K.rats + 24 ? 1 : 0;
      if (f >= K.rats + 1) { const hp = [BAR[0][0] + 3.5, HOLDY, BAR[0][2] - 2.6]; ratPut("ratte2", { pos: [ck[0] + 1.3, HOLDY + 0.15, ck[2] - 0.6], yaw: -0.5, set: { sit: 0.4, headDown: 0.4, earTw: 0.4 * Math.sin(f * 0.3) } }, f); ratPut("ratte3", { pos: [ck[0] - 1.1, HOLDY + 0.15, ck[2] - 0.8], yaw: 0.5, set: { sit: 0.4, headDown: 0.4, earTw: -0.4 * Math.sin(f * 0.3) } }, f); }
    }
    // --- ratte2 gnaws a bigger hole in barrel 1 (K.gnawed .. K.chewed): head pushed against the wood, chips fall
    if (f >= K.gnawed - 6 && f < K.chewed + 2) {
      const b = BAR[1], pos = [b[0] - 1.85, HOLDY, b[2] + 0.1], u = f - K.gnawed;
      ratPut("ratte2", { pos, yaw: Math.PI / 2, set: { headDown: 0.1, chew: 1, tail: { up: 0.2, amp: 0.2 }, earTw: 0.5 * Math.sin(u * 0.9), sit: 0.25 } }, f);
      props.chips.forEach((c, i) => { const s0 = K.gnawed + 6 + i * 6, uu = f - s0; if (uu < 0 || uu > 16) return; c.visible = true; const k = uu / 16; c.position.set(pos[0] + 0.7 + 0.1 * i * k, HOLDY + 0.8 - 0.8 * k * k, pos[2] + 0.35 * k); c.rotation.set(k * 5, k * 3 + i, k * 2); });
    }
    // --- knickohr cuts two fibres of the hold rope (K.even .. K.ropes); rope = W.anchors.holdRope or between barrels 1 and 2
    if (f >= K.chewed - 8 && f < K.cook - 6) {
      const hr = arr3(A.holdRope, [BAR[2][0] - 2.4, HOLDY + 0.45, BAR[2][2] + 2.5]), u = f - K.chewed;
      ratPut("knickohr", { pos: [hr[0] + 0.95, HOLDY, hr[2] + 0.35], yaw: -Math.PI / 2, set: { headDown: 0.85, chew: 1, cheek: 0.5, tail: { up: 0.2, amp: 0.15 }, sit: 0, earTw: 0.4 * Math.sin(u) } }, f);
      props.fibres.forEach((m, i) => { const cut = K.chewed + 10 + 8 * i; m.visible = true; const snap = ramp(f, cut, cut + 5), sw = f > cut ? Math.exp(-(f - cut) / 6) * Math.sin((f - cut) * 1.3) : 0;
        m.position.set(hr[0] + 0.15 * i - 0.1, hr[1] + 0.12 + 0.28 * snap, hr[2] + 0.05 - 0.04 * i); m.rotation.set(0.4 + 1.1 * snap, 0, 1.2 + 0.7 * snap * (i ? -1 : 1) + 0.4 * sw); m.scale.set(1, 1 - 0.5 * snap, 1); });
    }
    // --- cook: opens the barrel, arm in, "Empty again" slump, lid on the hole; tail tip of knickohr vanishes into HOLE_IN
    if (f >= K.cook - 20 && f < 760) cookActs(f, t, cam, camA);
    // --- cat climax
    if (f >= 676 && f < 880) catClimax(f, t, cam, camA, cookie);
  }
  function cookActs(f, t, cam, camA) {
    const cp = posOf("koch", f), bt = BAR[0], top = HOLDY + BAR_H, hc = W.hold?.cookHand ? arr3(W.hold.cookHand(f), null) : null;
    const open = ramp(f, K.opened - 2, K.opened + 8), deep = bump(f, K.opened + 6, K.opened + 14, K.groaned + 20, K.groaned + 28), tip = [bt[0], top + 0.1 - 0.9 * deep, bt[2] + 0.0];
    const press = bump(f, K.again + 1, K.again + 8, K.again + 22, K.again + 30), slump = ramp(f, K.empty - 4, K.empty + 10) * (1 - ramp(f, K.said + 4, K.said + 20));
    const talk = f >= K.empty && f < K.said + 2 ? 0.75 : 0;
    const lidP = [bt[0], top + 0.1 + 1.4 * (1 - open) * 0 + (1 - press) * 0.35 * (f >= K.again ? 1 : 0), bt[2]];
    if (f >= K.cook - 20 && f < 683) {
      props.lid.visible = true; const held = [bt[0] - 1.7, HOLDY + 1.05, bt[2] + 0.95], onTop = [bt[0], top + 0.1, bt[2]];
      const lp = f < K.opened ? onTop : f < K.opened + 10 ? l3(onTop, held, ramp(f, K.opened, K.opened + 10)) : f < K.again ? held : l3(held, onTop, ramp(f, K.again + 1, K.again + 8));
      props.lid.position.set(...lp); props.lid.rotation.set(f >= K.opened + 6 && f < K.again ? 0.9 : 0, 0, f >= K.opened + 6 && f < K.again ? 0.5 : 0);
      const hr = [{ hand: "handA", target: hc || [bt[0] - 0.55 + 0.3 * deep, lerp(top + 0.15, top - 0.5, deep) + 0.3 * press, bt[2] - 0.05], k: 1, stretch: 1.2 }, { hand: "handB", target: f < K.again ? add3(lp, [lerp(-1.0, 0.25, ramp(f, K.opened, K.opened + 10)), 0.05, lerp(0.0, -0.3, ramp(f, K.opened, K.opened + 10))]) : [bt[0] - 0.8, top + 0.3, bt[2] + 0.6], k: 1, stretch: 1.2 }];
      put(P.koch, t, { pos: cp, heading: hdg(cp, [bt[0], 0, bt[2]]), pull: 0.45, fc: 0.4, arms: ARMX.grip(), look: f < K.opened ? camA : f < K.groaned + 14 ? tip : f < K.empty ? camA : f < K.again ? [bt[0], top - 0.5, bt[2]] : [bt[0], top + 0.1, bt[2]], talk,
        faces: emoF([[K.cook - 22, "content"], [K.cook + 2, "happy", { browY: [0.4, 0.4] }], [K.opened + 8, "curious"], [K.opened + 24, "worried", { brow: [-0.5, -0.5] }], [K.groaned, "sad", { noFaceBlink: 1 }], [K.empty, "deadpan", { lid: 0.5, mouth: "talk" }], [K.again + 3, "sad", { mouth: "flat" }], [K.said + 8, "sad"]]),
        body: { leanF: 0.03 * open + 0.05 * deep - 0.1 + 0.05 * slump, bodyY: -0.04 * slump - 0.06 * deep, nod: 0.08 * deep + 0.25 * slump }, reach: hr, mouth: talk > 0 ? "talk" : undefined }, cam);
      // crumbs / treat: after the lid, the cook picks a treat to offer at K.you
    }
    // hole in barrel 0 (K.opened): tail tip of knickohr vanishes into HOLE_IN
    if (f >= K.opened - 6 && f < K.opened + 22) {
      const u = ramp(f, K.opened - 6, K.opened + 16), sp = [HIN[0] + 1.6 - 1.6 * u, HOLDY, HIN[2] + 0.2], vis = u < 0.92;
      if (vis) { ratPut("knickohr", { pos: [HIN[0] + 4.2 - 4.2 * u, HOLDY, HIN[2] - 0.3], yaw: -Math.PI / 2 + 0.0, set: { run: RUN(f, 0.9), headDown: 0.2, tail: { up: 0.25, amp: 0.3 }, cheek: 0.2 }, scale: u < 0.55 ? 1 : lerp(1, 0.35, ramp(u, 0.55, 0.92)) }, f); }
      // the tip hangs on the barrel wall
    }
  }
  function catClimax(f, t, cam, camA, cookie) {
    const C0 = [HIN[0] + 4.8, HOLDY, 21.3], FOOT0 = [SH.x0 + 1.2, HOLDY, SH.z + 2.4], TR = [lerp(C0[0], FOOT0[0], 0.3), HOLDY, lerp(C0[2], FOOT0[2], 0.3)];   // cat lies at C0; treat laid at TR
    const SH0 = [SH.x0 + 1.2, SH.y + 0.2, SH.z], SH1 = [SH.x1 - 2.0, SH.y + 0.2, SH.z], FOOT = [SH.x0 + 1.2, HOLDY, SH.z + 2.4], EX = [HOUT[0] - 0.4, HOLDY, HOUT[2] - 0.2];
    // cook: leaves the barrel at 683, offers a treat, lays it down in front of the cat (K.cat) and stays crouched
    const treatHand = [C0[0] - 0.4, HOLDY + 1.2, C0[2] - 0.5];
    // ----- cat state machine
    let pos = C0, yaw = -1.2, set = { post: 0.1, breath: BREATH(f), nod: 0.5, tail: { amp: 0.1, rate: 0.05, curl: 0.3 }, eyeOpen: [0, 0] }, hop = 0, tiltX = 0;
    const lift = ramp(f, K.you + 0, K.you + 12), eyesO = f < K.you + 22 ? 0 : ramp(f, K.you + 22, K.you + 30);   // she lifts the head first (683+), eyes open later
    const earsTurn = bump(f, K.you + 10, K.you + 16, K.night + 30, K.night + 44);
    let post = lerp(0.1, 1, ramp(f, K.you + 2, K.you + 18));
    if (f < K.you + 12) { set = { post, nod: lerp(0.5, 0.15, lift), breath: BREATH(f), eyeOpen: [0, 0], ears: [{ tw: 0.5 * bump(f, 678, 681, 684, 690) }, { sw: 0.5 * earsTurn }], tail: { amp: 0.15, rate: 0.05, curl: 0.3 } }; }
    else {
      // walk to the shelf foot: steps OVER the treat (it stays), ears turn before the eyes open
      const p = f < 722 ? l3(C0, TR, ramp(f, 700, 722)) : l3(TR, FOOT, ramp(f, 722, 746));
      pos = [p[0], HOLDY, p[2]];
      const over = bump(f, 703, 710, 712, 720);
      hop = 0.55 * over * Math.sin(Math.PI * cl((f - 703) / 17)) ** 1;
      yaw = kf(f, [[690, -1.2], [700, Math.atan2(FOOT[0] - C0[0], FOOT[2] - C0[2]) - 0.15], [746, -1.3], [756, -1.0]]);
      const moving = f > 698 && f < 746;
      set = { post: 1, nod: -0.08, breath: BREATH(f), eyeOpen: [eyesO, eyesO], pupil: [0.5 * ramp(f, 745, 758) - 0.5 * ramp(f, 720, 726) * (1 - ramp(f, 745, 758)), 0.2], ears: [{ sw: -0.5 * earsTurn * 0 + 0.4 * bump(f, 726, 732, 750, 758), tw: 0.1 * Math.sin(f * 0.4) * moving }, { sw: 0.5 * bump(f, 726, 732, 750, 758) }],
        tail: { amp: 0.28, rate: 0.07, lift: 0.5, curl: 0.2 }, paw: [[-0.2, -0.7, moving ? 0.9 * Math.sin(f * 0.6) : 0.7, 0.62], [0.2, -0.7, moving ? -0.9 * Math.sin(f * 0.6) : 0.7, 0.62]], tailX: 0 };
      if (moving) tiltX = 0.08 * Math.sin(f * 0.6) - 0.05;
      // the shelf jump: crouch (755-768), leap (769-785), run along the shelf (785-798), diagonal leap to the exit (798-808), sits from 808 (>= 12 frames still)
      if (f >= 755) {
        const cr = bump(f, 755, 764, 766, 769), j1 = ramp(f, 769, 785), run = ramp(f, 785, 799), j2 = ramp(f, 799, 808);
        let q;
        if (f < 769) q = FOOT; else if (f < 785) { q = l3(FOOT, SH0, j1); } else if (f < 799) { q = l3(SH0, SH1, run); } else q = l3(SH1, EX, j2);
        pos = [q[0], f < 769 ? HOLDY : f < 785 ? lerp(HOLDY, SH0[1], j1) : f < 799 ? SH0[1] : lerp(SH1[1], HOLDY, j2), q[2]];
        const arc = f >= 769 && f < 785 ? 2.2 * Math.sin(Math.PI * j1) : f >= 799 && f < 808 ? 1.4 * Math.sin(Math.PI * j2) : 0;
        hop = arc;
        const dirX = f < 799 ? 1 : (EX[0] - SH1[0]), dirZ = f < 785 ? (SH0[2] - FOOT[2]) : f < 799 ? 0 : EX[2] - SH1[2];
        yaw = f < 785 ? Math.atan2(SH0[0] - FOOT[0], SH0[2] - FOOT[2]) : f < 799 ? Math.PI / 2 : Math.atan2(dirX, dirZ);
        if (f >= 808) yaw = kf(f, [[808, Math.atan2(dirX, dirZ)], [826, -1.3]]);
        tiltX = (f >= 769 && f < 785 ? -0.5 * Math.cos(Math.PI * j1) : f >= 799 && f < 808 ? -0.4 * Math.cos(Math.PI * j2) : 0) * 0.8;
        const fl = f >= 769 && f < 808, sit = ramp(f, 806, 814);
        set = { post: lerp(0.6, 1, sit) * (1 - 0.0), crouch: cr * 0.8, nod: -0.05, breath: BREATH(f), eyeOpen: [1, 1], pupil: [0.6, 0.0], lean: fl ? 0.0 : 0, ears: [{ sw: 0.3 }, { sw: 0.3 }],
          tail: { amp: fl ? 0.3 : 0.04 + 0.28 * (1 - ramp(f, 808, 822)), rate: 0.08, lift: 0.4 + 0.2 * (fl ? 1 : 0), curl: 0.3, over: f >= 808 ? 0.35 * (1 - ramp(f, 808, 826)) : 0 }, paw: [[-0.2, -0.7, 0.7, 0.62], [0.2, -0.7, 0.7, 0.62]] };
        if (f >= 808) { set.pupil = [clamp1(0.6 - 1.2 * ramp(f, 826, 834)), 0]; set.ears = [{ sw: 0.35 }, { sw: 0.35 }]; set.nod = 0.02 * Math.sin((f - 808) * 0.3) - 0.05; }
        if (f >= 836) { set.ears = [{ sw: 0.1 }, { sw: 0.1 }]; set.tail.over = 0; set.tail.amp = 0.06; }
      }
    }
    if (f > 876) return;
    catPut("cat", { pos, yaw, tiltX, hop, set }, f);
    // treat on the floor (cook lays it down at K.cat, stays until the end), cook holds it before
    if (f >= K.you - 2 && f < 860) {
      const hold = ramp(f, 696, 702);
      const lay = ramp(f, 700, 710), tp = l3(treatHand, [TR[0], HOLDY + 0.08, TR[2]], lay), tpv = f < 700 ? treatHand : tp;
      props.treat.visible = f >= 696; props.treat.position.set(...tpv); props.treat.rotation.set(0, 0.4, 0);
      const cp = COOK0, base = [C0[0] + 0.3, HOLDY, C0[2] - 1.35], cpos = l3(cp, base, ramp(f, 683, 700));
      const crouch = bump(f, K.cat - 12, K.cat - 2, K.cat + 30, K.cat + 44);
      const turnRound = ramp(f, K.night - 4, K.night + 6);
      put(P.koch, t, { pos: cpos, heading: hdg(cpos, [C0[0], 0, C0[2]]) + turnRound * 0.0, pull: 0.45, fc: 0.5, arms: ARMX.down(), look: f < K.cat + 16 ? [C0[0], HOLDY + 1.0, C0[2]] : (f < 745 ? [FOOT[0] + 1, HOLDY + 1.0, FOOT[2]] : [HIN[0] + 2, HOLDY + 1.0, HIN[2]]),
        faces: emoF([[683, "sad"], [K.you + 4, "curious"], [K.cat + 2, "happy"], [K.cat + 30, "surprised", { noFaceBlink: 1 }], [K.night + 22, "worried"]]), body: { leanF: 0.5 * crouch, bodyY: -0.5 * crouch },
        reach: [{ hand: "handA", target: f < 700 ? treatHand : add3(tpv, [0, 0.12, 0]), k: hold * (1 - ramp(f, K.cat + 8, K.cat + 20)), stretch: 0.9 }] }, cam);
    }
    // knickohr: slinks past in the back (K.night ..), later the long way around two barrels (K.patrols ..)
    knickLong(f, cam);
  }
  const clamp1 = (x) => Math.max(-1, Math.min(1, x));
  function knickLong(f, cam) {
    const peek = bump(f, 726, 734, 746, 754);
    if (f >= 722 && f < 756) { ratPut("knickohr", { pos: [HIN[0] + 0.35 + 0.6 * peek, HOLDY, HIN[2] - 0.2], yaw: Math.PI / 2 + 0.2, set: { headDown: 0.1, tail: { up: 0.2, amp: 0.2 }, sit: 0.5 * peek, earTw: 0.4 * Math.sin(f * 0.4), cheek: 0.1 }, scale: 0.4 + 0.6 * peek }, f); }
    const WT = [760, 770, 777, 783, 790, 797, 805, 812, 821, 830];
    if (f >= 760 && f < 864) {
      const ex = LONG[LONG.length - 1];
      let pos, yaw, run = RUN(f, 1.2), brake = 0;
      if (f < 830) { let i = 0; while (i < WT.length - 2 && f >= WT[i + 1]) i++; const k = cl((f - WT[i]) / (WT[i + 1] - WT[i])), a0 = LONG[i], b0 = LONG[i + 1]; pos = l3(a0, b0, k); yaw = Math.atan2(b0[0] - a0[0], b0[2] - a0[2]); }
      else { brake = bump(f, 830, 834, 838, 845); const tb = ramp(f, 840, 862), y0 = polyAt(LONG, 1).yaw; pos = l3(ex, [ex[0] - 3.4, HOLDY, ex[2] + 1.6], tb); yaw = y0 + (Math.atan2(-3.4, 1.6) - y0 + (Math.atan2(-3.4, 1.6) - y0 > Math.PI ? -2 * Math.PI : 0)) * ramp(f, 838, 850); run = f < 838 ? RUN(f, 1.2) * (1 - brake) : f < 862 ? RUN(f, 1.2) : 0; }
      ratPut("knickohr", { pos, yaw, set: { run, tail: { up: 0.3 + 0.3 * brake, amp: 0.4, side: Math.sin(f * 0.4) }, headDown: 0.2 * (1 - brake), cheek: 0.6, earBack: 0.3 + 0.5 * brake, sit: 0.35 * brake, eyeSq: 1 + 0.2 * brake }, tiltX: -0.2 * brake }, f);
    }
  }
  const catActsDummy = null;

  // ---------------------------------------------------------------- RIVER + MEDAL
  function riverActs(f, t, cam, camA) {
    if (f < 860 || f >= 1137) return;
    const D = AMETHYST.deckY, sim = CATS.simon;
    const splash = A.splash ? arr3(A.splash(f), [-31.5, -0.3, 35.5]) : [-31.5, -0.3, 35.5];
    const bowlA = W.bowlAt || A.bowlAt, bowl = bowlA ? arr3(bowlA(f), [-33 + 5 * ramp(f, K.months - 12, K.months + 14), D + 0.3, 31.0]) : [-33 + 5 * ramp(f, K.months - 12, K.months + 14), D + 0.3, 31.0];
    // crew pulls back from the rail (K.warship ..), catches itself at the splash (K.fire)
    const lurch = bump(f, K.fire - 2, K.fire + 4, K.fire + 12, K.fire + 24), duck = bump(f, K.fire - 1, K.fire + 5, K.fire + 18, K.fire + 30);
    // ---- simon
    let sp = [-30.8, D, 31.4], syaw = hdg(sp, [-30, 0, 36]) * 0 + 0.4, sset = { post: 1, nod: 0, breath: BREATH(f), eyeOpen: [1, 1], pupil: [0, 0], ears: [{}, {}], tail: { amp: 0.15, rate: 0.05, lift: 0.4 }, paw: null }, shop = 0, stiltX = 0;
    const crouch = f >= K.fire - 3 && f < K.months + 30 ? bump(f, K.fire - 3, K.fire + 3, K.months + 10, K.months + 28) : 0;
    const wy = hdg(sp, bowl);
    if (f < K.first - 6) {
      sp = [-30.8, D, 31.4];
      const look = f < K.fire ? [0.2, 0] : f < K.months + 10 ? [clamp1((bowl[0] - sp[0]) * 0.4), -0.3] : [0, 0];
      // simon: sees the bowl roll, then the rat at the stores (K.cat2 ..), steps between and chases it out of frame (K.hunting .. K.rats2)
      const chase = bump(f, K.simon + 10, K.hunting - 2, K.rats2 + 4, K.rats2 + 20), step = ramp(f, K.simon + 6, K.kept + 4);
      let pos = sp;
      if (f >= K.cat2 - 8) pos = [kf(f, [[K.cat2 - 8, -30.8], [K.simon + 14, -33.0], [K.hunting + 2, -32.6], [K.hunting + 9, -32.4], [K.hunting + 13, -31.5], [K.hunting + 19, -27.5], [K.hunting + 25, -25.6], [K.first - 6, -28.0]]), D, kf(f, [[K.cat2 - 8, 31.4], [K.hunting + 2, 31.6], [K.hunting + 9, 32.2], [K.hunting + 25, 32.5], [K.first - 6, 31.4]])];
      const running = f >= K.hunting + 9 && f < K.hunting + 28;
      syaw = f < K.cat2 ? 0.4 : f < K.hunting + 9 ? hdg(pos, [-34.4, 0, 30.8]) : f < K.hunting + 28 ? Math.PI / 2 - 0.1 : 0.0;
      sset = { post: lerp(0.5, 1, 1 - crouch), crouch: 0.9 * crouch, nod: 0.15 * crouch, breath: BREATH(f), eyeOpen: [1, 1], pupil: f < K.months + 10 ? look : f < K.cat2 + 4 ? [0.4, 0] : [-0.9 * ramp(f, K.simon, K.simon + 6), 0], ears: [{ sw: 0.3 * ramp(f, K.simon + 2, K.simon + 8) * (1 - ramp(f, K.hunting + 12, K.hunting + 18)) }, { sw: 0.3 * ramp(f, K.simon + 2, K.simon + 8) }],
        tail: { amp: 0.2 + 0.2 * (running ? 1 : 0), rate: 0.07, lift: 0.5, curl: 0.2 }, paw: running ? [[-0.2, -0.7, 0.9 * Math.sin(f * 0.8), 0.62], [0.2, -0.7, -0.9 * Math.sin(f * 0.8), 0.62]] : null, yaw: f >= K.cat2 && f < K.hunting ? -0.3 : 0 };
      shop = running ? 0.12 * Math.abs(Math.sin(f * 0.8)) : 0; stiltX = running ? -0.08 : 0;
      if (f >= K.kept - 2 && f < K.hunting + 4) sset.nod = -0.1;
      catPut("simon", { pos, yaw: syaw, set: sset, hop: shop, tiltX: stiltX }, f);
      // the grey rat: appears behind the rolling bowl at the stores (K.cat2 ..), flees right past Simon's front (K.hunting ..), off the deck end
      if (f >= K.cat2 - 6 && f < K.hunting + 28) {
        const r = kf(f, [[K.cat2 - 6, -34.9], [K.simon + 4, -34.6], [K.hunting + 2, -34.0], [K.hunting + 11, -30.0], [K.hunting + 17, -25.5], [K.hunting + 23, -21.0]]);
        const rz = kf(f, [[K.hunting + 2, 30.6], [K.hunting + 7, 33.2], [K.hunting + 17, 32.8], [K.hunting + 23, 32.0]]), fleeing = f >= K.hunting + 2;
        ratPut("grauratte", { pos: [r, D, rz], yaw: fleeing ? Math.PI / 2 : -Math.PI / 2 - 0.2, set: { run: fleeing ? RUN(f, 1.2) : 0, headDown: fleeing ? 0 : 0.8, chew: fleeing ? 0 : 1, sit: f < K.hunting - 2 ? 0.2 : 0, tail: { up: fleeing ? 0.2 : 0.4, amp: 0.35 }, earBack: fleeing ? 0.8 : 0 },
          scale: (f < K.cat2 ? 0.0001 + ramp(f, K.cat2 - 6, K.cat2 + 4) : 1) * (1 - 0.95 * ramp(f, K.hunting + 15, K.hunting + 23)) }, f);
      }
    }
    // ---- crew on the Amethyst deck (also during the medal)
    crewActs(f, t, cam, camA, { bowl, splash, lurch, duck });
    if (f >= K.first - 6) medalActs(f, t, cam, camA);
  }
  const crewPos = (f) => ({ kap: AM.kap, hin: AM.hin, aus: AM.aus, mat: AM.mat });
  function crewActs(f, t, cam, camA, X) {
    const D = AMETHYST.deckY, med = f >= K.first - 6;
    const sim = med ? [HONOUR.x, D, HONOUR.z] : [-30.8, D, 31.4];
    const eyeLook = (pos) => (f >= K.warship - 4 && f < K.fire - 2 ? [pos[0] - 0, D + 1.6, pos[2] + 3] : null);
    const names = [["kapitaen", AM.kap], ["hinter", AM.hin], ["ausguck", AM.aus], ["matrose3", AM.mat]];
    const order = [["kapitaen", 1104], ["matrose3", 1108], ["hinter", 1112], ["ausguck", 1116]];
    const ratP = [kf(f, [[1094, -32.0], [1128, -24.8]]), D + 0.4, 28.9];
    names.forEach(([n, p0], i) => {
      let pos = p0, hd = hdg(p0, [-28, 0, 36]), look = null, arms = ARMX.down(), faces = emoF([[860, "worried"], [K.fire, "shocked"], [K.fire + 14, "nervous"], [K.simon, "content"]]), body = { leanF: -0.25 * X.lurch, lean: (i % 2 ? 1 : -1) * 0.1 * X.lurch, bodyY: -0.2 * X.duck }, reach = [], action = "idle";
      if (f < K.fire - 4) { look = [pos[0], D + 1.6, pos[2] + 3]; }
      else if (f < K.months) { look = X.splash; if (n === "matrose3") reach = [{ hand: "handA", target: [pos[0] + 0.7, D + 1.4, pos[2] - 0.8], k: ramp(f, K.fire - 1, K.fire + 4) * (1 - ramp(f, K.fire + 20, K.fire + 30)), stretch: 1.0 }]; }
      else if (f < K.first - 6) { look = f < K.hunting - 4 ? X.bowl : [sim[0], D + 1.4, sim[2]]; faces = emoF([[860, "worried"], [K.fire, "shocked"], [K.fire + 14, "nervous"], [K.hunting, "curious"], [K.rats2 + 10, "content"]]); }
      if (f >= K.first - 6 && f < K.first + 60) {
        // matrose3 hangs the ribbon over Simon's head (K.first-6 .. K.first+26); the others watch Simon
        if (n === "matrose3") { pos = [HONOUR.x - 0.85, D, HONOUR.z + 0.9]; hd = hdg(pos, sim); const d2 = ramp(f, K.first + 8, K.first + 26);
          const fp = l3([sim[0] - 0.6, D + 2.0, sim[2] + 0.5], [sim[0], D + 0.98 * 1.05, sim[2] + 0.72 * 1.05], d2);
          reach = [{ hand: "handA", target: [fp[0] - 0.12, fp[1] + 0.05, fp[2] + 0.12], k: 1 - ramp(f, K.first + 28, K.first + 40), stretch: 0.9 }];
          look = [sim[0], D + 1.3, sim[2]]; body = { leanF: 0.15 * (1 - ramp(f, K.first + 26, K.first + 40)) }; faces = emoF([[K.first - 8, "proud"], [K.first + 34, "content"], [K.first + 50, "happy", { blush: 1 }]]); }
        else { look = [sim[0], D + 1.5, sim[2]]; faces = emoF([[K.first - 8, "content"], [K.first + 20, "proud"]]); }
      }
      if (f >= K.first + 60 && f < 1137) { look = [sim[0], D + 1.6, sim[2]]; faces = emoF([[K.first + 60, "proud"], [1096, "stare", { noFaceBlink: 1 }]]); }
      if (med && f >= K.first + 60) {   // heads turn to the rat in order: simon, kapitaen, matrose3, hinter, ausguck
        const idx = order.findIndex(([nm]) => nm === n), tr = idx >= 0 ? ramp(f, order[idx][1], order[idx][1] + 6) : 0;
        if (tr > 0) { look = l3([sim[0], D + 1.6, sim[2]], [ratP[0], D + 1.2, ratP[2]], tr); }
      }
      if (n === "matrose3" && med && f < K.first + 28) pos = pos;
      if (n === "matrose3" && f >= K.first + 40 && f < 1137) { pos = [HONOUR.x - 1.5, D, HONOUR.z + 0.9]; hd = hdg(pos, sim); }
      put(P[n], t, { pos, heading: hd, pull: 0.45, fc: 0.5, arms, look, faces, body, reach, action, life: 0.4 }, cam);
    });
  }
  function medalActs(f, t, cam, camA) {
    const D = AMETHYST.deckY, sim = [HONOUR.x, D, HONOUR.z], mp = props.medal;
    // swing: lifted over the head (K.first-6 .. K.first+26), then a damped pendulum; the third swing ends at K.first+98 ...
    const down = ramp(f, K.first + 8, K.first + 28), hang = f >= K.first + 28;
    const swF = f - (K.first + 28), ang = hang ? 0.7 * Math.exp(-swF / 80) * Math.cos(swF * (2 * Math.PI) / 30 + 0.0) : 0;
    const simPos = sim, sh = 1.55 * 1.0, neckH = D + 1.35 * 1.55 * 0.52 + 0.3;
    const neck = [sim[0], D + 0.98 * 1.05, sim[2] + 0.72 * 1.05];
    const fly = !hang ? l3([sim[0] - 0.6, D + 2.0, sim[2] + 0.5], neck, down) : neck;
    const medalDown = f < K.first + 28 ? 0 : 1;
    mp.set(fly, null, ang, 0.34 * (hang ? 1 : 0.1 + 0.9 * down));
    mp.g.visible = f >= K.first - 6 && f < 1137;
    // simon: stands up straight, eyes follow the medal twice, the third time they snap to the back
    const mw = mp.mid(), dx = mw[0] - sim[0], follow = clamp1(dx * 1.6), snap = ramp(f, 1098, 1101);
    const ratP = [kf(f, [[1094, -32.0], [1128, -24.8]]), D + 0.4, 28.9];
    const pup = f < 1098 ? [follow, -0.5] : [clamp1((ratP[0] - sim[0]) * 0.4), 0.2];
    const proud = ramp(f, K.first - 4, K.first + 12);
    catPut("simon", { pos: sim, yaw: f < 1101 ? 0.1 : kf(f, [[1101, 0.1], [1112, -0.5]]), set: { post: 1, nod: f < 1098 ? 0.12 : -0.05, yaw: f >= 1099 ? -0.5 * ramp(f, 1099, 1106) : 0, breath: BREATH(f), eyeOpen: [1, 1], pupil: pup, ears: [{ sw: 0.3 * snap }, { sw: 0.3 * snap }], tail: { amp: 0.08, rate: 0.05, lift: 0.5 }, paw: null } }, f);
    // the shadow of a rat in the back (K.first+60 .. ): grauratte crosses, low and dark
    if (f >= 1094 && f < 1130) ratPut("grauratte", { pos: ratP, yaw: Math.PI / 2, set: { run: RUN(f, 1.3), tail: { up: 0.2, amp: 0.3 }, earBack: 0.5, eyesOnly: false }, scale: 0.9 }, f);
  }
  // ---------------------------------------------------------------- rope hands for the hook / callback
  const ropeHands = (f) => {
    const hook = f < 1137, ff = hook ? Math.min(f, 105) : f;
    const bx = hook ? hookBlau(ff).x : blauCb(f), bz = hook ? hookBlau(ff).z : ZL, hx = hook ? hookHinter(ff).x : blauCb(f) + DXH, hz2 = ZL;
    const gp = (x, z) => [x - 0.32, QY + 1.1, z - 0.2];
    const out = { a: gp(bx, bz), b: gp(hx, hz2) };
    if (hook) { out.a[2] = Math.max(out.a[2], BED.z + BED.r + GAP); }
    return out;
  };
  return { P, act, props, where: whereFn, head: headFn, ropeHands, reach: REACHLOG, notch: NOTCH, cats: CATS, rats: RATS, ownLid: true };
}
