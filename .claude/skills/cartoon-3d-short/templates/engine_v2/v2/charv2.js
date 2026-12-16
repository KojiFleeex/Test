// charv2.js - BLOKY CHARACTER SYSTEM V2 (opt-in; stick3d.js stays untouched for older episodes, e.g. Copper/Boston).
// Same identity: own 2D cartoon figures in a 3D diorama, white bean heads with ink outline, black flexible limbs,
// round game-piece bases with a gold rim. New in V2 (Creator update 2026-12-14, docs/knowledge/ANIMATION_LIBRARY "Charakter V2"):
//   * BODY_TYPES A-E (tall slim / short wide / balanced round / tall broad / small compact) + per-figure overrides
//   * organic asymmetric bean heads (superellipsoid + taper + shear + cheek bulge), matte, ink hull
//   * a DRAWN 2D face (canvas texture on a front shell): small black oval eyes with upper/lower lids, independent brows,
//     parametric mouth (smile, open, skew, teeth, round, wavy, tongue), blush/sweat/bags -> EXPRESSIONS (25) with transitions
//   * garments (shirt / coat / jacket / cloak) with collars, stripes, buttons, pockets, belts; hats (beret, flatcap, top, beanie)
//   * 2-bone IK arms + legs drawn as rubber hoses; feet stay planted, weight shifts through hips, knees, spine
//   * pose timeline with channel delays (eyes -> head -> body -> arms = overlapping action), ease + overshoot + settle,
//     action phases (intention, anticipation, main, overshoot, settle), PERSONALITY presets, gaze system, controlled blinks,
//     prop grip (hands sit on the prop's surface, the prop follows the hands), secondary motion of hat/pompom/tie
// Everything is a pure function of t (deterministic, frames can render out of order). No new dependencies.
import * as THREE from "three";
import { hash, spr } from "./stick3d.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
export const eIO = (u) => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const eOut = (u) => 1 - Math.pow(1 - cl(u), 3), eIn = (u) => Math.pow(cl(u), 3);
const EASE = { io: eIO, out: eOut, in: eIn, lin: (u) => cl(u), soft: (u) => { u = cl(u); return u * u * (3 - 2 * u); },
  heavy: (u) => eIO(Math.pow(cl(u), 1.7)) };   // weight: slow, effortful start, still a soft stop (no hard end velocity)
const REF_FPS = 30;   // all frame counts in this module are frames @ 30 fps -> seconds = n / 30 (scales to any render fps)
export const fr = (n) => n / REF_FPS;
/** starting values @30 fps from the Creator brief (adapt to personality, weight, emotion) */
export const TIMING = { glance: [2, 4], faceFast: [2, 5], headReact: [3, 7], antic: [3, 8], mainFast: [4, 10], settle: [3, 6], pause: [4, 12] };

// ------------------------------------------------------------------------------------------------ body types
// head {w,h,d, square 0-1 (round -> boxy), taper (+ wider top), lean (shear), bulge (one cheek)}; torso {w,h,d}; legL = hip->ankle;
// armL = shoulder->hand; neck = gap torso top -> head bottom; hipW = half distance of the hip joints; face layout scales with the head
export const BODY_TYPES = {
  A: { name: "Tall & Slim", head: { w: 0.6, h: 0.66, d: 0.56, square: 0.05, taper: 0.06, lean: 0.05, bulge: 0.4 }, torso: { w: 0.36, h: 0.56, d: 0.29 }, legL: 1.02, armL: 0.64, neck: 0.03, hipW: 0.07, limbR: 0.036, personality: "curious" },
  B: { name: "Short & Wide", head: { w: 0.82, h: 0.6, d: 0.62, square: 0.4, taper: -0.1, lean: -0.03, bulge: -0.5 }, torso: { w: 0.72, h: 0.54, d: 0.52 }, legL: 0.5, armL: 0.5, neck: 0.0, hipW: 0.15, limbR: 0.044, personality: "skeptical" },
  C: { name: "Balanced & Round", head: { w: 0.64, h: 0.76, d: 0.6, square: 0.0, taper: 0.12, lean: -0.06, bulge: 0.3 }, torso: { w: 0.58, h: 0.62, d: 0.48 }, legL: 0.66, armL: 0.54, neck: 0.02, hipW: 0.1, limbR: 0.038, personality: "deadpan" },
  D: { name: "Tall & Broad", head: { w: 0.62, h: 0.62, d: 0.58, square: 0.55, taper: -0.04, lean: 0.02, bulge: 0 }, torso: { w: 0.68, h: 0.76, d: 0.44 }, legL: 0.9, armL: 0.7, neck: 0.03, hipW: 0.12, limbR: 0.042, personality: "confident" },
  E: { name: "Small & Compact", head: { w: 0.66, h: 0.6, d: 0.6, square: 0.15, taper: 0.0, lean: 0.04, bulge: 0.5 }, torso: { w: 0.4, h: 0.4, d: 0.34 }, legL: 0.46, armL: 0.42, neck: 0.02, hipW: 0.07, limbR: 0.034, personality: "nervous" },
};
// personality = movement character, independent of outfit/job/era. tempo scales key durations, over scales overshoot,
// gazeHold = mean idle gaze hold (s), follow = how much the head follows the eyes, idle = idle layer amplitude, fidget = irregular micro moves,
// react = extra delay on keys flagged react:true, bias = constant pose offset, base = default pose, ex = default face
export const PERSONALITY = {
  relaxed: { tempo: 1, over: 1, gazeHold: 2.2, follow: 0.55, idle: 1, fidget: 0, blinkGap: 3.4, react: 0.12, base: "idle_relaxed", ex: "neutral", bias: {} },
  curious: { tempo: 1.15, over: 1.2, gazeHold: 1.15, follow: 0.75, idle: 1.15, fidget: 0.15, blinkGap: 3.0, react: 0.04, base: "idle_curious", ex: "curious", bias: { head: [0, 0.08, 0], spine: [0.04, 0, 0] } },
  skeptical: { tempo: 0.8, over: 0.55, gazeHold: 2.8, follow: 0.35, idle: 0.55, fidget: 0, blinkGap: 4.2, react: 0.3, base: "arms_crossed", ex: "skeptical", bias: { head: [0.05, -0.05, 0], spine: [-0.03, 0, 0] } },
  confident: { tempo: 0.9, over: 0.8, gazeHold: 2.4, follow: 0.6, idle: 0.7, fidget: 0, blinkGap: 3.8, react: 0.15, base: "hands_back", ex: "content", bias: { head: [-0.1, 0, 0], spine: [-0.05, 0, 0] } },
  nervous: { tempo: 1.35, over: 1.3, gazeHold: 0.62, follow: 0.85, idle: 1.5, fidget: 1, blinkGap: 1.9, react: 0.0, base: "idle_nervous", ex: "nervous", bias: { sh: 0.5, spine: [0.05, 0, 0] } },
  deadpan: { tempo: 0.7, over: 0.25, gazeHold: 3.6, follow: 0.2, idle: 0.35, fidget: 0, blinkGap: 4.6, react: 0.4, base: "idle_relaxed", ex: "deadpan", bias: {} },
};

// ------------------------------------------------------------------------------------------------ geometry helpers
function smoothNormals(geo) {   // average normals over coincident vertices (UV seams) -> crack-free ink hulls
  geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal, m = new Map();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let a = m.get(k); if (!a) m.set(k, (a = [0, 0, 0, []]));
    a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); a[3].push(i); }
  for (const a of m.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  n.needsUpdate = true; return geo;
}
function inflate(geo, d) { const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); p.needsUpdate = true; return g; }
const INKC = "#141012", INK = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
function inked(mesh, d = 0.014) { const o = new THREE.Mesh(inflate(mesh.geometry, d), INK); o.userData.noShadow = true; mesh.add(o); return o; }
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o });
const P_rbox = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** organic bean head: unit sphere -> superellipsoid (square) -> size -> taper/shear/cheek bulge */
export function beanGeometry({ w = 0.62, h = 0.66, d = 0.58, square = 0, taper = 0, lean = 0, bulge = 0 } = {}, seg = 48) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.66)), p = g.attributes.position, n = 2 + square * 3.2;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (square > 0) { const nn = Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, 1 / n) || 1; x /= nn; y /= nn; z /= nn; }
    const tp = 1 + taper * y;
    let X = (x * w) / 2 * tp, Y = (y * h) / 2, Z = (z * d) / 2 * (1 + taper * y * 0.5);
    X += lean * Y + bulge * (1 - y * y) * Math.max(0, x * Math.sign(bulge || 1)) * w * 0.05 * Math.sign(bulge || 1);
    p.setXYZ(i, X, Y, Z);
  }
  return smoothNormals(g);
}
/** garment profiles (r, y) in torso space (y 0 = hip pivot, h = shoulder line), revolved; scale.z = d/w gives the oval section */
const PROFILES = {
  shirt: (w, h) => [[0.47, -0.04], [0.5, 0.03], [0.48, 0.35], [0.5, 0.7], [0.46, 0.88], [0.32, 0.98], [0.15, 1.0]].map(([r, y]) => [r * w, y * h]),
  coat: (w, h) => [[0.56, -0.34], [0.57, -0.26], [0.51, 0.15], [0.49, 0.6], [0.5, 0.82], [0.42, 0.95], [0.2, 1.0]].map(([r, y]) => [r * w, y * h]),
  jacket: (w, h) => [[0.52, -0.14], [0.53, -0.06], [0.49, 0.3], [0.5, 0.7], [0.48, 0.86], [0.38, 0.97], [0.18, 1.0]].map(([r, y]) => [r * w, y * h]),
  cloak: (w, h) => [[0.57, -0.3], [0.59, -0.22], [0.54, 0.22], [0.46, 0.66], [0.33, 0.9], [0.18, 1.0]].map(([r, y]) => [r * w, y * h]),
};
function profileCurve(pts) { const c = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))); const s = c.getPoints(30);
  return [new THREE.Vector2(0.001, s[0].y), ...s, new THREE.Vector2(0.001, s[s.length - 1].y)]; }
function radiusAt(prof, y) { for (let i = 1; i < prof.length - 2; i++) { const a = prof[i], b = prof[i + 1]; if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return lerp(a.x, b.x, (y - a.y) / (b.y - a.y)); }
  return y < prof[1].y ? prof[1].x : prof[prof.length - 2].x; }

