// icecast.js - CAST + ACTING for "How He Got Rich Selling Ice" (Frederic Tudor). Owner: cast builder.
// makeIceCast(scene, { words, talk }) -> { cast, P, act(f, t, ctx), handPos, hatTop, where, featured, holds, FEATURED }
//   f   = VOICE frame (ice_layout SHOTS / words.json), t = world seconds the pieces animate on (t = f/30 unless the lead remaps)
//   ctx = { cam (THREE camera, REQUIRED for faceCam/gaze), groundAt?(x,z) -> y, W?(sf) -> world s of voice frame sf (slow-mo),
//           shipA?(f) -> {x,y,z} deck spot for Tudor on brig A (Boston -> Martinique) }
// act() positions + poses EVERY piece: visible only inside its windows (TRACK below = the acting plan per line of PLAN.md).
// Costume (coat / hats / moustache / glasses / props) is added on top of StickPuppet here, stick3d.js is untouched.
// LOOP: from LOOP_SWAP (under the scarf wipe) Tudor replays his hook window on frames f-END (<= 0), so frame END == frame 0.
import * as THREE from "three";
import { StickPuppet } from "./stick3d.js";
import * as PR from "./props.js";
import { SPOT, R, SHOTS, LOOP, END, PRE, SHIP_A } from "./stories/ice_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const spr = (u, z = 0.45, w = 2 * Math.PI * 2.6) => { if (u <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); };
const INKM = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
const M = (c, r = 0.6, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const DECK = 0.6;                 // hero dock / Martinique jetty deck height (used only when ctx.groundAt is absent)
export const LOOP_SWAP = 1886;           // Tudor jumps back to his opening pose here (under the scarf wipe 1878-1897)

// ================================================================ costume (added onto a StickPuppet)
const LATHE = {
  long:  [[0.06, 1.64], [0.11, 1.6], [0.145, 1.52], [0.155, 1.4], [0.16, 1.22], [0.18, 1.04], [0.205, 0.86], [0.225, 0.72]],
  waist: [[0.06, 1.63], [0.11, 1.59], [0.14, 1.52], [0.15, 1.38], [0.155, 1.2], [0.158, 1.03], [0.152, 0.97]],
  tunic: [[0.06, 1.63], [0.11, 1.59], [0.14, 1.52], [0.152, 1.38], [0.16, 1.2], [0.175, 1.0], [0.185, 0.9]],
  robe:  [[0.06, 1.64], [0.11, 1.6], [0.145, 1.52], [0.16, 1.38], [0.175, 1.15], [0.235, 0.78], [0.3, 0.36], [0.31, 0.3]],
};
const rAt = (prof, y) => { for (let i = 0; i + 1 < prof.length; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y <= y0 && y >= y1) return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return prof[prof.length - 1][0]; };
function addCoat(body, kind, col, { buttons = null, trim = null } = {}) {
  const prof = LATHE[kind], g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 28)   // bottom->top = outward normals;
  const m = new THREE.Mesh(g, M(col, 0.78, 0, { side: THREE.DoubleSide })); m.castShadow = true; body.add(m);
  const ink = new THREE.Mesh(g, INKM); ink.scale.set(1.13, 1, 1.13); m.add(ink);
  if (buttons) { const bg = new THREE.SphereGeometry(0.02, 8, 6), bm = M(buttons, 0.3, 0.9); for (const y of [1.44, 1.3, 1.16, 1.02]) { if (y < prof[prof.length - 1][1]) continue; const b = new THREE.Mesh(bg, bm); b.position.set(0, y, rAt(prof, y) + 0.008); body.add(b); } }
  if (trim) { const tg = new THREE.TorusGeometry(1, 0.022, 6, 28); const yb = prof[prof.length - 1][1] + 0.03; const t = new THREE.Mesh(tg, M(trim, 0.6)); t.rotation.x = Math.PI / 2; const r = rAt(prof, yb) + 0.004; t.scale.set(r, r, 1); t.position.y = yb; body.add(t); }
  return m;
}
/** hats live in a group on the head (follow nod / yaw); .top = anchor for the crown / question mark */
function addHat(head, kind, col, band) {
  const g = new THREE.Group(), top = new THREE.Object3D(); g.add(top); head.add(g);
  const m = M(col, 0.55);
  const add = (geo, mat, x, y, z, ink = 1.07) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); if (ink) { const i = new THREE.Mesh(geo, INKM); i.scale.setScalar(ink); o.add(i); } return o; };
  if (kind === "top" || kind === "tall") { const h = kind === "tall" ? 0.46 : 0.48, br = kind === "top" ? 0.42 : 0.33;   // (lead r2) taller crown + wider brim: never reads as a bun
    add(new THREE.CylinderGeometry(0.215, 0.19, h, 24), m, 0, 0.3 + h / 2, 0); add(new THREE.CylinderGeometry(br, br, 0.04, 28), m, 0, 0.3, 0, 1.04);
    if (band) add(new THREE.CylinderGeometry(0.2, 0.196, 0.07, 24), M(band, 0.5), 0, 0.355, 0, 0).scale.set(1.03, 1, 1.03); top.position.y = 0.3 + h; }
  if (kind === "bowler") { const d = add(new THREE.SphereGeometry(0.24, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.3, 0); d.scale.y = 1.15;
    add(new THREE.CylinderGeometry(0.33, 0.33, 0.028, 28), m, 0, 0.3, 0, 1.04); if (band) add(new THREE.CylinderGeometry(0.243, 0.243, 0.05, 22), M(band, 0.5), 0, 0.33, 0, 0); top.position.y = 0.58; }
  if (kind === "cap" || kind === "flat") { const k = kind === "cap" ? 1 : 0.94; const c = add(new THREE.SphereGeometry(0.36 * k, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.23, -0.01); c.scale.set(1.04, kind === "cap" ? 0.62 : 0.45, 1.08);
    const v = add(new THREE.CylinderGeometry(0.24 * k, 0.24 * k, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), m, 0, 0.27, 0.2, 1.06); v.rotation.x = -0.18;
    if (kind === "cap") add(new THREE.SphereGeometry(0.045, 8, 6), m, 0, 0.455, 0); top.position.y = kind === "cap" ? 0.47 : 0.4; }
  if (kind === "kepi") { const c = add(new THREE.CylinderGeometry(0.25, 0.31, 0.24, 24), m, 0, 0.41, -0.02); c.rotation.x = -0.12;
    add(new THREE.CylinderGeometry(0.305, 0.31, 0.05, 24), M(band || "#e0b050", 0.4, 0.6), 0, 0.33, 0, 0);
    const v = add(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), M("#1a1a1e", 0.3), 0, 0.3, 0.2, 1.06); v.rotation.x = -0.25; top.position.y = 0.54; }
  if (kind === "turban") { const d = add(new THREE.SphereGeometry(0.355, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.2, 0); d.scale.set(1.04, 0.95, 1.04);
    const r = add(new THREE.TorusGeometry(0.335, 0.075, 8, 28), M(band || col, 0.6), 0, 0.25, 0, 1.05); r.rotation.x = Math.PI / 2;
    add(new THREE.SphereGeometry(0.045, 10, 8), M("#e0b050", 0.25, 1), 0, 0.33, 0.39, 0); top.position.y = 0.56; }
  if (kind === "straw") { add(new THREE.CylinderGeometry(0.44, 0.46, 0.025, 30), m, 0, 0.31, 0, 1.03); add(new THREE.CylinderGeometry(0.21, 0.23, 0.17, 24), m, 0, 0.39, 0);
    add(new THREE.CylinderGeometry(0.234, 0.234, 0.05, 24), M(band || "#3a2a1a", 0.6), 0, 0.34, 0, 0); top.position.y = 0.48; }
  return { g, top };
}
function addMoustache(head) { const g = new THREE.Group(); head.add(g); const geo = new THREE.SphereGeometry(0.06, 12, 8), m = M("#2a1a10", 0.7);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(geo, m); o.scale.set(1.5, 0.48, 0.6); o.position.set(s * 0.066, -0.098, 0.322); o.rotation.z = s * 0.32; g.add(o); } return g; }
function addGlasses(head) { const g = new THREE.Group(); head.add(g); const m = M("#3a2a12", 0.35, 0.6), geo = new THREE.TorusGeometry(0.098, 0.012, 6, 24);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(geo, m); o.position.set(s * 0.112, 0.02, 0.352); o.rotation.y = s * 0.3; g.add(o); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 6), m); b.rotation.z = Math.PI / 2; b.position.set(0, 0.04, 0.37); g.add(b); return g; }
/** dress a StickPuppet: L = { coat, coatKind, hat, hatCol, band, base, scarf (keep), moustache, glasses, buttons, trim, crook } */
function dress(p, L) {
  const U = p.inner.userData, body = U.body, head = U.head, c = p.costume = { L };
  if (L.coat) c.coat = addCoat(body, L.coatKind || "waist", L.coat, { buttons: L.buttons, trim: L.trim });
  if (L.hat) { c.hat = addHat(head, L.hat, L.hatCol || "#1b1b20", L.band); c.hat.g.rotation.z = L.crook || 0; c.hat.g.position.x = (L.crook || 0) * 0.15; }
  if (L.moustache) c.moustache = addMoustache(head);
  if (L.glasses) c.glasses = addGlasses(head);
  if (!L.scarf) for (const m of U.scarf) m.visible = false;
  else { // scarf tail on a pivot at its top so wind can lift it
    const tail = U.scarf[1], piv = new THREE.Group(); piv.position.set(0.07, 1.6, 0.11); body.add(piv); body.remove(tail); tail.position.set(0, -0.15, 0); tail.rotation.set(0, 0, 0); piv.add(tail);
    const t2 = tail.clone(); t2.position.set(0, -0.36, 0.0); t2.scale.set(0.9, 0.8, 1); piv.add(t2); c.scarfPivot = piv; c.scarfTail2 = t2; }
  if (L.base) U.base.children[0].material = M(L.base, 0.3, 0.05);
  PR.shadowAll(p.inner);
  return p;
}

