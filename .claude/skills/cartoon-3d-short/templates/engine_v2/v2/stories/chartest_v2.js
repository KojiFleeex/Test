// Isolated CHARACTER TEST V2 (no story, no VO, no subtitles) - charv2.js look-dev + acceptance clip, 19 s @ 30 fps, 9:16.
//   0.0-3.0  S1 line-up B / A / C (three body types)            3.0-7.5  S2 close-ups A, B, C (3 expressions each)
//   7.5-10.0 S3 truck along all five personalities in motion    10.0-13.3 S4 A discovers the heavy cube and lifts it (5 phases)
//   13.3-15.3 S5 B (skeptical) reacts                            15.3-17.0 S6 E quick surprise + settle
//   17.0-19.0 S7 D full body, natural rest pose
// ?mode=sheet: frames 0-4 body-type portraits, 10-34 the 25 expressions (heads A-E in turn) -> character sheet (chartest_v2_sheet.py)
import * as THREE from "three";
import { CharV2, phases, fr, OBJ, EXPRESSION_LIST, BODY_TYPES } from "../charv2.js";
import { woodTexture } from "../tabletop.js";
import * as P from "../props.js";

export const frames = 570, fps = 30, preset = "day";
const Q = new URLSearchParams(globalThis.location?.search || ""), SHEET = Q.get("mode") === "sheet";
const OUT = {
  A: { type: "A", personality: "curious", seed: 3, outfit: { style: "shirt", color: "#2e8b7e", color2: "#efe3c4", stripes: true, sleeve: 0.32 }, hat: { kind: "beret", color: "#277a6e" } },
  B: { type: "B", personality: "skeptical", seed: 5, outfit: { style: "coat", color: "#e2aa2c", collar: "#c48a1a", buttons: 3, pockets: true, color2: "#cf9a22", sleeve: 0.86 }, hat: { kind: "flatcap", color: "#3b3a40" } },
  C: { type: "C", personality: "deadpan", seed: 7, outfit: { style: "cloak", color: "#6d3f78", collar: "#5a3264", sleeve: 0 } },
  D: { type: "D", personality: "confident", seed: 2, outfit: { style: "jacket", color: "#b5482f", collar: "#8e3622", belt: "#2a2226", pockets: true, color2: "#a33f28", sleeve: 0.82 }, tie: "#f2c14e", hat: { kind: "top", color: "#1b1b20" } },
  E: { type: "E", personality: "nervous", seed: 9, outfit: { style: "shirt", color: "#4a90c8", pockets: true, color2: "#3a78ab", sleeve: 0.3 }, hat: { kind: "beanie", color: "#f2b632" } },
};
const POS = { E: [-2.45, 0, 0.25], B: [-1.1, 0, 0.05], A: [0, 0, -0.1], C: [1.08, 0, 0.05], D: [2.45, 0, 0.2] };

function world(scene) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: "#caa47a", roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const leaf = ["#4f7d3a", "#5d8a3f", "#3f6d34"], trunk = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.8 });
  for (let i = 0; i < 16; i++) { const x = -14 + i * 1.9 + Math.sin(i * 7.3) * 0.8, z = -9 - (i % 3) * 3.2 - Math.cos(i * 3.1) * 1.2, h = 1.6 + (i % 4) * 0.5;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, h * 0.45, 8), trunk); tr.position.set(x, h * 0.22, z); scene.add(tr);
    const cr = new THREE.Mesh(i % 2 ? new THREE.ConeGeometry(h * 0.42, h * 1.05, 9) : new THREE.SphereGeometry(h * 0.42, 12, 9), new THREE.MeshStandardMaterial({ color: leaf[i % 3], roughness: 0.85 }));
    cr.position.set(x, h * 0.45 + (i % 2 ? h * 0.5 : h * 0.35), z); cr.castShadow = true; scene.add(cr); }
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.55 + (i % 3) * 0.2, 12, 9), new THREE.MeshStandardMaterial({ color: leaf[(i + 1) % 3], roughness: 0.9 }));
    b.scale.y = 0.6; b.position.set(-8 + i * 2.1, 0.25, -5.5 - (i % 2) * 0.8); scene.add(b); }
}
function cubeMesh(size) { const m = new THREE.Mesh(P.rbox(size, size, size, size * 0.12), new THREE.MeshStandardMaterial({ color: "#e8604c", roughness: 0.6 }));
  m.castShadow = m.receiveShadow = true; const o = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: "#141012", side: THREE.BackSide })); o.scale.setScalar(1.05); m.add(o); return m; }

