// torte.js - BLOKY QUALITY TEST "Die Hochzeitstorte" (8 s, 240 f @ 30 fps, 9:16). Isolated engine test, NOT an episode.
// Plan + script: shorts/bloky_next/REGIE_TEST_TORTE.md.  ?cam=A (spatial move) | B (reaction cuts)   ?mat=neutral (grey clay, QA)
//   render: cd templates/engine_v2 && bash run_seq.sh t_story.html out_torte_A 0 239 "story=torte&cam=A"
// Time axis (s): 0.45 first straw touches the cream | 0.5-1.0 Tobi stops, eyes jump, jaw drops, tip lifts | 3.0 "That took me six hours" |
//   4.78 "Then look away" (Mara glances at Tobi, he covers his eyes) | 6.2-8.0 five more straws, the last contact held.
// Everything is a pure function of the frame (NOW.t is set at the top of update and read by hand-target closures).
import * as THREE from "three";
import { CharV2 } from "../charv2.js";
import { spr } from "../stick3d.js";
import * as B from "../bakery.js";
import { camTrack, camS } from "../camera.js";
import { LIPS, LINES } from "./torte_lips.js";

export const frames = 240, fps = 30, preset = "golden";
const Q = new URLSearchParams(globalThis.location?.search || ""), CAM = (Q.get("cam") || "A").toUpperCase(), NEUTRAL = Q.get("mat") === "neutral";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const TY = 0.75;                                   // worktable top
const NOW = { t: 0 };

// ---- design constants (world) ---------------------------------------------------------------------------------
const CAKE_LIFT = 0.05, R1 = 0.52, H1 = 0.34, R2 = 0.3, H2 = 0.32;
const DEG = [30, 10, 50, -10, 65, 0];                       // straw slots (deg from +x toward the camera); 0 = first straw, 1-5 = the five more
const T_C = [0.45, 6.46, 6.76, 7.06, 7.36, 7.66];          // contact times (cream touched)
const T_S = [0, 6.20, 6.50, 6.80, 7.10, 7.40];             // cycle start of straws 1..5 (leaving the bunch)

export const lookAt = () => ({ preset: "golden", over: { relAz: undefined, sunAz: 246, sunEl: 21, sunI: 5.2, sunColor: "#ffc98a", skyTop: "#6f9ed8", skyMid: "#bcd6ee", skyHor: "#fdf0dc", envI: 0.9, hemiI: 0.3, fog: "#f6e6cc", fogDensity: 0.0, godrays: 0, sunDisc: 0, exposure: 1.0,
  ao: { radius: 0.55, intensity: 3.4 }, bloom: { threshold: 1.0, intensity: 0.25 }, shadowSoft: 8 } });

