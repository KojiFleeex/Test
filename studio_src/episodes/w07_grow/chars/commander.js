// COMMANDER — deadpan army officer (~1.85 m incl. cap). Barrel chest, square jaw, grey walrus moustache, olive field
// uniform with tan belt + chest ribbons, peaked officer cap with gold badge, aviator shades on the cap, black boots.
// Prop: red/white megaphone.
//
// build(ctx) -> { root, pose(p, t), info, anchors, props:{mega}, rig, presets }
// POSE API: identical to mom.js (shared folkRig). Default face: expr 'determined', mouth 'S'.
// PRESETS    generic + commander:  megaphone (megaphone up to the mouth, left hand on hip, talk), salute, point (arm forward,
//            megaphone down), arms_crossed
// MEGA       mega true|false (default on in megaphone/point)
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI } = K;
const SKIN = '#c98b62', OLIVE = '#5b6a3a', OLIVED = '#3f4a28', TAN = '#b58a52', BOOT = '#1e1a18', STACHE = '#c9c4ba';
const T = (c, o) => K.T(c, o);
const uniM = T(OLIVE);
const cfg = {
  name: 'commander', skin: SKIN, ankleH: .09, height: 1.85, step: .3, crawlStep: .2, shadowW: .6, blinkOff: 1.3, talkSeed: 11, hangX: .06,
  leg: { l1: .36, l2: .36, w: .1, r: [.075, .06, .05], mat: T(OLIVED) },
  shoe(f, sx, { mesh, T }) { const m = T(BOOT);
    mesh(f, new THREE.CylinderGeometry(.062, .066, .2, 16), m, [0, .02, 0]);
    mesh(f, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI * .55), m, [0, -.07, .05], [.075, .08, .14]);
    mesh(f, new THREE.CylinderGeometry(.075, .078, .03, 18), T('#0e0c0b'), [0, -.075, .045], [1, 1, 1.9]); },
  torso: { prof: [[.001, -.06], [.17, -.06], [.18, .0], [.19, .14], [.22, .3], [.235, .42], [.2, .5], [.12, .55], [.001, .56]], tz: .78, mat: uniM },
  shoulder: [.22, .45, 0],
  arm: { l1: .3, l2: .29, r: [.06, .05, .042], mat: uniM, hand: 1.0, cuff: OLIVED },
  neckY: .55, head: { r: [.21, .24, .2], kx: -.22, kz: .03, y: .24 },
  face: { eyeX: .075, eyeY: .045, eyeR: [.038, .03], iris: ['#1a1206', '#4a3a1c', '#8a7a4c'], ir: .05, mouthY: -.14, mouthS: .62, browDy: .055, browThick: 2.0, browCol: '#a8a294',
    nose: { p: [0, -.03], s: [.04, .035, .04] } },
  defaults: { expr: 'determined', mouth: 'S' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, legs, arms } = r;
    mesh(torso, new THREE.CylinderGeometry(.07, .08, .1, 14), r.skinM, [0, .57, 0]);
    mesh(hips, lathe([[.001, .06], [.18, .06], [.19, 0], [.185, -.09], [.13, -.12], [.001, -.13]], 28), T(OLIVED), [0, 0, 0], [1, 1, .8]);
    for (const L of legs) mesh(L.lo, new THREE.CylinderGeometry(.068, .06, .16, 14), T(BOOT), [0, L.L2 - .1, 0]);   // boot shafts over the shins
    mesh(chest, new THREE.TorusGeometry(torsoR(.02) + .004, .028, 8, 40), T(TAN), [0, .02, 0], [1, TZ, 1], [PI / 2, 0, 0]);
    mesh(chest, new THREE.BoxGeometry(.07, .05, .02), T('#d9b24a'), [0, .02, torsoR(.02) * TZ + .025]);
    // collar, pockets, ribbons, epaulettes
    for (const sx of [-1, 1]) { mesh(chest, new THREE.BoxGeometry(.1, .08, .015), T(OLIVED), [sx * .1, .3, torsoR(.3) * TZ], [1, 1, 1], [-.1, sx * .2, 0]);
      mesh(chest, new THREE.BoxGeometry(.09, .025, .1), T(TAN), [sx * .2, .5, 0], [1, 1, 1], [0, 0, sx * -.2]);
      const c = mesh(chest, new THREE.BoxGeometry(.1, .1, .012), T(OLIVE), [sx * .05, .53, .09], [1, 1, 1], [-.5, sx * .6, sx * .2]); }
    const rib = ['#c0392b', '#2a5bd0', '#e9c349', '#2a9d8f', '#ffffff', '#8e44ad'];
    rib.forEach((c, i) => mesh(chest, new THREE.BoxGeometry(.03, .016, .01), T(c), [-.15 + (i % 3) * .032, .38 - Math.floor(i / 3) * .02, torsoR(.38) * TZ + .002], [1, 1, 1], [-.1, -.2, 0]));
    for (const a of arms) mesh(a.lo, new THREE.TorusGeometry(.046, .01, 6, 16), T(OLIVED), [0, a.L2 - .05, 0], [1, 1, 1], [PI / 2, 0, 0]);
    // moustache (3D walrus) + square jaw
    const st = new THREE.Group(); r.onHead(st, 0, -.105, .006); head.add(st);
    for (const sx of [-1, 1]) { const m = mesh(st, new THREE.SphereGeometry(1, 16, 10), T(STACHE), [sx * .05, -.005, .01], [.06, .028, .03]); m.rotation.z = sx * -.35; }
    mesh(head, new THREE.BoxGeometry(.3, .1, .2), r.skinM, [0, -.17, .02], [1, 1, 1]);
    for (const sx of [-1, 1]) { const e = mesh(head, new THREE.SphereGeometry(1, 14, 10), r.skinM, [sx * HR[0] * .98, -.01, -.01], [.03, .055, .04]); e.rotation.z = sx * .2; }
    // peaked cap
    const capM = T(OLIVE, { side: THREE.DoubleSide });
    mesh(head, r.headGeo(1.08, [0, PI * 2, 0, PI * .3], [36, 10]), capM);
    mesh(head, new THREE.CylinderGeometry(HR[0] * 1.28, HR[0] * 1.08, .11, 32, 1, true), capM, [0, HR[1] * .9, -.01], [1, 1, 1.05]);
    mesh(head, new THREE.CylinderGeometry(HR[0] * 1.28, HR[0] * 1.28, .02, 32), capM, [0, HR[1] * .95 + .045, -.01], [1, 1, 1.05]);
    mesh(head, new THREE.TorusGeometry(HR[0] * 1.1, .016, 6, 32), T('#2a2218'), [0, HR[1] * .82, 0], [1, 1.05, 1], [PI / 2, 0, 0]);
    { const s = new THREE.Shape(); s.absellipse(0, 0, HR[0] * .9, .13, PI, PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1, curveSegments: 20 });
      g.rotateX(PI / 2); const br = mesh(head, g, T('#141210'), [0, HR[1] * .78, HR[2] * .72]); br.rotation.set(-.35, PI, 0); }
    mesh(head, new THREE.CylinderGeometry(.035, .035, .012, 6), T('#e8c350'), [0, HR[1] * .98, HR[2] * .95], [1, 1, 1], [PI / 2 - .3, 0, 0]);
    // megaphone
    const mega = new THREE.Group(); mega.visible = false; torso.add(mega);
    mesh(mega, new THREE.CylinderGeometry(.13, .045, .3, 24, 1, true), T('#e8e4dc', { side: THREE.DoubleSide }), [0, 0, .15], [1, 1, 1], [PI / 2, 0, 0]);
    mesh(mega, new THREE.TorusGeometry(.13, .015, 6, 24), T('#c0392b'), [0, 0, .3]);
    mesh(mega, new THREE.CylinderGeometry(.04, .04, .1, 12), T('#c0392b'), [0, 0, -.02], [1, 1, 1], [PI / 2, 0, 0]);
    mesh(mega, new THREE.BoxGeometry(.03, .12, .04), T('#2a2a2a'), [0, -.08, .0]);
    r.mega = mega;
  },
  presets({ P, PI }) {
    return {
      megaphone(p, t) { const c = P.talk(p, t); c.hands[1] = { f: 'u', p: [.16, .6, .3], pole: [.8, -.6, -.2], shape: 'fist' }; c.hands[0] = { f: 'u', p: [-.2, .02, -.02], pole: [-1, .4, .3], shape: 'fist' };
        c.up = [-.04, 0, 0]; c.head = [-.05, 0, 0]; c.face = { eyes: 'half', expr: 'determined', mouth: 'talk', sweat: 0 }; return c; },
      salute(p, t) { const c = P.stand(p, t); c.hands[1] = { f: 'u', p: [.12, .74, .16], pole: [1, 0, -.2], shape: 'open' }; c.face = { eyes: 'open', expr: 'determined', mouth: 'S', sweat: 0 }; return c; },
      point(p, t) { const c = P.stand(p, t); c.hands[1] = { f: 'u', p: [.2, .44, .6], pole: [.6, -.6, -.3], shape: 'thumb' }; c.hands[0] = { f: 'u', p: [-.24, .1, .1], pole: [-1, -.4, -.3], shape: 'fist' };
        c.face = { eyes: 'half', expr: 'determined', mouth: 'talk', sweat: 0 }; return c; },
      arms_crossed(p, t) { const c = P.stand(p, t); c.hands = [{ f: 'u', p: [.12, .3, .2], pole: [-1, -.6, .2], shape: 'fist' }, { f: 'u', p: [-.12, .33, .22], pole: [1, -.6, .2], shape: 'fist' }];
        c.face = { eyes: 'half', expr: 'determined', mouth: 'S', sweat: 0 }; return c; },
    }; },
};
const M = folkRig(ctx, cfg), r = M.rig;
function pose(p = {}, t = 0) {
  const o = M.pose(p, t), dom = typeof p.pose === 'string' ? p.pose : 'stand';
  const on = p.mega ?? (dom === 'megaphone' || dom === 'point'); r.mega.visible = !!on;
  if (on) { const g = (dom === 'point' ? r.arms[0] : r.arms[1]).grip.getWorldPosition(new THREE.Vector3()); r.torso.worldToLocal(g); r.mega.position.copy(g);
    r.mega.rotation.set(dom === 'point' ? .9 : -.1, dom === 'point' ? 0 : -.35, 0); r.mega.position.x -= dom === 'point' ? 0 : .06; }
  r.root.updateMatrixWorld(true); return o;
}
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { mega: r.mega }, rig: r, presets: M.presets };
}