// ================================================================ horse piece (chestnut, harness, game-piece base) + ice cutter
function limbM(par, a, b, r, m, ink = 1.12) { const d = b.clone().sub(a), L = d.length(); const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 4, 12), m);
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); par.add(o); if (ink) { const i = new THREE.Mesh(o.geometry, INKM); i.scale.set(ink, 1 + (ink - 1) * 0.3, ink); o.add(i); } return o; }
export class Horse {
  constructor({ coat = "#a4562a", mane = "#3e2412", harness = "#3a2416", brass = "#e0b050", cutter = true } = {}) {
    const o = this.object = new THREE.Group(), body = this.body = new THREE.Group(); o.add(body);
    const cm = M(coat, 0.6), dm = M(mane, 0.75), hm = M(harness, 0.55), bm = M(brass, 0.3, 1), hoofM = M("#2a1d14", 0.5);
    // oval base board with brass rim (game piece)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.12, 48), M("#7a5530", 0.35)); base.scale.set(1.15, 1, 2.75); base.position.y = 0.06; o.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.022, 8, 56), M("#e0b050", 0.3, 1)); rim.rotation.x = Math.PI / 2; rim.scale.set(1.15, 2.75, 1); rim.position.y = 0.12; o.add(rim);
    // torso / neck / head
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.92, 8, 20), cm); torso.rotation.x = Math.PI / 2; torso.scale.set(0.86, 1, 1); torso.position.set(0, 1.24, 0); body.add(torso);
    { const i = new THREE.Mesh(torso.geometry, INKM); i.scale.set(1.07, 1.03, 1.07); torso.add(i); }
    limbM(body, V(0, 1.38, 0.5), V(0, 1.92, 0.86), 0.17, cm);
    const hd = this.head = new THREE.Group(); hd.position.set(0, 1.96, 0.9); body.add(hd);
    limbM(hd, V(0, 0.02, -0.02), V(0, -0.2, 0.42), 0.15, cm);
    const muz = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10), M("#6e3a1c", 0.6)); muz.position.set(0, -0.22, 0.45); muz.scale.set(0.95, 0.85, 1); hd.add(muz);
    { const i = new THREE.Mesh(muz.geometry, INKM); i.scale.setScalar(1.08); muz.add(i); }
    for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), M("#1a0c06", 0.8)); n.position.set(s * 0.06, -0.2, 0.585); n.rotation.x = -0.4; hd.add(n);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), cm); ear.position.set(s * 0.08, 0.17, -0.04); ear.rotation.set(-0.25, 0, s * -0.25); hd.add(ear);
      { const i = new THREE.Mesh(ear.geometry, INKM); i.scale.setScalar(1.15); ear.add(i); }
      // cartoon eye: white + ink ring + pupil, on the side of the head looking forward-out
      const e = new THREE.Group(); e.position.set(s * 0.135, 0.04, 0.1); e.rotation.y = s * (Math.PI / 2 - 0.55); hd.add(e);
      e.add(new THREE.Mesh(new THREE.CircleGeometry(0.068, 24), new THREE.MeshBasicMaterial({ color: "#ffffff" })));
      const rr = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.013, 6, 28), new THREE.MeshBasicMaterial({ color: "#121010" })); rr.position.z = 0.003; e.add(rr);
      const pu = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), new THREE.MeshBasicMaterial({ color: "#121010" })); pu.position.set(0.018, 0, 0.006); e.add(pu);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); gl.position.set(0.028, 0.01, 0.008); e.add(gl);
      (this.eyes ||= []).push(e); }
    // mane (stepped tufts along the neck) + forelock, tail
    for (let k = 0; k < 6; k++) { const u = k / 5, tf = new THREE.Mesh(PR.rbox(0.07, 0.16, 0.12, 0.03), dm); tf.position.set(0, lerp(1.52, 2.1, u), lerp(0.36, 0.84, u)); tf.rotation.x = -0.6; body.add(tf); }
    const tail = this.tail = new THREE.Group(); tail.position.set(0, 1.36, -0.72); body.add(tail); limbM(tail, V(0, 0, 0), V(0, -0.55, -0.22), 0.07, dm);
    // legs: hip pivots, two segments + hoof
    this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => { const hp = new THREE.Group(); hp.position.set(sx * 0.17, 1.04, sz * 0.5); body.add(hp);
      limbM(hp, V(0, 0, 0), V(0, -0.42, 0), 0.075, cm); const kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn); limbM(kn, V(0, 0, 0), V(0, -0.4, 0), 0.058, cm);
      const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.1, 12), hoofM); hf.position.y = -0.45; kn.add(hf); return { hp, kn, front: sz > 0, ph: [0, Math.PI, Math.PI, 0][i] }; });
    // harness: collar + hames, girth + back pad, bridle, traces
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.065, 8, 24), hm); col.position.set(0, 1.54, 0.6); col.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.54, 0.36).normalize()); body.add(col);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), bm); h.position.set(s * 0.2, 1.58, 0.6); h.rotation.x = -0.6; body.add(h); }
    const girth = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.032, 6, 28), hm); girth.scale.set(0.88, 1, 1); girth.position.set(0, 1.24, 0.12); body.add(girth);
    const pad = new THREE.Mesh(PR.rbox(0.34, 0.06, 0.3, 0.03), hm); pad.position.set(0, 1.56, 0.12); body.add(pad);
    const buckle = new THREE.Mesh(PR.rbox(0.06, 0.06, 0.02, 0.01), bm); for (const s of [-1, 1]) { const b = buckle.clone(); b.position.set(s * 0.285, 1.12, 0.12); b.rotation.y = s * Math.PI / 2; body.add(b); }
    const brid = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 6, 20), hm); brid.position.set(0, -0.12, 0.33); brid.rotation.x = 0.6; hd.add(brid);
    this.collar = new THREE.Object3D(); this.collar.position.set(0, 1.5, 0.62); body.add(this.collar);
    if (cutter) { const ct = this.cutter = new THREE.Group(); ct.position.set(0, 0, -2.05); o.add(ct); const wood = M("#8a5a32", 0.7), iron = M("#8e959e", 0.3, 0.9);
      for (const s of [-1, 1]) { const rn = new THREE.Mesh(PR.rbox(0.06, 0.07, 1.0, 0.02), wood); rn.position.set(s * 0.27, 0.05, 0); ct.add(rn); limbM(ct, V(s * 0.2, 0.12, -0.35), V(s * 0.3, 0.86, -0.9), 0.025, wood, 0); }
      for (const z of [-0.35, 0.35]) { const b = new THREE.Mesh(PR.rbox(0.6, 0.05, 0.06, 0.02), wood); b.position.set(0, 0.13, z); ct.add(b); }
      const bl = new THREE.Mesh(PR.rbox(0.03, 0.26, 0.78, 0.01), iron); bl.position.set(0, 0.0, 0.02); ct.add(bl);
      for (let k = 0; k < 6; k++) { const tth = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4), iron); tth.rotation.x = Math.PI; tth.position.set(0, -0.15, -0.3 + k * 0.12); ct.add(tth); }
      const st = new THREE.Mesh(PR.rbox(0.72, 0.05, 0.05, 0.02), wood); st.position.set(0, 0.5, 0.62); ct.add(st);
      for (const s of [-1, 1]) { limbM(ct, V(s * 0.27, 0.1, 0.5), V(s * 0.3, 0.5, 0.62), 0.02, wood, 0); limbM(o, V(s * 0.3, 0.5, -1.43), V(s * 0.2, 1.42, 0.56), 0.017, hm, 0); } }
    PR.shadowAll(o);
  }
  /** phase = stride phase (radians, from distance travelled), moving 0..1, nod add, t for idle life */
  pose(t, { phase = 0, moving = 0, nod = 0 } = {}) {
    for (const L of this.legs) { const p = phase + L.ph; L.hp.rotation.x = -0.42 * moving * Math.sin(p) + (1 - moving) * 0.02 * Math.sin(t * 1.3 + L.ph);
      L.kn.rotation.x = moving * (L.front ? 1.1 : 0.8) * Math.max(0, Math.sin(p + 1.25)); }
    this.body.position.y = 0.035 * moving * Math.abs(Math.sin(phase)) + 0.01 * Math.sin(t * 2.1);
    this.body.rotation.x = 0.025 * moving * Math.sin(phase * 2);
    this.head.rotation.x = 0.1 * moving * Math.sin(phase * 2 + 0.6) + 0.05 * Math.sin(t * 1.4) + nod;
    this.tail.rotation.set(0.15 * Math.sin(t * 1.9), 0, 0.22 * Math.sin(t * 2.6) + 0.15 * moving * Math.sin(phase));
    const bl = ((t + 0.7) % 3.4) < 0.1 ? 0.12 : 1; for (const e of this.eyes) e.scale.y = bl;
  }
  anchor(which = "collar", out = V()) { this.object.updateMatrixWorld(true); return (which === "head" ? this.head : this.collar).getWorldPosition(out); }
}

