// props_act3.js — P5 extras for ACT 3 (OWNER: ACT3). Imported by shots/act3.js only.
// build(S, own) -> { vista, showVista(t, o), dustRing(pos, t, t0, o), VC }
//   vista      town-edge field south of the back row (town-local centre VC = [6, 0, 74]): grass patch, running-track strip,
//              fence, trees + the jump-height comparison lineup: high-jump standards + bar (2.45 m WR), basketball hoop
//              (rim 3.05 m), giraffe (~5 m), metre ruler 0..6 m. Camera looks SOUTH (+z) from the town side, so screen-right
//              = -x: lineup positions are given as screen-x `lx` (left -> right) and mapped to town x = VC.x - lx.
//   VX(lx, y, lz)  field-local screen coords -> world [x,y,z] (lz = depth away from the camera, +z).
//   showVista(t, o) shows the field; o.lines {hj, hoop, gir, zed} 0..1 grows the glowing height lines.
//   dustRing(pos, t, t0, {r=3, life=.9, color, op=.85})  inked-free soft ground dust ring expanding + fading (2 pooled).
export default function build(S, own) {
  const { THREE, core, sets: { T } } = S, V = S.V, PI = Math.PI;
  const clamp = S.clamp, seg = S.seg;
  const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const TM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
  const noInk = m => { m.userData.noOutline = true; m.userData.outline = false; m.castShadow = m.receiveShadow = false; return m; };
  const VC = [6, 0, 74];
  const VX = (lx, y, lz = 0) => [600 + VC[0] - lx, y, VC[2] + lz];
  const loc = (lx, y, lz = 0) => [VC[0] - lx, y, VC[2] + lz];          // town-local (children of T.group)

  const vista = own(new THREE.Group()); T.group.add(vista);
  const put = (m, p, parent = vista) => { m.position.set(...p); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  // ground: lighter mown grass patch + rubber track strip + chalk lines
  { const g = new THREE.Mesh(new THREE.CircleGeometry(30, 40), TM('#78b85a')); g.rotation.x = -PI / 2; g.position.set(...loc(0, -.2, 2)); g.receiveShadow = true; noInk(g); g.receiveShadow = true; vista.add(g);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.2), TM('#d0623e')); tr.rotation.x = -PI / 2; tr.position.set(...loc(0, -.17, -3.2)); noInk(tr); tr.receiveShadow = true; vista.add(tr);
    for (const dz of [-4.75, -1.65]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(36, .08), new THREE.MeshBasicMaterial({ color: '#fff6e8' })); l.rotation.x = -PI / 2; l.position.set(...loc(0, -.16, dz)); noInk(l); vista.add(l); }
    // picket fence behind the lineup
    const fM = TM('#fff4e0'); for (let i = 0; i < 30; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.1, .05), fM); put(p, loc(-14.5 + i, .35, 6.5)); }
    for (const y of [.15, .65]) put(new THREE.Mesh(new THREE.BoxGeometry(30, .1, .05), fM), loc(0, y, 6.55));
    // a few round trees for depth
    const lf = [TM('#4ea84a'), TM('#79c04a'), TM('#e0903a')], trk = TM('#7a5034');
    [[-15, 9, 1.3], [-11, 13, 1.0], [12.5, 8, 1.2], [16, 12, 1.5], [9, 16, .9], [-4, 18, 1.1]].forEach(([x, z, s], i) => {
      put(new THREE.Mesh(new THREE.CylinderGeometry(.15 * s, .2 * s, 2.2 * s, 6), trk), loc(x, 1.1 * s - .2, z));
      const c = put(new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 0), lf[i % 3]), loc(x, 2.8 * s, z)); c.scale.y = 1.15; }); }

  // ---- high jump: two striped standards + crossbar at 2.45 m + blue landing mat ----
  const HJ = -8.2;
  { const stripe = core.canvasTex(16, 128, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8463a'; g.fillRect(0, i * h / 16, w, h / 16); } });
    const sM = TM('#ffffff', { map: stripe }), bM = TM('#ffffff', { map: core.canvasTex(128, 8, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#222244' : '#ffd23a'; g.fillRect(i * w / 10, 0, w / 10, h); } }) });
    for (const s of [-1, 1]) { put(new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3.0, 8), sM), loc(HJ + s * 2.0, 1.3, 0));
      put(new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, .08, 10), TM('#3a3a4a')), loc(HJ + s * 2.0, -.16, 0)); }
    const bar = put(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 4.1, 8), bM), loc(HJ, 2.45 - .2, 0)); bar.rotation.z = PI / 2;
    put(new THREE.Mesh(new THREE.BoxGeometry(4.6, .6, 2.6), TM('#3a7ae0')), loc(HJ, .1, 1.7)); }
  // ---- basketball hoop: rim at 3.05 m ----
  const HP = -3.4;
  { const pole = TM('#5a6070'); put(new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 3.55, 8), pole), loc(HP, 1.57, 1.1));
    const arm = put(new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .8), pole), loc(HP, 3.25 - .2, .7));
    const bbTex = core.canvasTex(180, 105, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8463a'; g.lineWidth = 7; g.strokeRect(62, 46, 56, 42); g.strokeRect(4, 4, w - 8, h - 8); });
    put(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, .06), [TM('#dddddd'), TM('#dddddd'), TM('#dddddd'), TM('#dddddd'), TM('#ffffff', { map: bbTex }), TM('#ffffff', { map: bbTex })]), loc(HP, 3.45 - .2, .3));
    const rim = put(new THREE.Mesh(new THREE.TorusGeometry(.23, .025, 6, 20), TM('#ff6a1a')), loc(HP, 3.05 - .2, -.02)); rim.rotation.x = PI / 2;
    const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; pts.push(V(Math.cos(a) * .23, 0, Math.sin(a) * .23), V(Math.cos(a + .3) * .14, -.42, Math.sin(a + .3) * .14)); }
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#ffffff' })); net.userData.noOutline = true; net.position.set(...loc(HP, 3.05 - .2, -.02)); vista.add(net);
    const ball = put(new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), TM('#ff7a2a')), loc(HP - .7, -.08, -.9)); }
  // ---- giraffe (~5 m to the ossicones), body along screen-x, head on the left side of the screen... faces +lx (toward Zed) ----
  const GR = 1.6;
  const gir = new THREE.Group(); gir.position.set(...loc(GR, -.2, .3)); vista.add(gir);
  const girNeck = new THREE.Group();
  { const spots = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6c24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8682a';
      for (let i = 0; i < 26; i++) { const x = (i * 97) % w, y = (i * 61 + (i % 3) * 37) % h, r = 16 + (i * 13) % 14; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + i; g.lineTo(x + Math.cos(a) * r * (1 + .25 * Math.sin(i + k)), y + Math.sin(a) * r); } g.fill(); } });
    spots.wrapS = spots.wrapT = THREE.RepeatWrapping;
    const sk = TM('#ffffff', { map: spots }), dk = TM('#6a3a1a'), hoofM = TM('#3a2418');
    const add = (geo, m, p, parent = gir) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.castShadow = true; parent.add(o); return o; };
    // the giraffe faces -x in town-local = +lx (screen right, toward Zed)
    const body = add(new THREE.SphereGeometry(1, 14, 10), sk, [0, 2.15, 0]); body.scale.set(1.25, .62, .55);
    for (const [x, z] of [[-.75, -.28], [-.75, .28], [.8, -.28], [.8, .28]]) { add(new THREE.CylinderGeometry(.09, .07, 1.85, 7), sk, [x, 1.0, z]); add(new THREE.CylinderGeometry(.1, .1, .14, 7), hoofM, [x, .07, z]); }
    const tail = add(new THREE.CylinderGeometry(.025, .02, .9, 5), sk, [1.25, 1.8, 0]); tail.rotation.z = -.35; add(new THREE.SphereGeometry(.08, 6, 5), dk, [1.42, 1.38, 0]);
    girNeck.position.set(-.95, 2.35, 0); gir.add(girNeck);
    const neck = add(new THREE.CylinderGeometry(.17, .3, 2.25, 9), sk, [0, 1.05, 0], girNeck); neck.rotation.z = .28;
    const mane = add(new THREE.BoxGeometry(.08, 2.0, .06), dk, [.18, 1.05, 0], girNeck); mane.rotation.z = .28;
    const head = new THREE.Group(); head.position.set(-.32, 2.2, 0); girNeck.add(head);
    const hd = add(new THREE.SphereGeometry(.3, 12, 9), sk, [-.12, 0, 0], head); hd.scale.set(1.5, .8, .75);
    add(new THREE.SphereGeometry(.2, 10, 8), TM('#f0d8a0'), [-.48, -.06, 0], head).scale.set(1, .8, .9);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.035, .04, .32, 6), sk, [.08, .34, s * .1], head); add(new THREE.SphereGeometry(.06, 6, 5), dk, [.08, .5, s * .1], head);
      const ear = add(new THREE.ConeGeometry(.07, .26, 6), sk, [.2, .16, s * .22], head); ear.rotation.x = s * 1.2;
      add(new THREE.SphereGeometry(.065, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-.22, .1, s * .19], head);
      add(new THREE.SphereGeometry(.035, 6, 5), new THREE.MeshBasicMaterial({ color: '#141018' }), [-.26, .1, s * .225], head); } }
  // ---- metre ruler 0..6 m next to Zed's launch spot ----
  const RL = 7.4, ZL = 5.2;
  { const rt = core.canvasTex(96, 1024, (g, w, h) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1426';
      for (let i = 0; i <= 60; i++) { const y = h - i / 60 * h, big = i % 10 === 0, mid = i % 5 === 0; g.fillRect(0, y - (big ? 3 : 1.5), big ? 56 : mid ? 36 : 18, big ? 6 : 3); }
      g.font = 'bold 34px sans-serif'; g.textAlign = 'right'; for (let m = 1; m <= 5; m++) g.fillText(m + '', w - 6, h - m / 6 * h + 12); });
    put(new THREE.Mesh(new THREE.BoxGeometry(.34, 6, .1), [TM('#ffd23a'), TM('#ffd23a'), TM('#ffd23a'), TM('#ffd23a'), TM('#ffffff', { map: rt }), TM('#ffffff', { map: rt })]), loc(RL, 2.8, .4)).rotation.y = PI;
    put(new THREE.Mesh(new THREE.BoxGeometry(.7, .16, .5), TM('#3a3a4a')), loc(RL, -.14, .4)); }
  // ---- glowing height lines (grow from the ruler to the object) ----
  const lineM = c => noInk(new THREE.Mesh(new THREE.BoxGeometry(1, .045, .045), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })));
  const hl = { hj: [2.45, HJ - 2.2, '#ffe14a'], hoop: [3.05, HP - .3, '#ff9a3a'], gir: [5.0, GR - 1.4, '#7ad8ff'], zed: [5.0, ZL - .4, '#ffffff'], half: [.5, ZL - .6, '#a8ff8a'] };
  const hlM = {}; for (const k in hl) { hlM[k] = lineM(hl[k][2]); vista.add(hlM[k]); }
  const showVista = (t, o = {}) => { vista.visible = true;
    girNeck.rotation.z = .06 * Math.sin(t * 1.3);
    const ln = o.lines || {};
    for (const k in hl) { const m = hlM[k], kk = clamp(ln[k] || 0); m.visible = kk > .01; if (!m.visible) continue; const [y, x0] = hl[k], x1 = RL - .2;
      const xa = x1 - (x1 - x0) * kk; m.scale.x = Math.max(.01, x1 - xa); m.position.set(...loc((x1 + xa) / 2, y - .2, -.1)); } };
  // y note: the field ground sits at y -.2 (town grass level), so every prop height h is placed at h - .2.

  // ---- dust rings (2 pooled, soft cel ring decals on the ground) ----
  const ringTex = core.canvasTex(256, 256, (g, w, h) => { g.translate(w / 2, h / 2);
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = 96 + 10 * Math.sin(i * 2.3); g.fillStyle = i % 3 ? 'rgba(255,246,228,.95)' : 'rgba(236,222,200,.95)';
      g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 22 + 8 * Math.sin(i * 1.7), 0, PI * 2); g.fill(); } });
  const rings = [0, 1].map(() => { const m = own(noInk(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, color: '#ffffff' })))); m.rotation.x = -PI / 2; m.renderOrder = 5; core.scene.add(m); return m; });
  let ri = 0;
  const dustRing = (pos, t, t0, o = {}) => { const age = t - t0, life = o.life || .9; if (age < 0 || age > life) return; const m = rings[(ri++) % 2], p = Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z];
    const k = age / life, r = (o.r || 3) * (1 - Math.pow(1 - k, 3)) + .2; m.visible = true; m.position.set(p[0], p[1] + .04, p[2]); m.scale.set(r, r, 1);
    m.material.opacity = (o.op ?? .85) * (1 - k * k); m.material.color.set(o.color || '#ffffff'); };
  const resetRings = () => { ri = 0; };
  return { vista, VC, VX, showVista, dustRing, resetRings, LINEUP: { HJ, HP, GR, ZL, RL } };
}
