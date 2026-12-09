// ===== sets.js — locations for S05 "The Statues That Walked" (Rapa Nui moai) =====
// SLOPE  : outer slope of Rano Raraku at dawn: buried moai heads in long grass, quarry cliff, sea far below.   origin
// ISLAND : miniature flyover of the whole island: 3 volcanoes, coast, ahu rows, roads, animated ocean, clouds.  ISL
// QUARRY : inside the crater: tuff walls with half-carved moai, carvers, crater lake with reeds.                QUA
// VILLAGE: coast at golden hour: ahu with five moai (backs to the sea), boat-shaped houses, fire, surf.          VIL
// ROAD   : grass plain with an old road: the 2012 replica + rope teams; further along, fallen moai; a sledge
//          on log rollers for the "visitors' theory" (graded sepia in world.js).                                ROAD
// KITCHEN: modern kitchen insert: walking a fridge.                                                             KIT
// Exterior dressing comes from engine3d/nature.js (terrain, wind grass, flowers, rocks, bushes, ridges, 3D clouds,
// birds, animated ocean) — see the skill: exteriors must never be a flat plane + sky.
import { makeNature } from '../../engine3d/nature.js';
export const ISL = [0, 0, -900], QUA = [140, 0, 0], VIL = [0, 0, 320], ROAD = [320, 0, 0], KIT = [-140, 0, 0];

