// ===== sets.js — S10 "The City That Lifted Itself" (Raising of Chicago, 1856-1861) =====
// ONE continuous street (Lake Street, along +x) so a single camera can travel through the whole story:
//   x -110..-72  MARSH   reeds + standing water at the city edge
//   x  -72..-10  MUD     unpaved mud street, puddles, plank sidewalks on posts, stuck wagon, "NO BOTTOM HERE"
//   x  -10.. 25  SEWER   brick sewer pipes laid ON the street, dirt fill that rises (world sets fill height)
//   x   25.. 54  STAIRS  street + sidewalks already raised by G, buildings still low: stairs down to every door
//   x   54..100  LAKE    the brick block that gets jacked up (jackscrews, cribbing, workers' trench)
//   x  100..140  HOTEL   Tremont House (6 storeys) with front steps that get steeper
//   x  140..215  RAIL    rail yard + Pullman sleeping car;  x > 215 Lake Michigan
// Parallel back streets (z ±30) fill every wide shot with roofs, chimneys and smoke.
import { makeNature } from '../../engine3d/nature.js';
import { makeCity } from '../../engine3d/city.js';
import { makeLandscape } from '../../engine3d/landscape.js';

export const G = 1.4;                       // new street grade (≈ 4 ft 8 in)
export const FN = -8.5, FS = 8.5;           // facade lines north / south
export const LAKE = [54, 100], HOTEL = [104, 136], RAILX = 160;

