// char zed — OWNER: ZEDRIG. Wraps zed_model.js (+ W04 knees) + zed_face.js (+ squeeze/droop). Look is FINAL, do not restyle.
// Contract: build(ctx) -> { root, pose(p, t), info, anchors, props, rig, face }. pose() is a pure function of (p, t).
//
// ============================== POSE API (p = plain object, every key optional) ==============================
// PLACEMENT  pos [x,y,z] m (point on the floor between the feet; lying poses keep the FEET at pos, head toward -z for
//            lie_back / +z for lie_front, -x for lie_side), rotY rad (Zed faces +z at 0).
// PRESETS    pose: 'stand'  or  { stand:.3, crawl:.7 } (weights, normalised)
//            or from:'stand', to:'kneel', and EITHER k (0..1, you ease it) OR t0 (start time s) + dur (s, default .6):
//            t0 mode = damped spring with overshoot (bounce, default .12) and overlapping action (hips lead, torso
//            +.04 s, arms +.06 s, head +.09 s, tuft follows through).
//   stand            idle breathing
//   strain_up        push up, arms tremble.  up 0..1 (progress), strainMode 'floor' (from the belly, knees down) | 'bed' (from the back, sits up)
//   knees_buckle     buckle 0..1 (depth), knees knock in, hands on thighs
//   stiff_fall       falls like a board around the feet. fallA rad 0..PI/2, fallDir -1 backwards (default) | +1 face down
//   lie_back, lie_front, lie_side (lieSide +1 | -1)
//   crawl            all fours, phase (cycles, default t*.8)
//   walk             P3 stride walk, planted feet: phase = distance_m / (info.walkStride * scale) (default t*1.0)
//   run              P3 stride run with planted feet: phase = distance_m / (info.runStride * scale) (default t*1.6)
//   kneel            upright on both knees
//   sit              bed edge, seatH m (default .45, height of the seat above pos)
//   climb_step       stepH m (default .18), stepLeg 'R'|'L', stepZ m (default .28)
//   hold_two_hands   prop held at chest with both hands (default prop pizza), trembles
//   drink_tilt       drink 0..1 (glass to mouth + tilt), default prop glass in right hand
//   jump             jumpH m (lift of the whole body; animate it), arms up in a V
//   rub_head         right hand rubs the side of the head (circles, on twos)
//   thumbs_up        lying on the back, right thumb up; armHang 0..1 lets the left arm hang down (off the bed edge)
//   flex             double biceps flex (both fists)
// FACE       eyes 'open'|'closed'|'half'|'tunnel'|'glazed'|'squeeze'|'wide'  (default per preset)
//            expr 'neutral'|'determined'|'pain'|'happy'|'skeptical'(left brow up)|'panic'
//            gaze [x,y] (-1..1), mouth 'X'|'S'|'O'|'W'|'L'|'talk'|'talk:<seed>' (auto lip flap on twos)
//            sweat 0..1, blush 0..1, blink true (auto blink every ~3 s when eyes open; false = off)
// GAGS       sag 0..1 (cheeks + lids hang, body squashed, tuft droops), dense 0..1 (wider + flatter, floor frame),
//            tremble 0..1 (deterministic 2-frame alternation; some presets bring their own), hit time|[times] (impact:
//            squash + rebound + tuft whip, pose on ones for .25 s), hitAmp (1)
// SCALE      scale (default 1) uniform scale of the whole character about pos (W06 shrink: Day1 .5, Day2 .25, Day7 1/128).
//            Hand/foot overrides stay in Zed's own (unscaled) floor frame. Scale fx.contactShadow with it yourself.
// EXTRA      ceilY world y of a ceiling: the tuft bends sideways to stay under it (R1)
//            lean rad (+ forward), look [yaw, pitch] rad added to the head, hipY m, ones true (whole pose on ones),
//            handL/handR override: { p:[x,y,z] m, f:'g'|'u'|'w', pole:[x,y,z], k:1 }  f: g = floor frame of pos/rotY,
//            u = chest (upper) local, w = relative to the chest origin in floor axes (gravity hang)
//            footL/footR override: { p:[x,y,z] m ankle, f:'g', plant 0..1, pitch, k }
//            thumb 0..1 thumbs-up hand shape on the right hand in any pose, fistL 0..1 left hand fist
// PROPS      droop 0..1.4 (pizza tip bends down like it is very heavy, default .85, wobbles on twos)
//            prop 'pizza'|'glass'|null, propHand 'R'|'L'|'both' (default: pizza both, glass R), glassFill 0..1 (.8),
//            can true (shows the old energy can, hidden by default)
// RETURNS    pose() returns { handL, handR, hold, mouth, head } world Vector3s (shared object, copy if you keep it).
//            anchors.{handL, handR, hold}: Object3Ds to parent your own props to (fist centre; hold = between both hands).
import buildModel from './zed_model.js'; import buildFace from './zed_face.js';
export default function build(ctx) {
const core = ctx.core; const { THREE, clamp, lerp, hash, V } = core; const PI = Math.PI, TAU = PI * 2;
const rig = buildModel(ctx); const face = buildFace(ctx, rig);

const { hips, upper, head, tuft, skull, arms, can, ik, legs, HR, T: TM, mesh, Y } = rig;
const { eyes, mouth, MT, expr } = face;
const MS = .85;
const TS = 1.55;                                     // R1: tuft scale (was 1; anim ref used 1.25)                                     // model scale (model units -> metres)

// ---------- hierarchy: root(pos, rotY) > sq(scale .85 * dense/sag, floor frame) > tilt(whole-body rotation) > body ----------
const body = rig.root; core.scene.remove(body); body.scale.setScalar(1);
const root = new THREE.Group(); const sq = new THREE.Group(); const tilt = new THREE.Group();
root.add(sq); sq.add(tilt); tilt.add(body); core.scene.add(root); sq.scale.setScalar(MS);
can.visible = false;
const HIP0 = hips.position.clone(), UP0 = upper.position.clone(), HEAD0 = head.position.clone();
const NECK = V(0, HEAD0.y - .37, HEAD0.z), NOFF = HEAD0.clone().sub(NECK);
const SOCK = legs.map(l => l.sock.clone()), ANKR = legs.map(l => l.sock.clone().add(V(0, -.6, 0).applyQuaternion(l.q0)));  // hips-local rest ankles
// extra hands: left fist (flex) and the thumb of the right fist (thumbs up)
const fistL = rig.gloveHand(-1, true); fistL.position.y = .24; fistL.scale.setScalar(1.15); arms[0].lo.add(fistL); fistL.visible = false;
const thumbR = arms[1].hand.children[arms[1].hand.children.length - 1], thumbR0 = { p: thumbR.position.clone(), r: thumbR.rotation.clone(), s: thumbR.scale.clone() };
const grips = arms.map(a => { const o = new THREE.Group(); o.position.set(0, .24 + .086, -.058); a.lo.add(o); return o; });   // fist centre (lo-space, like the can)
const hold = new THREE.Group(); upper.add(hold);

// ---------- props (toon, inked by the outline pass) ----------
const props = {};
{ // pizza slice: tip at +z, crust along x at z=0 (model units)
  const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-.12, 0); sh.lineTo(.12, 0); sh.lineTo(.008, .26); sh.quadraticCurveTo(0, .27, -.008, .26); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); geo.rotateX(PI / 2); geo.translate(0, .011, 0);
  mesh(geo, TM('#f2b33a'), [0, 0, 0], [1, 1, 1], g);                                                                 // dough
  const ch = new THREE.Shape(); ch.moveTo(-.105, .03); ch.lineTo(.105, .03); ch.lineTo(.008, .245); ch.lineTo(-.008, .245); ch.closePath();
  const cg = new THREE.ShapeGeometry(ch); cg.rotateX(PI / 2); mesh(cg, TM('#ffd75a', { side: THREE.DoubleSide }), [0, .026, 0], [1, 1, 1], g);   // cheese
  for (const [x, z] of [[-.05, .07], [.045, .08], [0, .15], [-.01, .045]]) mesh(new THREE.CylinderGeometry(.026, .026, .008, 16), TM('#c8302a'), [x, .032, z], [1, 1, 1], g);
  const cr = mesh(new THREE.CapsuleGeometry(.028, .22, 6, 12), TM('#c98a3c'), [0, .02, 0], [1, 1, 1], g); cr.rotation.z = PI / 2;   // crust
  mesh(new THREE.SphereGeometry(.018, 10, 8), TM('#ffd75a'), [.02, -.01, .2], [1, 1.6, 1], g);                                       // cheese drip
  g.visible = false; props.pizza = g;
  // R1 droop: bend the slice along its length (tip +z) toward local -y; base positions cached, re-bent when the value changes
  const bendG = [g.children[0].geometry, g.children[1].geometry].map(geo => ({ geo, b: geo.attributes.position.array.slice(), off: 0 }));
  bendG[1].off = .026;
  const kids = g.children.map(o => ({ o, p: o.position.clone(), r: o.rotation.clone() }));
  let last = -1;
  g.userData.droop = (d) => { d = Math.round(clamp(d, 0, 1.4) * 40) / 40; if (d === last) return; last = d;
    const k = Math.max(1e-4, d * 3.2), R = 1 / k;
    const bend = (y, z) => { if (z <= 0) return [y, z]; const ph = z / R, r = R + y; return [r * Math.cos(ph) - R, r * Math.sin(ph)]; };
    for (const { geo, b, off } of bendG) { const a = geo.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const [y, z] = bend(b[i + 1] + off, b[i + 2]); a[i + 1] = y - off; a[i + 2] = z; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }
    for (const { o, p: p0, r } of kids.slice(2)) { if (p0.z <= .01) continue; const [y, z] = bend(p0.y, p0.z); o.position.set(p0.x, y, z); o.rotation.set(r.x + p0.z / R, r.y, r.z); } };
}
{ // glass of water: axis +y, origin at the bottom centre
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.LatheGeometry([[.001, 0], [.05, 0], [.054, .01], [.06, .15], [.056, .15], [.05, .012], [.001, .012]].map(([r, y]) => new THREE.Vector2(r, y)), 28),
    TM('#bfeaff', { transparent: true, opacity: .7, side: THREE.DoubleSide })); gl.castShadow = true; g.add(gl);
  const rim = mesh(new THREE.TorusGeometry(.058, .004, 6, 28), TM('#ffffff'), [0, .15, 0], [1, 1, 1], g); rim.rotation.x = PI / 2;
  const water = mesh(new THREE.CylinderGeometry(.049, .047, 1, 24), TM('#3fa9ff', { transparent: true, opacity: .8 }), [0, .06, 0], [1, .1, 1], g); water.userData.outline = false;
  g.userData.water = water; g.visible = false; props.glass = g;
}

