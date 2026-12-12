// NEWS ANCHOR — breathless TV anchor (~1.75 m). Big glossy auburn hair helmet with a side swoop, coral blazer with sharp
// lapels over a white blouse, navy skirt, gold earrings, red heels. Prop: handheld mic with a "CH 5" cube.
//
// build(ctx) -> { root, pose(p, t), info, anchors, props:{mic}, rig, presets }
// POSE API: identical to mom.js (shared folkRig). Default face: expr 'happy', mouth 'talk'.
// PRESETS    generic + anchor: report (mic at the chin, free hand gesturing), breaking (leans in, eyes wide, mic up), desk (seated hands)
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI } = K;
const SKIN = '#e6b08c', CORAL = '#ef5b4c', CORALD = '#b83a30', NAVY = '#1f2a55', HAIR = '#9a3a1c', WHITE = '#f8f6f2';
const T = (c, o) => K.T(c, o);
const jM = T(CORAL);
const cfg = {
  name: 'anchor', skin: SKIN, ankleH: .1, height: 1.75, step: .26, crawlStep: .18, shadowW: .45, blinkOff: .2, talkSeed: 13,
  leg: { l1: .36, l2: .37, w: .07, r: [.058, .042, .032], mat: T(SKIN) },
  shoe(f, sx, { mesh, T }) { const m = T('#d2202c');
    mesh(f, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI * .5), m, [0, -.04, .06], [.045, .05, .11]);
    mesh(f, new THREE.CylinderGeometry(.012, .008, .09, 8), m, [0, -.07, -.04]); },
  torso: { prof: [[.001, -.06], [.14, -.06], [.15, .0], [.125, .14], [.14, .28], [.155, .4], [.135, .48], [.06, .52], [.001, .525]], tz: .72, mat: jM },
  shoulder: [.155, .45, 0],
  arm: { l1: .29, l2: .28, r: [.042, .035, .03], mat: jM, hand: .78, cuff: WHITE },
  neckY: .52, head: { r: [.2, .25, .2], kx: .12, kz: .04, y: .28 },
  face: { eyeX: .078, eyeY: .04, eyeR: [.055, .06], iris: ['#14240e', '#3a7a2a', '#9ad07a'], ir: .058, lashes: true, mouthY: -.15, mouthS: .74, browDy: .085, browThick: 1.1, browCol: '#6a2a14',
    nose: { p: [0, -.05], s: [.026, .028, .03] },
    paint(g) { g.fillStyle = 'rgba(230,90,110,.35)'; for (const sx of [-1, 1]) { K.ell(g, sx * .12, -.08, .032, .02); g.fill(); } } },
  defaults: { expr: 'happy', mouth: 'talk' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, legs, arms } = r;
    mesh(torso, new THREE.CylinderGeometry(.045, .05, .12, 14), r.skinM, [0, .54, 0]);
    // pencil skirt as a skirt group following the thighs
    const sk = mesh(hips, lathe([[.001, .06], [.15, .06], [.16, 0], [.165, -.2], [.15, -.36], [.001, -.37]], 28), T(NAVY), [0, 0, 0], [1, 1, .82]);
    // blouse V + lapels + buttons
    mesh(chest, new THREE.ConeGeometry(.07, .2, 3), T(WHITE), [0, .4, torsoR(.4) * TZ - .02], [1, 1, .2], [PI, 0, 0]);
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(sx * .08, .14); s.lineTo(sx * .06, .3); s.lineTo(sx * .01, .3); s.closePath();
      mesh(chest, new THREE.ExtrudeGeometry(s, { depth: .01, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1 }), T(CORALD), [sx * .02, .2, torsoR(.3) * TZ - .012], [1, 1, 1], [-.1, 0, 0]); }
    for (let i = 0; i < 2; i++) mesh(chest, new THREE.SphereGeometry(.012, 8, 6), T('#e8c350'), [0, .14 + i * .08, torsoR(.14 + i * .08) * TZ + .006]);
    // hair helmet: crown cap + side swoop + flip ends
    const hM = T(HAIR);
    mesh(head, r.headGeo(1.08, [PI * .5 + PI * .25, PI * 1.5, 0, PI * .62], [36, 16]), hM);
    mesh(head, r.headGeo(1.09, [0, PI * 2, 0, PI * .34], [36, 10]), hM);
    for (const sx of [-1, 1]) mesh(head, new THREE.SphereGeometry(1, 16, 12), hM, [sx * HR[0] * .95, -HR[1] * .55, -.04], [.075, .09, .11]);
    const sw = mesh(head, new THREE.SphereGeometry(1, 18, 12), hM, [-.05, HR[1] * .66, HR[2] * .52], [.17, .06, .1]); sw.rotation.z = .35;
    for (const sx of [-1, 1]) mesh(head, new THREE.TorusGeometry(.018, .005, 6, 12), T('#e8c350'), [sx * HR[0] * 1.0, -.09, .01], [1, 1, 1], [0, PI / 2, 0]);
    // mic
    const mic = new THREE.Group(); mic.visible = false; torso.add(mic);
    mesh(mic, new THREE.CylinderGeometry(.018, .014, .2, 12), T('#2a2a2e'), [0, -.06, 0]);
    mesh(mic, new THREE.SphereGeometry(.035, 14, 10), T('#5a5a62'), [0, .06, 0]);
    const cube = core.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CH5', w / 2, h / 2 + 3); });
    mesh(mic, new THREE.BoxGeometry(.06, .05, .06), T('#ffffff', { map: cube }), [0, -.005, 0]);
    r.mic = mic;
  },
  presets({ P }) {
    return {
      report(p, t) { const c = P.talk(p, t); c.hands[1] = { f: 'u', p: [.06, .56, .22], pole: [.8, -.7, -.2], shape: 'fist' }; c.face = { eyes: 'open', expr: 'happy', mouth: 'talk', sweat: 0 }; return c; },
      breaking(p, t) { const c = P.talk(p, t); c.hands[1] = { f: 'u', p: [.06, .58, .26], pole: [.8, -.7, -.2], shape: 'fist' }; c.hands[0] = { f: 'u', p: [-.22, .42, .26], pole: [-1, -.4, -.2], shape: 'open' };
        c.up = [.12, 0, 0]; c.face = { eyes: 'wide', expr: 'surprised', mouth: 'talk', sweat: 0 }; return c; },
    }; },
};
const M = folkRig(ctx, cfg), r = M.rig;
function pose(p = {}, t = 0) {
  const o = M.pose(p, t), dom = typeof p.pose === 'string' ? p.pose : 'stand';
  const on = p.mic ?? (dom === 'report' || dom === 'breaking'); r.mic.visible = !!on;
  if (on) { const g = r.arms[1].grip.getWorldPosition(new THREE.Vector3()); r.torso.worldToLocal(g); r.mic.position.copy(g).add(V(0, .05, 0)); }
  r.root.updateMatrixWorld(true); return o;
}
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { mic: r.mic }, rig: r, presets: M.presets };
}
