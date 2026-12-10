// "The Body" — Zed's heart as a small red cartoon heart (~0.5 m incl. aorta stub). OWNER: CHARS2.
// Same toon kit as Dr. Nutmeg / Zed (2-step MeshToonMaterial, painted canvas face shell, engine ink outlines).
//
// build(ctx) -> { root, pose(p, t), info:{height, headY}, rig:{ body, heart, arms, legs, block, clicker } }
//   block = heavy lead "blood drop" prop (child of root, in front of the heart); shown only when p.push.
//
// pose(p, t) — pure function of (p, t). All fields optional:
//   pos [x,y,z] world feet position, rotY rad (0 = faces +z)
//   panic    true  -> wide eyes, 'W' mouth, sweat, arms flailing on twos, body jitter
//   count    true  -> holds a little tally clicker in front of the chest, thumb clicks in the beat;
//            countRate clicks/s (default 2), countN number shown (default derived from t)
//   push     true  -> leans into the heavy block (prop appears in front), legs braced, strain shake. pushT = seconds
//            since push started (optional, block slides a few cm per shove)
//   sweat    0..1 sweat drops on the face (+ two drops flying off when >.5)
//   muscular 0..1  bigger biceps, thicker arms, broader heart
//   flex     true  -> double-biceps pose (pair with muscular:1)
//   beat     0..1  pump squash (1 = fully squeezed). pump:true -> automatic lub-dub at bpm (default 90)
//   eyes 'open'|'half'|'closed'|'wide', brow 'raised'|'angry'|'worried'|'smug', gaze [x,y] -1..1,
//   mouth 'X'|'S'|'O'|'W'|'L' or talk:true, gT seconds since the pose started (arms spring in with overshoot),
//   lean rad, bob 0..1 (default .6)
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core);
const { THREE, V, PI, T, mesh, lathe, clamp, lerp, hash, spring, twos } = K;
const RED = '#e3283c', REDD = '#b3162b', VEIN = '#5876dc', GLOVE = '#f4f1ea', CUFF = '#dcd6cc';
const root = new THREE.Group(); root.name = 'body'; core.scene.add(root);
const M = (par, g, m, p, s, r) => mesh(par, g, m, p, s, r);
const HIPY = .21, CEN = .12;                                      // bodyG origin at hip height, heart centre CEN above it
const bodyG = new THREE.Group(); bodyG.position.y = HIPY; root.add(bodyG);
const S = .0118, TIP = -15 * S;                                    // heart curve scale; bottom tip offset from centre
const heartS = new THREE.Group(); heartS.position.y = CEN + TIP; bodyG.add(heartS);   // squash pivot = bottom tip
const heartIn = new THREE.Group(); heartIn.position.y = -TIP; heartS.add(heartIn);

// ---------- heart: sphere pushed out to the classic heart silhouette (two round lobes + point), pillow depth ----------
const NB = 720, RB = new Float32Array(NB);
for (let i = 0; i < 20000; i++) { const t = i / 20000 * PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2;
  const a = Math.atan2(x, y), b = Math.floor((a + PI) / (PI * 2) * NB) % NB; RB[b] = Math.max(RB[b], Math.hypot(x, y)); }
for (let k = 0; k < 3; k++) for (let i = 0; i < NB; i++) if (!RB[i]) RB[i] = RB[(i + NB - 1) % NB] || RB[(i + 1) % NB];
const Rat = (a) => { const f = ((a + PI) / (PI * 2)) * NB - .5, i = Math.floor(f), u = f - i; return lerp(RB[(i + NB) % NB], RB[(i + 1) % NB], u); };
const hgeo = new THREE.SphereGeometry(1, 72, 56);
{ const p = hgeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, y), rho2 = x * x + y * y, R = Rat(a);
    const tip = Math.max(0, -Math.cos(a)) ** 3, D = lerp(10.5, lerp(10.5, 6, tip), rho2);
    p.setXYZ(i, x * R * S, y * R * S, z * D * S * (1 - .08 * tip)); }
  hgeo.computeVertexNormals(); }
const heart = M(heartIn, hgeo, T(RED));
// aorta + vena stubs on top (cut ends show the dark lumen)
const vessel = (pts, r, col) => { const c = new THREE.CatmullRomCurve3(pts.map(q => V(...q)));
  M(heartIn, new THREE.TubeGeometry(c, 20, r, 12), T(col));
  const end = c.getPoint(1), tan = c.getTangent(1); const cap = new THREE.Group(); cap.position.copy(end); cap.quaternion.setFromUnitVectors(V(0, 0, 1), tan); heartIn.add(cap);
  M(cap, new THREE.TorusGeometry(r * .92, r * .22, 8, 20), T(col)); M(cap, new THREE.CircleGeometry(r * .8, 16), T('#4a0a14'), [0, 0, .002]); };