// ---------- maths helpers ----------
const A3 = (a) => V(a[0], a[1], a[2]);
const qz = (t, f = 12) => Math.floor(t * f + 1e-6) / f;
// P2: hand-driven k (0..1) gets ease-in/out with a little anticipation + overshoot; parts lag slightly (overlap). p.kLinear = off
const easeIOB = (x, lag = 0) => { x = Math.max(0, Math.min(1, (x - lag * 1.5) / (1 - lag * 1.5))); const c = 1.25 * 1.2; return x < .5 ? (Math.pow(2 * x, 2) * ((c + 1) * 2 * x - c)) / 2 : (Math.pow(2 * x - 2, 2) * ((c + 1) * (x * 2 - 2) + c) + 2) / 2; };
function springK(u, bounce = .12) {                 // step response 0 -> 1, peak (1 + bounce) at u = .5, settled ~1.2
  if (u <= 0) return 0; const lb = Math.log(Math.max(1e-3, bounce)), z = -lb / Math.sqrt(PI * PI + lb * lb);
  const wd = PI / .5, w = wd / Math.sqrt(1 - z * z), e = Math.exp(-z * w * u);
  return 1 - e * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u));
}
const tsign = (t) => (Math.floor(t * 12 + 1e-6) % 2 ? 1 : -1);                 // 2-frame alternation (24 fps frames)
const tamp = (t) => .75 + .5 * hash(Math.floor(t * 12 + 1e-6) * 1.37);