export async function build({ scene, camera }) {
  // ---------------------------------------------------------------- world
  const room = B.buildRoom(); scene.add(room);
  const zb = room.userData.zb;
  const back = B.buildCounter({ w: 5.2, d: 1.1, h: 0.9 }); back.position.set(0.3, 0, zb + 0.75); scene.add(back);
  const table = B.buildTable({ r: 0.85 }); scene.add(table);
  const cake = B.buildCake({ r1: R1, h1: H1, r2: R2, h2: H2, lift: CAKE_LIFT }); cake.group.position.y = TY; scene.add(cake.group);
  const RY = TY + cake.ringY, SL = DEG.map((d) => cake.slot(d));
  // ---------------------------------------------------------------- props
  const straws = Array.from({ length: 6 }, (_, i) => { const s = B.makeStraw({ len: 0.5, rad: 0.028 }); s.visible = false; scene.add(s); return s; });
  const collars = Array.from({ length: 6 }, () => { const c = B.makeCollar(cake.ringMat, 0.028); scene.add(c); return c; });
  const bunch = new THREE.Group(); const bunchStraws = Array.from({ length: 5 }, (_, i) => { const s = B.makeStraw({ len: 0.5, rad: 0.028 }); s.position.set((i - 2) * 0.012, 0, (i % 2) * 0.01); s.rotation.z = (i - 2) * 0.05; bunch.add(s); return s; }); scene.add(bunch);
  const bag = B.makePipingBag(); scene.add(bag);
  const cup = B.makeCup(); cup.position.set(-0.5, TY, 0.5); scene.add(cup);   // THE END PROP: stands from frame 0
  // ---------------------------------------------------------------- cast
  const mara = new CharV2({ type: "C", personality: "deadpan", seed: 7, body: { armL: 0.8 }, face: { eyes: "white" }, hands: "fingers", handColor: "#f6efe0", handColor: "#f6efe0",
    outfit: { style: "shirt", color: "#f3e6cc", sleeve: 0.5, apron: { color: "#164653", edge: "#e0b456" } }, hat: { kind: "beret", color: "#164653" } });
  const tobi = new CharV2({ type: "A", personality: "nervous", seed: 3, body: { armL: 0.82 }, face: { eyes: "white" }, hands: "fingers", handColor: "#f6efe0",
    outfit: { style: "shirt", color: "#c53a54", sleeve: 0.45, apron: { color: "#d99945", stain: { x: -0.1, y: 0.28, color: "#fff6e4" } } }, hat: { kind: "beanie", color: "#a82f47" } });
  mara.object.position.set(1.15, 0, 0.25); mara.object.rotation.y = -1.15;
  tobi.object.position.set(-0.95, 0, -0.85); tobi.object.rotation.y = 0.84;
  scene.add(mara.object, tobi.object);
  const TOBI_POS = (t) => { const k = spr(t - 2.75, 0.8, 2 * Math.PI * 1.5); return V(lerp(-0.95, -0.6, k), 0, lerp(-0.85, 0.55, k)); };

  // ---------------------------------------------------------------- straw design poses (pure)
  const stg = (u) => (u < 0.3 ? 0.5 * sm(u / 0.3) : u < 0.42 ? 0.5 + 0.03 * sm((u - 0.3) / 0.12) : 0.53 + 0.47 * sm((u - 0.42) / 0.6));
  const DEPTH = 0.22, LEN = 0.5, GRIP = 0.26;
  const toward = (sl, k) => V(1.15 - sl.x, 0, 0.25 - sl.z).normalize().multiplyScalar(k);   // top leans toward Mara
  function strawPose(i, t) {
    const sl = SL[i], tc = T_C[i];
    if (i === 0) {
      const tr = 1.62, hover = RY + 0.26; let y;
      if (t < 0.15) y = hover + 0.012 * Math.sin(t * 22);
      else if (t < tc) { const u = (t - 0.15) / (tc - 0.15); y = lerp(hover, RY, u * u * (0.4 + 0.6 * u)); }
      else y = RY - DEPTH * stg(t - tc);
      const lean = t < tc ? 0.2 : 0.2 * (1 - sm((t - tc) / 0.8));
      let dir = V(0, 1, 0).addScaledVector(toward(sl, 1), lean);
      if (t > tr) { const u = t - tr; dir.x += 0.035 * Math.exp(-u * 7) * Math.sin(u * 34); dir.z += 0.02 * Math.exp(-u * 6) * Math.sin(u * 29 + 1); }
      return { tip: V(sl.x, y, sl.z), dir: dir.normalize(), vis: true, held: t < tr, rel: tr };
    }
    const u = t - T_S[i]; if (u < 0) return { vis: false, held: false };
    const pb = V(0.95, 1.3, 0.3);   // bunch point (hand in front of the belly) - overridden by the live hand, only the start of the move matters
    const hov = V(sl.x, RY + 0.24, sl.z); let tip, lean = 0.3;
    if (u < 0.1) { tip = pb.clone().lerp(V(lerp(pb.x, hov.x, 0.25), pb.y + 0.12, lerp(pb.z, hov.z, 0.25)), sm(u / 0.1)); }
    else if (u < 0.21) { const k = sm((u - 0.1) / 0.11), a = V(lerp(pb.x, hov.x, 0.25), pb.y + 0.12, lerp(pb.z, hov.z, 0.25)); tip = a.lerp(hov, k); tip.y += Math.sin(Math.PI * k) * 0.08; lean = lerp(0.3, 0.05, k); }
    else { const k = (u - 0.21) / 0.09; const y = u < tc - T_S[i] ? lerp(RY + 0.24, RY, Math.pow(cl((u - 0.21) / (tc - T_S[i] - 0.21)), 2)) : RY - DEPTH * sm((t - tc) / 0.07); tip = V(sl.x, y, sl.z); lean = 0.05 * (1 - sm((t - tc) / 0.08)); void k; }
    const rel = T_S[i] + 0.3, last = i === 5;
    return { tip, dir: V(0, 1, 0).addScaledVector(toward(sl, 1), lean).normalize(), vis: true, held: last ? true : t < rel, rel };
  }
  const gripPoint = (i, t) => { const p = strawPose(i, t); return p.tip.clone().addScaledVector(p.dir, GRIP); };
  // Mara's straw hand: holds straw 0, rests at the bunch, then serves the five cycles
  const restPt = () => { const h = mara.arms[1].hand.getWorldPosition(V()); return h; };   // right hand (holds the bunch) = home position of the left hand
  const strawHand = () => { const t = NOW.t; let i = -1;
    if (t < strawPose(0, 0).rel + 0.25) i = 0; else for (let j = 1; j < 6; j++) if (t >= T_S[j] - 1e-6 && t < T_S[j] + 0.42) i = j;
    if (i < 0) { return V(0.95, 1.3, 0.3); }
    const p = strawPose(i, t); if (p.held || t < p.rel + 0.12) { const g = gripPoint(i, Math.min(t, p.rel)); if (!p.held && t > p.rel) { const h = V(0.95, 1.3, 0.3), k = sm((t - p.rel) / 0.12); return g.lerp(h, k); } return g; }
    return V(0.95, 1.3, 0.3); };

  // ---------------------------------------------------------------- Tobi's tip (design) + bag
  const SPOT0 = V(-0.2, RY + 0.06, -0.3), SPOT1 = V(-0.3, RY + 0.06, 0.24);
  function tipTarget(t) {
    const k = spr(t - 2.75, 0.8, 2 * Math.PI * 1.5), sp = SPOT0.clone().lerp(SPOT1, k), ang = Math.min(t, 0.47) * 2 * Math.PI * 1.3;
    const work = t < 0.47 ? 1 : 0, circ = V(Math.cos(ang) * 0.035, 0.012 * Math.sin(ang * 2), Math.sin(ang) * 0.035);
    const up = 0.3 * sm((t - 0.84) / 0.16) - (t > 5.3 ? 0.06 * sm((t - 5.3) / 0.5) : 0) + 0.015 * Math.sin(t * 5) * (t > 1 ? 1 : 0);
    void work; return sp.add(circ).add(V(0, up, 0)); }
  const BAGGRIP = 0.2;
  const tipHand = () => tipTarget(NOW.t).add(V(0, BAGGRIP, 0));

  // ---------------------------------------------------------------- Mara script
  const poseM = { spine: [0.4, 0, 0.05], head: [-0.1, 0.02, 0], hip: [0, 0.03, -0.04], hL: { w: strawHand, pole: [0.5, -0.5, 0.5] }, hR: { a: "clasp", pole: [0.9, -0.4, 0.1] }, stance: [1.1, 0.02, 0.04, 0, 0] };
  mara.key(-1, poseM, { dur: 1, sync: true });
  mara.key(4.72, { ...poseM, spine: [0.34, 0, 0.12], head: [-0.06, -0.05, 0.2] }, { dur: 8, ease: "out" });     // the glance turns the head a little toward Tobi
  mara.key(5.9, poseM, { dur: 10 });
  mara.face(0, "determined", { dur: 1 }); mara.face(1.7, "deadpan", { dur: 5 }); mara.face(3.3, "unimpressed", { dur: 5 });
  mara.face(4.72, "skeptical", { dur: 4 }); mara.face(6.3, "determined", { dur: 5 });
  const HOLE = (i) => V(SL[i].x, RY, SL[i].z);
  const TOBI_HEAD = () => TOBI_POS(NOW.t).add(V(0, 1.9, 0));
  mara.look(0, HOLE(0), { dur: 2, hdur: 8 }); mara.look(2.15, () => TOBI_HEAD(), { dur: 2, hdur: 8 }); mara.look(2.7, HOLE(0), { dur: 2, hdur: 9 });
  mara.look(3.25, () => TOBI_HEAD(), { dur: 2, hdur: 9 }); mara.look(3.8, HOLE(0), { dur: 2, hdur: 9 });
  mara.look(4.72, () => TOBI_HEAD(), { dur: 2, hdur: 6, big: true }); mara.look(5.85, HOLE(1), { dur: 2, hdur: 8, big: true });
  [1, 2, 3, 4, 5].forEach((i) => mara.look(T_S[i] + 0.12, HOLE(i), { dur: 2, hdur: 4 }));
  mara.say(LIPS.mara);

  // ---------------------------------------------------------------- Tobi script
  const poseT0 = { spine: [0.2, 0, 0], head: [0.1, 0, 0], hip: [0, 0.03, 0], hL: { w: tipHand, pole: [0.6, -0.6, 0.5] }, hR: { a: "back", pole: [0.6, -0.5, -0.4] }, stance: [1, 0, 0, 0, 0] };
  tobi.key(-1, poseT0, { dur: 1, sync: true });
  tobi.key(0.47, { ...poseT0, spine: [0.16, 0, 0], head: [0.06, 0, 0] }, { dur: 3, sync: true });                          // frames 0-2 after contact: the working hand stops
  tobi.key(0.66, { ...poseT0, spine: [-0.26, 0, 0.04], head: [-0.06, 0, 0], hip: [0, 0.0, 0.06], stance: [1.1, 0, 0.04, 0, 0] }, { dur: 8, over: 0.12 });   // jaw drops, body recoils
  tobi.key(2.7, { ...poseT0, spine: [0.2, 0, -0.06], head: [-0.34, 0.0, 0], hip: [0, 0.05, -0.03], stance: [1, 0.06, 0, 0, 0] }, { dur: 10, ease: "heavy", over: 0.08 });   // leans into the camera
  tobi.key(3.42, { ...poseT0, spine: [0.3, 0, -0.06], head: [-0.2, 0, 0], hip: [0, 0.05, -0.03] }, { dur: 4, over: 0.18 });  // accent on "six"
  tobi.key(4.45, { ...poseT0, spine: [0.2, 0, 0], head: [-0.15, 0, 0.1], hip: [0, 0.03, 0] }, { dur: 8 });
  tobi.key(5.1, { ...poseT0, spine: [0.04, 0, 0], head: [-0.16, 0, 0], hip: [0, 0.02, 0], hR: { hd: [0.42, 0.08, 1.22], pole: [0.9, -0.9, 0.3] }, sh: 0.8 }, { dur: 7, over: 0.1 });       // covers his eyes (reacts to her glance), fingers spread = peeks
  tobi.face(0, "determined", { dur: 1 }); tobi.face(0.5, "shocked", { dur: 2, over: 0.1 }); tobi.face(1.15, "scared", { dur: 4 }); tobi.face(1.6, "disappointed", { dur: 6 });
  tobi.face(2.9, "frustrated", { dur: 3 }); tobi.face(3.45, "angry", { dur: 2, over: 0.1 }); tobi.face(4.0, "frustrated", { dur: 4 }); tobi.face(4.5, "disappointed", { dur: 5 });
  tobi.face(5.15, "scared", { dur: 3, mods: { eye: { open: 0.9 } } }); tobi.face(6.6, "nervous", { dur: 6 });
  function tipTargetVec(t) { return () => tipTarget(NOW.t).add(V(0, -0.02, 0)); }
  tobi.look(0, () => tipTarget(NOW.t), { dur: 2, hdur: 8 });
  tobi.look(0.47 + 3 / 30, HOLE(0), { dur: 2, hdur: 6, big: true });             // pupils jump to the contact 3 frames after the stop
  tobi.look(1.15, () => mara.anchor("head"), { dur: 2, hdur: 5 }); tobi.look(1.65, HOLE(0), { dur: 3, hdur: 8 });
  tobi.look(4.5, () => mara.anchor("head"), { dur: 2, hdur: 6, big: true }); tobi.look(5.15, HOLE(0), { dur: 2, hdur: 9 });       // peeks at the hole through his fingers
  [1, 2, 3, 4, 5].forEach((i) => tobi.look(T_S[i] + 0.2, HOLE(i), { dur: 2, hdur: 8 }));
  tobi.say(LIPS.tobi);
  // hands: fingers open/close per frame (palm faces the point given in `face`); Tobi's right hand covers his eyes and spreads its fingers (peek)
  tobi.handPose = (side, t) => { if (side === "R") { const k = sm((t - 5.25) / 0.14); return { spread: 0.95 * k, curl: lerp(0.8, 0.05, k), face: k > 0.01 ? tobi.headMesh.getWorldPosition(V()) : null }; } return { curl: 0.9 }; };
  mara.handPose = (side, t) => (side === "L" ? { curl: t > 1.62 && t < 1.85 ? 0.25 : 0.9 } : { curl: 0.85 });

  // ---------------------------------------------------------------- camera
  const P0 = HOLE(0);
  const camA = camTrack([
    [0, camS([0.3, RY + 0.2, 2.25], [0.0, RY + 0.5, -0.2], 76)],
    [20, camS([0.25, RY + 0.14, 2.4], [0.0, RY + 0.45, 0.0], 64), "burst"],
    [50, camS([0.2, RY + 0.15, 2.6], [-0.3, RY + 0.6, -0.3], 68), "inOutSine"],
    [90, camS([0.7, 1.75, 2.7], [-0.45, 1.85, 0.7], 36), "inOutSine"],
    [125, camS([0.7, 1.75, 2.7], [-0.45, 1.85, 0.7], 36), "linear", 0, 1],
    [150, camS([0.05, 1.9, 3.5], [0.05, 1.8, 0.5], 66), "inOutSine"],
    [184, camS([0.05, 1.9, 3.2], [0.1, 1.8, 0.5], 62), "linear", 0, 1],
    [190, camS([0.1, RY + 1.25, 1.75], [0.25, RY, 0.15], 40), "burst"],
    [239, camS([0.2, RY + 1.1, 1.6], [0.25, RY, 0.15], 36), "inOutSine"],
  ], { end: 240 });
  const camBk = camTrack([
    [0, camS([0.7, RY + 0.1, 1.05], [0.34, RY + 0.3, 0.2], 36)],
    [24, camS([0.7, RY + 0.1, 1.05], [0.34, RY + 0.3, 0.2], 36), "hold", 0, 1],
    [25, camS([-0.15, 1.9, 2.15], [-0.85, 1.9, -0.45], 34), "cut"],
    [90, camS([-0.15, 1.9, 2.15], [-0.85, 1.9, -0.45], 34), "hold", 0, 1],
    [91, camS([0.7, 1.75, 2.7], [-0.45, 1.85, 0.7], 36), "cut"],
    [150, camS([0.7, 1.75, 2.7], [-0.45, 1.85, 0.7], 36), "hold", 0, 1],
    [151, camS([-0.4, 1.85, 1.6], [1.1, 1.75, 0.3], 40), "cut"],
    [166, camS([-0.4, 1.85, 1.6], [1.1, 1.75, 0.3], 40), "hold", 0, 1],
    [167, camS([0.9, 1.9, 2.4], [-0.42, 1.95, 0.7], 30), "cut"],
    [189, camS([0.9, 1.9, 2.4], [-0.42, 1.95, 0.7], 30), "hold", 0, 1],
    [190, camS([0.1, RY + 1.25, 1.75], [0.25, RY, 0.15], 40), "cut"],
    [239, camS([0.1, RY + 1.25, 1.75], [0.25, RY, 0.15], 40), "hold", 0, 1],
  ], { end: 240, drift: false });
  const rig = CAM === "B" ? camBk : camA;
  // focus (distance camera -> target), rack over 8 frames, driven by gaze/contact
  const FOC = CAM === "B" ? [[0, () => P0], [25, () => tobi.anchor("head")], [151, () => mara.anchor("head")], [167, () => tobi.anchor("head")], [190, () => V(0.2, RY, 0.2)]]
    : [[0, () => P0], [30, () => tobi.anchor("head")], [150, () => tobi.anchor("head").lerp(mara.anchor("head"), 0.5)], [190, () => V(0.2, RY, 0.2)]];
  const pt = (f) => { let i = 0; while (i + 1 < FOC.length && f >= FOC[i + 1][0]) i++; return FOC[i][1](); };
  const dofAt = (f) => { const r = rig(f), cp = V(...r.pos), i = FOC.findIndex((_, k) => k + 1 >= FOC.length || f < FOC[k + 1][0]);
    const a = FOC[i], k = i > 0 ? sm((f - a[0]) / 8) : 1, d1 = cp.distanceTo(a[1]()), d0 = i > 0 ? cp.distanceTo(FOC[i - 1][1]()) : d1, d = lerp(d0, d1, k);
    void pt; return { focus: d, range: Math.max(0.18, d * 0.3), bokeh: r.fov < 45 ? 1.6 : 1.0 }; };

  // ---------------------------------------------------------------- per frame
  const _v = V(), _q = new THREE.Quaternion(), Y = V(0, 1, 0);
  const dents = [];
  function update(f, cam) {
    const t = f / 30; NOW.t = t;
    const tp = TOBI_POS(t); tobi.object.position.set(tp.x, 0, tp.z); tobi.object.rotation.y = lerp(0.84, 0.3, sm((t - 2.75) / 0.5));
    mara.update(t, cam); tobi.update(t, cam);
    // straws
    dents.length = 0;
    for (let i = 0; i < 6; i++) { const p = strawPose(i, t), s = straws[i]; s.visible = !!p.vis; if (p.vis) { s.position.copy(p.tip); s.quaternion.setFromUnitVectors(Y, p.dir); }
      const c = collars[i], u = t - T_C[i]; c.visible = u > 0; if (c.visible) { const k = spr(u, 0.5, 2 * Math.PI * 2.4); c.position.set(SL[i].x, RY + 0.004, SL[i].z); c.scale.set(k, k * 0.8, k * 0.7 + 0.0); c.scale.multiplyScalar(1); }
      let dep = 0; if (p.vis) { if (t < T_C[i]) dep = 0.02 * cl(1 - (p.tip.y - RY) / 0.05); else dep = 0.024 + 0.004 * Math.exp(-u * 9) * Math.cos(u * 40); }
      if (dep > 0.0005) dents.push([SL[i].x, SL[i].z, 0.045, dep]); }
    B.setDents(cake.ringMat, dents);
    // bunch: sits in the right hand; shows the straws not yet taken
    { const h = mara.arms[1].hand.getWorldPosition(_v); bunch.position.copy(h).add(V(0, -0.06, 0)); bunch.rotation.set(0.1, 0, -0.5);
      bunchStraws.forEach((s, j) => { s.visible = t < T_S[j + 1] - 0.01; }); }
    // bag follows Tobi's right hand
    { const h = tobi.arms[0].hand.getWorldPosition(_v); const tb = tobi.object.position, away = V(0.0 - h.x, 0, 0.0 - h.z).normalize(), sw = 0.05 * Math.sin(t * 4.1) * (t > 0.6 ? 1 : 0.2), dirB = V(0, 1, 0).multiplyScalar(0.8).addScaledVector(away, 0.5).add(V(sw, 0, sw * 0.6)).normalize();
      bag.quaternion.setFromUnitVectors(Y, dirB); bag.position.copy(h).addScaledVector(dirB, -BAGGRIP);
      const d = bag.userData.drop, g = t < 0.47 ? 0.018 : 0.02 + 0.026 * sm((t - 1.0) / 4), u = Math.max(0, t - 0.5); d.scale.setScalar(g / 0.03);
      d.position.set(0.012 * Math.sin(u * 17) * Math.exp(-u * 2.2), -0.02 - g * 0.9 - 0.012 * Math.exp(-u * 3) * Math.abs(Math.sin(u * 14)), 0); }
    // cup liquid slosh is for the END shot; the planted cup only breathes light
  }
  const rigO = (f) => rig(f);
  const out = { rig: rigO, update, lookAt, dofAt, shadowFocus: () => [0.1, 1.5, 0.1], shadowRadius: () => 3.6, mbAt: () => 0.35 };
  out.debug = { mara, tobi, cake, RY, strawPose, tipTarget, SL, cup, bag, strawHand, tipHand, NOW };
  if (NEUTRAL) B.neutralize(scene);
  return out;
}
