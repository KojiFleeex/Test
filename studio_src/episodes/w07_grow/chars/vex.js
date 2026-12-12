// DR. VEX — smug tech-founder villain (~2.05 m incl. hair), original design. Tall + lanky, narrow chin-heavy bean head,
// tall SPIKY SILVER hair swept back (flame silhouette), glowing magenta/cyan VISOR GLASSES, purple tailored suit with sharp
// shoulder pads + high collar, black shirt, glowing VEX pin, white gloves, pointy purple shoes. Props: GROW-MAX gummy tub.
//
// build(ctx) -> { root, pose(p, t), info, anchors, props:{tub}, rig, presets }
// POSE API: identical to mom.js (shared folkRig): pos, rotY, pose/from/to/k/t0/dur, expr, eyes, gaze, mouth, lean, look, ...
//   Default face: expr 'smug', mouth 'S'. visor 0..1 glow (default .8).
// PRESETS    generic: stand, walk, talk, react, wave, strain_stand, crawl, lie_flat
//            vex:     steeple    fingertips together at the chest (control-room chair pose, also standing)
//                     present    ad pose: right hand presents the gummy tub at shoulder height, left hand on hip
//                     gloat      arms wide, chin up, big smug grin
//                     point      right arm points forward ("Wrong answer")
//                     sit        seated (chair seat at hip height .5 m), steepled hands, leaning back
//                     panic      hands on the visor, knees in, mouth O
// TUB        tub true|false (default on in present), props.tub (origin = bottom centre)
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI, clamp } = K;
const SKIN = '#f0d2c0', SUIT = '#6a2cc9', SUITD = '#3f1680', SHIRT = '#17121f', HAIR = '#d9dde6', GLOVE = '#f7f5fb', MAG = '#ff3ad0', CYAN = '#5ff4ff';
const T = (c, o) => K.T(c, o);
const suitM = T(SUIT);
const cfg = {
  name: 'vex', skin: SKIN, ankleH: .08, height: 2.05, step: .36, crawlStep: .2, shadowW: .5, blinkOff: .4, talkSeed: 7, hangX: .02,
  leg: { l1: .44, l2: .44, w: .08, r: [.06, .046, .036], mat: T(SUITD) },
  shoe(f, sx, { mesh, T }) { const m = T('#2a1150');
    mesh(f, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .5), m, [0, -.07, .07], [.055, .06, .17]);
    mesh(f, new THREE.ConeGeometry(.035, .12, 12), m, [0, -.055, .24], [1, 1, .6], [PI / 2, 0, 0]);
    mesh(f, new THREE.CylinderGeometry(.06, .062, .02, 18), T('#0e0a14'), [0, -.072, .06], [1, 1, 2.6]); },
  torso: { prof: [[.001, -.06], [.13, -.06], [.135, .0], [.12, .12], [.125, .26], [.15, .38], [.17, .46], [.13, .52], [.05, .55], [.001, .555]], tz: .72, mat: suitM },
  shoulder: [.17, .47, 0],
  arm: { l1: .33, l2: .32, r: [.046, .038, .032], mat: suitM, hand: .86, cuff: SHIRT, glove: GLOVE },
  neckY: .55, head: { r: [.2, .29, .21], kx: -.18, kz: .04, y: .3 },
  face: { eyeX: .072, eyeY: .05, eyeR: [.05, .045], iris: ['#2a0630', '#9a1a8a', '#ff7ae8'], ir: .06, mouthY: -.15, mouthS: .76, browDy: .07, browThick: 1.5, browCol: '#c8ccd6',
    nose: { p: [0, -.035], s: [.03, .05, .045] },
    paint(g) { g.strokeStyle = 'rgba(110,60,70,.4)'; g.lineWidth = .005; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * .1, -.12); g.quadraticCurveTo(sx * .12, -.17, sx * .09, -.21); g.stroke(); } } },
  defaults: { expr: 'smug', mouth: 'S' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, legs, arms } = r;
    mesh(torso, new THREE.CylinderGeometry(.045, .055, .12, 14), r.skinM, [0, .57, 0]);
    // trousers: pelvis + crease-straight legs are the leg mat; belt
    mesh(hips, lathe([[.001, .06], [.135, .06], [.142, 0], [.138, -.08], [.1, -.11], [.001, -.12]], 28), T(SUITD), [0, 0, 0], [1, 1, .8]);
    // jacket: tails flare below the waist + lapels + high collar + shoulder pads
    mesh(chest, lathe([[.13, -.02], [.16, -.12], [.18, -.22], [.17, -.24]], 32, PI * .2, PI * 1.6), T(SUIT, { side: THREE.DoubleSide }), [0, 0, 0], [1, 1, TZ * 1.05]);
    mesh(chest, new THREE.BoxGeometry(.06, .5, .012), T(SHIRT), [0, .24, torsoR(.24) * TZ - .004]);   // dark shirt strip
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(sx * .07, .1); s.lineTo(sx * .1, .32); s.lineTo(sx * .03, .36); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1 }); mesh(chest, g, T(SUITD), [sx * .03, .12, torsoR(.3) * TZ - .012], [1, 1, 1], [-.08, 0, 0]);
      mesh(chest, new THREE.SphereGeometry(1, 14, 10), suitM, [sx * .2, .47, 0], [.08, .045, .09]);   // shoulder pads
      const col = mesh(chest, new THREE.BoxGeometry(.11, .16, .012), T(SUITD), [sx * .08, .58, -.02], [1, 1, 1], [-.25, sx * .55, sx * .15]); }
    { const pin = mesh(chest, new THREE.SphereGeometry(.022, 12, 10), new THREE.MeshBasicMaterial({ color: MAG }), [-.09, .38, torsoR(.38) * TZ + .006]); pin.userData.outline = false; }
    for (const a of arms) mesh(a.lo, new THREE.TorusGeometry(.04, .008, 6, 16), T('#ffffff'), [0, a.L2 - .03, 0], [1, 1, 1], [PI / 2, 0, 0]);   // white cuff
    // spiky silver hair: swept-back flame spikes over the crown
    const hairM = T(HAIR);
    mesh(head, r.headGeo(1.045, [0, PI * 2, 0, PI * .3], [36, 10]), hairM);
    // flame crest: big cones rooted on the crown, swept up + back, fanned sideways
    const spike = new THREE.ConeGeometry(1, 1, 10); spike.translate(0, .5, 0);
    const SP = [[0, .0, .2, .44, .085], [-.07, -.03, .5, .4, .08], [.07, -.03, .5, .4, .08], [-.12, -.07, .8, .34, .07], [.12, -.07, .8, .34, .07], [0, -.1, .95, .36, .075], [-.06, -.14, 1.2, .3, .065], [.06, -.14, 1.2, .3, .065], [-.15, -.02, .3, .3, .06], [.15, -.02, .3, .3, .06]];
    for (const [x, z, back, len, rad] of SP) { const o = mesh(head, spike, hairM, [x, HR[1] * .78, z], [rad, len, rad]); o.rotation.set(-back, 0, -x * 3.2); }
    for (const sx of [-1, 1]) { const o = mesh(head, spike, hairM, [sx * HR[0] * .88, HR[1] * .3, -.06], [.05, .2, .05]); o.rotation.set(-1.2, 0, -sx * .6); }   // swept side wings
    // VISOR GLASSES: wrap-around band, translucent glowing lens + bright edge (eyes stay visible)
    const vis = new THREE.Group(); head.add(vis);
    const band = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true, -PI * .36, PI * .72); band.scale(HR[0] * 1.08, .07, HR[2] * 1.12);
    const lensM = new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
    const lens = new THREE.Mesh(band, lensM); lens.position.set(0, FCY(), 0); lens.userData.outline = false; lens.renderOrder = 4; vis.add(lens);
    const edgeM = new THREE.MeshBasicMaterial({ color: MAG, toneMapped: false });
    for (const dy of [-.036, .036]) { const e = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 4, 40, PI * .72), edgeM); e.rotation.set(PI / 2, 0, PI * .14); e.scale.set(HR[0] * 1.09, HR[2] * 1.13, 1); e.position.set(0, FCY() + dy, 0); e.userData.outline = false; vis.add(e); }
    r.visor = { lensM, edgeM };
    function FCY() { return .05; }
    // GROW-MAX tub prop
    const tub = new THREE.Group(); tub.visible = false; torso.add(tub);
    const lbl = core.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#6a2cff'); gr.addColorStop(1, '#ff3ad0'); g.fillStyle = gr; g.fillRect(0, 40, w, 150);
      g.fillStyle = '#fff'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GROW-MAX', w / 2, 112); g.fillStyle = '#6a2cff'; g.font = 'bold 34px sans-serif'; g.fillText('VEXCORP  •  DOUBLE NIGHTLY', w / 2, 222); });
    lbl.wrapS = THREE.RepeatWrapping; lbl.repeat.set(1.5, 1);
    mesh(tub, new THREE.CylinderGeometry(.075, .07, .13, 28, 1, true), T('#ffffff', { map: lbl, side: THREE.DoubleSide }), [0, .065, 0]);
    mesh(tub, new THREE.CylinderGeometry(.079, .079, .035, 28), T('#ff3ad0'), [0, .145, 0]);
    mesh(tub, new THREE.CylinderGeometry(.07, .07, .01, 28), T('#e8e2f0'), [0, .002, 0]);
    r.tub = tub;
  },
  presets({ P, base, hang, planted, h, clamp, PI, TAU }) {
    const steepleHands = (c, y = .36, z = .28) => { c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .02, y, z], pole: [sx * 1, -.5, -.4], shape: 'open' })); return c; };
    return {
      steeple(p, t) { const c = steepleHands(P.stand(p, t)); c.up = [-.05, 0, 0]; c.head = [-.08, 0, .04]; c.face = { eyes: 'half', expr: 'smug', mouth: 'S', sweat: 0 }; return c; },
      present(p, t) { const c = P.stand(p, t); c.hands[1] = { f: 'u', p: [.32, .5, .3], pole: [.6, -1, -.2], shape: 'open' }; c.hands[0] = { f: 'u', p: [-.2, -.02, .06], pole: [-1, 0, -.5], shape: 'fist' };
        c.up = [-.06, .12, 0]; c.head = [-.1, .14, .06]; c.face = { eyes: 'open', expr: 'happy', mouth: 'talk', sweat: 0 }; return c; },
      gloat(p, t) { const c = P.stand(p, t); c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .62, .48 + .03 * Math.sin(t * 3), .12], pole: [sx, -.5, -.3], shape: 'open' })); c.up = [-.12, 0, 0]; c.head = [-.2, 0, 0];
        c.face = { eyes: 'half', expr: 'smug', mouth: 'L', sweat: 0 }; return c; },
      point(p, t) { const c = P.stand(p, t); c.hands[1] = { f: 'u', p: [.18, .45, .62], pole: [.6, -.6, -.3], shape: 'thumb' }; c.up = [.04, -.1, 0]; c.head = [-.05, -.1, 0];
        c.face = { eyes: 'half', expr: 'angry', mouth: 'talk', sweat: 0 }; return c; },
      sit(p, t) { const c = steepleHands(P.stand(p, t), .34, .3); c.hip = [0, -.4, -.12]; c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .13, .09, .4], pole: [sx * .1, 0, 1], plant: 1, pitch: 0 })); c.up = [-.18, 0, 0]; c.head = [.08, 0, 0];
        c.face = { eyes: 'half', expr: 'smug', mouth: 'S', sweat: 0 }; return c; },
      panic(p, t) { const c = P.react(p, t); c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .14, .78, .2], pole: [sx, 0, -.2], shape: 'open' })); c.face = { eyes: 'wide', expr: 'panic', mouth: 'O', sweat: .8 }; return c; },
    }; },
};
const M = folkRig(ctx, cfg), r = M.rig;
function pose(p = {}, t = 0) {
  const pp = Object.assign({}, p); if (p.pose === 'sit' && !p.footL) { /* feet forward, knees bent: handled by folkRig foot overrides */ }
  const o = M.pose(pp, t);
  const dom = typeof p.pose === 'string' ? p.pose : 'stand';
  const tubOn = p.tub ?? dom === 'present'; r.tub.visible = !!tubOn;
  if (tubOn) { const hp = M.anchors.handR || r.hold; const w = r.arms[1].grip.getWorldPosition(new THREE.Vector3()); r.torso.worldToLocal(w); r.tub.position.copy(w).add(V(0, -.02, .05)); }
  const vk = p.visor ?? .8; r.visor.lensM.opacity = .18 + .25 * vk; r.visor.edgeM.color.set(MAG).multiplyScalar(.6 + 1.6 * vk);
  r.root.updateMatrixWorld(true); return o;
}
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { tub: r.tub }, rig: r, presets: M.presets };
}
