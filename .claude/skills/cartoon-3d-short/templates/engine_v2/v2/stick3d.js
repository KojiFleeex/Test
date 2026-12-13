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
  const baseG = new THREE.Group(); g.add(baseG);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 48), new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.3, metalness: 0.05 })); base.position.y = 0.06; baseG.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 8, 48), new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; baseG.add(rim);
  g.userData.base = baseG;
  const hip = V(0, 0.98, 0), neck = V(0, 1.58, 0);
  limb(body, hip, neck, 0.05, line);
  // legs: hip + knee pivots (stand = slight splay; sit = thigh forward, shin down; feet = small ink pads)
  const legs = [-1, 1].map((s) => { const hp = new THREE.Group(); hp.position.set(s * 0.03, 0.98, 0); body.add(hp); seg(hp, 0.43, 0.045, line);
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn); seg(kn, 0.43, 0.045, line);
    const ft = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), line); ft.scale.set(0.8, 0.5, 1.4); ft.position.set(0, -0.43, 0.04); kn.add(ft); const ftip = new THREE.Object3D(); ftip.position.set(0, -0.45, 0.05); kn.add(ftip); return { s, hp, kn, ftip }; });
  g.userData.feet = legs.map((l) => l.ftip);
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
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.034, 0.02), blk); br.position.set(s * 0.12, 0.18, 0.3); head.add(br); brows.push({ br, s });
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.017, 6, 16, Math.PI), blk); smile.position.set(0, -0.09, 0.31); smile.rotation.z = Math.PI; head.add(smile);
  const open = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); open.position.set(0, -0.08, 0.325); head.add(open);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 20, Math.PI), blk); ring.position.copy(open.position); ring.rotation.z = Math.PI; head.add(ring);
  const flat = new THREE.Mesh(P.rbox(0.13, 0.026, 0.02, 0.01), blk); flat.position.set(0, -0.1, 0.32); head.add(flat);
  const oh = new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); oh.position.set(0, -0.12, 0.32); oh.scale.set(0.8, 1.25, 1); head.add(oh);
  const ohR = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 20), blk); ohR.position.copy(oh.position); ohR.scale.copy(oh.scale); head.add(ohR);
  const arcs = [-1, 1].map((sd) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 6, 14, Math.PI), blk); a.position.set(sd * 0.11, 0.04, 0.315); head.add(a); return a; });
  const skinM = sk.material, lids = [-1, 1].map((sd) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), skinM); l.position.set(sd * 0.11, 0.05, 0.3); l.rotation.x = 0.35; head.add(l);
    const ln = new THREE.Mesh(P.rbox(0.13, 0.018, 0.02, 0.008), blk); ln.position.set(sd * 0.11, 0.05, 0.335); head.add(ln); return [l, ln]; });
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.017, 6, 16, Math.PI), blk); frown.position.set(0, -0.15, 0.31); head.add(frown);
  const smirk = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI * 0.7), blk); smirk.position.set(0.04, -0.08, 0.315); smirk.rotation.z = Math.PI + 0.35; head.add(smirk);
  const grin = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); grin.position.set(0, -0.06, 0.322); head.add(grin);
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#e0606a" })); tongue.position.set(0, -0.13, 0.324); tongue.scale.y = 0.6; head.add(tongue);
  const grinR = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 6, 20, Math.PI), blk); grinR.position.copy(grin.position); grinR.rotation.z = Math.PI; head.add(grinR);
  const grinTop = new THREE.Mesh(P.rbox(0.2, 0.02, 0.01, 0.005), blk); grinTop.position.set(0, -0.06, 0.324); head.add(grinTop);
  const wavy = (() => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(V((u - 0.5) * 0.17, 0.014 * Math.sin(u * Math.PI * 3), 0)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.013, 5), blk); m.position.set(0, -0.11, 0.322); head.add(m); return m; })();
  const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshStandardMaterial({ color: "#7fc8ff", roughness: 0.1, emissive: "#3a7ab0", emissiveIntensity: 0.4 })); sweat.scale.set(0.8, 1.3, 0.6); sweat.position.set(0.3, 0.12, 0.18); head.add(sweat);
  const blush = [-1, 1].map((sd) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), new THREE.MeshBasicMaterial({ color: "#ff8a8a", transparent: true, opacity: 0.7 })); b.position.set(sd * 0.19, -0.06, 0.29); b.rotation.y = sd * 0.45; b.scale.y = 0.6; head.add(b); return b; });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 20), acc); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.6; body.add(scarf);
  const tail = new THREE.Mesh(P.rbox(0.09, 0.28, 0.04, 0.015), acc); tail.position.set(0.07, 1.45, 0.1); tail.rotation.z = 0.25; body.add(tail);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: "#f3c9b4", roughness: 0.55 })); nose.position.set(0, -0.01, 0.33); nose.scale.set(0.8, 0.7, 0.9); nose.visible = false; head.add(nose);
  const noseInk = new THREE.Mesh(nose.geometry, INK); noseInk.scale.setScalar(1.18); nose.add(noseInk);   // v9: optional sniffing nose (hidden unless s.nose)
  g.userData.scarf = [scarf, tail]; g.userData.head = head; g.userData.body = body; g.userData.accent = accent;   // (additive) for story props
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
    const lg = s.legs || [[0, 0, 0.16], [0, 0, 0.16]];
    for (const l of legs) { const [hf, kb, sp = 0.16] = lg[l.s < 0 ? 0 : 1]; l.hp.rotation.set(-hf, 0, l.s * sp); l.kn.rotation.set(kb, 0, -l.s * sp * 0.6); }
    const eye = s.eyes || "open", blink = ((t + seed * 0.83) % 3.3) < 0.1 || s.blink ? 0.12 : 1, wide = (eye === "wide" ? 1.4 : 1) * (s.eyeS || 1);
    eyes.forEach((e, i) => { e.visible = eye !== "happy"; e.scale.set(1 + (wide - 1) * 0.35, blink * wide * (eye === "half" ? 0.8 : 1), 1); /* v5: surprise = TALLER eyes (not sunglasses) */ e.position.x = (i ? 1 : -1) * 0.11 + (s.eyeX || 0) * 0.045; e.position.y = 0.05 + (s.eyeY || 0) * 0.03; });
    arcs.forEach((a) => a.scale.setScalar(s.eyeS || 1));
    arcs.forEach((a) => (a.visible = eye === "happy"));
    lids.forEach(([l, ln]) => { l.visible = ln.visible = eye === "half"; });
    for (const { br, s: sd } of brows) { br.rotation.z = sd * (s.brow || 0) * 0.55 - sd * 0.06; br.position.y = 0.18 + (eye === "wide" ? 0.035 : 0) + (s.brow || 0) * -0.025 + (s.browPop || 0) * 0.03; }
    // v5: lip sync follows the voice loudness when given (talkAmp 0-1), else a generic flap
    const talk = s.mouth === "talk" ? (s.talkAmp != null ? 0.1 + 1.25 * s.talkAmp : 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + seed)) * (0.6 + 0.4 * Math.sin(t * 3.1))) : 0;
    smile.visible = s.mouth === "smile"; flat.visible = s.mouth === "flat"; open.visible = ring.visible = s.mouth === "talk"; oh.visible = ohR.visible = s.mouth === "oh";
    frown.visible = s.mouth === "frown"; smirk.visible = s.mouth === "smirk"; wavy.visible = s.mouth === "wavy"; grin.visible = tongue.visible = grinR.visible = grinTop.visible = s.mouth === "grin";
    sweat.visible = !!s.sweat; if (s.sweat) sweat.position.y = 0.14 - ((t * 0.25) % 0.12);
    blush.forEach((b) => (b.visible = !!s.blush));
    nose.visible = !!s.nose; if (s.nose) { const k = 1 + 0.25 * (s.noseK || 0); nose.scale.set(0.8 * k, 0.7 * k, 0.9 * k); }
    open.scale.y = ring.scale.y = 0.35 + talk; open.scale.x = ring.scale.x = 0.9 + 0.25 * talk;
    const ms = s.mouthS || 1; for (const m of [smile, frown, smirk, grin, grinR, grinTop, tongue, wavy, flat]) m.scale.x = ms;
    for (const m of [oh, ohR]) m.scale.set(0.8 * ms, 1.25 * ms, 1); for (const m of [grin, grinR]) m.scale.y = ms;
    head.scale.set(1 + (s.headSq || 0) * 0.5, 1 - (s.headSq || 0), 1 + (s.headSq || 0) * 0.5);
    head.rotation.set((s.nod || 0) + (s.mouth === "talk" ? 0.07 * Math.sin(t * 6.5) : 0), (s.headYaw || 0) + (s.headTwist || 0), ((seed % 3) - 1) * 0.1 + 0.04 * Math.sin(t * 1.3 + seed) + (s.tilt || 0));
    body.rotation.set(s.leanF || 0, s.twist || 0, s.lean || 0); body.position.y = 0.012 * Math.sin(t * 2.2 + seed) + (s.bodyY || 0);
  };
  g.userData.set(0, { arms: [[0.3, 0.2], [0.3, 0.2]], mouth: "smile" });
  return g;
}


