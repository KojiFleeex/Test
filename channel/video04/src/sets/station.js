// sets/station.js — P5 NEW LOCATION (OWNER: ACT2): space-station module interior for the S15 "astronauts in zero G" cutaway.
// installStation(S) -> station set, registered once as S.sets.ST (so S.use('ST', t) shows only it and every other S.use hides it),
// plus a floating cartoon astronaut registered as S.chars.astro (bean head in the cast's folkRig style — NOT Zed; S.use hides it).
// Origin WORLD (1200, 0, 0). Module = cylinder along x (radius 2.3, y centre 0), far wall at local z -2.3 carries a big round
// window onto a painted Earth limb + stars (emissive, so it glows). Handrails, lockers, cable runs, strip lights, floating props.
//   ST.set({ t0 })                 t0 = shot start (props drift from it)
//   ST.anchors.centre / window     world V3s
//   astro.pose(p, t)               folkRig pose API (mom.js header) + p.float = { roll, pitch } (rad) tumble; shadow off.
import { folkRig } from '../chars/mom.js';
import { toonKit } from '../chars/nutmeg.js';
export default function installStation(S) {
  if (S.sets.ST) return S.sets.ST;
  const { core, THREE } = S, PI = Math.PI, hash = core.hash, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const origin = V(1200, 0, 0), group = new THREE.Group(); group.position.copy(origin); core.scene.add(group);
  const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const TM = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o));
  const mk = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], par = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const R0 = 2.3, LEN = 12;
  // ---- hull: panelled cylinder (inside faces) ----
  const panTex = core.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#e9ecf2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a9b2c4'; g.lineWidth = 5; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 18; i++) { const x = (i % 4) * 128 + 20 + hash(i) * 60, y = Math.floor(i / 4) % 2 * 128 + 24 + hash(i + 7) * 50; g.fillStyle = ['#ffcf3a', '#5ab0ff', '#ff6a5a', '#c9d0dc'][i % 4];
      g.fillRect(x, y, 26 + hash(i + 3) * 30, 14); g.strokeStyle = '#3a4258'; g.lineWidth = 3; g.strokeRect(x, y, 26 + hash(i + 3) * 30, 14); }
    g.fillStyle = '#3a4258'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 64 + 10) % w, Math.floor(i / 8) * 64 + 8, 3, 0, PI * 2); g.fill(); } }, [6, 3]);
  const hull = mk(new THREE.CylinderGeometry(R0, R0, LEN, 28, 1, true), TM('#ffffff', { map: panTex, side: THREE.BackSide }), [0, 0, 0], [0, 0, PI / 2]);
  hull.castShadow = false;
  // end caps (hatches)
  for (const sx of [-1, 1]) { mk(new THREE.CircleGeometry(R0, 28), TM('#d6dbe6', { side: THREE.DoubleSide }), [sx * LEN / 2, 0, 0], [0, -sx * PI / 2, 0]);
    mk(new THREE.TorusGeometry(.9, .12, 8, 28), TM('#8a94aa'), [sx * (LEN / 2 - .05), 0, 0], [0, PI / 2, 0]);
    mk(new THREE.CircleGeometry(.85, 24), TM('#4a5470', { side: THREE.DoubleSide }), [sx * (LEN / 2 - .04), 0, 0], [0, -sx * PI / 2, 0]); }
  // rib rings
  for (let i = -2; i <= 2; i++) mk(new THREE.TorusGeometry(R0 - .04, .07, 6, 36), TM('#b8c0d0'), [i * 2.4, 0, 0], [0, PI / 2, 0]);
  // ---- big round window on the far wall (local z = -R0) with a painted Earth + stars ----
  const earthTex = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#050818'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.4 + hash(i + 2) * .6})`; g.beginPath(); g.arc(hash(i) * w, hash(i + 50) * h * .55, .8 + hash(i + 9) * 1.8, 0, PI * 2); g.fill(); }
    const cx = w * .5, cy = h * 1.55, r = h * 1.15;
    const at = g.createRadialGradient(cx, cy, r * .98, cx, cy, r * 1.08); at.addColorStop(0, 'rgba(120,200,255,.9)'); at.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = at; g.beginPath(); g.arc(cx, cy, r * 1.08, 0, PI * 2); g.fill();
    const oc = g.createRadialGradient(cx, cy - r * .6, r * .2, cx, cy, r); oc.addColorStop(0, '#3aa8ff'); oc.addColorStop(1, '#1a4ab8'); g.fillStyle = oc; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.clip();
    g.fillStyle = '#5ac85a'; for (const [x, y, rx, ry, a] of [[.3, .62, .16, .07, -.3], [.62, .7, .2, .09, .2], [.85, .58, .1, .05, .5], [.12, .78, .12, .08, .1]]) { g.beginPath(); g.ellipse(x * w, y * h, rx * w, ry * h, a, 0, PI * 2); g.fill(); }
    g.fillStyle = '#d8b46a'; g.beginPath(); g.ellipse(.66 * w, .72 * h, .07 * w, .03 * h, .3, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(hash(i + 30) * w, (.5 + hash(i + 40) * .35) * h, (.05 + hash(i + 3) * .08) * w, .014 * h, hash(i) * .6 - .3, 0, PI * 2); g.fill(); }
    g.restore(); g.strokeStyle = '#150c08'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.stroke(); });
  const WIN = { r: 1.05, y: .25, x: 1.2 };
  const win = mk(new THREE.CircleGeometry(WIN.r, 40), new THREE.MeshBasicMaterial({ map: earthTex, toneMapped: false, color: new THREE.Color(1.15, 1.15, 1.2) }), [WIN.x, WIN.y, -R0 + .22], [0, 0, 0]);
  win.castShadow = win.receiveShadow = false; win.userData.noOutline = true;
  mk(new THREE.TorusGeometry(WIN.r + .06, .14, 10, 40), TM('#8a94aa'), [WIN.x, WIN.y, -R0 + .26]);
  mk(new THREE.CylinderGeometry(WIN.r + .3, WIN.r + .3, .2, 40, 1, true), TM('#c0c8d6', { side: THREE.DoubleSide }), [WIN.x, WIN.y, -R0 + .12], [PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; mk(new THREE.CylinderGeometry(.04, .04, .06, 8), TM('#4a5470'), [WIN.x + Math.cos(a) * (WIN.r + .2), WIN.y + Math.sin(a) * (WIN.r + .2), -R0 + .3], [PI / 2, 0, 0]); }
  const glint = mk(new THREE.RingGeometry(.72, .8, 24, 1, PI * .55, PI * .35), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .45, depthWrite: false }), [WIN.x, WIN.y, -R0 + .24]);
  glint.userData.noOutline = true; glint.castShadow = false;
  // ---- interior dressing ----
  const rail = TM('#ffcf3a');
  for (const [z, y] of [[-1.55, 1.45], [-1.55, -1.45], [1.6, 1.4]]) { mk(new THREE.CylinderGeometry(.035, .035, 3.2, 8), rail, [-3.6, y, z], [0, 0, PI / 2]); mk(new THREE.CylinderGeometry(.035, .035, 2.4, 8), rail, [4.4, y, z], [0, 0, PI / 2]); }
  // lockers / racks along the walls (left + right of the window)
  const rackM = TM('#cdd3de'), darkM = TM('#3a4258');
  for (const [x, z, ry] of [[-2.6, -1.75, 0], [-4.6, -1.7, 0], [3.9, -1.75, 0], [-3.2, 1.75, PI], [1.2, 1.8, PI]]) {
    const g = new THREE.Group(); g.position.set(x, -.2, z); g.rotation.y = ry; group.add(g);
    mk(new THREE.BoxGeometry(1.5, 1.9, .5), rackM, [0, 0, 0], [0, 0, 0], [1, 1, 1], g);
    for (let i = 0; i < 3; i++) { mk(new THREE.BoxGeometry(1.3, .5, .06), TM(['#5ab0ff', '#e9ecf2', '#ff8a5a'][(i + Math.round(x)) % 3 < 0 ? 0 : (i + Math.round(Math.abs(x))) % 3]), [0, .6 - i * .6, .27], [0, 0, 0], [1, 1, 1], g);
      mk(new THREE.BoxGeometry(.3, .06, .04), darkM, [0, .6 - i * .6, .31], [0, 0, 0], [1, 1, 1], g); } }
  // screen panel with a heartbeat-ish readout
  const scrTex = core.canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#0a1a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4affb0'; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, h * .55 + Math.sin(x * .09) * 18 + (x % 64 === 32 ? -40 : 0)); g.stroke(); g.fillStyle = '#4affb0'; g.font = 'bold 26px sans-serif'; g.fillText('0.00 G', 12, 34); });
  const scr = mk(new THREE.PlaneGeometry(.9, .56), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }), [3.0, .55, -1.95], [0, -.45, 0]); scr.userData.noOutline = true; scr.castShadow = false;
  // cable runs on the ceiling
  for (const [z, c] of [[-.5, '#ff5a4a'], [-.35, '#3a8aff'], [.4, '#2ac0a0']]) mk(new THREE.CylinderGeometry(.03, .03, LEN - .4, 6), TM(c), [0, Math.sqrt(R0 * R0 - z * z) - .1, z], [0, 0, PI / 2]);
  // strip lights (emissive -> bloom)
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.5), toneMapped: false });
  for (const sz of [-1, 1]) { const l = mk(new THREE.BoxGeometry(LEN - 1.5, .06, .18), lampM, [0, R0 * .82, sz * R0 * .52], [sz * .55, 0, 0]); l.userData.noOutline = true; l.castShadow = false; }
  // floating props: wrench, pen, food pouch, water blob, checklist
  const props = [];
  const fp = (obj, p, spin, drift) => { group.add(obj); obj.traverse(m => { if (m.isMesh) m.castShadow = true; }); props.push({ obj, p, spin, drift }); return obj; };
  { const g = new THREE.Group(); mk(new THREE.BoxGeometry(.42, .05, .03), TM('#9aa4b8'), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); mk(new THREE.TorusGeometry(.06, .025, 6, 12, PI * 1.5), TM('#9aa4b8'), [.24, 0, 0], [0, 0, -PI * .75], [1, 1, 1], g); fp(g, [-1.6, 1.0, -.6], [.6, .9, .4], [.05, .06, .03]); }
  { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(.015, .015, .22, 8), TM('#ff4a3a'), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); fp(g, [2.4, 1.2, .5], [1.3, .4, .8], [-.04, .03, .02]); }
  { const g = new THREE.Group(); mk(new THREE.BoxGeometry(.16, .22, .05), TM('#ffcf3a'), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); mk(new THREE.CylinderGeometry(.025, .025, .05, 8), TM('#3a4258'), [0, .13, 0], [0, 0, 0], [1, 1, 1], g); fp(g, [-2.7, -.6, .9], [.5, .7, .3], [.04, -.03, .02]); }
  { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshToonMaterial({ color: '#9ad8ff', gradientMap: grad, transparent: true, opacity: .8 })); fp(m, [2.9, -.5, -.3], [0, 0, 0], [-.03, .04, .02]); m.userData.blob = true; }
  { const g = new THREE.Group(); mk(new THREE.BoxGeometry(.24, .32, .01), TM('#ffffff'), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); mk(new THREE.BoxGeometry(.18, .02, .012), darkM, [0, .1, 0], [0, 0, 0], [1, 1, 1], g); mk(new THREE.BoxGeometry(.14, .02, .012), darkM, [0, .04, 0], [0, 0, 0], [1, 1, 1], g); fp(g, [.2, 1.3, .9], [.4, 1.1, .5], [.03, -.02, -.03]); }
  let t0 = 0;
  const anchors = { centre: origin.clone(), window: origin.clone().add(V(WIN.x, WIN.y, -R0 + .22)) };
  const mood = { keyDir: [-3, 6, 5], keyCol: '#f4f8ff', keyI: 2.4, rimA: '#8ad8ff', rimAI: 1.6, rimB: '#ffd8a0', rimBI: 1.2, hemiSky: '#dfe8ff', hemiGround: '#5a6480',
    hemi: .55, exp: 1.0, con: 1.18, sat: 1.1, vig: .38, bloomS: .38, shadowR: 6 };
  const api = { group, origin, anchors, mood, fx: 'interiorWarm', R0, set(p = {}) { t0 = p.t0 || 0; return api; },
    update(t) { const a = t - t0; for (const q of props) { q.obj.position.set(q.p[0] + q.drift[0] * a * 6, q.p[1] + q.drift[1] * a * 6 + Math.sin(a * 1.3 + q.p[0]) * .04, q.p[2] + q.drift[2] * a * 6);
        q.obj.rotation.set(q.spin[0] * a, q.spin[1] * a, q.spin[2] * a); if (q.obj.userData.blob) { const w = Math.sin(a * 5) * .12; q.obj.scale.set(1 + w, 1 - w, 1 + w * .5); } } } };
  S.sets.ST = api;

  // ======================= astronaut (folkRig, bean head, white suit, glass bubble helmet) =======================
  const K = toonKit(core), T = (c, o) => K.T(c, o);
  const SKIN = '#e8b08a', SUIT = '#f4f4f0', SUITD = '#c8ccd6', ORG = '#ff8a2a', HAIR = '#5a3418';
  const suitM = T(SUIT);
  const cfg = {
    name: 'astro', skin: SKIN, ankleH: .1, height: 1.8, step: .3, crawlStep: .2, shadowW: .5, blinkOff: .4, talkSeed: 7,
    leg: { l1: .38, l2: .37, w: .1, r: [.085, .072, .066], mat: suitM },
    shoe(f, sx, { mesh, T }) { const m = T('#e8e8ea'); mesh(f, new THREE.SphereGeometry(1, 18, 12, 0, PI * 2, 0, PI * .55), m, [0, -.08, .04], [.085, .1, .15]);
      mesh(f, new THREE.CylinderGeometry(.075, .08, .12, 16), m, [0, -.03, 0]); mesh(f, new THREE.CylinderGeometry(.088, .09, .03, 18), T('#4a5470'), [0, -.085, .04], [1, 1, 1.7]);
      mesh(f, new THREE.TorusGeometry(.078, .014, 6, 16), T(ORG), [0, .03, 0], [1, 1, 1], [PI / 2, 0, 0]); },
    torso: { prof: [[.001, -.08], [.17, -.08], [.19, .0], [.19, .14], [.2, .28], [.21, .4], [.19, .48], [.12, .54], [.05, .56], [.001, .565]], tz: .85, mat: suitM },
    shoulder: [.19, .47, 0],
    arm: { l1: .3, l2: .29, r: [.07, .062, .058], mat: suitM, hand: 1.0, cuff: ORG, glove: '#f0f0f0' },
    neckY: .56, head: { r: [.2, .26, .2], kx: .08, kz: .04, y: .27 },
    face: { eyeX: .075, eyeY: .04, eyeR: [.05, .06], iris: ['#10202a', '#2a6a9a', '#6ab8e8'], ir: .05, mouthY: -.14, mouthS: .78, browDy: .08, browThick: 1.15,
      nose: { p: [0, -.05], s: [.034, .03, .036] },
      under(g) { g.fillStyle = 'rgba(220,90,80,.28)'; for (const sx of [-1, 1]) { K.ell(g, sx * .13, -.08, .03, .02); g.fill(); } } },
    defaults: { expr: 'surprised', mouth: 'O' },
    dress(r) { const { mesh, lathe, chest, hips, head, torso, torsoR, TZ, HR, headGeo, legs, arms } = r;
      mesh(hips, lathe([[.001, .06], [.19, .06], [.2, .0], [.19, -.1], [.14, -.14], [.001, -.15]], 28), suitM, [0, 0, 0], [1, 1, .85]);
      for (const L of legs) { mesh(L.lo, new THREE.TorusGeometry(.074, .016, 6, 18), T(SUITD), [0, .02, 0], [1, 1, 1], [PI / 2, 0, 0]);
        mesh(L.up, new THREE.TorusGeometry(.086, .014, 6, 18), T(SUITD), [0, .3, 0], [1, 1, 1], [PI / 2, 0, 0]); }
      for (const a of arms) { mesh(a.lo, new THREE.TorusGeometry(.064, .016, 6, 18), T(SUITD), [0, .04, 0], [1, 1, 1], [PI / 2, 0, 0]);
        mesh(a.up, new THREE.SphereGeometry(.09, 14, 10), suitM, [0, 0, 0]);
        mesh(a.lo, new THREE.TorusGeometry(.062, .02, 6, 18), T(ORG), [0, .26, 0], [1, 1, 1], [PI / 2, 0, 0]); }
      // chest control box + flag patch + mission patch
      mesh(chest, new THREE.BoxGeometry(.22, .14, .08), T('#d6dbe6'), [0, .3, torsoR(.3) * TZ + .02]);
      for (let i = 0; i < 3; i++) mesh(chest, new THREE.CylinderGeometry(.018, .018, .03, 10), T(['#ff4a3a', '#ffcf3a', '#4ac0ff'][i]), [-.06 + i * .06, .3, torsoR(.3) * TZ + .07], [1, 1, 1], [PI / 2, 0, 0]);
      mesh(chest, new THREE.BoxGeometry(.08, .05, .01), T('#3a6ad8'), [.12, .42, torsoR(.42) * TZ - .005], [1, 1, 1], [0, .4, 0]);
      mesh(chest, new THREE.CylinderGeometry(.04, .04, .01, 16), T(ORG), [-.13, .42, torsoR(.42) * TZ - .01], [1, 1, 1], [PI / 2 - .1, -.5, 0]);
      // life-support backpack
      mesh(torso, new THREE.BoxGeometry(.4, .5, .2), T('#e4e6ec'), [0, .28, -torsoR(.28) * TZ - .1]);
      mesh(torso, new THREE.BoxGeometry(.3, .08, .04), T('#4a5470'), [0, .44, -torsoR(.28) * TZ - .2]);
      // neck ring + collar
      mesh(torso, new THREE.TorusGeometry(.15, .035, 8, 24), T(SUITD), [0, .56, 0], [1, 1, 1], [PI / 2, 0, 0]);
      // hair cap + ears
      mesh(head, headGeo(1.04, [0, PI * 2, 0, PI * .36], [36, 10]), T(HAIR));
      for (const sx of [-1, 1]) mesh(head, new THREE.SphereGeometry(1, 14, 10), r.skinM, [sx * HR[0] * .98, -.01, -.01], [.026, .05, .04]);
      // glass bubble helmet (no ink outline, transparent) + rim highlight
      const glass = new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .16, depthWrite: false });
      const bub = new THREE.Mesh(new THREE.SphereGeometry(.36, 32, 22), glass); bub.position.set(0, .3, .02); bub.userData.noOutline = true; bub.userData.outline = false; bub.renderOrder = 5; torso.add(bub);
      const hiM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide });
      const hi = new THREE.Mesh(new THREE.TorusGeometry(.3, .018, 6, 24, PI * .45), hiM); hi.position.set(-.02, .33, .2); hi.rotation.set(0, -.3, PI * .55); hi.userData.noOutline = true; hi.userData.outline = false; hi.renderOrder = 6; torso.add(hi);
      r.bubble = bub; },
    presets({ P }) { return {
      float(p, t) { const c = P.stand(p, t); const w = Math.sin(t * 1.1);
        c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * (.42 + .05 * w * sx), .05 + .08 * Math.sin(t * 1.3 + sx), .12], pole: [sx, -.3, -.4], shape: 'open' }));
        c.up = [-.06, 0, .04 * w]; c.head = [-.08, .1 * w, 0]; c.face = { eyes: 'wide', expr: 'surprised', mouth: 'O', sweat: 0 }; return c; } }; },
  };
  const M = folkRig({ core, R: S.R }, cfg), r = M.rig;
  const pose = (p = {}, t = 0) => { const o = M.pose(Object.assign({ shadow: 0 }, p), t); const f = p.float || {};
    if (f.roll || f.pitch) { M.root.rotateZ(f.roll || 0); M.root.rotateX(f.pitch || 0); M.root.updateMatrixWorld(true); } return o; };
  const astro = { root: M.root, pose, info: M.info, anchors: M.anchors, rig: r, presets: M.presets };
  S.chars.astro = astro;
  api.astro = astro;
  return api;
}