// ------------------------------------------------------------------------------------------------ hose (rubber-hose limb) mesh
class Hose {   // tube along a sampled curve; geometry updated in place (no per-frame allocations)
  constructor(m, r0, r1 = r0, segs = 16, rad = 10) {
    this.n = segs; this.m = rad; this.r0 = r0; this.r1 = r1; const vc = (segs + 1) * (rad + 1);
    this.pos = new Float32Array(vc * 3); this.nor = new Float32Array(vc * 3); const idx = [];
    for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    const sg = new THREE.SphereGeometry(1, 12, 8); this.capA = new THREE.Mesh(sg, m); this.capB = new THREE.Mesh(sg, m); this.capA.scale.setScalar(r0); this.capB.scale.setScalar(r1);
    for (const c of [this.capA, this.capB]) { c.castShadow = true; this.mesh.add(c); }
    this._t = V(); this._n = V(); this._b = V(); this._q = [];
  }
  set(pts) {   // pts: n+1 Vector3 in the parent's space
    const n = this.n, m = this.m, T = this._t, N = this._n, B = this._b;
    for (let i = 0; i <= n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; T.subVectors(b, a); if (T.lengthSq() < 1e-12) T.set(0, 1, 0); T.normalize();
      if (i === 0) { N.set(0, 0, 1); if (Math.abs(N.dot(T)) > 0.9) N.set(1, 0, 0); }
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      const r = lerp(this.r0, this.r1, i / n), P = pts[i];
      for (let j = 0; j <= m; j++) { const a2 = (j / m) * Math.PI * 2, c = Math.cos(a2), s = Math.sin(a2), k = (i * (m + 1) + j) * 3;
        const nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
        this.nor[k] = nx; this.nor[k + 1] = ny; this.nor[k + 2] = nz; this.pos[k] = P.x + nx * r; this.pos[k + 1] = P.y + ny * r; this.pos[k + 2] = P.z + nz * r; }
    }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
    this.capA.position.copy(pts[0]); this.capB.position.copy(pts[n]);
  }
}
const bez = (S, C, H, u, out) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return out.set(a * S.x + b * C.x + c * H.x, a * S.y + b * C.y + c * H.y, a * S.z + b * C.z + c * H.z); };
/** 2-bone IK: S root, T target, a/b bone lengths, pole direction -> {E elbow/knee, H reached end} (all world) */
function ik2(S, T, a, b, pole, E, H) {
  const d = V().subVectors(T, S); let L = d.length(); const dir = L > 1e-6 ? d.multiplyScalar(1 / L) : V(0, -1, 0);
  L = cl(L, Math.abs(a - b) + 1e-3, (a + b) * 0.999); H.copy(S).addScaledVector(dir, L);
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pp = pole.clone().addScaledVector(dir, -pole.dot(dir)); if (pp.lengthSq() < 1e-8) pp.set(0, 0, 1).addScaledVector(dir, -dir.z); pp.normalize();
  E.copy(S).addScaledVector(dir, x).addScaledVector(pp, h); return L;
}

// ------------------------------------------------------------------------------------------------ expressions (25+)
// eye {open (1 = normal, <0.14 closed line), lid (upper lid tilt, + = angry inner-down), low (lower lid push-up), curve (closed-eye bow: + happy ^, - relaxed u),
//      squeeze (>0.5 = squeezed shut ><), size}; per-side overrides eL / eR (VIEWER left/right).
// brow {y (-1..1 raise), rot (+ = inner end down), curve (arch)}; bL / bR per side (viewer left/right).
// mouth {w (half width @ k=1), smile (-1..1), open (0..1), skew (-1..1, + = viewer-right corner up), teeth (1 upper, 2 clenched),
//        round (0..1 O-shape), wavy (0..1), tongue (0..1), x (shift)}; head {nod (+ down), tilt}; extras blush, sweat, bags, headSq
const DE = { eye: { open: 0.92, lid: 0, low: 0.1, curve: 0.3, squeeze: 0, size: 1 }, brow: { y: 0, rot: 0, curve: 0.3, inner: 0, outer: 0 },
  mouth: { w: 0.055, smile: 0.1, open: 0, skew: 0, teeth: 0, round: 0, wavy: 0, tongue: 0, x: 0 }, head: { nod: 0, tilt: 0 } };
export const EXPRESSIONS = {
  neutral: {},
  curious: { eye: { open: 1.05, size: 1.05 }, bL: { y: 0.65, curve: 0.55 }, bR: { y: 0.1 }, mouth: { w: 0.045, smile: 0.3, skew: 0.35 }, head: { tilt: 0.16, nod: -0.04 } },
  confused: { eL: { open: 1.02 }, eR: { open: 0.72 }, bL: { y: 0.6, rot: -0.25 }, bR: { y: -0.3, rot: 0.3 }, mouth: { w: 0.05, smile: -0.2, skew: -0.6, wavy: 0.5 }, head: { tilt: -0.2 } },
  suspicious: { eye: { open: 0.42, lid: 0.12, low: 0.3 }, bL: { y: -0.45, rot: 0.3 }, bR: { y: -0.25, rot: 0.25 }, mouth: { w: 0.045, smile: -0.1, skew: 0.45 }, head: { nod: 0.08, tilt: -0.05 }, gaze: [0.7, 0] },
  skeptical: { eL: { open: 0.5, low: 0.25 }, eR: { open: 0.88 }, bL: { y: -0.4, rot: 0.3 }, bR: { y: 0.6, rot: -0.12, curve: 0.5 }, mouth: { w: 0.055, smile: -0.25, skew: 0.55 }, head: { nod: 0.05, tilt: 0.08 } },
  deadpan: { eye: { open: 0.48, low: 0.05 }, brow: { y: -0.12, curve: 0.05 }, mouth: { w: 0.06, smile: 0 }, head: {} },
  smug: { eye: { open: 0.5, low: 0.3, lid: -0.08 }, bL: { y: 0.35, rot: -0.15 }, bR: { y: -0.1, rot: 0.1 }, mouth: { w: 0.065, smile: 0.65, skew: 0.8 }, head: { nod: -0.12, tilt: -0.12 } },
  proud: { eye: { open: 0.55, low: 0.4 }, brow: { y: 0.28, curve: 0.5 }, mouth: { w: 0.075, smile: 0.85, open: 0.12 }, head: { nod: -0.2 }, blush: 0.4 },
  happy: { eye: { open: 0.92, low: 0.45 }, brow: { y: 0.32, curve: 0.6 }, mouth: { w: 0.08, smile: 0.95, open: 0.45, teeth: 1 }, head: { nod: -0.06, tilt: 0.06 } },
  content: { eye: { open: 0.8, low: 0.3 }, brow: { y: 0.1, curve: 0.45 }, mouth: { w: 0.055, smile: 0.5 }, head: { nod: -0.04 } },
  nervous: { eye: { open: 1.0, size: 0.95 }, brow: { y: 0.3, rot: -0.38 }, mouth: { w: 0.065, smile: -0.1, open: 0.12, wavy: 0.8 }, sweat: 1, head: { nod: 0.06 } },
  scared: { eye: { open: 1.22, size: 1.12 }, brow: { y: 0.6, rot: -0.48 }, mouth: { w: 0.055, open: 0.42, smile: -0.4, wavy: 0.5 }, sweat: 1, head: { nod: 0.05 } },
  terrified: { eye: { open: 1.32, size: 1.25 }, brow: { y: 0.85, rot: -0.58 }, mouth: { w: 0.075, open: 0.85, smile: -0.6, teeth: 1 }, sweat: 1, head: { nod: -0.08 } },
  shocked: { eye: { open: 1.34, size: 1.24 }, brow: { y: 0.95, rot: -0.12, curve: 0.75 }, mouth: { w: 0.05, open: 0.8, round: 1 }, head: { nod: -0.1 } },
  angry: { eye: { open: 0.7, lid: 0.42 }, brow: { y: -0.5, rot: 0.58, curve: -0.1 }, mouth: { w: 0.07, smile: -0.6, open: 0.28, teeth: 2 }, head: { nod: 0.12 } },
  frustrated: { eye: { open: 0.6, lid: 0.25 }, brow: { y: -0.3, rot: 0.32, curve: -0.2 }, mouth: { w: 0.06, smile: -0.5, skew: -0.45, wavy: 0.35 }, head: { nod: 0.1, tilt: 0.1 } },
  exhausted: { eye: { open: 0.36, lid: -0.28 }, brow: { y: -0.2, rot: -0.26 }, mouth: { w: 0.045, open: 0.34, smile: -0.2, round: 0.45 }, bags: 1, head: { nod: 0.24 } },
  disappointed: { eye: { open: 0.62, lid: -0.2 }, brow: { y: 0.1, rot: -0.32 }, mouth: { w: 0.06, smile: -0.7 }, head: { nod: 0.2 }, gaze: [0.1, -0.7] },
  thinking: { eye: { open: 0.85 }, bL: { y: 0.45, curve: 0.5 }, bR: { y: -0.15, rot: 0.15 }, mouth: { w: 0.038, smile: -0.05, skew: 0.65 }, head: { tilt: 0.15, nod: -0.12 }, gaze: [0.5, 0.75] },
  realization: { eye: { open: 1.2, size: 1.1 }, brow: { y: 0.8, curve: 0.6 }, mouth: { w: 0.05, open: 0.36, round: 0.6, smile: 0.1 }, head: { nod: -0.12 } },
  determined: { eye: { open: 0.74, lid: 0.3, low: 0.1 }, brow: { y: -0.25, rot: 0.36 }, mouth: { w: 0.065, smile: -0.05, skew: 0.2 }, head: { nod: 0.08 } },
  straining: { eye: { squeeze: 1 }, brow: { y: -0.3, rot: 0.5 }, mouth: { w: 0.085, open: 0.5, smile: -0.4, teeth: 2 }, sweat: 1, head: { nod: 0.08 }, headSq: 0.05 },
  relieved: { eye: { open: 0.05, curve: -0.85 }, brow: { y: 0.2, rot: -0.25 }, mouth: { w: 0.06, smile: 0.6, open: 0.06 }, head: { nod: 0.05 } },
  embarrassed: { eye: { open: 0.74 }, brow: { y: 0.25, rot: -0.3 }, mouth: { w: 0.048, smile: 0.15, wavy: 0.6 }, blush: 1, head: { nod: 0.12, tilt: -0.15 }, gaze: [-0.6, -0.5] },
  laughing: { eye: { open: 0.05, curve: 1 }, brow: { y: 0.5, curve: 0.6 }, mouth: { w: 0.085, open: 0.9, smile: 1, teeth: 1, tongue: 1 }, blush: 0.7, head: { nod: -0.2 } },
  unimpressed: { eye: { open: 0.44, low: 0.05 }, bL: { y: -0.05, curve: 0 }, bR: { y: 0.25, curve: 0.05 }, mouth: { w: 0.058, smile: -0.2, skew: -0.3 }, head: { tilt: 0.06 }, gaze: [0.55, 0] },
};
export const EXPRESSION_LIST = Object.keys(EXPRESSIONS);
const NOBLINK = new Set(["shocked", "terrified", "scared", "realization"]);
function faceVec(name, mods = {}) {
  const X = { ...EXPRESSIONS[name] || {}, ...mods }, eye = { ...DE.eye, ...X.eye }, brow = { ...DE.brow, ...X.brow };
  return { eL: { ...eye, ...X.eL }, eR: { ...eye, ...X.eR }, bL: { ...brow, ...X.bL }, bR: { ...brow, ...X.bR }, m: { ...DE.mouth, ...X.mouth },
    head: { ...DE.head, ...X.head }, blush: X.blush || 0, sweat: X.sweat || 0, bags: X.bags || 0, headSq: X.headSq || 0, gaze: X.gaze || null };
}
function mixObj(a, b, k) { if (typeof a === "number") return lerp(a, b, k); if (Array.isArray(a) || Array.isArray(b)) return a && b ? a.map((v, i) => lerp(v, b[i], k)) : k < 0.5 ? a : b;
  if (!a || !b) return k < 0.5 ? a : b; const o = {}; for (const key of Object.keys(a)) o[key] = mixObj(a[key], b[key], k); return o; }

