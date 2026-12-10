// ===== sets.js — S08 "The Army Made of Air" (US Ghost Army, 1944-45) =====
// COUNTRY : Normandy bocage — dirt road between hedgerows (gap where the tank is lifted), orchard, stone farm,
//           haystacks, poppies; north field = camp (tents, easels, compressor, crates) + dummy army rows with tread
//           marks; day / dusk / night variants (night: sound half-track, lanterns, moon).               origin
// VILLAGE : French village street at dusk: plaster/stone rows, café terrace with string lights.             VILLAGE
// RHINE   : wide river at dawn; west bank = dummy divisions + pennants 30/79; east bank = bunkers, guns,
//           scouts, wire; upstream: real assault boats crossing.                                          RHINE
// INSIDE  : radio tent interior (lantern) + records office desk (TOP SECRET folder).                      INSIDE
// PAPER   : explainer boards (grid paper, ink drawn progressively).                                       PAPER
import { makeNature } from '../../engine3d/nature.js';
import { makeCity } from '../../engine3d/city.js';
import { makeMil, inkLine, inkText } from '../../engine3d/military.js';
import { crowd } from '../../engine3d/director.js';
export const VILLAGE = [0, 0, -400], RHINE = [400, 0, 0], INSIDE = [-400, 0, 0], PAPER = [0, 0, 800];
export const LIFT = [-1, 0, -9.5], CAMP = [26, 0, -22], ARMY = [-36, 0, -32];