// ---------- presets: (p, t) -> channels (model units; 'g' = floor frame) ----------
// tilt {r:[x,y,z] rad, piv:[body point], at:[floor point]}, hip [dx,dy,dz], hipR, up [lean, twist, roll], str, head [pitch, yaw, roll]
// hands [L, R]: {f:'u'|'g'|'w'|'mouth', p, pole}, feet [L, R]: {f:'g'|'h', p, pole, plant, pitch}, tremble, face {eyes, expr, mouth, sweat}
const hang = (sx, y = -.08, z = .05) => ({ f: 'w', p: [sx * .29, y, z], pole: sx < 0 ? [-.6, -.3, -.4] : [.7, -.25, -.35] });
const planted = (sx, z = 0, x = 0, y = 0) => ({ f: 'g', p: [sx * .123 + x, .1 + y, z], pole: [sx * .12, 0, 1], plant: 1, pitch: 0 });
const legRest = (i, pitch = 0) => ({ f: 'h', p: ANKR[i].toArray(), pole: [0, 0, 1], plant: 0, pitch });
function base() {
  return { tilt: { r: [0, 0, 0], piv: [0, 0, 0], at: [0, 0, 0] }, hip: [0, 0, 0], hipR: [0, 0, 0], up: [0, 0, 0], str: 0, head: [0, 0, 0],
    hands: [hang(-1), hang(1)], feet: [planted(-1), planted(1)], tremble: 0, face: { eyes: 'open', expr: 'neutral', mouth: 'X', sweat: 0 } };
}
const RUN_D = 1.25, WALK_D = 1.0;   // P3: run cycle length (model units; metres = RUN_D * MS)
const LIE_BACK_Y = .36, LIE_FRONT_Y = .4;
// P3 gait (run / walk). Stride-based with planted feet: each foot's stance moves it back exactly at body speed (no skating).
// run: stance 36 % -> two flight phases, hips dip at mid-stance, heel kick; walk: stance 62 % (double support), hips crest mid-stance.
function gait(p, t, walk) { const c = base(), D = walk ? WALK_D : RUN_D, ph = p.phase ?? t * (walk ? 1.0 : 1.6), st = walk ? .62 : .36, a = st * D / 2;   // stance sweep 2a over st of a cycle == body travel D per cycle (no skating)
  const lift = walk ? .1 : .3, kick = walk ? .03 : .14;
  const foot = (u) => { u = ((u % 1) + 1) % 1; if (u < st) { const k = u / st; return { z: a - 2 * a * k, y: 0, plant: 1, pitch: walk ? -.1 + .3 * k : -.12 + .45 * k, sk: k }; }
    const v = (u - st) / (1 - st), e = v * v * (3 - 2 * v); return { z: -a + 2 * a * e - kick * Math.sin(PI * Math.min(1, v * 1.7)), y: lift * Math.sin(PI * Math.pow(v, .75)), plant: 0, pitch: (walk ? .35 : .7) * Math.sin(PI * v), sk: -1 }; };
  const f = [foot(ph), foot(ph + .5)], u0 = ((ph % 1) + 1) % 1, sk = Math.max(f[0].sk, f[1].sk);
  let bob;
  if (walk) { const k0 = f[0].sk >= 0 && f[1].sk < 0 ? f[0].sk : f[1].sk >= 0 && f[0].sk < 0 ? f[1].sk : -1;   // single support progress
    bob = k0 >= 0 ? .02 * Math.sin(PI * Math.min(1, Math.max(0, (k0 * st - (st - .5)) / (1 - st)))) - .015 : -.015; }
  else { const fl = u0 >= st && u0 < .5 ? (u0 - st) / (.5 - st) : u0 >= .5 + st ? (u0 - .5 - st) / (.5 - st) : -1;
    bob = sk >= 0 ? -.055 * Math.sin(PI * sk) - .02 : .03 * Math.sin(PI * Math.max(0, fl)) - .02; }
  c.feet = [-1, 1].map((sx, i) => ({ f: 'g', p: [sx * .12, .1 + f[i].y, f[i].z], pole: [sx * .1, 0, 1], plant: f[i].plant, pitch: f[i].pitch }));
  const s0 = f[0].z / a;   // +1 left foot forward .. -1 back
  c.hip = [0, bob, walk ? .01 : .03]; c.hipR = [0, -(walk ? .07 : .12) * s0, 0];
  c.up = walk ? [.06, .07 * s0, 0] : [.34 + .03 * Math.abs(s0), .18 * s0, 0]; c.head = walk ? [-.04, -.06 * s0, 0] : [-.3, -.14 * s0, 0]; c.str = -.01;
  c.hands = walk ? [-1, 1].map((sx, i) => { const s = i ? s0 : -s0; return { f: 'w', p: [sx * .29, -.1 + .03 * Math.max(0, s), .05 + .16 * s], pole: sx < 0 ? [-.6, -.3, -.4] : [.7, -.25, -.35] }; })
    : [-1, 1].map((sx, i) => { const s = i ? s0 : -s0; return { f: 'u', p: [sx * .28, -.04 + .16 * Math.max(0, s), .12 + .3 * s], pole: [sx * .5, -.3, -1] }; });
  c.face = { eyes: 'open', expr: walk ? 'neutral' : 'determined', mouth: walk ? 'X' : 'S', sweat: 0 }; return c; }