export async function build({ scene }) {
  world(scene);
  const C = {}; for (const k of Object.keys(OUT)) { C[k] = new CharV2(OUT[k]); C[k].object.position.set(...POS[k]); scene.add(C[k].object); }
  for (const k of ["B", "C"]) C[k].object.rotation.y = POS[k][0] > 0 ? -0.18 : 0.18;
  C.E.object.rotation.y = 0.25; C.D.object.rotation.y = -0.25;
  const camObj = new THREE.Object3D(); scene.add(camObj);
  const lookAt = () => ({ preset: "day", over: { relAz: 32, fogDensity: 0.0015, envI: 0.95 } });
  if (SHEET) return buildSheet({ scene, C, camObj, lookAt });

  // ---------------------------------------------------------------- cube (heavy prop) on A's base, grabbed at 11.75 s
  const HALF = 0.17, cube = cubeMesh(HALF * 2); cube.position.set(POS.A[0], 0.12 + HALF, POS.A[2] + 0.3); scene.add(cube);
  const a = C.A, b = C.B, c = C.C, d = C.D, e = C.E;
  a.grab(cube, { half: HALF, at: 11.6 });   // = start of the lift step (10.25 s + 41 frames), hands are on the cube since ~11.45 s
  const rest = cube.position.clone();

  // ---------------------------------------------------------------- S1 line-up (0-3 s)
  a.look(0.4, "cam", { dur: 3, hdur: 8 }); a.face(0.9, "content", { dur: 4 }); a.key(1.6, { head: [-0.05, 0.2, 0] }, { dur: 9 });
  b.look(1.1, "cam", { dur: 3, hdur: 12 }); b.face(1.9, "skeptical", { dur: 5 });
  c.look(1.7, "cam", { dur: 4, hdur: 16 });
  // ---------------------------------------------------------------- S2 close-ups (3-7.5 s): expressions with transitions
  for (const [ch, t0, list] of [[a, 3.0, ["curious", "confused", "happy"]], [b, 4.5, ["suspicious", "skeptical", "angry"]], [c, 6.0, ["deadpan", "smug", "laughing"]]]) {
    ch.look(t0 - 0.3, "cam", { dur: 2, hdur: 4 }); list.forEach((ex, i) => ch.face(t0 + 0.08 + i * 0.5, ex, { dur: i === 2 && ex === "angry" ? 3 : 4, over: ex === "laughing" ? 0.12 : 0 })); }
  a.face(4.6, "curious", { dur: 4 }); b.face(6.1, "skeptical", { dur: 5 }); c.face(7.4, "deadpan", { dur: 6 });
  // ---------------------------------------------------------------- S3 personalities in motion (7.5-10 s)
  e.look(7.4, "idle"); e.key(8.1, "look_around", { dur: 6, idle: 1 }); e.key(9.3, "idle_nervous", { dur: 6 });
  b.look(7.6, "idle"); b.key(8.7, { head: [0.04, -0.1, 0] }, { dur: 14, react: true }); b.look(8.7, e.object.position.clone().add(new THREE.Vector3(0, 1.4, 0)), { dur: 4, hdur: 14 });
  a.look(7.5, "idle"); a.key(7.9, "inspect", { dur: 10, over: 0.1, settle: 6 }); a.key(9.0, "idle_curious", { dur: 10 });
  a.look(7.95, c.object.position.clone().add(new THREE.Vector3(0, 0.9, 0.3)), { dur: 3, hdur: 7 });
  c.look(7.5, "fwd", { dur: 6, hdur: 20 }); c.look(9.1, "cam", { dur: 5, hdur: 24 });
  d.look(7.6, "cam", { dur: 3, hdur: 10 }); d.key(8.4, "hands_hips", { dur: 11, over: 0.08 }); d.face(8.6, "proud", { dur: 5 }); d.key(9.4, { head: [-0.16, 0.05, 0] }, { dur: 8 });
  // ---------------------------------------------------------------- S4 discover + lift the heavy cube (10-13.3 s): intention, anticipation, main, overshoot, settle
  const cubeEye = rest.clone().add(new THREE.Vector3(0, 0.05, 0));
  a.look(10.0, "fwd", { dur: 3 }); a.face(10.0, "neutral", { dur: 4 }); a.key(10.0, "idle_curious", { dur: 6 });
  phases(a, 10.25, [
    [null, 3, { gaze: cubeEye, gazeDur: 3, gazeHdur: 6, face: "curious", faceDur: 3 }],                                  // Blick: eyes 3 f, head follows
    [{ spine: [0.22, 0, 0], head: [0.1, 0.14, 0] }, 9, { ease: "io" }],                                                    // intention: lean in
    [{ spine: [-0.06, 0, 0], hip: [0, -0.01, 0.01], sq: -0.03, head: [0.05, 0, 0] }, 6, { ease: "io", face: "determined", faceDur: 4 }],   // anticipation: straighten, breathe in
    [{ hip: [0, 0.5, -0.1], spine: [0.92, 0, 0], head: [-0.5, 0, 0], hL: OBJ, hR: OBJ, obj: { w: rest }, stance: [1.7, 0.02, 0.02, 0, 0, 0.85], sq: 0 }, 13, { ease: "io", over: 0.05, settle: 4 }],   // main: squat + reach
    [{ shake: 0.7, sq: -0.035 }, 10, { face: "straining", faceDur: 3, sync: true }],                                        // contact: strain
    [{ hip: [0, 0.14, 0.02], head: [0.02, 0, 0], obj: { tf: [0, 0.3, 0.2] }, stance: [1.35, 0, 0, 0, 0, 0.3], sq: 0 }, 30, { ease: "heavy", over: 0.04, settle: 8, hold: 0 }],   // lift (slow start = weight)
    [{ spine: [-0.14, 0, 0] }, 30, { ease: "heavy", over: 0.09, settle: 10 }],   // ...upper body overshoots backwards, then settles
    [{ shake: 0.15 }, 8, { face: "relieved", faceDur: 5 }],                                                                // settle + relief
  ]);
  a.look(13.05, "cam", { dur: 3, hdur: 9 }); a.face(13.2, "proud", { dur: 5 });
  // ---------------------------------------------------------------- S5 skeptical B reacts (late, slow, asymmetric)
  b.look(12.15, () => a.anchor("head").add(new THREE.Vector3(0, -0.4, 0.2)), { dur: 4, hdur: 18 });
  b.face(13.6, "skeptical", { dur: 6, mods: { bR: { y: 0.85, rot: -0.15, curve: 0.6 } } }); b.key(13.7, { spine: [-0.08, 0, 0], head: [0.1, -0.12, 0] }, { dur: 12, ease: "soft" });
  b.face(14.55, "unimpressed", { dur: 5 }); b.look(14.6, "cam", { dur: 4, hdur: 16 }); b.key(14.7, { head: [0.06, 0.08, 0] }, { dur: 14 });
  // ---------------------------------------------------------------- S6 quick surprise (E): eyes 2 f, squash 3 f, stretch + hop 4 f, overshoot, settle 6 f
  e.look(15.2, "fwd", { dur: 3 }); e.key(15.2, "idle_nervous", { dur: 4 }); e.face(15.2, "nervous", { dur: 3 });
  const tS = 15.75;
  e.face(tS, "shocked", { dur: 2, over: 0.15 }); e.look(tS, "cam", { dur: 2, hdur: 4 });
  e.key(tS + fr(1), { sq: -0.07, hip: [0, 0.08, 0], head: [0.12, 0, 0], sh: 1 }, { dur: 3, ease: "out", sync: true });
  e.key(tS + fr(4), { sq: 0.1, hop: 0.13, hip: [0, -0.02, 0.03], spine: [-0.22, 0, 0], head: [-0.08, 0, 0], hL: { r: [0.55, 0.55, 0.55], k: 0.75, pole: [0.9, -0.4, -0.1] }, hR: { r: [0.55, 0.55, 0.55], k: 0.75, pole: [0.9, -0.4, -0.1] } }, { dur: 4, ease: "out", sync: true });
  e.key(tS + fr(8), { sq: 0, hop: 0, hip: [0, 0.02, 0.02], spine: [-0.08, 0, 0] }, { dur: 5, ease: "in", over: 0.3, settle: 6, sync: true });
  e.key(tS + fr(20), "idle_nervous", { dur: 8 }); e.face(tS + 0.75, "nervous", { dur: 5 });
  // ---------------------------------------------------------------- S7 natural rest pose (D)
  d.key(16.8, "rest", { dur: 1 }); d.face(16.8, "content", { dur: 1 }); d.look(16.8, "fwd", { dur: 1, hdur: 1 });
  d.look(17.7, "cam", { dur: 3, hdur: 12 }); d.key(18.2, { head: [-0.02, 0.1, 0], spine: [0.02, 0.03, 0.06] }, { dur: 16, ease: "soft" }); d.face(18.35, "content", { dur: 6, mods: { mouth: { smile: 0.65, w: 0.06 } } });

  // ---------------------------------------------------------------- camera
  const V3 = (x, y, z) => [x, y, z], ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const L = (A1, B1, k) => A1.map((v, i) => v + (B1[i] - v) * k);
  const SH = [
    { f0: 0, f1: 90, a: { pos: V3(0.3, 1.45, 8.5), look: V3(0, 1.02, 0), fov: 38 }, b: { pos: V3(-0.15, 1.4, 7.9), look: V3(0, 1.02, 0), fov: 38 }, foc: "A", bok: 1.2, show: "ABC" },
    { f0: 90, f1: 135, cu: "A", show: "ABC" }, { f0: 135, f1: 180, cu: "B", show: "ABC" }, { f0: 180, f1: 225, cu: "C", show: "ABC" },
    { f0: 225, f1: 300, a: { pos: V3(-2.2, 1.5, 5.9), look: V3(-1.6, 1.05, 0), fov: 40 }, b: { pos: V3(2.0, 1.5, 5.9), look: V3(1.6, 1.05, 0), fov: 40 }, foc: "A", bok: 1.0, show: "ABCDE" },
    { f0: 300, f1: 400, a: { pos: V3(1.25, 0.98, 4.1), look: V3(-0.38, 0.88, 0.1), fov: 42 }, b: { pos: V3(1.05, 0.92, 3.75), look: V3(-0.32, 0.86, 0.1), fov: 42 }, foc: "A", bok: 1.6, show: "AB" },
    { f0: 400, f1: 459, a: { pos: V3(-2.45, 1.3, 3.45), look: V3(-0.8, 0.98, -0.1), fov: 36 }, b: { pos: V3(-2.35, 1.28, 3.2), look: V3(-0.82, 0.98, -0.1), fov: 36 }, foc: "B", bok: 2.2, show: "AB" },
    { f0: 459, f1: 510, a: { pos: V3(-2.05, 0.95, 3.6), look: V3(-2.45, 0.88, 0.25), fov: 40 }, b: { pos: V3(-2.03, 0.95, 3.45), look: V3(-2.45, 0.88, 0.25), fov: 40 }, foc: "E", bok: 2.4, show: "E" },
    { f0: 510, f1: 570, a: { pos: V3(1.95, 1.4, 4.9), look: V3(2.45, 1.3, 0.2), fov: 38 }, b: { pos: V3(2.0, 1.36, 4.45), look: V3(2.45, 1.28, 0.2), fov: 38 }, foc: "D", bok: 1.8, show: "D" },
  ];
  const shot = (f) => SH.find((s) => f >= s.f0 && f < s.f1) || SH[SH.length - 1];
  const rig = (f) => { const s = shot(f), u = ease((f - s.f0) / (s.f1 - s.f0));
    if (s.cu) { const ch = C[s.cu], hp = ch.object.position, hy = 0.12 + ch.hipY0 + ch.T.torso.h + ch.T.neck + ch.headC;
      return { pos: [hp.x + 0.2 - 0.06 * u, hy - 0.02, hp.z + 3.15 - 0.18 * u], look: [hp.x, hy - 0.16, hp.z], fov: 30, roll: 0 }; }
    const r = { pos: L(s.a.pos, s.b.pos, u), look: L(s.a.look, s.b.look, u), fov: s.a.fov + (s.b.fov - s.a.fov) * u, roll: 0 }; return r; };
  const dofAt = (f) => { const s = shot(f), r = rig(f), k = s.cu || s.foc, hp = C[k].anchor("head");
    const dd = Math.hypot(r.pos[0] - hp.x, r.pos[1] - hp.y, r.pos[2] - hp.z); return { focus: dd, range: s.cu ? 0.6 : 1.4, bokeh: s.cu ? 2.6 : s.bok }; };
  return { rig, lookAt, dofAt, mbAt: (f) => (shot(f) !== shot(f - 1) ? 0 : 0.35),
    shadowFocus: (f) => { const s = shot(f), k = s.cu || s.foc; const p = C[k].object.position; return [p.x, 0, p.z]; }, shadowRadius: (f) => (shot(f).f0 === 225 ? 9 : 5),
    update(f, cam) { const s = shot(f), t = f / fps; camObj.position.set(...rig(f).pos);
      for (const k of Object.keys(C)) { C[k].object.visible = s.show.includes(k); if (C[k].object.visible) C[k].update(t, cam); }
      cube.visible = f >= 300; } };
}