export function buildSets({ THREE, scene, core, P, TX, K }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2; const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const OD_ = '#5E6B3A';
  const N = makeNature(808), C = makeCity(THREE, core, 81), MI = makeMil(THREE, core, TX, 82);
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
  const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 12, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const noInk = o => { o.userData.noOutline = true; return o; };
  function person(parent, x, z, role, { h = 1.75, y = 0, name = null } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = name || role + '_' + x.toFixed(1) + '_' + z.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }
  const sets = {};
  const grp = (name, at) => { const g = new THREE.Group(); g.position.set(...at); scene.add(g); sets[name] = g; return g; };
  const dirtMat = (key, base, rep) => MS('#ffffff', { map: MI.ctex(key, 512, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,40,20' : '230,200,150'},${.08 + r() * .12})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, TAU); g.fill(); }
    for (const y0 of [h * .28, h * .72]) { g.fillStyle = 'rgba(70,45,20,.28)'; g.fillRect(0, y0 - 16, w, 32); g.fillStyle = 'rgba(255,230,180,.1)'; g.fillRect(0, y0 + 16, w, 4); }
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${120 + r() * 40},${115 + r() * 30},100,.75)`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 4, 0, TAU); g.fill(); g.fillStyle = 'rgba(30,20,10,.35)'; g.fillRect(r() * w, r() * h, 3, 2); }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(70,90,40,.35)'; g.beginPath(); g.ellipse(r() * w, r() < .5 ? r() * 18 : h - r() * 18, 12 + r() * 20, 5 + r() * 6, 0, 0, TAU); g.fill(); } }, rep), roughness: 1 });
  function skyDome(g, kind) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'), w = 1024, h = 512;
    const P_ = { day: ['#1E5FD0', '#4F92E6', '#A6D0F4', '#B8C8A8'], dusk: ['#3A3C86', '#B86A9A', '#FFB070', '#7A5A6A'], night: ['#060A22', '#16204E', '#2A3A6E', '#141A30'], dawn: ['#2A5EB8', '#6FA4E0', '#F8D49A', '#8A8A7A'] }[kind];
    const gr = c.createLinearGradient(0, 0, 0, h * .5); gr.addColorStop(0, P_[0]); gr.addColorStop(.55, P_[1]); gr.addColorStop(1, P_[2]); c.fillStyle = gr; c.fillRect(0, 0, w, h * .5); c.fillStyle = P_[3]; c.fillRect(0, h * .5, w, h * .5);
    let s = kind.length * 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    if (kind === 'night') { for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,${220 + r() * 35},${.3 + r() * .7})`; const y = r() * h * .46; c.fillRect(r() * w, y, r() < .1 ? 2.4 : 1.3, r() < .1 ? 2.4 : 1.3); }
      const mx = w * .62, my = h * .2; const mg = c.createRadialGradient(mx, my, 4, mx, my, 90); mg.addColorStop(0, 'rgba(230,235,255,.9)'); mg.addColorStop(.2, 'rgba(180,200,255,.35)'); mg.addColorStop(1, 'rgba(120,140,220,0)'); c.fillStyle = mg; c.fillRect(mx - 100, my - 100, 200, 200);
      c.fillStyle = '#F4F2E4'; c.beginPath(); c.arc(mx, my, 16, 0, TAU); c.fill(); c.fillStyle = 'rgba(180,180,170,.5)'; c.beginPath(); c.arc(mx - 5, my - 3, 4, 0, TAU); c.arc(mx + 6, my + 5, 3, 0, TAU); c.fill(); }
    else { const sx = kind === 'day' ? w * .3 : kind === 'dusk' ? w * .82 : kind === 'dawn' ? w * .5 : w * .12, sy = kind === 'day' ? h * .14 : h * .43; const sg = c.createRadialGradient(sx, sy, 2, sx, sy, kind === 'day' ? 90 : 220); sg.addColorStop(0, 'rgba(255,248,220,1)'); sg.addColorStop(.07, 'rgba(255,240,200,.8)'); sg.addColorStop(.3, 'rgba(255,200,140,.35)'); sg.addColorStop(1, 'rgba(255,190,130,0)'); c.fillStyle = sg; c.fillRect(0, 0, w, h * .5);
      // painted cumulus (refs: big readable cloud forms, lit top / shaded base)
      for (let i = 0; i < (kind === 'day' ? 9 : 7); i++) { const cx = r() * w, cy = h * (.22 + r() * .2), cw = 26 + r() * 46; for (let k = 0; k < 6; k++) { const px = cx + (k - 3) * cw * .3 + r() * 20, py = cy - Math.sin(k / 5 * PI) * cw * .25, pr = cw * (.25 + r() * .2);
        c.fillStyle = kind === 'day' ? 'rgba(255,255,255,.92)' : kind === 'dusk' ? 'rgba(255,190,170,.8)' : 'rgba(255,220,210,.85)'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); }
        c.fillStyle = kind === 'day' ? 'rgba(170,190,220,.55)' : 'rgba(120,90,140,.45)'; c.beginPath(); c.ellipse(cx, cy + cw * .12, cw * 1.1, cw * .12, 0, 0, TAU); c.fill(); } }
    const T = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace;
    const m = noInk(new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.MeshBasicMaterial({ map: T, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }))); m.renderOrder = -10; g.add(m); return m;   // depthWrite off: lookfx treats it as sky (no haze)
  }

  // ======================================================================== COUNTRY
  const country = grp('country', [0, 0, 0]);
  const H = N.terrain(country, { size: 520, seg: 120, center: [0, -15], flatR: 70, amp: 5, freq: .025, colors: ['#5E9A44', '#6FA84A', '#82B450', '#96BE58'] });
  const Y = H.y;
  const road = mesh(country, new THREE.PlaneGeometry(300, 4.2), dirtMat('road', '#A07E54', [40, 1]), 0, .03, 0); road.rotation.x = -PI / 2; noInk(road);
  for (const s of [-1, 1]) { const v = noInk(mesh(country, new THREE.PlaneGeometry(300, .9), MF('#7A8A44'), 0, .025, s * 2.5)); v.rotation.x = -PI / 2; }
  const CO = { skies: { day: skyDome(country, 'day'), warm: skyDome(country, 'dawn'), dusk: skyDome(country, 'dusk'), night: skyDome(country, 'night') } };
  { const cuTex = canvasTex(512, 256, (g, w, h) => { let q = 9; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 26; i++) { const x = w * (.15 + r() * .7), y = h * (.62 - r() * .35 * Math.sin((x / w) * PI)), rr = 30 + r() * 50; const gr = g.createRadialGradient(x, y - rr * .3, 4, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.75, 'rgba(244,248,255,.95)'); gr.addColorStop(1, 'rgba(220,230,245,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); }
      const sh = g.createLinearGradient(0, h * .45, 0, h * .7); sh.addColorStop(0, 'rgba(160,180,210,0)'); sh.addColorStop(1, 'rgba(150,170,205,.55)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h); });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, R0 = 520, el = .1 + (i % 3) * .05; const sp = noInk(new THREE.Sprite(new THREE.SpriteMaterial({ map: cuTex, fog: false, depthWrite: false, transparent: true, toneMapped: false })));
      sp.position.set(Math.cos(a) * R0, Math.sin(el) * R0 + 20, Math.sin(a) * R0 - 15); sp.scale.set(170 + (i % 4) * 30, 85 + (i % 4) * 15, 1); sp.renderOrder = -9; CO.skies.day.add(sp); } }
  // hedgerows (bocage): south side full, north side with a wide gap at the tank-lift spot
  MI.hedgerow(country, { a: [-150, 3.6], b: [150, 3.6], h: 2.4, sd: 5 });
  MI.hedgerow(country, { a: [-150, -3.6], b: [-8, -3.6], h: 2.4, sd: 6 }); MI.hedgerow(country, { a: [6, -3.6], b: [150, -3.6], h: 2.4, sd: 7 });
  MI.hedgerow(country, { a: [-70, -3.6], b: [-70, -60], h: 2.8, sd: 8 }); MI.hedgerow(country, { a: [55, -3.6], b: [55, -60], h: 2.6, sd: 9 }); MI.hedgerow(country, { a: [-70, -60], b: [55, -60], h: 3, sd: 10 });
  // gate posts at the gap
  for (const x of [-8.3, 6.3]) Cy(country, .15, .18, 1.6, MF('#6A5A44'), x, .8, -3.6, 6);
  const gate = Bx(country, 4.6, .12, .08, MF('#8A6A44'), 8.6, 1.0, -3.4); gate.rotation.y = .9;
  // orchard + farm across the road, haystacks, fences
  for (let i = 0; i < 9; i++) put(country, MI.appleTree({ sd: i + 3, h: 3.2 + (i % 3) * .5 }), 18 + (i % 3) * 7, 0, 9 + Math.floor(i / 3) * 6.5);
  put(country, MI.farmhouse({ w: 11, d: 7, floors: 2 }), -26, 0, 18, PI + .15);
  put(country, MI.farmhouse({ w: 7, d: 6, floors: 1, wall: '#B8A07A', roof: '#5A4A44' }), -40, 0, 22, PI - .4);
  for (const [x, z] of [[-12, 14], [-50, -12], [40, -48], [-8, -52]]) put(country, MI.haystack({ r: 1.4 }), x, 0, z);
  MI.fence(country, [-34, 10], [-12, 10]); MI.fence(country, [-12, 10], [-12, 28]);
  // north skyline behind the finale/cheer field: red-roof barn, haystacks, fence line, a village steeple in the trees
  put(country, MI.farmhouse({ w: 9, d: 6, floors: 1, wall: '#C8B08A', roof: '#A8442E' }), -2, 0, -47, -.15);
  for (const [x, z] of [[-7, -27], [-15, -33], [3, -36]]) put(country, MI.haystack({ r: 1.2 }), x, 0, z);
  MI.fence(country, [-16, -21.5], [6, -21.5]);
  { const st = new THREE.Group(); st.position.set(30, 0, -84); country.add(st); const sm = MF('#D4C8B0'); Bx(st, 3.4, 13, 3.4, sm, 0, 6.5, 0); Bx(st, 8, 6, 10, sm, 0, 3, 6); mesh(st, new THREE.ConeGeometry(2.6, 7, 4), MF('#5A4A54'), 0, 16.5, 0).rotation.y = PI / 4; }
  // pump + cart by the farm, a bike against the wall
  put(country, MI.crate({ text: 'POMMES', w: .7, h: .5, d: .5 }), -20, 0, 14.2, .3); put(country, MI.crate({ text: 'POMMES', w: .7, h: .5, d: .5 }), -20.6, 0, 14.6, -.2);
  // camp (north field): tents, easels, compressor, crates, truck, sandbags
  const cg = new THREE.Group(); cg.position.set(...CAMP); country.add(cg);
  CO.tents = [put(cg, MI.tent({ w: 4.4, d: 5.5, h: 2.8 }), 8, 0, -6, .1), put(cg, MI.tent({ w: 4, d: 5, h: 2.6, color: '#6E6E44' }), 14, 0, -1, -.3), put(cg, MI.tent({ w: 5, d: 6, h: 3 }), 3, 0, -13, .2)];
  CO.easels = [put(cg, MI.easel({ art: 'tank' }), -3.2, 0, 1.2, .5), put(cg, MI.easel({ art: 'sun' }), 1.6, 0, 2.6, -.4)];
  CO.compressor = put(cg, MI.compressor(), -6.5, 0, -2.5, .4);
  CO.popTruck = put(cg, MI.truck(), -15.5, 0, 2.6, .5); CO.popCannon = put(cg, MI.cannon({ inflatable: true }), -5.2, 0, -1.2, -.9);
  CO.inflTank = put(cg, MI.sherman({ inflatable: true, num: 'B-12' }), -11, 0, -5.5, .25);
  MI.hose(cg, [[-6.1, .9, -2.4], [-7.5, .1, -3.0], [-9, .1, -4.2], [-11.5, .6, -4.6]]);
  for (let i = 0; i < 7; i++) put(cg, MI.crate({ text: ['RUBBER', 'PAINT', 'TANK M4 (1)', 'RATIONS'][i % 4] }), 10 + (i % 3) * .85, (Math.floor(i / 3)) * .6, 4 + (i % 2) * .3, (i * .37) % .6);
  for (let i = 0; i < 4; i++) put(cg, MI.jerrycan(), 12 + i * .22, 0, 5.2, i * .1);
  CO.truck = put(cg, MI.truck(), 18, 0, 6, -.6);
  MI.sandbags(cg, { len: 6, rows: 3, x: 18, z: -8, ry: 1.2, curve: .05 });
  // camo nets (painted canvas with leaf blobs) on poles, a jeep, barrels, stacked crates (refs: dense sets)
  const netTex = MI.ctex('camonet', 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); let q = 3; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    g.strokeStyle = 'rgba(40,40,30,.8)'; g.lineWidth = 2; for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = ['#4E5E30', '#6A7A40', '#3E4A28', '#7A6A40'][i % 4]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 10, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); } });
  for (const [x, z, w0, d0, ry] of [[-14, -14, 9, 7, .2], [12, -14, 7, 6, -.3]]) { const net = noInk(mesh(cg, new THREE.PlaneGeometry(w0, d0, 6, 6), MS('#ffffff', { map: netTex, transparent: true, alphaTest: .2, side: THREE.DoubleSide }), x, 2.6, z)); net.rotation.set(-PI / 2, 0, ry);
    const p = net.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(Math.sin(p.getX(i) * .7) * Math.sin(p.getY(i) * .7)) * .6); net.geometry.computeVertexNormals();
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Cy(cg, .05, .06, 2.6, MF('#6A5034'), x + a * w0 * .42, 1.3, z + b * d0 * .42, 5); }
  put(cg, MI.truck(), -14, 0, -14.5, .2);
  const jeep = new THREE.Group(); { const jm = MS('#ffffff', { map: MI.steelTex(OD_, { star: true, mud: .6, seams: 1 }), flatShading: true }); Bx(jeep, 3.2, .7, 1.6, jm, 0, .9, 0); Bx(jeep, 1.1, .45, 1.5, jm, 1.0, 1.4, 0); Bx(jeep, .08, .5, 1.5, MF('#2A2E22'), .4, 1.55, 0);
    for (const [a, b] of [[1.1, .8], [1.1, -.8], [-1.1, .8], [-1.1, -.8]]) { const w = Cy(jeep, .38, .38, .3, MF('#1E1E1C'), a, .38, b, 10); w.rotation.x = PI / 2; } Cy(jeep, .35, .35, .2, MF('#1E1E1C'), -1.7, .95, 0, 10).rotation.z = PI / 2; }
  put(cg, jeep, 6, 0, 7.5, -.4);
  for (let i = 0; i < 5; i++) put(cg, P.barrel({ h: .9, r: .3, wood: '#4E5A34', hoop: '#2A2A26' }), 15.5 + (i % 3) * .7, 0, -5 + Math.floor(i / 3) * .7);
  for (let i = 0; i < 6; i++) put(cg, MI.crate({ text: ['AMMO', 'RUBBER', 'SPARE'][i % 3], w: .9, h: .55, d: .6 }), -2 + (i % 3) * .95, Math.floor(i / 3) * .56, -11, (i * .3) % .4);
  CO.camp = cg;
  // the dummy army: rows of rubber tanks, trucks and guns; bulldozer tread marks between them
  const ag = new THREE.Group(); ag.position.set(...ARMY); country.add(ag); CO.army = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const kind = (i + j) % 5 === 3 ? 'truck' : (i + j) % 5 === 1 && j === 2 ? 'cannon' : 'tank';
    const o = kind === 'tank' ? MI.sherman({ inflatable: true, num: `${j + 1}-${i + 1}` }) : kind === 'truck' ? MI.truck() : MI.cannon({ inflatable: true }); put(ag, o, -22 + i * 11 + (j % 2) * 3, 0, 8 - j * 10, -.08 + (i % 2) * .1); o.userData.kind = kind; CO.army.push(o); }
  CO.tracks = MI.tracks(ag, [[-34, 14], [-20, 12], [-6, 13], [8, 12], [24, 10], [32, 2], [26, -6], [10, -5], [-6, -4], [-22, -6], [-34, -12], [-28, -18], [-10, -17], [10, -16], [30, -18]]);
  CO.dozer = put(ag, MI.bulldozer(), -34, 0, 14, 0);
  // sound truck (night) + lanterns
  CO.half = put(country, MI.halftrack({ speakers: true }), -8, 0, -15, .35);
  CO.lanterns = [[-10.6, -12.4], [19, -16], [33, -20], [24, -27]].map(([x, z]) => put(country, MI.lantern({ intensity: 3.5, dist: 9 }), x, 1.0, z));
  CO.lanterns.forEach(l => { const post = Cy(l, .04, .05, 1.0, MF('#5A4A34'), 0, -.5, 0, 5); });
  // patchwork fields (refs: aerials show a quilt of crops), worn earth around the camp, telegraph line along the road
  const fieldTex = (kind) => MI.ctex('field' + kind, 256, 256, (g, w, h) => { const P_ = { wheat: ['#D8B85A', '#C8A44A'], plough: ['#8A6440', '#6E4E30'], meadow: ['#7EAE4A', '#6E9E40'], cabbage: ['#5E8E4A', '#3E6E3A'] }[kind];
    g.fillStyle = P_[0]; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = P_[1]; g.fillRect(0, y, w, 3); } let s0 = kind.length; const r = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,220'},${.05 + r() * .08})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2); } });
  const patch = (x, z, w, d, ry, kind, par = country, yy = .015) => { const t = fieldTex(kind).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 8, d / 8);
    const m = noInk(mesh(par, new THREE.PlaneGeometry(w, d), MS('#ffffff', { map: t, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }), x, yy, z)); m.rotation.set(-PI / 2, 0, ry); m.castShadow = false; return m; };
  [[-110, 30, 60, 40, .1, 'wheat'], [-40, 55, 50, 30, -.05, 'plough'], [40, 60, 70, 40, .08, 'cabbage'], [100, 25, 50, 50, -.1, 'wheat'], [-120, -40, 50, 70, .05, 'plough'], [110, -40, 60, 60, .12, 'wheat'],
   [0, -95, 120, 50, 0, 'wheat'], [-60, -110, 50, 50, .2, 'plough']].forEach(([x, z, w, d, ry, k]) => patch(x, z, w, d, ry, k, country, Y(x, z) + .05));
  for (const [x, z, r0] of [[CAMP[0] - 4, CAMP[2] - 2, 7], [CAMP[0] + 8, CAMP[2] - 4, 6], [ARMY[0], ARMY[2] + 4, 9]]) { const d = noInk(mesh(country, new THREE.CircleGeometry(r0, 18), MS('#ffffff', { map: MI.ctex('worn', 256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(140,105,65,.85)'); gr.addColorStop(.7, 'rgba(140,110,70,.45)'); gr.addColorStop(1, 'rgba(140,110,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(90,70,40,.3)'; g.fillRect((i * 37) % w, (i * 71) % h, 4, 2); } }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), x, .03, z)); d.rotation.x = -PI / 2; }
  const poles = []; for (let x = -140; x <= 140; x += 22) { const p = new THREE.Group(); p.position.set(x, 0, 4.9); country.add(p); Cy(p, .1, .13, 7, MF('#6A5034'), 0, 3.5, 0, 6); Bx(p, 1.6, .12, .12, MF('#5A4028'), 0, 6.6, 0); for (const k of [-.6, .6]) Cy(p, .05, .05, .14, MS('#E8E8E0', { roughness: .3 }), k, 6.75, 0, 6); poles.push(x); }
  for (let i = 0; i < poles.length - 1; i++) for (const k of [-.6, .6]) { const a = V3(poles[i] + k, 6.8, 4.9), b = V3(poles[i + 1] + k, 6.8, 4.9); const pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(a.clone().lerp(b, u).add(V3(0, -.7 * 4 * u * (1 - u), 0))); } noInk(mesh(country, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .015, 3), MF('#2A2A26'))); }
  // nature dressing
  const busy = (x, z) => onRoad(x, z) || Math.abs(z) < 4.2 || (x > CAMP[0] - 16 && x < CAMP[0] + 22 && z < CAMP[2] + 10 && z > CAMP[2] - 18);
  function onRoad(x, z) { return Math.abs(z) < 2.6; }
  N.grass(country, { area: [-110, -70, 110, 50], n: 16000, y: Y, exclude: (x, z) => onRoad(x, z) || (Math.abs(x - LIFT[0]) < 4.5 && Math.abs(z - LIFT[2]) < 4) || (x > -6 && x < 4 && z > -13 && z < -2.8 && Math.hypot(x + 2, z + 3.9) < 3.2), h: [.28, .55] });
  N.grass(country, { area: [-14, -8, 14, 2.6], n: 2600, y: Y, exclude: (x, z) => onRoad(x, z) || Math.hypot(x + 2, z + 3.9) < 3.2, h: [.25, .5] });   // dense verge at the hero spot (foreground framing)
  N.flowers(country, { area: [-90, -60, 90, 40], n: 900, y: Y, exclude: busy });
  MI.poppies(country, { area: [-60, -12, 60, 12], n: 700, y: Y, exclude: onRoad, sd: 9 });
  MI.poppies(country, { area: [-70, -60, 55, -8], n: 900, y: Y, exclude: busy, sd: 11 });
  N.rocks(country, { area: [-60, -50, 60, 30], n: 60, y: Y, exclude: busy, size: [.12, .32], colors: ['#B4AEA4', '#C2BCB0', '#A8A298', '#CAC2B6'] });
  N.bushes(country, { area: [-140, -120, 140, 80], n: 90, y: Y, exclude: (x, z) => Math.abs(z) < 12 || (x > -75 && x < 60 && z < 0 && z > -62) });
  N.trees(country, { area: [-200, -200, 200, 140], n: 80, kind: 'round', h: [6, 11], y: Y, exclude: (x, z) => z > -70 && z < 40 && x > -90 && x < 90 });
  N.trees(country, { area: [-90, 30, 90, 60], n: 14, kind: 'round', h: [5, 8], y: Y, exclude: (x, z) => x > 10 && x < 50 && z < 30 });
  N.ridges(country, { center: [0, -15], haze: '#C8DCEC', layers: [{ r: 220, n: 18, h: [14, 30], color: '#5E8A4A' }, { r: 320, n: 22, h: [30, 60], color: '#6A8AA0', hazeK: .55 }] });
  N.clouds(country, { n: 9, center: [0, -15], r: [180, 320], y: [95, 150], size: [7, 13] });
  N.birds(country, { n: 7, c: [10, 18, -30], r: 30 });
  // dense foreground clutter near the road: stones, a helmet, a ration tin, wheel ruts
  const clutter = new THREE.Group(); country.add(clutter);
  for (let i = 0; i < 40; i++) { const x = -40 + (i * 37 % 80), z = (i % 2 ? 1 : -1) * (2.2 + (i * 13 % 10) / 20); mesh(clutter, new THREE.DodecahedronGeometry(.06 + (i % 4) * .03, 0), MF(['#8A8478', '#7A7266', '#9A9284'][i % 3]), x, .05, z); }

  // cards (COUNTRY)
  const CY = {};
  CY.cyc1 = person(country, 22, .5, 'cyclist1', { h: 1.7 }); CY.cyc2 = person(country, 24, -.6, 'cyclist2', { h: 1.76 });
  CY.bike1 = put(country, MI.bicycle({ color: '#2A4A8A' }), 22, 0, .5, PI); CY.bike2 = put(country, MI.bicycle({ color: '#8A2A2A' }), 24, 0, -.6, PI);
  CY.lifters = [[-3.5, -8.1], [1.5, -8.9], [-3.2, -10.9], [1.2, -10.1]].map(([x, z], i) => person(country, x, z, ['gi1', 'gi2', 'gi4', 'gi3'][i], { h: 1.74 + (i % 2) * .06 }));
  CY.liftTank = put(country, MI.sherman({ inflatable: true, num: 'A-7' }), LIFT[0], 2.05, LIFT[2], .08);
  CY.guard = person(country, 4.6, -2.0, 'guard', { h: 1.82 });
  CY.painter = person(cg, -3.8, 2.3, 'painter'); CY.designer = person(cg, -9.2, -3.6, 'designer'); CY.sketcher = person(cg, 2.4, 3.6, 'gi3');
  CY.sarge = person(country, -14, -14.5, 'sarge', { h: 1.86 });
  CY.rows = [...crowd(core, cg, { n: 7, line: [-1, 3, -11, -5, .3], roles: ['gi1', 'gi2', 'gi4', 'gi3'], h: [1.7, 1.86], seed: 21, prefix: 'rowA' }), ...crowd(core, cg, { n: 7, line: [-3, 5.5, -13, -2.5, .3], roles: ['gi2', 'gi4', 'gi1', 'painter'], h: [1.7, 1.86], seed: 22, prefix: 'rowB' })];
  CY.campers = crowd(core, cg, { n: 7, area: [-4, -9, 12, 0], roles: ['gi1', 'gi2', 'gi4', 'gi3', 'painter'], h: [1.68, 1.86], seed: 8, prefix: 'camp' });
  CY.armyGIs = crowd(core, ag, { n: 8, area: [-26, -20, 28, 14], roles: ['gi1', 'gi2', 'gi4', 'gi3'], h: [1.7, 1.86], seed: 9, prefix: 'army' });
  CY.halfGI = person(country, -6.6, -13.6, 'gi4'); CY.halfGI2 = person(country, -10.2, -14.2, 'gi2');
  CY.cheer = crowd(core, country, { n: 14, area: [-12, -20, 10, -9], roles: ['gi1', 'gi2', 'gi4', 'gi3', 'painter', 'sarge', 'radioman', 'designer'], h: [1.68, 1.88], seed: 12, prefix: 'cheer' });
  CO.CY = CY;

  // ======================================================================== VILLAGE (dusk)
  const village = grp('village', VILLAGE); const VI = {};
  C.street(village, { x0: -60, x1: 60, z0: -6, z1: 6, walk: 3 });
  C.row(village, { x0: -60, x1: 60, z: -9, side: 1, floors: [2, 3], styles: ['plaster', 'brick'], sd: 4, minW: 7, maxW: 10, d: 10, shops: [{ sign: 'BOULANGERIE', kind: 'bakery', awning: ['#2A5A8A', '#F2ECDC'] }, null, { sign: 'CAFÉ DE LA PLACE', kind: 'cafe', awning: ['#8A2A2A', '#F2ECDC'] }, null, { sign: 'TABAC', kind: 'cafe' }, null, null, null, null] });
  C.row(village, { x0: -60, x1: 60, z: 9, side: -1, floors: [2, 3], styles: ['plaster', 'brick'], sd: 5, minW: 7, maxW: 10, d: 10 });
  C.row(village, { x0: -30, x1: 30, z: -75, side: 1, floors: [3, 4], styles: ['plaster'], sd: 6, d: 10 });   // vista end
  const church = new THREE.Group(); church.position.set(0, 0, -45); village.add(church);
  const chm = TX.applyTex(MS('#ffffff'), TX.stoneWall({ size: 512, base: '#C8B898', base2: '#D8C8A8', mortar: '#7A6A58', rows: 10, grime: .4, moss: .1, seed: 31 }));
  const nave = Bx(church, 10, 9, 16, chm, 0, 4.5, 0); TX.worldUV(nave, 2.4); const tw = Bx(church, 4.5, 20, 4.5, chm, 0, 10, 9); TX.worldUV(tw, 2.4);
  mesh(church, new THREE.ConeGeometry(3.6, 9, 4), MF('#4A4A5A'), 0, 24.5, 9).rotation.y = PI / 4;
  const clock = noInk(mesh(church, new THREE.CircleGeometry(1.1, 16), MS('#F2ECDC', { emissive: '#FFE8B0', emissiveIntensity: .4 }), 0, 15, 11.3));
  C.cafe(village, -3, -4.2, { n: 3, cols: 1, sp: 1.6 });
  MI.stringLights(village, [-8, 3.6, -5.2], [6, 3.6, -5.2], 16, { sag: .5 }); MI.stringLights(village, [-8, 3.8, -5.6], [-8, 3.8, 4], 10, { sag: .6 });
  for (const [x, z] of [[-12, -4.8], [9, -4.8], [-20, 4.8], [16, 4.8]]) C.lamp(village, x, z, { h: 3.8 });
  VI.lanterns = [[-1.2, -4.2], [1.4, -4.2]].map(([x, z]) => put(village, MI.lantern({ intensity: 2.5, dist: 6 }), x, .78, z));
  for (const x of [-14, 13]) C.flowerBox(village, x, .9, -8.6, 1.6);
  put(village, MI.bicycle({ color: '#3A6A3A' }), 7.6, 0, -5.2, .3);
  put(village, MI.truck(), 22, 0, 2, PI);
  VI.general = person(village, -1.3, -3.6, 'general', { h: 1.9 }); VI.aide = person(village, .6, -3.2, 'gi1');
  VI.spy = person(village, 3.8, -4.6, 'spy'); VI.waiter = person(village, -5.2, -3.4, 'waiter');
  VI.locals = [person(village, -7.4, -2.8, 'villager'), person(village, 6.6, -2.2, 'cyclist2', { h: 1.72 }), person(village, -9.5, -3.6, 'cyclist1')];
  VI.walkers = crowd(core, village, { n: 6, line: [-40, 1.5, 40, 1.5, .4], roles: ['villager', 'cyclist1', 'gi2', 'gi3', 'flapper2'], h: [1.65, 1.82], seed: 14, prefix: 'vwalk' });
  VI.walkers.forEach((c, i) => c.userData = { ph: i * 17, v: .9 + (i % 3) * .25, dir: i % 2 ? 1 : -1, lane: i % 2 ? 1.6 : -1.8 });
  village.userData.VI = VI;

  // ======================================================================== RHINE (dawn)
  const rhine = grp('rhine', RHINE); const RH = { skies: { dawn: skyDome(rhine, 'dawn') } };
  const RY = (x, z) => z < -66 ? 1.4 + Math.min(3, (-66 - z) * .08) : z > -12 ? .2 + .15 * Math.sin(x * .1) : -1.2;
  const rt = N.terrain(rhine, { size: 420, seg: 100, height: (x, z) => RY(x, z) + (Math.abs(z + 40) < 30 ? 0 : .3 * Math.sin(x * .07) * Math.cos(z * .05)), colors: ['#5E8A44', '#6E9A4A', '#7EA452', '#8AAA5A'] });
  const water = N.ocean(rhine, { size: 420, seg: 60, center: [0, -39], y: -.35, color: '#4A7A8A', deep: '#2A5A6E', amp: .12 }); water.mesh.material.roughness = .5; water.mesh.material.color && 0; water.mesh.receiveShadow = false; water.mesh.material.metalness = 0;
  water.mesh.scale.z = 54 / 420;
  for (const z of [-11.5, -66.5]) { const sh = noInk(mesh(rhine, new THREE.PlaneGeometry(420, 3), MF('#8A7A5A'), 0, -.1, z)); sh.rotation.x = -PI / 2; }
  RH.dummies = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const kind = (i + j) % 4 === 2 ? 'truck' : (i + j * 2) % 5 === 4 ? 'cannon' : 'tank';
    const o = kind === 'tank' ? MI.sherman({ inflatable: true, num: (j % 2 ? '79' : '30') + '-' + (i + 1) }) : kind === 'truck' ? MI.truck() : MI.cannon({ inflatable: true });
    put(rhine, o, -40 + i * 13 + (j % 2) * 5, .2, -2 + j * 9, PI * .5 + (i % 2 ? .06 : -.05) + PI); o.userData.kind = kind; RH.dummies.push(o); }
  for (let i = 0; i < 12; i++) { const o = MI.sherman({ inflatable: true, num: (i % 2 ? '79' : '30') + '-' + (i + 9) }); put(rhine, o, -56 + i * 10 + (i % 2) * 3, .2, 26 + (i % 3) * 7, PI * 1.5 + (i % 2 ? .08 : -.06)); o.userData.kind = 'tank'; RH.dummies.push(o); }
  RH.pen = [put(rhine, MI.pennant('30', '#2A5AA8'), -22, .2, -8.5, PI), put(rhine, MI.pennant('79', '#B8352E'), 18, .2, -8.5, PI), put(rhine, MI.pennant('79', '#B8352E'), -2, .2, 12, PI), put(rhine, MI.pennant('30', '#2A5AA8'), -34, .2, 14, PI)];
  MI.sandbags(rhine, { len: 10, rows: 2, x: -6, z: -9.6, ry: 0, curve: .01 });
  [[-90, 40, 60, 40, .05, 'wheat'], [60, 45, 70, 40, -.08, 'plough'], [130, 20, 40, 40, .1, 'cabbage']].forEach(([x, z, w, d, ry, k]) => patch(x, z, w, d, ry, k, rhine, RY(x, z) + .06));
  N.grass(rhine, { area: [-120, -10, 120, 60], n: 9000, y: (x, z) => RY(x, z), h: [.25, .5] });
  MI.poppies(rhine, { area: [-80, -10, 80, 30], n: 400, y: (x, z) => RY(x, z), sd: 13 });
  // east bank: bunkers, guns, wire, pines, scouts
  RH.guns = [put(rhine, MI.cannon({ color: '#6A6E66' }), -14, RY(0, -74), -74, -PI / 2), put(rhine, MI.cannon({ color: '#6A6E66' }), 10, RY(0, -75), -75, -PI / 2), put(rhine, MI.cannon({ color: '#6A6E66' }), 34, RY(0, -74), -74, -PI / 2)];
  put(rhine, MI.bunker({ w: 6, d: 4 }), -30, RY(0, -78), -78, PI); put(rhine, MI.bunker({ w: 5, d: 4 }), 24, RY(0, -80), -80, PI);
  MI.wire(rhine, [-60, -69], [60, -69]);
  MI.sandbags(rhine, { len: 5, rows: 2, x: 0, z: -71.5, ry: 0 });
  N.trees(rhine, { area: [-160, -150, 160, -84], n: 70, kind: 'pine', h: [7, 12], y: (x, z) => RY(x, z) });
  N.trees(rhine, { area: [-200, 30, 200, 120], n: 40, kind: 'round', h: [6, 10], y: (x, z) => RY(x, z) });
  N.ridges(rhine, { center: [0, -40], haze: '#D8DCE0', layers: [{ r: 230, n: 18, h: [18, 36], color: '#6A7A6A' }, { r: 330, n: 20, h: [30, 60], color: '#8A8AA0', hazeK: .6 }] });
  N.clouds(rhine, { n: 10, center: [0, -40], r: [160, 300], y: [70, 110], size: [10, 18], color: '#FFF4E8', shade: '#D8C0B0' });
  RH.scouts = [person(rhine, -3, -71, 'scout', { y: RY(0, -71) }), person(rhine, 2.5, -72.5, 'scout2', { y: RY(0, -72.5) })];
  RH.gis = [person(rhine, -8, -7.6, 'gi1', { y: .2 }), person(rhine, -4, -6.8, 'gi4', { y: .2 }), person(rhine, 10, -7.2, 'sarge', { y: .2 })];
  // upstream real crossing: boats with GIs, x ≈ 130
  RH.boats = [0, 1, 2].map(i => { const b = put(rhine, MI.boat(), 125 + i * 9, -.25, -20 - i * 6, PI / 2 + .1); b.userData.crew = [0, 1, 2].map(k => person(b, -1.2 + k * 1.1, (k % 2) * .3 - .15, ['gi1', 'gi2', 'gi4'][k], { h: 1.7, y: .5 })); return b; });
  N.reeds(rhine, { area: [100, -16, 160, -8], n: 500, y: () => -.2 });
  rhine.userData.RH = RH;

  // ======================================================================== INSIDE (radio tent + records office)
  const inside = grp('inside', INSIDE); const IN = {};
  const plank = TX.applyTex(MS('#ffffff'), TX.woodPlanks({ size: 512, seed: 41 })); const fl = mesh(inside, new THREE.PlaneGeometry(14, 14), plank, 0, 0, 0); fl.rotation.x = -PI / 2; TX.worldUV(fl, 2);
  const tentIn = mesh(inside, new THREE.CylinderGeometry(6, 6, 12, 10, 1, true, 0, PI), MS('#ffffff', { map: MI.canvasClothTex('#8A8656'), side: THREE.DoubleSide, flatShading: true }), 0, 0, 0); tentIn.rotation.z = PI / 2; tentIn.rotation.y = PI / 2; tentIn.scale.set(1, 1, .7);
  const backW = mesh(inside, new THREE.CircleGeometry(6, 10, 0, PI), MS('#ffffff', { map: MI.canvasClothTex('#7A7650'), side: THREE.DoubleSide }), 0, 0, -5.9); backW.scale.y = .7;
  Bx(inside, 2.4, .08, 1.1, MF('#6A4A2E'), 0, .8, -2.2); for (const [a, b] of [[-1.1, -2.65], [1.1, -2.65], [-1.1, -1.75], [1.1, -1.75]]) Bx(inside, .07, .8, .07, MF('#5A3A24'), a, .4, b);
  IN.radio = put(inside, MI.radio(), .35, .84, -2.4, 0); IN.radio2 = put(inside, MI.radio(), -.7, .84, -2.5, .2); IN.radio2.scale.setScalar(.8);
  IN.lantern = put(inside, MI.lantern({ intensity: 4, dist: 8 }), -1.0, .84, -2.0);
  const map = noInk(mesh(inside, new THREE.PlaneGeometry(2.2, 1.4), MS('#ffffff', { map: MI.ctex('wallmap', 512, 320, (g, w, h) => { g.fillStyle = '#E8DCB8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4A6A8A'; g.lineWidth = 5; g.beginPath(); g.moveTo(40, 80); g.quadraticCurveTo(160, 140, 260, 90); g.quadraticCurveTo(360, 40, 480, 120); g.stroke(); g.fillStyle = '#C8202A'; for (const [x, y] of [[120, 160], [220, 200], [330, 170], [420, 240]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); } g.strokeStyle = '#C8202A'; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(120, 160); g.lineTo(220, 200); g.lineTo(330, 170); g.lineTo(420, 240); g.stroke(); }) }), 0, 2.0, -4.6));
  for (let i = 0; i < 3; i++) put(inside, MI.crate({ text: ['SIGNAL', 'WIRE', 'SPARE'][i] }), 2.4 + (i % 2) * .2, i === 2 ? .6 : 0, -3.4 + i * .5, i * .3);
  IN.radioman = person(inside, .2, -1.35, 'radioman'); IN.radioman2 = person(inside, -1.15, -1.9, 'gi3');
  // records office (x +30): desk, folder, cabinets, lamp, blinds window
  const off = new THREE.Group(); off.position.set(30, 0, 0); inside.add(off);
  const ofl = mesh(off, new THREE.PlaneGeometry(10, 10), TX.applyTex(MS('#ffffff'), TX.woodPlanks({ size: 512, seed: 44, base: '#6A4A30' })), 0, 0, 0); ofl.rotation.x = -PI / 2; TX.worldUV(ofl, 2);
  const owall = TX.applyTex(MS('#ffffff'), TX.plaster({ size: 512, seed: 45, base: '#7A8A78' })); const bw = mesh(off, new THREE.PlaneGeometry(10, 5), owall, 0, 2.5, -2.6); TX.worldUV(bw, 2);
  const desk = Bx(off, 2.2, .1, 1.1, MF('#5A3A24'), 0, .8, -.6); for (const s of [-1, 1]) Bx(off, .5, .78, 1.0, MF('#4A3020'), s * .8, .39, -.6);
  IN.folder = put(off, MI.folder({ title: 'GHOST ARMY' }), 0, .86, -.5, .05);
  for (let i = 0; i < 3; i++) { const fc = Bx(off, .7, 1.5, .7, MS('#6A7A6A', { metalness: .3, roughness: .5 }), -3.2 + i * .75, .75, -2.1); for (let k = 0; k < 3; k++) Bx(off, .3, .05, .02, MF('#C8C0A0'), -3.2 + i * .75, .4 + k * .45, -1.74); }
  const dl = put(off, MI.lantern({ color: '#FFD890', intensity: 3, dist: 7 }), .8, .86, -.9); IN.deskLamp = dl;
  const win = noInk(mesh(off, new THREE.PlaneGeometry(2, 1.6), MS('#ffffff', { emissive: '#FFE0A8', emissiveIntensity: 1.2, map: MI.ctex('blinds', 128, 128, (g, w, h) => { g.fillStyle = '#FFF2D0'; g.fillRect(0, 0, w, h); g.fillStyle = '#8A7A5A'; for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 6); }) }), 2.4, 2.2, -2.55));
  IN.office = off; IN.stampP = [30, .86, -.5];
  inside.userData.IN = IN;

  // ======================================================================== PAPER boards (explainer inserts)
  const paperG = grp('paper', PAPER); const PA = {};
  const kk = (t, a, d = .35) => Math.max(0, Math.min(1, (t - a) / d));
  // board 1: "93 POUNDS" — a GI lifts the tank outline with one finger; scale weights
  PA.weight = MI.paper(9, 16, (g, W, Hh, t) => {
    const k0 = K ? K.weighed || 0 : 0, k1 = K ? K.ninety || 0 : 0;
    const tank = [[220, 780], [760, 780], [840, 690], [800, 620], [560, 620], [560, 560], [380, 540], [320, 620], [200, 640], [180, 700]];
    inkLine(g, [...tank, tank[0]], kk(t, k0 - .2, .5), { w: 9 }); inkLine(g, [[560, 590], [900, 570]], kk(t, k0, .25), { w: 9 });
    for (let i = 0; i < 6; i++) { const cx = 260 + i * 100; inkLine(g, [...Array(13)].map((_, j) => [cx + Math.cos(j / 12 * TAU) * 38, 750 + Math.sin(j / 12 * TAU) * 38]), kk(t, k0 + .1 + i * .04, .2), { w: 6 }); }
    // stick GI holding it up with one finger
    const gk = kk(t, k0 + .25, .12); inkLine(g, [[520, 1250], [520, 1050]], gk, { w: 9 }); inkLine(g, [[520, 1250], [460, 1400]], gk, { w: 9 }); inkLine(g, [[520, 1250], [580, 1400]], gk, { w: 9 }); inkLine(g, [[520, 1090], [600, 950], [600, 800]], gk, { w: 9 });
    if (gk > 0) { g.beginPath(); g.arc(520, 990, 62 * gk, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1E1A16'; g.stroke(); g.fillStyle = '#1E1A16'; g.beginPath(); g.arc(500, 980, 7, 0, TAU); g.arc(545, 980, 7, 0, TAU); g.fill(); inkLine(g, [[495, 1015], [520, 1028], [548, 1012]], gk, { w: 6 }); }
    inkText(g, '93 LB', W * .5, 320, { size: 180, col: '#E0101A', k: kk(t, k1, .3), stroke: '#1E1A16' });
    inkText(g, '(42 kg)', W * .5, 440, { size: 70, col: '#4A3A2A', k: kk(t, k1 + .15, .3) });
    inkText(g, 'REAL ONES: 30+ TONS', W * .5, 1480, { size: 54, col: '#1E1A16', k: kk(t, k1 + .35, .3) });
    inkLine(g, [[640, 900], [700, 860]], kk(t, k1 + .2, .2), { w: 7, col: '#C8202A', dash: [18, 14] });
  });
  put(paperG, PA.weight.mesh, 0, 0, 0, 0, 1.25);
  // board 2: map — Normandy to the Rhine, 20+ shows
  PA.map = MI.paper(9, 16, (g, W, Hh, t) => {
    const k0 = K ? K.from || 0 : 0, kT = K ? (K.twenty || 0) - .25 : 0;
    // stylised coast + Rhine
    g.fillStyle = 'rgba(90,150,200,.35)'; g.fillRect(0, 0, W, 420); g.beginPath(); g.moveTo(0, 420); g.bezierCurveTo(200, 470, 260, 380, 420, 440); g.bezierCurveTo(560, 500, 700, 330, 1024, 300); g.lineTo(1024, 0); g.lineTo(0, 0); g.fill();
    inkLine(g, [[0, 420], [140, 455], [260, 400], [420, 440], [560, 480], [700, 340], [880, 310], [1024, 300]], 1, { w: 6, col: '#3A5A7A' });
    inkLine(g, [[880, 310], [860, 520], [900, 760], [870, 980], [920, 1240], [900, 1500], [940, 1820]], 1, { w: 14, col: '#4A8AC8' });
    inkText(g, 'NORMANDY', 430, 470, { size: 54, col: '#4A3A2A' }); inkText(g, 'RHINE', 720, 560, { size: 54, col: '#2A5A8A' }); inkText(g, 'FRANCE', 520, 640, { size: 64, col: 'rgba(80,60,40,.5)' });
    const route = [[220, 500], [300, 700], [260, 900], [420, 1000], [540, 880], [590, 1100], [700, 1040], [650, 760], [740, 640], [780, 880]];
    inkLine(g, route, kk(t, k0, 2.6), { w: 9, col: '#C8202A', dash: [26, 18] });
    { const kr = kk(t, k0, 2.6); if (kr > 0 && kr < 1.02) { let L = 0; const seg = []; for (let i = 1; i < route.length; i++) { const l = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); seg.push(l); L += l; }
      let rem = L * Math.min(1, kr), i = 1; while (i < route.length - 1 && rem > seg[i - 1]) { rem -= seg[i - 1]; i++; } const f = Math.min(1, rem / seg[i - 1]), x = route[i - 1][0] + (route[i][0] - route[i - 1][0]) * f, y = route[i - 1][1] + (route[i][1] - route[i - 1][1]) * f;
      g.save(); g.translate(x, y - 26); g.fillStyle = '#5E6B3A'; g.strokeStyle = '#1E1A16'; g.lineWidth = 5; g.beginPath(); g.roundRect(-34, -12, 68, 26, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-14, -28, 30, 18, 5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(14, -20); g.lineTo(48, -24); g.stroke(); g.restore(); } }
    const pins = [[220, 500], [260, 620], [300, 700], [270, 820], [260, 900], [340, 960], [420, 1000], [480, 940], [540, 880], [565, 990], [590, 1100], [650, 1070], [700, 1040], [675, 900], [650, 760], [700, 700], [740, 640], [760, 740], [770, 820], [780, 880], [790, 960]];
    pins.forEach(([x, y], i) => { const kp = kk(t, k0 + i * .12, .15); if (kp <= 0) return; g.fillStyle = '#C8202A'; g.beginPath(); g.arc(x, y - 22 * kp, 16 * Math.min(1, kp * 1.4), 0, TAU); g.fill(); g.strokeStyle = '#1E1A16'; g.lineWidth = 4; g.stroke(); inkLine(g, [[x, y - 8 * kp], [x, y]], 1, { w: 4 }); });
    inkText(g, '20+ SHOWS', W * .5, 1060, { size: 112, col: '#FFD23A', k: Math.min(1, kk(t, kT, .3) * 2), stroke: '#1E1A16' });
  });
  put(paperG, PA.map.mesh, 20, 0, 0, 0, 1.45);

  // ======================================================================== lights per set
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  // sun positions are RELATIVE to the shot's target (world sets sunAt per shot): low sun = long shadows + side light
  const LIGHT = {
    day: { off: [-48, 30, 26], i: 3.0, c: '#FFE6B8', hemi: .75, hc: ['#CFE4FF', '#6A7A4A'], fog: ['#C8DCEC', 160, 800], sky: 'day', tint: [1, 1, 1] },
    morning: { off: [-58, 16, 34], i: 3.1, c: '#FFC88E', hemi: .7, hc: ['#FFE2C8', '#6A7A4A'], fog: ['#F2DCC4', 160, 800], sky: 'warm', tint: [1.03, .98, .93] },
    golden: { off: [-62, 10, -6], i: 3.5, c: '#FFA448', hemi: .62, hc: ['#FFD8A0', '#6A6A3A'], fog: ['#F2CCA4', 180, 900], sky: 'warm', tint: [1.05, .96, .88] },
    dusk: { off: [-60, 9, -36], i: 2.6, c: '#FF9A58', hemi: .55, hc: ['#B890C8', '#4A3A5A'], fog: ['#C89A9A', 120, 700], sky: 'dusk', tint: [1, .9, .86] },
    night: { rimK: 1.2, shadeK: .12, off: [30, 40, -24], i: .5, c: '#8AA0FF', hemi: .26, hc: ['#2A3A7A', '#0E1220'], fog: ['#141C3A', 60, 400], sky: 'night', tint: [.58, .62, .82] },
    village: { off: [-60, 8, -10], i: 1.9, c: '#FF9A58', hemi: .5, hc: ['#A890C8', '#4A3A3A'], fog: ['#7A6A8A', 60, 260], tint: [.92, .84, .82] },
    rhine: { off: [70, 11, -110], i: 3.0, c: '#FFC070', hemi: .7, hc: ['#CFE0F4', '#5A5A4A'], fog: ['#E8D8B8', 160, 800], tint: [1, .97, .92] },
    inside: { rimK: .7, shadeK: .14, off: [3, 8, 4], i: .5, c: '#FFE0B0', hemi: .45, hc: ['#FFE8C8', '#5A4A3A'], fog: ['#3A2E24', 20, 60], tint: [1, .9, .8] },
    paper: { off: [0, 10, 10], i: 1, c: '#FFFFFF', hemi: 1, hc: ['#FFFFFF', '#FFFFFF'], fog: ['#F2EAD6', 200, 900], tint: [1, 1, 1] },
  };
  const SETOF_L = { day: 'country', morning: 'country', golden: 'country', dusk: 'country', night: 'country' };
  let cur = null;
  function use(name, at = null) {
    const set = SETOF_L[name] || name; cur = name;
    for (const k in sets) sets[k].visible = (k === set);
    const L = LIGHT[name];
    if (set === 'country') { for (const k in CO.skies) CO.skies[k].visible = k === L.sky; CO.half.visible = name === 'night'; CO.lanterns.forEach(l => l.visible = !['day', 'morning', 'golden'].includes(name)); }
    if (!sunL) return L;
    const tg = at || (set === 'country' ? [0, 0, -6] : sets[set].position.toArray());
    sunL.position.set(tg[0] + L.off[0], tg[1] + L.off[1], tg[2] + L.off[2]); sunL.target.position.set(...tg); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
    return L;
  }
  function update(t) { N.update(t); C.update(t); MI.update(t); }
  return { sets, country, village, rhine, inside, paper: paperG, CO, CY, VI, RH, IN, PA, MI, N, C, Y, RY, use, update, bindLights, LIGHT };
}