// ------------------------------------------------------------------------------------------------ 2D face painter (canvas -> front shell)
const FACE_PX = 512;
class FacePainter {
  constructor(L) { this.L = L; this.c = document.createElement("canvas"); this.c.width = this.c.height = FACE_PX; this.x = this.c.getContext("2d");
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.key = ""; }
  draw(F, gx, gy, blink) {
    const key = JSON.stringify([F, gx.toFixed(3), gy.toFixed(3), blink.toFixed(2)], (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
    if (key === this.key) return; this.key = key;
    const c = this.x, L = this.L, S = FACE_PX; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S);
    c.setTransform(S / L.FW, 0, 0, -S / L.FH, S / 2 - (L.cx * S) / L.FW, S / 2 + (L.cy * S) / L.FH);
    c.lineCap = "round"; c.lineJoin = "round"; const k = L.k;
    if (F.blush > 0.02) { c.fillStyle = `rgba(240,110,110,${0.5 * cl(F.blush)})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * L.ex * 1.45, L.ey - 0.1 * k, 0.055 * k, 0.03 * k, 0, 0, Math.PI * 2); c.fill(); } }
    if (F.bags > 0.02) { c.strokeStyle = `rgba(90,70,90,${0.6 * F.bags})`; c.lineWidth = 0.01 * k; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * L.ex - 0.04 * k, L.ey - 0.08 * k); c.quadraticCurveTo(s * L.ex, L.ey - 0.11 * k, s * L.ex + 0.04 * k, L.ey - 0.08 * k); c.stroke(); } }
    this.eye(-1, F.eL, gx, gy, blink); this.eye(1, F.eR, gx, gy, blink);
    this.brow(-1, F.bL); this.brow(1, F.bR); this.mouth(F.m);
    if (F.sweat > 0.5) { const x0 = L.ex * 2.05, y0 = L.ey + 0.1 * k; c.fillStyle = "#8fd0ff"; c.strokeStyle = INKC; c.lineWidth = 0.012 * k;
      c.beginPath(); c.moveTo(x0, y0 + 0.06 * k); c.quadraticCurveTo(x0 + 0.035 * k, y0, x0, y0 - 0.02 * k); c.quadraticCurveTo(x0 - 0.035 * k, y0, x0, y0 + 0.06 * k); c.fill(); c.stroke(); }
    this.tex.needsUpdate = true;
  }
  eye(s, E, gx, gy, blink) {
    if (this.L.eyes === "white") return this.eyeWhite(s, E, gx, gy, blink);
    const c = this.x, L = this.L, k = L.k, cx = s * L.ex + gx * 0.03 * k, cy = L.ey + gy * 0.024 * k;
    const rx = 0.04 * k * E.size, ry = 0.056 * k * E.size * (0.86 + 0.14 * Math.min(E.open, 1.35)), open = E.open * blink;
    c.strokeStyle = c.fillStyle = INKC; c.lineWidth = 0.021 * k;
    if (E.squeeze > 0.5) { const sx = -s; c.beginPath(); c.moveTo(cx - sx * rx * 1.25, cy + ry * 0.75); c.lineTo(cx + sx * rx * 0.95, cy); c.lineTo(cx - sx * rx * 1.25, cy - ry * 0.75); c.stroke(); return; }
    if (open < 0.14) { const cv = blink < 0.6 ? 0.25 : E.curve; c.beginPath(); c.moveTo(cx - rx * 1.3, cy); c.quadraticCurveTo(cx, cy + cv * ry * 1.4, cx + rx * 1.3, cy); c.stroke(); return; }
    const sl = s * E.lid, yU = cy - ry + 2 * ry * Math.min(open, 1), yL = cy - ry + 2 * ry * E.low * 0.5, X0 = cx - rx * 2, X1 = cx + rx * 2;
    c.save(); c.beginPath(); c.moveTo(X0, yU - sl * rx * 2); c.lineTo(X1, yU + sl * rx * 2); c.lineTo(X1, yL); c.quadraticCurveTo(cx, yL + E.low * ry * 1.1, X0, yL); c.closePath(); c.clip();
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(cx - rx * 0.3, cy + ry * 0.36, rx * 0.33, 0, Math.PI * 2); c.fill(); c.restore();
    if (open < 0.97 || Math.abs(E.lid) > 0.05) { c.lineWidth = 0.022 * k; c.beginPath(); const xa = cx - rx * 1.3, xb = cx + rx * 1.3; c.moveTo(xa, yU + sl * (xa - cx)); c.lineTo(xb, yU + sl * (xb - cx)); c.stroke(); }
    if (E.low > 0.28) { c.lineWidth = 0.012 * k; c.beginPath(); c.moveTo(cx - rx * 1.05, yL - 0.004 * k); c.quadraticCurveTo(cx, yL + E.low * ry * 1.25, cx + rx * 1.05, yL - 0.004 * k); c.stroke(); }
  }
  /** eyes: "white" (opt-in via spec.face.eyes) - ink-outlined white eye with a moving pupil: the gaze direction stays readable at 180 px.
   *  Same lid/low/squeeze/curve parameters as the dot eyes; the pupil (not the whole eye) follows the gaze. */
  eyeWhite(s, E, gx, gy, blink) {
    const c = this.x, L = this.L, k = L.k, cx = s * L.ex, cy = L.ey, rx = 0.054 * k * E.size, ry = 0.066 * k * E.size * (0.86 + 0.14 * Math.min(E.open, 1.35)), open = E.open * blink;
    c.strokeStyle = c.fillStyle = INKC; c.lineWidth = 0.021 * k;
    if (E.squeeze > 0.5) { const sx = -s; c.beginPath(); c.moveTo(cx - sx * rx * 1.25, cy + ry * 0.75); c.lineTo(cx + sx * rx * 0.95, cy); c.lineTo(cx - sx * rx * 1.25, cy - ry * 0.75); c.stroke(); return; }
    if (open < 0.14) { const cv = blink < 0.6 ? 0.25 : E.curve; c.beginPath(); c.moveTo(cx - rx * 1.2, cy); c.quadraticCurveTo(cx, cy + cv * ry * 1.4, cx + rx * 1.2, cy); c.stroke(); return; }
    const sl = s * E.lid, yU = cy - ry + 2 * ry * Math.min(open, 1.12), yL = cy - ry + 2 * ry * E.low * 0.5, X0 = cx - rx * 2, X1 = cx + rx * 2;
    c.save(); c.beginPath(); c.moveTo(X0, yU - sl * rx * 2); c.lineTo(X1, yU + sl * rx * 2); c.lineTo(X1, yL); c.quadraticCurveTo(cx, yL + E.low * ry * 1.1, X0, yL); c.closePath(); c.clip();
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
    const pr = 0.026 * k * (E.size > 1.1 ? 0.85 : 1), px = cx + gx * (rx - pr * 0.9) * 0.92, py = cy + gy * (ry - pr * 0.9) * 0.8;   // pupil stays inside the white
    c.fillStyle = INKC; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(px - pr * 0.3, py + pr * 0.38, pr * 0.3, 0, Math.PI * 2); c.fill();
    c.restore();
    c.strokeStyle = INKC; c.lineWidth = 0.016 * k; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.stroke();   // outline (the lid line overdraws the top)
    c.lineWidth = 0.024 * k; c.beginPath(); const xa = cx - rx * 1.12, xb = cx + rx * 1.12; c.moveTo(xa, yU + sl * (xa - cx)); c.lineTo(xb, yU + sl * (xb - cx)); c.stroke();
    if (E.low > 0.28) { c.lineWidth = 0.012 * k; c.beginPath(); c.moveTo(cx - rx * 1.0, yL - 0.004 * k); c.quadraticCurveTo(cx, yL + E.low * ry * 1.25, cx + rx * 1.0, yL - 0.004 * k); c.stroke(); }
  }
  brow(s, B) {   // tapered stroke: thick inner body, thin outer end; inner end = toward the nose
    const c = this.x, L = this.L, k = L.k, bx = s * L.ex * 1.04, by = L.ey + 0.105 * k + B.y * 0.045 * k, len = 0.07 * k, ca = Math.cos(B.rot), sa = Math.sin(B.rot);
    const ix = bx - s * len * ca, iy = by - sa * len + (B.inner || 0) * 0.045 * k, ox = bx + s * len * ca, oy = by + sa * len + (B.outer || 0) * 0.045 * k, mx = (ix + ox) / 2, my = (iy + oy) / 2 + B.curve * 0.03 * k;
    const q = (u) => [(1 - u) * (1 - u) * ix + 2 * u * (1 - u) * mx + u * u * ox, (1 - u) * (1 - u) * iy + 2 * u * (1 - u) * my + u * u * oy];
    c.strokeStyle = INKC; c.lineWidth = 0.017 * k; c.beginPath(); c.moveTo(ix, iy); c.quadraticCurveTo(mx, my, ox, oy); c.stroke();
    c.lineWidth = 0.028 * k; c.beginPath(); c.moveTo(ix, iy); for (let i = 1; i <= 6; i++) { const [x, y] = q(i * 0.09); c.lineTo(x, y); } c.stroke();
  }
  mouth(M) {
    const c = this.x, L = this.L, k = L.k, mx = M.x * k, my = L.my, w = M.w * k, lift = 0.04 * k * M.smile, sk = 0.026 * k * M.skew;
    const Lx = mx - w, Ly = my + lift - sk, Rx = mx + w, Ry = my + lift + sk, uy = my - lift * 0.9 + M.open * 0.012 * k;
    c.strokeStyle = INKC; c.lineWidth = 0.02 * k;
    if (M.round > 0.5 && M.open > 0.1) { const rx = w * (1.05 - 0.4 * M.round), ry = 0.028 * k + M.open * 0.05 * k, cy = my - ry * 0.55;
      c.fillStyle = "#4a1414"; c.beginPath(); c.ellipse(mx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
      if (M.tongue > 0.3) { c.fillStyle = "#e0707a"; c.beginPath(); c.ellipse(mx, cy - ry * 0.55, rx * 0.6, ry * 0.35, 0, 0, Math.PI * 2); c.fill(); }
      c.beginPath(); c.ellipse(mx, cy, rx, ry, 0, 0, Math.PI * 2); c.stroke(); return; }
    if (M.open < 0.05) { c.beginPath(); c.moveTo(Lx, Ly);
      if (M.wavy > 0.05) for (let i = 1; i <= 16; i++) { const u = i / 16, x = lerp(Lx, Rx, u), base = (1 - u) * (1 - u) * Ly + 2 * u * (1 - u) * uy + u * u * Ry; c.lineTo(x, base + M.wavy * 0.01 * k * Math.sin(u * Math.PI * 3)); }
      else c.quadraticCurveTo(mx, uy, Rx, Ry);
      c.stroke(); return; }
    const ly = my - lift * 0.9 - M.open * 0.13 * k;
    const path = () => { c.beginPath(); c.moveTo(Lx, Ly);
      if (M.wavy > 0.05) for (let i = 1; i <= 16; i++) { const u = i / 16, x = lerp(Lx, Rx, u), base = (1 - u) * (1 - u) * Ly + 2 * u * (1 - u) * uy + u * u * Ry; c.lineTo(x, base + M.wavy * 0.01 * k * Math.sin(u * Math.PI * 3)); }
      else c.quadraticCurveTo(mx, uy, Rx, Ry);
      c.quadraticCurveTo(mx, ly, Lx, Ly); c.closePath(); };
    path(); c.fillStyle = "#4a1414"; c.fill(); c.save(); path(); c.clip();
    if (M.tongue > 0.3) { c.fillStyle = "#e0707a"; c.beginPath(); c.ellipse(mx, (my + ly) / 2 - 0.02 * k, w * 0.5, 0.035 * k, 0, 0, Math.PI * 2); c.fill(); }
    if (M.teeth >= 1.5) { c.fillStyle = "#ffffff"; c.fillRect(Lx - 0.02, ly - 0.02, Rx - Lx + 0.04, 0.4); c.strokeStyle = INKC; c.lineWidth = 0.008 * k;
      const midY = (Math.max(Ly, Ry) + ly) / 2 + 0.004 * k; c.beginPath(); c.moveTo(Lx, midY); c.lineTo(Rx, midY); for (let i = 1; i < 5; i++) { const x = lerp(Lx, Rx, i / 5); c.moveTo(x, ly - 0.02); c.lineTo(x, my + 0.1 * k); } c.stroke(); }
    else if (M.teeth >= 0.5) { c.fillStyle = "#ffffff"; const ty = Math.min(Ly, Ry, uy) - 0.03 * k; c.fillRect(Lx - 0.02, ty, Rx - Lx + 0.04, 0.4);
      c.strokeStyle = INKC; c.lineWidth = 0.007 * k; c.beginPath(); c.moveTo(Lx, ty); c.lineTo(Rx, ty); c.stroke(); }
    c.restore(); c.strokeStyle = INKC; c.lineWidth = 0.02 * k; path(); c.stroke();
  }
}

// ------------------------------------------------------------------------------------------------ poses (BODY LANGUAGE LIBRARY)
// Channels: hip [x shift, drop, z shift] (fractions of legL) · spine [leanF (+fwd), lean (roll), twist] · head [nod (+down), tilt, yaw]
// hL / hR hand specs (hL = figure's LEFT = +x; specs are written "outward = +x" and mirrored per side):
//   R(x,y,z,k) reach from the shoulder (k = fraction of arm length) · A(name) torso anchor · HD(x,y,z) head point (units of head half-size)
//   { w: Vector3 | fn } world point · { obj: 1 } grip on the held prop's side
// sq (+ stretch / - squash, pivot at the feet) · hop (lift above the base) · stance [width, zL, zR, liftL, liftR] · sh shoulder raise · shake tremble
const R = (x, y, z, k = 1, pole) => ({ r: [x, y, z], k, pole }), A = (a, pole) => ({ a, pole }), HD = (x, y, z, pole) => ({ hd: [x, y, z], pole });
const RLX = R(0.16, -1, 0.07, 0.97, [0.7, 0.1, -0.8]);
export const OBJ = { obj: 1, pole: [0.9, -0.4, -0.3] };
const cyc = (C, u, f) => (u * f + C.seed * 0.37) * Math.PI * 2;
export const POSES = {
  idle_relaxed: { hip: [0, 0.01, 0], spine: [0.02, 0, 0], head: [0, 0, 0], hL: RLX, hR: RLX, sq: 0, hop: 0, stance: [1, 0, 0, 0, 0], sh: 0, shake: 0 },
  rest: { hip: [0.03, 0.015, 0], spine: [0.02, -0.035, 0.04], head: [0.02, 0.06, 0], hL: R(0.12, -1, 0.1, 0.96, [0.7, 0.1, -0.8]), hR: R(0.2, -1, 0.02, 0.95, [0.7, 0.1, -0.8]), stance: [1.08, 0.04, -0.03, 0, 0], sh: 0 },
  idle_curious: { spine: [0.1, 0, 0], head: [-0.05, 0.12, 0], hL: A("back", [0.6, -0.5, -0.4]), hR: A("back", [0.6, -0.5, -0.4]) },
  idle_nervous: { spine: [0.07, 0, 0], head: [0.08, -0.05, 0], hL: A("clasp", [0.9, -0.4, 0.1]), hR: A("clasp", [0.9, -0.4, 0.1]), sh: 0.75, stance: [0.72, 0, 0.03, 0, 0] },
  look_up: { spine: [-0.12, 0, 0], head: [-0.48, 0.04, 0] },
  look_down: { spine: [0.12, 0, 0], head: [0.42, 0, 0] },
  look_around: (C, u) => ({ head: [0.02, 0.05 * Math.sin(u * 2.1), 0.55 * Math.sin(u * 1.6)], spine: [0.03, 0, 0.18 * Math.sin(u * 1.6 - 0.5)] }),
  lean_fwd: { hip: [0, 0.03, -0.05], spine: [0.38, 0, 0], head: [-0.24, 0.08, 0] },
  lean_back: { hip: [0, 0.01, 0.04], spine: [-0.24, 0, 0], head: [0.12, 0, 0] },
  arms_crossed: { spine: [-0.04, 0, 0], head: [0.03, 0.04, 0], hL: A("cross", [0.8, -0.55, 0.35]), hR: A("cross", [0.8, -0.55, 0.35]) },
  hands_hips: { spine: [-0.07, 0, 0], head: [-0.05, 0, 0], hL: A("hip", [1, 0.2, -0.3]), hR: A("hip", [1, 0.2, -0.3]), stance: [1.25, 0, 0, 0, 0] },
  hands_back: { spine: [-0.05, 0, 0], head: [-0.07, 0, 0], hL: A("back", [0.6, -0.5, -0.4]), hR: A("back", [0.6, -0.5, -0.4]) },
  point: { spine: [0.06, 0, -0.12], head: [-0.04, 0, -0.1], hR: R(0.2, 0.12, 1, 1, [0.6, -0.7, 0]), hL: RLX },
  present: { spine: [-0.06, 0, 0], head: [-0.05, 0.12, 0], hL: R(0.75, -0.25, 0.6, 0.92, [0.4, -0.85, -0.2]), hR: R(0.75, -0.25, 0.6, 0.92, [0.4, -0.85, -0.2]) },
  shrug: { hip: [0, 0.02, 0], head: [0.04, 0.2, 0], hL: R(0.85, -0.3, 0.45, 0.62, [0.4, -0.9, -0.1]), hR: R(0.85, -0.3, 0.45, 0.62, [0.4, -0.9, -0.1]), sh: 1 },
  scratch_head: { head: [0.06, 0.22, 0], spine: [0, 0.05, 0], hL: HD(1.12, 0.35, 0, [0.7, 0.3, -0.6]), hR: RLX },
  facepalm: { spine: [0.16, 0, 0], head: [0.3, 0, 0], hR: HD(0.1, 0.05, 1.12, [0.6, -0.5, 0.2]), hL: RLX },
  thinking: { spine: [0.03, 0, 0], head: [-0.1, 0.16, 0], hR: HD(0.05, -1.05, 0.8, [0.5, -0.8, 0.3]), hL: A("elbowSup", [0.6, -0.6, 0.2]) },
  inspect: { hip: [0, 0.05, -0.06], spine: [0.42, 0, 0], head: [-0.32, 0.18, 0], hL: A("back", [0.6, -0.5, -0.4]), hR: A("back", [0.6, -0.5, -0.4]) },
  realization: { spine: [-0.1, 0, 0], head: [-0.12, 0, 0], hR: R(0.35, 0.95, 0.35, 0.62, [0.85, -0.5, 0]), hL: RLX, sq: -0.04 },
  shock_recoil: { hip: [0, 0, 0.05], spine: [-0.3, 0, 0], head: [0.06, 0, 0], hL: R(0.45, 0.35, 0.7, 0.55, [0.9, -0.4, -0.1]), hR: R(0.45, 0.35, 0.7, 0.55, [0.9, -0.4, -0.1]), sq: -0.05 },
  hide: { hip: [0, 0.38, 0], spine: [0.55, 0, 0], head: [0.42, 0, 0], hL: HD(0.55, 0.95, 0.3, [0.9, 0.2, 0.2]), hR: HD(0.55, 0.95, 0.3, [0.9, 0.2, 0.2]), sh: 0.8 },
  exhausted: { hip: [0, 0.1, 0], spine: [0.42, 0.06, 0], head: [0.32, 0.1, 0], hL: R(0.05, -1, 0.35, 1, [0.5, 0, -0.8]), hR: R(0.05, -1, 0.35, 1, [0.5, 0, -0.8]), sh: -0.4 },
  pull: { hip: [0, 0.12, -0.12], spine: [-0.3, 0, 0], hL: R(0.15, -0.1, 1, 0.95), hR: R(0.15, -0.1, 1, 0.95), stance: [1.2, 0.12, -0.1, 0, 0] },
  push: { hip: [0, 0.08, -0.08], spine: [0.35, 0, 0], hL: R(0.2, 0.25, 1, 0.85), hR: R(0.2, 0.25, 1, 0.85), stance: [1.1, -0.12, 0.12, 0, 0] },
  carry_heavy: { hip: [0, 0.1, 0.02], spine: [-0.14, 0, 0], head: [0.04, 0, 0], hL: OBJ, hR: OBJ, stance: [1.2, 0, 0, 0, 0], shake: 0.6 },
  celebrate: (C, u) => { const p = Math.max(0, Math.sin(cyc(C, u, 1.5))); return { hop: 0.1 * p, sq: 0.05 * p - 0.03 * (1 - p), spine: [-0.12, 0, 0], head: [-0.2, 0.06 * Math.sin(cyc(C, u, 0.75)), 0], hL: R(0.45, 1, 0.1, 1, [1, 0, -0.3]), hR: R(0.45, 1, 0.1, 1, [1, 0, -0.3]) }; },
  walk: (C, u) => { const a = cyc(C, u, 1.25), s = Math.sin(a); return { stance: [0.9, 0.16 * s, -0.16 * s, 0.07 * Math.max(0, Math.cos(a)), 0.07 * Math.max(0, -Math.cos(a))], hip: [0, 0.02 + 0.015 * Math.abs(Math.cos(a)), 0], spine: [0.06, 0.02 * s, 0.06 * s], hL: R(0.15, -1, -0.35 * s, 0.97), hR: R(0.15, -1, 0.35 * s, 0.97) }; },
  run: (C, u) => { const a = cyc(C, u, 2.2), s = Math.sin(a); return { stance: [0.8, 0.26 * s, -0.26 * s, 0.14 * Math.max(0, Math.cos(a)), 0.14 * Math.max(0, -Math.cos(a))], hip: [0, 0.07, 0], hop: 0.04 * Math.abs(Math.cos(a)), spine: [0.25, 0, 0.1 * s], hL: R(0.2, -0.3, -0.8 * s, 0.6), hR: R(0.2, -0.3, 0.8 * s, 0.6) }; },
  sneak: (C, u) => { const a = cyc(C, u, 0.7), s = Math.sin(a); return { stance: [1.1, 0.12 * s, -0.12 * s, 0.05 * Math.max(0, Math.cos(a)), 0.05 * Math.max(0, -Math.cos(a))], hip: [0, 0.2, -0.03], spine: [0.28, 0, 0.05 * s], head: [-0.15, 0, 0.2 * s], hL: R(0.4, 0.1, 0.8, 0.55, [0.9, -0.5, 0]), hR: R(0.4, 0.1, 0.8, 0.55, [0.9, -0.5, 0]) }; },
  jump: (C, u) => { const c = cl(u / 0.16), air = cl((u - 0.16) / 0.42), land = cl((u - 0.58) / 0.25);
    return { hip: [0, 0.22 * c * (1 - air) + 0.18 * Math.sin(Math.PI * land), 0], hop: 0.45 * Math.sin(Math.PI * air), sq: -0.08 * c * (1 - air) + 0.1 * Math.sin(Math.PI * air) - 0.08 * Math.sin(Math.PI * land),
      spine: [0.2 * c * (1 - air) - 0.1 * Math.sin(Math.PI * air), 0, 0], hL: R(0.4, 0.7 * air - 0.6 * (1 - air), 0.3, 0.95), hR: R(0.4, 0.7 * air - 0.6 * (1 - air), 0.3, 0.95) }; },
  stumble: (C, u) => { const a = cl(u / 0.3), b = cl((u - 0.3) / 0.5), w = Math.sin(Math.PI * a) * (1 - b);
    return { spine: [0.45 * w - 0.08 * Math.sin(Math.PI * b), 0.12 * w, 0], hip: [0, 0.1 * w, -0.05 * w], stance: [1, 0.22 * w, 0, 0.08 * Math.sin(Math.PI * a), 0], hL: R(0.6, 0.2 * w, 0.7, 0.9), hR: R(0.6, -0.2 + 0.4 * w, 0.6, 0.9), head: [-0.2 * w, 0.1 * w, 0] }; },
  lose_balance: (C, u) => { const s = Math.sin(u * 7), e = Math.exp(-u * 0.8);
    return { spine: [-0.15 * e + 0.1 * s * e, 0.28 * s * e, 0], hip: [0.08 * s * e, 0.06, 0], stance: [1.1, 0, 0, 0.06 * Math.max(0, s) * e, 0.06 * Math.max(0, -s) * e], hL: R(1, 0.4 + 0.6 * Math.sin(u * 9), 0.2, 1), hR: R(1, 0.4 - 0.6 * Math.sin(u * 9 + 1), 0.2, 1), head: [0, -0.3 * s * e, 0] }; },
};

// ------------------------------------------------------------------------------------------------ the character
const BASE_TOP = 0.12, FOOT_Y = 0.045, ANKLE_Y = 0.07;
const CH = ["hip", "spine", "head", "hL", "hR", "sq", "hop", "stance", "sh", "obj", "shake"];
const DEF = { hip: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], sq: 0, hop: 0, stance: [1, 0, 0, 0, 0], sh: 0, shake: 0, obj: null };
const DELAY = { head: 0.05, spine: 0.1, hip: 0.1, hL: 0.12, hR: 0.15, sq: 0.07, hop: 0.07, sh: 0.06, stance: 0.1, obj: 0.12, shake: 0 };   // s @ tempo 1: eyes -> head -> body -> arms
const DURK = { head: 0.85, spine: 1, hip: 1.05, hL: 1.1, hR: 1.1, sq: 0.9, hop: 0.9, sh: 1, stance: 1, obj: 1.1, shake: 0.5 };
const SPEC = new Set(["hL", "hR", "obj"]);
const T0 = (spec) => ({ terms: spec ? [[spec, 1]] : [], arcs: [] });
function mixSpec(a, b, k, arc) { const t = []; for (const [s, w] of a.terms) t.push([s, w * (1 - k)]); for (const [s, w] of b.terms) t.push([s, w * k]);
  const arcs = [...a.arcs.map(([x, y, kk, am]) => [x, y, kk, am * (1 - k)]), ...b.arcs.map(([x, y, kk, am]) => [x, y, kk, am * k])];
  if (arc) arcs.push([a, b, k, arc]); return { terms: t, arcs }; }
const mixNum = (a, b, k) => (typeof a === "number" ? lerp(a, b ?? a, k) : Array.from({ length: Math.max(a.length, b?.length || 0) }, (_, i) => lerp(a[i] ?? 0, b?.[i] ?? a[i] ?? 0, k)));
const addNum = (a, b, m = 1) => (b == null ? a : typeof a === "number" ? a + m * b : a.map((v, i) => v + m * (b[i] || 0)));

export class CharV2 {
  /** spec: { type "A".."E", body {...overrides}, personality, seed, outfit {style shirt|coat|jacket|cloak, color, color2 (stripes), stripes, buttons,
   *   collar color, pockets, belt, sleeve 0-1}, hat {kind beret|flatcap|top|beanie|none, color}, tie color, base {color, rim} } */
  constructor(spec = {}) {
    const BT = BODY_TYPES[spec.type || "C"]; const T = (this.T = { ...BT, ...(spec.body || {}), head: { ...BT.head, ...(spec.body?.head || {}) }, torso: { ...BT.torso, ...(spec.body?.torso || {}) } });
    this.seed = spec.seed ?? 1; this.per = { ...PERSONALITY[spec.personality || T.personality || "relaxed"] }; this.spec = spec;
    this.keys = []; this.faces = []; this.gazes = []; this.carry = null;
    const O = (this.outfit = { style: "shirt", color: "#2e8b7e", color2: "#efe3c4", stripes: false, buttons: 0, collar: null, pockets: false, belt: null, sleeve: 0.3, ...(spec.outfit || {}) });
    this.object = new THREE.Group(); this.object.name = `charv2_${spec.type}`;
    // ---- base (game piece): dark lacquer + gold rim, radius grows with the body
    const bs = Math.max(1, (T.torso.w + 0.22) / 0.84); this.baseR = 0.5 * bs;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.47 * bs, 0.5 * bs, 0.12, 48), mat(spec.base?.color || "#26222a", { roughness: 0.32, metalness: 0.05 })); base.position.y = 0.06;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.485 * bs, 0.018, 8, 56), mat(spec.base?.rim || "#e0b456", { roughness: 0.28, metalness: 1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.118;
    for (const m of [base, rim]) { m.castShadow = m.receiveShadow = true; this.object.add(m); }
    // ---- figure: fig (squash pivot at the feet) > pelvis > spine > torso + neck > head
    const fig = (this.fig = new THREE.Group()); fig.position.y = BASE_TOP; this.object.add(fig);
    this.pelvis = new THREE.Group(); fig.add(this.pelvis); this.spine = new THREE.Group(); this.spine.rotation.order = "YXZ"; this.pelvis.add(this.spine);
    this.hipY0 = ANKLE_Y + T.legL * 0.985;
    const prof = (this.prof = profileCurve(PROFILES[O.style](T.torso.w, T.torso.h))), zk = (this.zk = T.torso.d / T.torso.w);
    const gm = mat(O.color, { roughness: 0.78 }); this.gm = gm;
    const torso = (this.torso = new THREE.Mesh(smoothNormals(new THREE.LatheGeometry(prof, 40)), gm)); torso.scale.z = zk; inked(torso, 0.012); this.spine.add(torso);
    this.frontZ = (y) => radiusAt(prof, y) * zk; this.rAt = (y) => radiusAt(prof, y);
    const band = (y0, y1, m, inf = 1.012) => { const pts = []; for (let i = 0; i <= 6; i++) { const y = lerp(y0, y1, i / 6); pts.push(new THREE.Vector2(radiusAt(prof, y) * inf + 0.002, y)); }
      const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), m); b.scale.z = zk; this.spine.add(b); return b; };
    const H = T.torso.h;
    if (O.stripes) { const sm = mat(O.color2, { roughness: 0.8 }); for (const [a, b] of [[0.1, 0.19], [0.33, 0.42], [0.56, 0.65], [0.79, 0.86]]) band(a * H, b * H, sm); }
    if (O.belt) { band(0.05 * H, 0.13 * H, mat(O.belt, { roughness: 0.5 }), 1.02); const bk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), mat("#e0b456", { roughness: 0.3, metalness: 1 })); bk.position.set(0, 0.09 * H, this.frontZ(0.09 * H) + 0.012); this.spine.add(bk); }
    if (O.buttons) { const bm = mat("#2a2226", { roughness: 0.4 }); const n = O.buttons, y0 = O.style === "coat" ? -0.15 : 0.2;
      for (let i = 0; i < n; i++) { const y = lerp(0.82, y0, n > 1 ? i / (n - 1) : 0) * H; const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), bm); b.scale.z = 0.5; b.position.set(0, y, this.frontZ(y) + 0.006); this.spine.add(b); } }
    if (O.pockets) for (const s of [-1, 1]) { const y = (O.style === "coat" ? 0.02 : 0.28) * H, pk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.016), mat(O.color2 || O.color, { roughness: 0.8 }));
      const r = this.rAt(y); pk.position.set(s * r * 0.5, y, Math.sqrt(Math.max(0, 1 - 0.25)) * r * zk + 0.006); pk.rotation.y = s * 0.45; inked(pk, 0.008); this.spine.add(pk); }
    if (O.collar) { const cm = mat(O.collar, { roughness: 0.7 }), cr = Math.max(0.1, radiusAt(prof, H) + 0.05);
      const col = new THREE.Mesh(new THREE.TorusGeometry(cr * 0.85, O.style === "cloak" ? 0.07 : 0.045, 10, 30), cm); col.rotation.x = Math.PI / 2; col.position.y = H + 0.01; col.scale.y = zk + 0.2;
      if (O.style === "cloak") { const hc = new THREE.Mesh(new THREE.CylinderGeometry(cr * 1.05, cr * 0.9, 0.16, 30, 1, true), new THREE.MeshStandardMaterial({ color: O.collar, roughness: 0.8, side: THREE.DoubleSide })); hc.position.y = H + 0.06; hc.scale.z = zk + 0.15; this.spine.add(hc); inked(hc, 0.01); }
      inked(col, 0.01); this.spine.add(col); }
    if (spec.tie) { const tie = (this.tie = new THREE.Group()); tie.position.set(0, H * 0.95, this.frontZ(H * 0.95) + 0.01); this.spine.add(tie);
      const tm = mat(spec.tie, { roughness: 0.55 }), knot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), tm); knot.scale.z = 0.6; tie.add(knot);
      const bl = new THREE.Mesh(new THREE.ConeGeometry(0.05, H * 0.45, 4, 1), tm); bl.rotation.set(Math.PI, Math.PI / 4, 0); bl.scale.z = 0.25; bl.position.y = -H * 0.24; bl.position.z = 0.006; tie.add(bl); inked(bl, 0.006); }
    // ---- apron (opt-in, outfit.apron = { color, bib, tails, stain: {x, y, color} }): skirt panel wrapped over the front, bib, waist tails with their own lag
    if (O.apron) { const A = O.apron, am = new THREE.MeshStandardMaterial({ color: A.color || "#164653", roughness: 0.86, side: THREE.DoubleSide });
      const panel = (y0, y1, half, inf) => { const pts = []; for (let i = 0; i <= 8; i++) { const y = lerp(y0, y1, i / 8); pts.push(new THREE.Vector2(radiusAt(prof, y) * inf + 0.003, y)); }
        const g = new THREE.LatheGeometry(pts, 28, -half, half * 2); const m = new THREE.Mesh(g, am); m.scale.z = zk; this.spine.add(m); return m; };
      panel(0.02 * H, 0.64 * H, Math.PI * 0.46, 1.03); if (A.bib !== false) panel(0.62 * H, 0.9 * H, Math.PI * 0.2, 1.035);
      const band2 = new THREE.Mesh(new THREE.TorusGeometry(radiusAt(prof, 0.6 * H) * 1.03, 0.012, 6, 28, Math.PI * 0.92), mat(A.edge || "#e0b456", { roughness: 0.5 })); band2.rotation.set(Math.PI / 2, 0, Math.PI * 0.04); band2.position.y = 0.64 * H; band2.scale.y = zk; this.spine.add(band2);
      if (A.stain) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: A.stain.color || "#fff0d5", roughness: 0.5 })); const sy = (A.stain.y ?? 0.3) * H; st.scale.set(1.2, 0.9, 0.18);
        st.position.set((A.stain.x ?? -0.12), sy, this.frontZ(sy) * 1.03 + 0.012); st.rotation.z = 0.5; this.spine.add(st); }
      if (A.tails !== false) { this.sashes = this.sashes || []; for (const s2 of [-1, 1]) { const g = new THREE.Group(); g.position.set(s2 * 0.1, 0.4 * H, -this.frontZ(0.4 * H) * 1.0); const t = new THREE.Mesh(P_rbox(0.07, 0.3, 0.012, 0.004), am); t.position.y = -0.15; g.add(t); this.spine.add(g); this.sashes.push({ g, s: s2 }); } } }
    // ---- head: neck pivot at the torso top; mesh centre half a head above; drawn face on a front shell; hat
    const HE = T.head, hg = beanGeometry(HE); this.neck = new THREE.Group(); this.neck.position.y = H + T.neck; this.neck.rotation.order = "YXZ"; this.spine.add(this.neck);
    hg.computeBoundingBox(); const bb = hg.boundingBox; this.headMesh = new THREE.Mesh(hg, mat("#f4efe6", { roughness: 0.92 })); this.headMesh.position.y = -bb.min.y - 0.035; this.neck.add(this.headMesh); inked(this.headMesh, 0.02);
    this.headC = this.headMesh.position.y;
    const FW = (bb.max.x - bb.min.x) * 1.06, FH = (bb.max.y - bb.min.y) * 1.06, cx = (bb.max.x + bb.min.x) / 2, cy = (bb.max.y + bb.min.y) / 2, kf = Math.min(HE.w, HE.h) / 0.62;
    const L = { FW, FH, cx, cy, k: kf * (spec.face?.scale || 1), eyes: spec.face?.eyes, ex: HE.w * (spec.face?.ex ?? 0.17), ey: HE.h * (spec.face?.ey ?? 0.07), my: -HE.h * (spec.face?.my ?? 0.2) };
    this.painter = new FacePainter(L);
    { const sg = inflate(hg, 0.003), p = sg.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[2 * i] = (p.getX(i) - cx) / FW + 0.5; uv[2 * i + 1] = (p.getY(i) - cy) / FH + 0.5; }
      sg.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); const ia = sg.index.array, keep = [];
      for (let t = 0; t < ia.length; t += 3) if (p.getZ(ia[t]) > 0.05 * HE.d && p.getZ(ia[t + 1]) > 0.05 * HE.d && p.getZ(ia[t + 2]) > 0.05 * HE.d) keep.push(ia[t], ia[t + 1], ia[t + 2]);
      sg.setIndex(keep); const fm = new THREE.MeshStandardMaterial({ map: this.painter.tex, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      this.faceMesh = new THREE.Mesh(sg, fm); this.faceMesh.renderOrder = 2; this.headMesh.add(this.faceMesh); }
    { const p = hg.attributes.position; let tx = 0, n = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > bb.max.y - 0.02) { tx += p.getX(i); n++; } this.headTop = V(n ? tx / n : 0, bb.max.y, 0); }
    this.hat = this.buildHat(spec.hat || {});
    // ---- limbs
    const lm = mat("#151517", { roughness: 0.45 }); this.limbMat = lm;
    const r = T.limbR; this.legs = [1, -1].map((s) => { const h = new Hose(lm, r * 1.12, r * 1.0); fig.add(h.mesh);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), lm); foot.scale.set(0.075 + r * 0.6, 0.05, 0.12 + r); foot.castShadow = true; fig.add(foot); return { s, h, foot }; });
    this.arms = [1, -1].map((s) => { const h = new Hose(lm, r, r * 0.9); fig.add(h.mesh); let sl = null;
      if (O.sleeve > 0) { sl = new Hose(gm, r + 0.03, r + 0.026, 8, 12); fig.add(sl.mesh); }
      const hm = spec.handColor ? mat(spec.handColor, { roughness: 0.7 }) : lm;   // opt-in light hands (Torte test): off-white with a thin ink hull
      const hand = new THREE.Group(); const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), hm); if (spec.handColor) inked(palm, 0.18 * r / 0.04 * 0.04); palm.scale.set(r * 1.3, r * 1.1, r * 1.45); hand.add(palm);
      const th = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), hm); th.position.set(-s * r * 1.05, r * 0.5, r * 0.25); hand.add(th);
      palm.castShadow = th.castShadow = true;
      // opt-in fingers (spec.hands = "fingers"): 4 capsules on the palm, spread / curl per frame via C.handPose(side, t) -> { spread 0-1, curl 0-1, face: Vector3 (world point the palm faces) }
      const fingers = []; if (spec.hands === "fingers") for (let k = 0; k < 4; k++) { const f = new THREE.Group(); f.position.set((k - 1.5) * r * 0.62, -r * 0.8, r * 0.05); const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.3, r * (1.9 + 0.35 * (k === 1 || k === 2 ? 1 : 0)), 4, 8), hm); if (spec.handColor) inked(seg, 0.007); seg.position.y = -r * 1.25; seg.castShadow = true; f.add(seg); hand.add(f); fingers.push(f); }
      fig.add(hand); return { s, h, sl, hand, fingers, th, sh: V(s * this.rAt(H * 0.86) * 0.8, H * 0.88, 0) }; });
    this.handR = r * 1.4;
    this._p = Array.from({ length: 17 }, () => V());
  }
  buildHat({ kind = "none", color = "#2e8b7e" } = {}) {
    if (kind === "none") return null; const HE = this.T.head, g = new THREE.Group(), m = mat(color, { roughness: 0.75 }), top = this.headTop;
    g.position.set(top.x, top.y, 0); this.headMesh.add(g);
    const L = this.painter.L, rim = Math.min(-0.03, L.ey + 0.165 * L.k + 0.03 - top.y);   // brim never covers the highest brow position
    if (kind === "beret") { const c = new THREE.Mesh(new THREE.SphereGeometry(HE.w * 0.56, 28, 14), m); c.scale.set(1, 0.32, 0.95); c.position.set(HE.w * 0.06, Math.max(-0.05, rim + HE.w * 0.13), -0.02); c.rotation.z = -0.22; g.add(c); inked(c, 0.012);
      const st = (this.hatTip = new THREE.Group()); st.position.set(HE.w * 0.02, 0.06, -0.02); g.add(st); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.07, 8), m); s.position.y = 0.03; st.add(s); }
    else if (kind === "flatcap") { const c = new THREE.Mesh(new THREE.SphereGeometry(HE.w * 0.54, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); c.scale.set(1, 0.42, 1); c.position.y = Math.max(-0.1, rim); g.add(c); inked(c, 0.012);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(HE.w * 0.36, HE.w * 0.36, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), m); br.position.set(0, Math.max(-0.1, rim) + 0.012, HE.d * 0.38); br.scale.z = 0.8; g.add(br); inked(br, 0.008); }
    else if (kind === "top") { const c = new THREE.Mesh(new THREE.CylinderGeometry(HE.w * 0.3, HE.w * 0.31, 0.36, 26), m); c.position.y = 0.14; g.add(c); inked(c, 0.01);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(HE.w * 0.5, HE.w * 0.5, 0.025, 30), m); b.position.y = -0.03; g.add(b); inked(b, 0.008);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(HE.w * 0.312, HE.w * 0.315, 0.06, 26), mat("#b5482f")); band.position.y = 0.0; g.add(band); }
    else if (kind === "beanie") { const c = new THREE.Mesh(new THREE.SphereGeometry(HE.w * 0.53, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); c.scale.y = 0.85; c.position.y = Math.max(-0.14, rim); g.add(c); inked(c, 0.012);
      const rb = new THREE.Mesh(new THREE.TorusGeometry(HE.w * 0.52, 0.035, 8, 30), m); rb.rotation.x = Math.PI / 2; rb.position.y = Math.max(-0.14, rim) + 0.01; g.add(rb);
      const st = (this.hatTip = new THREE.Group()); st.position.y = HE.w * 0.45 + Math.max(-0.14, rim); g.add(st); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), m); pom.position.y = 0.05; st.add(pom); inked(pom, 0.01); }
    g.traverse((o) => { if (o.isMesh && o.material !== INK) o.castShadow = true; }); return g;
  }

  // ---------------------------------------------------------------- authoring API
  /** body key: pose name | object | fn(C, secondsSinceKey); o = { dur (frames@30), ease io|out|in|lin|soft, over (0-0.3), settle (frames), sync (no channel delays), react, idle 0-1 } */
  key(t, pose, o = {}) { this.keys.push({ t: t + (o.react ? this.per.react : 0), pose, dur: 8, ease: "io", over: 0, settle: 5, idle: 1, ...o }); this.keys.sort((a, b) => a.t - b.t); return this; }
  face(t, ex, o = {}) { this.faces.push({ t, ex, dur: 3, over: 0, mods: {}, blink: true, ...o }); this.faces.sort((a, b) => a.t - b.t); return this; }
  /** at: "cam" | "fwd" | "idle" | [yaw, pitch] (rel. body) | Vector3 world | fn(t) -> Vector3;  o = { dur eyes (frames), hdur head (frames), follow } */
  /** lip sync: list of [t, shape, dur(s)] with shape ah | oh | ee | mm | rest; overrides mouth open/round/width on top of the expression (blend 2 frames) */
  say(list) { this.visemes = list.map(([t, shape, dur = 0.12]) => ({ t, shape, dur })).sort((a, b) => a.t - b.t); return this; }
  visemeAt(tq, M) {
    const L = this.visemes; if (!L || !L.length) return null; let i = -1; for (let j = L.length - 1; j >= 0; j--) if (L[j].t <= tq) { i = j; break; } if (i < 0) return null;
    const K = L[i]; if (tq > K.t + K.dur + 0.02) return null; const SH = { ah: { open: 0.8, round: 0, w: M.w }, oh: { open: 0.55, round: 1, w: M.w * 0.75 }, ee: { open: 0.24, round: 0, w: M.w * 1.3, smile: 0.35 }, mm: { open: 0, round: 0, w: M.w * 0.85, smile: 0 }, rest: null };
    const tgt = SH[K.shape]; if (!tgt) return null; const pv = i > 0 ? SH[L[i - 1].shape] : null, u = cl((tq - K.t) / fr(2)); const tail = cl((K.t + K.dur - tq) / 0.03);
    const o = { ...M }; for (const key of ["open", "round", "w", "smile"]) { if (tgt[key] === undefined) continue; const from = pv && pv[key] !== undefined && tq - L[i - 1].t - L[i - 1].dur < 0.05 ? pv[key] : M[key]; o[key] = lerp(M[key], lerp(from, tgt[key], eOut(u)), tail); }
    o.teeth = 0; return o;
  }
  look(t, at, o = {}) { this.gazes.push({ t, at, dur: 2, hdur: 6, ...o }); this.gazes.sort((a, b) => a.t - b.t); return this; }
  /** grab a prop: prop Object3D, half size, attach time; while attached the prop follows the obj channel and hands sit on its sides */
  grab(prop, { half = 0.15, at = 0, release = Infinity } = {}) { this.carry = { prop, half, at, release, rest: prop.position.clone(), restRot: prop.rotation.clone() }; return this; }
  /** world point of the held prop's centre while resting (for keys: { obj: { w: C.carry.rest } }) */

  // ---------------------------------------------------------------- evaluation
  poseOf(key, tq) { const p = typeof key.pose === "function" ? key.pose(this, tq - key.t) : typeof key.pose === "string" ? POSES[key.pose] : key.pose; return p || {}; }
  basePose() { if (!this._base) { const b = POSES[this.per.base]; this._base = { ...DEF, ...POSES.idle_relaxed, ...(typeof b === "function" ? {} : b) }; } return this._base; }
  chan(c, tq, depth = 0) {   // value of channel c at time tq (numbers / spec combos); recursion = "from" value at each key start
    const del = (DELAY[c] || 0) / this.per.tempo;
    let i = -1; for (let j = this.keys.length - 1; j >= 0; j--) { const K = this.keys[j], st = K.t + (K.sync ? 0 : del); if (st <= tq && this.poseOf(K, Math.max(tq, K.t))[c] !== undefined) { i = j; break; } }
    const bv = this.basePose()[c]; if (i < 0 || depth > 40) return SPEC.has(c) ? T0(bv) : bv;
    const K = this.keys[i], st = K.t + (K.sync ? 0 : del), tgtRaw = this.poseOf(K, tq)[c];
    const tgt = SPEC.has(c) ? T0(tgtRaw) : tgtRaw, from = this.chan(c, st - 1e-5, depth + 1);
    const D = Math.max(1e-3, fr(K.dur) * (DURK[c] || 1) / this.per.tempo), u = (tq - st) / D, ov = (K.over || 0) * this.per.over;
    const ease = EASE[K.ease] || eIO;
    if (SPEC.has(c)) { if (!from.terms.length || !tgt.terms.length) return u < 0.5 && from.terms.length ? from : tgt;
      if (u < 1) return mixSpec(from, tgt, ease(u) * (1 + ov), c === "obj" ? 0 : 0.22);
      const w = (u - 1) * D / Math.max(1e-3, fr(K.settle || 1)); if (!ov || w >= 1) return tgt;
      return mixSpec(mixSpec(from, tgt, 1 + ov), tgt, eIO(w)); }
    if (u < 1) return mixNum(from, mixNum(from, tgt, 1 + ov), ease(u));
    const w = (u - 1) * D / Math.max(1e-3, fr(K.settle || 1)); if (!ov || w >= 1) return tgt;
    return mixNum(mixNum(from, tgt, 1 + ov), tgt, eIO(w));
  }
  idleK(tq) { let k = 1; for (const K of this.keys) if (K.t <= tq) k = K.idle ?? 1; return k; }
  poseAt(tq) {   // all channels (timeline + personality bias + idle layer); hands/obj stay unresolved specs
    const P = {}; for (const c of CH) P[c] = this.chan(c, tq);
    const b = this.per.bias || {}; for (const c of ["hip", "spine", "head", "sh"]) if (b[c] != null) P[c] = addNum(P[c], b[c]);
    const I = this.per.idle * this.idleK(tq), sd = this.seed;
    if (I > 0) {   // pose-to-pose weight shifts (held, sprung), slow head drift, nervous micro moves - no mechanical bobbing
      const hold = (P0, key) => { const x = tq / P0 + key, n = Math.floor(x), u = (x - n) * P0; const a = hash(n - 1 + key * 17.3) * 2 - 1, c = hash(n + key * 17.3) * 2 - 1; return a + (c - a) * spr(u, 0.7, 2 * Math.PI * 1.1); };
      const ws = hold(3.1 + sd % 3 * 0.4, sd * 0.71);
      P.hip = addNum(P.hip, [0.022 * ws * I, 0.004 * Math.abs(ws) * I, 0]); P.spine = addNum(P.spine, [0.012 * hold(4.3, sd * 1.9) * I, -0.03 * ws * I, 0.04 * hold(3.7, sd * 2.3) * I]);
      P.head = addNum(P.head, [0.03 * hold(2.9, sd * 3.1) * I, 0.05 * hold(3.3, sd * 1.3) * I, 0]);
      const f = this.per.fidget; if (f > 0) { const j = (n) => hash(Math.floor(tq * 7) * 1.3 + n + sd) - 0.5; P.head = addNum(P.head, [0.03 * f * j(1), 0.035 * f * j(2), 0.05 * f * j(3)]); P.sh = P.sh + 0.15 * f * Math.max(0, j(4)); }
    }
    return P;
  }
  faceAt(tq, depth = 0) {
    let i = -1; for (let j = this.faces.length - 1; j >= 0; j--) if (this.faces[j].t <= tq) { i = j; break; }
    if (i < 0 || depth > 30) return faceVec(this.per.ex);
    const K = this.faces[i], to = faceVec(K.ex, K.mods), from = this.faceAt(K.t - 1e-5, depth + 1), u = (tq - K.t) / Math.max(1e-3, fr(K.dur));
    if (u >= 1 + (K.over ? 1 : 0)) return to;
    if (K.over && u >= 1) return mixObj(mixObj(from, to, 1 + K.over), to, eIO(u - 1));
    return mixObj(from, K.over ? mixObj(from, to, 1 + K.over) : to, eOut(u));
  }
  blinkAt(tq) {   // controlled blinks: personality rate, forced on expression changes (not on shock pops), none right after a change
    if (this.blinks === false) return 1;
    const SH = [1, 0.55, 0.1, 0.06, 0.5, 1], B = (f) => (f >= 0 && f < SH.length ? SH[f] : 1);
    let last = -9, lastEx = null; for (const K of this.faces) if (K.t <= tq) { last = K.t; lastEx = K; }
    if (lastEx && lastEx.blink !== false && !NOBLINK.has(lastEx.ex)) { const f = Math.floor((tq - last) * REF_FPS + 1e-4) - 1; if (f >= 0 && f < 6) return B(f); }
    if (tq - last < 0.6) return 1;
    for (const G of this.gazes) if (G.t <= tq && G.big) { const f = Math.floor((tq - G.t) * REF_FPS + 1e-4); if (f >= 0 && f < 6) return B(f); }
    const P = this.per.blinkGap, x = (tq + this.seed * 1.37) / P, n = Math.floor(x), off = n * P + 0.25 + hash(n * 7.1 + this.seed) * P * 0.55 - this.seed * 1.37;
    let b = B(Math.floor((tq - off) * REF_FPS + 1e-4)); if (hash(n * 3.3 + this.seed * 5) < 0.18) b = Math.min(b, B(Math.floor((tq - off - 0.27) * REF_FPS + 1e-4)));
    return b;
  }
  gazeAt(tq) {   // -> [prevTarget, curTarget, eyeK, headK, follow]
    let i = -1; for (let j = this.gazes.length - 1; j >= 0; j--) if (this.gazes[j].t <= tq) { i = j; break; }
    const K = i >= 0 ? this.gazes[i] : { at: "idle", t: -99, dur: 2, hdur: 6 };
    if (K.at === "idle") {   // personality saccades: holds of ~gazeHold, head follows partly
      const P = this.per.gazeHold, x = (tq + this.seed * 1.9) / P, n = Math.floor(x), u = (x - n) * P, st = n * P - this.seed * 1.9;
      const pick = (m) => { const h = hash(m * 5.7 + this.seed * 2.9), s = this.per.fidget > 0.5 ? 1.4 : 1;
        return h < 0.34 ? "cam" : h < 0.5 ? [0.45 * s, -0.04] : h < 0.66 ? [-0.45 * s, -0.04] : h < 0.8 ? [0.1, -0.3] : h < 0.9 ? [0.25 * s, 0.18] : "fwd"; };
      const prevAt = st - 1e-4 < K.t ? (i > 0 ? this.gazes[i - 1].at : "fwd") : pick(n - 1);
      return [prevAt === "idle" ? "fwd" : prevAt, pick(n), cl(u / fr(2.5)), eIO(u / fr(7) * this.per.tempo), this.per.follow * 0.7];
    }
    const prev = i > 0 ? this.gazes[i - 1].at : "fwd", u = tq - K.t;
    return [prev === "idle" ? "fwd" : prev, K.at, eOut(u / fr(K.dur)), eIO(Math.max(0, u - fr(2)) / (fr(K.hdur) / this.per.tempo)), K.follow ?? this.per.follow];
  }
  /** resolve a gaze target to a world point */
  gazePoint(at, tq, cam) {
    const hc = this.headMesh.getWorldPosition(V());
    if (at === "cam" && cam) return cam.getWorldPosition(V());
    if (typeof at === "function") return at(tq);
    if (at && at.isVector3) return at.clone();
    const yaw = this.object.rotation.y, [a, p] = Array.isArray(at) ? at : [0, -0.05];
    return hc.add(V(Math.sin(yaw + a) * Math.cos(p), Math.sin(p), Math.cos(yaw + a) * Math.cos(p)).multiplyScalar(6));
  }
  resolveSpec(sp, s, objT) {   // spec -> { p: torso-space Vector3, pole: torso-space dir }
    const T = this.T, H = T.torso.h, HE = T.head, pole = V(...(sp.pole || [0.7, -0.45, -0.5])); pole.x *= s;
    if (sp.r) { const d = V(sp.r[0] * s, sp.r[1], sp.r[2]); const len = Math.min(1, d.length()); d.normalize().multiplyScalar(T.armL * (sp.k ?? 1) * Math.max(0.2, len));
      const sh = this.arms[s > 0 ? 0 : 1].sh; return { p: V(sh.x, sh.y + this._shRaise, sh.z).add(d), pole }; }
    if (sp.a) { const a = sp.a; let p;
      if (a === "hip") p = V(s * (this.rAt(0.32 * H) + 0.035), 0.32 * H, 0.02);
      else if (a === "back") p = V(s * 0.07, 0.3 * H, -this.frontZ(0.3 * H) - 0.06);
      else if (a === "cross") p = V(-s * this.rAt(0.6 * H) * 0.78, 0.6 * H + (s > 0 ? 0.035 : -0.035), this.frontZ(0.6 * H) + (s > 0 ? 0.07 : 0.11));
      else if (a === "clasp") p = V(s * 0.04, 0.3 * H, this.frontZ(0.3 * H) + 0.09);
      else if (a === "elbowSup") p = V(-s * this.rAt(0.45 * H) * 0.45, 0.42 * H, this.frontZ(0.42 * H) + 0.1);
      else p = V(s * 0.05, 0.65 * H, this.frontZ(0.65 * H) + 0.07);
      return { p, pole }; }
    if (sp.hd) { const q = V(sp.hd[0] * s * HE.w / 2, sp.hd[1] * HE.h / 2, sp.hd[2] * HE.d / 2); this.headMesh.localToWorld(q); return { p: this.spine.worldToLocal(q), pole }; }
    if (sp.w) { const q = typeof sp.w === "function" ? sp.w() : sp.w.clone(); return { p: this.spine.worldToLocal(q), pole }; }
    if (sp.tf) return { p: V(sp.tf[0] * s, sp.tf[1] * H, this.frontZ(sp.tf[1] * H) + sp.tf[2]), pole };
    if (sp.obj && objT) return { p: objT.clone().add(V(s * (this.carry.half + this.handR * 0.8), 0, 0)), pole };
    return this.resolveSpec(RLX, s, objT);
  }
  resolveVal(v, s, objT) {   // weighted spec combination + arcs -> torso-space target + pole
    const p = V(), pole = V(); for (const [sp, w] of v.terms) { const r = this.resolveSpec(sp, s, objT); p.addScaledVector(r.p, w); pole.addScaledVector(r.pole, w); }
    for (const [a, b, k, am] of v.arcs) { if (!am) continue; const A1 = this.resolveVal({ terms: a.terms, arcs: [] }, s, objT).p, B1 = this.resolveVal({ terms: b.terms, arcs: [] }, s, objT).p;
      p.addScaledVector(V(s, 0.15, 0.55).normalize(), Math.sin(Math.PI * cl(k)) * am * A1.distanceTo(B1)); }
    return { p, pole: pole.lengthSq() > 1e-6 ? pole.normalize() : V(s * 0.7, -0.45, -0.5).normalize() };
  }

  // ---------------------------------------------------------------- per frame
  update(t, cam = null) {
    const T = this.T, P = this.poseAt(t), F = this.faceAt(t), fig = this.fig, H = T.torso.h;
    // squash/stretch (pivot at the feet) + hop; strain squashes the head a little
    const sq = P.sq; fig.scale.set(1 - 0.45 * sq, 1 + sq, 1 - 0.45 * sq); fig.position.y = BASE_TOP + P.hop;
    // planted feet (fig space); walk/run lifts come from stance
    const st = P.stance, fx = Math.max(0.07, T.hipW + 0.015);
    const feet = [V(fx * st[0], ANKLE_Y + (st[3] || 0), 0.02 + st[1]), V(-fx * st[0], ANKLE_Y + (st[4] || 0), 0.02 + st[2])];
    // pelvis: weight shift through hips; clamp so both legs reach their planted feet (knees bend, feet never slide)
    const hip = V(P.hip[0] * T.legL, this.hipY0 - P.hip[1] * T.legL, P.hip[2] * T.legL), Lmax = T.legL * 0.995;
    for (const [i, s] of [[0, 1], [1, -1]]) { const dx = hip.x + s * T.hipW - feet[i].x, dz = hip.z - feet[i].z, dy = Math.sqrt(Math.max(0, Lmax * Lmax - dx * dx - dz * dz)); hip.y = Math.min(hip.y, feet[i].y + dy); }
    this.pelvis.position.copy(hip); this.pelvis.rotation.z = -P.hip[0] * 0.9;
    const shk = P.shake ? P.shake * 0.012 * Math.sin(t * 43 + this.seed) : 0;
    this.spine.rotation.set(P.spine[0] + shk, P.spine[2], P.spine[1] + shk * 0.6 + P.hip[0] * 0.9);
    const br = 1 + 0.009 * Math.sin(t * 2 * Math.PI / (3.6 + (this.seed % 3) * 0.3) + this.seed) * (0.6 + 0.4 * Math.sin(t * 0.7 + this.seed));
    this.torso.scale.set(1, br, this.zk); this._shRaise = P.sh * 0.055;
        this.object.updateMatrixWorld(true);
    // gaze: head follows (in spine space), eyes take the rest (in head space); eye moves in 2-3 frames, head later
    const [ga, gb, ke, kh, follow] = this.gazeAt(t);
    const angIn = (o, origin, w) => { const v = o.worldToLocal(w.clone()).sub(origin); return [Math.atan2(v.x, v.z), Math.atan2(v.y, Math.hypot(v.x, v.z))]; };
    const ho = V(0, this.neck.position.y + this.headC, 0);
    const pa = this.gazePoint(ga, t, cam), pb = this.gazePoint(gb, t, cam), A0 = angIn(this.spine, ho, pa), A1 = angIn(this.spine, ho, pb);
    const hy = lerp(cl(A0[0], -1, 1), cl(A1[0], -1, 1), kh) * follow, hp = lerp(cl(A0[1], -0.6, 0.6), cl(A1[1], -0.6, 0.6), kh) * follow;
    const hd = P.head, fh = F.head;
    this.neck.rotation.set(hd[0] + fh.nod - hp * 0.8 + shk * 0.5, hd[2] + hy, hd[1] + fh.tilt);
    this.headMesh.scale.set(1 + F.headSq * 0.5, 1 - F.headSq, 1 + F.headSq * 0.5);
    this.object.updateMatrixWorld(true);
    const PL = this.painter.L, hc = V(0, PL.cy + PL.ey, 0.1);   // eye line (not the head's origin = its bottom): pitch of the pupils is measured from here
    const E0 = angIn(this.headMesh, hc, pa), E1 = angIn(this.headMesh, hc, pb);
    let gx = cl(lerp(E0[0], E1[0], ke) / 0.55, -1, 1), gy = cl(lerp(E0[1], E1[1], ke) / 0.45, -1, 1);
    if (F.gaze) { gx = lerp(gx, F.gaze[0], 0.7); gy = lerp(gy, F.gaze[1], 0.7); }
    this.dbgGaze = [gx, gy, F.gaze ? F.gaze.slice() : null];
    const vm = this.visemeAt(t, F.m);
    this.painter.draw({ eL: F.eL, eR: F.eR, bL: F.bL, bR: F.bR, m: vm || F.m, blush: F.blush, sweat: F.sweat, bags: F.bags }, gx, gy, this.blinkAt(t));
    // held prop: follows the obj channel (torso space) while attached
    let objT = null;
    if (this.carry && P.obj.terms.length) { objT = this.resolveVal(P.obj, 1, null).p;
      const C = this.carry, on = t >= C.at && t < C.release;
      if (on) { const w = this.spine.localToWorld(objT.clone()); C.prop.position.copy(C.prop.parent ? C.prop.parent.worldToLocal(w) : w);
        C.prop.rotation.set(0, this.object.rotation.y + P.spine[2], (P.spine[1] + P.hip[0] * 0.9) * 0.6); }
      else if (t < C.at) { C.prop.position.copy(C.rest); C.prop.rotation.copy(C.restRot); } }
    // arms: IK in world, drawn as rubber hoses in fig space; sleeves follow the first part of the hose
    const p = this._p, S = V(), Tg = V(), E = V(), Hh = V(), Cc = V(), q = new THREE.Quaternion(); this.spine.getWorldQuaternion(q);
    for (const [ai, s] of [[0, 1], [1, -1]]) { const a = this.arms[ai], v = this.resolveVal(P[s > 0 ? "hL" : "hR"], s, objT);
      S.copy(a.sh); S.y += this._shRaise; this.spine.localToWorld(S); Tg.copy(v.p); this.spine.localToWorld(Tg);
      const pole = v.pole.clone().applyQuaternion(q); ik2(S, Tg, T.armL * 0.5, T.armL * 0.5 - this.handR * 0.4, pole, E, Hh);
      for (const o of [S, E, Hh]) fig.worldToLocal(o);
      Cc.copy(E).multiplyScalar(2).addScaledVector(S, -0.5).addScaledVector(Hh, -0.5);
      for (let i = 0; i <= a.h.n; i++) bez(S, Cc, Hh, i / a.h.n, p[i]); a.h.set(p);
      if (a.sl) { const su = this.outfit.sleeve; for (let i = 0; i <= a.sl.n; i++) bez(S, Cc, Hh, (i / a.sl.n) * su, p[i]); a.sl.set(p); }
      a.hand.position.copy(Hh); const dir = V().subVectors(Hh, E).normalize(); a.hand.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
      const hp = this.handPose ? this.handPose(s > 0 ? "L" : "R", t) : null;
      if (hp && hp.face) {   // roll the hand about the forearm so the palm (local +z) faces a world point
        const wp = a.hand.getWorldPosition(V()); const dw = dir.clone().transformDirection(fig.matrixWorld), want = hp.face.clone().sub(wp); want.addScaledVector(dw, -want.dot(dw));
        if (want.lengthSq() > 1e-8) { want.normalize(); const qW = new THREE.Quaternion(); a.hand.getWorldQuaternion(qW); const z0 = V(0, 0, 1).applyQuaternion(qW), ang = Math.atan2(dw.dot(V().crossVectors(z0, want)), z0.dot(want));
          const par = new THREE.Quaternion(); fig.getWorldQuaternion(par); const qd = new THREE.Quaternion().setFromAxisAngle(dw.clone().applyQuaternion(par.clone().invert()), ang); a.hand.quaternion.premultiply(qd); } }
      if (a.fingers.length) { const sp = hp?.spread ?? 0, cu = hp?.curl ?? 0.85; a.fingers.forEach((f, k) => { f.rotation.set(-cu * 1.45, 0, (k - 1.5) * 0.3 * sp * 1.6 * (s > 0 ? 1 : 1)); }); a.th.rotation.z = -s * (0.4 + 0.5 * (1 - cu)); } }
    // legs: hip joints -> knee (pole forward) -> planted ankle
    for (const [li, s] of [[0, 1], [1, -1]]) { const L = this.legs[li]; S.set(s * T.hipW, 0, 0); this.pelvis.localToWorld(S); Tg.copy(feet[li]); fig.localToWorld(Tg);
      const spl = st[5] || 0, pole = V(s * (0.12 + 0.9 * spl), 0.05, 1 - 0.5 * spl).applyQuaternion(this.object.getWorldQuaternion(new THREE.Quaternion()));
      ik2(S, Tg, T.legL * 0.5, T.legL * 0.5, pole, E, Hh); for (const o of [S, E, Hh]) fig.worldToLocal(o);
      Cc.copy(E).multiplyScalar(2).addScaledVector(S, -0.5).addScaledVector(Hh, -0.5);
      for (let i = 0; i <= L.h.n; i++) bez(S, Cc, Hh, i / L.h.n, p[i]); L.h.set(p);
      L.foot.position.set(Hh.x, Math.max(FOOT_Y, Hh.y - (ANKLE_Y - FOOT_Y)), Hh.z + 0.035); L.foot.rotation.x = -cl((feet[li].y - ANKLE_Y) * 4, 0, 0.5); }
    if (this.sashes) { const Pp = this.poseAt(t - 0.11), dn = P.spine[0] - Pp.spine[0], dt = P.spine[1] - Pp.spine[1], dz = P.hip[0] - Pp.hip[0];
      for (const q2 of this.sashes) q2.g.rotation.set(0.25 + dn * 3 + 0.04 * Math.sin(t * 3 + q2.s + this.seed), 0, q2.s * (0.2 + 0.08 * Math.sin(t * 2.4 + this.seed)) - (dt + dz) * 3); }
    // secondary motion: hat tip / pompom / tie lag behind head + spine (overlapping action)
    if (this.hatTip || this.tie) { const Pp = this.poseAt(t - 0.09), dn = P.head[0] - Pp.head[0] + (P.spine[0] - Pp.spine[0]), dt = P.head[1] - Pp.head[1] + (P.spine[1] - Pp.spine[1]);
      if (this.hatTip) this.hatTip.rotation.set(-dn * 2.2, 0, -dt * 2.2 - 0.15);
      if (this.tie) this.tie.rotation.set(-(P.spine[0] - Pp.spine[0]) * 2.5 - P.spine[0] * 0.6, 0, -(P.spine[1] - Pp.spine[1]) * 2.5 - P.spine[1] * 0.7); }
  }
  anchor(which = "head", out = V()) { this.object.updateMatrixWorld(true); if (which === "head") return this.headMesh.getWorldPosition(out);
    return this.arms[which === "handR" ? 1 : 0].hand.getWorldPosition(out); }
}

/** action phases: steps [[pose, frames, {ease, over, settle, face, faceDur, faceAt (frames), gaze, sync}], ...] from t0 -> keys; returns end time (s) */
export function phases(C, t0, steps) {
  let t = t0; for (const [pose, n, o = {}] of steps) { if (pose) C.key(t, pose, { dur: n, ...o });
    if (o.face) C.face(t + fr(o.faceAt || 0), o.face, { dur: o.faceDur ?? 3, over: o.faceOver || 0, mods: o.mods || {} });
    if (o.gaze) C.look(t, o.gaze, { dur: o.gazeDur ?? 3, hdur: o.gazeHdur ?? 6, big: true });
    t += fr(o.hold ?? n); }
  return t;
}
