// OWNER animation: pose(t) drives rig + face every frame. Returns {hyper, jolt, gulp, drink}.
// Character on twos (12 fps), big actions (jolt, pre-buzz pop) on ones (24 fps).
// All motion = pure function of t: eased target curves -> damped springs (integrated from t=0, deterministic)
// => overshoot, follow-through and overlapping action (head lags body, tuft lags head, arms lag torso).
// Feet stay planted: legs/shoes are re-aimed every frame from the hip sockets to fixed ankle anchors.
export default function build(ctx, rig, face) {
const core = ctx.core; const { THREE, clamp, lerp, V } = core; const PI = Math.PI, TAU = PI * 2;
const { root, hips, upper, head, tuft, arms, can, ik, Y } = rig; const { eyes, mouth, MT } = face;

// ---------- easing helpers ----------
const seg = (s, a, b) => clamp((s - a) / (b - a));
const eIn = (x) => { x = clamp(x); return x * x; };
const eOut = (x) => { x = clamp(x); return 1 - (1 - x) * (1 - x); };
const eIO = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const bump = (s, c, up, down) => s < c - up || s > c + down ? 0 : s < c ? eOut((s - (c - up)) / up) : 1 - eIO((s - c) / down);
const GULPS = [1.55, 1.70, 1.85];
const ONES = [[.94, 1.34], [1.88, 2.25]];

// ---------- rest data captured from the model (so model.js may change sizes) ----------
const HEAD0 = head.position.clone();                      // head centre in upper-local
const NECK = V(0, HEAD0.y - .37, 0), NECK_OFF = HEAD0.clone().sub(NECK);
const legs = [], shoes = [];
hips.children.forEach(c => { if (!c.geometry) return; const ty = c.geometry.type; if (ty === 'CapsuleGeometry') legs.push(c); else if (ty === 'SphereGeometry') shoes.push(c); });
legs.sort((a, b) => a.position.x - b.position.x); shoes.sort((a, b) => a.position.x - b.position.x);
const HIP0 = hips.position.clone();
const legLen0 = legs.map(l => { const p = l.geometry.parameters; return p.length + 2 * p.radius; });
const legRad = legs.map(l => l.geometry.parameters.radius);
const SOCK = legs.map((l, i) => V(l.position.x, l.position.y + legLen0[i] / 2 - legRad[i], l.position.z));          // hip socket (hips-local)
const ANK = legs.map((l, i) => V(l.position.x, l.position.y - legLen0[i] / 2 + legRad[i], l.position.z).add(HIP0)); // ankle anchor (root-local)
const SHOE = shoes.map(s => s.position.clone().add(HIP0)); const legScale0 = legs.map(l => l.scale.clone());
const irisS = eyes[0].iris.scale.x, pupS = eyes[0].iris.children[0] ? eyes[0].iris.children[0].scale.x : .33, browY0 = eyes[0].brow.position.y;
const canS0 = can.scale.clone();

// ---------- target curves (continuous time s) ----------
function targets(s) {
  // A) dozing off: first nod, catch, deep slump, anticipation sink
  let sl = 0;
  if (s < .22) sl = 0; else if (s < .5) sl = .45 * eIn((s - .22) / .28); else if (s < .58) sl = lerp(.45, .2, eOut((s - .5) / .08));
  else if (s < .64) sl = .2; else if (s < .84) sl = lerp(.2, 1, eIn((s - .64) / .2)); else if (s < 1) sl = 1 + .04 * Math.sin((s - .84) * 20);
  const antic = s >= .94 && s < 1 ? eOut((s - .94) / .06) : 0;
  // B) jolt + grab + drink
  const jk = s >= 1 && s < 1.1 ? 1 : 0;                         // recoil kick (spring makes the overshoot)
  const startle = bump(s, 1.06, .06, .16);
  const dip = bump(s, 1.2, .05, .06);                            // anticipation: can dips before the lift
  const lift = eIO(seg(s, 1.2, 1.42)), down = eIO(seg(s, 1.88, 1.97));
  const drink = lift * (1 - down);
  let g = 0, gn = 0; GULPS.forEach((c) => { g += bump(s, c, .04, .09); gn += eOut(seg(s, c - .03, c + .05)); });
  // C) pre-buzz crouch, then caffeine rush
  const pre = s < 2 ? eIn(seg(s, 1.9, 2.0)) : 0;
  const buzz = s >= 2 ? 1 : 0, bs = s - 2;
  const pop = s >= 2 ? Math.exp(-bs * 5) : 0;
  const b = buzz ? Math.abs(Math.sin(TAU * 2 * bs)) : 0;          // 4 bounces / s
  const breath = Math.sin(TAU * s / (buzz ? .45 : 1.7));
  const sway = buzz ? Math.sin(TAU * 1 * bs) : 0;
  const lean = .34 * sl + .1 * antic - .12 * jk - .12 * drink - .03 * gn + .24 * pre + (buzz ? -.08 * pop + .05 * (1 - b) - .02 : 0) + .012 * breath * (1 - buzz);
  const headW = .85 * sl + .12 * antic - .22 * jk + .06 * dip - drink * (.18 + .08 * gn) - .05 * g + .32 * pre + (buzz ? -.18 * pop + .1 * (1 - b) - .05 : 0);
  const roll = -.07 * sl + .04 * drink + (buzz ? .05 * sway : 0);
  const headRoll = -.3 * sl * sl + .12 * bump(s, 1.17, .05, .12) - .06 * drink + (buzz ? .09 * Math.sin(TAU * 1 * bs - .6) : 0);
  const hipY = -.05 * sl - .035 * antic + .03 * jk - .012 * g - .1 * pre + (buzz ? .03 * pop - .045 * (1 - b) : 0);
  const hipX = .03 * sl - .025 * drink + (buzz ? .018 * sway : 0);
  const str = .012 * breath - .07 * antic + .14 * (s >= 1 && s < 1.05 ? 1 : 0) - .045 * g - .15 * pre + (buzz ? .22 * (s < 2.05 ? 1 : 0) + .09 * (b - .55) : 0);
  // hands (upper-local, before gravity compensation)
  const hang = (sx) => V(sx * .3, -.13, .05 + .04 * sl);
  let hl = hang(-1), hr = hang(1);
  hl.lerp(V(-.5, .5, .25), startle); hr.lerp(V(.5, .5, .25), startle); hr.y -= .06 * dip;
  hl.lerp(V(-.33, .1, .07), eIO(seg(s, 1.22, 1.4)) * (1 - down));   // hand on hip while drinking
  const fists = (sx) => V(sx * .14, .22, .28);
  hl.lerp(fists(-1), pre); hr.lerp(fists(1), pre);
  if (buzz) { hl = V(-.52, .9 - .22 * (1 - b), .12); hr = V(.54, .96 - .08 * b, .1); }
  return { sl, antic, jk, drink, lift, g, gn, pre, buzz, pop, b, lean, headW, roll, headRoll, hipY, hipX, str, hl, hr, dip, startle };
}

// ---------- springs (integrated from 0 -> s, dt 1/240) ----------
const SP = { lean: [20, .42], headW: [14, .36], roll: [13, .5], headRoll: [10, .38], hipY: [26, .45], hipX: [11, .6], str: [32, .32] };
const KEYS = Object.keys(SP);
function simulate(s) {
  const dt = 1 / 240, n = Math.round(s / dt), t0 = targets(0), J1 = 240;
  const x = {}, v = {}; KEYS.forEach(k => { x[k] = t0[k]; v[k] = 0; });
  let tp = t0.headW, tpv = 0, tr = 0, trv = 0;                         // tuft pitch / roll (world)
  const hand = [t0.hl.clone(), t0.hr.clone()], hv = [V(0, 0, 0), V(0, 0, 0)], d = V(0, 0, 0);
  for (let i = 1; i <= n; i++) {
    const T = targets(i * dt);
    if (i === J1) for (const k of ['lean', 'headW', 'roll', 'headRoll', 'hipY']) { const d0 = T[k] - x[k]; x[k] = T[k]; v[k] = d0 * SP[k][0] * .3; }   // jolt: snap + overshoot impulse
    for (const k of KEYS) { const [w, z] = SP[k]; v[k] += (w * w * (T[k] - x[k]) - 2 * z * w * v[k]) * dt; x[k] += v[k] * dt; }
    const w1 = 10, z1 = .2; tpv += (w1 * w1 * (x.headW - tp) - 2 * z1 * w1 * tpv) * dt; tp += tpv * dt;    // tuft lags head
    const rT = x.headRoll + x.roll + (T.buzz ? .25 * Math.sin(TAU * 2 * (i * dt - 2)) : 0);
    trv += (81 * (rT - tr) - 2 * .2 * 9 * trv) * dt; tr += trv * dt;
    [T.hl, T.hr].forEach((h, j) => { const w2 = T.buzz ? 26 : 17, z2 = .45; d.copy(h).sub(hand[j]).multiplyScalar(w2 * w2 * dt); hv[j].add(d).multiplyScalar(1 - 2 * z2 * w2 * dt); hand[j].addScaledVector(hv[j], dt); });
  }
  return { x, v, tp, tpv, tr, hand };
}

// ---------- helpers ----------
const qT = (t) => { const ones = ONES.some(([a, b]) => t >= a && t < b); const f = ones ? 24 : 12; return Math.floor(t * f + 1e-6) / f; };
const E = new THREE.Euler(), Q = new THREE.Quaternion(), Qi = new THREE.Quaternion(), M4 = new THREE.Matrix4();
function plantFeet() {
  hips.updateMatrix(); M4.copy(hips.matrix).invert(); Qi.copy(hips.quaternion).invert();
  legs.forEach((l, i) => {
    const sock = SOCK[i].clone(), ank = ANK[i].clone().applyMatrix4(M4);      // both in hips-local
    const dd = sock.clone().sub(ank), len = dd.length(), rest = legLen0[i] - 2 * legRad[i];
    l.position.copy(sock).add(ank).multiplyScalar(.5);
    l.quaternion.setFromUnitVectors(Y, dd.normalize());
    const k = len / rest; l.scale.set(legScale0[i].x / Math.sqrt(k), legScale0[i].y * k, legScale0[i].z / Math.sqrt(k));
  });
  shoes.forEach((sh, i) => { sh.position.copy(SHOE[i]).applyMatrix4(M4); sh.quaternion.copy(Qi); });
}
function volScale(o, k) { const sx = 1 / Math.sqrt(1 + k); o.scale.set(sx, 1 + k, sx); }

function pose(t) {
  const q = qT(t), T = targets(q), S = simulate(q), x = S.x;
  if (q >= 1 && q < 1.0416) { const S2 = simulate(.99); for (const k of KEYS) x[k] = lerp(S2.x[k], x[k], .65); S.tp = lerp(S2.tp, S.tp, .4); }   // smear in-between
  const vib = T.buzz ? ((Math.floor(t * 24 + 1e-6) % 2) ? 1 : -1) : 0;     // controlled 2-frame vibration (on ones)
  const vibA = T.buzz ? .6 + .4 * T.pop : 0;
  const smear = q >= 1 && q < 1.0416 ? 1 : 0;                              // single smear frame of the jolt
  // ---- hips: weight shift, drop, vibration (feet re-planted below)
  hips.position.set(HIP0.x + x.hipX + vib * .006 * vibA, HIP0.y + x.hipY, HIP0.z);
  hips.rotation.set(0, 0, -x.hipX * 1.6 + vib * .01 * vibA);
  plantFeet();
  // ---- torso: lean + squash/stretch with volume preservation
  upper.rotation.set(x.lean, 0, x.roll);
  const ust = clamp(x.str + .06 * smear, -.16, .26); volScale(upper, ust);
  // ---- head on a neck pivot, lagging the body (overlap)
  const hp = x.headW - x.lean + vib * .025 * vibA, hr = x.headRoll + vib * .02 * vibA;
  head.rotation.set(hp, (T.buzz ? .05 * Math.sin(TAU * 1.5 * (q - 2)) : 0), hr);
  E.set(hp, 0, hr); head.position.copy(NECK).add(NECK_OFF.clone().applyEuler(E));
  // head squash: counter the torso scale, then its own squash (smear on jolt frame, gulps)
  const hk = clamp(.35 * x.str + .28 * smear - .05 * T.g + (T.buzz ? .05 * (T.b - .5) : 0), -.12, .3);
  const us = upper.scale; head.scale.set((1 / Math.sqrt(1 + hk)) / us.x, (1 + hk) / us.y, (1 / Math.sqrt(1 + hk)) / us.z);
  // ---- tuft: follow-through (lags head pitch/roll), stretches with speed
  tuft.rotation.set(clamp((S.tp - x.headW) * 1.4, -.9, .9), 0, clamp((S.tr - x.headRoll - x.roll) * 1.6 + .04 * Math.sin(t * 3), -.8, .8));
  const tsp = clamp(Math.abs(S.tpv) * .05, 0, .35); tuft.scale.set(1.25 / Math.sqrt(1 + tsp), 1.25 * (1 + tsp), 1.25);

  // ---------- face ----------
  let eo = 1, mo = 'X', bh = 0, ba = 0, ix = 0, iy = 0, ir = 1, pr = 1;   // eye open, mouth, brow height, brow angle (+ sad/inner up, - angry)
  if (q < 1) {
    ba = .25; bh = -.02;
    if (q < .22) eo = (q >= .125 && q < .2) ? .08 : .55;                 // heavy lids + one slow blink
    else if (q < .5) eo = lerp(.5, .14, seg(q, .22, .5));
    else if (q < .58) { eo = .5; bh = .03; }                              // catches himself
    else if (q < .66) eo = .32;
    else eo = lerp(.3, 0, seg(q, .64, .76));
    iy = -.02; mo = q > .78 ? 'O' : 'X';
  } else if (q < 1.12) { eo = 1.35; ir = .7; bh = .07; ba = .2; mo = q < 1.06 ? 'W' : 'O'; }   // shock
  else if (q < 1.25) { eo = 1.05; bh = .02; ba = -.25; ix = .025; iy = -.02; mo = q < 1.17 ? 'X' : 'S'; }   // spots the can
  else if (q < 1.5) { eo = lerp(1.1, .8, seg(q, 1.25, 1.5)); bh = .05; ba = .1; ix = .015; iy = -.025; mo = 'O'; }   // eager
  else if (q < 1.9) { const gp = GULPS.some(c => q >= c - .01 && q < c + .07); eo = gp ? 0 : .12; bh = .04; ba = .3; mo = gp ? 'S' : 'O'; }   // gulp x3
  else if (q < 2) { eo = 0; bh = -.05; ba = -.5; mo = 'S'; }            // squeezes (anticipation)
  else { eo = 1.3 + .1 * T.pop; bh = .05; ba = -.3; mo = 'L'; pr = .55; ix = vib * .006; if (T.b < .12 && Math.floor(q * 12) % 4 === 0) mo = 'W'; }
  const squeeze = q >= 1.9 && q < 2;
  eyes.forEach((e) => {
    const k = Math.max(.06, eo); e.eg.scale.set(1 + Math.max(0, eo - 1) * .45, k, 1); e.eg.visible = eo > .1; e.lid.visible = eo <= .1;
    e.lid.scale.x = .2 * (squeeze ? 1.15 : 1); e.lid.rotation.z = squeeze ? e.sx * .38 : 0;
    e.iris.position.set(ix, iy, e.iris.position.z); e.iris.scale.set(irisS * ir, irisS * ir, 1);
    if (e.iris.children[0]) e.iris.children[0].scale.set(pupS * pr, pupS * pr, 1);
    e.brow.position.y = browY0 + bh; e.brow.rotation.z = -e.sx * ba;
  });
  mouth.material.map = MT[mo] || MT.X; mouth.material.needsUpdate = true;

  // ---------- arms ----------
  root.updateMatrixWorld(true);
  // gravity: hanging hands are defined in a body-upright frame -> rotate into upper-local
  const grav = (h) => { E.set(-x.lean * .85, 0, -x.roll); return h.clone().applyEuler(E); };
  const hL = T.buzz ? S.hand[0].clone() : grav(S.hand[0]), hR0 = T.buzz ? S.hand[1].clone() : grav(S.hand[1]);
  if (T.buzz) { hL.x += vib * .012 * vibA; hR0.x += vib * .012 * vibA; }
  ik(arms[0], hL, T.buzz ? V(-.8, .1, -.3) : (T.drink > .2 ? V(-.9, .2, -.5) : V(-.6, -.3, -.4)));
  // drinking: put the can's rim on the mouth, tilt more each gulp
  const mw = mouth.getWorldPosition(V(0, 0, 0)); upper.worldToLocal(mw);
  const ang = (T.lift * 1.25 + .32 * T.gn + .08 * T.g) * (1 - T.pre);            // can tilt (rad from upright towards the face)
  const axis = V(-.18 * Math.sin(ang), Math.cos(ang), -Math.sin(ang)).normalize();
  const hD = mw.clone().addScaledVector(axis, -.1).add(V(.035, -.01, .03));
  const hR = hR0.clone().lerp(hD, T.drink);
  ik(arms[1], hR, T.buzz ? V(.8, .1, -.3) : V(.7, -.25, -.35));
  // can orientation in upper space -> local to forearm
  let cAxis = V(.05, 1, .15).normalize();
  if (T.buzz) cAxis = V(.35 + vib * .05, 1, -.1).normalize();
  else if (T.startle > .01) cAxis.lerp(V(.6, .7, .3).normalize(), T.startle).normalize();
  cAxis.lerp(axis, T.drink).normalize();
  Q.setFromUnitVectors(Y, cAxis); can.quaternion.copy(arms[1].lo.quaternion).invert().multiply(Q);
  // can gets a little crushed with every gulp
  const crush = .06 * T.gn + .05 * T.g; can.scale.set(canS0.x * (1 - crush), canS0.y * (1 + crush * .3), canS0.z * (1 - crush));
  can.visible = true;
  root.updateMatrixWorld(true);
  return { hyper: T.buzz > 0, jolt: q >= 1 && q < 1.3, gulp: T.g, drink: T.drink };
}
  return pose;
}