// ---------------------------------------------------------------- Puppet-compatible wrapper (story API of cast3d/rig2d)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const t = cl(x); return t * t * (3 - 2 * t); };
const ARMS = {   // [[shoulder, elbow, forward] left, [..] right]; t-dependent ones are functions
  idle: (t, sd) => [[0.28 + 0.03 * Math.sin(t * 1.3 + sd), 0.2], [0.28 + 0.03 * Math.sin(t * 1.1 + sd), 0.2]],
  walk: (t) => [[0.25, 0.25, 0.35 * Math.sin(t * 9)], [0.25, 0.25, -0.35 * Math.sin(t * 9)]],
  talk: (t, sd) => [[0.35 + 0.15 * Math.max(0, Math.sin(t * 1.7 + sd + 2)), 0.4 + 0.5 * Math.max(0, Math.sin(t * 1.7 + sd + 2)), 0.4], [0.8 + 0.45 * Math.sin(t * 2.3 + sd), 1.2 + 0.4 * Math.sin(t * 3.1), 0.6]],
  point: (t) => [[0.35, 0.5, -0.2], [1.55 + 0.06 * Math.sin(t * 7), 0.0, 1.0]],
  shrug: () => [[1.15, 1.9, 0.35], [1.15, 1.9, 0.35]],
  cheer: (t) => [[2.75 + 0.15 * Math.sin(t * 9), 0.25 + 0.35 * Math.sin(t * 11)], [2.75 + 0.15 * Math.sin(t * 9 + 2), 0.25 + 0.35 * Math.sin(t * 11 + 1)]],
  facepalm: (t) => [[0.25, 0.25], [0.6, 2.55 + 0.05 * Math.sin(t * 3), 1.05]],
  shock: (t) => [[2.25 + 0.1 * Math.sin(t * 17), 0.9, 0.2], [2.25 + 0.1 * Math.sin(t * 17 + 1), 0.9, 0.2]],   // v5: hands fly up
  hold: () => [[0.3, 0.25], [0.45, 1.45, 1.0]],
  push: () => [[1.0, 0.3, 1.3], [1.0, 0.3, 1.3]],
  climb: (t) => [[1.8 + 0.4 * Math.sin(t * 6), 0.6], [1.8 - 0.4 * Math.sin(t * 6), 0.6]],
  think: () => [[0.5, 1.5, 0.9], [0.4, 2.3, 0.8]],
  wave: (t) => [[0.3, 0.2], [2.3, 0.7 + 0.5 * Math.sin(t * 9)]],
  sit: () => [[0.55, 0.7, 0.5], [0.55, 0.7, 0.5]],
  swing: () => [[2.75, -0.35, 0.2], [2.75, -0.35, 0.2]],                       // hands up on the swing chains
  scratch: (t) => [[0.3, 0.25], [2.1, 2.3 + 0.18 * Math.sin(t * 14), 0.3]],    // scratches the back of the head
  count: (t) => [[0.6, 1.6, 1.0], [0.55 + 0.1 * Math.sin(t * 5), 1.9, 1.1]],   // ticks points off on the other hand
  beat: (t, sd) => [[0.45 + 0.25 * Math.abs(Math.sin(t * 4.2 + sd)), 1.2, 0.8], [0.45 + 0.25 * Math.abs(Math.sin(t * 4.2 + sd + 0.6)), 1.2, 0.8]],   // two-hand talk beats
  clap: (t) => [[0.9, 1.5 + 0.25 * Math.max(0, Math.sin(t * 16)), 1.2], [0.9, 1.5 + 0.25 * Math.max(0, Math.sin(t * 16)), 1.2]],
  tada: () => [[2.1, 0.1, 0.35], [2.1, 0.1, 0.35]],                             // "ta-da" presenting, arms out and up
  hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]],
  holdup: () => [[2.4, 0.2], [2.4, 0.2]],
};
// v9 (additive, molasses chars): world-interaction actions. Functions get (t, seed, since) - since = s since the action began.
const cyc = (x) => x - Math.floor(x), bump = (u, a, b) => sm((u - a) / (b - a));
const L3a = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
Object.assign(ARMS, {
  eat: (t, sd, si = t) => { const u = cyc(si / 1.7), k = bump(u, 0.05, 0.3) * (1 - bump(u, 0.55, 0.8)), chew = k * 0.08 * Math.sin(t * 22);
    return [[0.45, 1.45, 0.95], [0.5 + chew, 1.5 + 1.05 * k, 0.8 + 0.25 * k]]; },                  // L holds the sandwich, R brings it to the mouth
  read: (t) => [[0.6, 1.4 + 0.05 * Math.sin(t * 1.3), 1.05], [0.6, 1.4 + 0.05 * Math.sin(t * 1.3 + 1), 1.05]],
  shiver: (t) => [[0.95 + 0.06 * Math.sin(t * 41), 2.3, 1.25 + 0.12 * Math.sin(t * 9)], [0.95 + 0.06 * Math.sin(t * 43 + 1), 2.3, 1.25 - 0.12 * Math.sin(t * 9)]],   // hugs itself, rubs arms
  rub: (t) => [[0.55, 1.85 + 0.25 * Math.sin(t * 19), 1.25], [0.55, 1.85 - 0.25 * Math.sin(t * 19), 1.25]],   // rubs the hands in front of the mouth
  fan: (t) => [[0.35, 0.3], [0.55, 2.15 + 0.4 * Math.sin(t * 17), 1.0]],
  pinch: (t) => [[0.6, 1.3 + 0.55 * Math.sin(t * 11), 1.0], [0.6, 2.62, 1.12]],
  sniff: (t) => [[0.45, 0.35, -0.45], [0.45, 0.35, -0.45]],
  lick: (t) => [[0.75, 1.9, -0.3], [0.55, 2.4 + 0.08 * Math.sin(t * 15), 1.05]],
  paint: (t) => [[1.25, 0.6, 1.2], [1.55 + 0.6 * Math.sin(t * 5), 0.55 + 0.35 * Math.sin(t * 5 + 1.2), 1.15]],
  crumple: (t) => [[0.75, 1.75 + 0.3 * Math.sin(t * 19), 1.2], [0.75, 1.75 + 0.3 * Math.sin(t * 19 + 2), 1.2]],
  toss: (t, sd, si = 0) => { const k = sm(si / 0.18), k2 = sm((si - 0.18) / 0.16); return [[0.4, 0.4, 0.3], L3a(L3a([0.7, 1.8, 1.0], [0.9, 2.6, 1.3], k), [2.7, 0.2, -0.7], k2)]; },   // wind up, fling over the shoulder
  waveoff: (t) => [[0.75, 1.9, -0.3], [0.9 + 0.35 * Math.sin(t * 11), 1.7 + 0.3 * Math.sin(t * 11 + 1), 0.9]],
  duck: (t) => [[2.65, 2.45 + 0.08 * Math.sin(t * 30), 0.7], [2.65, 2.45 + 0.08 * Math.sin(t * 31), 0.7]],
  lookup: () => [[0.4, 0.3, -0.25], [0.4, 0.3, -0.25]],
  pointup: (t) => [[0.4, 0.45, 0.2], [2.55 + 0.06 * Math.sin(t * 9), 0.05, 0.7]],
  flee: (t, sd) => { const p = t * 12 + sd; return [[0.35, 1.5, 0.9 * Math.sin(p)], [0.35, 1.5, -0.9 * Math.sin(p)]]; },
  flail: (t, sd) => [[2.3 + 0.45 * Math.sin(t * 13 + sd), 0.6 + 0.6 * Math.sin(t * 17 + sd), 0.35 * Math.sin(t * 9 + sd)], [2.3 + 0.45 * Math.sin(t * 12 + sd + 2), 0.6 + 0.6 * Math.sin(t * 15 + sd + 1), 0.35 * Math.sin(t * 8 + sd + 1)]],
  cling: (t) => [[2.05 + 0.08 * Math.sin(t * 7), 0.75, 1.05], [1.75 + 0.08 * Math.sin(t * 7 + 1), 0.95, 1.1]],
  wade: (t, sd) => { const p = t * 2.6 + sd; return [[1.3 + 0.3 * Math.sin(p), 0.35 + 0.2 * Math.sin(p * 2), 0.2], [1.3 - 0.3 * Math.sin(p), 0.35 + 0.2 * Math.sin(p * 2 + 1), 0.2]]; },
  pull: (t) => [[1.15, 0.25, 1.35 + 0.12 * Math.sin(t * 7)], [1.15, 0.25, 1.35 + 0.12 * Math.sin(t * 7)]],
  shovel: (t, sd, si = t) => { const u = cyc(si / 1.5), dig = bump(u, 0, 0.35) * (1 - bump(u, 0.45, 0.62)), thr = bump(u, 0.45, 0.62) * (1 - bump(u, 0.8, 1));
    return [[0.35 + 0.9 * thr, 0.6 - 0.2 * dig, 0.75 + 0.35 * dig - 0.3 * thr], [0.55 + 1.2 * thr, 0.7 - 0.3 * dig, 1.0 + 0.3 * dig - 0.5 * thr]]; },
  carry: (t) => [[0.25, 0.25, 0.3 * Math.sin(t * 8)], [2.5, 2.6, 0.25]],
  bucket: () => [[0.18, 0.05, 0.05], [0.18, 0.05, 0.05]],
  hose: (t) => [[1.25 + 0.04 * Math.sin(t * 29), 0.35, 1.25], [1.2 + 0.04 * Math.sin(t * 31), 0.25, 1.3]],
  gavel: (t, sd, si = 0) => { const u = cyc(si / 0.62), up = bump(u, 0, 0.55), dn = bump(u, 0.6, 0.72); return [[0.75, 1.9, -0.3], L3a(L3a([1.1, 0.4, 1.2], [2.55, 1.3, 0.6], up), [1.05, 0.3, 1.25], dn)]; },
  stuck: (t, sd) => [[1.7 + 0.5 * Math.sin(t * 5 + sd), 0.5, 0.4 * Math.sin(t * 5 + sd)], [1.7 + 0.5 * Math.sin(t * 5 + sd + 2.5), 0.5, 0.4 * Math.sin(t * 5 + sd + 2.5)]],
  lift: (t) => [[2.6 + 0.05 * Math.sin(t * 37), 0.55, 0.55], [2.6 + 0.05 * Math.sin(t * 39), 0.55, 0.55]],
  grab: (t) => [[1.0, 0.25, 1.45 + 0.08 * Math.sin(t * 6)], [1.0, 0.25, 1.45 + 0.08 * Math.sin(t * 6 + 1)]],
  scarf: (t) => [[0.3, 0.25], [2.55 + 0.2 * Math.sin(t * 9), 0.4 + 0.5 * Math.sin(t * 9 + 1), 0.3]],   // swings the scarf over the head
  fall: (t) => [[2.8, 0.25 + 0.2 * Math.sin(t * 15), 0.4], [2.8, 0.25 + 0.2 * Math.sin(t * 14), 0.4]],
  reach: (t) => [[0.4, 0.4, 0.3], [1.35, 0.15, 1.35 + 0.05 * Math.sin(t * 6)]],
});
// legs for the v9 actions ([hip fwd, knee bend, splay] L, R); body offsets (added to the emotion body language)
const LEGS2 = {
  flee: (t, sd) => { const p = t * 12 + sd; return [[0.75 * Math.sin(p), 0.25 + 1.1 * Math.max(0, Math.sin(p + 1.3)), 0.12], [-0.75 * Math.sin(p), 0.25 + 1.1 * Math.max(0, -Math.sin(p + 1.3)), 0.12]]; },
  wade: (t, sd) => { const p = t * 2.6 + sd, a = Math.max(0, Math.sin(p)), b = Math.max(0, -Math.sin(p)); return [[1.25 * a, 1.7 * a, 0.18], [1.25 * b, 1.7 * b, 0.18]]; },
  stuck: (t, sd) => { const a = Math.max(0, Math.sin(t * 2.4 + sd)); return [[0.9 * a, 1.3 * a, 0.2], [-0.15, 0.1, 0.2]]; },
  duck: () => [[0.8, 1.5, 0.22], [0.8, 1.5, 0.22]],
  pull: () => [[0.55, 0.35, 0.2], [-0.35, 0.15, 0.2]],
  cling: (t) => [[0.9, 1.3 + 0.3 * Math.sin(t * 6), 0.25], [0.7, 1.5 - 0.3 * Math.sin(t * 6), 0.25]],
  lift: () => [[0.45, 0.8, 0.3], [0.45, 0.8, 0.3]],
  shovel: () => [[0.35, 0.45, 0.24], [-0.15, 0.1, 0.24]],
  grab: () => [[0.25, 0.35, 0.25], [0.25, 0.35, 0.25]],
  flail: (t, sd) => [[0.5 + 0.4 * Math.sin(t * 9 + sd), 0.6, 0.25], [0.5 - 0.4 * Math.sin(t * 9 + sd), 0.6, 0.25]],
  fall: (t) => [[-0.2 + 0.25 * Math.sin(t * 12), 0.4, 0.2], [-0.2 - 0.25 * Math.sin(t * 12), 0.4, 0.2]],
};
const BODY2 = {
  duck: () => ({ bodyY: -0.33, leanF: 0.38, nod: 0.3 }), flee: () => ({ leanF: 0.32 }), wade: (t, sd) => ({ leanF: 0.12, lean: 0.08 * Math.sin(t * 2.6 + sd) }),
  pull: (t) => ({ leanF: -0.32 + 0.05 * Math.sin(t * 7) }), lift: (t) => ({ bodyY: -0.12, leanF: -0.05, lean: 0.03 * Math.sin(t * 37) }), grab: () => ({ leanF: 0.55, bodyY: -0.06 }),
  sniff: (t) => ({ leanF: -0.14, nod: -0.42 + 0.06 * Math.sin(t * 9) }), lookup: () => ({ nod: -0.5, leanF: -0.12 }), pointup: () => ({ nod: -0.4, leanF: -0.08 }),
  read: () => ({ nod: 0.22 }), eat: () => ({ nod: 0.06 }), shiver: (t) => ({ lean: 0.035 * Math.sin(t * 47), leanF: 0.08, nod: 0.12 }), rub: (t) => ({ lean: 0.02 * Math.sin(t * 45), nod: 0.1 }),
  shovel: (t, sd, si = t) => { const u = cyc(si / 1.5), dig = bump(u, 0, 0.35) * (1 - bump(u, 0.45, 0.62)), thr = bump(u, 0.45, 0.62) * (1 - bump(u, 0.8, 1)); return { leanF: 0.15 + 0.3 * dig - 0.1 * thr, twist: 0.6 * thr, bodyY: -0.06 * dig }; },
  toss: (t, sd, si = 0) => ({ twist: 0.5 * sm((si - 0.18) / 0.16) * (1 - sm((si - 0.6) / 0.4)) }), gavel: (t, sd, si = 0) => ({ leanF: 0.08 + 0.1 * bump(cyc(si / 0.62), 0.6, 0.72) }),
  stuck: (t, sd) => ({ leanF: -0.1 + 0.08 * Math.sin(t * 2.4 + sd), lean: 0.06 * Math.sin(t * 5 + sd) }), cling: () => ({ leanF: 0.15 }), fall: () => ({ nod: -0.3 }),
  paint: (t) => ({ leanF: 0.05, twist: 0.12 * Math.sin(t * 5) }), crumple: () => ({ nod: 0.18 }), hose: (t) => ({ leanF: -0.08 + 0.02 * Math.sin(t * 29) }), bucket: () => ({ leanF: 0.08 }),
};
const LIFEK2 = { flee: 0, wade: 0, stuck: 0.2, duck: 0.15, pull: 0.15, cling: 0.15, lift: 0.1, shovel: 0.1, gavel: 0.15, toss: 0.15, crumple: 0.3, eat: 0.4, read: 0.35, paint: 0.25, hose: 0.2,
  grab: 0.2, flail: 0.2, fall: 0, sniff: 0.4, fan: 0.4, pinch: 0.35, lick: 0.3, shiver: 0.2, rub: 0.3, bucket: 0.3, carry: 0.3, reach: 0.3 };