const P = {
  stand(p, t) { const c = base(), b = Math.sin(TAU * t / 2.4);
    c.up = [.03 + .012 * b, 0, 0]; c.str = .012 * b; c.hip = [0, -.004 * b, 0]; c.head = [-.02 - .01 * b, 0, 0]; return c; },
  strain_up(p, t) { const c = base(), u = clamp(p.up ?? .5), e = u * u * (3 - 2 * u); c.tremble = .7;
    if ((p.strainMode || 'floor') === 'bed') {        // on the back, sits up, hands push behind
      const a = lerp(-PI / 2, -.38, e);
      c.tilt = { r: [a, 0, 0], piv: [0, .7, 0], at: [0, lerp(LIE_BACK_Y, .28, e), -.7] };
      c.up = [lerp(.35, .15, e), 0, 0]; c.head = [lerp(.5, .05, e), 0, 0];
      c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * .32, lerp(.2, .1, e), lerp(-.75, -.9, e)], pole: [sx * .5, -.2, -1] }));
      c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .13, .08, 0], pole: [sx * .1, 0, 1], plant: 0, pitch: .3 }));
      c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: .5 };
    } else {                                          // from the belly: arms straighten, knees stay on the floor
      const a = lerp(PI / 2 - .05, .95, e);
      c.tilt = { r: [a, 0, 0], piv: [0, .4, 0], at: [0, .1, .42] };
      c.up = [lerp(-.05, .25, e), 0, 0]; c.head = [lerp(-.7, -.75, e), 0, 0];
      c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * .36, .08, 1.0], pole: [sx * .9, .3, -.2] }));
      c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .13, .09, .05], pole: [sx * .1, -1, .2], plant: 0, pitch: .9 }));
      c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: .6 };
    }
    return c; },
  knees_buckle(p, t) { const c = base(), b = clamp(p.buckle ?? 1);
    c.hip = [0, -.2 * b, -.04 * b]; c.hipR = [.25 * b, 0, 0]; c.up = [.32 * b, 0, 0]; c.head = [-.15 * b, 0, 0]; c.str = -.05 * b; c.tremble = .5;
    c.feet = [planted(-1, .02, -.02), planted(1, .02, .02)]; c.feet[0].pole = [.55, 0, 1]; c.feet[1].pole = [-.55, 0, 1];
    c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * .17, .56 - .12 * b, .26 * b + .05], pole: [sx * .8, -.2, -.4] }));
    c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: .4 }; return c; },
  stiff_fall(p, t) { const c = base(), a = clamp(p.fallA ?? 0, 0, PI / 2), d = p.fallDir ?? -1, k = a / (PI / 2);
    const pz = d < 0 ? -.08 : .14;
    c.tilt = { r: [d * a, 0, 0], piv: [0, 0, pz], at: [0, (d < 0 ? LIE_BACK_Y : LIE_FRONT_Y) * Math.pow(k, 4), pz] };
    c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .3, -.04, .02], pole: [sx, 0, -.3] }));
    c.feet = [legRest(0), legRest(1)]; c.head = [d * -.1 * k, 0, 0];
    if (k > .99) c.str = .01 * Math.sin(TAU * t / 3);   // P8: idle breathing once flat
    c.face = { eyes: 'wide', expr: 'panic', mouth: 'O', sweat: .3 }; return c; },
  lie_back(p, t) { const c = base(), b = Math.sin(TAU * t / 3);
    c.tilt = { r: [-PI / 2, 0, 0], piv: [0, 0, 0], at: [0, LIE_BACK_Y, 0] }; c.head = [.05, 0, 0]; c.up = [.08, 0, 0]; c.str = .01 * b;
    c.hands = [hang(-1, -.15, .12), hang(1, -.15, .12)]; c.hands.forEach(h => h.p[0] *= 1.15);
    c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .15, .12, -.02], pole: [sx * .2, 1, .2], plant: 0, pitch: .25 }));
    c.face = { eyes: 'half', expr: 'neutral', mouth: 'X', sweat: 0 }; return c; },
  lie_front(p, t) { const c = base();
    c.tilt = { r: [PI / 2 + .06, 0, 0], piv: [0, 0, 0], at: [0, LIE_FRONT_Y, .04] }; c.head = [-.2, .95, -.15]; c.up = [-.05, 0, 0];
    c.hands = [hang(-1, -.15, .05), hang(1, -.15, .05)]; c.hands.forEach(h => h.p[0] *= 1.2);
    c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .15, .12, 0], pole: [sx * .2, -1, .2], plant: 0, pitch: 1.2 }));
    c.face = { eyes: 'closed', expr: 'pain', mouth: 'X', sweat: 0 }; return c; },
  lie_side(p, t) { const c = base(), s = p.lieSide ?? 1;
    c.tilt = { r: [0, 0, -s * PI / 2], piv: [0, 0, 0], at: [0, .38, 0] }; c.head = [.05, 0, s * .15]; c.up = [.15, 0, 0];
    c.hands = [hang(-1, -.12, .15), hang(1, -.12, .15)]; c.feet = [legRest(0, .3), legRest(1, .3)];
    c.face = { eyes: 'half', expr: 'neutral', mouth: 'X', sweat: 0 }; return c; },
  crawl(p, t) { const c = base(), ph = (p.phase ?? t * .8) * TAU;
    c.tilt = { r: [PI / 2 - .32, 0, 0], piv: [0, .7, 0], at: [0, .46, 0] };
    c.up = [-.12, .06 * Math.sin(ph), .05 * Math.sin(ph)]; c.head = [-.95, -.06 * Math.sin(ph), 0]; c.hipR = [0, 0, -.05 * Math.sin(ph)];
    // R3: planted gait: phase = distance/.42, so in stance (first half of each limb cycle) the limb moves back exactly as far as the
    // body moves forward (.21 per half cycle) -> hands and knees stay put on the ground; swing half lifts and carries it forward.
    const gait = (off, lift) => { const u = (((ph / TAU + off) % 1) + 1) % 1; if (u < .5) return [.105 - .21 * (u / .5), 0, 1];
      const v = (u - .5) / .5, e = v * v * (3 - 2 * v); return [-.105 + .21 * e, lift * Math.sin(PI * v), 0]; };
    c.hands = [-1, 1].map((sx, i) => { const [z, y] = gait(i * .5, .07); return { f: 'g', p: [sx * .3, .08 + y, .78 + z], pole: [sx * .7, .4, -.6] }; });
    c.feet = [-1, 1].map((sx, i) => { const [z, y, pl] = gait(i * .5 + .5, .03); return { f: 'g', p: [sx * .14, .09 + y, -.33 + z], pole: [0, -1, .25], plant: pl, pitch: .5 }; });
    c.face = { eyes: 'open', expr: 'determined', mouth: 'S', sweat: .3 }; return c; },
  // P3 run: stride-based, planted feet. phase = distance_m / (info.runStride * scale) (cycles); default t * 1.6.
  // Each foot: stance 36 % of the cycle (moves back exactly at body speed -> no skating), then swing (heel kick, knee lift).
  // Two flight phases per cycle (both feet up, hips rise); hips dip at mid-stance; arms counter-swing, shoulders counter-twist.
  run(p, t) { return gait(p, t, false); },
  walk(p, t) { return gait(p, t, true); },
  kneel(p, t) { const c = base(), b = Math.sin(TAU * t / 2);
    c.hip = [0, -.3, -.02]; c.up = [.06 + .01 * b, 0, 0]; c.str = .01 * b;
    c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .13, .1, -.34], pole: [sx * .1, 0, 1], plant: 0, pitch: 1.0 }));
    c.hands = [hang(-1, -.05, .1), hang(1, -.05, .1)];
    c.face = { eyes: 'half', expr: 'pain', mouth: 'X', sweat: .2 }; return c; },
  sit(p, t) { const c = base(), sh = (p.seatH ?? .45) / MS, b = Math.sin(TAU * t / 2.6);
    c.hip = [0, sh + .06 - .7, -.06]; c.hipR = [-.12, 0, 0]; c.up = [.22 + .01 * b, 0, 0]; c.head = [-.1, 0, 0]; c.str = .01 * b;
    c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .15, .1, .28], pole: [sx * .15, .3, 1], plant: 1, pitch: 0 }));
    c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * .3, sh + .07, .1], pole: [sx * .7, -.2, -.3] }));
    c.face = { eyes: 'half', expr: 'neutral', mouth: 'X', sweat: 0 }; return c; },
  climb_step(p, t) { const c = base(), h = (p.stepH ?? .18) / MS, z = (p.stepZ ?? .28) / MS, R = (p.stepLeg || 'R') === 'R', i = R ? 1 : 0, sx = R ? 1 : -1;
    c.hip = [sx * .02, -.07 + h * .35, .1]; c.hipR = [.12, sx * -.08, 0]; c.up = [.32, sx * .06, 0]; c.head = [-.22, 0, 0]; c.tremble = .35;
    c.feet[i] = { f: 'g', p: [sx * .14, .1 + h, z], pole: [sx * .15, 0, 1], plant: 1, pitch: 0 };
    c.feet[1 - i] = planted(-sx, -.12);
    c.hands[i] = { f: 'g', p: [sx * .42, .95 + h * .8, .42], pole: [sx * .8, -.4, -.2] };
    c.hands[1 - i] = { f: 'g', p: [-sx * .16, .52 + h * .3, z * .55 + .12], pole: [-sx * .8, -.2, -.3] };
    c.face = { eyes: 'half', expr: 'pain', mouth: 'W', sweat: .7 }; return c; },
  hold_two_hands(p, t) { const c = base(); c.tremble = .65; c.up = [-.06, 0, 0]; c.head = [.1, 0, 0]; c.str = -.02; c.hip = [0, -.03, -.01];
    c.feet = [planted(-1, 0, -.02), planted(1, 0, .02)];
    c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .13, .2, .33], pole: [sx * .9, -.6, -.2] }));
    c.face = { eyes: 'open', expr: 'determined', mouth: 'W', sweat: .5 }; return c; },
  drink_tilt(p, t) { const c = P.stand(p, t), d = clamp(p.drink ?? 1);
    c.head = [-.45 * d, 0, -.04 * d]; c.up = [-.1 * d, 0, -.03 * d];
    c.hands[0] = { f: 'u', p: [-.3, .02, .12], pole: [-.9, .2, -.5] }; c.hands[1] = { f: 'mouth', p: [0, 0, 0], pole: [.7, -.25, -.35], drink: d };
    c.face = { eyes: d > .5 ? 'closed' : 'open', expr: 'neutral', mouth: 'O', sweat: 0 }; return c; },
  jump(p, t) { const c = base(), h = (p.jumpH ?? 0) / MS;
    c.tilt = { r: [-.05, 0, 0], piv: [0, 0, 0], at: [0, h, 0] }; c.str = .07; c.up = [-.1, 0, 0]; c.head = [-.2, 0, 0];
    c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .56, .82, .12], pole: [sx, -.3, -.2] }));
    c.feet = [0, 1].map(i => ({ f: 'h', p: [ANKR[i].x * 1.1, ANKR[i].y + .14, -.1], pole: [0, 0, 1], plant: 0, pitch: .7 }));
    c.face = { eyes: 'open', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
  rub_head(p, t) { const c = P.stand(p, t), a = TAU * 2.5 * t;
    c.head = [.05, -.12, -.22]; c.up = [.05, -.05, -.06];
    c.hands[1] = { f: 'u', p: [.36 + .02 * Math.cos(a), .9 + .03 * Math.sin(a), 0], pole: [1, -.4, .3] };
    c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: 0 }; return c; },
  thumbs_up(p, t) { const c = P.lie_back(p, t), hg = clamp(p.armHang ?? 0);
    c.hands[1] = { f: 'u', p: [.22, .3, .42], pole: [1, -.4, 0], thumb: 1 };
    if (hg > 0) c.hands[0] = { f: 'w', p: [-.42, -.1 - .42 * hg, .1], pole: [-1, 0, -.3] };
    c.face = { eyes: 'open', expr: 'happy', mouth: 'S', sweat: 0 }; return c; },
  flex(p, t) { const c = P.stand(p, t); c.up = [-.08, 0, 0]; c.str = .05; c.head = [-.08, 0, 0];
    c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .5, .66, .06], pole: [sx * .5, -1, -.4], fist: 1 }));
    c.face = { eyes: 'open', expr: 'determined', mouth: 'L', sweat: 0 }; return c; },
};