// ================================================================ costume props the cast builds itself (key, key ring, small paper, ledger, stool)
function costumeProps(scene) {
  const g = (f) => { const o = f(); o.visible = false; PR.shadowAll(o); scene.add(o); return o; };
  const brass = M("#d8a640", 0.3, 0.9), iron = M("#4a4a50", 0.4, 0.8);
  const key = g(() => { const o = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 20), iron); r.position.y = 0.1; o.add(r);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), iron); s.position.y = -0.22; o.add(s);
    for (const y of [-0.38, -0.44]) { const b = new THREE.Mesh(PR.rbox(0.1, 0.035, 0.03, 0.008), iron); b.position.set(0.05, y, 0); o.add(b); } return o; });
  const ring = g(() => { const o = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 18), brass); o.add(r);
    for (const a of [-0.5, 0.3]) { const k = new THREE.Mesh(PR.rbox(0.025, 0.16, 0.015, 0.006), brass); k.position.set(Math.sin(a) * 0.08, -0.12, 0); k.rotation.z = a; o.add(k); } return o; });
  const paper = g(() => { const o = new THREE.Group(); const p = new THREE.Mesh(PR.rbox(0.3, 0.4, 0.012, 0.004), M("#efe8d4", 0.9)); o.add(p);
    for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(PR.rbox(0.22, 0.018, 0.004, 0.002), M("#6a6660", 0.9)); l.position.set(0, 0.12 - k * 0.06, 0.008); o.add(l); } return o; });
  const ledger = g(() => { const o = new THREE.Group(); o.add(new THREE.Mesh(PR.rbox(0.26, 0.34, 0.06, 0.012), M("#7a2a22", 0.6)));
    const pg = new THREE.Mesh(PR.rbox(0.24, 0.32, 0.045, 0.006), M("#f2ead6", 0.9)); pg.position.x = 0.012; o.add(pg); return o; });
  const stool = g(() => PR.crate({ seed: 5, size: 0.45, wood: "#8a6a48" }));
  return { key, ring, paper, ledger, stool };
}

// ================================================================ the cast
const LOOKS = {   // one accent colour per role + hat (PLAN.md cast table)
  tudor:     { accent: "#f2c12e", scarf: true, coat: "#1f2f5c", coatKind: "long", buttons: "#d8a640", hat: "top", hatCol: "#18181d", band: "#2a3f7a", crook: 0.12, base: "#1f8a8a", seed: 3 },
  boston1:   { accent: "#7a4a26", coat: "#7a4a26", coatKind: "waist", buttons: "#d8a640", hat: "tall", hatCol: "#4a2e1a", band: "#2a1a10", moustache: true, base: "#8a5a30", seed: 1 },
  boston2:   { accent: "#8a2228", coat: "#8a2228", coatKind: "long", buttons: "#d8a640", hat: "bowler", hatCol: "#231c1e", glasses: true, base: "#7a4a5a", seed: 2 },
  boston3:   { accent: "#8c8e92", coat: "#8c8e92", coatKind: "long", hat: "top", hatCol: "#55575c", band: "#2c2d30", base: "#6a6a6a", seed: 4 },
  newsboy:   { accent: "#b8561f", coat: "#d8c49a", coatKind: "waist", hat: "cap", hatCol: "#b8561f", base: "#a07a4a", seed: 5, height: 1.45 },
  merchantM: { accent: "#2f8a4a", coat: "#2f8a4a", coatKind: "waist", buttons: "#e8e0c8", hat: "straw", hatCol: "#e2c47a", band: "#2f8a4a", base: "#c2a060", seed: 6 },
  jailer:    { accent: "#56677a", coat: "#56677a", coatKind: "tunic", buttons: "#e0b050", hat: "kepi", hatCol: "#56677a", band: "#c8a040", base: "#5a5a62", seed: 7 },
  wyeth:     { accent: "#7a5a3a", coat: "#7a5a3a", coatKind: "waist", hat: "flat", hatCol: "#4a3624", base: "#8a6a40", seed: 8 },
  calc1:     { accent: "#1f2f6a", coat: "#efe4c8", coatKind: "robe", trim: "#1f2f6a", hat: "turban", hatCol: "#1f2f6a", band: "#efe4c8", base: "#b08a50", seed: 9 },
  calc2:     { accent: "#1f2f6a", coat: "#efe4c8", coatKind: "robe", trim: "#1f2f6a", hat: "turban", hatCol: "#efe4c8", band: "#1f2f6a", base: "#b08a50", seed: 10, moustache: true },
  worker1:   { accent: "#5a6a7a", coat: "#5a6a7a", coatKind: "waist", hat: "flat", hatCol: "#3a3a40", base: "#6a6a5a", seed: 11 },
  worker2:   { accent: "#7a6248", coat: "#7a6248", coatKind: "waist", hat: "cap", hatCol: "#5a4a3a", base: "#6a6a5a", seed: 12 },
  drinker1:  { accent: "#e8e0c8", coat: "#e8e0c8", coatKind: "long", hat: "straw", hatCol: "#d8b870", band: "#c0392b", base: "#c2a060", seed: 13 },
  drinker2:  { accent: "#3a5a9a", coat: "#3a5a9a", coatKind: "long", buttons: "#d8a640", hat: "bowler", hatCol: "#2a2a30", base: "#5a7a9a", seed: 14 },
  drinker3:  { accent: "#7a4a8a", coat: "#7a4a8a", coatKind: "waist", hat: "top", hatCol: "#2a2026", band: "#e0b050", base: "#7a4a5a", seed: 15 },
};

