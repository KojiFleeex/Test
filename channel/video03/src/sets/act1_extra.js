// act1_extra.js — OWNER: ACT1 (P5). Two extra locations for act 1, built once, hidden by default (act1.js hides them on
// every fx.reset, i.e. every S.use()).
//   buildStage(S)   "measuring studio" at (1200,0,0): cyc dome + floor, two platform scales with live kg displays, a grumpy toon
//                   horse (line 2) and a fall-comparison corner at local z=-14: 1 m block vs 10 m tower + crash-test dummy (line 10).
//                   API: show(mode 'horse'|'fall', t) , zedKg(v), horseKg(v), horse(p,t), dummy(p), anchors, O, mood, at(x,y,z)
//   buildCockpit(S) fighter-jet cockpit at (1500,0,0): sky dome that banks, streaking clouds, nose, panel + MFDs, HUD combiner
//                   with live G readout, canopy bow + glass, ejection seat and a cartoon pilot (folkRig, helmet + visor).
//                   API: show(t, {g, roll, speed, pov}), pilot.pose(...), anchors, O, mood, at(x,y,z)
// Everything is a pure function of the arguments (canvas redraws are cached by their text only).
import { toonKit } from '../chars/nutmeg.js';
import { folkRig } from '../chars/mom.js';

const dyn = (THREE, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), t, key: null }; };
const redraw = (d, key, draw) => { if (d.key === key) return; d.key = key; d.g.clearRect(0, 0, d.c.width, d.c.height); draw(d.g, d.c.width, d.c.height); d.t.needsUpdate = true; };
const noInk = o => { o.userData.noOutline = true; o.userData.outline = false; o.castShadow = o.receiveShadow = false; return o; };