// ---------- weights per body part ----------
const PARTS = { body: 0, torso: .04, arms: .06, head: .09 };
function weights(p, t, part) {
  if (p.from || p.to) {
    const a = p.from || 'stand', b = p.to || a; let k;
    if (p.k != null) k = p.kLinear ? p.k : easeIOB(p.k, PARTS[part]); else if (p.t0 != null) k = springK((t - p.t0 - PARTS[part]) / (p.dur || .6), p.bounce ?? .12); else k = 1;
    return a === b ? [[a, 1]] : [[a, 1 - k], [b, k]];
  }
  const ps = p.pose || 'stand';
  if (typeof ps === 'string') return [[ps, 1]];
  const e = Object.entries(ps).filter(([k, w]) => P[k] && w), s = e.reduce((a, [, w]) => a + w, 0) || 1;
  return e.length ? e.map(([k, w]) => [k, w / s]) : [['stand', 1]];
}
const mix = (W, get) => { let r = null; for (const [c, w] of W) { const v = get(c); if (typeof v === 'number') r = (r || 0) + v * w; else { r = r || v.map(() => 0); v.forEach((x, i) => r[i] += x * w); } } return r; };

// ---------- sag: jowls on skull + face shell + mouth (same deformation => the face stays on the head) ----------
const sagGeos = [skull.geometry, face.shell.geometry, mouth.geometry].map(g => ({ g, b: Float32Array.from(g.attributes.position.array) }));
let sagLast = -1;   // memo only (output depends on sag alone)
function applySag(s) {
  s = Math.round(s * 50) / 50; if (s === sagLast) return; sagLast = s;
  for (const { g, b } of sagGeos) { const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { const x = b[i], y = b[i + 1], z = b[i + 2], yn = y / HR[1];
      const w = Math.pow(clamp((.15 - yn) / 1.1), 1.4), up = clamp((yn - .1) / .9);
      a[i] = x * (1 + .2 * s * w); a[i + 1] = y - s * (.07 * w + .025 * up) * HR[1] * 2; a[i + 2] = z * (1 + .06 * s * w); }
    g.attributes.position.needsUpdate = true; if (g === skull.geometry) g.computeVertexNormals(); g.computeBoundingSphere(); }
}

// ---------- face ----------
const EXPR = {   // bh brow height, ba brow angle (+ sad/inner up, - angry), tilt lid slant (+ grumpy), eo eye open
  neutral: { bh: 0, ba: .05, tilt: null, eo: 1 }, determined: { bh: -.035, ba: -.42, tilt: .3, eo: .86 }, pain: { bh: .02, ba: .45, tilt: -.25, eo: .8 },
  happy: { bh: .045, ba: .12, tilt: null, eo: 1, blush: .6 }, skeptical: { bh: 0, ba: -.15, tilt: .2, eo: .78 }, panic: { bh: .07, ba: .35, tilt: null, eo: 1.3, sweat: .7 } };
