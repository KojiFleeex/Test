// v2 RIG2D: canvas-drawn 2D puppet with real character animation, shown as a lit camera-facing card in three.js.
// Style: bean head (superellipse, chin taper, plum ink thicker on the shadow side), bean torso with clothing,
// thin tapered noodle limbs (2-bone IK, smooth knee/elbow curves), mitten hands, small shoes, hats with spring lag.
//
// Everything a frame shows is a PURE FUNCTION of (t, state, camera): no accumulated physics. Springs, anticipation,
// overshoot and secondary lag are analytic responses to the step at state.actionStart (and periodic drivers).
//
//   const p = new Puppet({ outfit:{kind:'plaid', color:'#c0392b', color2:'#7a1f1f'}, hat:{kind:'beanie', color:'#b03030'}, seed: 3 });
//   scene.add(p.object);
//   // per frame (call update first: it decides the screen facing from state.heading and the camera):
//   p.update(camera, look.sunDir());
//   p.pose(t, { action:'walk', emotion:'neutral', speed:1.2, heading:Math.PI/2, actionStart:0, talk:0, lookAt:{x:1,y:0} });
//
// Units: design space 512 x 1024 (y up, origin = sole centre at canvas (256, 990)); 658 units = spec.height metres.
import * as THREE from "three";

export const ACTIONS = ["idle", "walk", "run", "talk", "point", "shrug", "cheer", "facepalm", "shock", "sit", "hold", "push", "climb"];
export const EMOTIONS = ["neutral", "happy", "smug", "angry", "scared", "surprised", "sad", "deadpan"];

const INK = "#1b1620";
const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const frac = (x) => x - Math.floor(x);
const hash = (n) => frac(Math.sin(n * 12.9898 + 78.233) * 43758.5453);
const vnoise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 101.31), hash(i + 1 + s * 101.31), u) * 2 - 1; };
const fbm1 = (x, s) => vnoise(x, s) * 0.65 + vnoise(x * 2.13 + 5.1, s + 3.7) * 0.35;

// ------------------------------------------------------------------ analytic springs
/** unit step response of a damped spring (f Hz, damping z), s seconds after the step */
function springStep(s, f = 2.2, z = 0.45) {
  if (s <= 0) return 0;
  const w = TAU * f;
  if (z >= 0.999) return 1 - Math.exp(-w * s) * (1 + w * s);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s));
}
/** decaying wobble (secondary motion impulse response) */
const wob = (s, f = 2.4, d = 4.5) => (s <= 0 ? 0 : Math.exp(-d * s) * Math.sin(TAU * f * s));
/** anticipation -> action -> overshoot -> settle envelope. 0 before, ~1 after; dips <0 first, overshoots >1. */
function envelope(tau, g) {
  const x = tau - g.delay;
  if (x <= 0) return 0;
  const ant = g.antic > 0 && x < g.anticT ? -g.antic * Math.sin(Math.PI * x / g.anticT) : 0;
  return springStep(x - g.anticT * 0.5, g.f, g.z) + ant;
}
// overlapping action: body leads, arms follow, hands and head drag behind
const GROUPS = {
  body: { delay: 0.0, antic: 0.10, anticT: 0.16, f: 1.9, z: 0.55 },
  root: { delay: 0.0, antic: 0.0, anticT: 0.0, f: 2.2, z: 0.75 },
  arms: { delay: 0.03, antic: 0.14, anticT: 0.17, f: 2.2, z: 0.42 },
  hands: { delay: 0.07, antic: 0.10, anticT: 0.17, f: 2.5, z: 0.38 },
  head: { delay: 0.05, antic: 0.12, anticT: 0.17, f: 1.9, z: 0.45 },
  legs: { delay: 0.0, antic: 0.0, anticT: 0.0, f: 2.0, z: 1.0 },
  face: { delay: 0.0, antic: 0.0, anticT: 0.0, f: 3.2, z: 0.32 },
};

// ------------------------------------------------------------------ rig constants (design units)
const R = {
  HIP: 280, THIGH: 138, SHIN: 138, ANK: 13, HIPW: 19,
  SHO_Y: 168, SHO_W: 60, NECK_Y: 198, HEAD_UP: 86,
  UPPER: 84, FORE: 82,
  HA: 100, HB: 94,            // head half width / half height (W = 200)
  TOP: 658,                   // sole -> crown (no hat) = spec.height
};

// pose channels and their blend group
const CH = {
  rootX: "root", rootY: "root", sq: "root",
  hipX: "body", hipY: "body", lean: "body", bend: "body", cloth: "body",
  shA: "arms", shB: "arms", neck: "head",
  headTilt: "head", headTurn: "head", headNod: "head",
  aAx: "arms", aAy: "arms", aBx: "arms", aBy: "arms", aAb: "arms", aBb: "arms",
  hAang: "hands", hBang: "hands", hAfix: "hands", hBfix: "hands",
  fAx: "legs", fAy: "legs", fBx: "legs", fBy: "legs", fAang: "legs", fBang: "legs", kAb: "legs", kBb: "legs",
  hairUp: "head", hatLag: "head", thighK: "legs",
};

// ------------------------------------------------------------------ expressions
// brows: [inner, outer] raise in design units per eye (+ = up). eyes/mouth are shape kinds.
const EMO = {
  neutral: { eyes: "dot", brows: [0, 0], skew: 0, mouth: "dash", tilt: 0.04 },
  happy: { eyes: "happy", brows: [5, 4], skew: 0, mouth: "grin", tilt: 0 },
  smug: { eyes: "lid", brows: [-2, -2], skew: 9, mouth: "smirk", tilt: 0.14 },
  angry: { eyes: "angry", brows: [-11, 5], skew: 0, mouth: "grit", tilt: 0 },
  scared: { eyes: "wide", brows: [10, -4], skew: 0, mouth: "wavy", tilt: 0, sweat: true, pupil: 0.7 },
  surprised: { eyes: "wide", brows: [14, 12], skew: 0, mouth: "O", tilt: 0, pupil: 1 },
  sad: { eyes: "sad", brows: [9, -5], skew: 0, mouth: "frown", tilt: 0 },
  deadpan: { eyes: "lid", brows: [-1, -2], skew: 0, mouth: "flat", tilt: 0 },
};
const ACTION_EMO = { cheer: "happy", shock: "surprised", facepalm: "deadpan", shrug: "neutral" };

// ------------------------------------------------------------------ outfit / hat defaults
const OUTFIT = {
  overalls: { color: "#3f6fb5", color2: "#e9e2d0", sleeve: 0.42, sleeveCol: 2, leg: 0.55, shoe: "#4a3226" },
  plaid: { color: "#c0392b", color2: "#5c1414", sleeve: 0.95, sleeveCol: 1, leg: 0.7, shoe: "#3b2a22" },
  armour: { color: "#7d8a99", color2: "#3d4452", sleeve: 0.5, sleeveCol: 1, leg: 0.75, shoe: "#2b2a30" },
  tunic: { color: "#5f8a3a", color2: "#6b4423", sleeve: 0.55, sleeveCol: 1, leg: 0.7, shoe: "#5a3a24" },
  suit: { color: "#2f3b55", color2: "#b8333a", sleeve: 0.95, sleeveCol: 1, leg: 0.8, shoe: "#1f1a1c" },
  tshirt: { color: "#e3a42b", color2: "#33476e", sleeve: 0.3, sleeveCol: 1, leg: 0.65, shoe: "#e8e4dc" },
};
const HAT = { none: "#000", cap: "#c23b32", beanie: "#b2343a", helmet: "#a7b0ba", conductor: "#26314a", tophat: "#26222a", hardhat: "#f2c230" };

