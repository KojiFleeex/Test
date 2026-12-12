// stick3d.js - DIORAMA cast: our own stick figures as game pieces (white bean head with ink, black line body, ONE colour
// accent per role = scarf + hat, round wooden base with a brass rim). Two APIs:
//   stick(opts) -> Group with userData.set(t, {arms, mouth, brow, nod, lean, headYaw})     (hand-animated scenes)
//   new StickPuppet(spec)  - drop-in for cast3d/rig2d Puppet: update(cam), pose(t, {action, emotion, talk, ...}), anchor()
import * as THREE from "three";
import * as P from "./props.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- our stick figure = game piece on a round base
// Jointed: shoulder + elbow pivots per arm, head with blink / brows / 3 mouths (smile, talk, O). set(t, s) poses it.
const INK = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
function seg(parent, L, r, m) {   // a limb segment hanging DOWN (-Y) from its pivot, rounded ends
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m); c.position.y = -L / 2; parent.add(c);
  for (const y of [0, -L]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6), m); s.position.y = y; parent.add(s); }
}
function limb(g, a, b, r, m) {
  const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m);
  c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c);
  for (const p of [a, b]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6), m); s.position.copy(p); g.add(s); }
}
export function stick({ accent = "#d8432f", baseCol = "#8a5a30", hat = null, seed = 1 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const line = new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.45 }), acc = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 48), new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.3, metalness: 0.05 })); base.position.y = 0.06; g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 8, 48), new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; g.add(rim);
  const hip = V(0, 0.98, 0), neck = V(0, 1.58, 0);
  limb(body, hip, V(-0.19, 0.14, 0.02), 0.045, line); limb(body, hip, V(0.19, 0.14, -0.02), 0.045, line); limb(body, hip, neck, 0.05, line);
  const arms = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.05, 1.5, 0); body.add(sh); seg(sh, 0.32, 0.04, line);
    const el = new THREE.Group(); el.position.y = -0.32; sh.add(el); seg(el, 0.3, 0.04, line);
    const tip = new THREE.Object3D(); tip.position.y = -0.33; el.add(tip); return { s, sh, el, tip }; });
  g.userData.hands = arms.map((a) => a.tip);
  const head = new THREE.Group(); head.position.set(0, 1.95, 0); body.add(head);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20), new THREE.MeshStandardMaterial({ color: "#f6f2ea", roughness: 0.55 })); sk.scale.set(1, 1.1, 0.95); head.add(sk);
  const ink = new THREE.Mesh(sk.geometry, INK); ink.scale.set(1.07, 1.17, 1.02); head.add(ink);
  const blk = new THREE.MeshBasicMaterial({ color: "#121010" }), eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.11, 0.05, 0.31); head.add(e); eyes.push(e);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), blk); ball.scale.set(0.8, 1.15, 0.4); e.add(ball);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" })); hl.position.set(0.016, 0.025, 0.025); e.add(hl);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.024, 0.02), blk); br.position.set(s * 0.12, 0.18, 0.3); head.add(br); brows.push({ br, s });
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.017, 6, 16, Math.PI), blk); smile.position.set(0, -0.09, 0.31); smile.rotation.z = Math.PI; head.add(smile);
  const open = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); open.position.set(0, -0.08, 0.325); head.add(open);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 20, Math.PI), blk); ring.position.copy(open.position); ring.rotation.z = Math.PI; head.add(ring);
  const flat = new THREE.Mesh(P.rbox(0.13, 0.026, 0.02, 0.01), blk); flat.position.set(0, -0.1, 0.32); head.add(flat);
  const oh = new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); oh.position.set(0, -0.12, 0.32); oh.scale.set(0.8, 1.25, 1); head.add(oh);
  const ohR = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 20), blk); ohR.position.copy(oh.position); ohR.scale.copy(oh.scale); head.add(ohR);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 20), acc); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.6; body.add(scarf);
  const tail = new THREE.Mesh(P.rbox(0.09, 0.28, 0.04, 0.015), acc); tail.position.set(0.07, 1.45, 0.1); tail.rotation.z = 0.25; body.add(tail);
  if (hat === "top") { const hm = new THREE.MeshStandardMaterial({ color: "#1b1b20", roughness: 0.4 }); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 24), hm); h.position.y = 0.42; head.add(h);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), hm); b.position.y = 0.26; head.add(b);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.06, 24), acc); band.position.y = 0.3; head.add(band); }
  if (hat === "cap") { const h = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), acc); h.position.y = 0.1; head.add(h);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), acc); v.position.set(0, 0.11, 0.24); head.add(v); }
  if (hat === "beanie") { const h = new THREE.Mesh(new THREE.SphereGeometry(0.355, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), acc); h.position.y = 0.08; h.scale.y = 1.1; head.add(h);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), acc); pom.position.y = 0.48; head.add(pom); }
  P.shadowAll(g); ink.castShadow = false;
  /** s = { arms: [[shoulder, elbow, fwd], [..]] (L, R; radians, 0 = hanging), talk 0-1, mouth "smile"|"talk"|"oh", brow -1..1 (−worried +angry), nod, lean } */
  g.userData.set = (t, s) => {
    for (const a of arms) { const [sa, ea, fw = 0] = s.arms[a.s < 0 ? 0 : 1]; a.sh.rotation.set(-fw, 0, a.s * sa); a.el.rotation.set(-fw * 0.5, 0, a.s * ea); }
    const blink = ((t + seed * 0.83) % 3.3) < 0.1 ? 0.12 : 1; eyes.forEach((e) => (e.scale.y = blink * (s.mouth === "oh" ? 1.25 : 1)));
    for (const { br, s: sd } of brows) { br.rotation.z = sd * (s.brow || 0) * 0.35 - sd * 0.06; br.position.y = 0.18 + (s.mouth === "oh" ? 0.04 : 0); }
    const talk = s.mouth === "talk" ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + seed)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0;
    smile.visible = s.mouth === "smile"; flat.visible = s.mouth === "flat"; open.visible = ring.visible = s.mouth === "talk"; oh.visible = ohR.visible = s.mouth === "oh";
    open.scale.y = ring.scale.y = 0.35 + talk;
    head.rotation.set((s.nod || 0) + (s.mouth === "talk" ? 0.05 * Math.sin(t * 6.5) : 0), s.headYaw || 0, ((seed % 3) - 1) * 0.1 + 0.04 * Math.sin(t * 1.3 + seed));
    body.rotation.z = (s.lean || 0); body.position.y = 0.012 * Math.sin(t * 2.2 + seed);
  };
  g.userData.set(0, { arms: [[0.3, 0.2], [0.3, 0.2]], mouth: "smile" });
  return g;
}