vessel([[-.02, .06, -.01], [-.025, .16, -.01], [-.005, .225, 0], [.05, .235, .0], [.075, .2, 0]], .032, '#e8475a');
vessel([[.075, .08, -.03], [.085, .15, -.035], [.1, .19, -.035]], .021, VEIN);
vessel([[-.07, .1, -.05], [-.085, .16, -.055], [-.095, .185, -.05]], .018, '#d03a52');

// ---------- face: painted eyes / brows / mouth / sweat / shine on one unlit shell ----------
const FW = .42, FH = .34, FCY = -.02;
const face = K.canvasRect(0, FCY, FW, FH, 1800);
const shell = new THREE.Mesh(K.patchOn(heart, 0, FCY, FW, FH, .004, 50, 44), K.decalMat(face.tex, 4)); shell.renderOrder = 2; shell.userData.outline = false; shell.castShadow = false; heartIn.add(shell);
const EYES = [-1, 1].map(sx => ({ sx, cx: sx * .072, cy: .03, rx: .058, ry: .068 }));
const EYE_STY = { iris: ['#1e0b06', '#5a2a12', '#b0602a'], rim: '#1a0804', ir: .062, pupil: .5 };
const MS = .62, MY = -.065;
let FS = null, lastKey = '';
shell.onBeforeRender = () => { if (!FS) return; const key = JSON.stringify(FS); if (key === lastKey) return; lastKey = key; const s = FS;
  face.paint(g => {
    // cartoon shine on the upper-left lobe
    g.save(); g.strokeStyle = 'rgba(255,235,235,.85)'; g.lineCap = 'round'; g.lineWidth = .014; g.beginPath(); g.arc(-.1, .075, .065, PI * .62, PI * .9); g.stroke();
    g.fillStyle = 'rgba(255,235,235,.85)'; K.ell(g, -.168, .055, .008, .011); g.fill(); g.restore();
    if (s.blush) K.drawBlush(g, [[-.12, -.05], [.12, -.05]], s.blush, .8);
    EYES.forEach((E, i) => K.drawEye(g, E, s.eye[i], EYE_STY));
    EYES.forEach((E, i) => K.drawBrow(g, E, s.brow[i]));
    g.save(); g.translate(0, MY); g.scale(MS, MS); K.drawMouth(g, s.mouth); g.restore();
    if (s.sweat > 0) { K.drawSweat(g, -.15, .06, .02, s.sweat); if (s.sweat > .4) K.drawSweat(g, .155, .035, .016, s.sweat); }
  }); };
// flying sweat drops (3D, only when sweat > .5)
const dropG = new THREE.SphereGeometry(1, 10, 8); { const p = dropG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - .55 * Math.max(0, y))); p.setZ(i, p.getZ(i) * (1 - .55 * Math.max(0, y))); } dropG.computeVertexNormals(); }
const drops = [0, 1].map(() => M(bodyG, dropG, T('#9fe3ff'), [0, 0, 0], [.014, .02, .014]));

// ---------- limbs: sausage arms (skinned 2-bone) with Zed's white gloves, sausage legs with little white shoes ----------
const AL1 = .1, AL2 = .1, LL1 = .1, LL2 = .095;
const ARM = [[.001, -.03], [.026, -.028], [.034, -.008], [.035, AL1], [.033, AL1 + AL2 - .025], [.022, AL1 + AL2 - .004], [.001, AL1 + AL2]];
const LEG = [[.001, -.02], [.028, -.018], [.034, .0], [.034, LL1], [.031, LL1 + LL2 - .02], [.02, LL1 + LL2 - .002], [.001, LL1 + LL2 + .003]];
const armM = T(RED), legM = T(RED);
const arms = [-1, 1].map(sx => { const lim = K.skinLimb(bodyG, root, ARM, AL1, AL2, armM, 18);
  const open = K.glove(sx, false, CUFF, GLOVE, .066), fist = K.glove(sx, true, CUFF, GLOVE, .066), ball = K.glove(sx, 'ball', CUFF, GLOVE, .066);
  const hand = new THREE.Group(); hand.position.y = AL2 + .005; hand.scale.setScalar(.66); lim.lo.add(hand); hand.add(open.h, fist.h, ball.h);
  const bicep = M(lim.up, new THREE.SphereGeometry(1, 16, 12), armM, [0, AL1 * .5, .012], [.045, .06, .045]);
  return { ...lim, sx, hand, open, fist, ball, bicep }; });