function buildSheet({ C, camObj, lookAt }) {
  const keys = Object.keys(C);
  for (const k of keys) { C[k].blinks = false; C[k].look(0, "cam", { dur: 1, hdur: 1 }); }
  const rig = (f) => { const k = f < 10 ? keys[f % 5] : keys[(f - 10) % 5], ch = C[k], p = ch.object.position;
    if (f < 10) { const top = 0.12 + ch.hipY0 + ch.T.torso.h + ch.T.neck + ch.headC * 2 + 0.2, mid = top * 0.5;
      return { pos: [p.x + 0.9, mid + 0.25, p.z + 2.0 + top * 1.25], look: [p.x, mid, p.z], fov: 36, roll: 0 }; }
    const hy = 0.12 + ch.hipY0 + ch.T.torso.h + ch.T.neck + ch.headC; return { pos: [p.x + 0.12, hy - 0.02, p.z + 2.35], look: [p.x, hy - 0.07, p.z], fov: 30, roll: 0 }; };
  return { rig, lookAt, mbAt: () => 0,
    dofAt: (f) => { const r = rig(f), k = f < 10 ? keys[f % 5] : keys[(f - 10) % 5], hp = C[k].anchor("head"); return { focus: Math.hypot(r.pos[0] - hp.x, r.pos[1] - hp.y, r.pos[2] - hp.z), range: 1.2, bokeh: 1.6 }; },
    shadowFocus: (f) => { const k = f < 10 ? keys[f % 5] : keys[(f - 10) % 5], p = C[k].object.position; return [p.x, 0, p.z]; }, shadowRadius: () => 4,
    update(f, cam) { const k = f < 10 ? keys[f % 5] : keys[(f - 10) % 5];
      for (const kk of keys) C[kk].object.visible = kk === k;
      const ch = C[k]; ch.faces = []; ch.keys = [];
      if (f >= 10) { const ex = EXPRESSION_LIST[f - 10] || "neutral"; ch.face(0, ex, { dur: 1 }); ch.update(2.0, cam); }
      else ch.update(2.0, cam); } };
}
export const SHEET_INFO = { bodies: Object.keys(BODY_TYPES).map((k) => [k, BODY_TYPES[k].name, BODY_TYPES[k].personality]), expressions: EXPRESSION_LIST };
