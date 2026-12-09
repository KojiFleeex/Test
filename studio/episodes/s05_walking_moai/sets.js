// ===== sets.js — locations for S04 "The Concrete That Heals Itself" (Roman self-healing concrete) =====
// PANTH : Pantheon rotunda interior: coffered dome, oculus with a sunbeam spot on the floor, niches + columns.  origin
// BRG   : modern motorway overpass: cracked pier with rusty rebar, cars, cones, skyline (cool day).           BRG
// SITE  : Roman building site (sunny): wall in formwork, steaming quicklime pit, treadwheel crane, temple.  SITE
// LAB   : modern materials lab: microscope, monitor with concrete micrograph, two test samples under taps,
//         flip calendar.                                                                                      LAB
// MICRO : macro world inside a concrete block: white lime lumps, a crack that opens, rain, crystals.        MICRO
// HARB  : Roman harbour at sunset: concrete mole into the sea, lighthouse, ships, waves.                    HARB
export const BRG = [60, 0, 0], SITE = [0, 0, 200], HARB = [0, 0, 400], MICRO = [0, 0, -700], LAB = [-80, 0, 0];

export function buildSets({ THREE, scene, core, P, TX }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const R = P.rng(404);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 20, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const Sp = (g, r, m, x, y, z, sh = true) => mesh(g, new THREE.SphereGeometry(r, 24, 16), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const unlit = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const noInk = o => { o.userData.noOutline = true; return o; };
  const wood = M('#7A4E2D'), woodD = M('#4E2E18');
  const glowSpr = (g, col, s, x, y, z, op = .8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };

  function skyDome(g, r = 260, { top = '#2F6FD8', low = '#CFE6FF', ground = '#9AB0C8', clouds = 18, cloudCol = '#FFFFFF', sun = null } = {}) {
    const T = canvasTex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.48, low); gr.addColorStop(.52, ground); gr.addColorStop(1, ground); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      if (sun) { const sg = c.createRadialGradient(sun[0] * w, sun[1] * h, 4, sun[0] * w, sun[1] * h, 160); sg.addColorStop(0, 'rgba(255,240,200,1)'); sg.addColorStop(.12, 'rgba(255,200,120,.8)'); sg.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = sg; c.fillRect(0, 0, w, h); }
      c.fillStyle = cloudCol; for (let i = 0; i < clouds; i++) { const x = R() * w, y = 60 + R() * h * .3, s = 14 + R() * 22; c.globalAlpha = .75 + R() * .25;
        for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (k - 2.5) * s * .9, y - Math.sin(k / 5 * PI) * s * .7, s * (.7 + .4 * Math.sin(k / 5 * PI)), 0, TAU); c.fill(); } c.fillRect(x - 2.7 * s, y - 2, 5 * s, s * .6); }
      c.globalAlpha = 1; });
    return noInk(mesh(g, new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: T, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false));
  }
  const lowHill = (g, x, z, r, h, col, seed) => { const geo = new THREE.ConeGeometry(r, h, 7, 2); const p = geo.attributes.position; const rr = P.rng(seed);
    for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2 - .01) { p.setX(i, p.getX(i) * (.85 + rr() * .3)); p.setZ(i, p.getZ(i) * (.85 + rr() * .3)); }
    geo.computeVertexNormals(); return mesh(g, geo, MF(col, { roughness: 1 }), x, h / 2 - .02, z); };
  const cypress = (g, x, z, h = 6) => { const t = new THREE.Group(); put(g, t, x, 0, z); Cy(t, .12, .15, .8, M('#5A3A22'), 0, .4, 0, 6); mesh(t, new THREE.ConeGeometry(.75, h, 7), MF('#2E5A34'), 0, .6 + h / 2, 0); return t; };
  // a crack = chain of thin dark boxes on a face; reveal(k) grows it along its length, open(w) widens it
  function crackLine(g, pts, { w = .05, z = 0, d = .06, color = '#15110D' } = {}) {
    const segs = [], m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    let total = 0; const L = []; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(l); total += l; }
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const piv = new THREE.Group(); piv.position.set(x0, y0, z); piv.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(piv);
      const s = noInk(mesh(piv, new THREE.BoxGeometry(1, 1, d), m, .5, 0, 0, false)); s.scale.set(L[i], w, 1);
      const j = noInk(mesh(piv, new THREE.CylinderGeometry(.5, .5, d, 10), m, 0, 0, 0, false)); j.rotation.x = PI / 2; j.scale.set(w * 1.1, 1, w * 1.1); s.userData.j = j;
      segs.push({ piv, s, a: acc / total, b: (acc + L[i]) / total, len: L[i] }); acc += L[i]; }
    const pointAt = u => { u = Math.max(0, Math.min(1, u)); const seg = segs.find(q => u <= q.b) || segs[segs.length - 1]; const f = (u - seg.a) / (seg.b - seg.a); const i = segs.indexOf(seg);
      return new THREE.Vector3(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, z); };
    return { segs, pointAt, reveal(k, open = 1) { for (const q of segs) { const f = Math.max(0, Math.min(1, (k - q.a) / (q.b - q.a))); q.piv.visible = f > .001; q.piv.scale.set(f, 1, 1); q.s.scale.y = w * open; const jj = q.s.userData.j; jj.scale.set(w * open * 1.1 / Math.max(f, .001), 1, w * open * 1.1); } } };
  }
  function person(parent, x, z, role, { h = 1.7, y = 0, name = null } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = name || role + '_' + x.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }

  // =========================================================================================
  // PANTHEON (rotunda interior, origin)
  // =========================================================================================
  const panth = new THREE.Group(); panth.name = 'panth'; scene.add(panth);
  const panthA = {};
  {
    const RAD = 14, DRUM = 14;
    skyDome(panth, 200, { top: '#2A66D0', low: '#BFE0FF', clouds: 20 });
    // floor: squares with inset porphyry discs / granite squares
    const floorT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#E3D6BA'; g.fillRect(0, 0, w, h); const n = 16, c = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * c, y = j * c; g.strokeStyle = '#B9A888'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, c - 4, c - 4);
        if ((i + j) % 2) { g.fillStyle = '#8E3A34'; g.beginPath(); g.arc(x + c / 2, y + c / 2, c * .34, 0, TAU); g.fill(); } else { g.fillStyle = '#7C8088'; g.fillRect(x + c * .18, y + c * .18, c * .64, c * .64); } } });
    noInk(mesh(panth, new THREE.CircleGeometry(RAD, 64), new THREE.MeshStandardMaterial({ map: floorT, roughness: .55 }), 0, 0, 0)).rotation.x = -PI / 2;
    // drum wall (inside face): lower marble order + attic band with blind windows
    const wallT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#C8AE86'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#CDB48C'; g.fillRect(0, h * .42, w, h * .05); g.fillStyle = '#A88E66'; g.fillRect(0, h * .46, w, h * .012);
      g.fillStyle = '#B89C74'; g.fillRect(0, 0, w, h * .42);
      for (let i = 0; i < 8; i++) { const x = i * w / 8 + w / 16; g.fillStyle = '#B49A72'; g.fillRect(x - 40, h * .08, 80, h * .22); g.fillStyle = '#8E7A5A'; g.fillRect(x - 30, h * .1, 60, h * .18); }
      for (let i = 0; i < 16; i++) { const x = i * w / 16; g.fillStyle = '#C9A87E'; g.fillRect(x, h * .47, 26, h * .53); }
      g.fillStyle = '#8A3A34'; for (let i = 0; i < 16; i++) g.fillRect(i * w / 16 + 50, h * .62, 40, h * .2); });
    wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(2, 1);
    noInk(mesh(panth, new THREE.CylinderGeometry(RAD, RAD, DRUM, 64, 1, true), new THREE.MeshStandardMaterial({ map: wallT, roughness: .8, side: THREE.BackSide }), 0, DRUM / 2, 0, false));
    // coffered dome with oculus
    const TH0 = .16;
    const domeT = canvasTex(2048, 1024, (g, w, h) => { g.fillStyle = '#BCA682'; g.fillRect(0, 0, w, h); const N = 28; const rows = [[.08, .19], [.21, .34], [.37, .51], [.54, .69], [.72, .88]];
      for (const [a, b] of rows) for (let i = 0; i < N; i++) { const x0 = i * w / N + 6, x1 = (i + 1) * w / N - 6, y0 = a * h, y1 = b * h;
        for (const [k, col] of [[0, '#8E7A58'], [.16, '#A8926C'], [.3, '#7A6648'], [.42, '#5E4C34']]) { const dx = (x1 - x0) * k / 2, dy = (y1 - y0) * k / 2; g.fillStyle = col; g.fillRect(x0 + dx, y0 + dy, x1 - x0 - 2 * dx, y1 - y0 - 2 * dy); } }
      g.fillStyle = '#C8B694'; g.fillRect(0, h * .9, w, h * .1); });
    const dome = noInk(mesh(panth, new THREE.SphereGeometry(RAD, 64, 24, 0, TAU, TH0, PI / 2 - TH0), new THREE.MeshStandardMaterial({ map: domeT, roughness: .95, side: THREE.BackSide }), 0, DRUM, 0, false));
    const ocR = RAD * Math.sin(TH0), ocY = DRUM + RAD * Math.cos(TH0);
    const ring = mesh(panth, new THREE.TorusGeometry(ocR, .22, 8, 40), M('#8A6A3A', { metalness: .6, roughness: .4 }), 0, ocY, 0, false); ring.rotation.x = PI / 2;
    panthA.oculus = new THREE.Vector3(0, ocY, 0); panthA.ocR = ocR;
    // niches with column pairs (entrance at +z left open)
    const colM = MF('#D8C6A2'), capM = MF('#C9A24A', { metalness: .3 }), nicheM = M('#3E2E22', { roughness: 1 });
    for (let i = 1; i < 8; i++) { const a = i / 8 * TAU, cx = Math.sin(a), cz = Math.cos(a);
      const n = Bx(panth, 5, 8.5, .4, nicheM, cx * (RAD - .1), 4.25, cz * (RAD - .1), false); n.rotation.y = a;
      for (const s of [-1.6, 1.6]) { const x = cx * (RAD - 1.1) + cz * s, z = cz * (RAD - 1.1) - cx * s; Cy(panth, .38, .44, 8, colM, x, 4, z, 12); Bx(panth, 1.0, .4, 1.0, capM, x, 8.2, z); Bx(panth, 1.0, .3, 1.0, colM, x, .15, z); }
      const ent = Bx(panth, 5.2, .6, 1.4, colM, cx * (RAD - 1.0), 8.6, cz * (RAD - 1.0)); ent.rotation.y = a; }
    // entrance: bright doorway to the portico
    const door = noInk(mesh(panth, new THREE.PlaneGeometry(5.5, 9), unlit('#FFE6B8', 1.2), 0, 4.5, RAD - .05, false)); door.rotation.y = PI;
    for (const s of [-1, 1]) { Cy(panth, .5, .55, 9, colM, s * 3.1, 4.5, RAD - .7, 12); }
    // sunbeam from the oculus onto the floor + bright spot
    const spot = new THREE.Vector3(-4.6, .02, -5.6); panthA.spot = spot;
    const dir = panthA.oculus.clone().sub(spot); const L = dir.length(); dir.normalize();
    const beamM = new THREE.MeshBasicMaterial({ color: '#FFE9B8', transparent: true, opacity: .085, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const beam = noInk(mesh(panth, new THREE.CylinderGeometry(ocR * .95, ocR * 1.15, L, 32, 1, true), beamM, 0, 0, 0, false));
    beam.position.copy(spot).addScaledVector(dir, L / 2); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); panthA.beam = beam;
    const spotM = noInk(mesh(panth, new THREE.CircleGeometry(ocR * 1.15, 40), unlit('#FFD89A', .7), spot.x, .025, spot.z, false)); spotM.rotation.x = -PI / 2; spotM.scale.set(1, 1.25, 1); spotM.material.transparent = true; spotM.material.opacity = .85;
    const sl = new THREE.SpotLight('#FFE6B0', 3.5, 0, .16, .5, 0); sl.position.copy(panthA.oculus); sl.target.position.copy(spot); panth.add(sl); panth.add(sl.target); panthA.sunSpot = sl;
    const fill = new THREE.PointLight('#FFD9A0', 2, 30, 1); fill.position.set(0, 4, RAD - 3); panth.add(fill);   // light from the doorway
    // a pebble that falls on "collapsed" (joke)
    panthA.pebble = Sp(panth, .12, MF('#B8A888'), 0, -5, 0);
    panthA.tourist = person(panth, -4.3, -5.0, 'tourist', { h: 1.66 });
    panthA.eng = person(panth, -5.3, -4.6, 'engineer', { h: 1.74, name: 'engineer_p' });
  }

  // =========================================================================================
  // BRIDGE (modern motorway overpass, cool day)
  // =========================================================================================
  const brg = new THREE.Group(); brg.name = 'brg'; brg.position.set(...BRG); scene.add(brg);
  const brgA = {};
  {
    skyDome(brg, 240, { top: '#3E78C8', low: '#D2E4F4', ground: '#9AAAB8', clouds: 26 });
    noInk(mesh(brg, new THREE.CircleGeometry(170, 32), MF('#6F9A52', { roughness: 1 }), 0, -.02, 0)).rotation.x = -PI / 2;
    const roadT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#3A3D44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? '#45484F' : '#32353B'; g.fillRect(R() * w, R() * h, 3, 3); } g.fillStyle = '#F2F2F2'; for (let x = 0; x < w; x += 80) g.fillRect(x, h / 2 - 3, 44, 6); g.fillRect(0, 6, w, 5); g.fillRect(0, h - 11, w, 5); }, [10, 1]);
    noInk(mesh(brg, new THREE.PlaneGeometry(200, 9), new THREE.MeshStandardMaterial({ map: roadT, roughness: .9 }), 0, .01, 0)).rotation.x = -PI / 2;
    // concrete texture (stained)
    const concT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#B4B0A6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = R() < .5 ? 'rgba(90,86,78,.18)' : 'rgba(230,226,216,.2)'; g.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); }
      for (let i = 0; i < 14; i++) { const x = R() * w; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,64,56,.35)'); gr.addColorStop(1, 'rgba(70,64,56,0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + R() * 18, h * (.3 + R() * .6)); }
      g.strokeStyle = 'rgba(80,76,70,.5)'; g.lineWidth = 3; for (let y = 0; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const conc = new THREE.MeshStandardMaterial({ map: concT, roughness: .95 });
    // deck crossing over the road (along z) + parapets + piers
    Bx(brg, 8, 1.3, 60, conc, 0, 6.6, 0); for (const s of [-1, 1]) Bx(brg, .3, .9, 60, conc, s * 3.85, 7.7, 0);
    Bx(brg, 8.2, .25, 60, M('#8E8A82'), 0, 5.85, 0);
    for (const z of [-6.8, 18, -30]) Bx(brg, 6, 6, 1.3, conc, 0, 3, z);
    const pier = Bx(brg, 6, 6, 1.3, conc, 0, 3, 6.8); brgA.pier = pier;   // hero pier, face at z = 7.45
    const FZ = 7.46;
    // spalled patch: dark rough area with rust streaks and exposed rebar
    const patch = noInk(mesh(brg, new THREE.PlaneGeometry(1.5, 1.1), M('#7E786C', { roughness: 1 }), 1.5, 1.4, FZ + .005, false));
    const rustT = canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,80,40,.85)'); gr.addColorStop(1, 'rgba(150,80,40,0)'); g.fillStyle = gr; for (let i = 0; i < 5; i++) g.fillRect(10 + i * 24, 0, 10 + R() * 8, h * (.5 + R() * .5)); });
    noInk(mesh(brg, new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ map: rustT, transparent: true, depthWrite: false, color: '#B0B0B0' }), 1.5, .5, FZ + .01, false));
    const rustM = M('#8A4A2A', { roughness: .8, metalness: .3 });
    for (const y of [1.15, 1.55]) { const b = Cy(brg, .035, .035, 1.6, rustM, 1.5, y, FZ + .03, 8); b.rotation.z = PI / 2; }
    for (const x of [1.05, 1.95]) Cy(brg, .03, .03, 1.0, rustM, x, 1.4, FZ + .05, 8);
    // the crack that spreads up the pier face
    brgA.crack = crackLine(brg, [[1.4, 1.9], [1.1, 2.4], [1.3, 2.9], [.8, 3.5], [1.0, 4.1], [.5, 4.7], [.7, 5.4], [.3, 6.0]], { w: .045, z: FZ + .02 });
    brgA.crack2 = crackLine(brg, [[1.9, 1.9], [2.3, 2.5], [2.1, 3.0], [2.6, 3.6]], { w: .045, z: FZ + .02 });
    // falling chunk
    brgA.chunk = Bx(brg, .55, .32, .3, MF('#A8A49A'), 1.3, 2.0, FZ + .1); brgA.chunkHome = brgA.chunk.position.clone();
    brgA.crackBase = new THREE.Vector3(1.3, 1.9, FZ + .1);
    // cones + barrier
    for (const [x, z] of [[-2, 9.6], [-.6, 10.2], [.9, 10.4], [2.4, 10.1], [3.6, 9.5]]) { const c = new THREE.Group(); put(brg, c, x, 0, z); Bx(c, .42, .05, .42, M('#222'), 0, .025, 0); mesh(c, new THREE.ConeGeometry(.17, .7, 12), M('#F26A1E', { roughness: .5 }), 0, .4, 0); Cy(c, .1, .13, .1, M('#F4F4F4'), 0, .45, 0, 12); }
    // cars (driving on the road along x)
    const carCols = ['#D7263D', '#2E6FD0', '#F2C230', '#3FAF6B', '#ECECEC', '#7A3AAA'];
    brgA.cars = carCols.map((col, i) => { const c = new THREE.Group(); brg.add(c); Bx(c, 3.8, .7, 1.7, M(col, { roughness: .35, metalness: .3 }), 0, .55, 0); Bx(c, 2.0, .55, 1.5, M('#2A3A4A', { roughness: .2, metalness: .5 }), -.2, 1.1, 0);
      for (const [x, z] of [[-1.2, -.8], [1.2, -.8], [-1.2, .8], [1.2, .8]]) Cy(c, .33, .33, .25, M('#1A1A1A'), x, .33, z, 12).rotation.x = PI / 2;
      c.userData = { lane: i % 2 ? -2.1 : 2.1, dir: i % 2 ? -1 : 1, x0: -60 + i * 27, v: 13 + i * 1.7 }; return c; });
    // skyline + trees + hills
    for (let i = 0; i < 22; i++) { const w = 4 + R() * 6, h = 8 + R() * 30; Bx(brg, w, h, w, MF(['#8AA0B8', '#A8B4C4', '#7088A4', '#C4CCD6'][i % 4]), -80 + i * 8 + R() * 3, h / 2, -70 - R() * 25); }
    for (let i = 0; i < 18; i++) { const t = new THREE.Group(); put(brg, t, -40 + i * 5 + R() * 2, 0, -14 - R() * 10); Cy(t, .15, .2, 1.4, M('#5A3A22'), 0, .7, 0, 6); mesh(t, new THREE.IcosahedronGeometry(1.4 + R() * .6, 0), MF('#3E7A3A'), 0, 2.4, 0); }
    for (let i = 0; i < 6; i++) lowHill(brg, -70 + i * 28, -110, 30 + R() * 10, 14 + R() * 10, '#6A8A7A', 410 + i);
    // lamp posts on the deck
    for (const z of [-20, -6, 8, 22]) { Cy(brg, .06, .08, 3, M('#5A6068'), 3.6, 9.4, z, 8); Bx(brg, .9, .12, .25, M('#5A6068'), 3.2, 10.9, z); }
    brgA.eng = person(brg, 3.1, 9.8, 'engineer', { h: 1.74 });
  }

  // =========================================================================================
  // SITE (Roman building site, sunny)
  // =========================================================================================
  const site = new THREE.Group(); site.name = 'site'; site.position.set(...SITE); scene.add(site);
  const siteA = {};
  {
    skyDome(site, 240, { top: '#2C78E0', low: '#D4ECFF', ground: '#C9B48A', clouds: 22 });
    const dirtT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#C9A46A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { g.fillStyle = R() < .5 ? '#B8925A' : '#D8B47A'; g.fillRect(R() * w, R() * h, 3, 3); } }, [30, 30]);
    noInk(mesh(site, new THREE.CircleGeometry(170, 32), new THREE.MeshStandardMaterial({ map: dirtT, roughness: 1 }), 0, 0, 0)).rotation.x = -PI / 2;
    for (let i = 0; i < 8; i++) lowHill(site, -80 + i * 22 + R() * 6, -70 - R() * 30, 18 + R() * 8, 10 + R() * 12, ['#8AA650', '#A8B060', '#7A9A4A'][i % 3], 420 + i);
    for (let i = 0; i < 12; i++) cypress(site, -16 + i * 3 + R(), -16 - R() * 8, 5 + R() * 3);
    // temple in the background
    const tmp = new THREE.Group(); put(site, tmp, -12, 0, -24, .25); const mar = MF('#F0E6D0');
    Bx(tmp, 9, 1.2, 6, mar, 0, .6, 0); for (let i = 0; i < 6; i++) Cy(tmp, .32, .36, 5, mar, -3.6 + i * 1.44, 3.7, 2.5, 10); Bx(tmp, 8.6, .6, 5.6, mar, 0, 6.5, 0);
    const ped = new THREE.BufferGeometry(); ped.setAttribute('position', new THREE.Float32BufferAttribute([-4.4, 0, 2.8, 4.4, 0, 2.8, 0, 1.8, 2.8], 3)); ped.computeVertexNormals(); mesh(tmp, ped, MF('#E8DCC0', { side: THREE.DoubleSide }), 0, 6.8, 0);
    Bx(tmp, 8.4, 2, 5, MF('#B8452E'), 0, 7.6, -.2).rotation.x = 0;
    // concrete wall under construction (aggregate + white lime lumps!) + formwork on top
    const romT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#B5A890'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 5 + R() * 12; g.fillStyle = ['#8E8270', '#9E9078', '#7C6E5C', '#A89A80'][i % 4]; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.lineTo(x + Math.cos(a) * r * (.7 + R() * .5), y + Math.sin(a) * r * (.7 + R() * .5)); } g.fill(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = '#F6F2E6'; g.beginPath(); g.arc(R() * w, R() * h, 2.5 + R() * 3, 0, TAU); g.fill(); } }, [2, 1]);
    const romM = new THREE.MeshStandardMaterial({ map: romT, roughness: 1 });
    Bx(site, 7, 2.2, 1, romM, -1.2, 1.1, -3.4);
    const fw = TX.applyTex(M('#fff'), TX.woodPlanks({ base: '#9A6A3E', base2: '#B07A48' }), { normalScale: .4 });
    for (const z of [-3.95, -2.85]) Bx(site, 7, .8, .08, fw, -1.2, 2.6, z);
    Bx(site, 6.9, .1, 1, M('#8E8674', { roughness: .4 }), -1.2, 2.86, -3.4);
    for (let i = 0; i < 6; i++) { for (const z of [-4.1, -2.7]) Cy(site, .06, .07, 4, woodD, -4.4 + i * 1.3, 2, z, 6); }
    for (const y of [1.6, 3.2]) Bx(site, 7.2, .06, .3, wood, -1.2, y, -2.45);
    // treadwheel crane
    const cr = new THREE.Group(); put(site, cr, 4.2, 0, -4.5, -.3); siteA.crane = cr;
    for (const s of [-1, 1]) { const b = Cy(cr, .1, .12, 8, woodD, s * .5, 3.8, 0, 6); b.rotation.z = -.28; }
    const wheel = mesh(cr, new THREE.TorusGeometry(1.4, .1, 6, 16), wood, 0, 1.45, .8); siteA.wheel = wheel;
    for (let i = 0; i < 8; i++) { const sp = Cy(wheel, .04, .04, 2.8, wood, 0, 0, 0, 4); sp.rotation.z = i / 8 * PI; }
    tube(cr, [[1.8, 7.3, 0], [1.9, 5, 0], [1.9, 3.2, 0]], .02, M('#C9B48A'));
    Bx(cr, .6, .5, .6, romM, 1.9, 2.95, 0);
    // quicklime pit: wooden frame + glowing white slurry (bubbles via update)
    const pit = new THREE.Group(); put(site, pit, 1.5, 0, .1); siteA.pit = pit;
    for (const [x, z, w, d] of [[0, -1, 2.4, .14], [0, 1, 2.4, .14], [-1.15, 0, .14, 2], [1.15, 0, .14, 2]]) Bx(pit, w, .4, d, wood, x, .2, z);
    const slurryM = M('#F7F4EA', { roughness: .3, emissive: '#FFE9C8', emissiveIntensity: .35 }); siteA.slurryM = slurryM;
    Bx(pit, 2.2, .05, 1.9, slurryM, 0, .32, 0);
    siteA.bubbles = [...Array(10)].map((_, i) => { const b = Sp(pit, .07, slurryM, (R() - .5) * 1.8, .33, (R() - .5) * 1.5, false); b.userData.ph = R() * 5; return b; });
    siteA.pitP = new THREE.Vector3(...SITE).add(new THREE.Vector3(1.5, .4, .1));
    // lime lumps (white chunks) in a basket + quicklime sacks, amphorae, buckets, trough
    const lime = MF('#F8F6EE');
    const basket = new THREE.Group(); put(site, basket, -2.9, 0, .5); Cy(basket, .35, .28, .4, MF('#B08A4A'), 0, .2, 0, 10);
    for (let i = 0; i < 6; i++) Sp(basket, .1, lime, (R() - .5) * .35, .42, (R() - .5) * .35);
    siteA.lumps = [...Array(8)].map(() => { const l = mesh(site, new THREE.DodecahedronGeometry(.09, 0), lime, 0, -3, 0); return l; });
    const amph = () => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(.05 + .22 * Math.sin(Math.min(1, u * 1.15) * PI) ** .8 + (u > .9 ? .03 : 0), u * 1.0)); } const g = new THREE.Group(); mesh(g, new THREE.LatheGeometry(pts, 10), MF('#C2643A'), 0, 0, 0); return g; };
    for (const [x, z, r] of [[-3.4, 1.2, .2], [-3.0, 1.6, .9], [-3.8, 1.7, 1.4], [3.4, 1.3, 2]]) put(site, amph(), x, 0, z, r);
    for (const [x, z] of [[2.9, .6], [2.6, 1.3]]) Cy(site, .2, .17, .35, MF('#8A6A3E'), x, .18, z, 10);
    const trough = Bx(site, 1.6, .35, .7, wood, -2.3, .18, -.4); Bx(site, 1.45, .04, .55, M('#9A9286', { roughness: .4 }), -2.3, .35, -.4);
    // shovel leaning (lazy builder props on it)
    const shovel = new THREE.Group(); put(site, shovel, -1.05, 0, .55); Cy(shovel, .025, .025, 1.4, M('#8A5A32'), 0, .75, 0, 6).rotation.z = .18; Bx(shovel, .25, .3, .03, M('#7A7E86', { metalness: .6 }), .14, .05, 0);
    siteA.b1 = person(site, .2, 1.0, 'builder', { h: 1.72 });
    siteA.b2 = person(site, -1.5, .6, 'builder2', { h: 1.66 });
  }

  // =========================================================================================
  // LAB (modern materials lab)
  // =========================================================================================
  const lab = new THREE.Group(); lab.name = 'lab'; lab.position.set(...LAB); scene.add(lab);
  const labA = {};
  {
    const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#C8D2DA'; g.fillRect(0, 0, w, h); g.strokeStyle = '#A8B4C0'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [8, 8]);
    noInk(mesh(lab, new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: tileT, roughness: .5 }), 0, 0, 0)).rotation.x = -PI / 2;
    const wm = M('#D3E0EA', { roughness: .9 });
    mesh(lab, new THREE.PlaneGeometry(8, 3.4), wm, -3, 1.7, 0).rotation.y = PI / 2;
    mesh(lab, new THREE.PlaneGeometry(8, 3.4), wm, 3, 1.7, 0).rotation.y = -PI / 2;
    noInk(mesh(lab, new THREE.PlaneGeometry(8, 8), M('#EEF2F6'), 0, 3.4, 0)).rotation.x = PI / 2;
    for (const x of [-1.6, 1.6]) for (const z of [-1.5, 1.2]) noInk(mesh(lab, new THREE.PlaneGeometry(1.2, .4), unlit('#F4FAFF', 1.6), x, 3.39, z, false)).rotation.x = PI / 2;
    // back wall with a window (blue sky + skyline), wall in pieces around it
    const winX = -1.4;
    const outT = canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E82DA'); gr.addColorStop(1, '#BFE0FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const bw = 20 + R() * 30, bh = 40 + R() * 110; g.fillStyle = ['#8AA0B8', '#A8B4C4', '#C4CCD6'][i % 3]; g.fillRect(i * 30, h - bh, bw, bh); } });
    noInk(mesh(lab, new THREE.PlaneGeometry(3, 2.4), new THREE.MeshBasicMaterial({ map: outT, toneMapped: false }), winX, 1.95, -2.75, false));
    const BZ = -2.6;
    Bx(lab, 8, 3.4 - 2.9, .04, wm, 0, 2.9 + .25, BZ); Bx(lab, 8, 1.0, .04, wm, 0, .5, BZ);
    Bx(lab, winX - .8 + 4, 1.9, .04, wm, (-4 + winX - .8) / 2, 1.95, BZ); Bx(lab, 4 - winX - .8, 1.9, .04, wm, (winX + .8 + 4) / 2, 1.95, BZ);
    for (const [w, h, x, y] of [[1.7, .08, winX, 2.9], [1.7, .08, winX, 1.0], [.08, 1.9, winX - .8, 1.95], [.08, 1.9, winX + .8, 1.95], [.05, 1.9, winX, 1.95]]) Bx(lab, w, h, .1, M('#F4F6F8'), x, y, BZ + .02);
    // bench
    const benchTop = M('#2A3038', { roughness: .4 });
    Bx(lab, 4.2, .06, .9, benchTop, .3, .93, -1.9); Bx(lab, 4.1, .88, .8, M('#E8EEF2'), .3, .45, -1.9);
    for (let i = 0; i < 5; i++) Bx(lab, .02, .7, .01, M('#B8C4CC'), -1.5 + i * .9, .48, -1.49);
    // microscope
    const mic = new THREE.Group(); put(lab, mic, -1.0, .96, -1.85, .25); labA.mic = mic;
    const micM = M('#F2F4F6', { roughness: .35 }), micD = M('#2A2E36', { roughness: .4 });
    Bx(mic, .3, .05, .36, micD, 0, .025, 0); Bx(mic, .08, .42, .1, micM, 0, .25, -.12); Bx(mic, .22, .02, .2, micD, 0, .2, .02);
    const tb = Cy(mic, .045, .045, .32, micM, 0, .44, -.02, 14); tb.rotation.x = .45; Cy(mic, .025, .025, .14, micD, 0, .6, -.1, 10).rotation.x = .45; Cy(mic, .03, .02, .08, micD, 0, .26, .03, 10);
    labA.micEye = new THREE.Vector3(...LAB).add(new THREE.Vector3(-1.0, 1.6, -1.9));
    // monitor showing the concrete micrograph
    const microT = canvasTex(1024, 640, (g, w, h) => { g.fillStyle = '#7C7870'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(60,56,50,.25)' : 'rgba(170,166,156,.25)'; g.fillRect(R() * w, R() * h, 3, 3); }
      for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 14 + R() * 40; g.fillStyle = ['#5E5A54', '#8E887C', '#6A645A', '#A49C8C'][i % 4]; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; g.lineTo(x + Math.cos(a) * r * (.7 + R() * .5), y + Math.sin(a) * r * (.7 + R() * .5)); } g.fill(); }
      labA.lumpUV = [[.22, .3], [.5, .52], [.74, .28], [.36, .74], [.82, .7]];
      for (const [u, v] of labA.lumpUV) { const x = u * w, y = v * h; const gr = g.createRadialGradient(x, y, 4, x, y, 40); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.7, '#F2EEE2'); gr.addColorStop(1, '#D8D2C2'); g.fillStyle = gr; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.lineTo(x + Math.cos(a) * 36 * (.8 + R() * .35), y + Math.sin(a) * 36 * (.8 + R() * .35)); } g.fill(); } });
    const mon = new THREE.Group(); put(lab, mon, .25, .96, -2.1, -.12); labA.mon = mon;
    Bx(mon, .08, .3, .08, micD, 0, .15, -.05); Bx(mon, 1.12, .72, .05, micD, 0, .7, 0);
    const scr = noInk(mesh(mon, new THREE.PlaneGeometry(1.04, .65), new THREE.MeshBasicMaterial({ map: microT, toneMapped: false, color: '#E0E0E0' }), 0, .7, .03, false)); labA.screen = scr; labA.microT = microT;
    labA.rings = labA.lumpUV.map(([u, v]) => { const r = noInk(mesh(mon, new THREE.RingGeometry(.05, .065, 32), unlit('#FFD23A', 1.6), (u - .5) * 1.04, .7 + (.5 - v) * .65, .035, false)); r.scale.setScalar(.001); return r; });
    const crossT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(8, 8, 112, 112, 22); g.fill(); g.fillStyle = '#E0283A'; g.fillRect(50, 24, 28, 80); g.fillRect(24, 50, 80, 28); });
    labA.crossT = crossT;
    labA.monCross = noInk(mesh(mon, new THREE.PlaneGeometry(.2, .2), new THREE.MeshBasicMaterial({ map: crossT, transparent: true, toneMapped: false }), 0, .7, .04, false)); labA.monCross.scale.setScalar(.001);
    labA.screenC = () => mon.localToWorld(new THREE.Vector3(0, .7, .05));
    // test rig: two cylinders in trays under taps (A = Roman hot-mix, B = normal)
    labA.samples = [];
    for (const [i, x] of [[0, 1.35], [1, 1.95]]) { const g = new THREE.Group(); put(lab, g, x, .96, -1.85);
      Bx(g, .4, .05, .4, M('#9AB0C0', { roughness: .3 }), 0, .025, 0);
      const cyl = Cy(g, .11, .11, .34, MF(i ? '#A8A49C' : '#B8AC94'), 0, .22, 0, 14);
      const cr = Bx(g, .012, .3, .01, M('#14110E'), .02, .22, .11); cr.rotation.z = .25;
      Cy(g, .02, .02, .9, M('#B8C0C8', { metalness: .8, roughness: .25 }), -.18, .45, -.12, 8); const arm = Cy(g, .02, .02, .22, M('#B8C0C8', { metalness: .8, roughness: .25 }), -.08, .88, -.12, 8); arm.rotation.z = PI / 2; Cy(g, .025, .02, .06, M('#B8C0C8', { metalness: .8 }), .02, .85, -.12, 8);
      const water = mesh(g, new THREE.CylinderGeometry(.012, .012, .45, 8), new THREE.MeshStandardMaterial({ color: '#7FC8FF', transparent: true, opacity: .7, roughness: .1, emissive: '#2A6AAA', emissiveIntensity: .4 }), .02, .6, -.08, false);
      const pool = mesh(g, new THREE.CylinderGeometry(.16, .16, .01, 20), new THREE.MeshStandardMaterial({ color: '#6FBFFF', transparent: true, opacity: .6, roughness: .05, emissive: '#2A6AAA', emissiveIntensity: .3 }), .05, .055, .05, false);
      const drops = [0, 1, 2].map(() => { const d = noInk(Sp(g, .018, new THREE.MeshStandardMaterial({ color: '#8FD4FF', emissive: '#3A8ACA', emissiveIntensity: .6, roughness: .05 }), .1, .1, .1, false)); return d; });
      const lblT = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = i ? '#C62828' : '#2E7D32'; c.font = 'bold 48px Arial'; c.textAlign = 'center'; c.fillText(i ? 'B' : 'A', 32, 50); });
      noInk(mesh(g, new THREE.PlaneGeometry(.1, .1), new THREE.MeshBasicMaterial({ map: lblT, toneMapped: false, color: '#D8D8D8' }), 0, .26, .112, false));
      labA.samples.push({ g, cyl, cr, water, pool, drops, top: () => g.localToWorld(new THREE.Vector3(0, .4, 0)) }); }
    // flip calendar on the right wall area of the back wall: 14 pages hinge at the top
    const cal = new THREE.Group(); put(lab, cal, 1.6, 2.35, BZ + .04); labA.cal = cal;
    Bx(cal, .62, .08, .04, M('#C62828'), 0, 0, 0);
    labA.pages = [];
    for (let d = 14; d >= 1; d--) { const T = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#C62828'; g.fillRect(0, 0, w, 30); g.fillStyle = '#FFFFFF'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('DAY', w / 2, 23); g.fillStyle = '#1A1A1A'; g.font = 'bold 84px Arial'; g.fillText(String(d), w / 2, 122); });
      const piv = new THREE.Group(); piv.position.set(0, -.04, .02 + (14 - d) * .002); cal.add(piv); const pg = noInk(mesh(piv, new THREE.PlaneGeometry(.56, .7), new THREE.MeshStandardMaterial({ map: T, roughness: .9, side: THREE.DoubleSide }), 0, -.35, 0, false)); labA.pages[d] = piv; }
    labA.calC = () => cal.localToWorld(new THREE.Vector3(0, -.38, .05));
    // shelves with beakers, poster, plant
    const sh = new THREE.Group(); put(lab, sh, -2.75, 0, -.4, PI / 2);
    for (const y of [1.0, 1.5, 2.0]) Bx(sh, 1.8, .04, .35, M('#F2F4F6'), 0, y, 0);
    const liq = ['#3FAF6B', '#2E6FD0', '#F2C230', '#E2465A', '#7A3AAA'];
    for (let i = 0; i < 12; i++) { const y = [1.0, 1.5, 2.0][i % 3] + .02, x = -.75 + (i / 12) * 1.5; Cy(sh, .06, .06, .2, new THREE.MeshStandardMaterial({ color: '#DDEEFF', transparent: true, opacity: .45, roughness: .05 }), x, y + .1, 0, 12); Cy(sh, .055, .055, .11, M(liq[i % 5], { emissive: liq[i % 5], emissiveIntensity: .25 }), x, y + .06, 0, 12); }
    const posT = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#F6F2E6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2E6FD0'; g.fillRect(16, 16, w - 32, 190); g.fillStyle = '#FFFFFF'; g.font = 'bold 110px Arial'; g.textAlign = 'center'; g.fillText('Ca', w / 2, 150); g.fillStyle = '#1A1A1A'; g.font = 'bold 30px Arial'; g.fillText('CALCIUM', w / 2, 250); g.font = '22px Arial'; g.fillText('20', w / 2, 290); });
    noInk(mesh(lab, new THREE.PlaneGeometry(.7, .875), new THREE.MeshStandardMaterial({ map: posT, roughness: .9 }), 2.97, 1.9, -1.0)).rotation.y = -PI / 2;
    put(lab, P.pottedPlant({ size: 1.4 }), -2.4, 0, 1.6);
    const labL = new THREE.PointLight('#F0F6FF', 5, 9, 1.2); labL.position.set(0, 2.6, 0); lab.add(labL);
    labA.sci = person(lab, -1.05, -1.05, 'labsci', { h: 1.66 });
  }

  // =========================================================================================
  // MICRO (inside a block of Roman concrete)
  // =========================================================================================
  const micro = new THREE.Group(); micro.name = 'micro'; micro.position.set(...MICRO); scene.add(micro);
  const microA = {};
  {
    const bgT = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0C2234'); gr.addColorStop(.5, '#1C4E64'); gr.addColorStop(1, '#0A1824'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 4 + R() * 22; const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, 'rgba(160,230,255,.35)'); b.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = b; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    noInk(mesh(micro, new THREE.SphereGeometry(80, 32, 16), new THREE.MeshBasicMaterial({ map: bgT, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false));
    const slabT = canvasTex(1024, 768, (g, w, h) => { g.fillStyle = '#9A958A'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) { g.fillStyle = R() < .5 ? 'rgba(70,66,60,.25)' : 'rgba(200,196,186,.25)'; g.fillRect(R() * w, R() * h, 4, 4); }
      for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 50; g.fillStyle = ['#6E6A62', '#A89E8A', '#7E766A', '#B4AA96', '#8A7A66'][i % 5]; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; g.lineTo(x + Math.cos(a) * r * (.7 + R() * .5), y + Math.sin(a) * r * (.7 + R() * .5)); } g.fill(); g.strokeStyle = 'rgba(40,36,30,.4)'; g.lineWidth = 3; g.stroke(); } });
    const slab = Bx(micro, 7, 4.6, 1.6, new THREE.MeshStandardMaterial({ map: slabT, roughness: .95 }), 0, 2.3, 0); microA.slab = slab;
    const FZ = .81;
    const lumpM = MF('#F6F3EA', { emissive: '#FFF4DA', emissiveIntensity: .25 });
    const LP = [[.55, 1.75, .42], [-1.9, 3.3, .34], [2.2, 3.4, .3], [-2.4, 1.0, .3], [1.9, .8, .26], [-.6, .7, .24], [-.9, 3.9, .22]];
    microA.lumps = LP.map(([x, y, r]) => { const l = mesh(micro, new THREE.IcosahedronGeometry(r, 1), lumpM, x, y, FZ - r * .35); l.scale.z = .6; l.userData.r = r; return l; });
    microA.key = microA.lumps[0];
    microA.crack = crackLine(micro, [[-.5, 4.6], [-.2, 4.0], [-.45, 3.4], [.05, 2.9], [-.1, 2.4], [.45, 2.05], [.55, 1.75], [.9, 1.2], [.7, .6], [1.05, 0]], { w: .07, z: FZ + .01, d: .04 });
    microA.crackU = .62;   // fraction of the crack length at which it reaches the key lump
    microA.drops = [...Array(7)].map(() => { const d = noInk(mesh(micro, new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshStandardMaterial({ color: '#7FD0FF', emissive: '#2A8ADA', emissiveIntensity: .9, roughness: .05, transparent: true, opacity: .9 }), 0, -5, 0, false)); d.scale.set(1, 1.3, 1); return d; });
    microA.ions = [...Array(26)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#E6FFF4', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(.001); micro.add(s); return s; });
    const crysM = new THREE.MeshStandardMaterial({ color: '#F2FBFF', emissive: '#BFEFFF', emissiveIntensity: .55, roughness: .2, flatShading: true });
    microA.crystals = [...Array(34)].map((_, i) => { const u = (i + .5) / 34; const p = microA.crack.pointAt(u); const c = mesh(micro, new THREE.OctahedronGeometry(.09 + R() * .05, 0), crysM, p.x + (R() - .5) * .08, p.y + (R() - .5) * .08, FZ + .03, false); c.rotation.set(R() * 3, R() * 3, R() * 3); c.userData.u = u; c.scale.setScalar(.001); return c; });
    microA.kits = LP.map(([x, y, r]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(8, 8, 112, 112, 22); g.fill(); g.strokeStyle = '#1A1A1A'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#E0283A'; g.fillRect(50, 24, 28, 80); g.fillRect(24, 50, 80, 28); }), toneMapped: false, depthTest: false })); s.position.set(x, y + r + .32, FZ + .3); s.scale.setScalar(.001); s.renderOrder = 5; micro.add(s); return s; });
    microA.FZ = FZ;
    // rain cloud above the slab (cartoon)
    const cloud = new THREE.Group(); put(micro, cloud, -.3, 6.4, .6); microA.cloud = cloud;
    for (const [x, y, r] of [[-.9, 0, .6], [-.2, .25, .8], [.6, .05, .65], [1.2, -.1, .45], [-1.4, -.15, .4]]) Sp(cloud, r, MF('#DCE8F2', { emissive: '#40607A', emissiveIntensity: .2 }), x, y, 0, false);
  }

  // =========================================================================================
  // HARBOUR (Roman harbour at sunset)
  // =========================================================================================
  const harb = new THREE.Group(); harb.name = 'harb'; harb.position.set(...HARB); scene.add(harb);
  const harbA = {};
  {
    skyDome(harb, 260, { top: '#2A2A6E', low: '#FF9A5A', ground: '#3A2A4A', clouds: 14, cloudCol: '#FFB8A0', sun: [.5, .47] });
    const sunD = noInk(mesh(harb, new THREE.CircleGeometry(9, 40), unlit('#FFD890', 2.2), 0, 6, -200, false));
    glowSpr(harb, '#FF9A50', 70, 0, 8, -195, .8);
    const seaT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#2A3A6E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { const y = R() * h, x = w / 2 + (R() - .5) * w * (1 - y / h) * .5 + (R() - .5) * 60; g.fillStyle = R() < .6 ? 'rgba(255,170,90,.5)' : 'rgba(255,230,180,.35)'; g.fillRect(x, y, 8 + R() * 30, 2); } for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(120,140,200,.3)'; g.fillRect(R() * w, R() * h, 10 + R() * 20, 2); } }, [1, 1]);
    const sea = noInk(mesh(harb, new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: seaT, roughness: .3, metalness: .2, emissive: '#FFFFFF', emissiveMap: seaT, emissiveIntensity: .45 }), 0, -.6, -240, false)); sea.rotation.x = -PI / 2; harbA.sea = sea; seaT.wrapS = seaT.wrapT = THREE.RepeatWrapping;
    // quay (stone) where people stand + the concrete mole going out to sea
    const stoneT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#B4A48A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8A7A62'; g.lineWidth = 5; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 64 % 2) * 48; x < w; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } }, [6, 4]);
    Bx(harb, 40, 1.2, 14, new THREE.MeshStandardMaterial({ map: stoneT, roughness: .95 }), 0, -.6, 7);
    const moleT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#A89C88'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 4 + R() * 10; g.fillStyle = ['#8E8270', '#9E9078', '#7C6E5C', '#F2EEE2'][i % 4]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(40,90,70,.5)'; g.fillRect(0, h * .72, w, h * .28); }, [6, 1]);
    const moleM = new THREE.MeshStandardMaterial({ map: moleT, roughness: 1 });
    const mole = Bx(harb, 4, 2.2, 34, moleM, -3, -.9, -17); harbA.mole = mole;
    for (let i = 0; i < 6; i++) { const a = Bx(harb, 4.1, .3, .4, M('#8E8270'), -3, .3, -2 - i * 5.5); }
    // lighthouse at the end of the mole
    const lh = new THREE.Group(); put(harb, lh, -3, .2, -32); const lm = MF('#E8DCC0');
    Bx(lh, 3, 3, 3, lm, 0, 1.5, 0); Bx(lh, 2.2, 2.6, 2.2, lm, 0, 4.3, 0); Cy(lh, .8, 1.0, 2.2, lm, 0, 6.7, 0, 8);
    P.addFlame(lh, 0, 7.9, 0, .9, { glow: 3 }); harbA.lh = lh;
    // ships with square sails
    const ship = (x, z, ry, s) => { const g = new THREE.Group(); put(harb, g, x, -.55, z, ry, s);
      const hull = Cy(g, .9, .5, 6, MF('#6A4428'), 0, .3, 0, 8); hull.rotation.z = PI / 2; hull.scale.set(1, 1, .55);
      Cy(g, .08, .1, 5, woodD, 0, 2.8, 0, 6); const sail = mesh(g, new THREE.PlaneGeometry(3, 2.6, 4, 4), MF('#F2E2B8', { side: THREE.DoubleSide }), 0, 3.3, .1); sail.rotation.y = PI / 2;
      Bx(g, .06, .3, 3.0, M('#B8352E'), 0, 3.0, .14).position.x = .01; Bx(g, .1, .1, 3.4, woodD, 0, 4.6, 0); g.userData.y0 = g.position.y; return g; };
    harbA.ships = [ship(14, -30, .4, 1.2), ship(-18, -48, -.3, 1.0), ship(28, -70, .9, 1.1)];
    // warehouse arches (horrea) on the quay
    const hor = new THREE.Group(); put(harb, hor, 9, 0, 5, -.4); for (let i = 0; i < 4; i++) { Bx(hor, .6, 3.2, 1.4, MF('#C27A4A'), i * 2.2, 1.6, 0); } Bx(hor, 7.2, .9, 1.4, MF('#C27A4A'), 3.3, 3.6, 0); Bx(hor, 7.4, .3, 6, MF('#9A4A32'), 3.3, 4.2, -2.4);
    for (let i = 0; i < 3; i++) noInk(mesh(hor, new THREE.PlaneGeometry(1.6, 2.6), M('#3A2418'), 1.1 + i * 2.2, 1.3, -.05));
    for (const [x, z, r] of [[4.2, 3.2, .3], [4.6, 3.6, 1.2], [4.0, 3.9, 2.1]]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(.05 + .22 * Math.sin(Math.min(1, u * 1.15) * PI) ** .8, u)); } mesh(harb, new THREE.LatheGeometry(pts, 10), MF('#C2643A'), x, 0, z).rotation.z = r * .1; }
    // torch on the quay (warm key light)
    const tor = new THREE.Group(); put(harb, tor, 2.6, 0, 1.2); Cy(tor, .05, .06, 1.6, woodD, 0, .8, 0, 6); Cy(tor, .1, .06, .18, M('#3A2A20'), 0, 1.65, 0, 8); P.addFlame(tor, 0, 1.75, 0, .3, { glow: 1.6 });
    const torL = new THREE.PointLight('#FFA050', 6, 8, 1.3); torL.position.set(2.4, 2, 1.6); harb.add(torL);
    harbA.splashP = new THREE.Vector3(...HARB).add(new THREE.Vector3(-1.0, .2, -9));
    harbA.pliny = person(harb, .4, 1.4, 'pliny', { h: 1.72 });
  }

  function tube(g, pts, r, m, seg = 40) { return mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, 0, 0, 0); }

  // =========================================================================================
  // set switching + per-set lighting
  // =========================================================================================
  const sets = { panth, brg, site, lab, micro, harb };
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  const LIGHT = {
    panth: { pos: [-6, 40, -8], tgt: [0, 0, 0], i: .3, c: '#FFE6B8', hemi: .36, hc: ['#FFE2B8', '#5A3A28'], fog: ['#D8C4A0', 40, 120] },
    brg: { pos: [BRG[0] - 20, 30, BRG[2] + 40], tgt: [BRG[0], 0, BRG[2]], i: 2.4, c: '#FFF4E4', hemi: .85, hc: ['#DCEBFF', '#6A7A5A'], fog: ['#C4D6E6', 40, 200] },
    site: { pos: [SITE[0] + 18, 26, SITE[2] + 22], tgt: [SITE[0], 0, SITE[2]], i: 2.8, c: '#FFE6B8', hemi: .8, hc: ['#FFF1DC', '#8A6A4A'], fog: ['#E6DCC4', 40, 200] },
    lab: { pos: [LAB[0] + 3, 8, LAB[2] + 6], tgt: [LAB[0], 0, LAB[2]], i: .9, c: '#F2F8FF', hemi: 1.0, hc: ['#F0F6FF', '#8A96A4'], fog: ['#DDE8F0', 12, 40] },
    micro: { pos: [MICRO[0] + 4, 8, MICRO[2] + 10], tgt: [MICRO[0], 2, MICRO[2]], i: 2.4, c: '#FFFFFF', hemi: .7, hc: ['#CFEFFF', '#2A4A5A'], fog: ['#0C2234', 60, 200] },
    harb: { pos: [HARB[0] + 6, 10, HARB[2] - 60], tgt: [HARB[0], 0, HARB[2]], i: 1.8, c: '#FFB070', hemi: .75, hc: ['#FFC8A0', '#4A3A6A'], fog: ['#C8708A', 40, 220] },
  };
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (!sunL) return; const L = LIGHT[name];
    sunL.position.set(...L.pos); sunL.target.position.set(...L.tgt); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
  }
  function update(t) {
    for (const k in sets) if (sets[k].visible) sets[k].traverse(o => { if (o.userData.flames) o.userData.flames.forEach((f, i) => { const h = f.userData.h, q = 1 + .12 * Math.sin(t * 17 + i * 2.1) + .08 * Math.sin(t * 29 + i * 5.3); f.scale.set(h * .9 * (2 - q) ** .5, h * q, h * .9 * (2 - q) ** .5); f.rotation.z = .1 * Math.sin(t * 11 + i * 3.7); }); });
    if (site.visible) { siteA.bubbles.forEach(b => { const u = ((t * .9 + b.userData.ph) % 1.6) / 1.6; b.scale.setScalar(u < .8 ? .3 + u : Math.max(.001, (1 - u) * 5.5)); }); siteA.wheel.rotation.z = t * .6; }
    if (brg.visible) for (const c of brgA.cars) { const d = c.userData; const L = 140; const x = ((d.x0 + d.dir * d.v * t + 70) % L + L) % L - 70; c.position.set(x, 0, d.lane); c.rotation.y = d.dir > 0 ? 0 : PI; }
    if (harb.visible) { harbA.sea.material.map.offset.y = -t * .02; harbA.ships.forEach((s, i) => { s.position.y = s.userData.y0 + .12 * Math.sin(t * 1.1 + i * 2); s.rotation.z = .04 * Math.sin(t * .9 + i); }); }
    if (micro.visible) microA.cloud.position.x = -.3 + .15 * Math.sin(t * .7);
  }
  return { sets, panth, brg, site, lab, micro, harb, panthA, brgA, siteA, labA, microA, harbA, use, update, bindLights };
}
