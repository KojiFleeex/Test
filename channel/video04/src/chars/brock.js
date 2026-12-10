// BROCK — smug gym bro (~1.6 m). OWNER: W05_CHARS. Silhouette: giant inverted-triangle chest, tiny head with a big
// brown quiff + white sweatband, huge arms, TINY legs. Red tank top (white trim), grey gym shorts, red/white sneakers.
//
// build(ctx) -> { root, pose(p, t), info, anchors:{handL, handR, hold, head, chest}, props:{stars}, rig, presets }
// POSE API: identical to mom.js (shared folkRig; read the header there): pos, rotY, pose/from/to/k/t0/dur, expr, eyes, gaze,
//   mouth ('talk' / viseme letters), sweat, blush, sag, tremble, flat, hit, lean, look, hand/foot overrides, shadow.
//   Default face: expr 'smug' (one brow up, lazy lids), mouth 'S' smirk.
// PRESETS    generic: stand, walk, talk, react, wave, strain_stand, crawl, lie_flat
//            brock:   flex         double-biceps flex, chest pumped, smug grin
//                     crawl        (generic) — he is top-heavy: chest low, face close to the asphalt ("watch a pro")
//                     face_plant   10G: flat on his face, butt up, arms at his sides (S09 splat)
//                     arm_wrestle  bent over a table, right elbow planted. wrestle -1..1 (+1 = Brock pins, -1 = Brock pinned),
//                                  tableH m (default .74), tableZ m (elbow distance in front of pos, default .5).
//                                  Grip point = pose(...).handR. Trembles + strains more the further he loses.
//                     crushed      squashed flat after the table explodes: dizzy spiral eyes + orbiting stars, tiny 'O' mouth
// EXTRA      stars true|false (orbiting dizzy stars, default on in crushed), starsSpin (turns per s, default 1.2)
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI, clamp } = K;
const SKIN = '#e39a62', TANK = '#e3344a', TANKD = '#a91f33', SHORT = '#454a66', HAIR = '#4a2a16', WHITE = '#f6f4f0';
const T = (c, o) => K.T(c, o);
const cfg = {
  name: 'brock', skin: SKIN, ankleH: .07, height: 1.62, step: .17, crawlStep: .15, shadowW: .75, hangX: .1, blinkOff: .6, talkSeed: 5,
  leg: { l1: .19, l2: .19, w: .1, r: [.08, .062, .05], mat: T(SKIN) },
  shoe(f, sx, { mesh, T }) { mesh(f, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .55), T(WHITE), [0, -.06, .04], [.072, .08, .12]);
    mesh(f, new THREE.CylinderGeometry(.072, .074, .028, 18), T(TANK), [0, -.062, .035], [1, 1, 1.65]);
    mesh(f, new THREE.TorusGeometry(.06, .012, 6, 16), T(TANK), [0, .0, -.0], [1, 1, 1], [PI / 2, 0, 0]); },
  torso: { prof: [[.001, -.06], [.16, -.06], [.175, .0], [.17, .08], [.195, .18], [.27, .31], [.35, .44], [.38, .53], [.36, .62], [.26, .69], [.12, .73], [.001, .74]], tz: .7, mat: T(SKIN) },
  shoulder: [.35, .58, 0],
  arm: { l1: .3, l2: .29, r: [.1, .085, .072], mat: T(SKIN), hand: 1.12, cuff: SKIN },
  neckY: .72, head: { r: [.165, .19, .165], kx: -.2, kz: .02, y: .16 },
  face: { eyeX: .062, eyeY: .02, eyeR: [.04, .046], iris: ['#0d2a4a', '#2d78c8', '#9be0ff'], ir: .06, mouthY: -.1, mouthS: .58, browDy: .07, browThick: 1.6,
    nose: { p: [0, -.04], s: [.022, .02, .022] },
    paint(g) { g.fillStyle = 'rgba(70,40,30,.45)'; for (let i = 0; i < 46; i++) { const a = -PI * .1 - (i / 46) * PI * .8, rr = .13 + (i % 3) * .012; g.beginPath(); g.arc(Math.cos(a) * rr, -.06 + Math.sin(a) * rr * .75, .0035, 0, PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(60,30,20,.6)'; g.lineWidth = .004; g.beginPath(); g.moveTo(0, -.165); g.lineTo(0, -.18); g.stroke(); } },
  defaults: { expr: 'smug', mouth: 'S' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, headGeo, legs, arms } = r;
    // thick neck + traps
    mesh(torso, new THREE.CylinderGeometry(.1, .14, .14, 16), r.skinM, [0, .74, 0]);
    // tank top: ring up to the chest + pecs (same cloth) + straps + white trims
    const tankTex = core.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = TANK; g.fillRect(0, 0, w, h); g.strokeStyle = TANKD; g.lineCap = 'round'; g.lineWidth = 9;
      const vy = (y) => (1 - (y + .07) / .64) * h;
      for (const s of [-1, 1]) { const X = (.5 + s * .07) * w; g.beginPath(); g.moveTo(X - s * 70, vy(.5)); g.quadraticCurveTo(X + s * 10, vy(.33), X + s * 85, vy(.44)); g.stroke(); }
      g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, vy(.52)); g.lineTo(w / 2, vy(.4)); g.stroke();
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 12, vy(.25 - i * .09)); g.lineTo(w / 2 + s * 40, vy(.26 - i * .09)); g.stroke(); } });
    const tankM = T('#ffffff', { map: tankTex });
    const tp = []; for (let y = -.06; y <= .565; y += .035) tp.push([torsoR(y) + .008, y]); tp.unshift([.001, -.07]); tp.push([torsoR(.565) * .95, .57]);
    mesh(chest, lathe(tp, 40), tankM, [0, 0, 0], [1, 1, TZ], [0, PI, 0]);
    for (const sx of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(sx * .1, .55, torsoR(.55) * TZ - .005), V(sx * .12, .66, .1), V(sx * .13, .71, 0), V(sx * .12, .66, -.1), V(sx * .1, .55, -torsoR(.55) * TZ + .005)]);
      mesh(chest, new THREE.TubeGeometry(c, 20, .024, 8), T(TANK)); }
    mesh(chest, new THREE.TorusGeometry(torsoR(.565) + .01, .012, 6, 40, PI * .9), T(WHITE), [0, .565, 0], [1, TZ, 1], [-PI / 2, 0, PI * 1.05]);
    mesh(chest, new THREE.TorusGeometry(torsoR(-.05) + .012, .014, 6, 40), T(WHITE), [0, -.05, 0], [1, TZ, 1], [PI / 2, 0, 0]);
    { const tex = core.canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = WHITE; g.fillRect(40, 54, 176, 20); g.fillRect(22, 30, 30, 68); g.fillRect(204, 30, 30, 68); g.fillRect(8, 44, 18, 40); g.fillRect(230, 44, 18, 40); });
      const d = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), K.decalMat(tex, 3)); d.position.set(0, .16, torsoR(.16) * TZ + .012); d.rotation.x = -.1; d.userData.outline = false; d.renderOrder = 3; chest.add(d); }
    // shorts (pelvis + thigh cuffs on the thigh bones, white side stripe)
    mesh(hips, lathe([[.001, .05], [.18, .05], [.19, .0], [.185, -.06], [.12, -.1], [.001, -.11]], 32), T(SHORT), [0, 0, 0], [1, 1, .85]);
    for (const L of legs) { mesh(L.up, lathe([[.085, -.05], [.096, .0], [.094, .1], [.1, .12], [.08, .12]], 18), T(SHORT));
      mesh(L.up, new THREE.BoxGeometry(.012, .15, .02), T(WHITE), [L.sx * .095, .04, 0]);
      mesh(L.lo, lathe([[.05, .1], [.054, .13], [.052, .19], [.05, .2]], 14), T(WHITE)); }
    // arms: deltoid caps, biceps + triceps, forearm bulge, white wristbands
    for (const a of arms) { a.delt = mesh(a.up, new THREE.SphereGeometry(1, 18, 14), r.skinM, [0, .02, 0], [.13, .12, .12]);
      a.bi = mesh(a.up, new THREE.SphereGeometry(1, 18, 14), r.skinM, [0, .16, .03], [.1, .1, .09]);
      mesh(a.lo, new THREE.CylinderGeometry(.075, .075, .05, 16), T(WHITE), [0, .25, 0]); }
    // hair: short sides + big pompadour quiff, white sweatband with a red stripe
    const hm = T(HAIR, { side: THREE.DoubleSide });
    mesh(head, headGeo(1.06, [PI / 2 + PI * .3, PI * 1.4, 0, PI * .55], [32, 16]), hm);
    mesh(head, headGeo(1.065, [0, PI * 2, 0, PI * .28], [32, 8]), hm);
    { const g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position;   // flat-top: dome clipped flat on top, squared-off sides
      for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + .25 * (1 - Math.abs(y)); x = Math.sign(x) * Math.min(1, Math.abs(x) * k); z = Math.sign(z) * Math.min(1, Math.abs(z) * k); p.setXYZ(i, x, Math.max(-.35, Math.min(y, .5)), z); }
      g.computeVertexNormals(); mesh(head, g, hm, [0, HR[1] * .82, -.01], [HR[0] * 1.03, .16, HR[2] * 1.03]); }
    mesh(head, new THREE.TorusGeometry(1, .07, 8, 40), T(WHITE), [0, HR[1] * .45, -.0], [HR[0] * 1.02, HR[2] * 1.02, .5], [PI / 2 - .12, 0, 0]);
    mesh(head, new THREE.TorusGeometry(1, .02, 6, 40), T(TANK), [0, HR[1] * .45, -.0], [HR[0] * 1.07, HR[2] * 1.07, .5], [PI / 2 - .12, 0, 0]);
    // ears
    for (const sx of [-1, 1]) mesh(head, new THREE.SphereGeometry(1, 12, 10), r.skinM, [sx * HR[0] * 1.05, -.02, -.01], [.025, .045, .035]);
    // dizzy stars (crushed)
    const stars = new THREE.Group(); stars.position.set(0, HR[1] * 1.1, 0); head.add(stars);
    const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i / 10 * PI * 2, rr = i % 2 ? .02 : .05; i ? ss.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ss.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ss.closePath();
    const sg = new THREE.ExtrudeGeometry(ss, { depth: .015, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 1 }); sg.translate(0, 0, -.0075);
    const starM = T('#ffd21f', { emissive: '#ffb000', emissiveIntensity: .35 });
    for (let i = 0; i < 5; i++) { const s = mesh(stars, sg, starM); s.userData.a = i / 5 * PI * 2; }
    stars.visible = false; r.stars = stars;
  },
  presets({ P, base, hang, planted, h, clamp, lerp, PI, TAU }) { return {
    flex(p, t) { const c = P.stand(p, t), b = Math.sin(TAU * t * 1.3); c.up = [-.1, 0, 0]; c.head = [-.06, .2, .06];
      c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * (.62 + .01 * b), .9, .02], pole: [sx * .3, -1, -.3], shape: 'ball' }));
      c.feet = [planted(-1, 0, -.05), planted(1, 0, .05)]; c.face = { eyes: 'open', expr: 'smug', mouth: 'L', sweat: 0 }; c.pump = 1; return c; },
    face_plant(p, t) { const c = base(); c.tilt = { r: [PI / 2 + .35, 0, 0], piv: [0, h.HIPH + h.SHY + .3, 0], at: [0, .17, h.HIPH + .55] }; c.up = [.1, 0, 0]; c.head = [.35, 0, 0];
      c.hands = [-1, 1].map(sx => ({ f: 'w', p: [sx * (h.SW + .14), -.25, -.35], pole: [sx, 0, 1], shape: 'open' }));
      c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * h.LW * 1.4, .35, -.1], pole: [0, -1, 0], plant: 0, pitch: -.4 }));
      c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: .3 }; return c; },
    arm_wrestle(p, t) { const c = base(), w = clamp(p.wrestle ?? 0, -1, 1), TH = p.tableH ?? .74, TZ0 = p.tableZ ?? .5, lose = clamp(-w);
      c.hip = [-.26, -.16, -.12]; c.hipR = [0, .25, 0]; c.up = [.55 + .06 * lose, .2, -.1]; c.head = [-.55 - .08 * lose, -.45, .1];
      const a = -w * 1.0, fl = .27, el = [.1, TH + .07, TZ0];
      c.hands[1] = { f: 'g', p: [el[0] - Math.sin(a) * fl, el[1] + Math.cos(a) * fl, el[2] + .04], pole: [.5, -1, .4], shape: 'fist' };
      c.hands[0] = { f: 'g', p: [-.55, TH + .05, TZ0 - .2], pole: [-1, -.5, 0], shape: 'open' };
      c.feet = [planted(-1, -.16, -.3), planted(1, .06, -.12)]; c.tremble = .4 + .5 * lose;
      c.face = { eyes: lose > .5 ? 'squeeze' : 'open', expr: w > .2 ? 'smug' : 'determined', mouth: lose > .3 ? 'W' : 'S', sweat: .3 + .6 * lose }; return c; },
    crushed(p, t) { const c = P.lie_flat(p, t); c.flat = 1.25; c.hands = c.hands.map(hh => ({ ...hh, p: [hh.p[0] * 1.1, .05, hh.p[2]] }));
      c.face = { eyes: 'dizzy', expr: 'sad', mouth: 'O', sweat: .2 }; return c; },
  }; },
};
const M = folkRig(ctx, cfg), r = M.rig;
function pose(p = {}, t = 0) {
  const o = M.pose(p, t);
  const dom = typeof p.pose === 'string' ? p.pose : p.to || p.from || (p.pose ? Object.entries(p.pose).sort((a, b) => b[1] - a[1])[0][0] : 'stand');
  const flexK = p.pose === 'flex' || p.to === 'flex' ? 1 : 0;
  for (const a of r.arms) a.bi.scale.set(.1 * (1 + .3 * flexK), .1 * (1 + .25 * flexK), .09 * (1 + .45 * flexK));
  const on = p.stars ?? dom === 'crushed'; r.stars.visible = !!on;
  if (on) { const q = Math.floor(t * 12 + 1e-6) / 12, sp = (p.starsSpin ?? 1.2) * PI * 2 * q;
    r.stars.children.forEach((s, i) => { const a = s.userData.a + sp; s.position.set(Math.cos(a) * .24, .04 * Math.sin(a * 2), Math.sin(a) * .24); s.rotation.set(0, -a, .3 * Math.sin(a)); }); r.root.updateMatrixWorld(true); }
  return o;
}
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { stars: r.stars }, rig: r, presets: M.presets };
}
