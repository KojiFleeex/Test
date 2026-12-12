// PETE — always-cheerful delivery guy (~1.95 m incl. cap). OWNER: W05_CHARS. Tall + lanky, long oval head, big nose,
// royal-blue uniform (yellow collar/pocket, "PETE" badge), navy shorts, striped knee socks, brown work boots, blue cap
// with a yellow brim. Prop: the running-gag FRAGILE package (cardboard, red labels, tape, 4 damage stages).
//
// build(ctx) -> { root, pose(p, t), info, anchors:{handL, handR, hold, head, chest}, props:{box}, rig, presets }
// POSE API: identical to mom.js (shared folkRig; read the header there): pos, rotY, pose/from/to/k/t0/dur, expr, eyes, gaze,
//   mouth ('talk' lip flap or cue.viseme letters), sweat, blush, sag, tremble, flat, hit, lean, look, hand/foot overrides, shadow.
// PRESETS    generic: stand, walk, talk, react, wave, strain_stand, crawl, lie_flat
//            pete:    carry        box held at the chest with both hands (default face: big grin)
//                     carry_walk   walk cycle (planted feet, phase = distance / info.walkCycle) while carrying the box
//                     offer        arms out, presents the box ("Sign here!")
//                     shrug        palms up, shoulders + brows up, head tilt ("Cool, I'll leave it.")
//                     thumbs_up    right thumbs-up at chest height, grin ("Terms apply.")
//                     crawl_box    10G crawl with the box strapped on his back (phase as crawl)
//                     flattened    10G: lie_flat pinned under the box on his back (S10)
// BOX        box 'auto' (default: shown in carry/carry_walk/offer -> hands; crawl_box/flattened -> back) | 'hands' | 'back' |
//            'none' | 'free' (box keeps whatever parent/transform the shot gave props.box; Pete does not touch it)
//            boxDamage 0..3: 0 pristine, 1 dented + extra tape, 2 crushed + cracked label, 3 squashed flat-ish, flaps
//            torn, "FRAGILE" stamp cracked. boxSquash 0..1 extra vertical squash (e.g. the moment it lands on him).
//            props.box: Object3D (origin = bottom centre, label faces +z). Size .44 x .34 x .34 m.
import { folkRig } from './mom.js';
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI, clamp } = K;
const SKIN = '#b8774e', BLUE = '#2a5bd0', BLUED = '#1c3f96', YEL = '#ffc83d', NAVY = '#1f2550', HAIR = '#1d1418', BOOT = '#7a4a2a';
const T = (c, o) => K.T(c, o);
const shirtM = T(BLUE);
const cfg = {
  name: 'pete', skin: SKIN, ankleH: .08, height: 1.95, step: .32, crawlStep: .2, shadowW: .5, blinkOff: .9, talkSeed: 3,
  leg: { l1: .38, l2: .38, w: .085, r: [.052, .042, .035], mat: T(SKIN) },
  shoe(f, sx, { mesh, T }) { const m = T(BOOT);
    mesh(f, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .55), m, [0, -.07, .045], [.068, .08, .13]);
    mesh(f, new THREE.CylinderGeometry(.055, .06, .1, 16), m, [0, -.03, -.005]);
    mesh(f, new THREE.CylinderGeometry(.07, .072, .03, 18), T('#3b2418'), [0, -.072, .04], [1, 1, 1.85]);
    mesh(f, new THREE.TorusGeometry(.056, .01, 6, 16), T('#e9d9b0'), [0, .02, -.005], [1, 1, 1], [PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) mesh(f, new THREE.BoxGeometry(.05, .008, .012), T('#e9d9b0'), [0, -.005 - i * .02, .055 + i * .012], [1, 1, 1], [.5, 0, 0]); },
  torso: { prof: [[.001, -.06], [.14, -.06], [.152, .0], [.142, .12], [.146, .25], [.162, .37], [.155, .44], [.11, .5], [.045, .52], [.001, .525]], tz: .76, mat: shirtM },
  shoulder: [.15, .45, 0],
  arm: { l1: .31, l2: .3, r: [.042, .036, .032], mat: T(SKIN), hand: .85, cuff: SKIN },
  neckY: .52, head: { r: [.235, .3, .225], kx: .1, kz: .05, y: .3 },
  face: { eyeX: .085, eyeY: .045, eyeR: [.056, .066], iris: ['#2a1206', '#6b3a16', '#c98a3a'], ir: .056, mouthY: -.165, mouthS: .82, browDy: .088, browThick: 1.25,
    nose: { p: [0, -.06], s: [.05, .042, .05] },
    under(g) { g.fillStyle = 'rgba(120,50,30,.25)'; for (const sx of [-1, 1]) { K.ell(g, sx * .15, -.09, .035, .022); g.fill(); } } },
  defaults: { expr: 'happy', mouth: 'L' },
  dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, headGeo, legs, arms } = r;
    // neck
    mesh(torso, new THREE.CylinderGeometry(.05, .06, .14, 14), r.skinM, [0, .55, 0]);
    // shorts: pelvis + thigh cuffs on the thigh bones (follow the legs exactly)
    mesh(hips, lathe([[.001, .06], [.15, .06], [.16, .0], [.158, -.1], [.12, -.13], [.001, -.14]], 32), T(NAVY), [0, 0, 0], [1, 1, .8]);
    for (const L of legs) { mesh(L.up, lathe([[.07, -.06], [.075, .0], [.072, .16], [.078, .2], [.06, .2]], 18), T(NAVY), [0, 0, 0]);
      mesh(L.up, new THREE.TorusGeometry(.074, .009, 6, 18), T(YEL), [0, .19, 0], [1, 1, 1], [PI / 2, 0, 0]);
      // knee socks with two stripes
      mesh(L.lo, lathe([[.041, .12], [.043, .2], [.04, .36], [.038, .39]], 16), T('#f4f4f0'), [0, 0, 0]);
      for (const y of [.14, .17]) mesh(L.lo, new THREE.TorusGeometry(.043, .007, 6, 16), T(BLUE), [0, y, 0], [1, 1, 1], [PI / 2, 0, 0]); }
    // short sleeves (on the upper-arm bones) with yellow trim
    for (const a of arms) { mesh(a.up, lathe([[.03, -.06], [.065, -.03], [.068, .06], [.062, .15], [.05, .15]], 18), shirtM);
      mesh(a.up, new THREE.TorusGeometry(.062, .009, 6, 18), T(YEL), [0, .148, 0], [1, 1, 1], [PI / 2, 0, 0]); }
    // collar (yellow, two points), placket, pocket, belt, badge
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(sx * .09, .03); s.lineTo(sx * .05, -.07); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .005, bevelThickness: .004, bevelSegments: 1 });
      mesh(chest, g, T(YEL), [sx * .01, .49, torsoR(.47) * TZ - .02], [1, 1, 1], [-.5, 0, 0]); }
    mesh(chest, new THREE.BoxGeometry(.025, .4, .01), T(BLUED), [0, .26, torsoR(.26) * TZ + .002]);
    for (let i = 0; i < 4; i++) mesh(chest, new THREE.SphereGeometry(.01, 8, 6), T('#f4f4f0'), [0, .42 - i * .1, torsoR(.42 - i * .1) * TZ + .008]);
    mesh(chest, new THREE.BoxGeometry(.08, .08, .015), T(YEL), [-.075, .32, torsoR(.32) * TZ - .002], [1, 1, 1], [-.05, -.35, 0]);
    mesh(chest, new THREE.TorusGeometry(torsoR(.0) + .005, .022, 8, 40), T('#3b2418'), [0, .0, 0], [1, TZ, 1], [PI / 2, 0, 0]);
    mesh(chest, new THREE.BoxGeometry(.06, .045, .02), T('#e8c050'), [0, .0, torsoR(0) * TZ + .02]);
    { const tex = core.canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = BLUE; g.fillRect(0, 0, w, 22);
        g.fillStyle = '#1b1b2a'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PETE', w / 2, 60); });
      const b = mesh(chest, new THREE.BoxGeometry(.09, .034, .006), [T('#fff'), T('#fff'), T('#fff'), T('#fff'), T('#ffffff', { map: tex }), T('#fff')], [.075, .34, torsoR(.34) * TZ + .003], [1, 1, 1], [-.05, .35, 0]); }
    // ears
    for (const sx of [-1, 1]) { const e = mesh(head, new THREE.SphereGeometry(1, 16, 12), r.skinM, [sx * HR[0] * .98, -.01, -.01], [.03, .06, .045]); e.rotation.z = sx * .2;
      mesh(head, new THREE.TorusGeometry(.025, .007, 6, 12), T('#9a5a38'), [sx * (HR[0] * .98 + .02), -.01, -.0], [1, 1.5, 1], [0, sx * PI / 2, 0]); }
    // hair tufts poking out under the cap
    const tuft = new THREE.ConeGeometry(.04, .1, 8);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; mesh(head, tuft, T(HAIR), [Math.sin(a) * HR[0] * .95, HR[1] * .2 - (i % 2) * .04, -Math.cos(a) * HR[2] * .95], [1.1, 1, 1.1], [-2.3, 0, -Math.sin(a) * 1.2]); }
    for (const sx of [-1, 1]) mesh(head, tuft, T(HAIR), [sx * HR[0] * .97, HR[1] * .2, -.05], [1, .8, 1], [0, 0, sx * 2.4]);
    // cap: crown dome + front panel with a package logo + brim + button
    const capM = T(BLUE, { side: THREE.DoubleSide });
    mesh(head, headGeo(1.075, [0, PI * 2, 0, PI * .32], [40, 12]), capM);
    mesh(head, new THREE.TorusGeometry(1, .022, 8, 48), T(BLUED), [0, HR[1] * Math.cos(PI * .32) * 1.07, 0], [HR[0] * 1.07 * Math.sin(PI * .32), HR[2] * 1.07 * Math.sin(PI * .32), 1], [PI / 2, 0, 0]);
    mesh(head, new THREE.SphereGeometry(.022, 10, 8), T(YEL), [0, HR[1] * 1.075, 0]);
    { const tex = core.canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = YEL; g.beginPath(); g.arc(w / 2, h / 2, 110, 0, PI * 2); g.fill();
        g.strokeStyle = '#1b1b2a'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeRect(70, 92, 116, 92); g.beginPath(); g.moveTo(70, 92); g.lineTo(100, 66); g.lineTo(216, 66); g.lineTo(186, 92); g.moveTo(216, 66); g.lineTo(216, 156); g.lineTo(186, 184); g.stroke();
        g.fillStyle = '#c0392b'; g.fillRect(118, 92, 20, 92); });
      const lg = new THREE.Mesh(r.patchGeo(0, HR[1] * .7, .14, .14, .0 + .019, 14, 14), K.decalMat(tex, 3)); lg.position.set(0, 0, 0); lg.scale.setScalar(1.075); lg.userData.outline = false; lg.renderOrder = 3; head.add(lg); }
    { const s = new THREE.Shape(); s.absellipse(0, 0, HR[0] * .95, .19, PI, PI * 2, false); const g = new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 24 });
      g.rotateX(PI / 2); const br = mesh(head, g, T(YEL), [0, HR[1] * .57, HR[2] * .66], [1, 1, 1]); br.rotation.set(-.32, PI, 0); }
    // ---------- the FRAGILE box ----------
    const box = new THREE.Group(); box.name = 'peteBox'; torso.add(box); box.visible = false;
    const BW = .44, BH = .34, BD = .34;
    const card = '#c99558', cardD = '#a8743f';
    const side = (dmg, top) => core.canvasTex(512, 400, (g, w, h) => {
      g.fillStyle = card; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,70,30,.35)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 30 + 6); g.lineTo(w, i * 30 + 10); g.stroke(); }
      if (top) { g.fillStyle = '#e6c98a'; g.fillRect(w * .42, 0, w * .16, h); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
        if (dmg >= 1) { g.save(); g.translate(w * .25, h * .3); g.rotate(.5); g.fillStyle = '#e6c98a'; g.fillRect(-80, -18, 160, 36); g.rotate(-1); g.fillRect(-80, -18, 160, 36); g.restore(); }
        g.save(); g.translate(w * .74, h * .72); g.fillStyle = '#d23a2e'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('↑ UP', 0, 0); g.restore(); return; }
      g.save(); g.translate(w / 2, h * .46); g.rotate(-.06); g.strokeStyle = '#d23a2e'; g.lineWidth = 12; g.strokeRect(-210, -62, 420, 124);
      g.fillStyle = '#d23a2e'; g.font = 'bold 104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRAGILE', 0, 6);
      if (dmg >= 2) { g.strokeStyle = card; g.lineWidth = 9; g.beginPath(); g.moveTo(-40, -70); g.lineTo(-10, -10); g.lineTo(-38, 18); g.lineTo(-5, 75); g.stroke(); }
      g.restore();
      // broken-glass icon + arrows
      g.save(); g.translate(w * .2, h * .84); g.strokeStyle = '#1b1b2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-22, -40); g.lineTo(22, -40); g.lineTo(14, -5); g.quadraticCurveTo(0, 6, -14, -5); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 34); g.moveTo(-16, 36); g.lineTo(16, 36); g.stroke(); if (dmg >= 1) { g.beginPath(); g.moveTo(-6, -40); g.lineTo(2, -24); g.lineTo(-4, -14); g.stroke(); } g.restore();
      g.save(); g.translate(w * .8, h * .84); g.fillStyle = '#1b1b2a'; for (const dx of [-22, 22]) { g.beginPath(); g.moveTo(dx, -42); g.lineTo(dx + 16, -18); g.lineTo(dx + 6, -18); g.lineTo(dx + 6, 30); g.lineTo(dx - 6, 30); g.lineTo(dx - 6, -18); g.lineTo(dx - 16, -18); g.closePath(); g.fill(); } g.restore();
      if (dmg >= 1) { g.fillStyle = 'rgba(80,40,15,.35)'; g.beginPath(); g.ellipse(w * .88, h * .12, 60, 40, .4, 0, PI * 2); g.fill(); }
      if (dmg >= 3) { g.strokeStyle = 'rgba(60,30,10,.8)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * (.1 + i * .2), 0); g.lineTo(w * (.14 + i * .2), h * .25); g.lineTo(w * (.08 + i * .2), h * .45); g.stroke(); } }
    });
    const MATS = [0, 1, 2, 3].map(d => { const s0 = T('#ffffff', { map: side(d, false) }), tp = T('#ffffff', { map: side(d, true) }), pl = T(cardD); return [s0, s0, tp, pl, s0, s0]; });
    const bg = new THREE.BoxGeometry(BW, BH, BD, 6, 4, 4); bg.translate(0, BH / 2, 0);
    const base = Float32Array.from(bg.attributes.position.array);
    const bm = mesh(box, bg, MATS[0]);
    const flaps = [-1, 1].map(sx => { const f = new THREE.Group(); f.position.set(sx * BW / 2, BH, 0); box.add(f); mesh(f, new THREE.BoxGeometry(BW * .5, .006, BD * .96), T(card), [-sx * BW * .25, 0, 0]); f.visible = false; return f; });
    let lastD = -1;
    box.userData.damage = (d) => { d = Math.round(clamp(d, 0, 3)); if (d === lastD) return; lastD = d; bm.material = MATS[d];
      const a = bg.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const x = base[i], y = base[i + 1], z = base[i + 2], u = y / BH;
        const dent = d >= 1 ? Math.max(0, 1 - Math.hypot(x - BW * .5, y - BH, z - BD * .5) / .16) * .06 : 0;
        const crush = d >= 2 ? Math.sin(PI * u) * .025 * (d - 1) : 0;
        a[i] = x * (1 + crush * 1.5) - Math.sign(x) * dent * .3; a[i + 1] = y * (d >= 3 ? .62 : d >= 2 ? .84 : 1) - dent + (d >= 2 ? .02 * x * u : 0); a[i + 2] = z * (1 + crush * 1.5) - Math.sign(z) * dent * .3; }
      bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); bg.computeBoundingSphere();
      flaps.forEach((f, i) => { f.visible = d >= 3; f.position.y = BH * .62; f.rotation.z = (i ? -1 : 1) * -(.9 + .3 * i); }); };
    box.userData.damage(0);
    r.box = box; r.BOX = { BW, BH, BD };
  },
  presets({ P, base, hang, planted, h, clamp, PI, TAU }) {
    const carryHands = (c, z = .3, y = .12, out = .24) => { c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * out, y, z], pole: [sx, -.6, -.3], shape: 'open' })); return c; };
    return {
      carry(p, t) { const c = carryHands(P.stand(p, t)); c.up = [-.04, 0, 0]; c.head = [-.06, 0, 0]; c.face = { eyes: 'open', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
      carry_walk(p, t) { const c = carryHands(P.walk(p, t)); c.up = [-.02, c.up[1] * .4, 0]; c.face = { eyes: 'open', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
      offer(p, t) { const c = carryHands(P.stand(p, t), .5, .2, .25); c.up = [.1, 0, 0]; c.head = [-.08, 0, .1]; c.face = { eyes: 'open', expr: 'happy', mouth: 'talk', sweat: 0 }; return c; },
      shrug(p, t) { const c = P.stand(p, t); c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .4, .22, .2], pole: [sx, -.8, .1], shape: 'open' })); c.up = [-.03, 0, 0]; c.head = [0, 0, .18];
        c.face = { eyes: 'open', expr: 'happy', mouth: 'S', sweat: 0 }; c.shrug = 1; return c; },
      thumbs_up(p, t) { const c = P.stand(p, t); c.hands[1] = { f: 'u', p: [.3, .55, .2], pole: [.6, -1, .2], shape: 'thumb' }; c.up = [0, -.12, 0]; c.head = [-.04, .1, -.1];
        c.face = { eyes: 'happy', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
      crawl_box(p, t) { const c = P.crawl(p, t); c.tremble = .45; c.face = { eyes: 'open', expr: 'happy', mouth: 'W', sweat: .5 }; return c; },
      flattened(p, t) { const c = P.lie_flat(p, t); c.flat = 1.15; c.face = { eyes: 'squeeze', expr: 'happy', mouth: 'L', sweat: .3 }; return c; },
    }; },
};
const M = folkRig(ctx, cfg), r = M.rig, box = r.box, BX = r.BOX;
function pose(p = {}, t = 0) {
  const o = M.pose(p, t);
  const dom = typeof p.pose === 'string' ? p.pose : p.to || p.from || (p.pose ? Object.entries(p.pose).sort((a, b) => b[1] - a[1])[0][0] : 'stand');
  let mode = p.box || 'auto';
  if (mode === 'auto') mode = ['carry', 'carry_walk', 'offer'].includes(dom) ? 'hands' : ['crawl_box', 'flattened'].includes(dom) ? 'back' : 'none';
  if (mode === 'free') return o;
  box.visible = mode !== 'none';
  if (box.parent !== r.torso) r.torso.add(box);
  box.userData.damage(p.boxDamage || 0);
  const sqz = clamp(p.boxSquash || 0);
  box.scale.set(1 + .25 * sqz, 1 - .45 * sqz, 1 + .25 * sqz);
  if (mode === 'hands') { const hp = r.hold.position; box.position.set(hp.x, hp.y - BX.BH * .55, hp.z + .02); box.rotation.set(0, 0, 0); }
  if (mode === 'back') { const f = dom === 'flattened' ? 1.15 : 0; box.position.set(0, r.cfg.shoulder[1] * .5, -(.16 * r.TZ * (1 - .45 * f)) - .005); box.rotation.set(-PI / 2, 0, 0); }
  r.root.updateMatrixWorld(true);
  return o;
}
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { box }, rig: r, presets: M.presets };
}