// ================================================= STAGE =================================================
export function buildStage(S) {
  const { THREE, core } = S; const K = toonKit(core); const { T, mesh } = K; const PI = Math.PI;
  const O = new THREE.Vector3(1200, 0, 0);
  const g = new THREE.Group(); g.position.copy(O); core.scene.add(g); g.visible = false;
  const at = (x, y, z) => [O.x + x, O.y + y, O.z + z];
  // cyc dome + floor
  const sky = core.canvasTex(32, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d1648'); gr.addColorStop(.38, '#4b33a8');
    gr.addColorStop(.5, '#8a5fe0'); gr.addColorStop(.56, '#4b33a8'); gr.addColorStop(1, '#1d1648'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  sky.wrapS = sky.wrapT = THREE.ClampToEdgeWrapping;
  const dome = noInk(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, depthWrite: false, fog: false })));
  dome.renderOrder = -20; g.add(dome);
  const ftex = core.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5d47b8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a3796'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); } }, [20, 20]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), T('#ffffff', { map: ftex })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; g.add(floor);
  // spotlight pools on the floor (fake, additive)
  const pool = core.canvasTex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,236,200,.55)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const pools = [];
  const addPool = (par, x, z, r) => { const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
    m.rotation.x = -PI / 2; m.position.set(x, .012, z); par.add(m); pools.push(m); return m; };

  // ---------- platform scale with a digital kg display ----------
  const metal = T('#c9d2e6'), dark = T('#2d3350'), red = T('#e8473a');
  function makeScale(par, x, z, w, d, colH = 1.25) {
    const s = new THREE.Group(); s.position.set(x, 0, z); par.add(s);
    mesh(s, new THREE.BoxGeometry(w + .12, .16, d + .12), dark, [0, .08, 0]);
    const plate = mesh(s, new THREE.BoxGeometry(w, .06, d), metal, [0, .19, 0]); plate.receiveShadow = true;
    mesh(s, new THREE.BoxGeometry(w + .02, .03, .05), red, [0, .17, d / 2 + .04]);
    const cx = -w / 2 - .12;
    mesh(s, new THREE.CylinderGeometry(.045, .055, colH, 12), dark, [cx, .16 + colH / 2, -d / 2 + .05]);
    const head = new THREE.Group(); head.position.set(cx, .16 + colH + .2, -d / 2 + .05); head.rotation.y = .25; s.add(head);
    mesh(head, new THREE.BoxGeometry(.92, .42, .14), dark, [0, 0, 0]);
    mesh(head, new THREE.BoxGeometry(.98, .06, .18), red, [0, .24, 0]);
    const D = dyn(THREE, 512, 192);
    const scr = noInk(new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: D.t, toneMapped: false })));
    scr.position.z = .075; head.add(scr);
    const set = (v, warn = false) => redraw(D, Math.round(v) + (warn ? 'w' : ''), (c, W, H) => {
      c.fillStyle = '#0d1a12'; c.fillRect(0, 0, W, H);
      c.font = 'bold 150px MGRound, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
      c.fillStyle = warn ? 'rgba(255,80,60,.18)' : 'rgba(120,255,160,.14)'; c.fillText('888', W - 150, H / 2 + 8);
      c.fillStyle = warn ? '#ff6a4a' : '#8dff9c'; c.shadowColor = c.fillStyle; c.shadowBlur = 18; c.fillText(String(Math.round(v)), W - 150, H / 2 + 8);
      c.shadowBlur = 0; c.font = 'bold 70px MGRound, sans-serif'; c.textAlign = 'left'; c.fillText('kg', W - 135, H / 2 + 22); });
    set(0);
    return { s, plate, head, set, top: .22 };
  }

  // ================= HORSE CORNER (local z ~ 0) =================
  const horseCorner = new THREE.Group(); g.add(horseCorner);
  const scZ = makeScale(horseCorner, -1.5, 0, 1.2, 1.0, 1.0), scH = makeScale(horseCorner, 1.9, 0, 2.9, 1.15, 1.0);
  addPool(horseCorner, -1.5, .3, 2.2); addPool(horseCorner, 1.9, .3, 2.8);
  // equals sign between the scales
  const eq = new THREE.Group(); eq.position.set(-.4, 1.0, .3); horseCorner.add(eq);
  for (const y of [.1, -.1]) mesh(eq, new THREE.BoxGeometry(.5, .1, .1), T('#ffd83a'), [0, y, 0]);
  // ---- toon horse (head toward -x = toward Zed), ground point at the plate centre ----
  const horse = new THREE.Group(); horseCorner.add(horse);
  const HB = T('#b36a3c'), HD = T('#5a321e'), HL = T('#e0ad84'), HF = T('#2a1a14'), WH = T('#ffffff'), BK = T('#141018');
  const body = new THREE.Group(); body.position.set(0, 1.25, 0); horse.add(body);
  mesh(body, new THREE.CapsuleGeometry(.42, .95, 8, 20), HB, [0, 0, 0], [1, 1, .9], [0, 0, PI / 2]);
    const legs = [];
  for (const [lx, lz] of [[-.6, .2], [-.6, -.2], [.62, .2], [.62, -.2]]) { const L = new THREE.Group(); L.position.set(lx, -.15, lz); body.add(L);
    mesh(L, new THREE.CylinderGeometry(.11, .08, .62, 12), HB, [0, -.3, 0]); mesh(L, new THREE.CylinderGeometry(.075, .07, .34, 10), HB, [0, -.78, 0]);
    mesh(L, new THREE.CylinderGeometry(.085, .1, .12, 12), HF, [0, -1.0, .0]); legs.push(L); }
  const neck = new THREE.Group(); neck.position.set(-.72, .22, 0); body.add(neck);
  const nk = mesh(neck, new THREE.CylinderGeometry(.19, .3, .78, 16), HB, [-.26, .24, 0]); nk.rotation.z = .85;
  for (let i = 0; i < 8; i++) mesh(neck, new THREE.ConeGeometry(.09, .32, 8), HD, [.02 - i * .085, .32 + i * .065, 0], [1, 1, .6], [0, 0, .25 + .05 * i]);   // spiky mane
  const head = new THREE.Group(); head.position.set(-.6, .56, 0); neck.add(head);
  mesh(head, new THREE.SphereGeometry(1, 24, 16), HB, [-.14, 0, 0], [.38, .25, .23]);
  mesh(head, new THREE.SphereGeometry(1, 20, 14), HB, [-.36, -.08, 0], [.22, .2, .2]);
  mesh(head, new THREE.SphereGeometry(1, 20, 14), HL, [-.5, -.12, 0], [.18, .16, .19]);
  for (const sz of [-1, 1]) { mesh(head, new THREE.SphereGeometry(.045, 10, 8), BK, [-.64, -.08, sz * .085], [1, .7, 1]);   // nostrils
    mesh(head, new THREE.ConeGeometry(.075, .24, 10), HB, [.05, .27, sz * .1], [1, 1, .7], [sz * .2, 0, -.3]);
    const eye = new THREE.Group(); eye.position.set(-.18, .08, sz * .19); head.add(eye);
    mesh(eye, new THREE.SphereGeometry(.105, 18, 14), WH, [0, 0, 0], [1, 1, .6]); mesh(eye, new THREE.SphereGeometry(.05, 12, 10), BK, [-.03, -.025, sz * .05]);
    mesh(eye, new THREE.SphereGeometry(.11, 18, 10, 0, PI * 2, 0, PI * .45), HD, [0, 0, 0], [1, 1, .65], [0, 0, .3]);   // heavy grumpy lid
    mesh(eye, new THREE.BoxGeometry(.2, .05, .05), BK, [-.01, .13, sz * .04], [1, 1, 1], [0, 0, -.5]);   // angry brow, low toward the nose
    mesh(eye, new THREE.TorusGeometry(.07, .012, 6, 12, PI), BK, [.0, -.11, sz * .02], [1, .5, 1], [0, 0, PI]); }   // eye bag
  for (let i = 0; i < 4; i++) mesh(head, new THREE.ConeGeometry(.06, .26, 8), HD, [.05 - i * .07, .27, (i - 1.5) * .05], [1, 1, 1], [0, 0, .9 + .15 * i]);   // forelock tufts
  const mouthL = mesh(head, new THREE.TorusGeometry(.12, .018, 6, 16, PI * .8), BK, [-.52, -.24, .12], [1, .6, 1], [0, .5, .3 * PI]);   // frown
  const tail = new THREE.Group(); tail.position.set(.9, .18, 0); body.add(tail);
  for (let i = 0; i < 3; i++) { const tl = mesh(tail, new THREE.ConeGeometry(.12, .95, 10), HD, [.18 + .04 * i, -.42, (i - 1) * .06], [1, 1, .8], [PI + (i - 1) * .12, 0, -.35 - .1 * i]); }
  horse.position.set(2.15, scH.top, 0);
  // ================= FALL CORNER (local z = -14) =================
  const fall = new THREE.Group(); fall.position.set(0, 0, -14); g.add(fall);
  addPool(fall, -1.4, .4, 2.2); addPool(fall, 2.2, .4, 2.6);
  const wood = T('#c98a4a'), woodD = T('#8a5428');
  const block = new THREE.Group(); block.position.set(-1.4, 0, 0); fall.add(block);
  mesh(block, new THREE.BoxGeometry(1.0, 1.0, 1.0), wood, [0, .5, 0]);
  for (const y of [.15, .5, .85]) mesh(block, new THREE.BoxGeometry(1.02, .06, 1.02), woodD, [0, y, 0]);
  const tower = new THREE.Group(); tower.position.set(2.2, 0, 0); fall.add(tower);
  const steel = T('#d84a3a'), steelD = T('#8a2a26');
  for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) mesh(tower, new THREE.BoxGeometry(.1, 10, .1), steel, [x, 5, z]);
  for (let y = 1; y <= 9; y += 1) for (const [a, b, r] of [[0, .6, 0], [0, -.6, 0], [.6, 0, PI / 2], [-.6, 0, PI / 2]]) mesh(tower, new THREE.BoxGeometry(1.25, .06, .06), steelD, [a, y, b], [1, 1, 1], [0, r, 0]);
  mesh(tower, new THREE.BoxGeometry(1.5, .14, 1.5), T('#e8e2d0'), [0, 10.05, 0]);
  for (const s of [-1, 1]) mesh(tower, new THREE.BoxGeometry(1.5, .05, .05), T('#ffd83a'), [0, 10.6, s * .72]);
  // ruler poles (red/white metre bands)
  const rulerTex = (n) => core.canvasTex(32, 64 * n, (c, w, h) => { for (let i = 0; i < n * 2; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff3b30'; c.fillRect(0, i * h / (n * 2), w, h / (n * 2)); } });
  const r10 = rulerTex(10); r10.wrapS = r10.wrapT = THREE.ClampToEdgeWrapping; const r1 = rulerTex(1); r1.wrapS = r1.wrapT = THREE.ClampToEdgeWrapping;
  mesh(fall, new THREE.CylinderGeometry(.06, .06, 10, 10), T('#ffffff', { map: r10 }), [3.25, 5, .3]);
  mesh(fall, new THREE.CylinderGeometry(.06, .06, 1, 10), T('#ffffff', { map: r1 }), [-.7, .5, .55]);
  // crash-test dummy (yellow, quadrant markers), ground point at its feet
  const dummy = new THREE.Group(); fall.add(dummy);
  const DY = T('#ffcf2e'), DK = T('#1a1620');
  const mk = core.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffcf2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1620';
    for (const [x, y] of [[.3, .38], [.7, .38]]) { c.beginPath(); c.moveTo(x * w, y * h); c.arc(x * w, y * h, 14, 0, PI / 2); c.arc(x * w, y * h, 14, PI, PI * 1.5); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a1620'; c.beginPath(); c.arc(x * w, y * h, 14, 0, PI * 2); c.stroke(); }
    c.lineWidth = 5; c.beginPath(); c.moveTo(.38 * w, .68 * h); c.lineTo(.62 * w, .68 * h); c.stroke(); });
  mk.wrapS = mk.wrapT = THREE.ClampToEdgeWrapping;
  const dBody = new THREE.Group(); dBody.position.y = .95; dummy.add(dBody);
  mesh(dBody, new THREE.CapsuleGeometry(.2, .35, 6, 14), DY, [0, .18, 0]);
  mesh(dBody, new THREE.BoxGeometry(.34, .05, .3), DK, [0, .05, 0]);
  const dHead = new THREE.Group(); dHead.position.y = .62; dBody.add(dHead);
  const hm = mesh(dHead, new THREE.SphereGeometry(.17, 20, 14), T('#ffffff', { map: mk }), [0, .02, 0], [1, 1.1, 1]); hm.rotation.y = -PI / 2;
  const dArms = [], dLegs = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .25, .42, 0); dBody.add(a); mesh(a, new THREE.CapsuleGeometry(.06, .45, 4, 8), DY, [0, -.26, 0]); mesh(a, new THREE.SphereGeometry(.07, 10, 8), DK, [0, 0, 0]); dArms.push(a);
    const l = new THREE.Group(); l.position.set(s * .11, -.05, 0); dBody.add(l); mesh(l, new THREE.CapsuleGeometry(.075, .65, 4, 8), DY, [0, -.42, 0]); mesh(l, new THREE.BoxGeometry(.12, .06, .22), DK, [0, -.86, .04]); dLegs.push(l); }

  const anchors = { zedScale: V3(at(-1.5, scZ.top, 0)), horseScale: V3(at(1.9, scH.top, 0)), block: V3(at(-1.4, 1.0, -14)), towerTop: V3(at(2.2, 10.12, -14)), tower: V3(at(2.2, 0, -14)), blockBase: V3(at(-1.4, 0, -14)) };
  function V3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
  const mood = { keyDir: [-6, 8, 7], keyCol: '#fff0dc', keyI: 2.7, rimA: '#ff7ad0', rimAI: 1.8, rimB: '#5ff0ff', rimBI: 1.8, hemiSky: '#b6a6ff', hemiGround: '#2a1a50', hemi: .45, exp: 1.02, con: 1.2, sat: 1.18, vig: .36, bloomS: .35, shadowR: 7 };
  return {
    group: g, O, at, anchors, mood,
    show(mode) { g.visible = true; horseCorner.visible = mode === 'horse'; fall.visible = mode === 'fall'; },
    hide() { g.visible = false; },
    zedKg(v, warn) { scZ.set(v, warn); }, horseKg(v, warn) { scH.set(v, warn); },
    plates: { zed: scZ.plate, horse: scH.plate }, heads: { zed: scZ.head, horse: scH.head },
    // horse pose: { y (drop height), squash, look (head yaw toward cam), snort 0..1, tailT, mouth }
    horse(p, t) { const sq = p.squash || 0; horse.position.y = scH.top + (p.y || 0); horse.scale.set(1 + .12 * sq, 1 - .16 * sq, 1 + .08 * sq);
      body.position.y = 1.25 + .015 * Math.sin(t * 3.1); neck.rotation.z = -.08 * (p.snort || 0) + .03 * Math.sin(t * 1.7);
      head.rotation.y = p.look || 0; head.rotation.z = .25 * (p.snort || 0); tail.rotation.x = .35 * Math.sin(t * 4.2 + (p.tailT || 0)); tail.rotation.z = .1 * Math.sin(t * 2.3);
      mouthL.scale.x = 1 + .4 * (p.snort || 0);
      legs.forEach((L, i) => L.rotation.z = i === 0 ? -.35 * (p.stomp || 0) : 0); horse.updateMatrixWorld(true); },
    horseHead() { return head.getWorldPosition(new THREE.Vector3()); },
    // dummy pose: { y (height of the feet above ground), x, rot (tumble rad), squash, arms (0 down..1 flailing up), t }
    dummy(p) { const sq = p.squash || 0; dummy.visible = p.visible !== false; dummy.position.set(2.2 + (p.x || 0), p.y || 0, p.z || 0); dummy.rotation.set(0, p.rotY ?? .5, p.rot || 0);
      dummy.scale.set(1 + .3 * sq, 1 - .45 * sq, 1 + .3 * sq); const a = p.arms || 0, w = Math.sin((p.t || 0) * 30);
      dArms.forEach((A, i) => { A.rotation.z = (i ? 1 : -1) * (.2 + 2.4 * a + .25 * a * w); }); dLegs.forEach((Lg, i) => { Lg.rotation.x = (i ? 1 : -1) * .35 * a * w; Lg.rotation.z = (i ? 1 : -1) * .25 * a; });
      dHead.position.y = .62 + .25 * (p.pop || 0); dHead.rotation.z = .6 * (p.pop || 0); dummy.updateMatrixWorld(true); },
    dummyHead() { return dHead.getWorldPosition(new THREE.Vector3()); },
  };
}