export function buildSets({ THREE, scene, core, TX, PT }) {
  const PI = Math.PI, TAU = PI * 2;
  const N = makeNature(1860);
  const stoneCache = new Map(); const C = makeCity(THREE, core, 60, { photo: { brick: PT.img.brick_wall_001, plaster: PT.img.damaged_plaster, pxPerM: 41 }, mats: { stone: hex => { const k = hex.slice(0, 5); if (!stoneCache.has(k)) stoneCache.set(k, PT.mat('stone_wall', { rx: 3, ry: 1.2, tint: '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), .45).getHexString() })); return stoneCache.get(k); }, roof: PT.mat('tarred_gravel', { rx: 4, ry: 4 }) } });
  const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .95, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 10, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const noInk = o => { o.userData.noOutline = true; return o; };
  const rng = sd => () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const tex = (set, o = {}) => TX.applyTex(new THREE.MeshStandardMaterial(), set, { normalScale: 1, ...o });
  const uvb = (m, mpt) => { TX.worldUV(m, mpt); return m; };
  const items = []; const anim = (o, fn) => { items.push({ o, fn }); return o; };
  const city = new THREE.Group(); city.name = 'city'; scene.add(city);

  // ---------------------------------------------------------------- materials (PBR textures, metres-true UVs)
  const plankM = PT.mat('old_wood_floor', { normalScale: 1.2 });
  const plankV = PT.mat('brown_planks_07', { normalScale: 1.2 });
  const blockM = PT.mat('old_wood_floor', { normalScale: 1.4, tint: '#E0D0B8' });
  const brickM = PT.mat('brick_wall_001');
  const stoneM = PT.mat('stone_wall');
  const dirtM = PT.mat('mud_forest', { normalScale: 1.3 });
  const mudTex = core.canvasTex(512, 512, (g, w, h) => {
    const r = rng(9); g.fillStyle = '#4E3A26'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${30 + r() * 60},${20 + r() * 40},${10 + r() * 25},${.15 + r() * .3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 14, 1 + r() * 6, r() * PI, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(25,15,8,.5)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + r() * 10, x + 80, y - r() * 10, x + 140, y + r() * 8); g.stroke(); }   // wheel ruts
  });
  mudTex.repeat.set(1, 1);
  const mudM = PT.mat('muddy_tracks', { rx: 97 / 4, ry: 10 / 4, normalScale: .9, roughness: .9, useRough: false, envMapIntensity: .15, tint: '#9A7C60' });
  const pudAlpha = core.canvasTex(128, 128, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.75, '#c0c0c0'); gr.addColorStop(1, '#000000'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }); pudAlpha.colorSpace = THREE.NoColorSpace;
  const puddleM = noInk(new THREE.MeshStandardMaterial({ color: '#2A2620', roughness: .05, metalness: 0, envMapIntensity: 1.2, transparent: true, alphaMap: pudAlpha, depthWrite: false }));
  const ironM = MS('#2A2A2E', { metalness: .6, roughness: .45 }), woodM = MF('#6A4A30'), darkM = MS('#1E1814');

  // ---------------------------------------------------------------- sky, marsh, lake
  const SKY = N.sky(city, { r: 1500, top: '#1342B0', low: '#C4DAF2', ground: '#B8C4C8', sun: [.2, .42], sunCol: 'rgba(255,236,200,1)', bands: 12, bandCol: 'rgba(255,240,220,.5)' });
  const CLOUDS = [];
  CLOUDS.push(N.clouds(city, { n: 26, r: [220, 520], y: [80, 140], size: [10, 22] }));
  CLOUDS.push(N.clouds(city, { n: 16, r: [120, 300], y: [45, 70], size: [6, 12], color: '#FFFFFF', shade: '#C8D2E2' }));
  CLOUDS.push(N.clouds(city, { n: 18, center: [40, 0], r: [140, 260], y: [26, 42], size: [5, 10], color: '#FFFFFF', shade: '#CCD6E6' }));
  N.birds(city, { n: 10, c: [20, 30, 0], r: 40 }); N.birds(city, { n: 8, c: [240, 18, -20], r: 30, color: '#F2F2F2' }); N.birds(city, { n: 6, c: [-140, 12, 10], r: 26 });
  // LANDSCAPE (S10 v6): non-flat prairie with farms, groves, windmills, Chicago River, real marsh, Lake Michigan shore, ridges
  const RIVZ = x => 64 + 6 * Math.sin(x * .012);
  const LS = makeLandscape(THREE, core, N, { seg: 300, center: [60, 0], flat: [[-74, -48, 216, 48], [-60, -12, 0, 12]], blend: 30, hillAmp: 8, farRise: 10, seed: 18,
    marsh: { x0: -250, x1: -78, z0: -160, z1: 160, water: -.12, color: '#34443C', depth: -.62, reeds: 15000, snags: 0, exclude: (x, z) => Math.abs(z) < 7 && x > -84 },
    river: { z: RIVZ, w: 9, x0: -420, x1: 222, depth: 2.4, water: -.55 }, lake: { x: 222, water: -.3 }, ridges: false, groundTex: PT.mat('leafy_grass', { normalScale: 1 }), farms: 22, groves: 30, windmills: 5 });
  city.add(LS.group);
  // plank causeway west through the marsh (the mud street continues as a corduroy road)
  
  // bridges over the Chicago River + docks + river schooners
  for (const bx of [8, 96, 176]) { const br = new THREE.Group(); br.position.set(bx, 0, RIVZ(bx)); city.add(br); uvb(Bx(br, 8, .5, 26, plankM, 0, .9, 0), 1.6); for (const s of [-1, 1]) { Bx(br, .2, 1, 26, woodM, s * 3.9, 1.6, 0); for (let k = -12; k <= 12; k += 3) Cy(br, .25, .3, 3.5, woodM, s * 3.6, -.8, k, 6); } }

  uvb(Bx(city, 270, .2, 3, plankM, 75, .5, 52.5), 2);
  for (let i = 0; i < 6; i++) { const s = new THREE.Group(), r = rng(400 + i), x = -40 + i * 42 + r() * 10; s.position.set(x, -.55, RIVZ(x) + (i % 2 ? 3 : -3)); s.rotation.y = PI / 2 + (r() - .5) * .2; city.add(s);
    Bx(s, 2.6, 1.6, 12, MF('#3A2A1E'), 0, .5, 0); Bx(s, 2.7, .3, 12.2, MF('#E8E0D0'), 0, 1.25, 0); for (const z of [-3, 2.5]) Cy(s, .12, .15, 12, woodM, 0, 7, z, 6);
    for (const z of [-3, 2.5]) { const sl = noInk(mesh(s, new THREE.PlaneGeometry(4.2, 7), MS('#F2EAD8', { side: THREE.DoubleSide }), 0, 7, z + 1.1)); sl.rotation.y = PI / 2; } }
  // warehouses + grain elevators along the river bank (south of the back streets)
  for (let i = 0; i < 9; i++) { const r = rng(450 + i), x = -50 + i * 30 + r() * 8, w = 12 + r() * 8, h = 6 + r() * 10; const wh = new THREE.Group(); wh.position.set(x, 0, 49); city.add(wh);
    const wm = uvb(Bx(wh, w, h, 7, i % 3 ? brickM : plankV, 0, h / 2, 0), 2.4); const rf = mesh(wh, new THREE.CylinderGeometry(.01, w * .62, 2.4, 4, 1), PT.matC('roof_slates_02', { rx: 6, ry: 2, tint: '#6A6E76', envMapIntensity: .2 }), 0, h + 1.2, 0); rf.rotation.y = PI / 4; rf.scale.set(1, 1, 7 / w * 1.3);
    if (i % 3 === 1) { const el = uvb(Bx(wh, 8, h + 12, 8, plankV, w / 2 + 4, (h + 12) / 2, 0), 2); Bx(wh, 8.6, .6, 8.6, MF('#3A2E28'), w / 2 + 4, h + 12.3, 0); } }
  // Lake Michigan: lighthouse on a pier, steamer with smoke, more sail
  { const pier = new THREE.Group(); pier.position.set(224, 0, -40); city.add(pier); uvb(Bx(pier, 70, .6, 5, plankM, 35, .2, 0), 2); for (let x = 0; x < 70; x += 3) for (const z of [-2.2, 2.2]) Cy(pier, .2, .2, 4, woodM, x, -1.6, z, 6);
    const lh = new THREE.Group(); lh.position.set(72, 0, 0); pier.add(lh); mesh(lh, new THREE.CylinderGeometry(1.4, 2.2, 12, 10), MF('#EEE8DC'), 0, 6.5, 0); for (let k = 0; k < 3; k++) mesh(lh, new THREE.CylinderGeometry(1.5 - k * .2, 1.6 - k * .2, 1.2, 10), MF('#B83A2A'), 0, 3 + k * 3.4, 0);
    mesh(lh, new THREE.CylinderGeometry(1.1, 1.1, 1.6, 8), MS('#FFF2C8', { emissive: '#FFD07A', emissiveIntensity: .8 }), 0, 13.3, 0); mesh(lh, new THREE.ConeGeometry(1.5, 1.4, 8), MF('#2A2A2E'), 0, 14.8, 0); }
  for (let i = 0; i < 7; i++) {   // schooners on the lake
    const s = new THREE.Group(), r = rng(300 + i); s.position.set(270 + r() * 220, -.3, -160 + r() * 320); s.rotation.y = r() * TAU; city.add(s);
    Bx(s, 2.2, 1.2, 9, MF('#3A2A1E'), 0, .5, 0); for (const z of [-2, 2]) Cy(s, .1, .12, 10, woodM, 0, 6, z, 6);
    for (const z of [-2, 2]) { const sl = noInk(mesh(s, new THREE.PlaneGeometry(3.8, 6.5), MS('#F2EAD8', { side: THREE.DoubleSide }), 0, 6, z + .9)); sl.rotation.y = PI / 2; }
  }

  // ---------------------------------------------------------------- streets
  // mud street + sewer section (old grade)
  const mud = mesh(city, new THREE.PlaneGeometry(97, 10), mudM, -23.5, .03, 0); mud.rotation.x = -PI / 2; 
  const puddleGeo = sd => { const r = rng(sd), g2 = new THREE.CircleGeometry(1, 20), p = g2.attributes.position; for (let k = 1; k < p.count; k++) { const f = .65 + r() * .55; p.setXY(k, p.getX(k) * f, p.getY(k) * f); } return g2; };
  puddleM.polygonOffset = true; puddleM.polygonOffsetFactor = -2;
  const PUD = [...Array.from({ length: 70 }, (_, i) => { const r = rng(40 + i); return [-70 + r() * 92, -4 + r() * 8, .5 + r() * 1.2]; }), [-31.6, .6, .9], [-35, -2.9, .8], [-30.2, 2.7, .7], [-36.4, 1, .6], [-12, 1.5, 1], [-6, -2.5, .9]];
  PUD.forEach(([x, z, rad], i) => { const p = mesh(city, puddleGeo(700 + i), puddleM, x, .045, z, false); p.rotation.x = -PI / 2; p.scale.set(rad, rad * (.5 + (i % 5) * .1), 1); });
  { const wet = mesh(city, puddleGeo(999), new THREE.MeshStandardMaterial({ color: '#2A2016', roughness: .15, transparent: true, alphaMap: pudAlpha, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), -33.2, .04, -1.4, false); wet.rotation.x = -PI / 2; wet.scale.set(1.1, 1.0, 1); }
  // raised street from x 25 to 100 (top = G), with a ramp down to old grade at 100..106
  const raised = uvb(Bx(city, 29, G, 10, blockM, 39.5, G / 2, 0), 2);
  const ramp = uvb(mesh(city, new THREE.BoxGeometry(6.2, .3, 10), blockM, 57, G / 2 - .1, 0), 2); ramp.rotation.z = -Math.atan2(G, 6);
  const oldSt = uvb(Bx(city, 157, .1, 10, blockM, 137.5, .05, 0), 2);
  // sidewalks: plank boardwalks on posts (mud/sewer: y .35), raised walks at G (stairs + lake), old walks by hotel / rail
  function walk(x0, x1, z0, z1, y) {
    const w = x1 - x0, d = z1 - z0; const b = uvb(Bx(city, w, .14, d, plankM, (x0 + x1) / 2, y - .07, (z0 + z1) / 2), 1.6);
    if (y > .2) for (let x = x0 + .4; x < x1; x += 2.2) for (const z of [z0 + .2, z1 - .2]) Cy(city, .08, .08, y, woodM, x, y / 2, z, 5);
    return b;
  }
  for (const s of [-1, 1]) {
    walk(-72, 25, s < 0 ? FN : 5, s < 0 ? -5 : FS, .35);
    walk(25, 54, s < 0 ? -6.5 : 5, s < 0 ? -5 : 6.5, G); walk(54, 106, s < 0 ? FN : 5, s < 0 ? -5 : FS, .2);                                    // raised walk (areaway below, toward the facades)
    uvb(Bx(city, 29, G, .15, plankV, 39.5, G / 2, s * 6.55), 1.2);                            // plank retaining wall of the areaway
    walk(106, 214, s < 0 ? FN : 5, s < 0 ? -5 : FS, .2);
  }
  for (const s of [-1, 1]) { const a = Bx(city, 29, .06, 2, dirtM, 39.5, .03, s * 7.5); uvb(a, 3); }  // areaway floor (old grade)
  // stairs from the raised walk down into the areaway, in front of every door of the STAIRS section
  const STAIRS = [];
  for (const x of [29, 37.5, 46]) for (const s of [-1, 1]) {
    const st = new THREE.Group(); st.position.set(x, 0, s * 7.5); city.add(st);
    for (let k = 0; k < 7; k++) uvb(Bx(st, 1.1, .2, 1.8, plankM, k * .36, G - (k + 1) * .2 + .1, 0), 1.2);
    for (const zz of [-.95, .95]) { const rl = Cy(st, .03, .03, 2.9, ironM, 1.1, G - .2, zz, 5); rl.rotation.z = PI / 2 + Math.atan2(G, 2.5); }
    STAIRS.push({ x, side: s });
  }

  // ---------------------------------------------------------------- buildings
  const SIGNS = ['DRY GOODS', 'HARDWARE', 'DRUGS', 'HATS & CAPS', 'BOOTS & SHOES', 'GROCER', 'SALOON', 'CROCKERY', 'SADDLERY', 'TEA & COFFEE', 'BOOKS', 'TOBACCO', 'BAKERY', 'TAILOR', 'BANK', 'JEWELLER', 'HOTEL', 'LIVERY'];
  const signAt = i => ({ sign: SIGNS[i % SIGNS.length] });
  let si = 0;
  const row = (x0, x1, z, side, o = {}) => {
    const out = C.row(city, { x0, x1, z, side, floors: o.floors || [2, 4], styles: o.styles || ['brick', 'brick', 'plaster'], d: o.d || 8, minW: 7, maxW: 11, sd: o.sd || 1, roof: 'flat', shops: Array.from({ length: 40 }, () => o.noShop ? false : (o.noAwn ? { ...signAt(si++), awning: false } : signAt(si++))) });
    out.forEach(b => { b.userData.side = side; }); return out;
  };
  // Lake Street, north + south, section by section (the LAKE block north side is separate: it gets jacked up)
  const lowN = [...row(-72, -10, FN, 1, { floors: [1, 2], styles: ['plaster', 'brick'], sd: 3 }), ...row(-10, 25, FN, 1, { floors: [2, 3], sd: 4 }), ...row(25, 54, FN, 1, { floors: [2, 3], sd: 5, noAwn: true })];
  const lowS = [...row(-72, -10, FS, -1, { floors: [1, 2], styles: ['plaster', 'brick'], sd: 6 }), ...row(-10, 25, FS, -1, { floors: [2, 3], sd: 7 }), ...row(25, 54, FS, -1, { floors: [2, 3], sd: 8 }), ...row(54, 100, FS, -1, { floors: [3, 4], sd: 9 })];
  const BLOCK = row(54, 100, FN, 1, { floors: [4, 4], styles: ['brick'], sd: 12, d: 9 });   // ← THE block (4 storeys, brick)
  lowN.concat(lowS).forEach(b => { if (b.position.x > 25 && b.position.x < 54) b.userData.sunken = true; });
  // the stairs-section buildings sit at old grade below the raised walk; everything else as built
  // back streets (z ±30): fuller skyline + chimneys for every wide shot
  const backs = [...row(-70, 140, -25, -1, { floors: [2, 4], noShop: true, sd: 20 }), ...row(-70, 140, -35, 1, { floors: [2, 5], sd: 21 }), ...row(-70, 214, 25, 1, { floors: [2, 4], noShop: true, sd: 22 }), ...row(-70, 214, 35, -1, { floors: [2, 5], sd: 23 })];
  // remaining Lake Street east of the hotel (south side) + rail yard edge
  const eastS = row(106, 140, FS, -1, { floors: [3, 5], sd: 13 });

  // realistic side/back walls: textured brick or plaster instead of flat colour (metres-true repeats per face)
  { const mk = (set, col, rx, ry) => PT.mat(set === 'b' ? 'brick_wall_001' : 'damaged_plaster', { rx, ry, tint: col });
    const all = [...lowN, ...lowS, ...BLOCK, ...backs, ...eastS];
    all.forEach(b => b.traverse(o => { if (!o.isMesh || !Array.isArray(o.material) || o.material.length !== 6 || !o.geometry.parameters) return;
      const { width: w, height: h, depth: d } = o.geometry.parameters, c = o.material[0].color, brick = c.r > c.g * 1.22;
      const set = brick ? 'b' : 'p', tint = brick ? '#ffffff' : '#' + c.clone().lerp(new THREE.Color('#ffffff'), .45).getHexString(), sc = brick ? 2 : 3;
      const mx = mk(set, tint, d / sc, h / sc), mz = mk(set, tint, w / sc, h / sc); o.material = [mx, mx, o.material[2], o.material[3], o.material[4], mz]; })); }
  const backStreet = (z) => { const s = uvb(Bx(city, 284, .08, 10, dirtM, 72, .04, z), 3); return s; };
  backStreet(-30); backStreet(30);
  // church spire + a grain elevator for the skyline
  { const ch = new THREE.Group(); ch.position.set(70, 0, -52); city.add(ch); uvb(Bx(ch, 10, 12, 18, stoneM, 0, 6, 0), 3); const tw = uvb(Bx(ch, 4.4, 22, 4.4, stoneM, 0, 11, 10), 3);
    const sp = mesh(ch, new THREE.ConeGeometry(3.2, 14, 4), MS('#4A5A6A', { roughness: .6 }), 0, 29, 10); sp.rotation.y = PI / 4; Cy(ch, .05, .05, 2, ironM, 0, 37, 10, 4); }
  if (false) { const el = new THREE.Group(); el.position.set(186, 0, -48); city.add(el); uvb(Bx(el, 14, 26, 12, plankV, 0, 13, 0), 2); const rf = mesh(el, new THREE.ConeGeometry(10, 6, 4), MS('#5A4A3A'), 0, 29, 0); rf.rotation.y = PI / 4; rf.scale.z = .85;
    { const gs = C.sign('GRAIN', { w: 6, h: 1.4, bg: '#3A2A1A', fg: '#F2D27A' }); gs.position.set(0, 22, 6.2); el.add(gs); } }

  // ---------------------------------------------------------------- LAKE block: jacks, cribbing, workers' trench planks
  const JACKS = [];
  for (let x = LAKE[0] + .8; x < LAKE[1] - .5; x += 1.5) {
    const j = new THREE.Group(); j.position.set(x, .2, FN + .35); city.add(j);
    const base = uvb(Bx(j, .5, .35, .5, plankM, 0, .18, 0), .8);
    const body = Cy(j, .14, .18, .4, ironM, 0, .55, 0, 8);          // jack body (fixed)
    const scr = Cy(j, .07, .07, 1, ironM, 0, .5, 0, 6);              // screw (scaled with lift)
    const head = new THREE.Group(); j.add(head); Cy(head, .16, .16, .1, ironM, 0, 0, 0, 8);
    const bar = Cy(head, .025, .025, 1.1, ironM, 0, 0, 0, 5); bar.rotation.z = PI / 2;
    JACKS.push({ g: j, scr, head, bar, x });
  }
  const CRIB = [];   // timber cribbing stacks that grow under the block
  for (let x = LAKE[0] + 1.6; x < LAKE[1] - 1; x += 3) { const c = new THREE.Group(); c.position.set(x, 0, FN - .9); city.add(c);
    for (let k = 0; k < 11; k++) { const b = uvb(Bx(c, k % 2 ? .3 : 1.5, .2, k % 2 ? 1.5 : .3, plankM, 0, .1 + k * .2, 0), .8); b.userData.k = k; } CRIB.push(c); }
  const NEEDLE = uvb(Bx(city, LAKE[1] - LAKE[0] - .4, .22, .6, plankM, (LAKE[0] + LAKE[1]) / 2, .9, FN + .3), 1.2);   // needle beam the jack heads push
  Bx(city, LAKE[1] - LAKE[0], .03, 9, MS('#2A2018', { roughness: 1 }), (LAKE[0] + LAKE[1]) / 2, .02, FN - 4.5, false);
  const BRIDGES = [];  // plank bridges from the raised walk to two shop doors (customers keep shopping)
  for (const x of [64, 86]) { const b = new THREE.Group(); b.position.set(x, .2, -6.5); city.add(b); uvb(Bx(b, 1.6, .1, 2.1, plankM, 0, 0, -1.05), 1); for (const xx of [-.8, .8]) Cy(b, .03, .03, 2, ironM, xx, .5, -1.05, 5).rotation.x = PI / 2; BRIDGES.push(b); }

  // ---------------------------------------------------------------- TREMONT HOUSE
  const hotel = new THREE.Group(); hotel.position.set((HOTEL[0] + HOTEL[1]) / 2, 0, FN); city.add(hotel);
  const hb = C.building(hotel, { x: 0, z: 0, w: 32, d: 16, floors: 5, floorH: 3.2, groundH: 4.4, style: 'plaster', wall: '#E2D2B2', roof: 'flat', shop: false, shutter: null, sd: 777 });
  for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; if (Math.abs(x) < 2) continue; const wn = Bx(hotel, 1.5, 2.4, .12, new THREE.MeshPhysicalMaterial({ color: '#1A2228', roughness: .05, metalness: 0, envMapIntensity: 1.6, clearcoat: 1 }), x, 1.9, .05); Bx(hotel, 1.2, 1.8, .13, MS('#C8A070', { roughness: .8 }), x - .45, 2.0, .06).scale.x = .3; uvb(Bx(hotel, 1.9, .3, .3, stoneM, x, 3.25, .12), 1); }
  Bx(hotel, 2.6, 3.2, .1, MS('#1E140E', { roughness: .8 }), 0, 1.6, -.9); { const lamp = mesh(hotel, new THREE.SphereGeometry(.25, 10, 8), MS('#FFF2C8', { emissive: '#FFC870', emissiveIntensity: 1.4 }), 0, 2.6, -.7); lamp.userData.noOutline = true; for (const sd of [-1, 1]) { const lf = new THREE.Group(); lf.position.set(sd * 1.25, 0, -.2); lf.rotation.y = sd * 1.1; hotel.add(lf); Bx(lf, 1.2, 3.0, .08, MS('#5A3018', { roughness: .5 }), -sd * .6, 1.5, 0); Bx(lf, .8, 1.2, .09, MS('#2E3E58', { roughness: .15, metalness: .3 }), -sd * .6, 2.1, 0); } } for (const x of [-1.35, 1.35]) Bx(hotel, .12, 3.2, .4, stoneM, x, 1.6, -.05); Bx(hotel, 2.8, .14, .4, stoneM, 0, 3.25, -.05);
  { const ht = core.canvasTex(512, 96, (q, w, h) => { q.fillStyle = '#1E2A22'; q.fillRect(0, 0, w, h); q.strokeStyle = '#C9A24A'; q.lineWidth = 6; q.strokeRect(4, 4, w - 8, h - 8); q.fillStyle = '#F2D27A'; q.font = 'bold 58px serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TREMONT HOUSE', w / 2, h / 2 + 3); });
    mesh(hotel, new THREE.BoxGeometry(6, 1.0, .12), [woodM, woodM, woodM, woodM, MS('#ffffff', { map: ht }), woodM], 0, 3.75, .92); } for (const x of [-1.7, 1.7]) uvb(Cy(hotel, .22, .26, 3.6, stoneM, x, 1.8, .4, 10), 1.2); uvb(Bx(hotel, 4.4, .5, .9, stoneM, 0, 3.85, .4), 1);
  uvb(Bx(hotel, 32.6, .6, 16.4, stoneM, 0, -.3 + .01, -8.1), 2);   // plinth (rises with the hotel)
  const hsign = C.sign ? C.sign('TREMONT HOUSE', { w: 14, h: 1.6, bg: '#1E2A22', fg: '#F2D27A' }) : null; if (hsign) { hsign.position.set(0, 4.4 + 5 * 3.2 + 1.4, .4); hotel.add(hsign); }
  for (const x of [-14, 14]) { const p = uvb(Bx(hotel, 1.1, 4.4, .8, stoneM, x, 2.2, .3), 1.5); }
  { hb.traverse(o => { if (!o.isMesh || !Array.isArray(o.material) || o.material.length !== 6 || !o.geometry.parameters) return; const { width: w, height: h, depth: d } = o.geometry.parameters;
    const mk = (rx, ry) => PT.mat('large_sandstone_blocks', { rx: rx * 1.5, ry: ry * 1.5, tint: '#E8DCC4' });
    const mx = mk(d / 3, h / 3), mz = mk(w / 3, h / 3); o.material = [mx, mx, o.material[2], o.material[3], o.material[4], mz]; });
    for (const sd of [-1, 1]) for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) Bx(hotel, .1, 1.6, 1.1, new THREE.MeshPhysicalMaterial({ color: '#1A2228', roughness: .05, metalness: 0, envMapIntensity: 1.6, clearcoat: 1 }), sd * 16.05, 4.4 + 1.5 + f * 3.2, -2.5 - k * 3.6); }
  const STEPS = new THREE.Group(); STEPS.position.set(hotel.position.x, .2, FN + .1); city.add(STEPS);   // front steps: world scales y
  const stepM = PT.mat('large_sandstone_blocks', { tint: '#F0E4D0' }); for (let k = 0; k < 6; k++) uvb(Bx(STEPS, 5.2 - k * .2, 1 / 6, .42, stepM, 0, (k + .5) / 6, 2.4 - k * .42), .6);
  for (const x of [-2.75, 2.75]) uvb(Bx(STEPS, .3, 1, 2.6, stoneM, x, .5, 1.3), 1.2);
  // hotel jacks (row along the plinth)
  const HJACKS = []; for (let x = HOTEL[0] + 1; x < HOTEL[1] - .5; x += 1.6) { if (Math.abs(x - hotel.position.x) < 3) continue; const j = new THREE.Group(); j.position.set(x, 0, FN + .4); city.add(j); Cy(j, .14, .18, .4, ironM, 0, .2, 0, 8); const scr = Cy(j, .07, .07, 1, ironM, 0, .5, 0, 6); HJACKS.push({ g: j, scr }); }
  { const bl = new THREE.Group(); bl.position.set(4, 4.4, 0); hotel.add(bl); uvb(Bx(bl, 3.2, .16, 1.2, stoneM, 0, 0, .6), 1); const rail = Bx(bl, 3.2, .06, .06, ironM, 0, .95, 1.18); for (let k = -1.5; k <= 1.5; k += .25) Cy(bl, .02, .02, .95, ironM, k, .48, 1.18, 4);
    Bx(bl, 1.5, 2.5, .05, MS('#2A1E16', { emissive: '#5A3A1A', emissiveIntensity: .4 }), 0, 1.3, .03); }
  const HCRIB = []; for (let x = HOTEL[0] + 1.2; x < HOTEL[1] - 1; x += 2.6) { if (Math.abs(x - (HOTEL[0] + HOTEL[1]) / 2) < 3.2) continue; const c = new THREE.Group(); c.position.set(x, 0, FN - .9); city.add(c);
    for (let k = 0; k < 13; k++) { const b = uvb(Bx(c, k % 2 ? .3 : 1.4, .2, k % 2 ? 1.4 : .3, plankM, 0, .1 + k * .2, 0), .8); b.userData.k = k; } HCRIB.push(c); }
  // the guest's window: a lit room box behind floor 2 window (world places the guest there)
  const GUESTWIN = new THREE.Vector3(hotel.position.x + 4.0, 4.4 + 3.2 * 1.0 + .1, FN + .05);

  // ---------------------------------------------------------------- SEWER: pipes + fill + dirt carts
  const PIPES = []; for (let i = 0; i < 11; i++) { const p = Cy(city, .62, .62, 3, brickM, -9 + i * 3.1, .62, -.4, 16); p.rotation.z = PI / 2; TX.worldUV(p, 1.6); PIPES.push(p); }
  const FILL = uvb(Bx(city, 35, 1, 10, dirtM, 7.5, .5, 0), 2.5); FILL.userData.y0 = 0;   // world scales y to the fill height
  const dirtPile = (x, z, s) => { const m = mesh(city, new THREE.ConeGeometry(1.6 * s, 1.1 * s, 7), dirtM, x, .5 * s, z); return m; };
  [[-6, 3.4, 1], [3, 3.8, .8], [12, 3.2, 1.1], [20, 3.6, .9]].forEach(a => dirtPile(...a));
  function cart() { const g = new THREE.Group(); const bed = new THREE.Group(); g.add(bed); bed.position.set(0, .9, 0);
    uvb(Bx(bed, 1.6, .55, 2.4, plankV, 0, .27, 0), 1); const dirt = Bx(bed, 1.4, .3, 2.2, dirtM, 0, .5, 0);
    for (const s of [-1, 1]) { const w = Cy(g, .65, .65, .12, woodM, s * .95, .65, -.2, 12); w.rotation.z = PI / 2; }
    for (const s of [-1, 1]) { const sh = Bx(g, .08, .08, 2.6, woodM, s * .4, .8, 2.2); sh.rotation.x = .12; }
    g.userData.bed = bed; g.userData.dirt = dirt; return g; }
  const CARTS = [cart(), cart(), cart()]; CARTS.forEach(c => city.add(c));

  // ---------------------------------------------------------------- MUD: stuck wagon, sign, barrels
  const wagon = new THREE.Group(); wagon.position.set(-38, 0, 1.2); wagon.rotation.y = .25; city.add(wagon);
  uvb(Bx(wagon, 1.8, .6, 3.6, plankV, 0, .55, 0), 1); for (let i = 0; i < 4; i++) Bx(wagon, .5, .5, .5, MF(['#8A6A3A', '#6A4A2A'][i % 2]), -.4 + (i % 2) * .8, 1.1, -1 + Math.floor(i / 2) * 1.6);
  for (const [x, z] of [[-.95, -1.1], [.95, -1.1], [-.95, 1.2], [.95, 1.2]]) { const w = Cy(wagon, .6, .6, .1, woodM, x, .25, z, 12); w.rotation.z = PI / 2; }   // wheels half sunk
  wagon.rotation.z = -.08;
  const nb = new THREE.Group(); nb.position.set(-29, 0, -2.6); city.add(nb); Cy(nb, .05, .05, 1.8, woodM, 0, .9, 0, 5);
  { const tx = core.canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3A2418'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#3A2418'; g.font = 'bold 64px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO BOTTOM', w / 2, 52); g.font = 'bold 50px serif'; g.fillText('HERE!', w / 2, 116); });
    const sg = mesh(nb, new THREE.BoxGeometry(1.6, .5, .06), [woodM, woodM, woodM, woodM, MS('#ffffff', { map: tx }), woodM], 0, 1.6, .06); sg.rotation.z = .1; }
  const barrel = (x, z, y = .35) => { const b = Cy(city, .32, .28, .8, MF('#7A5032'), x, y + .4, z, 10); Cy(city, .33, .33, .05, ironM, x, y + .2, z, 10); Cy(city, .33, .33, .05, ironM, x, y + .62, z, 10); return b; };
  [[-60, -6.2], [-58.8, -6.6], [-20, 6.4], [-6, -6.8], [30, 6.0, G], [70, 6.2, .2], [118, 6.3, .2], [150, -6.6, .2]].forEach(a => barrel(a[0], a[1], a[2] ?? .35));
  // hitching posts + gas lamps + telegraph poles
  for (let x = -66; x < 210; x += 17) { const y = x > 25 && x < 54 ? G : x < 25 ? .35 : .2; if (!(x > 22 && x < 140)) { const l = C.lamp(city, x, -5.4, { h: 4 }); l.position.y = y; } const l2 = C.lamp(city, x + 8, 5.4, { h: 4 }); l2.position.y = y; }
  const poles = []; for (let x = -64; x < 214; x += 24) { const y = x > 25 && x < 54 ? G : .2; const p = Cy(city, .12, .16, 9, woodM, x, y + 4.5, 6.2, 6); const cb = Bx(city, 2.2, .12, .12, woodM, x, y + 8.4, 6.2); poles.push([x, y + 8.4]); }
  for (let i = 0; i < poles.length - 1; i++) for (const dz of [-.8, .8]) { const [x0, y0] = poles[i], [x1, y1] = poles[i + 1]; const len = Math.hypot(x1 - x0, y1 - y0);
    const w = noInk(Cy(city, .015, .015, len, darkM, (x0 + x1) / 2, (y0 + y1) / 2 - .25, 6.2 + dz * 1.0, 3, false)); w.rotation.z = PI / 2 - Math.atan2(y1 - y0, x1 - x0); }

  // ---------------------------------------------------------------- RAIL: tracks + Pullman sleeping car
  const gravel = uvb(Bx(city, 74, .08, 9, PT.mat('gravel_floor', { tint: '#9A9088' }), 177, .12, -16), 2);
  for (const z of [-14.7, -16.2]) Bx(city, 74, .1, .1, ironM, 177, .27, z);
  for (let x = 141; x < 214; x += .9) uvb(Bx(city, .3, .1, 2.4, plankM, x, .18, -15.45), .8);
  uvb(Bx(city, 34, .55, 3.2, plankM, 160, .28, -12.2), 1.6); for (let x = 144; x < 177; x += 3.2) Cy(city, .08, .08, 4, woodM, x, 2.3, -10.4, 5);
  uvb(Bx(city, 34, .15, 4.2, plankV, 160, 4.3, -11.6), 1.6);
  { const dp = new THREE.Group(); dp.position.set(160, 0, -20.5); city.add(dp); uvb(Bx(dp, 18, 5, 6, brickM, 0, 2.5, 0), 2.2); const rf = mesh(dp, new THREE.CylinderGeometry(.01, 12.5, 3, 4, 1), PT.matC('roof_slates_02', { rx: 6, ry: 2, tint: '#6A6E76', envMapIntensity: .2 }), 0, 6.5, 0); rf.rotation.y = PI / 4; rf.scale.set(1, 1, .5);
    const dt = core.canvasTex(512, 96, (q, w, h) => { q.fillStyle = '#2A3A2A'; q.fillRect(0, 0, w, h); q.fillStyle = '#F2D27A'; q.font = 'bold 54px serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ILLINOIS CENTRAL R.R.', w / 2, h / 2 + 3); });
    mesh(dp, new THREE.BoxGeometry(10, 1.2, .1), [woodM, woodM, woodM, woodM, MS('#ffffff', { map: dt }), woodM], 0, 4.3, 3.06); for (let k = -3; k <= 3; k++) if (k) Bx(dp, 1.1, 1.8, .1, MS('#2E3E58', { emissive: '#B8823A', emissiveIntensity: .3 }), k * 2.2, 2.2, 3.03); }
  for (const [z0, z1] of [[-45, -5], [5, 45]]) uvb(Bx(city, 74, .02, z1 - z0, dirtM, 177, .015, (z0 + z1) / 2, false), 3);
  const car = new THREE.Group(); car.position.set(RAILX, .3, -15.45); city.add(car);
  const carTex = core.canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#5A2418'; g.fillRect(0, 0, w, h); g.fillStyle = '#7A3422'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 22, w, 22);
    for (let i = 0; i < 12; i++) { const x = 40 + i * 80; g.fillStyle = '#C9A24A'; g.fillRect(x - 4, 34, 52, 62); g.fillStyle = '#F2D08A'; g.fillRect(x, 38, 44, 54); g.fillStyle = '#8A4A2A'; g.fillRect(x, 64, 44, 4); }
    g.fillStyle = '#E8C86A'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('PULLMAN  SLEEPING  CAR', w / 2, 132);
  });
  const carM = MS('#ffffff', { map: carTex, roughness: .75, emissive: '#000000', emissiveIntensity: 0 });
  mesh(car, new THREE.BoxGeometry(20, 3.2, 3.2), [MS('#5A2418'), MS('#5A2418'), MS('#3A2A22'), MS('#3A2A22'), carM, carM], 0, 2.3, 0);
  Bx(car, 20.4, .25, 3.5, MS('#3A2A22'), 0, 4, 0); Bx(car, 16, .6, 2, MS('#4A2A1E'), 0, 4.4, 0); Bx(car, 16.4, .12, 2.3, MS('#3A2A22'), 0, 4.75, 0);
  for (const x of [-7.5, 7.5]) for (const z of [-1, 1]) { const w = Cy(car, .45, .45, .2, ironM, x, .45, z * 1.05, 12); w.rotation.x = PI / 2; const w2 = Cy(car, .45, .45, .2, ironM, x + 1.3, .45, z * 1.05, 12); w2.rotation.x = PI / 2; }
  for (const x of [-10.4, 10.4]) Bx(car, .6, .2, 2.4, ironM, x, .9, 0);


  // ---------------------------------------------------------------- horses + carriages (world drives them along lanes)
  function horse(sd) { const r = rng(sd), g = new THREE.Group(), c = ['#6A4028', '#3A2A20', '#8A5A34', '#D8D0C4', '#5A4A40'][Math.floor(r() * 5)], cm = MF(c), dk = MF('#1E1812');
    const body = mesh(g, new THREE.IcosahedronGeometry(.55, 1), cm, 0, 1.35, 0); body.scale.set(.85, .82, 1.85);
    const neck = mesh(g, new THREE.CylinderGeometry(.2, .3, 1.0, 7), cm, 0, 1.85, .95); neck.rotation.x = .65;
    const head = mesh(g, new THREE.BoxGeometry(.3, .32, .72), cm, 0, 2.2, 1.42); head.rotation.x = .55;
    mesh(g, new THREE.BoxGeometry(.06, .5, .9), dk, 0, 2.05, .85).rotation.x = .65;
    for (const s of [-1, 1]) { const e = mesh(g, new THREE.ConeGeometry(.05, .16, 4), cm, s * .1, 2.42, 1.3); e.rotation.x = -.2; mesh(g, new THREE.SphereGeometry(.035, 6, 4), dk, s * .15, 2.27, 1.55); }
    const tail = mesh(g, new THREE.ConeGeometry(.12, .8, 5), dk, 0, 1.25, -1.1); tail.rotation.x = -2.6;
    const legs = []; for (const [x, z] of [[-.24, .72], [.24, .72], [-.24, -.72], [.24, -.72]]) { const p = new THREE.Group(); p.position.set(x, 1.12, z); g.add(p); mesh(p, new THREE.CylinderGeometry(.08, .065, 1.0, 6), cm, 0, -.5, 0); mesh(p, new THREE.CylinderGeometry(.08, .09, .12, 6), dk, 0, -1.04, 0); legs.push(p); }
    g.userData.legs = legs; return g; }
  function carriage(sd, kind = 'buggy') { const r = rng(sd + 7), g = new THREE.Group(), hz = horse(sd); hz.position.z = 2.7; g.add(hz);
    const bc = ['#1E1A1E', '#2A3A2A', '#5A2418', '#2A2A3A'][Math.floor(r() * 4)];
    if (kind === 'wagon') { uvb(Bx(g, 1.7, .55, 3.2, plankV, 0, 1.05, -.2), 1); for (let k = 0; k < 3; k++) Bx(g, .5, .5, .5, MF(['#8A6A3A', '#6A4A2A', '#B89A60'][k]), -.3 + k * .3, 1.55, -1 + k * .8); }
    else { Bx(g, 1.4, .7, 1.9, MS(bc, { roughness: .4 }), 0, 1.25, -.1); Bx(g, 1.3, .5, .2, MS(bc, { roughness: .4 }), 0, 1.85, -.95); const hood = mesh(g, new THREE.CylinderGeometry(.75, .75, 1.1, 10, 1, true, -PI / 2, PI), MS('#1A1418', { side: THREE.DoubleSide }), 0, 1.75, -.6); hood.rotation.z = PI / 2; hood.rotation.y = PI / 2; }
    const wheels = []; for (const [x, z, rr] of [[-.85, -.8, .62], [.85, -.8, .62], [-.8, 1.0, .5], [.8, 1.0, .5]]) { const w = new THREE.Group(); w.position.set(x, rr, z); g.add(w); const t = mesh(w, new THREE.TorusGeometry(rr, .045, 5, 14), MF('#2A1E16'), 0, 0, 0); t.rotation.y = PI / 2; for (let k = 0; k < 6; k++) { const sp = mesh(w, new THREE.CylinderGeometry(.02, .02, rr * 2, 4), MF('#5A4030'), 0, 0, 0); sp.rotation.x = k * PI / 6; } wheels.push(w); }
    for (const s of [-1, 1]) { const sh = Bx(g, .06, .06, 2.4, woodM, s * .38, 1.05, 1.9); }
    { const d = new THREE.Group(); d.position.set(0, 1.6, .55); g.add(d); const coat = MF(['#2A2420', '#3A2E26', '#4A3A2A'][Math.floor(r() * 3)]); mesh(d, new THREE.CylinderGeometry(.2, .26, .7, 7), coat, 0, .35, 0); mesh(d, new THREE.IcosahedronGeometry(.17, 1), MF('#E8B48A'), 0, .85, 0); mesh(d, new THREE.CylinderGeometry(.12, .12, .26, 8), MF('#1A1414'), 0, 1.06, 0); mesh(d, new THREE.CylinderGeometry(.2, .2, .02, 10), MF('#1A1414'), 0, .94, 0); const arm = mesh(d, new THREE.CylinderGeometry(.05, .05, .5, 5), coat, 0, .45, .25); arm.rotation.x = 1.1; }
    g.userData = { legs: hz.userData.legs, wheels }; return g; }
  const CARTS2 = [], HORSES = [];
  for (let i = 0; i < 12; i++) { const cg = carriage(600 + i * 13, i % 3 === 1 ? 'wagon' : 'buggy'); city.add(cg); CARTS2.push(cg); }
  { const h = horse(77); h.position.set(-36, -.5, 4.4); h.rotation.set(0, 2.2, .06); city.add(h); HORSES.push(h); }   // horse stuck in the mud
  // flags: hotel roof + a few blocks (33-star 1860 flag, painted)
  const flagTex = core.canvasTex(256, 160, (gq, w, h) => { for (let i = 0; i < 13; i++) { gq.fillStyle = i % 2 ? '#F2EEE6' : '#B8322A'; gq.fillRect(0, i * h / 13, w, h / 13 + 1); } gq.fillStyle = '#2A3A6A'; gq.fillRect(0, 0, w * .42, h * 7 / 13); gq.fillStyle = '#FFFFFF'; for (let k = 0; k < 33; k++) { gq.beginPath(); gq.arc(8 + (k % 7) * 14.5, 8 + Math.floor(k / 7) * 15, 3, 0, TAU); gq.fill(); } });
  const FLAGS = []; const flag = (p, x, y, z, s = 1) => { const fg = new THREE.Group(); fg.position.set(x, y, z); p.add(fg); Cy(fg, .05, .06, 6 * s, MS('#E8E4DA'), 0, 3 * s, 0, 6); const pl = noInk(mesh(fg, new THREE.PlaneGeometry(2.6 * s, 1.6 * s, 8, 1), MS('#ffffff', { map: flagTex, side: THREE.DoubleSide }), 1.3 * s, 5.2 * s, 0)); FLAGS.push(pl); return fg; };
  // ---------------------------------------------------------------- chimney smoke anchors (tops of a few roofs)
  flag(hotel, 0, 4.4 + 5 * 3.2 + .7, -6); flag(hotel, -12, 4.4 + 5 * 3.2 + .7, -6, .8); flag(hotel, 12, 4.4 + 5 * 3.2 + .7, -6, .8); BLOCK.forEach((b, i) => { if (i % 2 === 0) flag(b, 0, b.userData.height + .5, -2, .7); });
  const SMOKE = [];
  [...lowN, ...lowS, ...BLOCK, ...backs].forEach((b, i) => { if (i % 5 === 0) SMOKE.push(new THREE.Vector3(b.position.x + (i % 3 - 1) * 2, (b.userData.height || 10) + 2.6, b.position.z + (b.userData.side > 0 ? -4 : 4))); });

  city.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (m.emissive && m.emissiveIntensity > .2 && m.emissiveIntensity < 1) m.emissiveIntensity *= .35; }); });
  function update(t) { N.update(t); C.update(t); LS.update(t); FLAGS.forEach((f, i) => { const p = f.geometry.attributes.position; if (!f.userData.b) f.userData.b = p.array.slice(); const b = f.userData.b; for (let k = 0; k < p.count; k++) { const x = b[k * 3]; p.array[k * 3 + 2] = Math.sin(x * 2.2 - t * 6 + i) * .12 * (x + 1.3); } p.needsUpdate = true; }); for (const it of items) it.fn(t); }
  return { city, update, N, C, LS, SKY, CLOUDS, CARTS2, HORSES, HCRIB, NEEDLE, BLOCK, lowN, lowS, backs, JACKS, CRIB, BRIDGES, hotel, STEPS, HJACKS, GUESTWIN, PIPES, FILL, CARTS, wagon, car, SMOKE, STAIRS };
}