// ---------------------------------------------------------------- Puppet-compatible wrapper (story API of cast3d/rig2d)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const t = cl(x); return t * t * (3 - 2 * t); };
const ARMS = {   // [[shoulder, elbow, forward] left, [..] right]; t-dependent ones are functions
  idle: (t, sd) => [[0.28 + 0.03 * Math.sin(t * 1.3 + sd), 0.2], [0.28 + 0.03 * Math.sin(t * 1.1 + sd), 0.2]],
  walk: (t) => [[0.25, 0.25, 0.35 * Math.sin(t * 9)], [0.25, 0.25, -0.35 * Math.sin(t * 9)]],
  talk: (t, sd) => [[0.3, 0.3], [0.7 + 0.35 * Math.sin(t * 2.3 + sd), 1.1 + 0.3 * Math.sin(t * 3.1), 0.5]],
  point: () => [[0.25, 0.2], [1.35, 0.05, 0.9]],
  shrug: () => [[0.9, 1.7, 0.3], [0.9, 1.7, 0.3]],
  cheer: (t) => [[2.6, 0.3 + 0.25 * Math.sin(t * 11)], [2.6, 0.3 + 0.25 * Math.sin(t * 11 + 1)]],
  facepalm: () => [[0.3, 0.3], [0.55, 2.5, 1.0]],
  shock: (t) => [[1.5 + 0.08 * Math.sin(t * 9), 1.4], [1.5, 1.4]],
  hold: () => [[0.3, 0.25], [0.45, 1.45, 1.0]],
  push: () => [[1.0, 0.3, 1.3], [1.0, 0.3, 1.3]],
  climb: (t) => [[1.8 + 0.4 * Math.sin(t * 6), 0.6], [1.8 - 0.4 * Math.sin(t * 6), 0.6]],
  think: () => [[0.5, 1.5, 0.9], [0.4, 2.3, 0.8]],
  wave: (t) => [[0.3, 0.2], [2.3, 0.7 + 0.5 * Math.sin(t * 9)]],
  sit: () => [[0.55, 0.7, 0.5], [0.55, 0.7, 0.5]],
  hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]],
  holdup: () => [[2.4, 0.2], [2.4, 0.2]],
};
const MOUTH = { neutral: ["flat", 0], happy: ["smile", 0], smug: ["smile", 0.3], laugh: ["talk", 0], angry: ["flat", 0.8], determined: ["flat", 0.6],
  scared: ["oh", -0.8], surprised: ["oh", -0.4], shocked: ["oh", -0.9], sad: ["flat", -0.7], deadpan: ["flat", 0.1], worried: ["flat", -0.6] };