// emotion -> [mouth, brow, eyes, extras]   eyes: open | wide | half | happy (closed arcs)
const MOUTH = { neutral: ["flat", 0, "open"], happy: ["grin", 0, "happy", { blush: 1 }], content: ["smile", 0, "open"], smug: ["smirk", 0.35, "half"], laugh: ["grin", -0.2, "happy", { blush: 1 }],
  angry: ["frown", 0.9, "open"], determined: ["flat", 0.7, "open"], scared: ["wavy", -0.9, "wide", { sweat: 1 }], surprised: ["oh", -0.5, "wide"], shocked: ["oh", -1, "wide", { sweat: 1 }],
  sad: ["frown", -0.7, "open"], deadpan: ["flat", 0.05, "half"], worried: ["wavy", -0.6, "open", { sweat: 1 }], curious: ["smirk", -0.4, "open"], proud: ["smile", 0.2, "happy", { blush: 1 }] };
// v5 body language per emotion: leanF (+ = forward slump), lean, nod (+ = head down), tilt, eye/mouth scale, brow gain,
// shake (laugh), shiver (fear), hop (joy bounce), eyeY (look up/down)
const EMO = { neutral: { leanF: 0, lean: 0, nod: 0, tilt: 0 }, content: { leanF: -0.03, lean: 0, nod: -0.05, tilt: 0.06 },
  happy: { leanF: -0.08, lean: 0, nod: -0.12, tilt: 0.1, mouthS: 1.2, eyeS: 1.15, hop: 0.03 }, laugh: { leanF: -0.16, lean: 0, nod: -0.25, tilt: 0.05, mouthS: 1.35, eyeS: 1.2, shake: 0.07 },
  proud: { leanF: -0.14, lean: 0, nod: -0.2, tilt: 0.08, mouthS: 1.15 }, smug: { leanF: -0.06, lean: 0.05, nod: -0.1, tilt: 0.18, browK: 1.4 },
  sad: { leanF: 0.16, lean: 0, nod: 0.32, tilt: -0.08, eyeS: 0.9, eyeY: -0.6, browK: 1.3 }, worried: { leanF: 0.07, lean: 0, nod: 0.08, tilt: 0.14, browK: 1.4, shiver: 0.012, eyeS: 1.1 },
  scared: { leanF: -0.1, lean: 0, nod: 0.05, tilt: 0, eyeS: 1.12, browK: 1.4, shiver: 0.025 }, surprised: { leanF: -0.1, lean: 0, nod: -0.12, tilt: 0, eyeS: 1.1, mouthS: 1.35, headSq: -0.04 },
  shocked: { leanF: -0.12, lean: 0, nod: -0.15, tilt: 0, eyeS: 1.12, mouthS: 1.5, browK: 1.3, headSq: -0.06 }, angry: { leanF: 0.12, lean: 0, nod: 0.14, tilt: 0, browK: 1.5, eyeY: 0.3 },
  determined: { leanF: 0.1, lean: 0, nod: 0.1, tilt: 0, browK: 1.4, eyeY: 0.2 }, deadpan: { leanF: 0, lean: 0, nod: 0.02, tilt: 0 }, curious: { leanF: 0.1, lean: 0, nod: -0.04, tilt: 0.26, eyeS: 1.15, browK: 1.3 } };