// ================================================= COCKPIT =================================================
export function buildCockpit(S) {
  const { THREE, core } = S; const K = toonKit(core); const { T, mesh } = K; const PI = Math.PI;
  const O = new THREE.Vector3(1500, 0, 0);
  const g = new THREE.Group(); g.position.copy(O); core.scene.add(g); g.visible = false;
  const at = (x, y, z) => [O.x + x, O.y + y, O.z + z];
  // ---- world that banks around the jet: sky dome + ground disc + clouds ----
  const world = new THREE.Group(); g.add(world);
  const skyT = core.canvasTex(32, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f2a7a'); gr.addColorStop(.3, '#2f6fe0'); gr.addColorStop(.47, '#9fe0ff');
    gr.addColorStop(.5, '#f4fbff'); gr.addColorStop(.53, '#9ab88a'); gr.addColorStop(.7, '#4f7a4a'); gr.addColorStop(1, '#2c4430'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  skyT.wrapS = skyT.wrapT = THREE.ClampToEdgeWrapping;
  const dome = noInk(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, depthWrite: false, fog: false })));
  dome.renderOrder = -20; world.add(dome);
  const cloudT = core.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i++) { const x = w * (.18 + .64 * i / 6), y = h * (.58 - .18 * Math.sin(i / 6 * PI)), r = h * (.2 + .12 * Math.sin(i / 6 * PI)); c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
    c.fillRect(w * .15, h * .58, w * .7, h * .14); c.globalCompositeOperation = 'source-atop'; const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(.4, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(150,170,210,.8)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const clouds = [];
  for (let i = 0; i < 18; i++) { const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(1, .5), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, toneMapped: false })));
    m.renderOrder = -10; world.add(m); clouds.push(m); }
  // streak lines (thin white boxes) rushing past, give speed parallax close to the canopy
  const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false, toneMapped: false });
  const streaks = []; for (let i = 0; i < 14; i++) { const m = noInk(new THREE.Mesh(new THREE.BoxGeometry(.02, .02, 3), streakM)); world.add(m); streaks.push(m); }
  // ---- jet: fuselage, nose, cockpit tub ----
  const jet = new THREE.Group(); g.add(jet);
  const GR = T('#7d8aa0'), GD = T('#4a5468'), GK = T('#262b38'), YE = T('#ffcc2a');
  mesh(jet, new THREE.BoxGeometry(1.25, 1.2, 3.2), GR, [0, .18, .2]);                                  // fuselage block (pilot's legs live inside)
  const nose = mesh(jet, new THREE.ConeGeometry(.62, 4.2, 24), GR, [0, .45, -3.5], [1, .8, 1], [-PI / 2, 0, 0]);
  mesh(jet, new THREE.ConeGeometry(.12, .5, 12), GK, [0, .45, -5.75], [1, .8, 1], [-PI / 2, 0, 0]);
  for (const s of [-1, 1]) mesh(jet, new THREE.BoxGeometry(.1, .12, 3.0), GD, [s * .6, .84, .1]);     // canopy rails
  mesh(jet, new THREE.BoxGeometry(1.2, .1, .1), GD, [0, .84, 1.6]);
  // panel + glare shield + MFDs
  mesh(jet, new THREE.BoxGeometry(1.08, .4, .25), GK, [0, .7, -.95]);
  mesh(jet, new THREE.BoxGeometry(1.0, .08, .4), GK, [0, .93, -.95], [1, 1, 1], [-.12, 0, 0]);
  const mfd = dyn(THREE, 256, 256);
  redraw(mfd, 'x', (c, w, h) => { c.fillStyle = '#04130c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#46ff8a'; c.lineWidth = 4; c.strokeRect(10, 10, w - 20, h - 20);
    c.beginPath(); c.arc(w / 2, h / 2, 70, 0, PI * 2); c.stroke(); c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + 50, h / 2 - 40); c.stroke();
    c.fillStyle = '#46ff8a'; for (let i = 0; i < 5; i++) c.fillRect(30, 40 + i * 40, 30 + i * 9, 10); });
  for (const s of [-1, 1]) { const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(.3, .26), new THREE.MeshBasicMaterial({ map: mfd.t, toneMapped: false }))); m.position.set(s * .26, .72, -.82); jet.add(m); }
  // HUD combiner (faces the pilot = +z)
  const hud = dyn(THREE, 512, 512);
  const hudM = new THREE.MeshBasicMaterial({ map: hud.t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.FrontSide });
  const hudP = noInk(new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), hudM)); hudP.position.set(0, 1.2, -.86); hudP.rotation.x = -.18; jet.add(hudP);
  mesh(jet, new THREE.BoxGeometry(.46, .03, .03), GK, [0, .99, -.88]);
  const glassM = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide });
  // canopy: glass half-capsule + bow frames
  const can = noInk(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), glassM)); can.scale.set(.62, .7, 1.9); can.position.set(0, .86, .05); jet.add(can);
  for (const z of [1.2]) { const f = Math.sqrt(Math.max(.05, 1 - (z - .05) ** 2 / 3.61)); mesh(jet, new THREE.TorusGeometry(1, .035 / f, 8, 32, PI), GK, [0, .86, z], [.63 * f, .71 * f, 1]); }
  // seat
  mesh(jet, new THREE.BoxGeometry(.6, .9, .16), GD, [0, 1.0, .5]);
  mesh(jet, new THREE.BoxGeometry(.52, .3, .1), T('#3b4a6a'), [0, 1.36, .43]);
  for (let i = 0; i < 4; i++) mesh(jet, new THREE.BoxGeometry(.06, .2, .05), i % 2 ? GK : YE, [-.09 + i * .06, 1.55, .5], [1, 1, 1], [0, 0, .4]);
  // stick
  const stick = new THREE.Group(); stick.position.set(.12, .55, -.35); jet.add(stick);
  mesh(stick, new THREE.CylinderGeometry(.025, .03, .45, 10), GK, [0, .22, 0]); mesh(stick, new THREE.CapsuleGeometry(.04, .08, 4, 8), GK, [0, .47, 0]);
  // ---- pilot (folkRig): olive flight suit, white helmet + dark visor, oxygen mask on a hose ----
  const OL = '#6f7b46', OLD = '#4b5530';
  const suitM = T(OL);
  const cfg = {
    name: 'pilot', skin: '#f2c9a4', ankleH: .07, height: 1.75, step: .2, crawlStep: .16, shadowW: .6, blinkOff: 1.1, talkSeed: 4,
    leg: { l1: .42, l2: .42, w: .1, r: [.085, .065, .055], mat: suitM },
    shoe(f, sx, { mesh, T }) { mesh(f, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI * .55), T('#1e1a18'), [0, -.05, .04], [.065, .08, .12]); },
    torso: { prof: [[.001, -.06], [.18, -.06], [.2, .0], [.21, .12], [.22, .26], [.21, .36], [.17, .44], [.09, .49], [.001, .5]], tz: .8, mat: suitM },
    shoulder: [.19, .42, 0],
    arm: { l1: .27, l2: .25, r: [.065, .055, .05], mat: suitM, hand: .85, cuff: OLD, glove: '#3a2e26' },
    neckY: .48, head: { r: [.2, .22, .2], kx: .03, kz: .02, y: .2 },
    face: { eyeX: .075, eyeY: .0, eyeR: [.045, .052], iris: ['#1a1a1a', '#3a5a2a', '#9ac88a'], ir: .05, lashes: false, mouthY: -.12, mouthS: .7, browDy: .08, browThick: 1.1,
      browCol: '#3a2a20', nose: { p: [0, -.05], s: [.03, .026, .028] } },
    defaults: { expr: 'determined', mouth: 'X' },
    dress(r) { const { mesh, head, chest, HR } = r;
      const hw = T('#c4c8d2'), hk = T('#24262e');
      mesh(head, new THREE.SphereGeometry(1, 28, 18, 0, PI * 2, 0, PI * .56), hw, [0, .03, -.01], [HR[0] * 1.2, HR[1] * 1.18, HR[2] * 1.2]);
      const vis = mesh(head, new THREE.SphereGeometry(1, 24, 12, PI * .18, PI * .64, PI * .1, PI * .13), T('#2a2440', { side: THREE.DoubleSide }), [0, .1, .02], [HR[0] * 1.25, HR[1] * 1.22, HR[2] * 1.26]);
      vis.rotation.y = 0; r.visor = vis;
      mesh(head, new THREE.BoxGeometry(.05, .14, .03), T('#d8402f'), [0, HR[1] * 1.05 + .06, .05], [1, 1, 1], [-.5, 0, 0]);   // red stripe on the helmet
      for (const s of [-1, 1]) mesh(head, new THREE.SphereGeometry(1, 12, 10), hw, [s * HR[0] * 1.1, -.03, 0], [.07, .1, .1]);   // ear cups
      const mask = new THREE.Group(); mask.position.set(HR[0] * .95, -.1, .08); head.add(mask);
      mesh(mask, new THREE.CylinderGeometry(.06, .08, .1, 14), hk, [0, 0, 0], [1, 1, 1], [0, 0, PI / 2]);
      const hose = new THREE.CatmullRomCurve3([new THREE.Vector3(.02, -.03, 0), new THREE.Vector3(.04, -.2, -.02), new THREE.Vector3(-.05, -.42, .08)]);
      mesh(mask, new THREE.TubeGeometry(hose, 12, .025, 8), hk);
      for (const s of [-1, 1]) mesh(chest, new THREE.BoxGeometry(.06, .5, .03), T(OLD), [s * .1, .22, .19], [1, 1, 1], [0, 0, s * .12]);   // harness straps
      mesh(chest, new THREE.BoxGeometry(.1, .06, .03), T('#d8402f'), [-.12, .34, .2]);   // patch
    },
    presets({ P }) { return {}; },
  };
  const M = folkRig(S.ctx, cfg); jet.add(M.root);
  const D = new THREE.Vector3();
  const mood = { keyDir: [-4, 9, -5], keyCol: '#fff8ea', keyI: 2.4, rimA: '#ffd9a0', rimAI: 1.6, rimB: '#8fd8ff', rimBI: 1.8, hemiSky: '#bfe4ff', hemiGround: '#3a5038', hemi: .6, exp: 1.05, con: 1.2, sat: 1.15, vig: .3, bloomS: .3, shadowR: 3 };
  const anchors = { head: () => M.rig && M.rig.head ? M.rig.head.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...at(0, 1.35, .1)) };
  function setHud(gv, k) { const key = gv.toFixed(1) + '|' + Math.round(k * 10); redraw(hud, key, (c, w, h) => {
    const col = gv >= 8.5 ? '#ff6a4a' : '#5dff8e'; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.shadowColor = col; c.shadowBlur = 12;
    c.beginPath(); c.arc(w / 2, h / 2, 26, 0, PI * 2); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 70, h / 2); c.lineTo(w / 2 - 30, h / 2); c.moveTo(w / 2 + 30, h / 2); c.lineTo(w / 2 + 70, h / 2); c.stroke();
    for (let i = -2; i <= 2; i++) { if (!i) continue; const y = h / 2 + i * 70 + (k * 140) % 70; c.beginPath(); c.moveTo(w * .22, y); c.lineTo(w * .4, y); c.moveTo(w * .6, y); c.lineTo(w * .78, y); c.stroke(); }
    c.font = 'bold 92px MGRound, sans-serif'; c.textAlign = 'left'; c.fillText(gv.toFixed(1) + 'G', 18, 96);
    c.font = 'bold 40px MGRound, sans-serif'; c.fillText('SPD 520', 18, h - 30); c.textAlign = 'right'; c.fillText('ALT 9800', w - 18, h - 30); }); }
  return {
    group: g, O, at, mood, anchors, pilot: M, hudPlane: hudP, nose,
    hide() { g.visible = false; },
    // show(t, {g: hud G value, roll: bank rad, pitch: world pitch rate, speed}) — clouds/streaks stream past (+z)
    show(t, o = {}) { g.visible = true; jet.visible = o.jet !== false; const sp = o.speed ?? 60, roll = o.roll ?? .6;
      world.rotation.set(o.pitch ? o.pitch * t : 0, 0, roll);
      clouds.forEach((m, i) => { const h1 = core.hash(i + 1), h2 = core.hash(i + 31), h3 = core.hash(i + 61);
        const z = ((h1 * 160 - t * sp) % 160 + 160) % 160 - 140, x = (h2 - .5) * 70, y = (h3 - .62) * 26;
        m.position.set(x + Math.sign(x || 1) * 6, y, z); const s = 8 + 10 * core.hash(i + 91); m.scale.set(s, s, 1);
        m.lookAt(0, 0, 0); m.material.opacity = Math.min(1, (z + 140) / 25) * Math.min(1, (-z + 2) / 8); });
      streaks.forEach((m, i) => { const z = ((core.hash(i + 7) * 40 - t * sp * 1.6) % 40 + 40) % 40 - 30, a = core.hash(i + 13) * PI * 2, r = 2.2 + 3 * core.hash(i + 17);
        m.position.set(Math.cos(a) * r, 1 + Math.sin(a) * r * .6, z); m.visible = (o.streaks ?? 1) > 0; });
      streakM.opacity = .55 * (o.streaks ?? 1);
      stick.rotation.x = o.stick ?? .3;
      setHud(o.g ?? 1, t); },
    D,
  };
}

