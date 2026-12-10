// CAT — the house cat (grey tabby, lime eyes), W06 full video (S09-S11). OWNER: W06 builder.
// Same look as the pilot's cliffhanger props (tabby tail #c0c4d2/#34384a, lime eyes #d8ff4a, ears #4a4e5e / #e89aa8).
// Real size (scale 1): shoulder ~.22 m, nose-to-rump ~.42 m (story 25 cm x .886). Faces +z at rotY 0.
// build(ctx) -> { root, pose(p, t), info }   pose() is a pure function of (p, t):
//   pos [x,y,z] floor point under the belly, rotY, scale (uniform, about pos)
//   pose 'sphinx' | 'sit' | 'stand' | 'crouch' | 'pounce' | 'slide'   (k blends from 'from' to pose: from + k 0..1)
//   wiggle 0..1 (crouch: butt wiggle on twos = pounce anticipation), stretch 0..1 (pounce body stretch)
//   pupil 0..1 (0 = slit, 1 = fully dilated), look [yaw, pitch] rad, eyes 'open'|'half'|'closed', blink true (auto)
//   tail 0..2 swish amplitude, squash 0..1 (slide/impact: flatter + wider), mouth 'closed'|'open'|'hiss'
// Secondary motion: breathing, ear twitches, whisker sway, tail S-curl wave, auto blink (3 f every ~2.7 s).
export default function build(ctx) {
  const core = ctx.core, { THREE, V, clamp, lerp, hash } = core, PI = Math.PI;
  const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const T = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
  const stripeTex = core.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#c0c4d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4e62';
    for (let i = 0; i < 9; i++) { const x = i / 9 * w + 6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 14, h * .5, x - 4, h * .82); g.lineTo(x + 9, h * .82); g.quadraticCurveTo(x + 26, h * .5, x + 12, 0); g.fill(); } });
  const furM = T('#ffffff', { map: stripeTex }), furP = T('#c0c4d2'), darkM = T('#4a4e5e'), creamM = T('#eef0f4'), pinkM = T('#e89aa8'), noseM = T('#d87a8c');
  const root = new THREE.Group(); root.visible = false; ctx.core.scene.add(root);
  const mk = (g, m, par = root) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const sph = new THREE.SphereGeometry(1, 28, 18), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), cone = new THREE.ConeGeometry(1, 1, 4);
  const body = mk(sph, furP), chest = mk(sph, creamM), haunch = [mk(sph, furP), mk(sph, furP)];
  const head = new THREE.Group(); root.add(head);
  const skull = mk(sph, furP, head); skull.scale.set(.082, .072, .075);
  const cheeks = [-1, 1].map(s => { const c = mk(sph, furP, head); c.scale.set(.04, .035, .04); c.position.set(s * .05, -.022, .02); return c; });
  const muzzle = mk(sph, creamM, head); muzzle.scale.set(.036, .026, .028); muzzle.position.set(0, -.022, .058);
  const nose = mk(sph, noseM, head); nose.scale.set(.011, .008, .008); nose.position.set(0, -.008, .084);
  const mouthM = new THREE.MeshBasicMaterial({ color: '#2a1018' }); const mouth = new THREE.Mesh(sph, mouthM); mouth.scale.set(.016, .002, .006); mouth.position.set(0, -.036, .078); mouth.userData.outline = false; head.add(mouth);
  const ears = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .05, .05, -.005); head.add(g);
    const e = mk(cone, darkM, g); e.scale.set(.03, .06, .03); e.position.y = .028; e.rotation.y = PI / 4;
    const ii = mk(cone, pinkM, g); ii.scale.set(.017, .036, .017); ii.position.set(0, .022, .012); ii.rotation.y = PI / 4; ii.userData.outline = false; return g; });
  const eyeM = new THREE.MeshBasicMaterial({ color: '#d8ff4a', toneMapped: false }), pupM = new THREE.MeshBasicMaterial({ color: '#101008', toneMapped: false }), glintM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const eyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .036, .008, .062); g.rotation.y = s * .32; head.add(g);
    const e = new THREE.Mesh(sph, eyeM); e.scale.set(.022, .019, .01); g.add(e);
    const p = new THREE.Mesh(sph, pupM); p.scale.set(.005, .017, .006); p.position.z = .006; g.add(p);
    const gl = new THREE.Mesh(sph, glintM); gl.scale.setScalar(.004); gl.position.set(-.007, .007, .011); g.add(gl); e.userData.outline = false; p.userData.outline = false; gl.userData.outline = false; return { g, e, p }; });
  const lidM = T('#c0c4d2'); const lids = eyes.map(({ g }) => { const l = new THREE.Mesh(sph, lidM); l.scale.set(.024, .021, .012); l.position.z = .002; l.userData.outline = false; g.add(l); return l; });
  const wM = new THREE.LineBasicMaterial({ color: '#f4f4f8' }); const whisk = new THREE.Group(); head.add(whisk);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const gg = new THREE.BufferGeometry().setFromPoints([V(s * .02, -.02 - i * .006, .07), V(s * .11, -.01 - i * .016, .05)]); const l = new THREE.Line(gg, wM); l.userData.outline = false; whisk.add(l); }
  const legs = [0, 1, 2, 3].map(() => ({ up: mk(cyl, furP), paw: mk(sph, creamM) }));
  const NT = 14, tailSeg = []; for (let i = 0; i < NT; i++) tailSeg.push(mk(sph, i % 3 === 1 ? darkM : furP));
  // FULL1: tapered tube tail = one cylinder per segment (radius tapers root -> tip) + same-radius joints (no bead chain)
  const tR = u => .019 * (1 - .55 * u), tubeSeg = []; for (let i = 0; i < NT - 1; i++) { const g = new THREE.CylinderGeometry(tR((i + 1) / (NT - 1)), tR(i / (NT - 1)), 1, 10, 1, true); tubeSeg.push(mk(g, i % 4 === 2 ? darkM : furP)); }
  chest.visible = false; haunch.forEach(h => h.visible = false);   // FULL1: one smooth body form (no cream patch / haunch seams)
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _d = V(0, 0, 0), _q = new THREE.Quaternion(), UP = V(0, 1, 0);
  const limb = (L, a, b, r) => { _d.copy(b).sub(a); const len = Math.max(1e-3, _d.length()); L.up.position.copy(a).addScaledVector(_d, .5); L.up.scale.set(r, len, r);
    L.up.quaternion.setFromUnitVectors(UP, _d.normalize()); L.paw.position.copy(b); L.paw.scale.set(r * 1.25, r * .8, r * 1.5); };
  // pose table (local metres): body centre / body scale / head pos / head pitch / front paw / back paw / shoulder / hip
  const P = {
    stand:  { b: [0, .17, 0], bs: [.1, .095, .2], h: [0, .27, .2], hp: 0, fp: [.05, .012, .13], bp: [.055, .012, -.14], sh: .14, hip: .15, tl: .15 },
    sit:    { b: [0, .13, -.04], bs: [.1, .12, .15], h: [0, .3, .08], hp: -.05, fp: [.04, .012, .1], bp: [.07, .02, -.06], sh: .16, hip: .07, tl: 0 },
    sphinx: { b: [0, .075, -.02], bs: [.105, .075, .2], h: [0, .19, .17], hp: -.05, fp: [.04, .012, .26], bp: [.08, .03, -.1], sh: .06, hip: .05, tl: -.1 },
    crouch: { b: [0, .095, -.03], bs: [.1, .075, .21], h: [0, .14, .21], hp: .12, fp: [.045, .012, .17], bp: [.07, .03, -.12], sh: .08, hip: .11, tl: .25 },
    pounce: { b: [0, .16, 0], bs: [.085, .08, .27], h: [0, .21, .3], hp: .05, fp: [.04, .1, .36], bp: [.05, .1, -.33], sh: .12, hip: .12, tl: .4 },
    slide:  { b: [0, .06, 0], bs: [.14, .055, .21], h: [0, .1, .22], hp: .2, fp: [.11, .012, .24], bp: [.12, .012, -.2], sh: .04, hip: .04, tl: .6 } };
  const mixP = (A, B, k) => { const o = {}; for (const key in A) o[key] = Array.isArray(A[key]) ? A[key].map((v, i) => lerp(v, B[key][i], k)) : lerp(A[key], B[key], k); return o; };
  function pose(p = {}, t = 0) {
    root.visible = true; const s = p.scale ?? 1, pos = p.pos || [0, 0, 0];
    root.position.set(pos[0], pos[1], pos[2]); root.rotation.set(0, p.rotY || 0, 0); root.scale.setScalar(s);
    const to = P[p.pose || 'sphinx'] || P.sphinx, Q = p.from && P[p.from] ? mixP(P[p.from], to, clamp(p.k ?? 1)) : to;
    const br = 1 + .03 * Math.sin(t * 2 * PI * .45), sq = clamp(p.squash || 0), st = clamp(p.stretch || 0);
    const tq = Math.floor(t * 15) / 15, wig = (p.wiggle || 0) * Math.sin(tq * 2 * PI * 3.2);
    body.position.set(Q.b[0] + wig * .012, Q.b[1], Q.b[2]); body.scale.set(Q.bs[0] * br * (1 + .35 * sq), Q.bs[1] * br * (1 - .4 * sq) * (1 - .15 * st), Q.bs[2] * (1 + .3 * st));
    body.rotation.set(-.12 * st, 0, wig * .08);
    chest.position.set(0, Q.b[1] - .005, Q.b[2] + Q.bs[2] * .62); chest.scale.set(Q.bs[0] * .72, Q.bs[1] * .82, Q.bs[2] * .34);
    haunch.forEach((m, i) => { const sx = i ? 1 : -1; m.position.set(sx * Q.bs[0] * .62 + wig * .02, Q.b[1] - Q.bs[1] * .15 + Math.abs(wig) * .01, Q.b[2] - Q.bs[2] * .55); m.scale.set(.05, .06 * (1 - .3 * sq), .07); });
    // head: nose leads, look + breathing nod; pitch toward the prey in crouch
    const lk = p.look || [0, 0]; head.position.set(Q.h[0] + wig * .006, Q.h[1] * (1 - .35 * sq) + .003 * Math.sin(t * 2 * PI * .45), Q.h[2] + .04 * st);
    head.rotation.set(Q.hp + lk[1], lk[0], 0); head.scale.set(1 + .2 * sq, 1 - .15 * sq, 1);
    // ears: idle twitch (2 f) every ~2.3 s, flat back in crouch / slide
    const tw = (Math.floor(t * 30) % 69) < 2 ? .35 : 0, flat = clamp(((p.pose === 'crouch' || p.pose === 'slide') ? 1 : 0) * (p.k ?? 1));
    ears.forEach((g, i) => { const sx = i ? 1 : -1; g.rotation.set(-.6 * flat, 0, -sx * (.22 + .6 * flat) + (i ? tw : 0)); });
    // eyes: pupil dilation, blink (3 f every 81 f, per-cat offset), half lids
    const pu = clamp(p.pupil ?? .1), f = Math.floor(t * 30 + 17) % 81, bl = p.blink !== false && f < 3, lidK = p.eyes === 'closed' || bl ? 1 : p.eyes === 'half' ? .5 : 0;
    eyes.forEach(({ p: pp }, i) => { pp.scale.set(.005 + .012 * pu, .017 - .003 * pu, .006); pp.position.x = (p.gaze ? p.gaze[0] : 0) * .006; });
    lids.forEach(l => { l.visible = lidK > .05; l.position.y = .021 * (1 - lidK); l.scale.y = .021 * Math.max(.1, lidK); });
    mouth.scale.set(.016, p.mouth === 'open' || p.mouth === 'hiss' ? .012 : .002, .006);
    whisk.rotation.set(0, 0, .04 * Math.sin(t * 2 * PI * .7));
    // legs (shoulder / hip sockets on the body, paws planted at the table positions)
    const Bz = Q.b[2], bl2 = Q.bs[2];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, fr], i) => { const sock = _a.set(sx * Q.bs[0] * .55, Q.b[1] - Q.bs[1] * .3, Bz + fr * bl2 * .62);
      const tgt = fr > 0 ? Q.fp : Q.bp, pw = _b.set(sx * tgt[0], tgt[1], tgt[2] + (fr > 0 ? .02 * st : -.02 * st));
      if (p.pose === 'stand' && p.walk) { const ph = t * p.walk * 2 * PI + (i === 0 || i === 3 ? 0 : PI); pw.z += .05 * Math.sin(ph); pw.y += .02 * Math.max(0, Math.cos(ph)); }
      limb(legs[i], sock.clone(), pw.clone(), .018); });
    // tail: S-curl wave from the rump, swish amplitude p.tail
    const ta = p.tail ?? .6, tb = V(0, Q.b[1] + .01, Bz - bl2 * .92);
    for (let i = 0; i < NT; i++) { const u = i / (NT - 1), w = Math.sin(t * 2 * PI * .55 - u * 3.2) * ta, up = Q.tl + .9 * u * u;
      const x = .1 * w * u, y = tb.y + .2 * u * (Q.tl + .5) + .04 * Math.sin(u * PI) , z = tb.z - .14 * u - .05 * u * u * (1 - up);
      tailSeg[i].position.set(x + .03 * Math.sin(u * 4 + t * 1.3) * ta, Math.max(.012, y + up * .08 * u), z); tailSeg[i].scale.setScalar(tR(u) / .019 * .019 * (1 + 0 * - .35 * u)); }
    for (let i = 0; i < NT - 1; i++) { const A = tailSeg[i].position, B = tailSeg[i + 1].position, c = tubeSeg[i]; _d.copy(B).sub(A); const len = Math.max(1e-4, _d.length());
      c.position.copy(A).addScaledVector(_d, .5); c.scale.set(1, len, 1); c.quaternion.setFromUnitVectors(UP, _d.normalize()); }
    tailSeg.forEach((m, i) => m.material = i % 4 === 2 || i % 4 === 3 ? darkM : furP);
    root.updateMatrixWorld(true);
    return { head: head.getWorldPosition(V(0, 0, 0)), nose: nose.getWorldPosition(V(0, 0, 0)) };
  }
  return { root, pose, info: { height: .3, shoulder: .22, length: .42 } };
}