const HAT = { cap: "cap", conductor: "cap", hardhat: "cap", beanie: "beanie", tophat: "top", top: "top" };
const BASES = ["#8a5a30", "#6a8a9a", "#9a6a3a", "#5a6a4a", "#7a4a5a", "#a07a4a"];

export class StickPuppet {
  constructor(spec = {}) {
    this.spec = spec; this.seed = spec.seed || 1;
    const accent = spec.outfit?.color || spec.accent || "#d8432f";
    this.inner = stick({ accent, hat: HAT[spec.hat?.kind] || null, seed: this.seed, baseCol: BASES[this.seed % BASES.length] });
    this.object = new THREE.Group(); this.object.add(this.inner);
    this.inner.scale.setScalar((spec.height || 1.7) / 2.15);
    this.camYaw = 0;
  }
  update(cam) { const d = new THREE.Vector3(); cam.getWorldPosition(d); this.object.getWorldPosition(this._w || (this._w = V())); this.camYaw = Math.atan2(d.x - this._w.x, d.z - this._w.z); }
  pose(t, s = {}) {
    const sd = this.seed, act = s.action || "idle", A = ARMS[act] || ARMS.idle, cur = A(t, sd);
    let arms = cur;
    if (s.prev) { const k = sm((t - (s.actionStart ?? 0)) / 0.25); if (k < 1) { const pr = (ARMS[s.prev.action] || ARMS.idle)(t, sd); arms = cur.map((a, i) => a.map((v, j) => (pr[i][j] ?? 0) + (v - (pr[i][j] ?? 0)) * k)); } }
    else { const k = sm((t - (s.actionStart ?? 0)) / 0.25); if (k < 1) { const pr = ARMS.idle(t, sd); arms = cur.map((a, i) => a.map((v, j) => (pr[i][j] ?? 0) + (v - (pr[i][j] ?? 0)) * k)); } }
    let [mouth, brow] = MOUTH[s.emotion] || MOUTH.neutral;
    if ((s.talk || 0) > 0.06 || act === "talk") mouth = "talk";
    // heading: given -> use it; else 3/4 to the camera
    const yaw = s.heading ?? (this.camYaw + (sd % 2 ? 0.35 : -0.35)); this.object.rotation.y = yaw;
    let headYaw = 0;
    if (s.lookAtWorld) { const w = this.object.getWorldPosition(V()); headYaw = cl(Math.atan2(s.lookAtWorld.x - w.x, s.lookAtWorld.z - w.z) - yaw, -0.9, 0.9);
      while (headYaw > Math.PI) headYaw -= 2 * Math.PI; while (headYaw < -Math.PI) headYaw += 2 * Math.PI; headYaw = cl(headYaw, -0.9, 0.9); }
    else if (s.lookAt) headYaw = -0.5 * (s.lookAt.x || 0);
    this.inner.userData.set(t, { arms, mouth, brow, headYaw, nod: s.lookAt ? -0.2 * (s.lookAt.y || 0) : 0, lean: act === "shock" ? -0.08 : 0 });
    // game-piece locomotion: walking = little hops of the whole piece; cheering = jumps
    this.inner.position.y = 0; this.inner.rotation.z = 0;
    if (act === "walk" || act === "run") { const ph = t * (act === "run" ? 11 : 8) + sd; this.inner.position.y = Math.abs(Math.sin(ph)) * 0.12; this.inner.rotation.z = 0.06 * Math.sin(ph); }
    if (act === "cheer") this.inner.position.y = Math.max(0, Math.sin((t - (s.actionStart ?? 0)) * 9 + sd)) * 0.18;
  }
  anchor(which = "handA", out = V()) { this.object.updateMatrixWorld(true); return this.inner.userData.hands[which === "handB" ? 0 : 1].getWorldPosition(out); }
}