// tudor expression vocabulary (PLAN: idea / confident / laughed at / shock / defeat / thinking / realisation / success)
const ARMX = {   // custom arm poses ([L, R]; R = handA) for actions stick3d does not have
  saw: (t) => { const s = Math.sin(t * 9.5); return [[0.95, 0.85 + 0.35 * s, 1.15 + 0.28 * s], [0.95, 0.85 + 0.35 * s, 1.15 + 0.28 * s]]; },
  hatfix: () => [[0.3, 0.25, 0], [2.55, 1.55, 0.45]],
  hatlift: (t, si) => { const k = spr(si), d = spr(si - 0.45); return [[0.32, 0.3, 0.1], [lerp(0.4, 2.75, k) - 0.35 * d, lerp(0.5, 1.15, k), 0.35]]; },
  belly: (t) => [[0.62, 1.95 + 0.1 * Math.sin(t * 19), 1.12], [0.62, 1.95 + 0.1 * Math.sin(t * 19 + 1), 1.12]],
  crossed: () => [[0.72, 2.35, 1.28], [0.82, 2.25, 1.22]],
  defeat: () => [[0.07, 0.08, 0.05], [0.07, 0.08, 0.05]],
  present: () => [[0.35, 0.3, 0.1], [1.25, 0.25, 0.85]],   // one open hand toward the thing
  coins: () => [[0.3, 0.25, 0.1], [1.15, 0.45, 1.25]],
  drink: (t, si) => { const u = (si % 2.2) / 2.2, k = sm(u / 0.2) * (1 - sm((u - 0.6) / 0.2)); return [[0.35, 0.3, 0.1], [0.55 + 0.1 * k, 1.5 + 1.0 * k, 0.85 + 0.25 * k]]; },
};
const BODYX = { saw: { leanF: 0.14, nod: 0.22 }, defeat: { leanF: 0.22, nod: 0.35 }, belly: { leanF: -0.1 }, present: { leanF: -0.04 } };

/** convert helpers (frames -> world seconds via W) */
const seqO = (f, list, W) => { let i = 0; while (i + 1 < list.length && f >= list[i + 1][0]) i++; const c = list[i], p = i > 0 ? list[i - 1] : null;
  return { action: c[1], emotion: c[2], actionStart: W(c[0]), prev: p ? { action: p[1], actionStart: W(p[0]), emotion: p[2] } : undefined, ...(c[3] || {}) }; };
const FXc = (l, W) => l && l.map(([sf, e, o]) => [W(sf), e, o || {}]);