export function buildSets({ THREE, scene, core, P, TX }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const R = P.rng(505);
  const N = makeNature(55);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .92, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 20, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const unlit = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const noInk = o => { o.userData.noOutline = true; return o; };
  const woodD = M('#5A3A22');
  const glowSpr = (g, col, s, x, y, z, op = .8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  function person(parent, x, z, role, { h = 1.7, y = 0, name = null } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = name || role + '_' + x.toFixed(1) + '_' + z.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }

  // ---------- moai: pivot at base centre, faces +z. Head = extruded SIDE PROFILE (brow ridge, sunken eyes, long nose,
  // pouting lips, heavy chin) so the iconic silhouette reads from any 3/4 view; stone texture with lichen. ----------
  const stoneTex = (base, spots) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.08)'; const r = 1 + R() * 4; g.beginPath(); g.arc(R() * w, R() * h, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = .3; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 7, 0, TAU); g.fill(); } g.globalAlpha = 1; }, [2, 2]);
  const tuff = new THREE.MeshStandardMaterial({ map: stoneTex('#78706A', ['#B8A050', '#D8C878', '#4E4844']), roughness: .95, flatShading: true });
  const tuffD = MF('#4A4038');
  const extrude = (pts, depth) => { const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); g.rotateY(-PI / 2); return g; };
  const HEADP = [[-.40, 0], [-.42, .55], [-.38, 1.0], [.28, 1.0], [.37, .84], [.36, .78], [.26, .72], [.24, .62], [.27, .44], [.33, .32], [.35, .26], [.32, .23], [.36, .18], [.31, .07], [.22, 0]];
  const NOSEP = [[.25, .74], [.31, .66], [.42, .40], [.43, .35], [.38, .31], [.27, .33]];
  function moai(h = 4, { mat = tuff, eyes = false, pukao = false, body = true } = {}) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); g.userData.inner = inner; g.userData.h = h;
    const hh = body ? .56 * h : h, hy = body ? h - hh : 0, W = .62 * hh;
    if (body) { const geo = new THREE.CylinderGeometry(.5, .5, 1, 6, 1); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setX(i, p.getX(i) * (top ? .30 : .36) * h); p.setZ(i, p.getZ(i) * (top ? .22 : .28) * h); }
      geo.computeVertexNormals(); const b = mesh(inner, geo.toNonIndexed(), mat, 0, hy / 2, -.02 * h); b.scale.y = hy;
      for (const sd of [-1, 1]) { const arm = Bx(inner, .035 * h, .26 * h, .06 * h, tuffD, sd * .16 * h, hy * .62, .04 * h); arm.rotation.z = sd * .06; const hand = Bx(inner, .15 * h, .035 * h, .05 * h, tuffD, sd * .08 * h, hy * .28, .125 * h); hand.rotation.z = sd * .2; }
      Bx(inner, .05 * h, .05 * h, .03 * h, tuffD, 0, hy * .4, .135 * h); }
    const head = mesh(inner, extrude(HEADP, W), mat, 0, hy, 0); head.scale.set(1, hh, hh);
    const nose = mesh(inner, extrude(NOSEP, .17 * hh / hh), mat, 0, hy, 0); nose.scale.set(hh, hh, hh);
    for (const sd of [-1, 1]) { const so = Bx(inner, .2 * hh, .07 * hh, .04 * hh, tuffD, sd * .15 * hh, hy + .69 * hh, .245 * hh); so.userData.noOutline = true;
      Bx(inner, .07 * hh, .42 * hh, .12 * hh, mat, sd * (W / 2 + .02 * hh), hy + .58 * hh, -.02 * hh); }
    if (eyes) for (const sd of [-1, 1]) { const e = noInk(mesh(inner, new THREE.CircleGeometry(.07 * hh, 12), M('#F4F1E6', { roughness: .4 }), sd * .15 * hh, hy + .69 * hh, .27 * hh, false)); e.scale.y = .55;
      noInk(mesh(inner, new THREE.CircleGeometry(.032 * hh, 10), M('#1A1A1A'), sd * .15 * hh, hy + .69 * hh, .272 * hh, false)); }
    if (pukao) Cy(inner, .26 * hh, .28 * hh, .22 * hh, MF('#A8483A'), 0, h + .09 * hh, -.06 * hh, 10);
    return g;
  }
  // a rope between two world-local points with a little sag (3 segments of thin cylinders)
  const ropeM = M('#7A5A2E', { roughness: 1 });
  function rope(parent) { const segs = [0, 1, 2].map(() => noInk(mesh(parent, new THREE.CylinderGeometry(.045, .045, 1, 6), ropeM, 0, 0, 0, false)));
    const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    return { segs, set(a, b, sag = .25) { const pts = [0, 1 / 3, 2 / 3, 1].map(u => a.clone().lerp(b, u).add(new THREE.Vector3(0, -sag * Math.sin(u * PI), 0)));
      segs.forEach((s, i) => { const p0 = pts[i], p1 = pts[i + 1]; d.subVectors(p1, p0); const L = d.length(); s.position.copy(p0).addScaledVector(d, .5); s.quaternion.setFromUnitVectors(up, d.normalize()); s.scale.set(1, L, 1); s.visible = true; }); },
      hide() { segs.forEach(s => s.visible = false); } };
  }
  const tuftsAround = (g, H, area, n, ex, cols) => N.grass(g, { area, n, y: H.y, exclude: ex, colors: cols });

  // =========================================================================================
  // SLOPE (Rano Raraku outer slope, dawn) — origin
  // =========================================================================================
  const slope = new THREE.Group(); slope.name = 'slope'; scene.add(slope);
  const slopeA = {};
  {
    N.sky(slope, { r: 300, top: '#3A5FB8', low: '#FFC89A', ground: '#C8A0A0', sun: [.78, .45], bands: 14, bandCol: 'rgba(255,190,170,.6)' });
    const nz = (x, z) => Math.sin(x * .21) * .25 + Math.sin(z * .17 + x * .05) * .3;
    const hf = (x, z) => { const up = Math.max(0, -(z + 3)); return up * .42 + up * up * .006 + nz(x, z) * Math.min(1, Math.abs(z + 2) * .15 + Math.abs(x) * .03) - Math.max(0, z - 14) * .35; };
    const H = N.terrain(slope, { size: 170, seg: 110, height: hf, amp: 8, colors: ['#5E9440', '#6EA248', '#7EAA4E', '#8AA858'] });
    slopeA.y = H.y;
    // quarry cliff high up the slope
    for (let i = 0; i < 14; i++) { const x = -40 + i * 6 + R() * 3, z = -34 - R() * 6; const hh = 8 + R() * 8; const geo = new THREE.DodecahedronGeometry(1, 0); const m = mesh(slope, geo, MF(['#7A7468', '#8A8274', '#6E6A60'][i % 3]), x, H.y(x, z) + hh * .3, z); m.scale.set(5 + R() * 3, hh, 4); m.rotation.y = R() * 3; }
    // buried moai heads on the slope (to the chest), all looking down the slope (+z)
    slopeA.heads = [];
    for (const [x, z, h, ry] of [[-6, -6, 3.4, .2], [-2.6, -9.5, 4.2, -.1], [3.2, -7.5, 3.8, -.25], [7.5, -12, 4.6, -.3], [-10, -13, 4.4, .35], [1.5, -15, 5, .05], [-5, -18, 5.2, .15], [11, -18, 5, -.4], [-14, -6, 3.2, .5]]) {
      const m = moai(h, { body: false }); put(slope, m, x, H.y(x, z) - .4, z, ry); m.rotation.x = -.08 + R() * .1; m.rotation.z = (R() - .5) * .1; slopeA.heads.push(m); }
    // the hero (a full statue standing on a shelf near the bottom: the one that "walks")
    slopeA.hero = put(slope, moai(4.2, {}), 0, 0, 0, 0); slopeA.heroHome = slopeA.hero.position.clone();
    const ex = (x, z) => Math.hypot(x, z) < 1.4;
    tuftsAround(slope, H, [-30, -40, 30, 26], 9000, ex, ['#6EA844', '#86BA50', '#9AC058', '#A8B860']);
    N.flowers(slope, { area: [-18, -20, 18, 18], n: 500, y: H.y, exclude: ex, colors: ['#FFE14A', '#FFFFFF', '#FFB0C8'] });
    N.rocks(slope, { area: [-25, -30, 25, 20], n: 70, y: H.y, exclude: ex });
    N.bushes(slope, { area: [-30, -30, 30, 20], n: 30, y: H.y, exclude: (x, z) => Math.hypot(x, z) < 6 });
    // the sea far below (+z), hazy ridges at the sides
    N.ocean(slope, { size: 500, seg: 40, center: [0, 170], y: -9, color: '#5A8AC8', deep: '#3A6AA8', amp: .3 });
    N.ridges(slope, { center: [0, 0], haze: '#E8C8B8', arc: [PI * .95, PI * 2.05], layers: [{ r: 70, n: 9, h: [10, 22], color: '#5E7A4A' }, { r: 110, n: 9, h: [18, 34], color: '#6A7A6A' }] });
    N.clouds(slope, { n: 12, r: [90, 160], y: [40, 70], size: [6, 12], color: '#FFF0E0', shade: '#FFC8B0', arc: [PI * .9, PI * 2.1] });
    N.birds(slope, { n: 5, c: [4, 14, -10], r: 16, size: .6 });
    slopeA.N = N;
  }

  // =========================================================================================
  // ISLAND (miniature flyover; 1 unit ~ 250 m)
  // =========================================================================================
  const isl = new THREE.Group(); isl.name = 'isl'; isl.position.set(...ISL); scene.add(isl);
  const islA = {};
  {
    N.sky(isl, { r: 320, top: '#2C6FD8', low: '#CBE6FF', ground: '#5A8AC8', bands: 18 });
    const volc = [[-38, 26, 14, 9, 1], [34, 14, 9, 8, .6], [6, -34, 10, 8, .7]];   // x, z, height, radius, crater
    const shape = (x, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z); const edge = 44 + 8 * Math.cos(3 * a + .4) + 3 * Math.sin(7 * a); return edge - r; };
    const hf = (x, z) => { let y = Math.min(2.2, shape(x, z) * .35) - 1.2 + .4 * Math.sin(x * .2) * Math.sin(z * .23);
      for (const [vx, vz, h, r, c] of volc) { const d = Math.hypot(x - vx, z - vz); y += h * Math.exp(-((d / r) ** 2)); if (c && d < r * .35) y -= c * 3 * (1 - d / (r * .35)); } return y; };
    const H = N.terrain(isl, { size: 130, seg: 120, height: hf, amp: 5, y0: 3, colors: ['#D8C890', '#6EAA44', '#5E9A3C', '#5A9040', '#6E8A48', '#7A7A5A', '#8A6E5A'] });
    islA.y = H.y;
    islA.ocean = N.ocean(isl, { size: 640, seg: 64, center: [0, 0], y: 0, color: '#3A9AD8', deep: '#1E5AA0', amp: .45, foam: { r: 46, w: 1.2 } });
    N.grass(isl, { area: [-50, -50, 50, 50], n: 6000, h: [.6, 1.1], y: H.y, exclude: (x, z) => shape(x, z) < 1.5, amp: .08 });
    N.rocks(isl, { area: [-50, -50, 50, 50], n: 60, size: [.3, .9], y: H.y, exclude: (x, z) => shape(x, z) < 0 || shape(x, z) > 4 });
    // ahu with tiny moai on the coast (instanced boxes), all facing inland
    islA.ahus = [];
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + .2; let r = 30; while (shape(Math.cos(a) * r, Math.sin(a) * r) > 2.5) r += .5; const x = Math.cos(a) * r, z = Math.sin(a) * r, y = H.y(x, z);
      const ah = new THREE.Group(); put(isl, ah, x, y, z); ah.lookAt(new THREE.Vector3(0, y, 0).add(isl.position)); Bx(ah, 2.6, .3, .7, MF('#5A5A5E'), 0, .15, 0);
      for (let i = 0; i < 3 + (k % 3); i++) { const m = moai(1.1, {}); put(ah, m, -.9 + i * .45, .3, 0); m.scale.setScalar(.8); } islA.ahus.push(ah); }
    // roads from the quarry (Rano Raraku = the east volcano flank) + the 18 km route that draws on
    const QP = new THREE.Vector3(26, 0, 10), DEST = new THREE.Vector3(-30, 0, -14);
    islA.quarry = QP.clone().setY(H.y(QP.x, QP.z)).add(isl.position);
    const routePts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; const x = QP.x + (DEST.x - QP.x) * u + 6 * Math.sin(u * PI * 1.3), z = QP.z + (DEST.z - QP.z) * u + 8 * Math.sin(u * PI); routePts.push(new THREE.Vector3(x, H.y(x, z) + .25, z)); }
    const curve = new THREE.CatmullRomCurve3(routePts); const tg = new THREE.TubeGeometry(curve, 300, .35, 6);
    islA.route = noInk(mesh(isl, tg, unlit('#FFE14A', 1.6), 0, 0, 0, false)); islA.routeN = tg.index.count; tg.setDrawRange(0, 0);
    islA.routeEnd = u => curve.getPoint(u).add(isl.position);
    for (const [a, b] of [[QP, new THREE.Vector3(-8, 0, 34)], [QP, new THREE.Vector3(40, 0, -6)]]) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = a.x + (b.x - a.x) * u + 3 * Math.sin(u * 5), z = a.z + (b.z - a.z) * u; pts.push(new THREE.Vector3(x, H.y(x, z) + .08, z)); }
      noInk(mesh(isl, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .22, 5), MF('#B89A6A'), 0, 0, 0, false)); }
    // big quarry marker: a moai icon that pops up at the quarry
    islA.qMoai = put(isl, moai(5, {}), QP.x, H.y(QP.x, QP.z), QP.z, -1.2);
    islA.dMoai = put(isl, moai(5, {}), DEST.x, H.y(DEST.x, DEST.z), DEST.z, 1.0);
    N.clouds(isl, { n: 14, r: [20, 90], y: [26, 40], size: [4, 8] });
    N.birds(isl, { n: 6, c: [0, 22, 0], r: 30, size: 1.0 });
  }

  // =========================================================================================
  // QUARRY (inside Rano Raraku crater, warm afternoon)
  // =========================================================================================
  const qua = new THREE.Group(); qua.name = 'qua'; qua.position.set(...QUA); scene.add(qua);
  const quaA = {};
  {
    N.sky(qua, { r: 300, top: '#2E6ED0', low: '#FFE2B0', ground: '#C8A878', sun: [.3, .38], bands: 12 });
    const hf = (x, z) => { const r = Math.hypot(x, z + 4); return r < 9 ? 0 : Math.min(26, (r - 9) ** 1.35 * .9) + Math.sin(x * .4) * .3; };
    const H = N.terrain(qua, { size: 140, seg: 110, height: hf, colors: ['#8AA850', '#9A9A62', '#A89070', '#B89A78', '#9A8A6A'] });
    quaA.y = H.y;
    // tuff rock face behind (-z) with half-carved moai lying in the rock
    const face = new THREE.Group(); put(qua, face, 0, 0, -10.5);
    for (let i = 0; i < 22; i++) { const x = -18 + i * 1.7 + R() * .8; const hh = 7 + R() * 5; const b = mesh(face, new THREE.DodecahedronGeometry(1, 0), MF(['#857A6C', '#958A7A', '#7A6E62'][i % 3]), x, hh / 2 - .8, -1 - R() * 1.2); b.scale.set(1.8 + R() * .6, hh / 1.6, 1.6); b.rotation.y = R() * 3; }
    N.grass(face, { area: [-19, -3, 19, 0], n: 900, y: () => 8.5 + R() * 3, h: [.4, .7] }); N.bushes(face, { area: [-19, -3, 19, -1], n: 16, y: () => 9 + R() * 2.5 });
    quaA.carved = [];
    for (const [x, y, rz, h] of [[-4.2, 2.2, PI / 2 - .2, 5.2], [3.6, 3.6, PI / 2 + .1, 6], [-9.5, 4.4, PI / 2, 5], [9.8, 1.8, PI / 2 - .1, 4.6]]) { const m = moai(h, {}); put(face, m, x, y, .9); m.rotation.set(0, 0, rz); quaA.carved.push(m); }
    // a nearly finished moai standing at the foot (for "So how?" close-up)
    quaA.std = put(qua, moai(4.6, {}), 3.4, 0, -3.6, -.35);
    // crater lake with reeds (+z side, below)
    const lake = noInk(mesh(qua, new THREE.CircleGeometry(7, 40), M('#3A7A8A', { roughness: .15, metalness: .2 }), 13, .03, 3, false)); lake.rotation.x = -PI / 2; lake.scale.setScalar(.75); quaA.lake = lake;
    N.reeds(qua, { ring: [13, 3, 4.6, 6.2], n: 700, y: () => 0 });
    N.grass(qua, { area: [-14, -9, 14, 14], n: 5000, y: H.y, exclude: (x, z) => Math.hypot(x - 13, z - 3) < 5.6 || (x > -7 && x < 9 && z > -8 && z < 16) });
    noInk(mesh(qua, new THREE.CircleGeometry(7.5, 24), MF('#A8946E', { roughness: 1 }), .5, .02, -1, false)).rotation.x = -PI / 2;
    N.rocks(qua, { area: [-12, -9, 12, 0], n: 80, size: [.12, .45], y: H.y, exclude: (x, z) => Math.hypot(x - 3.4, z + 3.6) < 1.4 || (Math.abs(x) < 3 && z > -3 && z < 6) });
    N.flowers(qua, { area: [-14, -6, 14, 14], n: 220, y: H.y, colors: ['#FFE14A', '#FFFFFF'] });
    N.bushes(qua, { ring: [0, -4, 16, 24], n: 40, y: H.y });
    // stone tools (toki) + chips
    for (let i = 0; i < 10; i++) Bx(qua, .18, .08, .1, MF('#3A3A40'), -2 + R() * 4, .04, -1.5 + R() * 2.5).rotation.y = R() * 3;
    N.clouds(qua, { n: 10, r: [60, 120], y: [40, 60] }); N.birds(qua, { n: 4, c: [0, 16, -6], r: 12 });
    quaA.c1 = person(qua, -1.6, -1.2, 'carver', { h: 1.72 }); quaA.c2 = person(qua, 1.1, -1.6, 'carver2', { h: 1.64 });
  }

  // =========================================================================================
  // VILLAGE (coast, golden hour)
  // =========================================================================================
  const vil = new THREE.Group(); vil.name = 'vil'; vil.position.set(...VIL); scene.add(vil);
  const vilA = {};
  {
    N.sky(vil, { r: 300, top: '#4A5FB0', low: '#FFB880', ground: '#C88A70', sun: [.25, .44], bands: 14, bandCol: 'rgba(255,200,160,.6)' });
    const hf = (x, z) => { const coast = -9 + 2 * Math.sin(x * .12); const land = Math.min(1, Math.max(0, (z - coast) / 5)); return -1.6 + 1.6 * land * land * (3 - 2 * land) + (z > coast + 6 ? Math.sin(x * .3) * .15 + Math.max(0, z - 18) * .12 : 0); };
    const H = N.terrain(vil, { size: 160, seg: 110, height: hf, colors: ['#B8A27A', '#7AAA48', '#8AB250', '#9AB85A'] });
    vilA.y = H.y;
    N.ocean(vil, { size: 600, seg: 70, center: [0, -260], y: -.55, color: '#3A8AC8', deep: '#22508A', amp: .35 });
    // surf: wave crests that run in and break on the shore
    vilA.surf = [0, 1, 2].map(i => { const m = noInk(mesh(vil, new THREE.BoxGeometry(60, .12, .5), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .8, toneMapped: false }), 0, -.4, -14, false)); m.userData.ph = i / 3; return m; });
    N.add(vilA.surf[0], t => vilA.surf.forEach(s => { const u = ((t * .18 + s.userData.ph) % 1); s.position.z = -18 + u * 9; s.material.opacity = .8 * Math.sin(u * PI); s.scale.z = 1 + u * 2; }));
    N.rocks(vil, { area: [-30, -12, 30, -7], n: 90, size: [.3, 1.1], y: H.y, colors: ['#3A3A40', '#4A4A50', '#2E2E34'] });
    // ahu platform with five moai, backs to the sea, faces inland (+z), eyes + pukao
    const ahu = new THREE.Group(); put(vil, ahu, -1, -.1, -4.5); vilA.ahu = ahu;
    const basT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#4A4A50'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A2A30'; g.lineWidth = 4; for (let x = 0; x < w; x += 64 + R() * 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2 + 4); g.stroke(); }, [3, 1]);
    Bx(ahu, 14, 1.3, 3.2, new THREE.MeshStandardMaterial({ map: basT, roughness: 1 }), 0, .65, 0);
    vilA.moai = [-5, -2.5, 0, 2.5, 5].map((x, i) => put(ahu, moai(4.4 + (i % 2) * .5, { eyes: true, pukao: true }), x, 1.3, 0));
    // houses (hare paenga): boat-shaped thatch on basalt curbstones
    const thatch = MF('#B8955A');
    for (const [x, z, ry, s] of [[-9, 8, .2, 1], [8.5, 9, -.3, 1.1], [-3.5, 14, .05, .9], [12, 3, -.9, .9]]) { const hs = new THREE.Group(); put(vil, hs, x, H.y(x, z), z, ry, s);
      const roof = mesh(hs, new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, PI / 2), thatch, 0, 0, 0); roof.scale.set(4, 1.7, 1.3);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; Bx(hs, .5, .25, .3, MF('#3A3A40'), Math.cos(a) * 3.9, .12, Math.sin(a) * 1.25).rotation.y = -a; }
      Bx(hs, .5, .7, .1, M('#2A1A10'), 0, .35, 1.27); }
    // fire pit + smoke
    const fire = new THREE.Group(); put(vil, fire, 2.2, H.y(2.2, 6), 6); vilA.fireP = new THREE.Vector3(2.2, H.y(2.2, 6) + .4, 6).add(vil.position);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(fire, new THREE.DodecahedronGeometry(.16, 0), MF('#3A3A40'), Math.cos(a) * .45, .08, Math.sin(a) * .45); }
    P.addFlame(fire, 0, .1, 0, .45, { glow: 1.4 }); P.addFlame(fire, .1, .08, .06, .3, { glow: 0 });
    const fl = new THREE.PointLight('#FF9A40', 5, 7, 1.4); fl.position.set(2.2, 1.2, 6); vil.add(fl);
    N.grass(vil, { area: [-30, -6, 30, 30], n: 9000, y: H.y, exclude: (x, z) => (Math.abs(x + 1) < 7.5 && Math.abs(z + 4.5) < 2.2) || Math.hypot(x - 2.2, z - 6) < 1.4 || Math.hypot(x - 1, z - 7.5) < 3 });
    N.flowers(vil, { area: [-20, -4, 20, 25], n: 300, y: H.y, colors: ['#FFE14A', '#FF9A3A', '#FFFFFF'] });
    N.bushes(vil, { area: [-30, 0, 30, 30], n: 45, y: H.y, exclude: (x, z) => Math.hypot(x, z - 6) < 9 });
    N.ridges(vil, { center: [0, 20], haze: '#D8B8A8', arc: [PI * .05, PI * .95], layers: [{ r: 50, n: 7, h: [8, 16], color: '#6A8A4A' }, { r: 90, n: 8, h: [16, 30], color: '#7A7A6A' }] });
    N.clouds(vil, { n: 12, r: [80, 150], y: [30, 55], color: '#FFE6D0', shade: '#FF9A80' }); N.birds(vil, { n: 7, c: [0, 10, -12], r: 14, size: .55 });
    vilA.elder = person(vil, 0, 7.2, 'elder', { h: 1.74 }); vilA.kid = person(vil, 1.3, 8.8, 'kid', { h: 1.25 }); vilA.kid2 = person(vil, -.9, 8.9, 'kid', { h: 1.18, name: 'kid_b' });
    vilA.explorer = person(vil, 4.8, 9.5, 'explorer', { h: 1.76 });
  }

  // =========================================================================================
  // ROAD (grass plain with an ancient road; 2012 experiment)
  // =========================================================================================
  const road = new THREE.Group(); road.name = 'road'; road.position.set(...ROAD); scene.add(road);
  const roadA = {};
  {
    N.sky(road, { r: 300, top: '#2A6AD8', low: '#D6ECFF', ground: '#9AB8D0', bands: 16 });
    const roadZ = x => 2.5 * Math.sin(x * .045);                    // road runs along x
    const hf = (x, z) => { const d = Math.abs(z - roadZ(x)); const base = .5 * Math.sin(x * .07) + .4 * Math.sin(z * .09 + 1) + Math.max(0, Math.abs(z) - 20) * .25; return (base - .9) * Math.min(1, d / 10) - (d < 2.4 ? .08 * (1 - d / 2.4) : 0); };
    const H = N.terrain(road, { size: 180, seg: 130, height: hf, colors: ['#6EA844', '#82B84E', '#94C058', '#A6C462'] });
    roadA.y = H.y; roadA.roadZ = roadZ;
    // dirt road ribbon
    const pts = []; for (let i = 0; i <= 80; i++) { const x = -70 + i * 1.75; pts.push([x, roadZ(x)]); }
    const rg = new THREE.BufferGeometry(); const pos = [], col = [];
    for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; const w = 2.2;
      const q = [[x0, z0 - w], [x1, z1 - w], [x1, z1 + w], [x0, z0 + w]].map(([x, z]) => [x, H.y(x, z) + .03, z]);
      pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); for (let k = 0; k < 6; k++) { const c = new THREE.Color('#B89A6E').offsetHSL(0, 0, (R() - .5) * .06); col.push(c.r, c.g, c.b); } }
    rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rg.computeVertexNormals();
    noInk(mesh(road, rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), 0, 0, 0, false)).receiveShadow = true;
    const offRoad = (x, z) => Math.abs(z - roadZ(x)) < 2.6;
    N.grass(road, { area: [-60, -30, 60, 30], n: 12000, y: H.y, exclude: offRoad });
    N.flowers(road, { area: [-40, -20, 40, 20], n: 600, y: H.y, exclude: offRoad });
    N.rocks(road, { area: [-50, -25, 50, 25], n: 70, y: H.y, exclude: offRoad });
    N.rocks(road, { area: [-60, -3, 60, 3], n: 40, size: [.06, .16], y: H.y, colors: ['#8A7A62', '#9A8A70'] });
    N.bushes(road, { area: [-60, -30, 60, 30], n: 60, y: H.y, exclude: (x, z) => Math.abs(z - roadZ(x)) < 6 });
    N.ridges(road, { center: [0, 0], haze: '#C8DCEC', layers: [{ r: 70, n: 14, h: [8, 18], color: '#5E8A4A' }, { r: 120, n: 14, h: [20, 40], color: '#6A8A7A' }] });
    N.clouds(road, { n: 14, r: [70, 150], y: [35, 60] }); N.birds(road, { n: 6, c: [0, 14, -8], r: 18 });
    // distant volcano (Rano Raraku) on the horizon
    const vg = new THREE.ConeGeometry(40, 22, 9, 2, true); mesh(road, vg, MF('#7A8A6A'), -40, 8, -110, false);
    // the replica (light concrete) — walker; its pivot group moves along the road
    roadA.rep = put(road, moai(3.0, { mat: MF('#BDB6A8') }), 0, H.y(0, roadZ(0)), roadZ(0), PI / 2); roadA.repHome = roadA.rep.position.clone();
    roadA.ropes = [rope(road), rope(road), rope(road)];
    // rope teams: left (−z side), right (+z side), back (−x side); the statue walks toward +x
    const T = (x, z, role, h) => person(road, x, z, role, { h });
    roadA.left = [T(1.2, -4.4, 'helper1', 1.68), T(2.4, -5.0, 'helper2', 1.74), T(.2, -5.2, 'helper6', 1.66)];
    roadA.right = [T(1.2, 4.6, 'helper3', 1.62), T(2.4, 5.2, 'helper4', 1.7), T(.1, 5.4, 'carver', 1.72)];
    roadA.back = [T(-4.4, -.4, 'helper5', 1.76), T(-5.2, .8, 'carver2', 1.64)];
    roadA.arch1 = T(3.8, -2.8, 'arch1', 1.76); roadA.arch2 = T(4.4, 3.4, 'arch2', 1.72);
    roadA.crowd = [T(6.5, -7.5, 'kid', 1.25), T(7.5, -7.8, 'elder', 1.74), T(8.4, 7.6, 'helper2', 1.7), T(5.8, 8.2, 'helper1', 1.66)];
    // fallen moai along the old road further on (+x 30..60): face down, broken
    roadA.fallen = [];
    for (const [x, rz, h, ry, broke] of [[34, -1, 5, .3, true], [46, 1, 4.4, -.4, false], [58, -1, 5.6, .15, true]]) { const z = roadZ(x) + (R() - .5) * 2;
      const m = moai(h, { mat: tuff }); put(road, m, x, H.y(x, z) + .5, z, ry); m.rotation.x = rz * (PI / 2 - .05); roadA.fallen.push(m);
      if (broke) { const head = moai(h * .9, { body: false }); put(road, head, x + Math.cos(ry) * h * .8, H.y(x, z) + .4, z + 1.2, ry + .4); head.rotation.x = rz * (PI / 2 - .3); } }
    roadA.fallenP = new THREE.Vector3(34, H.y(34, roadZ(34)) + 1, roadZ(34)).add(road.position);
    // the "visitors' theory": a statue lying on a wooden sledge over log rollers (at x = -40)
    const sl = new THREE.Group(); put(road, sl, -40, H.y(-40, roadZ(-40)), roadZ(-40)); roadA.sledge = sl;
    for (const s of [-.8, .8]) Bx(sl, 5.6, .18, .25, MF('#7A5232'), 0, .55, s);
    for (let i = 0; i < 5; i++) Bx(sl, .25, .1, 1.9, MF('#6A4428'), -2.4 + i * 1.2, .66, 0);
    roadA.logs = [0, 1, 2, 3].map(i => { const l = Cy(sl, .22, .22, 2.4, MF('#8A6A3E'), -2.1 + i * 1.4, .22, 0, 8); l.rotation.x = PI / 2; return l; });
    const lg = new THREE.Group(); put(sl, lg, -2.3, .72 + .62, 0, -PI / 2); const lying = moai(4.6, {}); lg.add(lying); lying.rotation.x = -PI / 2;
    roadA.sledgePullers = [T(-36.4, -1.0, 'helper5', 1.76), T(-35.8, .9, 'helper2', 1.74), T(-35.0, -.2, 'carver', 1.72)];
    roadA.explorer = T(-38.5, 2.8, 'explorer', 1.76);
  }

  // =========================================================================================
  // KITCHEN insert (fridge)
  // =========================================================================================
  const kit = new THREE.Group(); kit.name = 'kit'; kit.position.set(...KIT); scene.add(kit);
  const kitA = {};
  {
    const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#E8D8C0'; g.fillRect(0, 0, w, h); g.fillStyle = '#C86A4A'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64); }, [8, 8]);
    noInk(mesh(kit, new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: tileT, roughness: .6 }), 0, 0, 0)).rotation.x = -PI / 2;
    const wm = M('#9ED0C8', { roughness: .9 });
    mesh(kit, new THREE.PlaneGeometry(8, 3.2), wm, 0, 1.6, -2.6); mesh(kit, new THREE.PlaneGeometry(8, 3.2), wm, -3, 1.6, 0).rotation.y = PI / 2; mesh(kit, new THREE.PlaneGeometry(8, 3.2), wm, 3, 1.6, 0).rotation.y = -PI / 2;
    noInk(mesh(kit, new THREE.PlaneGeometry(8, 8), M('#F4F0E8'), 0, 3.2, 0)).rotation.x = PI / 2;
    // counters + upper cabinets
    Bx(kit, 3.6, .9, .65, M('#F2C230'), -.9, .45, -2.25); Bx(kit, 3.7, .06, .7, M('#F4F4F4', { roughness: .4 }), -.9, .93, -2.22);
    for (let i = 0; i < 5; i++) Bx(kit, .02, .7, .01, M('#C89A20'), -2.5 + i * .8, .48, -1.92);
    Bx(kit, 3.2, .7, .4, M('#F2C230'), -1.1, 2.2, -2.38);
    Cy(kit, .14, .12, .2, M('#D7263D', { roughness: .4 }), -2.2, 1.06, -2.2, 14); Cy(kit, .1, .1, .25, M('#3FAF6B'), -1.6, 1.08, -2.3, 12);
    // window with a sunny garden
    const outT = canvasTex(256, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5AA0F0'); gr.addColorStop(1, '#CFE8FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6AAA4A'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 50 + 20, h, 50, 0, TAU); g.fill(); } });
    noInk(mesh(kit, new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ map: outT, toneMapped: false }), -1.0, 1.65, -2.58, false));
    for (const [w, h, x, y] of [[1.7, .07, -1, 2.22], [1.7, .07, -1, 1.08], [.07, 1.2, -1.84, 1.65], [.07, 1.2, -.16, 1.65]]) Bx(kit, w, h, .08, M('#FFFFFF'), x, y, -2.55);
    // the fridge (walker): pivot group at its base centre
    const fr = new THREE.Group(), fi = new THREE.Group(); fr.add(fi); fr.userData.inner = fi; fr.userData.h = 1.8; put(kit, fr, 1.6, 0, -1.5, -.25); kitA.fridge = fr; kitA.fridgeHome = fr.position.clone();
    Bx(fi, .75, 1.8, .7, M('#EEF2F6', { roughness: .3, metalness: .2 }), 0, .9, 0); Bx(fi, .74, .02, .02, M('#9AA4AE'), 0, 1.25, .36);
    for (const y of [1.5, .8]) Bx(fi, .04, .3, .05, M('#9AA4AE', { metalness: .7 }), -.28, y, .38);
    for (const [x, y, c] of [[.12, 1.45, '#D7263D'], [.2, 1.2, '#2E6FD0'], [.05, 1.05, '#F2C230']]) noInk(mesh(fi, new THREE.CircleGeometry(.045, 10), M(c), x, y, .356, false));
    put(kit, P.pottedPlant({ size: 1.2 }), 2.4, 0, -2.1);
    const kl = new THREE.PointLight('#FFF4E0', 5, 9, 1.2); kl.position.set(0, 2.7, .5); kit.add(kl);
    kitA.cook = person(kit, .85, -1.05, 'cook', { h: 1.72 });
  }

  // =========================================================================================
  const sets = { slope, isl, qua, vil, road, kit };
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  const LIGHT = {
    slope: { pos: [40, 14, 30], tgt: [0, 0, 0], i: 2.6, c: '#FFC890', hemi: .7, hc: ['#FFD8C0', '#5A6A4A'], fog: ['#E8C8B8', 60, 260] },
    isl: { pos: [ISL[0] + 40, 80, ISL[2] + 30], tgt: [ISL[0], 0, ISL[2]], i: 3.0, c: '#FFF4E0', hemi: .9, hc: ['#DCEBFF', '#6A8A5A'], fog: ['#CBE0F0', 140, 420] },
    qua: { pos: [QUA[0] - 30, 30, QUA[2] + 20], tgt: [QUA[0], 0, QUA[2]], i: 2.7, c: '#FFE0B0', hemi: .8, hc: ['#FFF0DC', '#7A6A4A'], fog: ['#E8DCC4', 60, 260] },
    vil: { pos: [VIL[0] - 40, 14, VIL[2] - 30], tgt: [VIL[0], 0, VIL[2]], i: 2.6, c: '#FFB070', hemi: .65, hc: ['#FFD0B0', '#5A4A6A'], fog: ['#F0C0A0', 60, 260] },
    road: { pos: [ROAD[0] + 20, 34, ROAD[2] + 26], tgt: [ROAD[0], 0, ROAD[2]], i: 2.9, c: '#FFF4E0', hemi: .85, hc: ['#DCEBFF', '#6A8A4A'], fog: ['#C8DCEC', 70, 280] },
    kit: { pos: [KIT[0] + 3, 8, KIT[2] + 6], tgt: [KIT[0], 0, KIT[2]], i: 1.0, c: '#FFF4E0', hemi: .9, hc: ['#FFF4E8', '#8A7A6A'], fog: ['#F0E8DC', 14, 40] },
  };
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (!sunL) return; const L = LIGHT[name];
    sunL.position.set(...L.pos); sunL.target.position.set(...L.tgt); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
  }
  function update(t) {
    N.update(t);
    for (const k in sets) if (sets[k].visible) sets[k].traverse(o => { if (o.userData.flames) o.userData.flames.forEach((f, i) => { const h = f.userData.h, q = 1 + .12 * Math.sin(t * 17 + i * 2.1) + .08 * Math.sin(t * 29 + i * 5.3); f.scale.set(h * .9 * (2 - q) ** .5, h * q, h * .9 * (2 - q) ** .5); f.rotation.z = .1 * Math.sin(t * 11 + i * 3.7); }); });
  }
  return { sets, slope, isl, qua, vil, road, kit, slopeA, islA, quaA, vilA, roadA, kitA, use, update, bindLights, moai };
}