const HAT = { cap: "cap", conductor: "cap", hardhat: "cap", beanie: "beanie", tophat: "top", top: "top" };
const BASES = ["#8a5a30", "#6a8a9a", "#9a6a3a", "#5a6a4a", "#7a4a5a", "#a07a4a"];

export class StickPuppet {
  constructor(spec = {}) {
    this.spec = spec; this.seed = spec.seed || 1;
    const accent = spec.outfit?.color || spec.accent || "#d8432f";
    this.inner = stick({ accent, hat: HAT[spec.hat?.kind] || null, seed: this.seed, baseCol: BASES[this.seed % BASES.length] });
    this.object = new THREE.Group(); this.object.add(this.inner);
    this.k0 = (spec.height || 1.7) / 2.15; this.inner.scale.setScalar(this.k0);
    this.camYaw = 0;
  }
  update(cam) { const d = new THREE.Vector3(); cam.getWorldPosition(d); this.object.getWorldPosition(this._w || (this._w = V())); this.camYaw = Math.atan2(d.x - this._w.x, d.z - this._w.z); }
  pose(t, s = {}) {
    const sd = this.seed, act = s.action || "idle", A = ARMS[act] || ARMS.idle, si0 = t - (s.actionStart ?? 0), cur = s.arms || A(t, sd, si0);
    let arms = cur;
    if (s.prev) { const k = sm((t - (s.actionStart ?? 0)) / 0.25); if (k < 1) { const pr = (ARMS[s.prev.action] || ARMS.idle)(t, sd, t - (s.prev.actionStart ?? 0)); arms = cur.map((a, i) => a.map((v, j) => (pr[i][j] ?? 0) + (v - (pr[i][j] ?? 0)) * k)); } }
    else { const k = sm((t - (s.actionStart ?? 0)) / 0.25); if (k < 1) { const pr = ARMS.idle(t, sd); arms = cur.map((a, i) => a.map((v, j) => (pr[i][j] ?? 0) + (v - (pr[i][j] ?? 0)) * k)); } }
    // v8 (user: "Figuren dürfen niemals still sein"): a LIFE layer over every pose - arms drift and gesture, weight shifts
    // from leg to leg, the piece turns a little on its base, fidget hops, bigger head look-arounds.
    const walking = act === "walk" || act === "run", sitting = act === "sit" || act === "swing" || !!s.seated;
    const lifeK = s.lifeK ?? (walking ? 0 : sitting ? 0.35 : act === "hold" || act === "push" ? 0.45 : LIFEK2[act] ?? 1), lt = t + sd * 2.3;
    const gest = Math.pow(Math.max(0, Math.sin(lt * 0.9)), 3);   // every ~7 s a small emphatic arm lift
    arms = arms.map((a, i) => { const ph = i * 2.1 + sd; return [a[0] + lifeK * (0.1 * Math.sin(lt * 1.7 + ph) + 0.05 * Math.sin(lt * 3.7 + ph) + (i ? 0.35 * gest : 0)),
      a[1] + lifeK * (0.16 * Math.sin(lt * 2.1 + ph * 0.7) + (i ? 0.5 * gest : 0)), (a[2] || 0) + lifeK * (0.12 * Math.sin(lt * 1.3 + ph) + (i ? 0.3 * gest : 0))]; });
    let [mouth, brow, eyes, ex = {}] = MOUTH[s.emotion] || MOUTH.neutral;
    if (s.mouth) mouth = s.mouth; if (s.eyes) eyes = s.eyes;   // v9 overrides
    if ((s.talk || 0) > 0.06 || act === "talk") { mouth = "talk"; if (eyes === "happy") eyes = "open"; }
    const since = t - (s.actionStart ?? -9);   // seconds since this action began (accents, pops)
    // heading: given -> use it; else 3/4 to the camera
    const yaw = s.heading ?? (this.camYaw + (sd % 2 ? 0.35 : -0.35)); this.object.rotation.y = yaw + (s.yawAdd || 0) + lifeK * (0.14 * Math.sin(lt * 0.55) + 0.05 * Math.sin(lt * 1.9));
    let headYaw = 0;
    if (s.lookAtWorld) { const w = this.object.getWorldPosition(V()); headYaw = cl(Math.atan2(s.lookAtWorld.x - w.x, s.lookAtWorld.z - w.z) - yaw, -0.9, 0.9);
      while (headYaw > Math.PI) headYaw -= 2 * Math.PI; while (headYaw < -Math.PI) headYaw += 2 * Math.PI; headYaw = cl(headYaw, -0.9, 0.9); }
    else if (s.lookAt) headYaw = -0.5 * (s.lookAt.x || 0);
    const sit = act === "sit" || act === "swing" || !!s.seated;
    const legs = s.legs ? s.legs : LEGS2[act] && !sit ? LEGS2[act](t, sd, since) : sit ? [[1.5 + 0.25 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 1.5 + 0.45 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 0.1], [1.5 + 0.25 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 1.5 + 0.45 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 0.1]]
      : act === "shock" ? [[0, 0, 0.32], [0, 0, 0.32]] : act === "cheer" || act === "tada" ? [[0, 0, 0.26], [0, 0, 0.26]] : act === "think" || act === "scratch" ? [[0.1, -0.05, 0.08], [-0.05, 0.12, 0.2]]
      : walking ? undefined : (() => { const w = Math.sin(lt * 0.8); return [[0.05 * lifeK * Math.max(0, w), 0.3 * lifeK * Math.max(0, w), 0.16 + 0.04 * w], [0.05 * lifeK * Math.max(0, -w), 0.3 * lifeK * Math.max(0, -w), 0.16 - 0.04 * w]]; })();   // v8: weight shift (one knee bends)
    const pop = Math.exp(-Math.max(0, since) * 7) * (since >= 0 ? 1 : 0);   // decays over ~0.4 s after each new action
    // v5 (user: "Figuren brauchen ausdrucksstärkere Mimik und Bewegungen"): body language per emotion, squash BEFORE
    // stretch on every new action (anticipation), blink on the change, head overshoot, loudness-driven lip sync + head bob,
    // idle weight shifts and eye darts so nobody stands frozen.
    const emo = s.emotion || "neutral", B = EMO[emo] || EMO.neutral, ta = cl(s.talk || 0), talking = mouth === "talk";
    const ph = t + sd * 1.7, idleK = act === "idle" ? 1 : 0.4;
    let leanF = B.leanF + (talking ? 0.05 + 0.06 * ta : 0) + (act === "talk" || act === "beat" ? 0.05 : 0) + (act === "facepalm" ? 0.18 : 0) + (act === "point" ? 0.1 : 0) + (act === "tada" ? -0.1 : 0)
      + (act === "shock" ? -0.16 * pop - 0.06 : 0) + (act === "push" ? 0.22 : 0);
    let lean = B.lean + 0.035 * idleK * Math.sin(ph * 0.9) + (act === "shock" ? -0.08 : 0) + 0.06 * lifeK * Math.sin(lt * 0.8);
    let nod = B.nod + (s.lookAt ? -0.2 * (s.lookAt.y || 0) : 0) + (act === "think" ? -0.18 : act === "facepalm" ? 0.12 : act === "shock" ? -0.2 : 0)
      + (talking ? 0.16 * ta * Math.sin(t * 9 + sd) : 0) - 0.25 * pop * Math.sin(Math.max(0, since) * 18);   // head overshoot
    let tilt = B.tilt + (act === "think" || act === "scratch" ? 0.3 : act === "shrug" ? 0.3 : 0);
    let twist = 0.08 * lifeK * Math.sin(lt * 0.7 + 1), headTwist = (0.18 * idleK + 0.12 * lifeK) * Math.sin(ph * 0.37) * (s.lookAtWorld || s.lookAt ? 0.45 : 1), bodyY = 0;
    nod += 0.06 * lifeK * Math.sin(lt * 1.1 + 0.5); leanF += 0.04 * lifeK * Math.sin(lt * 0.6);
    if (B.shake) { nod += B.shake * Math.sin(t * 19 + sd); lean += B.shake * 0.5 * Math.sin(t * 23 + sd); bodyY += B.shake * 0.25 * Math.abs(Math.sin(t * 14 + sd)); }
    if (B.shiver) lean += B.shiver * Math.sin(t * 31 + sd);
    if (act === "shrug") bodyY += 0.04 * Math.min(1, Math.max(0, since) / 0.2);
    { const b2 = BODY2[act] ? BODY2[act](t, sd, since) : null, bo = s.body;   // v9: action + story body offsets (additive)
      for (const o of [b2, bo]) if (o) { leanF += o.leanF || 0; lean += o.lean || 0; nod += o.nod || 0; tilt += o.tilt || 0; twist += o.twist || 0; bodyY += o.bodyY || 0; headTwist += o.headYaw || 0; } }
    const dart = Math.floor(t * 0.9 + sd * 0.37), rx = Math.sin(dart * 12.9898 + sd) * 43758.5453, eyeDart = idleK * ((rx - Math.floor(rx)) - 0.5) * 0.9;
    const blink = since >= 0 && since < 0.07;
    const headSq = 0.12 * pop * Math.sin(Math.max(0, since) * 22) + (B.headSq || 0);
    this.inner.userData.set(t, { arms, mouth, brow: brow * (B.browK || 1), eyes, ...ex, legs, headYaw, eyeX: cl(headYaw * 0.8 + eyeDart, -1, 1), eyeY: B.eyeY || 0,
      nod, tilt, browPop: act === "shock" || emo === "surprised" ? 1 : 0, lean, leanF, twist, headTwist, bodyY, blink,
      eyeS: (B.eyeS || 1) * (1 + 0.12 * pop * (act === "shock" ? 1 : 0)), mouthS: (B.mouthS || 1) * (mouth === "oh" ? 1 + 0.2 * Math.sin(t * 7) * (act === "shock" ? 1 : 0.3) : 1),
      headSq, nose: s.nose, noseK: s.noseK, talkAmp: s.talk != null && s.talk > 0.02 ? ta : (talking ? null : 0) });
    // game-piece locomotion: walking = little hops of the whole piece; cheering = jumps; every new action = squash pop
    this.inner.userData.base.visible = !sit;
    this.inner.position.y = sit ? -0.95 * this.k0 : 0; this.inner.rotation.z = 0;
    // squash FIRST (anticipation), then stretch, then settle
    let sq = sit ? 0 : -0.24 * Math.exp(-5 * Math.max(0, since)) * Math.sin(26 * Math.max(0, since)) * (since >= 0 ? 1 : 0);
    sq += 0.01 * Math.sin(t * 2.4 + sd);   // breathing
    if (act === "shock" && !sit) { const u = Math.min(1, since / 0.42); this.inner.position.y += 0.55 * Math.max(0, Math.sin(u * Math.PI)) * this.k0; if (u < 1 && u > 0.05) sq += 0.12; }
    if (act === "flee") { const ph2 = t * 12 + sd, h = Math.abs(Math.sin(ph2)); this.inner.position.y = h * 0.2 * this.k0; this.inner.rotation.z = 0.12 * Math.sin(ph2); sq += h > 0.25 ? 0.08 * h : -0.14 * (1 - h / 0.25); }
    if (act === "wade") { const h = Math.abs(Math.sin(t * 2.6 + sd)); this.inner.position.y = h * 0.06 * this.k0; this.inner.rotation.z = 0.06 * Math.sin(t * 2.6 + sd); sq += -0.05 * (1 - h); }
    if (act === "walk" || act === "run") { const ph2 = t * (act === "run" ? 11 : 8) + sd, h = Math.abs(Math.sin(ph2)); this.inner.position.y = h * 0.16; this.inner.rotation.z = 0.08 * Math.sin(ph2); sq += h > 0.25 ? 0.07 * h : -0.12 * (1 - h / 0.25); }
    if (act === "cheer") { const h = Math.max(0, Math.sin((t - (s.actionStart ?? 0)) * 9 + sd)); this.inner.position.y = h * 0.3; sq += h > 0.1 ? 0.1 * h : -0.12; }
    if (act === "tada" || act === "clap") this.inner.position.y = 0.08 * Math.max(0, Math.sin(since * 8));
    if (B.hop) this.inner.position.y += B.hop * Math.max(0, Math.sin(t * 7 + sd));
    { const hp = (lt * 0.31) % 1; if (lifeK > 0.4 && !sitting && hp < 0.07) { const u = hp / 0.07; this.inner.position.y += 0.07 * Math.sin(u * Math.PI) * this.k0; sq += u < 0.5 ? 0.04 : -0.05; } }   // v8: fidget hop every ~3 s
    this.inner.scale.set(this.k0 * (1 - sq * 0.5), this.k0 * (1 + sq), this.k0 * (1 - sq * 0.5));
  }
  anchor(which = "handA", out = V()) { this.object.updateMatrixWorld(true); const U = this.inner.userData;
    if (which === "head") return U.head.getWorldPosition(out); if (which === "footA" || which === "footB") return U.feet[which === "footB" ? 0 : 1].getWorldPosition(out);
    return U.hands[which === "handB" ? 0 : 1].getWorldPosition(out); }
}