// ================================================================ the acting plan (voice frames). One entry per window:
// { a, b, at:[x,z(,y)] | f=>[x,z(,y)], seq:[[f, action, emotion, extra]], faces:[[f, emo, fx]], beats:[f], look:[x,y,z]|f=>..., head:[x,z]|angle, fc, talk, cust(p,o,f,t,env) }
function buildTracks(env) {
  const S = SPOT, HT = S.tudorHero, BLK = S.heroBlock, FT = [1.0, 48.0], TN = [-1.2, 46.8];   // TN (r4): Tudor clear of the block (wait / no cold / warm air)   // FT = Tudor beside the crate (fruit / cooler / sawdust)
  const DROP = [BLK[0] + 1.55, DECK + 2.35, BLK[1] + 0.9];                // the drop on the hero block's +X edge (hook + loop look target)
  const LAU = S.laughers, LAUC = [(LAU[0][0] + LAU[1][0] + LAU[2][0]) / 3, DECK + 1.55, (LAU[0][1] + LAU[1][1] + LAU[2][1]) / 3];
  const headOf = (xz, y = 0) => [xz[0], y + 1.5, xz[1]];
  const MART_T = [38.3, 43.3], MART_ICE = [41.0, 0.45, 43.3], SHED_M = [46.4, 48.2];
  const PRISON_T = [S.prisonDoor[0], S.prisonDoor[1] - 2.2], JAIL = [S.prisonDoor[0] + 1.5, S.prisonDoor[1] + 1.6];
  const CALC_T = [32.25, -43.45], CALC_CRATE = [32.6, 0.9, -41.6];   // (r4) Tudor beside the crate, never behind it
  const HAV_T = [50.4, -18.4], DRK = S.icehouses.map(([x, z]) => [x - 3.1, z + 1.9]);
  const QUAY_T = [-29.3, -19.8], SELLER = [-28.9, -16.6], QUAY_B = [-29.3, -28.6];   // (lead fix) on the quay, not in the harbour
  const HX0 = S.pondHorse[0] - 1.5, HZ = S.pondHorse[1];
  const horseX = (f) => HX0 + 5.5 * sm((f - 1157) / 93);
  env.horseX = horseX; env.HZ = HZ;
  const shipDeck = (f, ctx) => { if (ctx.shipA) { const s = ctx.shipA(f); if (s) return [s.x, s.z, s.y]; }
    const a = S[SHIP_A.from], b = S[SHIP_A.to], u = sm((f - SHIP_A.f0) / (SHIP_A.f1 - SHIP_A.f0)); return [lerp(a[0], b[0], u) - 0.6, lerp(a[1], b[1], u) + 0.6, 0.9]; };
  const T = {};
  // ------------------------------------------------------------ TUDOR
  T.tudor = [
    { a: -40, b: 72, at: HT, look: DROP, head: [-2.9, 49.3], fc: 0.9,   /* (r4) body square to the opening lens */   /* (r3) body ~30 deg off the lens: 3/4 front, never a back */ lookPull: 0.6, look0: "world",   // HOOK (also the loop target: f<=0 replays this window)
      seq: [[0, "idle", "surprised"], [31, "pointup", "surprised"], [54, "shock", "scared"]],
      faces: [[0, "surprised", { look: "cam" }], [33, "shocked", { look: "world" }], [57, "scared", { look: "cam" }]], beats: [35, 58] },
    { a: 72, b: 171, at: HT, look: LAUC, fc: 0.6,                       // LAUGH: proud -> irritated
      seq: [[72, "hips", "proud"], [94, "tada", "proud"], [111, "hips", "cocky"], [143, "shrug", "nervous"], [160, "hips", "angry"]],
      faces: [[72, "proud", { look: "cam" }], [96, "happy", { look: "cam" }], [113, "cocky", { look: "cam" }], [129, "surprised", { look: "world" }], [149, "nervous", { look: "world" }]],
      beats: [75, 98, 115, 151, 158] },
    { a: 171, b: 211, at: HT, fc: 0.8, lookCam: true,                  // TUDOR 23: straightens hat, confident grin
      seq: [[171, "hatfix", "determined"], [189, "hips", "smug"]],
      faces: [[172, "smug", { look: "cam" }], [191, "happy", { look: "cam" }]], beats: [178, 193] },
    { a: 211, b: 266, at: S.pondSaw, head: Math.PI * 0.62, fc: 0.35, look: [S.pondSaw[0] + 0.9, 0.1, S.pondSaw[1] - 0.6],   // saws pond ice
      seq: [[211, "saw", "determined", { lifeK: 0 }], [248, "lift", "strain"]],
      faces: [[212, "determined", { look: "world" }], [236, "happy", { look: "cam" }], [250, "strain", {}]], beats: [215, 221, 249] },
    { a: 266, b: 296, at: QUAY_T, head: SELLER, fc: 0.45, look: headOf(SELLER),   // buys the ship: hands over coins
      seq: [[266, "coins", "proud"], [284, "beat", "happy"]],
      faces: [[267, "proud", { look: "world" }], [286, "happy", { look: "cam" }]], beats: [268, 288] },
    { a: 296, b: 336, at: shipDeck, fc: 0.75,                           // waves from the ship
      seq: [[296, "wave", "happy"], [316, "tada", "proud"]],
      faces: [[297, "happy", { look: "cam" }], [318, "proud", { look: "cam" }]], beats: [301, 319] },
    { a: 379, b: 457, at: (f) => [lerp(-30.6, -28.4, sm((f - 383) / 30)), -28.6], fc: 0.4,   // SLIPPERY: background stroll -> slips
      head: Math.PI / 2,
      seq: [[379, "walk", "proud"], [412, "fall", "shocked"], [425, "sit", "dazed"], [444, "sit", "wince"]],
      faces: [[379, "proud", { look: "cam" }], [412, "shocked", { look: "cam" }], [426, "dazed", {}], [445, "wince", { look: "cam" }]], cust: "slip" },
    { a: 457, b: 556, at: (f, ctx) => (f < 484 ? shipDeck(f, ctx) : [lerp(S.martDock[0], MART_T[0], sm((f - 484) / 10)), lerp(S.martDock[1], MART_T[1], sm((f - 484) / 10))]),
      look: MART_ICE, fc: 0.6,                                          // ARRIVE: thrilled -> unsure
      seq: [[457, "wave", "happy"], [480, "tada", "happy"], [494, "idle", "surprised"], [513, "shrug", "worried"], [536, "defeat", "sad"]],
      faces: [[458, "happy", { look: "cam" }], [482, "happy", { look: "cam", mouth: "grin" }], [495, "surprised", { look: "world" }], [512, "worried", { look: "world" }], [537, "sad", { look: "cam" }]],
      beats: [484, 518, 541] },
    { a: 556, b: 629, at: MART_T, look: MART_ICE, fc: 0.6,             // MELT: loses smile, purse
      seq: [[556, "idle", "worried"], [563, "shock", "shocked"], [580, "idle", "sad"], [590, "hold", "sad"]],   // (r4) no grin: shock -> defeat
      faces: [[556, "surprised", { look: "world" }], [563, "shocked", { look: "cam" }], [578, "sad", { look: "cam", lid: 0.45 }], [592, "sad", { look: "cam", lid: 0.55, mouth: "wavy" }], [610, "worried", { look: "cam", mouth: "wavy" }]], beats: [564, 580, 590, 601, 611] },
    { a: 629, b: 689, at: [PRISON_T[0], PRISON_T[1]], fc: 0.7,   /* (r4) sits on the floor (reads as sitting) */   // PRISON: sits, crooked hat
      seq: [[629, "sit", "sad"]],
      faces: [[629, "sad", { look: "down", lid: 0.5 }], [651, "deadpan", { look: "cam" }], [673, "sad", { look: "cam", lid: 0.55 }]], beats: [635, 675] },
    { a: 689, b: 741, at: FT, fc: 0.6, look: [S.crate[0], DECK + 0.6, S.crate[1]],   // FRUIT in ice
      seq: [[689, "idle", "curious"], [702, "grab", "happy"], [721, "present", "proud"]],
      faces: [[690, "curious", { look: "world" }], [705, "happy", { look: "world" }], [723, "proud", { look: "cam" }]], beats: [707, 725] },
    { a: 741, b: 775, at: FT, fc: 0.7, look: [S.crate[0], DECK + 0.6, S.crate[1]],   // ROTS: gags
      seq: [[741, "idle", "curious"], [750, "pinch", "wince"]],
      faces: [[741, "curious", { look: "world" }], [753, "wince", { look: "cam", mouth: "wavy" }], [763, "worried", { look: "cam", mouth: "wavy" }]], beats: [754] },
    { a: 775, b: 844, at: TN, fc: 0.6, look: DROP, freeze: [775, 787],  // WAIT: freezes mid-move, scratches head, sun -> ice
      seq: [[770, "beat", "curious"], [788, "scratch", "curious"], [805, "think", "curious"]],
      faces: [[775, "surprised", { look: "cam" }], [789, "curious", { look: "up" }], [806, "curious", { look: "world" }], [833, "worried", { look: "up" }]], beats: [775, 808, 835] },
    { a: 844, b: 883, at: TN, fc: 0.6, look: DROP,                      // NO COLD: points at ice, idea
      seq: [[844, "think", "curious"], [850, "point", "happy"], [866, "pointup", "smug"]],
      faces: [[845, "curious", { look: "world" }], [853, "happy", { look: "world", brow: [-0.45, 0.1] }], [869, "smug", { look: "cam" }]], beats: [854, 872] },
    { a: 883, b: 950, at: TN, fc: 0.6, look: DROP,                      // WARM AIR: thinking (mostly off-frame)
      seq: [[883, "think", "curious"], [922, "hips", "determined"]],
      faces: [[884, "curious", { look: "world", brow: [0.35, 0.35] }], [907, "determined", { look: "world" }], [925, "worried", { look: "world" }]], beats: [906, 926] },
    { a: 950, b: 976, at: FT, fc: 0.65, look: [S.crate[0], DECK + 0.5, S.crate[1]],   // COOLER: shuts lid, smug
      seq: [[950, "beat", "curious"], [955, "push", "determined", { body: { leanF: 0.2 } }], [964, "hips", "smug"]],
      faces: [[950, "curious", { look: "cam" }], [961, "smug", { look: "cam" }]], beats: [958, 962] },
    { a: 976, b: 1112, at: FT, fc: 0.6, look: [S.crate[0], DECK + 0.8, S.crate[1]],   // SAWDUST hero effect: thinks -> realises -> presents
      seq: [[976, "think", "curious"], [990, "hips", "determined"], [1033, "shock", "surprised"], [1047, "idle", "happy"], [1088, "present", "proud"], [1118, "hips", "smug"]],
      faces: [[977, "curious", { look: "world" }], [993, "smug", { look: "cam", mouth: "grin" }], [1017, "curious", { look: "world" }], [1036, "surprised", { look: "cam" }],
        [1062, "happy", { look: "world" }], [1091, "proud", { look: "cam" }], [1120, "smug", { look: "cam" }]], beats: [994, 1012, 1037, 1063, 1093] },
    { a: 1112, b: 1151, at: [S.sawPile[0] + 2.2, S.sawPile[1] - 0.8],   /* (lead fix) was inside the log pile */ fc: 0.7, look: [S.sawPile[0], 0.6, S.sawPile[1]],   // FREE: at the sawmill heap
      seq: [[1112, "present", "cocky"]], faces: [[1112, "cocky", { look: "cam" }], [1130, "happy", { look: "cam" }]], beats: [1118, 1133, 1138] },
    { a: 1151, b: 1274, at: [HX0 - 2.1, HZ + 3.6], fc: 0.5, lookHorse: true,   // HORSE: amazed
      seq: [[1151, "idle", "curious"], [1186, "idle", "surprised"], [1245, "cheer", "happy"]],
      faces: [[1152, "curious", { look: "world" }], [1186, "surprised", { look: "world" }], [1214, "happy", { look: "world" }], [1248, "happy", { look: "cam" }]], beats: [1188, 1216, 1250] },
    { a: 1274, b: 1430, at: HAV_T, fc: 0.6, look: [S.icehouses[0][0], 1.4, S.icehouses[0][1]],   // PORTS
      seq: [[1274, "tada", "proud"], [1300, "point", "happy"], [1330, "hips", "proud"], [1390, "clap", "happy"]],
      faces: [[1275, "proud", { look: "cam" }], [1304, "happy", { look: "world" }], [1336, "cocky", { look: "cam" }], [1366, "proud", { look: "world" }], [1392, "happy", { look: "cam" }]], beats: [1279, 1306, 1394] },
    { a: 1430, b: 1583, at: QUAY_B, fc: 0.55, look: [-24.5, 1.5, -31],   // CALCUTTA departure: list, waves
      seq: [[1430, "read", "determined"], [1466, "wave", "happy"], [1505, "hips", "proud"], [1530, "wave", "happy"]],
      faces: [[1431, "determined", { look: "down" }], [1443, "content", { look: "down" }], [1469, "happy", { look: "world" }], [1506, "proud", { look: "cam" }], [1533, "happy", { look: "world" }], [1561, "content", { look: "cam" }]],
      beats: [1442, 1470, 1508, 1534] },
    { a: 1583, b: 1676, at: CALC_T, fc: 0.6, look: CALC_CRATE,          // JOKE + FROZEN at Calcutta
      seq: [[1583, "hips", "proud"], [1603, "shrug", "nervous"], [1617, "tada", "proud"], [1648, "hips", "cocky"]],
      faces: [[1583, "proud", { look: "world" }], [1605, "nervous", { look: "world" }], [1619, "smug", { look: "cam" }], [1650, "proud", { look: "world" }]], beats: [1612, 1621, 1661] },
    { a: 1676, b: LOOP_SWAP, at: HT, fc: 0.65, look: (f) => (f < 1785 ? LAUC : DROP),   // KING + SAWFREE + loop lead-in
      seq: [[1676, "hips", "proud"], [1697, "beat", "cocky"], [1726, "idle", "surprised"], [1743, "hatlift", "proud"], [1764, "tada", "happy"],
        [1785, "idle", "smug"], [1798, "present", "proud"], [1830, "hatfix", "happy"], [1852, "idle", "surprised"]],
      faces: [[1677, "proud", { look: "cam" }], [1698, "cocky", { look: "cam" }], [1727, "surprised", { look: "world" }], [1746, "proud", { look: "cam" }], [1766, "happy", { look: "cam" }],
        [1786, "smug", { look: "cam" }], [1800, "proud", { look: "cam" }], [1816, "happy", { look: "world" }], [1832, "happy", { look: "cam", mouth: "grin" }],
        [1855, "surprised", { look: "world", mouth: "flat" }], [1870, "surprised", { look: "world" }]],
      beats: [1700, 1729, 1767, 1772, 1802, 1856] },
  ];
  // ------------------------------------------------------------ BOSTONERS (laugh beat on the dock, applause at the end)
  const toT = (i) => [HT[0], HT[1]], lookT = headOf(HT, DECK);
  const bost = [
    { sq: [[72, "idle", "curious"], [96, "beat", "cocky"], [123, "point", "laugh"], [150, "point", "laugh"]], fa: [[72, "curious", { look: "world" }], [97, "cocky", { look: "world" }], [118, "surprised", { look: "world" }], [126, "laugh", {}], [140, "laugh", { look: "cam" }], [152, "laugh", {}], [163, "laugh", { look: "cam" }]], bt: [98, 115, 130, 147, 151, 158] },
    { sq: [[72, "idle", "neutral"], [108, "shrug", "curious"], [131, "belly", "laugh"]], fa: [[72, "neutral", { look: "world" }], [95, "cocky", { look: "world" }], [109, "curious", { look: "world" }], [133, "laugh", {}], [146, "laugh", { look: "cam" }], [159, "laugh", {}]], bt: [109, 133, 147, 158] },
    { sq: [[72, "read", "deadpan"], [114, "idle", "surprised"], [139, "idle", "laugh"]], fa: [[72, "deadpan", { look: "down" }], [99, "cocky", { look: "down" }], [116, "surprised", { look: "world" }], [141, "laugh", {}], [155, "laugh", { look: "cam" }]], bt: [116, 141, 151, 158], tip: 1 },
  ];
  ["boston1", "boston2", "boston3"].forEach((n, i) => { const b = bost[i];
    T[n] = [{ a: 72, b: 171, at: LAU[i], head: toT(i), fc: 0.5, look: lookT, seq: b.sq, faces: b.fa, beats: b.bt, cust: b.tip ? "tip" : null, prop: i === 2 ? ["paper", "handB"] : null },
      { a: 1676, b: 1785, at: LAU[i], head: toT(i), fc: 0.55, look: lookT,
        seq: [[1676, "idle", "neutral"], [1724 + i * 3, "clap", "happy"], [1764 + i * 2, "cheer", "happy"]],
        faces: [[1676, "curious", { look: "world" }], [1726 + i * 3, "happy", { look: "world" }], [1752 + i * 3, "proud", { look: "cam" }], [1768 + i * 2, "laugh", {}]], beats: [1729, 1767, 1772] }];
    if (i === 0) T[n].splice(1, 0, { a: 266, b: 296, at: SELLER, head: QUAY_T, fc: 0.5, look: headOf(QUAY_T), seq: [[266, "idle", "curious"], [272, "reach", "happy"]],   // sells the ship
      faces: [[266, "curious", { look: "world" }], [274, "happy", { look: "world" }], [288, "cocky", { look: "cam" }]], beats: [288] });
  });
  // ------------------------------------------------------------ NEWSBOY (jumps in, snaps the paper, shouts)
  T.newsboy = [{ a: 333, b: 457, at: (f) => [lerp(S.newsboy[0] - 3.2, S.newsboy[0], sm((f - 333) / 9)), S.newsboy[1], 0], fc: 0.8, talk: 0.85,
    seq: [[333, "run", "happy"], [342, "tada", "happy"], [357, "read", "happy"], [404, "read", "cocky"]],
    faces: [[336, "happy", { look: "cam" }], [360, "surprised", { look: "cam" }], [380, "cocky", { look: "cam" }], [399, "happy", { look: "cam" }], [411, "goofy", { look: "cam" }], [431, "happy", { look: "cam", mouth: "grin" }]],
    beats: [340, 362, 413, 433], cust: "jumpin" }];
  // ------------------------------------------------------------ MARTINIQUE MERCHANT
  T.merchantM = [{ a: 457, b: 629, at: SHED_M, fc: 0.55, look: MART_ICE, prop: ["ring", "handB"], propTo: 499,
    seq: [[457, "idle", "curious"], [499, "pull", "neutral"], [513, "shrug", "sad"], [540, "idle", "worried"], [586, "facepalm", "sad"]],
    faces: [[457, "curious", { look: "world" }], [480, "surprised", { look: "world" }], [503, "neutral", { look: "sideL" }], [516, "sad", { look: "cam" }], [539, "worried", { look: "world" }],
      [563, "worried", { look: "world" }], [588, "sad", { look: "world" }], [612, "sad", { look: "cam" }]], beats: [518, 541, 562] }];
  // ------------------------------------------------------------ JAILER
  T.jailer = [{ a: 629, b: 689, at: JAIL, head: (f) => (f < 652 ? Math.atan2(PRISON_T[0] - JAIL[0], PRISON_T[1] - JAIL[1]) : undefined), fc: 0.45, look: headOf(PRISON_T, 0.2), prop: ["key", "handA"],
    seq: [[629, "push", "deadpan"], [646, "reach", "deadpan"], [668, "idle", "deadpan"]],
    faces: [[629, "deadpan", { look: "world" }], [660, "deadpan", { look: "cam", lid: 0.62 }], [677, "neutral", { look: "sideL", lid: 0.55 }]], beats: [635, 650] }];
  // ------------------------------------------------------------ WYETH + HORSE
  T.wyeth = [{ a: 1151, b: 1274, at: [HX0 - 0.7, HZ + 1.9], fc: 0.55, lookHorse: true,
    seq: [[1149, "wave", "determined"], [1172, "idle", "content"], [1236, "hips", "proud"]],
    faces: [[1150, "determined", { look: "world" }], [1176, "content", { look: "world" }], [1208, "proud", { look: "cam" }], [1238, "content", { look: "world" }]], beats: [1157, 1179, 1250] }];
  // ------------------------------------------------------------ CALCUTTA merchants: sceptic -> amazed -> wants to buy
  T.calc1 = [{ a: 1583, b: 1676, at: S.calcMerch[0], head: [32.6, -41.6], fc: 0.5, look: CALC_CRATE, prop: ["ledger", "handB"],
    seq: [[1583, "idle", "curious"], [1594, "waveoff", "laugh"], [1609, "belly", "laugh"], [1618, "idle", "curious"], [1627, "shock", "shocked"], [1652, "reach", "happy"]],
    faces: [[1584, "curious", { look: "world" }], [1595, "laugh", {}], [1606, "laugh", { look: "cam" }], [1619, "curious", { look: "world" }], [1626, "shocked", { look: "world" }], [1642, "shocked", { look: "cam" }], [1659, "happy", { look: "world" }]], beats: [1589, 1597, 1612, 1624, 1634, 1661] }];
  T.calc2 = [{ a: 1583, b: 1676, at: S.calcMerch[1], head: [32.6, -41.6], fc: 0.45, look: CALC_CRATE,
    seq: [[1583, "crossed", "deadpan"], [1599, "point", "laugh"], [1614, "crossed", "cocky"], [1627, "shock", "shocked"], [1653, "clap", "happy"]],
    faces: [[1584, "deadpan", { look: "world" }], [1592, "cocky", { look: "world" }], [1601, "laugh", {}], [1612, "cocky", { look: "cam" }], [1626, "shocked", { look: "world" }], [1645, "shocked", { look: "cam" }], [1660, "happy", { look: "cam" }]], beats: [1592, 1603, 1612, 1624, 1634, 1661] }];
  // ------------------------------------------------------------ extras: ship workers (Calcutta departure), drinkers at the 3 ice houses
  T.worker1 = [{ a: 1430, b: 1583, at: (f) => [lerp(-31.2, -28.9, sm((f - 1430) / 34)), lerp(-33.5, -31.6, sm((f - 1430) / 34))], fc: 0.5,
    seq: [[1430, "walk", "determined", { lifeK: 0 }], [1464, "carry", "strain"], [1472, "wave", "happy"]], head: (f) => (f < 1464 ? Math.PI * 1.08 : undefined),
    faces: [[1430, "determined", {}], [1464, "strain", {}], [1474, "happy", { look: "cam" }], [1510, "content", { look: "world" }]], look: [-24.5, 1.2, -31] }];
  T.worker2 = [{ a: 1430, b: 1583, at: (f) => [lerp(-31.6, -29.0, sm((f - 1430) / 40)), lerp(-26.0, -27.4, sm((f - 1430) / 40))], fc: 0.5,
    seq: [[1430, "walk", "determined", { lifeK: 0 }], [1470, "lift", "strain"], [1480, "wave", "happy"]], head: (f) => (f < 1470 ? Math.PI * 1.1 : undefined),
    faces: [[1430, "determined", {}], [1470, "strain", {}], [1482, "happy", { look: "cam" }], [1520, "content", { look: "world" }]], look: [-24.5, 1.2, -31] }];
  const OPEN = [1306, 1324, 1345];
  ["drinker1", "drinker2", "drinker3"].forEach((n, i) => { const O = OPEN[i];
    T[n] = [{ a: 1274, b: 1430, at: DRK[i], fc: 0.65, look: [S.icehouses[i][0], 1.3, S.icehouses[i][1]],
      seq: [[1274, "idle", "neutral"], [O - 4, "drink", "surprised"], [O + 30, "drink", "happy"], [1390 + i * 3, "cheer", "happy"], [1410 + i * 2, "drink", "happy"]],
      faces: [[1274, "curious", { look: "world" }], [O - 1, "surprised", { look: "cam" }], [O + 27, "happy", { look: "cam" }], [O + 56, "content", { look: "world" }], [1392 + i * 3, "laugh", {}], [1412, "happy", { look: "cam" }]],
      beats: [O, 1394, 1403] }];
  });
  Object.assign(env, { DROP, LAUC, FT, MART_ICE, CALC_CRATE, PRISON_T });
  return T;
}