const MOUTHS = ['X', 'O', 'W', 'S', 'O', 'X', 'L', 'O'];
function setFace(p, t, F, sag) {
  const xn = p.expr || F.expr, ex = EXPR[xn] || EXPR.neutral, ey = p.eyes || F.eyes, sk = xn === 'skeptical';
  let eo = ex.eo, closed = false, irs = 1, glaze = 0, squeeze = 0;
  if (ey === 'closed') closed = true; else if (ey === 'squeeze') { closed = true; squeeze = 1; }
  else if (ey === 'half') eo = Math.min(eo, .55); else if (ey === 'wide') eo = 1.3; else if (ey === 'tunnel' || ey === 'glazed') { eo = .74; irs = .72; glaze = 1; }
  if (!closed && p.blink !== false && ey !== 'wide' && ((p.blinkT ?? t) + 1.3) % 3.1 < 1 / 12) closed = true;   // P8: blinkT = real time (giants' slowed t made blinks ~every 25-50 s)   // one twos-frame blink
  eo = Math.min(eo, 1 - .4 * sag);
  const gz = p.gaze || [0, 0];
  eyes.forEach((e) => {
    const up = sk && e.sx < 0;
    e.eg.visible = !closed; e.lid.visible = closed; e.eg.scale.set(1, closed ? .06 : eo * (sk ? (up ? 1.12 : .82) : 1), 1);
    e.iris.position.set(clamp(gz[0], -1, 1) * .03 + glaze * e.sx * .012, clamp(gz[1], -1, 1) * .025 - glaze * .006, 0); e.iris.scale.set(irs, irs, 1);
    e.brow.position.set(0, .17 + ex.bh - .035 * sag + (sk ? (up ? .065 : -.02) : 0), 0);
    e.brow.rotation.z = -e.sx * (ex.ba + .25 * sag + (sk ? (up ? .45 : -.2) : 0)); e.brow.scale.x = 1;
    e.lidTilt = sag > .05 ? -.3 * sag + (ex.tilt || 0) * (1 - sag) : sk ? (up ? -.1 : .35) : ex.tilt == null ? undefined : ex.tilt;
  });
  let mk = p.mouth || F.mouth;
  if (typeof mk === 'string' && mk.startsWith('talk')) { const seed = +(mk.split(':')[1] || 0); mk = MOUTHS[Math.floor(hash(Math.floor(t * 12 + 1e-6) * .731 + seed) * MOUTHS.length)]; }
  mouth.material.map = MT[mk] || MT.X;
  { // P3: live voice amplitude (vo_env.json) stretches the mouth patch open/closed while Zed speaks (shape = viseme texture)
    const a = CUE && p.mouth !== 'X' && mk !== 'X' && p.lipAmp !== false ? CUE.amp(t, 'zed') : -1, sy = a >= 0 ? .78 + .62 * Math.min(1, a) : 1;
    if (MCY == null) { mouth.geometry.computeBoundingBox(); MCY = (mouth.geometry.boundingBox.min.y + mouth.geometry.boundingBox.max.y) / 2; }
    mouth.scale.set(1 + .08 * Math.max(0, a), sy, 1); mouth.position.y = MCY * (1 - sy); }
  Object.assign(expr, { tired: (ey === 'half' || sag > .3) && !closed ? 1 : 0, shock: (ey === 'wide' || xn === 'panic') && !closed ? 1 : 0, crazy: p.crazy ?? 0,
    sweat: p.sweat ?? Math.max(F.sweat || 0, ex.sweat || 0), veins: glaze ? .95 : .45, bags: Math.min(1, .85 + .15 * sag), blush: p.blush ?? (ex.blush || 0),
    shake: Math.floor(t * 12 + 1e-6), squeeze, droop: sag, sweatY: (Math.floor(t * 12 + 1e-6) / 12 * .55) % 1 });   // R2: sweat runs down
}

// ---------- IK helpers ----------
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), DOWN = V(0, -1, 0);
function legIK(L, S, A, pole) {
  const d0 = A.clone().sub(S), u = d0.clone().normalize(), Lt = L.l1 + L.l2; let d = d0.length(), s = 1;
  if (d > Lt * .999) { s = Math.min(d / (Lt * .999), 1.07); d = Math.min(d, Lt * .999 * s); }
  const l1 = L.l1 * s, l2 = L.l2 * s, ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const perp = pole.clone().addScaledVector(u, -pole.dot(u)); if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1); perp.normalize();
  const K = S.clone().addScaledVector(u, l1 * ca).addScaledVector(perp, l1 * sa), E = S.clone().addScaledVector(u, d);
  L.th.position.copy(S); L.th.quaternion.setFromUnitVectors(DOWN, K.clone().sub(S).normalize()); L.th.scale.set(1, s, 1);
  L.sh.position.copy(K); L.sh.quaternion.setFromUnitVectors(DOWN, E.clone().sub(K).normalize()); L.sh.scale.set(1, s, 1);
  return E;
}
const hitsOf = (p) => p.hit == null ? [] : [].concat(p.hit);
function hitResp(p, t) { let sq = 0, whip = 0;   // impact squash (+ rebound stretch) and tuft whip
  for (const h of hitsOf(p)) { const d = t - h; if (d < 0 || d > 1.2) continue; const e = Math.exp(-d * 7);
    sq += (p.hitAmp ?? 1) * -.2 * e * Math.cos(d * 24); whip += (p.hitAmp ?? 1) * e * Math.sin(d * 20 + .6); }
  return { sq, whip }; }