// ================================================= PROPS (P6) =================================================
// buildProps(S) -> { waffle(pos, rotY, scale, t), ghostTower(base, k, t, o), hide() }
//   waffle: giant golden waffle (grid top, butter pat, syrup drips) for The Body's "lifting a waffle" gag.
//   ghostTower: translucent cyan 10-storey building (window grid, floor numbers), seen through walls (depthTest off).
//     base = world point of its top (it hangs DOWN 10 storeys of `h` m from there), k 0..1 = storeys revealed (top first).
export function buildProps(S) {
  const { THREE, core } = S; const K = toonKit(core); const { T, mesh } = K; const PI = Math.PI;
  const wg = new THREE.Group(); core.scene.add(wg); wg.visible = false;
  const wt = core.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8a640'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8701e';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) c.fillRect(14 + i * 48, 14 + j * 48, 34, 34);
    c.fillStyle = 'rgba(120,50,10,.35)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) c.fillRect(14 + i * 48, 14 + j * 48, 34, 8); });
  wt.wrapS = wt.wrapT = THREE.ClampToEdgeWrapping;
  const sideM = T('#d48c30'), topM = T('#ffffff', { map: wt });
  const wf = new THREE.Mesh(new THREE.BoxGeometry(1, .16, 1), [sideM, sideM, topM, sideM, sideM, sideM]); wf.castShadow = true; wg.add(wf);
  mesh(wg, new THREE.BoxGeometry(.24, .08, .2), T('#ffe680'), [.08, .12, -.05], [1, 1, 1], [0, .4, 0]);
  for (let i = 0; i < 4; i++) mesh(wg, new THREE.CapsuleGeometry(.035, .12 + .06 * (i % 2), 4, 8), T('#7a3a12'), [-.5 + .02, -.02 - .04 * (i % 2), -.3 + i * .2]);
  mesh(wg, new THREE.CylinderGeometry(.28, .3, .03, 20), T('#9a4a14'), [-.1, .09, .1], [1, 1, .8]);
  // ghost tower
  const tg = new THREE.Group(); core.scene.add(tg); tg.visible = false;
  const gm = new THREE.MeshBasicMaterial({ color: '#6ef0ff', transparent: true, opacity: .3, depthTest: false, depthWrite: false, toneMapped: false });
  const lm = new THREE.LineBasicMaterial({ color: '#bffaff', transparent: true, opacity: .9, depthTest: false, toneMapped: false });
  const win = core.canvasTex(128, 64, (c, w, h) => { c.strokeStyle = 'rgba(200,255,255,.9)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) c.strokeRect(8 + i * 30, 16, 20, 30); });
  win.wrapS = win.wrapT = THREE.ClampToEdgeWrapping;
  const wm = new THREE.MeshBasicMaterial({ map: win, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const floors = [], nums = [];
  const flM = new THREE.MeshBasicMaterial({ color: '#9ff8ff', transparent: true, opacity: .95, depthTest: false, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 10; i++) { const f = new THREE.Group(); tg.add(f);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), gm); b.renderOrder = 60; f.add(b);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), lm); e.renderOrder = 61; f.add(e);
    const wnd = new THREE.Mesh(new THREE.PlaneGeometry(.9, .7), wm); wnd.position.z = .501; wnd.renderOrder = 62; f.add(wnd);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, 1.1), flM); fl.position.y = -.5; fl.renderOrder = 63; f.add(fl);
    const nt = core.canvasTex(128, 128, (c, w, h) => { c.fillStyle = 'rgba(10,40,60,.85)'; c.beginPath(); c.arc(64, 64, 58, 0, PI * 2); c.fill(); c.lineWidth = 8; c.strokeStyle = '#bffaff'; c.stroke();
      c.fillStyle = '#ffffff'; c.font = 'bold 70px MGRound, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(10 - i), 64, 70); });
    const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: nt, depthTest: false, depthWrite: false, toneMapped: false })); num.renderOrder = 64; tg.add(num);
    for (const o of [b, e, wnd, fl, num]) { o.userData.noOutline = true; o.userData.outline = false; o.frustumCulled = false; }
    floors.push(f); nums.push(num); }
  return {
    hide() { wg.visible = false; tg.visible = false; },
    waffle(pos, rotY = 0, sc = 1, tilt = 0) { wg.visible = true; wg.position.set(pos[0], pos[1], pos[2]); wg.rotation.set(tilt, rotY, -tilt * .5); wg.scale.setScalar(sc); wg.updateMatrixWorld(true); },
    ghostTower(top, k, o = {}) { tg.visible = true; const hh = o.h || .55, w = o.w || 1.1, d = o.d || .9;
      tg.position.set(top[0], top[1], top[2]); tg.rotation.y = o.rotY || 0;
      floors.forEach((f, i) => { const ki = Math.max(0, Math.min(1, k * 10 - i)); f.visible = ki > 0; const pop = ki < 1 ? 1 + .25 * Math.sin(PI * ki) : 1;
        f.position.set(0, -(i + .5) * hh, 0); f.scale.set(w * pop, hh * .96 * ki, d * pop);
        const n = nums[i]; n.visible = ki > .5; n.position.set(w / 2 + .22, -(i + .5) * hh, d / 2); const ns = (o.num || .3) * Math.min(1, ki * 1.5); n.scale.set(ns, ns, 1); });
      gm.opacity = .3 * (o.alpha ?? 1); lm.opacity = .9 * (o.alpha ?? 1); wm.opacity = o.alpha ?? 1; tg.updateMatrixWorld(true); },
  };
}