// ------------------------------------------------------------------ colour helpers
function rgb(hex) { const c = new THREE.Color(hex); return [c.r * 255, c.g * 255, c.b * 255]; }
function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(",")})`; }
function mulc(a, m) { const x = rgb(a); return `rgb(${x.map((v, i) => Math.round(clamp(v * m[i], 0, 255))).join(",")})`; }

// ------------------------------------------------------------------ geometry helpers
/** 2-bone IK. b in [-1,1]: which side the joint bends to (+ = left of A->T), |b| scales the bend. */
function ik2(ax, ay, tx, ty, l1, l2, b) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
  const reach = (l1 + l2) * 0.998;
  if (d > reach) {                     // allow a little cartoon stretch, then clamp
    const s = Math.min(d / reach, 1.06); l1 *= s; l2 *= s;
    const r2 = (l1 + l2) * 0.998;
    if (d > r2) { tx = ax + dx / d * r2; ty = ay + dy / d * r2; dx = tx - ax; dy = ty - ay; d = r2; }
  }
  d = Math.max(d, 1e-3);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d;
  const bb = clamp(b, -1, 1);
  return { ex: ax + ux * a - uy * h * bb, ey: ay + uy * a + ux * h * bb, tx, ty };
}
/** cubic through A, near K, to T: rounded joint (k = how tight the joint corner is) */
function bez(A, K, T, k, s) {
  const p1x = lerp(A[0], K[0], k), p1y = lerp(A[1], K[1], k), p2x = lerp(T[0], K[0], k), p2y = lerp(T[1], K[1], k);
  const u = 1 - s;
  const x = u * u * u * A[0] + 3 * u * u * s * p1x + 3 * u * s * s * p2x + s * s * s * T[0];
  const y = u * u * u * A[1] + 3 * u * u * s * p1y + 3 * u * s * s * p2y + s * s * s * T[1];
  const dx = 3 * u * u * (p1x - A[0]) + 6 * u * s * (p2x - p1x) + 3 * s * s * (T[0] - p2x);
  const dy = 3 * u * u * (p1y - A[1]) + 6 * u * s * (p2y - p1y) + 3 * s * s * (T[1] - p2y);
  return [x, y, dx, dy];
}
/** tapered variable-width outline polygon of the limb curve between s0 and s1 (round caps) */
function limbPoly(A, K, T, w0, w1, s0 = 0, s1 = 1, k = 0.72, N = 16) {
  const L = [], Rr = [];
  let first = null, last = null;
  for (let i = 0; i <= N; i++) {
    const s = lerp(s0, s1, i / N);
    const [x, y, dx, dy] = bez(A, K, T, k, s);
    const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const w = lerp(w0, w1, s) * 0.5;
    L.push([x + nx * w, y + ny * w]); Rr.push([x - nx * w, y - ny * w]);
    if (i === 0) first = [x, y, dx / l, dy / l, w];
    last = [x, y, dx / l, dy / l, w];
  }
  const pts = [...L];
  const cap = (q, sgn) => { const [x, y, tx, ty, w] = q, nx = -ty, ny = tx;
    for (let i = 1; i < 8; i++) { const ph = (i / 8) * Math.PI, cs = Math.cos(ph) * sgn, sn = Math.sin(ph) * sgn;
      pts.push([x + w * (cs * nx + sn * tx), y + w * (cs * ny + sn * ty)]); } };
  cap(last, 1);
  for (let i = Rr.length - 1; i >= 0; i--) pts.push(Rr[i]);
  cap(first, -1);
  return pts;
}
function polyPath(pts, close = true) {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}
/** smooth closed path through points (quadratic midpoints) */
function smoothPath(pts) {
  const p = new Path2D(), n = pts.length;
  const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(i); p.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  p.closePath();
  return p;
}
/** superellipse blob (crown/jaw exponents, egg taper, side bulge) */
function blobPts(cx, cy, a, b, o = {}) {
  const { nTop = 2, nBot = 2, egg = 0, asym = 0, rot = 0, N = 72, wob = 0, ws = 0 } = o;
  const pts = [], cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU, c = Math.cos(th), s = Math.sin(th);
    const n = s >= 0 ? nTop : nBot;
    let X = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), Y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    X *= (1 + egg * Y) * (1 + asym * Math.sign(X));
    const r = 1 + wob * (Math.sin(2 * th + ws) * 0.5 + Math.sin(3 * th + ws * 1.7) * 0.3 + Math.sin(4 * th + ws * 2.3) * 0.2);
    const x = X * a * r, y = Y * b * r;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return pts;
}

// ------------------------------------------------------------------ the pose generators
// Every generator: (t, tau, c) -> full channel object. c = { f (facing sign), at (|turn| 0..1), seed, speed, look, talk, dist }.
// A = screen-left arm/leg, B = screen-right. Bend signs: + = joint to the left of the root->target direction.
function base(c) {
  return {
    rootX: 0, rootY: 0, sq: 1, hipX: 0, hipY: R.HIP, lean: 0, bend: 0, cloth: 0, shA: 0, shB: 0, neck: 0,
    headTilt: 0, headTurn: 0, headNod: 0,
    aAx: -14, aAy: -158, aBx: 14, aBy: -158, aAb: -0.5, aBb: 0.5, hAang: 0, hBang: 0, hAfix: 0, hBfix: 0,
    fAx: -30, fAy: R.ANK, fBx: 30, fBy: R.ANK, fAang: 0, fBang: 0, kAb: -0.3, kBb: 0.3,
    hairUp: 0, hatLag: 0, breath: 0, thighK: 1,
    handA: "rest", handB: "rest", frontA: 0, frontB: 0, mode: "stand",
  };
}
function gIdle(t, tau, c) {
  const P = base(c), { f, at, seed } = c;
  const w = fbm1(t / 3.6 + seed * 3.1, seed + 1);         // slow weight shift -1..1
  const br = Math.sin(TAU * t / 3.3 + seed * 5.0);          // breathing
  P.breath = br;
  P.hipX = 10 * w + f * at * -4;
  P.hipY = R.HIP - 3 - 3 * Math.abs(w) - 1.2 * br;
  P.lean = -0.035 * w + 0.012 * fbm1(t / 2.1, seed + 2) + f * at * 0.02;
  P.bend = f * at * 0.03;
  P.cloth = -2 * w;
  // contrapposto: the leg away from the weight relaxes (knee bends in, foot creeps in, heel lifts a touch)
  const relA = clamp(w, 0, 1), relB = clamp(-w, 0, 1);
  P.fAx = lerp(-33, -f * 16, at) + 8 * relA; P.fBx = lerp(33, f * 18, at) - 8 * relB;
  P.fAy = R.ANK + 3 * relA; P.fBy = R.ANK + 3 * relB;
  P.kAb = lerp(-0.6 + 1.1 * relA, f * 0.9, at); P.kBb = lerp(0.6 - 1.1 * relB, f * 0.9, at);
  P.fAang = 0.0; P.fBang = 0.0;
  P.hipY -= 9;
  const sw = 3 * fbm1(t / 2.3, seed + 6);
  P.aAx = lerp(-30, f * 8, at) - sw; P.aAy = -152 + 1.5 * br;
  P.aBx = lerp(30, f * 10, at) + sw * 0.7; P.aBy = -152 + 1.5 * br;
  P.aAb = lerp(-0.7, -f * 0.6, at); P.aBb = lerp(0.7, -f * 0.6, at);
  P.shA = P.shB = 2 * br;
  P.headTilt = 0.05 * fbm1(t / 2.7, seed + 4) - 0.035 * w;
  P.headTurn = 0.1 * fbm1(t / 3.1, seed + 5);
  P.headNod = 2 * br;
  P.hatLag = 0.01 * fbm1(t / 1.3, seed + 8);
  return P;
}
/** locomotion: run=false walk, run=true run. Foot positions are planted (linear during stance). */
function gWalk(t, tau, c, run) {
  const P = base(c), { f, at, seed } = c;
  const speed = c.speed ?? (run ? 3.2 : 1.2);
  const cad = run ? 2.6 + 0.35 * speed : 1.6 + 0.6 * speed;   // steps / s
  const T = 2 / cad, stance = run ? 0.38 : 0.6;
  const PPM = c.ppm;
  const S = Math.min(speed * stance * T * PPM, run ? 300 : 250);  // stride (px) so the stance foot sticks to the ground
  const cyc = (c.dist != null ? c.dist / Math.max(speed * T, 1e-3) : t / T) + hash(seed) * 0.37;
  const ph = frac(cyc);
  const side = at;                                              // screen-x share of the stride (profile = 1)
  const lift = run ? 78 : 46;
  const leg = (p, sgn) => {
    p = frac(p);
    let fx, fy, ang;
    if (p < stance) {                                            // stance: planted, moves back linearly
      const u = p / stance;
      fx = S / 2 - S * u; fy = 0;
      ang = u < 0.18 ? 0.32 * (1 - u / 0.18) : 0;                // heel strike, toe up
      if (u > 0.68) { const v = (u - 0.68) / 0.32; ang = -0.75 * v * v; fy = 14 * v * v; }   // heel peel / toe-off
    } else {                                                     // swing: eased forward, knee lifts early
      const u = (p - stance) / (1 - stance);
      fx = -S / 2 + S * (0.5 - 0.5 * Math.cos(Math.PI * u));
      fy = 14 * (1 - u) * (1 - u) + lift * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.2);
      ang = -0.75 * (1 - u) * (1 - u) * (1 - u) + 0.3 * u * u * u;
    }
    const x = f * side * fx + sgn * lerp(26, 9, at);
    const y = R.ANK + fy + (1 - side) * fx * 0.08;              // front view: forward foot slightly lower
    return [x, y, f * side * ang];
  };
  const [ax, ay, aa] = leg(ph, -1), [bx, by, ba] = leg(ph + 0.5, 1);
  P.fAx = ax; P.fAy = ay; P.fAang = aa; P.fBx = bx; P.fBy = by; P.fBang = ba;
  const k = f * lerp(0.15, 1, at);
  P.kAb = lerp(-0.3, k, at); P.kBb = lerp(0.3, k, at);
  // hip bob: lowest at contact (walk) / mid-stance (run), highest at passing / mid-flight
  const low = run ? stance * 0.5 : 0.02;
  const bob = run ? 26 : 15;
  const b2 = Math.cos(TAU * 2 * (ph - low));                     // +1 at the low points
  P.hipY = (run ? R.HIP - 34 : R.HIP - 14) - bob * (0.5 + 0.5 * b2);
  if (run) P.rootY = Math.max(0, -b2) * 18;                     // flight phase lifts the whole body
  P.hipX = -f * at * (run ? 4 : 2);
  P.sq = 1 - (run ? 0.05 : 0.015) * Math.max(0, b2) ** 3 + (run ? 0.03 : 0) * Math.max(0, -b2);
  // lean into speed + a little more at contact
  P.lean = f * at * ((run ? 0.2 : 0.045) + Math.min(speed, 6) * 0.012 + 0.025 * Math.max(0, b2)) + (1 - at) * 0.03 * Math.sin(TAU * ph);
  P.bend = f * at * (run ? 0.1 : 0.03);
  P.cloth = -f * at * (run ? 9 : 4) - 3 * Math.sin(TAU * (ph - 0.1));
  // arms swing opposite to the legs, lagging (overlapping action); elbows bend more on the forward swing
  const lag = 0.07;
  const swing = (p) => -Math.cos(TAU * (p - lag));              // +1 = hand forward
  const sA = swing(ph), sB = swing(ph + 0.5);
  if (run) {
    const arm = (s, sgn) => [f * at * (s * 58 + 14) + sgn * lerp(18, 4, at) + (1 - at) * s * 10 * sgn, -98 + 34 * Math.max(0, s) - 8 * Math.max(0, -s)];
    [P.aAx, P.aAy] = arm(sA, -1); [P.aBx, P.aBy] = arm(sB, 1);
    P.aAb = lerp(-1, -f, at); P.aBb = lerp(1, -f, at);
    P.handA = P.handB = "fist";
  } else {
    const arm = (s, sgn) => [f * at * (s * 70 + 6) + sgn * lerp(28, 4, at) + (1 - at) * s * 8 * sgn, -150 + 34 * Math.max(0, s) ** 1.5 + 12 * Math.max(0, -s) ** 2];
    [P.aAx, P.aAy] = arm(sA, -1); [P.aBx, P.aBy] = arm(sB, 1);
    P.aAb = lerp(-0.7, -f * 1, at); P.aBb = lerp(0.7, -f * 1, at);
  }
  P.frontA = 0; P.frontB = 0;
  // head: delayed counter-bob, small tilt with each step; hat lags the bob
  P.headNod = -3 * Math.cos(TAU * 2 * (ph - low - 0.12));
  P.neck = -4 * Math.cos(TAU * 2 * (ph - low - 0.1));
  P.headTilt = 0.035 * Math.sin(TAU * ph) * (1 - 0.5 * at) + f * at * (run ? -0.06 : -0.02);
  P.hatLag = -f * at * (run ? 0.12 : 0.04) + 0.05 * Math.sin(TAU * 2 * (ph - low - 0.2)) * (run ? 1.6 : 1);
  P.shA = 3 * sB; P.shB = 3 * sA;
  P.mode = run ? "run" : "walk";
  return P;
}
function gTalk(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at, seed } = c;
  // seeded beat schedule: each beat raises one or both hands, palm up, with a nod
  let t0 = -hash(seed * 3.3) * 1.2, k = 0, beat = 0, which = 0, ht = 0;
  while (t0 < t && k < 400) {
    const len = 0.8 + 0.8 * hash(seed * 7.1 + k);
    if (t < t0 + len) {
      const u = t - t0;
      beat = Math.sin(Math.PI * clamp(u / len, 0, 1)) ** 0.6 * (0.5 + 0.5 * springStep(u, 2.4, 0.4));
      which = Math.floor(hash(seed * 2.9 + k * 1.7) * 3);   // 0 = A, 1 = B, 2 = both
      ht = hash(seed * 5.3 + k * 2.1);
    }
    t0 += len; k++;
  }
  const up = (sgn) => [sgn * lerp(50, 30, at) + f * at * 46, -78 + 30 * ht];
  const tl = c.talk ?? 0.5;
  if (which !== 1) { const [x, y] = up(-1); P.aAx = lerp(P.aAx, x, beat); P.aAy = lerp(P.aAy, y, beat); P.aAb = lerp(P.aAb, 1, beat); P.hAfix = beat; P.hAang = Math.PI * 0.62; P.handA = beat > 0.3 ? "open" : "rest"; }
  if (which !== 0) { const [x, y] = up(1); P.aBx = lerp(P.aBx, x, beat); P.aBy = lerp(P.aBy, y, beat); P.aBb = lerp(P.aBb, -1, beat); P.hBfix = beat; P.hBang = Math.PI * 0.38; P.handB = beat > 0.3 ? "open" : "rest"; }
  P.headNod += 4 * tl * Math.sin(TAU * t * 2.1) + 3 * beat;
  P.headTilt += 0.06 * (ht - 0.5) * beat;
  P.lean += 0.02 * beat * (which === 0 ? -1 : which === 1 ? 1 : 0);
  return P;
}
function gPoint(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  let dx = c.look?.x ?? f, dy = c.look?.y ?? 0.18;
  if (Math.abs(dx) < 0.2) dx = 0.2 * (dx < 0 ? -1 : 1);
  const l = Math.hypot(dx, dy); dx /= l; dy /= l;
  const s = dx >= 0 ? 1 : -1;
  const jab = 6 * wob(tau - 0.45, 3, 6);
  const px = dx * (160 + jab), py = dy * (160 + jab);
  const hipHand = [-s * 40, -118];
  if (s > 0) {
    P.aBx = px; P.aBy = py; P.aBb = -0.35; P.handB = "point"; P.hBfix = 1; P.hBang = Math.atan2(dy, dx); P.frontB = at > 0.4 ? 1 : 0;
    P.aAx = hipHand[0]; P.aAy = hipHand[1]; P.aAb = -1; P.handA = "fist";
  } else {
    P.aAx = px; P.aAy = py; P.aAb = 0.35; P.handA = "point"; P.hAfix = 1; P.hAang = Math.atan2(dy, dx); P.frontA = at > 0.4 ? 1 : 0;
    P.aBx = hipHand[0]; P.aBy = hipHand[1]; P.aBb = 1; P.handB = "fist";
  }
  P.hipX -= s * 9; P.lean += s * 0.06; P.bend += -s * 0.05;
  P.headTurn += dx * 0.45; P.headTilt += -s * 0.07; P.headNod += dy * 10;
  P.shA += s < 0 ? 6 : 0; P.shB += s > 0 ? 6 : 0;
  return P;
}
function gShrug(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at, seed } = c;
  const X = (sx, fwd) => sx * (1 - 0.8 * at) + f * at * fwd;   // side offset (front) -> forward offset (profile)
  const sg = hash(seed * 9.7) > 0.5 ? 1 : -1;
  const pulse = 4 * wob(tau - 0.5, 1.6, 2.5);
  P.aAx = X(-66, 40); P.aAy = -42 + pulse; P.aAb = 1; P.handA = "open"; P.hAfix = 1; P.hAang = Math.PI - 0.55;
  P.aBx = X(66, 62); P.aBy = -42 + pulse; P.aBb = -1; P.handB = "open"; P.hBfix = 1; P.hBang = 0.55;
  P.shA += 16 + pulse; P.shB += 16 + pulse; P.neck = -9;
  P.headTilt += 0.17 * sg; P.headNod += 3; P.lean += -0.02 * sg;
  P.hipY -= 2;
  return P;
}
function gCheer(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  const X = (sx, fwd) => sx * (1 - 0.8 * at) + f * at * fwd;   // side offset (front) -> forward offset (profile)
  const per = 0.62, u = frac((tau - 0.02) / per);
  let air = 0, dip = 0, sq = 1;
  if (u >= 0.3 && u < 0.85) { const v = (u - 0.3) / 0.55; air = 105 * Math.sin(Math.PI * v); sq = 1 + 0.12 * Math.max(0, Math.cos(Math.PI * v)) ** 2 - 0.03 * Math.max(0, -Math.cos(Math.PI * v)); }
  else { const v = ((u < 0.3 ? u + 1 : u) - 0.85) / 0.45; dip = 24 * Math.sin(Math.PI * v); sq = 1 - 0.1 * Math.sin(Math.PI * v) ** 1.5; }
  P.rootY = air; P.sq = sq; P.hipY = R.HIP - 6 - dip;
  const pump = 16 * Math.sin(TAU * (u - 0.35));
  P.aAx = X(-72, 70); P.aAy = 140 + pump; P.aAb = lerp(0.65, -f, at); P.handA = "fist";
  P.aBx = X(72, 92); P.aBy = 140 + pump; P.aBb = lerp(-0.65, -f, at); P.handB = "fist";
  if (at > 0.35) { P.frontA = f > 0 ? 0 : 1; P.frontB = f > 0 ? 1 : 0; }
  const tuck = air > 0 ? 18 * Math.sin(Math.PI * (u - 0.3) / 0.55) : 0;
  P.fAy = R.ANK + tuck; P.fBy = R.ANK + tuck * 0.8; P.fAx = -24; P.fBx = 24;
  P.fAang = air > 0 ? -0.3 : 0; P.fBang = air > 0 ? 0.3 : 0;
  P.headNod += 6; P.lean = -0.03; P.headTilt += 0.06 * Math.sin(TAU * u);
  P.hatLag += 0.08 * Math.cos(TAU * (u - 0.45));
  P.shA += 10; P.shB += 10;
  return P;
}
function gFacepalm(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  const s = at > 0.3 ? f : 1;
  const sh = smooth((tau - 0.7) / 0.3) * 0.13 * Math.sin(TAU * (tau - 0.7) / 0.95);
  const hx = -s * 52 * (1 - at) + f * at * 70, hy = 112;
  if (s > 0) { P.aBx = hx; P.aBy = hy; P.aBb = -1; P.handB = "open"; P.hBfix = 1; P.hBang = Math.PI / 2 + 0.45; P.frontB = 2; }
  else { P.aAx = hx; P.aAy = hy; P.aAb = 1; P.handA = "open"; P.hAfix = 1; P.hAang = Math.PI / 2 - 0.45; P.frontA = 2; }
  P.headNod -= 9; P.headTilt += s * 0.13 + sh; P.headTurn += sh * 0.4;
  P.bend += f * at * 0.08 + 0.0; P.lean += s * 0.03;
  P.shA -= 5; P.shB -= 5; P.hipY -= 4; P.neck = -4;
  return P;
}
function gShock(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  const X = (sx, fwd) => sx * (1 - 0.8 * at) + f * at * fwd;   // side offset (front) -> forward offset (profile)
  const up = 0.3, land = 0.16;
  if (tau < up) { const v = tau / up; P.rootY = 40 * Math.sin(Math.PI * v); P.sq = 1 + 0.13 * Math.cos(Math.PI * v * 0.5) * (1 - v); }
  else if (tau < up + land) { const v = (tau - up) / land; P.sq = 1 - 0.11 * Math.sin(Math.PI * v); P.hipY -= 18 * Math.sin(Math.PI * v); }
  const tr = 1.4 * Math.sin(TAU * 13 * tau) * Math.exp(-tau * 0.9);
  P.rootX = tr;
  P.aAx = X(-74, 60); P.aAy = 100; P.aAb = lerp(0.8, -f, at); P.handA = "open";
  P.aBx = X(74, 84); P.aBy = 100; P.aBb = lerp(-0.8, -f, at); P.handB = "open";
  if (at > 0.35) { P.frontA = f > 0 ? 0 : 1; P.frontB = f > 0 ? 1 : 0; }
  P.fAx = -40; P.fBx = 40;
  P.lean = -f * at * 0.12; P.bend = -f * at * 0.06; P.headNod += 6; P.shA += 12; P.shB += 12; P.neck = 4;
  P.hairUp = 1;
  return P;
}
function gHold(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  const bob = 2 * Math.sin(TAU * t / 3.3);
  P.aAx = 38 + f * at * 66; P.aAy = -78 + bob; P.aAb = -0.9; P.handA = "hold"; P.frontA = 1;
  P.aBx = -38 + f * at * 66; P.aBy = -78 + bob; P.aBb = 0.9; P.handB = "hold"; P.frontB = 1;
  if (at > 0.4) { P.frontA = f > 0 ? 0 : 1; P.frontB = f > 0 ? 1 : 0; P.aAb = P.aBb = -f; }
  P.lean += -f * at * 0.03;
  return P;
}
function gPush(t, tau, c) {
  const P = gWalk(t, tau, { ...c, speed: c.speed ?? 0.5 }, false), { f, at } = c;
  P.fAx -= f * at * 60; P.fBx -= f * at * 60;
  P.hipX -= f * at * 34; P.hipY -= 18;
  P.lean = f * (0.36 * at + 0.05); P.bend = f * 0.06;
  const e = 4 * Math.sin(TAU * t * 1.3);
  P.aAx = f * at * 156 - 10 * (1 - at); P.aAy = 22 + e; P.aBx = f * at * 156 + 10 * (1 - at); P.aBy = 22 - e;
  P.aAb = P.aBb = -f * 0.55;
  P.handA = P.handB = "open"; P.hAfix = P.hBfix = 1; P.hAang = P.hBang = Math.PI / 2 - f * 0.15;
  P.frontA = f > 0 ? 0 : 1; P.frontB = f > 0 ? 1 : 0;
  P.headNod -= 4; P.hatLag = -f * 0.05;
  P.mode = "push";
  return P;
}
function gSit(t, tau, c) {
  const P = gIdle(t, tau, c), { f, at } = c;
  const seat = c.seat ?? 0.45 * c.ppm;
  P.hipY = seat + 12; P.hipX = -f * at * 30;
  const kx = (s) => P.hipX + f * at * 118 + s * (1 - at) * 30;
  P.fAx = kx(-1) + f * at * 10 - (1 - at) * 4; P.fBx = kx(1) + f * at * 14 + (1 - at) * 4;
  P.fAy = P.fBy = R.ANK;
  P.kAb = lerp(-1, f, at); P.kBb = lerp(1, f, at);
  P.thighK = lerp(0.5, 1, at);
  P.fAang = P.fBang = 0;
  if (tau > 0.18 && tau < 0.5) { const v = (tau - 0.18) / 0.32; P.sq = 1 - 0.08 * Math.sin(Math.PI * v); }
  P.lean = -f * at * 0.06; P.bend = f * at * 0.1;     // slouch
  // hands rest on the thighs
  const kneeY = seat + 10;
  P.aAx = kx(-1) * 0.6 - (1 - at) * 8 + 20 * f * at; P.aAy = -(R.SHO_Y + 14 + (R.HIP - seat) * 0) + (kneeY - seat) - 0; P.aAb = lerp(-0.6, -f, at);
  P.aBx = kx(1) * 0.6 + (1 - at) * 8 + 28 * f * at; P.aBy = P.aAy; P.aBb = lerp(0.6, -f, at);
  P.aAy = P.aBy = -150;
  P.mode = "sit";
  return P;
}
function gClimb(t, tau, c) {
  const P = base(c), { f, at, seed } = c;
  const speed = c.speed ?? 0.6, T = 1.05, st = 0.55;
  const S = Math.min(speed * st * T * c.ppm, 160);
  const cyc = (c.dist != null ? c.dist / (speed * T) : t / T) + hash(seed) * 0.3;
  const ph = frac(cyc);
  const lim = (p) => {                                    // y travel of a gripping hand / stepping foot
    p = frac(p);
    if (p < st) return [S - S * (p / st), 0];
    const u = (p - st) / (1 - st);
    return [S * (0.5 - 0.5 * Math.cos(Math.PI * u)), Math.sin(Math.PI * u)];
  };
  const [hA, oA] = lim(ph), [hB, oB] = lim(ph + 0.5), [fA, gA] = lim(ph + 0.5), [fB, gB] = lim(ph);
  const fw = f * at;
  P.aAx = fw * (88 + 14 * oA) - (1 - at) * 46; P.aAy = 10 + hA; P.aAb = lerp(1, -f, at);
  P.aBx = fw * (96 + 14 * oB) + (1 - at) * 46; P.aBy = 10 + hB; P.aBb = lerp(-1, -f, at);
  P.handA = oA > 0.05 ? "open" : "hold"; P.handB = oB > 0.05 ? "open" : "hold";
  P.fAx = fw * (32 + 10 * gA) - (1 - at) * 30; P.fAy = R.ANK + fA; P.fBx = fw * (36 + 10 * gB) + (1 - at) * 30; P.fBy = R.ANK + fB;
  P.kAb = lerp(-1, f, at); P.kBb = lerp(1, f, at);
  P.hipY = R.HIP - 6 + 6 * Math.sin(TAU * 2 * ph); P.hipX = -fw * 6;
  P.lean = fw * 0.06; P.headNod = 7; P.headTurn = 0.15 * f;
  P.frontA = f > 0 ? 0 : 2; P.frontB = f > 0 ? 2 : 0;
  if (at < 0.35) P.frontA = P.frontB = 0;   // front view = seen from behind the ladder
  P.hatLag = 0.03 * Math.sin(TAU * 2 * ph);
  P.mode = "climb";
  return P;
}
const GEN = {
  idle: gIdle, walk: (t, u, c) => gWalk(t, u, c, false), run: (t, u, c) => gWalk(t, u, c, true), talk: gTalk,
  point: gPoint, shrug: gShrug, cheer: gCheer, facepalm: gFacepalm, shock: gShock, sit: gSit, hold: gHold,
  push: gPush, climb: gClimb,
};

/** blink amount 0..1 at time t (seeded schedule every 1.5-4 s, 4 frames: half, shut, shut, half) + a blink on swaps */
function blinkAt(t, seed, swapT) {
  const fr = (u) => { const i = Math.floor(u * 30); return i === 0 ? 0.55 : i === 1 || i === 2 ? 1 : i === 3 ? 0.5 : 0; };
  if (swapT != null && t >= swapT && t - swapT < 0.1) return [1, 1, 0.5][Math.floor((t - swapT) * 30)] ?? 0;
  let tb = 0.4 + hash(seed * 1.37) * 1.6, k = 0;
  while (tb <= t && k < 2000) {
    if (t - tb < 4 / 30) return fr(t - tb);
    tb += 1.5 + 2.5 * hash(seed * 3.1 + k * 0.731); k++;
  }
  return 0;
}
/** eye darts: piecewise-constant gaze offsets with a 2-frame saccade */
function dartAt(t, seed) {
  let tb = -hash(seed * 2.2) * 2, k = 0, px = 0, py = 0;
  while (k < 2000) {
    const nx = (hash(seed * 4.1 + k * 1.31) * 2 - 1) * 0.6, ny = (hash(seed * 6.7 + k * 0.91) * 2 - 1) * 0.3;
    const len = 0.7 + 1.5 * hash(seed * 8.3 + k * 0.57);
    if (t < tb + len) { const v = smooth((t - tb) / 0.066); return [lerp(px, nx, v), lerp(py, ny, v)]; }
    px = nx; py = ny; tb += len; k++;
  }
  return [0, 0];
}

// ------------------------------------------------------------------ materials
const DISCARD_DEPTH = new THREE.ShaderMaterial({
  vertexShader: "void main(){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }",
  fragmentShader: "void main(){ gl_FragColor = vec4(1.0); discard; }",
});
function cardMaterial(tex, sunW) {
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissiveMap: tex, emissive: new THREE.Color(0.46, 0.46, 0.48) });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunW = sunW; sh.uniforms.uLift = { value: 0.9 };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uSunW; uniform float uLift;")
      .replace("#include <shadowmap_vertex>", THREE.ShaderChunk.shadowmap_vertex.replace(
        "shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );",
        "shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias + uSunW * uLift, 0 );"));
    // soft card light: bend the flat card normal up toward the sky so it reads like a rounded form, never black
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>",
      "#include <normal_fragment_maps>\n normal = normalize( normal + 0.55 * normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );");
  };
  m.customProgramCacheKey = () => "rig2dcard1";
  return m;
}

// ------------------------------------------------------------------ Puppet
export class Puppet {
  /**
   * @param spec { skin, outfit:{kind,color,color2}, hat:{kind,color,color2}, hair:{kind,color}, facial:'none'|'beard'|'mustache',
   *               height (m, sole->crown), seed }
   * @param opts { res: canvas width (default 512; height = 2x), blob: contact shadow (true) }
   */
  constructor(spec = {}, opts = {}) {
    const o = spec.outfit || {}, kind = OUTFIT[o.kind] ? o.kind : "tshirt";
    const od = OUTFIT[kind];
    this.spec = {
      skin: spec.skin || "#fbf8f4",
      outfit: { kind, color: o.color || od.color, color2: o.color2 || od.color2 },
      hat: { kind: spec.hat?.kind || "none", color: spec.hat?.color || HAT[spec.hat?.kind || "none"] || "#555", color2: spec.hat?.color2 },
      hair: { kind: spec.hair?.kind || "none", color: spec.hair?.color || "#3a2a22" },
      facial: spec.facial || "none", facialColor: spec.facialColor || spec.hair?.color || "#3a2a22",
      height: spec.height || 1.6, seed: spec.seed ?? 1,
      shoe: spec.shoe || od.shoe,
    };
    this.od = od;
    this.ppm = R.TOP / this.spec.height;           // design units per metre
    const res = opts.res || 512;
    this.k = res / 512;
    this.canvas = document.createElement("canvas");
    this.canvas.width = res; this.canvas.height = res * 2;
    this.ctx = this.canvas.getContext("2d");
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    const geo = new THREE.PlaneGeometry(512 / this.ppm, 1024 / this.ppm);
    geo.translate(0, (990 - 512) / this.ppm, 0);
    this.sunW = { value: new THREE.Vector3(0, 1, 0) };
    this.mat = cardMaterial(this.tex, this.sunW);
    this.card = new THREE.Mesh(geo, this.mat);
    this.card.customDepthMaterial = DISCARD_DEPTH;  // VSM renders receivers into the shadow map: the card itself never casts
    this.card.castShadow = false; this.card.receiveShadow = true;
    this.card.userData.noShadow = true;
    // shadow proxy: same silhouette, turned to face the sun, invisible to the camera -> full-width cast shadow
    this.proxyMat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, colorWrite: false, depthWrite: false });
    this.proxy = new THREE.Mesh(geo, this.proxyMat);
    this.proxy.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    this.proxy.castShadow = true; this.proxy.receiveShadow = false; this.proxy.userData.noShadow = true; this.proxy.userData.noAO = true;
    this.object = new THREE.Group();
    this.object.add(this.card, this.proxy);
    if (opts.blob !== false) {
      const bc = document.createElement("canvas"); bc.width = bc.height = 64;
      const g = bc.getContext("2d"), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, "rgba(0,0,0,0.55)"); rg.addColorStop(0.6, "rgba(0,0,0,0.2)"); rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
      const bt = new THREE.CanvasTexture(bc);
      this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, color: "#2a2440", polygonOffset: true, polygonOffsetFactor: -2 }));
      this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.004; this.blob.renderOrder = 1;
      this.blob.userData.noShadow = true;
      this.object.add(this.blob);
    }
    this.lightSide = -1;          // screen side the key light comes from (-1 = left)
    this._camRight = new THREE.Vector3(1, 0, 0); this._toCam = new THREE.Vector3(0, 0, 1);
    this._key = ""; this.P = null; this.joints = null;
  }

  /** billboard toward the camera (around Y), turn the shadow proxy to the sun, read the light side. Call before pose(). */
  update(camera, sunDir) {
    const wp = this.object.getWorldPosition(new THREE.Vector3());
    const cp = camera.getWorldPosition(new THREE.Vector3());
    const yaw = Math.atan2(cp.x - wp.x, cp.z - wp.z);
    this.card.rotation.y = yaw;
    this._toCam.set(Math.sin(yaw), 0, Math.cos(yaw));
    this._camRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
    if (sunDir) {
      const s = sunDir.clone().normalize();
      this.sunW.value.copy(s);
      this.proxy.rotation.y = Math.atan2(s.x, s.z);
      const side = s.dot(this._camRight);
      this.lightSide = Math.abs(side) < 0.08 ? -1 : Math.sign(side);
    }
    return this;
  }

  /** screen facing from a world heading (radians, direction (sin h, 0, cos h)) */
  turnFromHeading(h) {
    const dx = Math.sin(h), dz = Math.cos(h);
    const side = dx * this._camRight.x + dz * this._camRight.z;
    const toward = dx * this._toCam.x + dz * this._toCam.z;
    return { turn: clamp(side, -1, 1), back: toward < -0.55 };
  }

  /** compute the pose for absolute time t (pure), redraw the canvas if it changed. Returns this. */
  pose(t, state = {}) {
    const P = this.computePose(t, state);
    const key = this._hash(P);
    if (key !== this._key) { this._key = key; this.P = P; this.redraw(); }
    return this;
  }

  computePose(t, state = {}) {
    const sp = this.spec, seed = sp.seed;
    let turn = state.turn, back = !!state.back;
    if (turn == null) {
      if (state.heading != null) { const r = this.turnFromHeading(state.heading); turn = r.turn; back = back || r.back; }
      else turn = 0;
    }
    const at = Math.abs(turn), f = turn > 0.02 ? 1 : turn < -0.02 ? -1 : (hash(seed * 1.9) > 0.5 ? 1 : -1);
    const c = { f, at, seed, ppm: this.ppm, speed: state.speed, look: state.lookAt, talk: state.talk, dist: state.dist, seat: state.seat };
    const act = GEN[state.action] ? state.action : "idle";
    const t0 = state.actionStart ?? -100;
    const tau = t - t0;
    const prevAct = GEN[state.prev?.action] ? state.prev.action : "idle";
    const tauPrev = t - (state.prev?.actionStart ?? t0 - 2);
    const cur = GEN[act](t, tau, c);
    const prv = act === prevAct && !state.prev ? cur : GEN[prevAct](t, tauPrev, c);
    const P = {};
    const e = {};
    for (const g in GROUPS) e[g] = envelope(tau, GROUPS[g]);
    for (const k in CH) P[k] = lerp(prv[k], cur[k], e[CH[k]]);
    for (const k of ["handA", "handB", "frontA", "frontB", "mode"]) P[k] = e.arms > 0.4 ? cur[k] : prv[k];
    P.breath = cur.breath;
    // secondary: hat / hair lag behind the head after the step, then wobble out
    const dHead = (cur.headTilt - prv.headTilt) + 0.6 * (cur.lean - prv.lean) + 0.0035 * (cur.hipX - prv.hipX) - 0.002 * (cur.rootY - prv.rootY);
    P.hatLag += -0.9 * dHead * wob(tau - 0.06, 2.2, 3.8) * 1.4;
    P.cloth += -40 * (cur.lean - prv.lean) * wob(tau - 0.04, 2.0, 4);
    P.hairUp = clamp(P.hairUp, 0, 1.2);

    // face
    const emo = EMO[state.emotion] ? state.emotion : (ACTION_EMO[act] || "neutral");
    const pemo = EMO[state.prev?.emotion] ? state.prev.emotion : (state.prev ? (ACTION_EMO[prevAct] || "neutral") : emo);
    const eStart = state.emotionStart ?? t0;
    const te = t - eStart;
    const ef = envelope(te, GROUPS.face);
    const E = te >= 0 ? EMO[emo] : EMO[pemo], Ep = EMO[pemo];
    const swapped = emo !== pemo;
    const dart = dartAt(t, seed);
    const lk = state.lookAt || { x: 0, y: 0 };
    let shrugBrow = act === "shrug" ? 7 * e.head : 0;
    P.face = {
      emo: te >= 0 ? emo : pemo,
      eyes: E.eyes, mouth: E.mouth, tilt: E.tilt, sweat: !!E.sweat, pupil: E.pupil ?? 1,
      bi: lerp(Ep.brows[0], EMO[emo].brows[0], ef) + shrugBrow, bo: lerp(Ep.brows[1], EMO[emo].brows[1], ef) + shrugBrow,
      skew: lerp(Ep.skew, EMO[emo].skew, ef),
      blink: blinkAt(t, seed, swapped || state.prev ? t0 : null),
      lx: clamp(lk.x * 0.8 + dart[0] * 0.45, -1, 1), ly: clamp(lk.y * 0.8 + dart[1] * 0.45, -1, 1),
      talk: clamp(state.talk ?? (act === "talk" ? 0.35 + 0.35 * Math.max(0, Math.sin(TAU * t * 3.1) * Math.sin(TAU * t * 1.7 + 1)) : 0), 0, 1),
    };
    if (act === "facepalm" && e.hands > 0.6 && !state.emotion) P.face.eyes = "closed";
    if (act === "cheer" && P.face.talk < 0.4 && P.face.mouth === "grin") P.face.talk = 0.55;
    if (act === "shock" && tau > 0 && tau < 1.2) P.face.talk = Math.max(P.face.talk, 0);
    P.turn = clamp(turn, -1, 1); P.f = f; P.at = at; P.back = back;
    // head turn follows the gaze a little
    P.headTurn += lk.x * 0.22; P.headNod += lk.y * 5;
    return P;
  }

  _hash(P) {
    const a = [];
    for (const k in CH) a.push(Math.round(P[k] * (k === "sq" || k.endsWith("b") || k === "lean" || k === "bend" || k.startsWith("head") || k.endsWith("ang") || k === "hatLag" ? 400 : 2)));
    const F = P.face;
    a.push(P.handA, P.handB, P.frontA, P.frontB, P.mode, Math.round(P.breath * 40), F.eyes, F.mouth, Math.round(F.bi * 2), Math.round(F.bo * 2), Math.round(F.skew * 2),
      F.blink, Math.round(F.lx * 20), Math.round(F.ly * 20), Math.round(F.talk * 40), Math.round(P.turn * 100), P.back, this.lightSide);
    return a.join(",");
  }

  /** world position of a joint ('handA' | 'handB' | 'head' | 'hip') from the last pose */
  anchor(name, out = new THREE.Vector3()) {
    const j = this.joints?.[name] || [0, 0];
    const x = (j[0]) / this.ppm, y = j[1] / this.ppm;
    out.set(0, y, 0).addScaledVector(this._camRight, x);
    return this.object.localToWorld(out);
  }

  // ================================================================== drawing
  redraw() {
    const P = this.P, sp = this.spec, ctx = this.ctx, k = this.k;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(k, 0, 0, -k, 256 * k, 990 * k);   // y up, origin at the sole centre
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const L = this.lightSide;
    this.shadowDir = [-L * 0.55, -0.83];               // ink is thicker toward this side
    const { f, at, turn } = P;
    // squash & stretch about the feet
    const sy = P.sq, sx = 1 / Math.sqrt(sy);
    ctx.translate(P.rootX, P.rootY);
    ctx.scale(sx, sy);

    // ---- skeleton
    const hip = [P.hipX, P.hipY];
    const spine = this._spine(hip, P);
    const tm = (lx, ly) => this._tmap(spine, lx, ly, P.cloth);
    const shW = R.SHO_W * (1 - 0.72 * at);
    const shOff = f * at * 6;
    const SA = tm(-shW + shOff, R.SHO_Y + P.shA), SB = tm(shW + shOff, R.SHO_Y + P.shB);
    const neckP = tm(f * at * 4, R.NECK_Y + P.neck);
    const na = this._spineAng(spine, R.NECK_Y);
    const ha = na + P.headTilt;
    const hc = [neckP[0] + Math.sin(ha) * R.HEAD_UP, neckP[1] + Math.cos(ha) * R.HEAD_UP];
    const hipW = R.HIPW * (1 - 0.6 * at);
    const HA = tm(-hipW, 10), HB = tm(hipW, 10);
    const arm = (S, x, y, b) => ik2(S[0], S[1], S[0] + x, S[1] + y, R.UPPER, R.FORE, b);
    const armA = arm(SA, P.aAx, P.aAy, P.aAb), armB = arm(SB, P.aBx, P.aBy, P.aBb);
    const legA = ik2(HA[0], HA[1], P.fAx, P.fAy, R.THIGH * P.thighK, R.SHIN, P.kAb), legB = ik2(HB[0], HB[1], P.fBx, P.fBy, R.THIGH * P.thighK, R.SHIN, P.kBb);
    const toW = (p) => [P.rootX + p[0] * sx, P.rootY + p[1] * sy];
    this.joints = { handA: toW([armA.tx, armA.ty]), handB: toW([armB.tx, armB.ty]), head: toW(hc), hip: toW(hip) };

    // near / far (profile): the side the character faces is "near" for B when facing right
    const nearB = f > 0;
    const prof = at > 0.35;
    const legCol = mixc(sp.outfit.kind === "overalls" ? sp.outfit.color : sp.outfit.color2, INK, Math.max(0.82, this.od.leg));
    const legFar = mixc(legCol, INK, 0.35);
    const drawLeg = (H, lg, ang, far, sideSgn) => {
      this._limb([H[0], H[1]], [lg.ex, lg.ey], [lg.tx, lg.ty], 11, 8.5, far && prof ? legFar : legCol, 0.78);
      this._shoe([lg.tx, lg.ty], ang, P, sideSgn, far && prof);
    };
    const armFront = (which) => (prof ? (which === "B") === nearB : true);   // front view: arms hug the bean in front of it
    const drawArm = (S, a, which, far) => {
      const hk = which === "A" ? P.handA : P.handB;
      const fix = which === "A" ? P.hAfix : P.hBfix, hang = which === "A" ? P.hAang : P.hBang;
      this._arm(S, a, hk, fix, hang, far && prof, which === "A" ? -1 : 1);
    };
    const layer = { A: P.frontA || (armFront("A") ? 1 : 0), B: P.frontB || (armFront("B") ? 1 : 0) };
    if (prof) { if (nearB) layer.A = Math.min(layer.A, P.frontA); else layer.B = Math.min(layer.B, P.frontB); }

    // back hair (long) behind everything
    this._withHead(hc, ha, () => this._hairBack(P));
    // far limbs first
    const legsOrder = prof ? (nearB ? [["A", HA, legA, P.fAang, true, -1], ["B", HB, legB, P.fBang, false, 1]] : [["B", HB, legB, P.fBang, true, 1], ["A", HA, legA, P.fAang, false, -1]])
      : [["A", HA, legA, P.fAang, false, -1], ["B", HB, legB, P.fBang, false, 1]];
    for (const [w, S, a] of [["A", SA, armA], ["B", SB, armB]]) if (layer[w] === 0) drawArm(S, a, w, prof && ((w === "B") !== nearB));
    for (const [, H, lg, ang, far, sg] of legsOrder) drawLeg(H, lg, ang, far, sg);
    // torso
    this._torso(spine, P, tm);
    for (const [w, S, a] of [["A", SA, armA], ["B", SB, armB]]) if (layer[w] === 1) drawArm(S, a, w, false);
    // head, hair, hat, face
    this._withHead(hc, ha, () => this._head(P));
    for (const [w, S, a] of [["A", SA, armA], ["B", SB, armB]]) if (layer[w] === 2) drawArm(S, a, w, false);
    this.tex.needsUpdate = true;
    if (this.blob) {
      const spread = Math.abs(P.fBx - P.fAx) / this.ppm;
      const air = clamp(P.rootY / 80, 0, 1);
      this.blob.scale.set((0.42 + spread * 0.8) * (1 - 0.3 * air), 0.2 * (1 - 0.3 * air), 1);
      this.blob.position.copy(this._camRight).multiplyScalar(((P.fAx + P.fBx) / 2 + P.rootX) / this.ppm);
      this.blob.position.y = 0.004;
      this.blob.material.opacity = 1 - 0.6 * air;
    }
  }

  // ---- spine: samples along a curved spine from the hip (lean at the base, bend increases toward the chest)
  _spine(hip, P) {
    const pts = [];
    let x = hip[0], y = hip[1];
    const step = 10;
    // go downward first for the bottom of the torso (local y < 0) using the base angle
    for (let ly = 0; ly >= -60; ly -= step) { const a = P.lean; pts.unshift([ly, hip[0] + Math.sin(a) * ly, hip[1] + Math.cos(a) * ly, a]); }
    for (let ly = step; ly <= 320; ly += step) {
      const a = P.lean + P.bend * Math.pow(clamp(ly / 200, 0, 1.6), 1.5) + 0.01 * P.breath * 0;
      x += Math.sin(a) * step; y += Math.cos(a) * step;
      pts.push([ly, x, y, a]);
    }
    return pts;
  }
  _spineAt(sp, ly) {
    const i0 = clamp(Math.floor((ly + 60) / 10), 0, sp.length - 2), u = clamp((ly - sp[i0][0]) / 10, -2, 3);
    const a = sp[i0], b = sp[i0 + 1];
    return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)];
  }
  _spineAng(sp, ly) { return this._spineAt(sp, ly)[2]; }
  _tmap(sp, lx, ly, cloth = 0) {
    const [x, y, a] = this._spineAt(sp, ly);
    lx += cloth * clamp((20 - ly) / 60, 0, 1);
    return [x + lx * Math.cos(a), y - lx * Math.sin(a)];
  }

  // ---- ink helpers
  /** fill a shape with plum ink outline: thin on the lit side, thicker on the shadow side */
  _ink(path, fill, w = 2.6, extra = 3.2, after) {
    const c = this.ctx, [dx, dy] = this.shadowDir;
    c.fillStyle = INK; c.strokeStyle = INK;
    c.save(); c.translate(dx * extra, dy * extra); c.lineWidth = w * 2; c.fill(path); c.stroke(path); c.restore();
    c.lineWidth = w * 2; c.stroke(path);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (after) { c.save(); c.clip(path); after(); c.restore(); }
  }
  _shade(path, center, r, color, inner = 0.45) {
    const c = this.ctx, [dx, dy] = this.shadowDir;
    c.save(); c.clip(path);
    const g = c.createRadialGradient(center[0] - dx * r * 0.35, center[1] - dy * r * 0.35, r * inner, center[0] - dx * r * 0.2, center[1] - dy * r * 0.2, r * 1.25);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, color);
    c.globalCompositeOperation = "multiply"; c.fillStyle = g; c.fillRect(center[0] - r * 2, center[1] - r * 2, r * 4, r * 4);
    c.restore();
  }

  _limb(A, K, T, w0, w1, col, k = 0.75) {
    const c = this.ctx;
    const pts = limbPoly(A, K, T, w0, w1, 0, 1, k);
    c.fillStyle = col; c.fill(polyPath(pts));
  }

  _arm(S, a, hand, fix, hang, far, sideSgn) {
    const sp = this.spec, od = this.od;
    const A = [S[0], S[1]], K = [a.ex, a.ey], T = [a.tx, a.ty];
    const sleeveCol = od.sleeveCol === 2 ? sp.outfit.color2 : sp.outfit.color;
    const inkArm = far ? mixc(INK, "#ffffff", 0.0) : INK;
    // forearm / bare arm: thin ink noodle
    this._limb(A, K, T, 9, 7.5, inkArm, 0.75);
    // sleeve: outlined coloured tube over the first part of the curve
    const sl = od.sleeve;
    if (sl > 0) {
      const pts = limbPoly(A, K, T, 24, lerp(24, 15, sl), 0, sl, 0.75, 12);
      this._ink(polyPath(pts), far ? mulc(sleeveCol, [0.75, 0.75, 0.82]) : sleeveCol, 2.2, 1.2);
      if (sp.outfit.kind === "plaid" && !far) {
        const c = this.ctx; c.save(); c.clip(polyPath(pts)); c.strokeStyle = sp.outfit.color2; c.globalAlpha = 0.55; c.lineWidth = 5;
        for (let s = 0.12; s < sl; s += 0.18) { const [x, y, dx, dy] = bez(A, K, T, 0.75, s); const l = Math.hypot(dx, dy); c.beginPath(); c.moveTo(x - dy / l * 20, y + dx / l * 20); c.lineTo(x + dy / l * 20, y - dx / l * 20); c.stroke(); }
        c.restore();
      }
    }
    // hand
    const [, , tdx, tdy] = bez(A, K, T, 0.75, 1);
    const fa = Math.atan2(tdy, tdx);
    let d = hang - fa; d = Math.atan2(Math.sin(d), Math.cos(d));
    this._hand(T, fa + d * clamp(fix, 0, 1), hand, sideSgn, far);
  }

  _hand(T, ang, kind, sideSgn, far) {
    const c = this.ctx, skin = far ? mulc(this.spec.skin, [0.86, 0.85, 0.92]) : this.spec.skin;
    c.save(); c.translate(T[0], T[1]); c.rotate(ang);
    // thumb side: keep the thumb "up" on screen
    const th = Math.cos(ang) >= 0 ? 1 : -1;
    const p = new Path2D();
    if (kind === "open") {
      p.ellipse(11, 0, 13, 9.5, 0, 0, TAU);
      const q = new Path2D(); q.ellipse(5, th * 9, 6.5, 4, th * 0.9, 0, TAU);
      this._ink(q, skin, 2.2, 1.2); this._ink(p, skin, 2.2, 1.5);
    } else if (kind === "point") {
      const fg = new Path2D(); fg.ellipse(22, th * 3, 12, 4.2, 0, 0, TAU);
      this._ink(fg, skin, 2.2, 1.2);
      p.ellipse(8, -th * 1, 10, 9, 0, 0, TAU); this._ink(p, skin, 2.2, 1.5);
    } else if (kind === "fist" || kind === "hold") {
      p.ellipse(8, 0, 10.5, 9.5, 0, 0, TAU); this._ink(p, skin, 2.2, 1.5);
      c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath();
      if (kind === "fist") { c.moveTo(13, -5); c.quadraticCurveTo(16, 0, 13, 5); }
      else { c.moveTo(4, th * 7); c.quadraticCurveTo(12, th * 10, 16, th * 4); }
      c.stroke();
    } else {           // rest: relaxed mitten
      p.ellipse(10, 0, 11.5, 8.5, 0, 0, TAU); this._ink(p, skin, 2.2, 1.5);
      const q = new Path2D(); q.ellipse(5, th * 7.5, 5, 3.2, th * 0.7, 0, TAU); this._ink(q, skin, 1.8, 0.8);
    }
    c.restore();
  }

  _shoe(T, ang, P, sideSgn, far) {
    const c = this.ctx, at = P.at, f = P.f;
    const dir = at > 0.3 ? f : sideSgn;
    const len = lerp(9, 22, at);
    const col = far ? mixc(this.spec.shoe, INK, 0.35) : this.spec.shoe;
    c.save(); c.translate(T[0], T[1]);
    c.rotate(ang * (at > 0.3 ? 1 : 0) + (at > 0.3 ? 0 : -dir * 0.18));
    const p = new Path2D();
    p.ellipse(dir * len * 0.55, -6, len * 0.55 + 9, 8.5, 0, 0, TAU);
    this._ink(p, col, 2.2, 1.5);
    c.restore();
  }

  // ---- torso and clothing
  _torso(spine, P, tm) {
    const sp = this.spec, o = sp.outfit, at = P.at, f = P.f, c = this.ctx;
    const a = 78 * (1 - 0.3 * at), top = 222, bot = o.kind === "tunic" ? -48 : -34;
    const b = (top - bot) / 2, cy = (top + bot) / 2;
    const raw = blobPts(0, cy, a, b, { nTop: 2.1, nBot: 2.6, egg: -0.14, asym: 0, N: 64 });
    const br = 1 + 0.012 * P.breath;
    const pts = raw.map(([x, y]) => {
      const belly = f * at * 10 * Math.max(0, 1 - Math.abs(y - 70) / 110) * (x * f > 0 ? 1 : 0.2);
      return tm(x * (y > 100 ? br : 1) + belly, y);
    });
    const path = smoothPath(pts);
    const L = this.lightSide;
    this._ink(path, o.color, 2.6, 3.4, () => {
      this._clothes(P, tm, a, top, bot);
      // form shading: lit side -> lavender shadow side (multiply)
      const x0 = P.hipX + L * a, x1 = P.hipX - L * a * 1.05;
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, "rgb(255,255,255)"); g.addColorStop(0.45, "rgb(250,248,252)"); g.addColorStop(1, "rgb(168,170,196)");
      c.globalCompositeOperation = "multiply"; c.fillStyle = g; c.fillRect(-300, -100, 600, 800);
      const g2 = c.createLinearGradient(0, P.hipY - 40, 0, P.hipY + 60);
      g2.addColorStop(0, "rgb(200,198,215)"); g2.addColorStop(1, "rgb(255,255,255)");
      c.fillStyle = g2; c.fillRect(-300, -100, 600, P.hipY + 160);
      c.globalCompositeOperation = "source-over";
    });
  }
  _clothes(P, tm, a, top, bot) {
    const sp = this.spec, o = sp.outfit, c = this.ctx, f = P.f, at = P.at;
    const poly = (arr, fill, line) => { const pth = polyPath(arr.map(([x, y]) => tm(x, y))); if (fill) { c.fillStyle = fill; c.fill(pth); } if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(pth); } };
    const line = (arr, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); arr.forEach(([x, y], i) => { const p = tm(x, y); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); };
    const dot = (x, y, r, col) => { const p = tm(x, y); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); };
    const fx = f * at * 22;                                // features slide toward the facing side
    const W = 200;
    const pants = (y) => { poly([[-W, bot - 20], [W, bot - 20], [W, y], [-W, y]], o.color2); line([[-W, y], [W, y]], 2.2); };
    switch (o.kind) {
      case "tshirt": {
        pants(8);
        line([[-30 + fx, top - 8], [fx, top - 26], [30 + fx, top - 8]], 2.2);
        break;
      }
      case "overalls": {
        poly([[-W, top + 20], [W, top + 20], [W, -200], [-W, -200]], o.color2);
        const bw = 42 * (1 - 0.3 * at);
        poly([[-W, 70], [-bw + fx, 70], [-bw + fx, 150], [bw + fx, 150], [bw + fx, 70], [W, 70], [W, -200], [-W, -200]], o.color, 2.0);
        line([[-bw + fx + 4, 148], [-a * 0.8 + fx * 0.5, top + 10]], 9, o.color); line([[bw + fx - 4, 148], [a * 0.8 + fx * 0.5, top + 10]], 9, o.color);
        line([[-bw + fx + 4, 148], [-a * 0.8 + fx * 0.5, top + 10]], 1.4); line([[bw + fx - 4, 148], [a * 0.8 + fx * 0.5, top + 10]], 1.4);
        dot(-bw + fx + 9, 140, 4.5, "#e7c35a"); dot(bw + fx - 9, 140, 4.5, "#e7c35a");
        poly([[-18 + fx, 128], [18 + fx, 128], [16 + fx, 100], [-16 + fx, 100]], null, 1.6);
        line([[fx * 0.6, 60], [fx * 0.6, bot]], 1.4);
        break;
      }
      case "plaid": {
        c.save(); c.globalAlpha = 0.5; c.strokeStyle = o.color2;
        for (let x = -120; x <= 120; x += 30) line([[x + fx * 0.5, bot - 20], [x + fx * 0.5, top + 20]], 9, o.color2);
        for (let y = bot; y <= top; y += 30) line([[-W, y], [W, y]], 9, o.color2);
        c.globalAlpha = 0.35;
        for (let x = -105; x <= 120; x += 30) line([[x + fx * 0.5, bot - 20], [x + fx * 0.5, top + 20]], 2, "#ffffff");
        c.restore();
        line([[fx, top - 30], [fx, bot + 10]], 2);
        for (let y = 40; y < 190; y += 40) dot(fx + 7, y, 3.2, "#e8dccb");
        poly([[-34 + fx, top - 6], [fx, top - 36], [34 + fx, top - 6]], mulc(o.color, [0.8, 0.8, 0.8]), 2);
        pants(2);
        break;
      }
      case "armour": {
        c.save();
        for (let y = 30, r = 0; y < 200; y += 26, r++) {
          line([[-W, y - 12], [W, y - 12]], 1.4, mixc(o.color, INK, 0.5));
          for (let x = -84 + (r % 2) * 14; x <= 84; x += 28) dot(x + fx * 0.6, y, 3.2, "#d9c27a");
        }
        c.restore();
        poly([[-W, 12], [W, 12], [W, 32], [-W, 32]], o.color2, 2);
        dot(fx, 22, 6, "#d9b84a");
        for (let x = -70; x <= 70; x += 35) poly([[x - 16, 12], [x + 16, 12], [x + 14, -30], [x - 14, -30]], mixc(o.color, INK, 0.15), 1.6);
        break;
      }
      case "tunic": {
        poly([[-26 + fx, top + 10], [fx, top - 50], [26 + fx, top + 10]], mixc(o.color, "#ffffff", 0.55), 2);
        poly([[-W, 34], [W, 34], [W, 54], [-W, 54]], o.color2, 2);
        poly([[-9 + fx, 36], [9 + fx, 36], [9 + fx, 52], [-9 + fx, 52]], "#d8b04a", 1.5);
        line([[-40 + fx, -10], [-34 + fx, bot]], 1.4, mixc(o.color, INK, 0.5)); line([[40 + fx, -10], [34 + fx, bot]], 1.4, mixc(o.color, INK, 0.5));
        break;
      }
      case "suit": {
        poly([[-30 + fx, top + 10], [fx, 92], [30 + fx, top + 10]], "#f3f0ea", 2);
        poly([[fx - 6, top - 20], [fx + 6, top - 20], [fx + 9, 110], [fx, 98], [fx - 9, 110]], o.color2, 1.6);
        line([[-30 + fx, top - 5], [fx - 4, 88], [-12 + fx, 40]], 1.6); line([[30 + fx, top - 5], [fx + 4, 88], [12 + fx, 40]], 1.6);
        dot(fx + 2, 70, 3.5, mixc(o.color, INK, 0.5)); dot(fx + 2, 40, 3.5, mixc(o.color, INK, 0.5));
        pants(4);
        poly([[-W, 4], [W, 4], [W, -200], [-W, -200]], mixc(o.color, INK, 0.25));
        break;
      }
    }
  }

  // ---- head (in head-local frame: origin = head centre, y up)
  _withHead(hc, ha, fn) {
    const c = this.ctx; c.save(); c.translate(hc[0], hc[1]); c.rotate(-ha); fn(); c.restore();
  }
  _headShape(P) {
    const s = this.spec.seed, ft = clamp(P.turn + P.headTurn, -1, 1);
    const a = R.HA * (1 + 0.04 * (hash(s * 5.5) - 0.5)) * (1 - 0.05 * Math.abs(ft)), b = R.HB * (1 + 0.04 * (hash(s * 6.6) - 0.5));
    return blobPts(0, 0, a, b, { nTop: 1.8 + 0.2 * hash(s * 7.7), nBot: 2.3 + 0.2 * hash(s * 8.8), egg: -0.11, asym: 0.08 * ft, rot: 0, N: 72, wob: 0.006, ws: s });
  }
  _head(P) {
    const sp = this.spec, c = this.ctx;
    const ft = clamp(P.turn + P.headTurn, -1, 1);
    const pts = this._headShape(P);
    const path = smoothPath(pts);
    // spiky / short hair strands behind the outline top
    if (sp.hair.kind === "spiky" && sp.hat.kind === "none") this._spikes(P, ft);
    this._ink(path, sp.skin, 2.8, 3.8, () => {
      const [dx, dy] = this.shadowDir;
      const g = c.createRadialGradient(-dx * 34, -dy * 34, 72, -dx * 10, -dy * 10, 124);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, mulc("#ffffff", [0.9, 0.88, 0.97]));
      c.globalCompositeOperation = "multiply"; c.fillStyle = g; c.fillRect(-150, -150, 300, 300);
      c.globalCompositeOperation = "source-over";
    });
    if (P.back) { this._hairFront(P, ft, true); this._hat(P, ft); return; }
    this._facial(P, ft);
    this._hairFront(P, ft, false);
    this._hat(P, ft);
    this._face(P, ft);
  }
  _hairBack(P) {
    const sp = this.spec, h = sp.hair;
    if (h.kind !== "long" && h.kind !== "bun") return;
    const ft = clamp(P.turn + P.headTurn, -1, 1), lag = P.hatLag * 60;
    if (h.kind === "long") {
      const pts = [[-104, 30], [-112 + lag * 0.3, -60], [-96 + lag, -128], [96 + lag, -128], [112 + lag * 0.3, -60], [104, 30], [0, 108]];
      this._ink(smoothPath(pts.map(([x, y]) => [x - ft * 20 * (y < 0 ? 1 : 0), y])), h.color, 2.4, 3);
    }
  }
  _hairFront(P, ft, back) {
    const sp = this.spec, h = sp.hair, hatOn = sp.hat.kind !== "none";
    if (h.kind === "none" || h.kind === "bald" || h.kind === "spiky") return;
    const fx = ft * 22;
    if (back) {   // back of the head: hair covers most of it
      const p = new Path2D(); p.ellipse(0, 20, 100, 78, 0, Math.PI * 0.02, Math.PI * 0.98, false); p.closePath();
      this._ink(p, h.color, 2.4, 2.4); return;
    }
    if (hatOn) {  // tufts under the brim at the sides
      const c = this.ctx;
      for (const s of [-1, 1]) {
        if (s === Math.sign(ft) && Math.abs(ft) > 0.4) continue;
        const x0 = s * 96 - ft * 8;
        const pts = [[x0 - s * 6, 44], [x0 + s * 8, 30], [x0 + s * 2, 22], [x0 + s * 10, 12], [x0 - s * 2, 8], [x0 - s * 10, 30]];
        this._ink(smoothPath(pts), h.color, 1.8, 1.2);
      }
      return;
    }
    // cap of hair with a fringe that parts toward the facing side
    const N = 28, pts = [];
    for (let i = 0; i <= N; i++) { const th = Math.PI * (i / N); pts.push([Math.cos(th) * 104, 20 + Math.sin(th) * 80]); }
    const fr = [];
    for (let i = 0; i <= 6; i++) { const x = 104 - (208 * i) / 6; fr.push([x, i % 2 ? 38 + 6 * Math.sin(i + fx) : 58]); }
    fr[0] = [104, 10]; fr[6] = [-104, 10];
    const part = fx;
    const fringe = [[-104, 10], [-80, 40], [-50 + part * 0.4, 52], [-20 + part * 0.7, 40], [part + 4, 62], [40 + part * 0.6, 50], [78, 44], [104, 10]];
    const all = [...pts.reverse().slice(0), ...fringe.slice(1, -1)].map(([x, y]) => [x, y]);
    this._ink(smoothPath([...pts, ...fringe.slice(1, -1).reverse()]), h.color, 2.4, 2.2);
    if (h.kind === "bun") { const p = new Path2D(); p.ellipse(-ft * 30, 108, 30, 24, 0, 0, TAU); this._ink(p, h.color, 2.4, 2.2); }
    void all;
  }
  _spikes(P, ft) {
    const h = this.spec.hair, c = this.ctx, lag = P.hatLag, up = P.hairUp;
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2;
      const base = [u * 52 + ft * 16, 84 - Math.abs(u) * 14];
      const ang = u * 0.55 * (1 - 0.4 * up) - lag * (1.2 + 0.3 * i) - ft * 0.2;
      const len = 44 + 8 * hash(this.spec.seed + i) + 16 * up;
      const tip = [base[0] + Math.sin(ang) * len, base[1] + Math.cos(ang) * len];
      const curl = (1 - up) * (i % 2 ? 14 : -14);
      const mid = [(base[0] + tip[0]) / 2 + curl, (base[1] + tip[1]) / 2];
      const pts = limbPoly(base, mid, tip, 7, 3, 0, 1, 0.6, 10);
      c.fillStyle = h.color; c.fill(polyPath(pts));
    }
  }
  _facial(P, ft) {
    const sp = this.spec, fx = ft * 30;
    if (sp.facial === "beard") {       // jaw beard below the mouth line, mouth stays visible
      const pts = [];
      for (let i = 0; i <= 16; i++) { const th = Math.PI * 1.06 + Math.PI * 0.88 * (i / 16); pts.push([Math.cos(th) * 99, Math.sin(th) * 96 - 2]); }
      pts.push([62 + fx * 0.3, -30], [34 + fx, -46], [fx, -58], [-34 + fx, -46], [-62 + fx * 0.3, -30]);
      this._ink(smoothPath(pts), sp.facialColor, 2.4, 2.6);
    }
    if (sp.facial === "mustache" || sp.facial === "beard") {
      const c = this.ctx;
      for (const s of [-1, 1]) {
        const pts = limbPoly([fx + s * 2, -26], [fx + s * 18, -22], [fx + s * 34, -32], 9, 3, 0, 1, 0.6, 10);
        c.fillStyle = sp.facial === "beard" ? mixc(sp.facialColor, INK, 0.3) : sp.facialColor; c.fill(polyPath(pts));
      }
    }
  }

  _hat(P, ft) {
    const sp = this.spec, h = sp.hat, c = this.ctx;
    if (h.kind === "none") return;
    const at = Math.abs(ft), f = ft >= 0 ? 1 : -1, a = R.HA, b = R.HB;
    const col = h.color, dark = mulc(col, [0.72, 0.72, 0.8]);
    c.save();
    c.translate(0, b * 0.55); c.rotate(-P.hatLag); c.translate(0, -b * 0.55 + 9);   // hats sit a touch high so brows stay readable
    const dome = (cy, rx, ry, base, sag = 9) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const th = Math.PI * (i / 24); pts.push([Math.cos(th) * rx, cy + Math.sin(th) * ry]); }
      for (let i = 1; i < 12; i++) { const x = -rx + (2 * rx * i) / 12; pts.push([x, base - sag * (1 - (x / rx) ** 2)]); }
      return pts;
    };
    const shadeIt = (path, cx, cy, r) => this._shade(path, [cx, cy], r, mulc(col, [0.72, 0.72, 0.84]).replace("rgb", "rgb"), 0.4);
    switch (h.kind) {
      case "cap": {
        const pth = smoothPath(dome(0.3 * b, a * 1.04, b * 0.76, 0.3 * b));
        this._ink(pth, col, 2.6, 3.2); shadeIt(pth, 0, 0.6 * b, a);
        c.strokeStyle = INK; c.lineWidth = 1.6;
        for (const s of [-0.45, 0.45]) { c.beginPath(); c.moveTo(ft * 30, 1.04 * b); c.quadraticCurveTo(s * a + ft * 24, 0.85 * b, s * a * 1.15 + ft * 10, 0.33 * b); c.stroke(); }
        const btn = new Path2D(); btn.ellipse(ft * 30, 1.05 * b, 9, 5, 0, 0, TAU); this._ink(btn, dark, 1.6, 1);
        const br = new Path2D();
        br.ellipse(f * at * a * 0.95 + (1 - at) * 0, 0.3 * b, lerp(a * 0.74, a * 0.6, at), lerp(b * 0.1, b * 0.08, at), 0, at > 0.3 ? 0 : Math.PI, at > 0.3 ? TAU : TAU);
        this._ink(br, dark, 2.4, 2.4);
        break;
      }
      case "beanie": {
        const pth = smoothPath(dome(0.28 * b, a * 1.05, b * 0.88, 0.28 * b));
        this._ink(pth, col, 2.6, 3.2, () => {
          c.strokeStyle = mulc(col, [0.85, 0.85, 0.9]); c.lineWidth = 3;
          for (let x = -90; x <= 90; x += 18) { c.beginPath(); c.moveTo(x + ft * 10, 0.5 * b); c.lineTo(x * 0.6 + ft * 14, 1.1 * b); c.stroke(); }
        });
        shadeIt(pth, 0, 0.6 * b, a);
        const band = [];
        for (let i = 0; i <= 16; i++) { const x = -a * 1.07 + (2.14 * a * i) / 16; band.push([x, 0.5 * b - 10 * (1 - (x / a) ** 2)]); }
        for (let i = 16; i >= 0; i--) { const x = -a * 1.08 + (2.16 * a * i) / 16; band.push([x, 0.2 * b - 11 * (1 - (x / a) ** 2)]); }
        const bp = polyPath(band); this._ink(bp, dark, 2.4, 2.6, () => {
          c.strokeStyle = mulc(col, [0.55, 0.55, 0.62]); c.lineWidth = 2;
          for (let x = -100; x <= 100; x += 12) { c.beginPath(); c.moveTo(x, 0.05 * b); c.lineTo(x, 0.6 * b); c.stroke(); }
        });
        const pp = new Path2D(); const px = ft * 20 - P.hatLag * 60, py = 1.2 * b + 4 + 4 * P.hairUp;
        pp.arc(px, py, 21, 0, TAU); this._ink(pp, h.color2 || "#f1ece2", 2.4, 2.4);
        break;
      }
      case "helmet": {
        const pth = smoothPath(dome(0.32 * b, a * 1.0, b * 0.82, 0.32 * b, 6));
        this._ink(pth, col, 2.6, 3.2); shadeIt(pth, 0, 0.6 * b, a);
        c.fillStyle = "rgba(255,255,255,0.5)"; c.beginPath(); c.ellipse(-0.35 * a * -this.lightSide * -1, 0.85 * b, 18, 9, -0.5, 0, TAU); c.fill();
        const rim = new Path2D(); rim.ellipse(0, 0.32 * b, a * 1.22, b * 0.11, 0, 0, TAU); this._ink(rim, mulc(col, [0.85, 0.85, 0.9]), 2.4, 2.6);
        for (let x = -80; x <= 80; x += 40) { c.fillStyle = mulc(col, [0.5, 0.5, 0.55]); c.beginPath(); c.arc(x + ft * 14, 0.5 * b - 6 * (1 - (x / a) ** 2) + 4, 3.2, 0, TAU); c.fill(); }
        // plume: lags hard
        const pl = h.color2 || "#c8322e";
        const lag = P.hatLag * 2 + 0.1 * -f * at;
        const base = [ft * 10, 1.12 * b];
        const tip = [base[0] + Math.sin(-0.6 * f * at + lag * -1 - 0.25) * 70 * 0 + (-38 - 80 * lag), base[1] + 46];
        const pts = limbPoly(base, [base[0] - 4 - 30 * lag, base[1] + 40], tip, 30, 8, 0, 1, 0.7, 12);
        this._ink(polyPath(pts), pl, 2.4, 2.4);
        const stem = new Path2D(); stem.rect(base[0] - 6, base[1] - 22, 12, 22); this._ink(stem, "#cfae4a", 2, 1.5);
        break;
      }
      case "conductor": {
        const pts = [[-a * 0.98, 0.3 * b], [-a * 1.06, 0.98 * b], [-a * 0.9, 1.1 * b], [a * 0.9, 1.1 * b], [a * 1.06, 0.98 * b], [a * 0.98, 0.3 * b]];
        for (let i = 1; i < 10; i++) { const x = a * 0.98 - (1.96 * a * i) / 10; pts.push([x, 0.3 * b - 9 * (1 - (x / a) ** 2)]); }
        const pth = smoothPath(pts); this._ink(pth, col, 2.6, 3.2); shadeIt(pth, 0, 0.6 * b, a);
        const band = new Path2D(); band.rect(-a * 1.0, 0.3 * b, a * 2, 0.22 * b); c.save(); c.clip(pth); c.fillStyle = mulc(col, [0.6, 0.6, 0.65]); c.fill(band); c.restore();
        const badge = new Path2D(); badge.ellipse(ft * 50, 0.7 * b, 12, 10, 0, 0, TAU); this._ink(badge, "#e2bf4f", 1.8, 1.2);
        const vis = new Path2D(); vis.ellipse(f * at * a * 0.7, 0.27 * b, lerp(a * 0.7, a * 0.55, at), lerp(b * 0.13, b * 0.07, at), 0, Math.PI, TAU); vis.closePath();
        this._ink(vis, "#16171c", 2.2, 2.2);
        break;
      }
      case "tophat": {
        const bh = 0.46 * b;
        const brim = new Path2D(); brim.ellipse(0, bh, a * 1.2, b * 0.12, 0, 0, TAU); this._ink(brim, dark, 2.4, 2.6);
        const pts = [[-a * 0.7, bh], [-a * 0.76, bh + 1.4 * b], [a * 0.76, bh + 1.4 * b], [a * 0.7, bh]];
        const pth = polyPath(pts); this._ink(pth, col, 2.6, 3.2); shadeIt(pth, 0, bh + 0.7 * b, a);
        const band = polyPath([[-a * 0.7, bh + 6], [-a * 0.72, bh + 0.28 * b], [a * 0.72, bh + 0.28 * b], [a * 0.7, bh + 6]]);
        this._ink(band, h.color2 || "#8c2b2b", 1.6, 1);
        break;
      }
      case "hardhat": {
        const pth = smoothPath(dome(0.3 * b, a * 1.04, b * 0.86, 0.3 * b, 6));
        this._ink(pth, col, 2.6, 3.2); shadeIt(pth, 0, 0.6 * b, a);
        const ridge = new Path2D(); ridge.ellipse(ft * 22, 0.7 * b, 16, b * 0.44, 0, 0, TAU);
        c.save(); c.clip(pth); this._ink(ridge, mulc(col, [0.9, 0.82, 0.7]), 1.6, 1); c.restore();
        const rim = new Path2D(); rim.ellipse(f * at * 18, 0.29 * b, a * 1.18, b * 0.09, 0, 0, TAU); this._ink(rim, mulc(col, [0.92, 0.88, 0.8]), 2.4, 2.4);
        break;
      }
    }
    c.restore();
  }

  _face(P, ft) {
    const F = P.face, c = this.ctx, at = Math.abs(ft), f = ft >= 0 ? 1 : -1;
    const fx = ft * 34, nod = P.headNod * 1.0;
    const hatOn = this.spec.hat.kind !== "none";
    const ey = 2 + nod * 0.9 - (hatOn ? 8 : 0);
    const sp = 26 * (1 - 0.28 * at);
    const eyes = [[-sp + fx, ey, -1], [sp + fx, ey, 1]];
    const lx = F.lx * 6, ly = F.ly * 4;
    const skin = this.spec.skin;
    c.strokeStyle = INK; c.fillStyle = INK;
    const blink = F.blink;
    for (const [ex, eyy, s] of eyes) {
      const farEye = at > 0.25 && s !== f;
      if (at > 0.8 && farEye) continue;
      const sc = farEye ? 1 - 0.3 * at : 1;
      c.save(); c.translate(ex, eyy); c.scale(sc, 1);
      const kind = blink >= 0.9 || F.eyes === "closed" ? "closed" : F.eyes;
      switch (kind) {
        case "closed": c.lineWidth = 3.6; c.beginPath(); c.moveTo(-12, 1); c.quadraticCurveTo(0, -5, 12, 1); c.stroke(); break;
        case "happy": c.lineWidth = 4; c.beginPath(); c.moveTo(-13, -5); c.quadraticCurveTo(0, 13, 13, -5); c.stroke(); break;
        case "lid": {
          c.beginPath(); c.ellipse(lx * 0.6, -1, 13, 11, 0, Math.PI, TAU); c.fill();
          c.lineWidth = 3.6; c.beginPath(); c.moveTo(-17, -1); c.lineTo(17, -1); c.stroke();
          if (blink > 0.3) { c.fillStyle = skin; c.fillRect(-18, -14, 36, 12 * blink); c.fillStyle = INK; }
          break;
        }
        case "wide": {
          const r = 20;
          c.fillStyle = "#ffffff"; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
          c.fillStyle = INK; c.beginPath(); c.arc(lx * 1.4 - s * 2, ly * 1.4, 6.5 * F.pupil, 0, TAU); c.fill();
          if (blink > 0.3) { c.fillStyle = skin; c.beginPath(); c.rect(-r - 2, r * (1 - 2 * blink * 0.8), 2 * r + 4, r * 2); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(-r, r * (1 - 1.6 * blink)); c.lineTo(r, r * (1 - 1.6 * blink)); c.stroke(); }
          break;
        }
        default: {   // dot / angry / sad
          c.beginPath(); c.ellipse(lx, ly, 8.5, 12.5, 0, 0, TAU); c.fill();
          if (kind === "angry") { c.fillStyle = skin; c.beginPath(); c.moveTo(-14, 16); c.lineTo(14, 16); c.lineTo(s * -14 + (s > 0 ? 28 : 0) * 0, 16); c.moveTo(-s * 13, 3); c.lineTo(s * 13, 14); c.lineTo(s * 13, 20); c.lineTo(-s * 13, 20); c.closePath(); c.fill(); c.fillStyle = INK; }
          if (kind === "sad") { c.fillStyle = skin; c.beginPath(); c.moveTo(s * 13, 2); c.lineTo(-s * 12, 13); c.lineTo(-s * 12, 20); c.lineTo(s * 13, 20); c.closePath(); c.fill(); c.fillStyle = INK; }
          if (blink > 0.3) { c.fillStyle = skin; c.fillRect(-12, 14 - 26 * blink, 24, 26); c.fillStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-11, 14 - 26 * blink); c.lineTo(11, 14 - 26 * blink); c.stroke(); }
        }
      }
      c.restore();
    }
    // brows: tapered strokes
    const by = ey + (hatOn ? 27 : 36) + (F.eyes === "wide" ? (hatOn ? 5 : 8) : 0);
    for (const [ex, , s] of eyes) {
      const farEye = at > 0.25 && s !== f;
      if (at > 0.8 && farEye) continue;
      const sc = farEye ? 1 - 0.3 * at : 1;
      const sk = s === f || (at < 0.1 && s > 0) ? F.skew : 0;
      const cap = hatOn ? 28 : 999;            // under a brim the brows stop at the hat edge
      const inner = [ex - s * 13 * sc, Math.min(by + F.bi + sk, cap)], outer = [ex + s * 17 * sc, Math.min(by + F.bo + sk, cap - 2 + (F.bo - F.bi) * 0.3)];
      const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 + 3];
      const pts = limbPoly(inner, mid, outer, 8.5, 4.5, 0, 1, 0.6, 10);
      c.fillStyle = INK; c.fill(polyPath(pts));
    }
    // nose tick in 3/4 and profile
    if (at > 0.45) { c.lineWidth = 3; c.beginPath(); c.moveTo(f * 84, ey - 4); c.quadraticCurveTo(f * 98, ey - 14, f * 84, ey - 20); c.stroke(); }
    // mouth
    const mx = ft * 40 + (F.mouth === "smirk" ? f * 6 : 0), my = ey - 42 + nod * 0.4;
    c.save(); c.translate(mx, my); c.rotate(F.tilt * (f || 1) * 0.6);
    this._mouth(F, at);
    c.restore();
    if (F.sweat) { const p = new Path2D(); p.moveTo(-f * 88, 52); p.quadraticCurveTo(-f * 100, 28, -f * 88, 22); p.quadraticCurveTo(-f * 76, 28, -f * 88, 52); this._ink(p, "#a9d8ff", 1.8, 1); }
  }
  _mouth(F, at) {
    const c = this.ctx, o = F.talk, sq = 1 - 0.3 * at;
    c.strokeStyle = INK; c.lineWidth = 4;
    const MOUTH = "#54212a", TONGUE = "#d9707a";
    const openShape = (w, h, kind) => {
      const p = new Path2D();
      if (kind === "D") { p.moveTo(-w, h * 0.2); p.lineTo(w, h * 0.2); p.quadraticCurveTo(w, -h, 0, -h); p.quadraticCurveTo(-w, -h, -w, h * 0.2); }
      else if (kind === "rect") { p.roundRect(-w, -h / 2, 2 * w, h, Math.min(8, h / 2)); }
      else if (kind === "frown") { p.moveTo(-w, -h * 0.4); p.quadraticCurveTo(0, h * 0.9, w, -h * 0.4); p.quadraticCurveTo(0, h * 0.1, -w, -h * 0.4); }
      else p.ellipse(0, 0, w, h / 2, 0, 0, TAU);
      p.closePath();
      c.fillStyle = MOUTH; c.fill(p);
      c.save(); c.clip(p);
      if (h > 10) { c.fillStyle = TONGUE; c.beginPath(); c.ellipse(w * 0.15, -h * (kind === "D" ? 1 : 0.5), w * 0.6, h * 0.35, 0, 0, TAU); c.fill(); }
      if (o > 0.25 || kind === "rect") { c.fillStyle = "#ffffff"; c.fillRect(-w, (kind === "D" ? h * 0.2 : h / 2) - Math.max(4, h * 0.22), 2 * w, Math.max(4, h * 0.22)); }
      c.restore();
      c.lineWidth = 3.4; c.stroke(p);
    };
    const m = F.mouth;
    if (o > 0.06) {
      const h = 6 + 30 * o;
      if (m === "grin") openShape(24 * sq + 6 * o, h, "D");
      else if (m === "grit") openShape(22 * sq, 10 + 18 * o, "rect");
      else if (m === "frown" || m === "wavy") openShape(14 * sq, h * 0.7, "frown");
      else if (m === "O") openShape(13 * sq, 26 + 10 * o, "O");
      else openShape((13 + 5 * o) * sq, h, "O");
      return;
    }
    switch (m) {
      case "dash": c.beginPath(); c.moveTo(-11 * sq, 0); c.lineTo(11 * sq, -1); c.stroke(); break;
      case "flat": c.beginPath(); c.moveTo(-14 * sq, 0); c.lineTo(14 * sq, 0); c.stroke(); break;
      case "smirk": c.beginPath(); c.moveTo(-13 * sq, -1); c.quadraticCurveTo(4, -4, 14 * sq, 5); c.stroke(); break;
      case "frown": c.beginPath(); c.moveTo(-14 * sq, -4); c.quadraticCurveTo(0, 8, 14 * sq, -4); c.stroke(); break;
      case "wavy": c.beginPath(); c.moveTo(-16 * sq, 0); c.bezierCurveTo(-8, 6, -4, -6, 0, 0); c.bezierCurveTo(4, 6, 8, -6, 16 * sq, 0); c.stroke(); break;
      case "O": openShape(12 * sq, 30, "O"); break;
      case "grin": openShape(24 * sq, 16, "D"); break;
      case "grit": openShape(22 * sq, 12, "rect"); c.lineWidth = 1.6; for (const x of [-8, 0, 8]) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x, 6); c.stroke(); } break;
      default: c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke();
    }
  }

  dispose() {
    this.tex.dispose(); this.mat.dispose(); this.proxyMat.dispose(); this.card.geometry.dispose();
    if (this.blob) { this.blob.material.map.dispose(); this.blob.material.dispose(); this.blob.geometry.dispose(); }
  }
}
