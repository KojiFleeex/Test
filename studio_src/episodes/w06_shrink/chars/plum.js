// MRS. PLUM — sweet old neighbour lady (~1.35 m incl. bun). OWNER: W05_CHARS. Short + round: silver curls with a big bun,
// round gold glasses, pearl necklace, lilac cardigan over a white blouse, plum skirt, beige stockings, black shoes.
//
// build(ctx) -> { root, pose(p, t), info, anchors:{handL, handR, hold, head, chest}, rig, presets }
// POSE API: identical to mom.js (shared folkRig; read the header there): pos, rotY, pose/from/to/k/t0/dur, expr, eyes, gaze,
//   mouth ('talk' / viseme letters), sweat, blush, sag, tremble, flat, hit, lean, look, hand/foot overrides, shadow.
//   Default face: expr 'happy' (soft brows, rosy cheeks), mouth 'S' sweet smile.
// PRESETS    generic: stand, walk (small steps), talk, react, wave, strain_stand, crawl, lie_flat (try lieLook .4 for "polite")
//            plum:    wave_small   dainty fingers-wave at shoulder height
//                     hand_up      both hands up high, presenting something above her head (S12: hands up Biscuit).
//                                  anchors.hold = between the hands (parent Biscuit there, or use pose().hold)
//                     hold_front   holds something at her tummy with both hands (Biscuit in her arms)
//                     polite_flat  10G: lie_flat, face turned to camera side, polite smile, one hand raised a little
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI, clamp } = K;
const SKIN = '#f4d3c4', LILAC = '#a985e0', LILACD = '#7c5ab8', PLUM = '#7d3a8c', PLUMD = '#5a2466', HAIR = '#e4e6f0', HAIRD = '#b9bccd', GOLD = '#d9a635';
const T = (c, o) => K.T(c, o);
const cardM = T(LILAC);
const cfg = {
  name: 'plum', skin: SKIN, ankleH: .06, height: 1.36, step: .15, crawlStep: .13, shadowW: .55, blinkOff: 2.3, talkSeed: 9,
  leg: { l1: .2, l2: .2, w: .085, r: [.07, .055, .045], mat: T('#dcb39c') },
  shoe(f, sx, { mesh, T }) { mesh(f, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .55), T('#26202e'), [0, -.05, .035], [.058, .065, .1]);
    mesh(f, new THREE.CylinderGeometry(.06, .062, .022, 18), T('#14101a'), [0, -.052, .03], [1, 1, 1.7]);
    mesh(f, new THREE.BoxGeometry(.1, .012, .02), T('#26202e'), [0, -.01, .055], [1, 1, 1], [.3, 0, 0]);
    mesh(f, new THREE.SphereGeometry(.01, 8, 6), T(GOLD), [sx * .05, -.012, .055]); },
  torso: { prof: [[.001, -.06], [.17, -.06], [.19, .0], [.205, .1], [.2, .2], [.18, .29], [.16, .36], [.12, .41], [.05, .44], [.001, .445]], tz: .85, mat: cardM },
  shoulder: [.16, .37, 0],
  arm: { l1: .22, l2: .21, r: [.058, .05, .046], mat: cardM, hand: .74, cuff: LILACD },
  neckY: .43, head: { r: [.215, .225, .2], kx: .04, kz: .03, y: .21 },
  face: { eyeX: .078, eyeY: .025, eyeR: [.048, .054], iris: ['#1c2c48', '#4d72a8', '#a9c8f0'], ir: .055, lashes: true, mouthY: -.115, mouthS: .6, browDy: .085, browThick: .7,
    browCol: '#9a9cb0', nose: { p: [0, -.045], s: [.026, .022, .024] },
    under(g, s) { g.fillStyle = 'rgba(240,120,140,.28)'; for (const sx of [-1, 1]) { K.ell(g, sx * .12, -.06, .04, .028); g.fill(); } },
    paint(g, s) { g.strokeStyle = 'rgba(120,70,80,.55)'; g.lineWidth = .003; g.lineCap = 'round';
      for (const sx of [-1, 1]) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(sx * .14, .03 + (i - 1) * .014); g.lineTo(sx * .165, .035 + (i - 1) * .022); g.stroke(); }
        g.beginPath(); g.moveTo(sx * .055, -.07); g.quadraticCurveTo(sx * .075, -.1, sx * .06, -.13); g.stroke(); }
      for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-.05, .14 + i * .018); g.quadraticCurveTo(0, .15 + i * .018, .05, .14 + i * .018); g.stroke(); } } },
  defaults: { expr: 'happy', mouth: 'S' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, headGeo, legs, arms, onHead } = r;
    // skirt follows the thighs
    const skirt = new THREE.Group(); skirt.position.y = .02; hips.add(skirt); r.skirt = skirt;
    mesh(skirt, lathe([[.001, .06], [.2, .06], [.215, -.02], [.24, -.14], [.255, -.24], [.001, -.24]], 40), T(PLUM), [0, 0, 0], [1, 1, .88]);
    mesh(skirt, new THREE.TorusGeometry(.255, .012, 6, 40), T(PLUMD), [0, -.238, 0], [1, .88, 1], [PI / 2, 0, 0]);
    // blouse strip + cardigan edges + buttons + pockets + collar
    mesh(chest, lathe([[torsoR(.12) + .004, .12], [torsoR(.25) + .004, .25], [torsoR(.36) + .004, .36], [torsoR(.42) + .003, .42]], 12, -PI * .1, PI * .2), T('#fbf7f0', { side: THREE.DoubleSide }), [0, 0, 0], [1, 1, TZ]);
    for (const sx of [-1, 1]) { const pts = []; for (let y = -.05; y <= .42; y += .05) { const a = sx * (y > .12 ? .1 * PI : .02 * PI + (y + .05) / .17 * .08 * PI); pts.push(V(Math.sin(a) * (torsoR(y) + .008), y, Math.cos(a) * (torsoR(y) + .008) * TZ)); }
      mesh(chest, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .013, 6), T(LILACD)); }
    for (let i = 0; i < 4; i++) { const y = .32 - i * .1, a = .1 * PI * (y > .12 ? 1 : .6); mesh(chest, new THREE.SphereGeometry(.014, 10, 8), T('#f6e6ff'), [Math.sin(a) * (torsoR(y) + .016), y, Math.cos(a) * (torsoR(y) + .016) * TZ]); }
    for (const sx of [-1, 1]) mesh(chest, new THREE.BoxGeometry(.085, .075, .012), T(LILACD), [sx * .12, .04, torsoR(.04) * TZ * .92], [1, 1, 1], [0, sx * .55, 0]);
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(sx * .07, .01, sx * .075, -.04); s.quadraticCurveTo(sx * .03, -.05, 0, -.02);
      mesh(chest, new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 1 }), T('#fbf7f0'), [0, .435, torsoR(.42) * TZ - .015], [1, 1, 1], [-.45, 0, 0]); }
    // pearls
    { const pg = new THREE.SphereGeometry(.013, 10, 8), pm = T('#fdf8ff'); for (let i = 0; i < 18; i++) { const a = -PI * .5 + i / 17 * PI; mesh(chest, pg, pm, [Math.sin(a) * .085, .405 - .05 * Math.cos(a) ** 2 * 0 - .03 * Math.cos(a), Math.cos(a) * .085 + .045]); } }
    // cuffs on the sleeves
    for (const a of arms) mesh(a.lo, new THREE.TorusGeometry(.045, .012, 6, 16), T(LILACD), [0, .2, 0], [1, 1, 1], [PI / 2, 0, 0]);
    // hair: curly silver helmet + big bun + hairpin
    const hm = T(HAIR, { side: THREE.DoubleSide }), hd = T(HAIRD);
    mesh(head, headGeo(1.08, [PI / 2 + PI * .25, PI * 1.5, 0, PI * .66], [36, 20]), hm);
    mesh(head, headGeo(1.085, [0, PI * 2, 0, PI * .34], [36, 10]), hm);
    const cg = new THREE.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = u * HR[0] * .78; const o = new THREE.Group(); onHead(o, x, HR[1] * (.52 + .12 * u * u), .016); head.add(o); mesh(o, cg, i % 2 ? hd : hm, [0, 0, 0], [.04, .036, .022]); }
    for (let i = 0; i < 15; i++) { const a = -PI * .72 + i / 14 * PI * 1.44, x = Math.sin(a) * HR[0] * 1.05, z = -Math.cos(a) * HR[2] * 1.05; mesh(head, cg, i % 2 ? hd : hm, [x, -HR[1] * (.18 + .12 * (i % 2)), z], [.032, .034, .032]); }
    const bun = new THREE.Group(); bun.position.set(0, HR[1] * 1.0, -HR[2] * .25); head.add(bun);
    mesh(bun, new THREE.SphereGeometry(1, 22, 16), hm, [0, .05, 0], [.12, .1, .11]);
    mesh(bun, new THREE.TorusGeometry(.085, .02, 8, 24), hd, [0, .03, 0], [1, 1, .9], [PI / 2, 0, 0]);
    const pin = new THREE.CatmullRomCurve3([V(-.13, .08, .02), V(0, .14, .03), V(.13, .1, .0)]); mesh(bun, new THREE.TubeGeometry(pin, 12, .006, 6), T(GOLD));
    mesh(bun, new THREE.SphereGeometry(.016, 10, 8), T('#e8508a'), [.13, .1, .0]);
    // glasses: round gold rims, bridge, temples (follow the head; lenses are faint and unlit)
    const FC = r.cfg.face, rim = new THREE.TorusGeometry(FC.eyeR[0] * 1.34, .0055, 8, 28), lens = new THREE.CircleGeometry(FC.eyeR[0] * 1.31, 24);
    const lensM = new THREE.MeshBasicMaterial({ color: '#dff2ff', transparent: true, opacity: .14, depthWrite: false });
    for (const sx of [-1, 1]) { const g = new THREE.Group(); onHead(g, sx * FC.eyeX, FC.eyeY, .03); head.add(g); mesh(g, rim, T(GOLD));
      const l = new THREE.Mesh(lens, lensM); l.userData.outline = false; l.renderOrder = 4; g.add(l);
      const tp = new THREE.CatmullRomCurve3([V(sx * (FC.eyeX + FC.eyeR[0] * 1.34), FC.eyeY, r.surfZ(FC.eyeX, FC.eyeY) + .03), V(sx * HR[0] * .98, FC.eyeY + .01, .05), V(sx * HR[0] * 1.02, FC.eyeY - .01, -.03)]);
      mesh(head, new THREE.TubeGeometry(tp, 10, .005, 5), T(GOLD)); }
    { const bz = r.surfZ(0, FC.eyeY + .01) + .035; mesh(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-FC.eyeX + FC.eyeR[0] * 1.31, FC.eyeY + .005, bz - .008), V(0, FC.eyeY + .02, bz), V(FC.eyeX - FC.eyeR[0] * 1.31, FC.eyeY + .005, bz - .008)]), 8, .006, 5), T(GOLD)); }
    // ears
    for (const sx of [-1, 1]) mesh(head, new THREE.SphereGeometry(1, 12, 10), r.skinM, [sx * HR[0] * 1.0, -.03, -.0], [.025, .045, .035]);
  },
  presets({ P, base, hang, planted, h, clamp, PI, TAU }) { return {
    wave_small(p, t) { const c = P.stand(p, t), w = Math.sin(TAU * 3 * t); c.hands[1] = { f: 'u', p: [.2, .45 + .015 * w, .22], pole: [1, -1, -.2], shape: 'open' }; c.head = [-.02, 0, .1];
      c.face = { eyes: 'happy', expr: 'happy', mouth: 'S', sweat: 0 }; return c; },
    hand_up(p, t) { const c = P.stand(p, t); c.hands = [-1, 1].map(sx => ({ f: 'w', p: [sx * .3, h.AL * .82, .16], pole: [sx, -.6, -.2], shape: 'open' })); c.up = [-.08, 0, 0]; c.head = [-.25, 0, 0];
      c.tremble = .3; c.face = { eyes: 'open', expr: 'happy', mouth: 'talk', sweat: .2 }; return c; },
    hold_front(p, t) { const c = P.stand(p, t); c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .15, .12, .28], pole: [sx, -.6, -.3], shape: 'open' })); c.head = [.12, 0, 0];
      c.face = { eyes: 'happy', expr: 'happy', mouth: 'S', sweat: 0 }; return c; },
    polite_flat(p, t) { const c = P.lie_flat({ ...p, lieLook: p.lieLook ?? .45 }, t); c.hands[1] = { f: 'g', p: [h.SW + .18, .18, h.HIPH + h.SHY + .28], pole: [1, 0, 0], shape: 'open' };
      c.face = { eyes: 'open', expr: 'happy', mouth: 'S', sweat: .1 }; return c; },
  }; },
};
const M = folkRig(ctx, cfg);
return { root: M.root, pose: M.pose, info: M.info, anchors: M.anchors, rig: M.rig, presets: M.presets };
}