// ---------- pose ----------
const out = { handL: V(0, 0, 0), handR: V(0, 0, 0), hold: V(0, 0, 0), mouth: V(0, 0, 0), head: V(0, 0, 0) };
function pose(p = {}, t = 0) {
  root.visible = true;
  const onesNow = p.ones || hitsOf(p).some(h => t >= h && t < h + .25);
  const q = qz(t, onesNow ? 24 : 12);
  const Wb = weights(p, q, 'body'), Wt = weights(p, q, 'torso'), Wa = weights(p, q, 'arms'), Wh = weights(p, q, 'head');
  const C = {}; for (const W of [Wb, Wt, Wa, Wh]) for (const [n] of W) if (!C[n]) { if (!P[n]) throw new Error('zed: unknown pose ' + n); C[n] = P[n](p, q); }
  const dom = [...Wb].sort((a, b) => b[1] - a[1])[0][0];
  const sag = clamp(p.sag ?? 0), dense = clamp(p.dense ?? 0, -.3, 1), tr = clamp(p.tremble ?? mix(Wt, c => C[c].tremble));
  const ts = tsign(t) * tamp(t) * tr, H = hitResp(p, q);
  // ---- placement + floor-frame squash
  root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(0, p.rotY || 0, 0); root.scale.setScalar(p.scale ?? 1);   // W06: uniform body scale (shrink)
  sq.scale.set(MS * (1 + .38 * dense + .05 * sag), MS * (1 - .42 * dense - .1 * sag), MS * (1 + .38 * dense + .05 * sag));
  // ---- whole-body tilt: blend rotation + resulting offset (each preset keeps its pivot on its floor point)
  const tr3 = mix(Wb, c => C[c].tilt.r), toff = mix(Wb, c => { const T = C[c].tilt, pv = A3(T.piv).applyEuler(new THREE.Euler(...T.r)); return [T.at[0] - pv.x, T.at[1] - pv.y, T.at[2] - pv.z]; });
  tilt.rotation.set(...tr3); tilt.position.set(...toff);
  // ---- hips / torso / head
  const hp = mix(Wb, c => C[c].hip), hr = mix(Wb, c => C[c].hipR);
  hips.position.set(HIP0.x + hp[0] + ts * .004, HIP0.y + hp[1] + (p.hipY || 0) / MS + H.sq * .25, HIP0.z + hp[2]); hips.rotation.set(...hr);
  const up = mix(Wt, c => C[c].up), str = mix(Wt, c => C[c].str) - .1 * sag + H.sq;
  upper.position.copy(UP0); upper.rotation.set(up[0] + (p.lean || 0) - H.sq * .4, up[1], up[2] + ts * .012);
  const us = clamp(str, -.25, .3), usx = 1 / Math.sqrt(1 + us); upper.scale.set(usx, 1 + us, usx);
  const hd = mix(Wh, c => C[c].head), lk = p.look || [0, 0];
  const hx = hd[0] + lk[1] + .12 * sag - H.sq * .8, hy = hd[1] + lk[0], hz = hd[2] + ts * .02;
  head.rotation.set(hx, hy, hz); head.position.copy(NECK).add(NOFF.clone().applyEuler(head.rotation));
  const hk = clamp(.3 * str - .06 * sag, -.15, .2), hs = 1 / Math.sqrt(1 + hk);
  head.scale.set(hs * (1 + .05 * sag) / upper.scale.x, (1 + hk) / upper.scale.y, hs / upper.scale.z);
  applySag(sag);
  // ---- tuft: follow-through on head pitch/roll (pose 1/12 s earlier), impact whip, sag droop
  const pq = q - 1 / 12, pc = {}, PC = (n) => pc[n] || (pc[n] = P[n](p, pq));
  const ph = mix(weights(p, pq, 'head'), c => PC(c).head), pt = mix(weights(p, pq, 'body'), c => PC(c).tilt.r);
  const dP = (hx + tr3[0]) - (ph[0] + pt[0]), dR = (hz + tr3[2]) - (ph[2] + pt[2]);
  // R1: tuft is BIG (zedref: ~.6 head height) and never droops out of sight: sag only tips it a little.
  tuft.rotation.set(clamp(-dP * 1.4 + .3 * H.whip + .15 * sag, -.7, .7), 0, clamp(-dR * 1.4 + .12 * H.whip - .4 * sag, -.7, .7));
  { head.updateWorldMatrix(true, false); const U = V(0, 1, 0).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert());
    // R1: lying -> tuft stands up out of the pillow and leans over the forehead (toward the feet), so headboards/pillows never hide it
    { const w = .55 + .45 * clamp((.95 - U.y) / .35); tuft.rotation.x += w * clamp(Math.atan2(U.z, U.y - .5 * Math.abs(U.z)), -2.1, 2.1); tuft.rotation.z += w * clamp(Math.atan2(-U.x, U.y - .5 * Math.abs(U.x)), -2.1, 2.1); } }
  const tsp = clamp(Math.abs(dP) * .6, 0, .25); tuft.scale.set(TS / Math.sqrt(1 + tsp) / (1 + .38 * dense), TS * (1 + tsp) * (1 - .08 * sag) / (1 - .42 * dense), TS * .85 / (1 + .38 * dense));   // R1: undo the dense squash on the tuft
  if (p.ceilY != null) { tuft.updateWorldMatrix(true, false); const b = tuft.getWorldPosition(V(0, 0, 0)), tp = tuft.localToWorld(V(-.1, .44, 0)), L = tp.distanceTo(b), room = p.ceilY - .04 - b.y;
    if (tp.y > p.ceilY - .04 && L > 1e-3) { const dl = Math.acos(clamp(room / L, -1, 1)) - Math.acos(clamp((tp.y - b.y) / L, -1, 1)), z0 = tuft.rotation.z;
      const tipY = (a) => { tuft.rotation.z = z0 + a; tuft.updateWorldMatrix(false, false); return tuft.localToWorld(V(-.1, .44, 0)).y; };
      tuft.rotation.z = z0 + (tipY(-dl) <= tipY(dl) ? -dl : dl); tuft.updateWorldMatrix(false, false); } }   // R1: tuft bends under a low ceiling (p.ceilY)
  tilt.updateMatrix(); body.updateMatrix(); hips.updateMatrix(); upper.updateMatrix(); head.updateMatrix();
  // floor frame (sq-local, model units) -> hips-local / upper-local
  const Mh = new THREE.Matrix4().multiplyMatrices(tilt.matrix, body.matrix).multiply(hips.matrix), Mhi = Mh.clone().invert();
  const Mu = Mh.clone().multiply(upper.matrix), Mui = Mu.clone().invert();
  const Qh = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(Mh));
  // ---- legs
  const fo = [p.footL, p.footR];
  legs.forEach((L, i) => {
    const A = V(0, 0, 0), pole = V(0, 0, 0); let plant = 0, pitch = 0;
    const add = (f, w) => { const tg = A3(f.p); if (f.f === 'g') tg.applyMatrix4(Mhi); A.addScaledVector(tg, w); pole.addScaledVector(A3(f.pole), w); plant += (f.plant ?? 0) * w; pitch += (f.pitch ?? 0) * w; };
    for (const [c, w] of Wb) add(C[c].feet[i], w);
    if (fo[i]) { const k = fo[i].k ?? 1; A.multiplyScalar(1 - k); pole.multiplyScalar(1 - k); plant *= 1 - k; pitch *= 1 - k;
      add({ f: 'g', p: fo[i].p.map(v => v / MS), pole: fo[i].pole || [0, 0, 1], plant: fo[i].plant ?? 1, pitch: fo[i].pitch ?? 0 }, k); }
    const E = legIK(L, SOCK[i], A, pole.lengthSq() > 1e-6 ? pole : V(0, 0, 1));
    L.foot.position.copy(E);
    const qf = L.sh.quaternion.clone().multiply(_q.setFromAxisAngle(V(1, 0, 0), pitch));
    const qp = Qh.clone().invert().multiply(L.q0);
    L.foot.quaternion.copy(qf).slerp(qp, clamp(plant));
  });
  // ---- arms
  const ho = [p.handL, p.handR]; let drinkK = 0, thumbK = clamp(p.thumb ?? 0), fistK = clamp(p.fistL ?? 0);
  const uo = V(0, 0, 0).applyMatrix4(Mu);   // chest origin in the floor frame
  mouth.updateMatrix(); const mU = V(0, 0, 0).applyMatrix4(mouth.matrix).applyMatrix4(head.matrix);   // mouth centre, upper-local
  const glassAxis = (d) => { const a = d * 1.4; return V(-.1 * Math.sin(a), Math.cos(a), -Math.sin(a)).normalize(); };
  const toU = (f) => { const v = A3(f.p); if (f.f === 'g') return v.applyMatrix4(Mui); if (f.f === 'w') return v.add(uo).applyMatrix4(Mui);
    if (f.f === 'mouth') { const ax = glassAxis(f.drink); return mU.clone().addScaledVector(ax, -.3).add(V(.05, -.04, .16)); } return v; };
  const HT = arms.map((a, i) => {
    const tg = V(0, 0, 0), pole = V(0, 0, 0);
    for (const [c, w] of Wa) { const f = C[c].hands[i]; tg.addScaledVector(toU(f), w); pole.addScaledVector(A3(f.pole), w);
      if (f.drink != null) drinkK += f.drink * w; if (i === 1 && f.thumb) thumbK = Math.max(thumbK, f.thumb * w); if (f.fist) fistK = Math.max(fistK, f.fist * w); }
    if (ho[i]) { const k = ho[i].k ?? 1, f = { f: ho[i].f || 'g', p: ho[i].p.map(v => v / MS) };
      tg.multiplyScalar(1 - k).addScaledVector(toU(f), k); if (ho[i].pole) pole.multiplyScalar(1 - k).addScaledVector(A3(ho[i].pole), k); }
    tg.x += ts * .03 * (i ? 1 : -1); tg.y += ts * .024; tg.z -= ts * .012;   // R2: clearly visible hand/arm tremble under load
    a.stretch = p.stretch ?? 1; ik(a, tg, pole); return tg;
  });
  // hand shapes
  arms[0].hand.visible = fistK < .5; fistL.visible = fistK >= .5;
  arms[1].hand.rotation.set(0, 0, 0);
  if (thumbK > .5) {   // thumb sticks out along hand +x, then twist the hand so the thumb points up (floor frame)
    thumbR.position.set(.05, .1, -.03); thumbR.rotation.set(0, 0, -PI / 2 + .25); thumbR.scale.set(1.15, 1.35, 1.15);
    root.updateMatrixWorld(true); const qw = arms[1].lo.getWorldQuaternion(new THREE.Quaternion()).invert(), upW = V(0, 1, 0).applyQuaternion(root.getWorldQuaternion(_q2)).applyQuaternion(qw);
    arms[1].hand.rotation.y = Math.atan2(-upW.z, upW.x);
  } else { thumbR.position.copy(thumbR0.p); thumbR.rotation.copy(thumbR0.r); thumbR.scale.copy(thumbR0.s); }
  // ---- props
  const pr = p.prop !== undefined ? p.prop : (dom === 'hold_two_hands' ? 'pizza' : dom === 'drink_tilt' ? 'glass' : null);
  props.pizza.visible = props.glass.visible = false; can.visible = !!p.can;
  hold.position.copy(HT[0]).add(HT[1]).multiplyScalar(.5).add(V(0, .06, .05)); hold.rotation.set(-.35, 0, 0);
  if (pr) {
    const o = props[pr], side = p.propHand || (pr === 'pizza' ? 'both' : 'R');
    const par = side === 'both' ? hold : grips[side === 'L' ? 0 : 1];
    if (o.parent !== par) par.add(o); o.visible = true; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
    if (pr === 'pizza') { o.userData.droop((p.droop ?? .85) * (1 + .1 * Math.sin(q * 15))); o.scale.setScalar(1.6); if (side === 'both') { o.position.set(0, -.02, -.02); o.rotation.set(-.95, 0, 0); } else o.rotation.set(-PI / 2, 0, 0); }
    if (pr === 'glass') { const fill = clamp(p.glassFill ?? .8), w = o.userData.water; w.scale.y = Math.max(.001, .13 * fill); w.position.y = .012 + .065 * fill; w.visible = fill > .01;
      const ax = drinkK > 0 ? V(0, 1, .05).normalize().lerp(glassAxis(drinkK), clamp(drinkK * 3)).normalize() : V(0, 1, .08).normalize();
      _q.setFromUnitVectors(Y, ax); const qa = arms[side === 'L' ? 0 : 1].lo.quaternion.clone().invert().multiply(_q); o.quaternion.copy(qa); o.scale.setScalar(1.45); o.position.copy(V(0, -.1, 0).applyQuaternion(qa)); }
  }
  root.updateMatrixWorld(true);
  if (pr === 'glass') { const w = props.glass.userData.water, gq = props.glass.getWorldQuaternion(new THREE.Quaternion()); w.quaternion.copy(gq.invert()); w.updateMatrixWorld(true); }   // R2: water surface stays level
  grips[0].getWorldPosition(out.handL); grips[1].getWorldPosition(out.handR); hold.getWorldPosition(out.hold); mouth.getWorldPosition(out.mouth); head.getWorldPosition(out.head);
  setFace(p, q, C[dom].face, sag);
  return out;
}
let CUE = null, MCY = null;
return { setCue: c => { CUE = c; }, root, pose, info: { height: 1.55, headY: 1.39, runStride: RUN_D * MS, walkStride: WALK_D * MS }, anchors: { handL: grips[0], handR: grips[1], hold }, props, rig, face, presets: Object.keys(P) };
}