// which piece the camera / DOF should favour per shot (lead may override)
export const FEATURED = { hook: "tudor", laugh: "boston2", tudor23: "tudor", cutsail: "tudor", nojoke: "newsboy", slippery: "newsboy", arrive: "merchantM", melt: "tudor",
  prison: "tudor", fruit: "tudor", rots: "tudor", wait: "tudor", noCold: "tudor", warmAir: "tudor", cooler: "tudor", sawdust: "tudor", free: "tudor", horse: "horse",
  ports: "drinker2", calcutta: "tudor", joke: "calc1", frozen: "calc2", king: "tudor", sawFree: "tudor" };
export const featured = (f) => { let n = SHOTS[0][0]; for (const s of SHOTS) if (f >= s[1] - 2) n = s[0]; return FEATURED[n]; };

// ================================================================ factory
export function makeIceCast(scene, { words = [], talk = [] } = {}) {
  const P = {};
  for (const [n, L] of Object.entries(LOOKS)) { const p = new StickPuppet({ seed: L.seed, accent: L.accent, height: L.height || 1.7 }); p.name = n; p.object.rotation.order = "YXZ"; dress(p, L); P[n] = p; }
  const horse = P.horse = new Horse(); horse.name = "horse";
  const cast = Object.values(P); for (const p of cast) { p.object.visible = false; scene.add(p.object); }
  const CP = costumeProps(scene);
  const env = {}; const TR = buildTracks(env);
  const talkAt = (f) => talk[Math.max(0, Math.min(talk.length - 1, f + PRE))] || 0;
  const _a = V(), _b = V();
  // Tudor's frame for the loop: under the scarf wipe he jumps to f-END (<=0) = his opening window
  const tudorF = (f) => (f >= LOOP_SWAP ? f - END : f);
  const winOf = (name, f) => { const L = TR[name]; if (!L) return null; for (const w of L) if (f >= w.a && f < w.b) return w; return null; };
  const ground = (x, z, ctx) => (ctx.groundAt ? ctx.groundAt(x, z) : (x >= R.hero[0] && x <= R.hero[1] && z >= R.hero[2] && z <= R.hero[3]) || Math.hypot(x - SPOT.martDock[0], z - SPOT.martDock[1]) < 4.5 ? DECK : 0);
  const posOf = (w, f, ctx) => { const a = typeof w.at === "function" ? w.at(f, ctx) : w.at; const x = a[0], z = a[1]; const y = a[2] != null && a[2] !== 0 ? a[2] : ground(x, z, ctx); return [x, y + (w.seat || 0), z]; };
  /** where(name, f, ctx) -> [x, y, z] base position (no posing) or null when hidden - for cameras/DOF */
  const where = (name, f, ctx = {}) => { if (name === "horse") return f >= 1151 && f < 1274 ? [env.horseX(f), ground(env.horseX(f), env.HZ, ctx), env.HZ] : null;
    const ff = name === "tudor" ? tudorF(f) : f, w = winOf(name, ff); return w ? posOf(w, ff, ctx) : null; };
  const holdsNow = [];

  function act(f, t, ctx = {}) {
    const W = ctx.W || ((sf) => sf / 30), cam = ctx.cam || ctx.camera;
    holdsNow.length = 0;
    for (const p of cast) { p.object.visible = false; p.object.rotation.x = p.object.rotation.z = 0; }
    for (const o of Object.values(CP)) o.visible = false;
    for (const [name, p] of Object.entries(P)) { if (name === "horse") continue;
      const isT = name === "tudor", ff = isT ? tudorF(f) : f;
      const w = winOf(name, ff); if (!w) continue;
      let tt = isT && f >= LOOP_SWAP ? ff / 30 : t;   // loop tail runs on t' = (f-END)/30 -> exactly t=0 at END
      if (w.freeze && ff >= w.freeze[0] && ff < w.freeze[1]) tt = W(w.freeze[0]);   // "Wait": freeze mid-move
      const [x, y, z] = posOf(w, ff, ctx);
      p.object.visible = true; p.object.position.set(x, y, z); if (cam) p.update(cam);
      const o = { ...seqO(ff, w.seq, W), faces: FXc(w.faces, W), beats: w.beats ? w.beats.map(W) : undefined, faceCam: w.fc ?? 0.65 };
      if (w.lookCam) o.lookCam = true;
      let look = typeof w.look === "function" ? w.look(ff) : w.look;
      if (w.lookHorse) { horse.object.position.set(env.horseX(f), 0, env.HZ); look = [env.horseX(f) + 0.9, 1.9, env.HZ]; }
      // the head only turns to the world target while the active face says look:"world"; the target is pulled 30 % toward the lens
      // so faces stay readable (no profiles / backs of heads on featured lines)
      let curF = null; for (const F of o.faces || []) if (F[0] <= tt) curF = F;
      if (w.look0 && !curF) o.look = w.look0;   // keeps f<0 (loop tail) gaze identical to frame 0
      const lk = curF ? curF[2].look : o.look;
      if (look && lk === "world") { o.lookAtWorld = V(look[0], look[1], look[2]); if (cam) { cam.getWorldPosition(_b); o.lookAtWorld.lerp(_b, w.lookPull ?? 0.3); } }
      let hd = typeof w.head === "function" ? w.head(ff) : w.head;
      if (Array.isArray(hd)) o.heading = Math.atan2(hd[0] - x, hd[1] - z); else if (hd != null) o.heading = hd;
      if (w.talk) o.talk = talkAt(ff) * w.talk;
      const si = tt - o.actionStart;
      if (ARMX[o.action]) { o.arms = ARMX[o.action](tt, si); if (o.lifeK == null) o.lifeK = 0.3; }
      if (BODYX[o.action]) o.body = { ...(o.body || {}), ...BODYX[o.action] };
      if (o.action === "sit") o.seated = true;
      // per-window custom staging
      if (w.cust === "slip") { const u = ff - 412; if (u >= 0 && u < 13) { const k = sm(u / 5), land = sm((u - 6) / 6); p.object.rotation.x = -0.9 * k * (1 - land); p.object.position.y += 0.45 * Math.sin(Math.min(1, u / 12) * Math.PI);
          o.legs = [[1.4, 0.3, 0.2], [1.1, 0.5, 0.2]]; } if (u >= 13) o.seated = true; }
      if (w.cust === "jumpin") { const u = (ff - 333) / 9; if (u < 1) p.object.position.y += 0.9 * Math.sin(Math.max(0, u) * Math.PI); }
      if (w.cust === "tip") { const u = (ff - 150) / 30; if (u > 0) { const k = Math.exp(-u * 1.2); p.object.rotation.z = 0.32 * k * Math.sin(u * 9) + 0.04; p.object.position.y += 0.05 * Math.abs(Math.sin(u * 9)) * k; } }
      p.pose(tt, o);
      if (o.seated && !w.seat && o.action !== "sit") { p.inner.position.y = -0.95 * p.k0 + 0.02; p.inner.userData.base.visible = false; }
      if (isT) tudorExtras(p, ff, tt, w);
      if (w.prop && !(w.propTo && ff >= w.propTo)) { const [k, hand] = w.prop, ob = CP[k]; ob.visible = true; p.anchor(hand, ob.position); ob.rotation.set(0, p.object.rotation.y, 0);
        if (k === "paper" || k === "ledger") { ob.rotation.x = -0.3; ob.position.y += 0.05; } if (k === "key") ob.rotation.z = 0.4; }
      if (w.seat) { CP.stool.visible = true; CP.stool.position.set(x, y - 0.45, z); }
    }
    // horse + cutter
    if (f >= 1151 && f < 1274) { const hx = env.horseX(f), u = (f - 1157) / 93, mv = u > 0 && u < 1 ? cl(6 * u * (1 - u) / 1.5 * 1.15) : 0;
      horse.object.visible = true; horse.object.position.set(hx, ground(hx, env.HZ, ctx), env.HZ); horse.object.rotation.set(0, Math.PI / 2, 0);
      horse.pose(t, { phase: ((hx - (SPOT.pondHorse[0] - 1.5)) / 0.95) * Math.PI, moving: mv, nod: f >= 1250 && f < 1262 ? 0.25 * Math.sin((f - 1250) / 12 * Math.PI) : 0 }); }
    // holds for the lead's props (icefx): piece, hand, prop name
    const H = (piece, hand, prop, a, b) => { const ff = piece === "tudor" ? tudorF(f) : f; if (ff >= a && ff < b) holdsNow.push({ piece, hand, prop }); };
    H("tudor", "handA", "saw", 211, 248); H("tudor", "handA", "iceBlock", 248, 266); H("tudor", "handA", "coins", 266, 286); H("tudor", "handA", "purse", 586, 629);
    H("tudor", "handA", "fruit", 702, 721); H("tudor", "handA", "list", 1430, 1466); H("newsboy", "handA", "newspaper", 357, 457);
    H("worker1", "handA", "iceBlock", 1464, 1472); H("worker2", "handA", "iceBlock", 1470, 1480); H("calc1", "handA", "coins", 1652, 1676);
    for (const [i, O] of [[1, 1306], [2, 1324], [3, 1345]]) H("drinker" + i, "handA", "glass", O - 4, 1430);
    if (tudorF(f) >= 1767 && f < LOOP_SWAP) holdsNow.push({ piece: "tudor", hand: "hatTop", prop: "crown" });
    return holdsNow;
  }
  // Tudor's own extras: hat crook (straightened on "23", very crooked in prison), hat lift, scarf in the wind
  function tudorExtras(p, ff, tt, w) {
    const c = p.costume, hat = c.hat.g;
    let crook = 0.12;
    if (ff >= 160 && ff < 211) crook = ff < 174 ? lerp(0.12, 0.22, sm((ff - 160) / 10)) : lerp(0.22, 0.05, spr((ff - 176) / 30));
    if (ff >= 629 && ff < 689) crook = 0.4;
    if (ff >= 1830 && ff < 1852) crook = 0.12 + 0.1 * Math.sin((ff - 1830) * 0.5) * Math.exp(-(ff - 1830) / 14);
    let lift = 0, liftTilt = 0; if (ff >= 1743 && ff < 1785) { const si = (ff - 1743) / 30; lift = 0.32 * spr(si - 0.12) - 0.32 * spr(si - 0.62); liftTilt = -0.25 * lift / 0.32; }
    hat.rotation.set(liftTilt, 0, crook); hat.position.set(crook * 0.15, lift, 0);
    // scarf: idle flutter + the hook whoosh + the loop gust (1832+), continuous across the loop (uses ff/tt)
    const gust = ff >= 1832 ? sm((ff - 1832) / 10) : 0, hook = ff < 72 ? 0.5 * Math.exp(-Math.max(0, ff) / 25) : 0, k = 0.15 + hook + 1.1 * gust;
    c.scarfPivot.rotation.set(-0.25 - 0.9 * k - 0.12 * Math.sin(tt * 11) * k, 0.2 * Math.sin(tt * 7.3) * k, 0.25 + 0.6 * k + 0.1 * Math.sin(tt * 9.1) * k);
  }
  const handPos = (piece, which = "handA", out = V()) => { const p = typeof piece === "string" ? P[piece] : piece; return p.anchor(which === "collar" || which === "head" ? which : which, out); };
  const hatTop = (piece, out = V()) => { const p = typeof piece === "string" ? P[piece] : piece; p.object.updateMatrixWorld(true);
    if (p.costume?.hat) return p.costume.hat.top.getWorldPosition(out); p.anchor("head", out); out.y += 0.4 * (p.k0 || 1); return out; };
  return { cast, P, act, handPos, hatTop, where, featured, FEATURED, holds: () => holdsNow, env, props: CP, words };
}