const legs = [-1, 1].map(sx => { const lim = K.skinLimb(root, root, LEG, LL1, LL2, legM, 18);
  const foot = new THREE.Group(); root.add(foot);
  M(foot, new THREE.SphereGeometry(1, 18, 12, 0, PI * 2, 0, PI * .55), T(GLOVE), [0, .0, .022], [.05, .055, .075]);
  M(foot, new THREE.SphereGeometry(1, 18, 10), T('#c9ccd6'), [0, .002, .022], [.053, .014, .078]);
  return { ...lim, sx, foot }; });

// ---------- tally clicker (held in the right hand) ----------
const clicker = new THREE.Group(); arms[0].fist.h.add(clicker); clicker.position.set(0, .13, -.13); clicker.scale.setScalar(1.25);   // re-oriented every frame to face forward
const digits = K.canvasRect(0, 0, .1, .04, 2400);
let lastN = -1; const paintN = (n) => { if (n === lastN) return; lastN = n; digits.paint(g => { const W = digits.cv.width, H = digits.cv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1a2a22'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#9dffb8'; g.font = `bold ${Math.round(H * .8)}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n % 10000).padStart(4, '0'), W / 2, H * .55); }); };
paintN(0);
{ M(clicker, new THREE.CylinderGeometry(.07, .07, .05, 24), T('#c8cdd8'), [0, 0, 0], [1, 1, 1], [PI / 2, 0, 0]);
  M(clicker, new THREE.TorusGeometry(.07, .008, 6, 24), T('#8f96a6'), [0, 0, .0]);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(.1, .04), new THREE.MeshBasicMaterial({ map: digits.tex, toneMapped: false })); win.position.set(0, -.005, .0265); clicker.add(win);
  M(clicker, new THREE.TorusGeometry(.083, .01, 6, 16, PI * 1.2), T('#8f96a6'), [0, .0, 0], [1, 1, 1], [0, 0, -PI * .1]); }
const button = M(clicker, new THREE.CylinderGeometry(.022, .022, .04, 12), T('#e04848'), [0, .085, 0]);
{ const w = clicker.children.find(c => c.material && c.material.map === digits.tex); w.onBeforeRender = () => paintN(FS ? FS.n : 0); }

// ---------- heavy lead blood-drop block (prop) ----------
const block = new THREE.Group(); root.add(block); block.position.set(0, 0, .36); block.scale.setScalar(.66);   // R1/R2: smaller, never hides the face
{ // R2: rounded teardrop (blood drop) instead of a cone: r = R sin(a) sin(a/2), bottom round, soft tip
  const pts = []; for (let i = 0; i <= 40; i++) { const a = PI - i / 40 * PI; pts.push([Math.max(.001, .27 * Math.sin(a) * Math.pow(Math.sin(a / 2), 1.1)), .31 * (Math.cos(a) + 1)]); }
  pts[0][0] = .001; pts[pts.length - 1][0] = .001;
  const dg = lathe(pts, 40); M(block, dg, T('#a3192c'), [0, .03, 0]);   // dark blood red, heavy
  const WHm = T('#fbf7f2'), BKm = T('#16101a');
  for (const sx of [-1, 1]) { const e = M(block, new THREE.SphereGeometry(.045, 14, 10), WHm, [sx * .07, .25, .2], [1, 1.2, .5]);
    M(block, new THREE.SphereGeometry(.02, 10, 8), BKm, [sx * .066, .245, .222], [1, 1.2, .5]);
    const br = M(block, new THREE.BoxGeometry(.07, .014, .014), BKm, [sx * .07, .315, .198]); br.rotation.z = sx * .35; }   // grumpy heavy brows
  M(block, new THREE.TorusGeometry(.035, .008, 6, 12, PI), BKm, [0, .16, .215], [1, 1, 1], [0, 0, 0]);   // frown
  M(block, new THREE.CylinderGeometry(.21, .23, .035, 32), T('#3e3f4c'), [0, .0175, 0]);
  const tex = core.canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,240,240,.8)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, w * .32, PI * 1.05, PI * 1.35); g.stroke(); });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(.34, .34), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: .5 })); sh.position.set(0, .24, -.214); sh.rotation.y = PI; sh.userData.outline = false; block.add(sh); }
block.visible = false;

// ---------- pose ----------
const _inv = new THREE.Matrix4();
function pose(p = {}, t = 0) {
  root.visible = true;
  if (p.pos) root.position.set(...p.pos); else root.position.set(0, 0, 0);
  root.rotation.set(0, p.rotY || 0, 0);
  const tq = twos(t), gk = p.gT == null ? 1 : spring(twos(Math.max(0, p.gT)));
  const panic = !!p.panic, push = !!p.push, flex = !!p.flex, count = !!p.count && !push && !flex;
  const mus = clamp(p.muscular || 0), bob = p.bob == null ? .6 : p.bob;
  // pump squash
  let beat = p.beat != null ? clamp(p.beat) : 0;
  if (push && p.pushT != null) { const k = (twos(p.pushT) % 1.4) / 1.4; beat = Math.max(beat, .75 * Math.exp(-(((k - .74) / .07) ** 2)) + .25 * (k > .5 ? 1 : 0) * Math.abs(Math.sin(tq * 40))); }   // R2: squash on each shove + strain flutter
  if (p.pump) { const per = 60 / (p.bpm || 90), ph = (tq % per) / per; beat = Math.max(beat, Math.exp(-(((ph - .05) / .06) ** 2)), .6 * Math.exp(-(((ph - .25) / .06) ** 2))); }
  const ph = tq * PI * 2 / 1.2, b0 = Math.sin(ph), b1 = Math.sin(ph - .9);
  const jit = panic || push ? (hash(Math.floor(t * 12) * 3.1) - .5) : 0, jit2 = panic || push ? (hash(Math.floor(t * 12) * 7.7) - .5) : 0;
  // body. P4: each shove = eased wind-up (sink + lean back) -> explosive spring forward with overshoot -> eased release
  let ant = 0, pulse = 0;
  if (push) { const k = p.pushT != null ? (p.pushT % 1.4) / 1.4 : (tq % 1.4) / 1.4;
    ant = (k > .42 && k < .74) ? (x => x * x * (3 - 2 * x))(Math.min(1, (k - .42) / .26)) * (k < .68 ? 1 : 1 - (k - .68) / .06) : 0;
    pulse = k > .68 ? K.spring((k - .68) * 1.4, 18, 7) * (1 - (x => x * x * (3 - 2 * x))(Math.max(0, Math.min(1, (k - .86) / .14)))) : 0; }
  const lean = (p.lean || 0) + (push ? (.42 - .12 * ant + .13 * pulse) * gk : 0) + (flex ? -.06 : 0);
  bodyG.position.set(jit * (panic ? .012 : .014), HIPY - (push ? .03 + .025 * ant : 0) + .008 * bob * b0 - (flex ? .01 : 0), push ? (-.06 - .03 * ant + .035 * pulse) * gk : 0);
  bodyG.rotation.set(lean + .02 * bob * b1, 0, jit2 * (panic ? .06 : .02) + (flex ? 0 : .02 * bob * b1) + (push ? .05 * Math.sin(tq * 2.3) * gk : 0));
  const sy = 1 - .14 * beat + .015 * bob * b0, sxz = (1 + .1 * beat - .01 * bob * b0);
  heartS.scale.set(sxz * (1 + .16 * mus), sy, sxz * (1 + .08 * mus));
  bodyG.updateMatrix(); root.updateMatrixWorld(true);
  // arms (bodyG space)
  const cy = CEN + TIP + (-TIP + .02) * sy, sw = (.17 + .01 * beat) * (1 + .14 * mus);
  let blockShift = 0;
  if (push && p.pushT != null) { const k = (p.pushT % 1.4) / 1.4; blockShift = .03 * Math.floor(p.pushT / 1.4) + .03 * K.spring(Math.max(0, k - .7) * 1.4, 18, 9); }
  block.visible = push; block.position.set(0, 0, .36 + blockShift); block.scale.setScalar(.66); bodyG.scale.set(1, 1, 1);   // P1: shots may swell the drop / squash the body per frame
  _inv.copy(bodyG.matrix).invert();
  for (let i = 0; i < 2; i++) {
    const a = arms[i], sx = a.sx, Sh = V(sx * sw, cy, 0);
    let tgt = V(sx * .22, CEN - .13 + .01 * bob * b1, .04), pole = V(sx * .4, -.2, -1), grip = false, ball = false;
    let gt = null, gpole = pole;
    if (flex) { gt = V(sx * (.27 + .05 * mus), cy + .14, .03); gpole = V(sx, -1, -.1); ball = true; }
    else if (push) { const w = V(sx * .1, .2 + .015 * jit - .015 * ant, .36 + blockShift - .2 - .035 * ant + .02 * pulse); gt = w.applyMatrix4(_inv); gpole = V(sx, -.6, -.3); }
    else if (panic) { const f = Math.sin(tq * PI * 2 * 2.6 + i * PI); gt = V(sx * (.25 + .03 * f), cy + .15 + .05 * f, .07); gpole = V(sx, -1, 0); }
    else if (count && i === 0) { gt = V(-.21, CEN - .05, .15); gpole = V(-1, -1, -.3); grip = true; }
    if (gt) { tgt.lerp(gt, gk); pole = pole.clone().lerp(gpole, gk); }
    a.up.scale.set(1 + .45 * mus, 1, 1 + .45 * mus);
    K.ik(a, Sh, tgt, pole);
    a.bicep.visible = mus > .05; a.bicep.scale.set(.045 * (.6 + mus) * (flex ? 1.15 : 1), .06 * (.7 + .4 * mus), .045 * (.6 + mus) * (flex ? 1.15 : 1));
    a.open.h.visible = !grip && !ball; a.fist.h.visible = grip; a.ball.h.visible = ball;
    a.hand.rotation.set(push ? -1.4 : 0, 0, 0);
  }
  // clicker
  clicker.visible = count;
  if (count) { root.updateMatrixWorld(true); const qh = new THREE.Quaternion(), qr = new THREE.Quaternion(); arms[0].fist.h.getWorldQuaternion(qh); root.getWorldQuaternion(qr);
    clicker.quaternion.copy(qh.invert().multiply(qr)); }
  const rate = p.countRate || 2, cph = (tq * rate) % 1, press = count && cph < .34 ? 1 : 0;
  arms[0].fist.thumb.rotation.set(press ? .35 : -.1, 0, 0); button.position.y = .085 - .018 * press; button.scale.y = 1;
  // legs (root space)
  const hipW = (s) => V(s * .055, CEN + TIP + .045, 0).applyMatrix4(bodyG.matrix);
  for (let i = 0; i < 2; i++) {
    const L = legs[i], sx = L.sx; let fp = V(sx * .075, .03, .02), fr = sx * .2;
    if (push) fp = i === 0 ? V(-.07, .03, -.17) : V(.075, .03, -.0);   // P4: back foot within leg reach (stays planted)
    if (panic) fp.y += .03 * Math.max(0, Math.sin(tq * PI * 2 * 2.6 + i * PI));
    if (flex) fp.x = sx * .1;
    const fpk = V(sx * .075, .03, .02).lerp(fp, gk);
    K.ik(L, hipW(sx), fpk.clone().add(V(0, .02, 0)), V(0, 0, 1));
    L.foot.position.copy(fpk).setY(fpk.y - .012); L.foot.rotation.set(0, fr, 0);
  }
  // sweat drops flying off
  const sweat = p.sweat != null ? p.sweat : panic ? 1 : 0;
  drops.forEach((d, i) => { const per = .7, k = ((tq + i * .35) % per) / per; d.visible = sweat > .5 && k < .8;
    const sx = i ? 1 : -1; d.position.set(sx * (.17 + .12 * k), CEN + .1 + .12 * k - .25 * k * k, .05); d.rotation.z = -sx * (.4 + k); });
  // face
  const mouth = p.mouth || (p.talk ? K.talkMouth(t, 7) : panic ? 'W' : push ? 'W' : flex ? 'L' : count ? 'O' : 'X');
  const em = p.eyes || (panic ? 'wide' : push ? 'half' : 'open');
  let k = em === 'closed' ? 0 : em === 'half' ? .6 : em === 'wide' ? 1.25 : 1;
  if (em === 'open' && p.blink !== false) k = Math.min(k, K.blinkK(t, 2.9, .4));
  const gz = p.gaze || [0, 0], brow = p.brow || (panic ? 'worried' : push ? 'angry' : flex ? 'raised' : null);
  const B = (i) => { let dy = .1, rot = 0; if (brow === 'raised') { dy = .12; rot = .1; } if (brow === 'angry') { dy = .085; rot = -.32; } if (brow === 'worried') { dy = .11; rot = .38; }
    if (brow === 'smug') { dy = i ? .085 : .12; rot = i ? -.2 : 0; } return { dy, rot, s: 1 }; };
  FS = { eye: [0, 1].map(i => ({ k, ix: gz[0] * .025, iy: gz[1] * .02, tilt: brow === 'angry' ? .3 : brow === 'worried' ? -.2 : 0, happy: mouth === 'L' && flex, shock: em === 'wide' })),
    brow: [B(0), B(1)], mouth, sweat: Math.min(1, sweat), blush: p.blush || 0, n: p.countN != null ? p.countN : Math.floor(t * rate) };
}
return { root, pose, info: { height: .54, headY: .36 }, rig: { body: bodyG, heart: heartIn, arms, legs, block, clicker } };
}
