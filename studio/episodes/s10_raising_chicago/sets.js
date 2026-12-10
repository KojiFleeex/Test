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

export const G = 1.4;                       // new street grade (≈ 4 ft 8 in)
export const FN = -8.5, FS = 8.5;           // facade lines north / south
export const LAKE = [54, 100], HOTEL = [104, 136], RAILX = 160;

export function buildSets({ THREE, scene, core, TX }) {
  const PI = Math.PI, TAU = PI * 2;
  const N = makeNature(1860), C = makeCity(THREE, core, 60);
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
  const plankM = tex(TX.woodPlanks({ base: '#7A5A3C', base2: '#94704A', planks: 6, worn: .4, seed: 61 }), { roughness: .9 });
  const plankV = tex(TX.woodPlanks({ base: '#6A4A30', base2: '#86603E', planks: 5, vertical: true, worn: .5, seed: 62 }), { roughness: .9 });
  const blockM = tex(TX.woodPlanks({ base: '#5E4632', base2: '#76583C', planks: 10, segs: 6, worn: .55, seed: 63 }), { roughness: .92 });   // Nicholson wood-block pavement
  const brickM = tex(TX.brickWall({ base: '#8E4434', base2: '#AA5A40', grime: .45, seed: 64 }), { roughness: .9 });
  const stoneM = tex(TX.stoneWall({ base: '#8A8278', base2: '#A49A8A', rows: 6, grime: .5, seed: 65 }), { roughness: .9 });
  const dirtM = tex(TX.plaster({ base: '#6E5236', base2: '#5A4028', ink: '#2A1A10', cracks: 10, grime: .6, patches: .6, seed: 66 }), { roughness: 1 });
  const mudTex = core.canvasTex(512, 512, (g, w, h) => {
    const r = rng(9); g.fillStyle = '#4E3A26'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${30 + r() * 60},${20 + r() * 40},${10 + r() * 25},${.15 + r() * .3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 14, 1 + r() * 6, r() * PI, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(25,15,8,.5)'; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + r() * 10, x + 80, y - r() * 10, x + 140, y + r() * 8); g.stroke(); }   // wheel ruts
  });
  mudTex.repeat.set(1, 1);
  const mudM = MS('#ffffff', { map: mudTex, roughness: .55, metalness: .05 });
  const puddleM = noInk(new THREE.MeshStandardMaterial({ color: '#2E2618', roughness: .04, metalness: .3, envMapIntensity: 1.4 }));
  const ironM = MS('#2A2A2E', { metalness: .6, roughness: .45 }), woodM = MF('#6A4A30'), darkM = MS('#1E1814');

  // ---------------------------------------------------------------- sky, marsh, lake
  N.sky(city, { r: 560, top: '#2A66C4', low: '#BCD6F2', ground: '#A8B8C0', sun: [.2, .5], bands: 10, bandCol: 'rgba(255,255,255,.55)' });
  N.clouds(city, { n: 22, r: [140, 420], y: [60, 120] });
  N.birds(city, { n: 10, c: [20, 30, 0], r: 40 });
  const ground = mesh(city, new THREE.PlaneGeometry(1600, 1600), MF('#5E6A44'), 40, -.03, 0); ground.rotation.x = -PI / 2;
  const marshW = mesh(city, new THREE.PlaneGeometry(90, 200), puddleM, -150, .02, 0); marshW.rotation.x = -PI / 2;
  const pondM = noInk(new THREE.MeshStandardMaterial({ color: '#5A7A86', roughness: .06, metalness: .2, envMapIntensity: 1.5 }));
  for (let i = 0; i < 34; i++) { const r = rng(900 + i), x = -78 - r() * 100, z = -90 + r() * 180; const p = mesh(city, new THREE.CircleGeometry(2 + r() * 7, 18), pondM, x, .04, z, false); p.rotation.x = -PI / 2; p.scale.y = .4 + r() * .6; }
  const pondsAt = (x, z) => { for (let i = 0; i < 34; i++) { const r = rng(900 + i), px = -78 - r() * 100, pz = -90 + r() * 180, rr = 2 + r() * 7; if (Math.hypot(x - px, (z - pz) / .7) < rr) return true; } return false; };
  N.reeds(city, { area: [-190, -100, -74, 100], n: 2600, exclude: (x, z) => Math.abs(z) < 4 || pondsAt(x, z) });
  N.grass(city, { area: [-110, -120, 230, 120], n: 9000, exclude: (x, z) => !(Math.abs(z) > 47 || x < -76 || x > 214) });
  const lake = mesh(city, new THREE.PlaneGeometry(700, 900), MS('#3A6A8A', { roughness: .08, metalness: .25, envMapIntensity: 1.3 }), 570, .0, 0); lake.rotation.x = -PI / 2; noInk(lake);
  for (let i = 0; i < 7; i++) {   // schooners on the lake
    const s = new THREE.Group(), r = rng(300 + i); s.position.set(250 + r() * 200, 0, -120 + r() * 240); s.rotation.y = r() * TAU; city.add(s);
    Bx(s, 2.2, 1.2, 9, MF('#3A2A1E'), 0, .5, 0); for (const z of [-2, 2]) Cy(s, .1, .12, 10, woodM, 0, 6, z, 6);
    for (const z of [-2, 2]) { const sl = noInk(mesh(s, new THREE.PlaneGeometry(3.8, 6.5), MS('#F2EAD8', { side: THREE.DoubleSide }), 0, 6, z + .9)); sl.rotation.y = PI / 2; }
  }

  // ---------------------------------------------------------------- streets
  // mud street + sewer section (old grade)
  const mud = mesh(city, new THREE.PlaneGeometry(97, 10), mudM, -23.5, .01, 0); mud.rotation.x = -PI / 2; mud.material.map.repeat.set(97 / 8, 10 / 8);
  for (let i = 0; i < 26; i++) { const r = rng(40 + i), x = -70 + r() * 92, z = -4 + r() * 8; const p = mesh(city, new THREE.CircleGeometry(.6 + r() * 1.6, 16), puddleM, x, .025, z, false); p.rotation.x = -PI / 2; p.scale.y = .45 + r() * .5; }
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
  { const bS = TX.brickWall({ base: '#8E4434', base2: '#A85A40', grime: .5, seed: 81 }), pS = TX.plaster({ base: '#CDBB9E', base2: '#B8A688', grime: .5, bottomGrime: .6, seed: 82 });
    const mk = (set, col, rx, ry) => { const m = new THREE.MeshStandardMaterial({ roughness: .92 }); TX.applyTex(m, set, { normalScale: 1, tint: col }); for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k] = m[k].clone(); m[k].needsUpdate = true; m[k].wrapS = m[k].wrapT = THREE.RepeatWrapping; m[k].repeat.set(rx, ry); } return m; };
    const all = [...lowN, ...lowS, ...BLOCK, ...backs, ...eastS];
    all.forEach(b => b.traverse(o => { if (!o.isMesh || !Array.isArray(o.material) || o.material.length !== 6 || !o.geometry.parameters) return;
      const { width: w, height: h, depth: d } = o.geometry.parameters, c = o.material[0].color, brick = c.r > c.g * 1.22;
      const set = brick ? bS : pS, tint = brick ? '#ffffff' : '#' + c.clone().lerp(new THREE.Color('#ffffff'), .25).getHexString(), sc = brick ? 2.2 : 3;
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
  const BRIDGES = [];  // plank bridges from the raised walk to two shop doors (customers keep shopping)
  for (const x of [64, 86]) { const b = new THREE.Group(); b.position.set(x, .2, -6.5); city.add(b); uvb(Bx(b, 1.6, .1, 2.1, plankM, 0, 0, -1.05), 1); for (const xx of [-.8, .8]) Cy(b, .03, .03, 2, ironM, xx, .5, -1.05, 5).rotation.x = PI / 2; BRIDGES.push(b); }

  // ---------------------------------------------------------------- TREMONT HOUSE
  const hotel = new THREE.Group(); hotel.position.set((HOTEL[0] + HOTEL[1]) / 2, 0, FN); city.add(hotel);
  const hb = C.building(hotel, { x: 0, z: 0, w: 32, d: 16, floors: 5, floorH: 3.2, groundH: 4.4, style: 'plaster', wall: '#D8C8A8', roof: 'flat', shop: false, sd: 777 });
  for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; if (Math.abs(x) < 2) continue; const wn = Bx(hotel, 1.5, 2.4, .12, MS('#3A2A1E', { emissive: '#C88A3A', emissiveIntensity: .55, roughness: .3 }), x, 1.9, .05); uvb(Bx(hotel, 1.9, .3, .3, stoneM, x, 3.25, .12), 1); }
  Bx(hotel, 2.6, 3.2, .1, MS('#2A1A12', { roughness: .5 }), 0, 1.6, .05); for (const x of [-1.7, 1.7]) uvb(Cy(hotel, .22, .26, 3.6, stoneM, x, 1.8, .4, 10), 1.2); uvb(Bx(hotel, 4.4, .5, .9, stoneM, 0, 3.85, .4), 1);
  uvb(Bx(hotel, 32.6, .6, 16.4, stoneM, 0, -.3 + .01, -8.1), 2);   // plinth (rises with the hotel)
  const hsign = C.sign ? C.sign('TREMONT HOUSE', { w: 14, h: 1.6, bg: '#1E2A22', fg: '#F2D27A' }) : null; if (hsign) { hsign.position.set(0, 4.4 + 5 * 3.2 + 1.4, .4); hotel.add(hsign); }
  for (const x of [-14, 14]) { const p = uvb(Bx(hotel, 1.1, 4.4, .8, stoneM, x, 2.2, .3), 1.5); }
  const STEPS = new THREE.Group(); STEPS.position.set(hotel.position.x, .2, FN + .1); city.add(STEPS);   // front steps: world scales y
  for (let k = 0; k < 6; k++) uvb(Bx(STEPS, 5.2 - k * .2, 1 / 6, .42, stoneM, 0, (k + .5) / 6, 2.4 - k * .42), 1.2);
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
  const gravel = uvb(Bx(city, 74, .08, 9, dirtM, 177, .12, -16), 2);
  for (const z of [-14.7, -16.2]) Bx(city, 74, .1, .1, ironM, 177, .27, z);
  for (let x = 141; x < 214; x += .9) uvb(Bx(city, .3, .1, 2.4, plankM, x, .18, -15.45), .8);
  const car = new THREE.Group(); car.position.set(RAILX, .3, -15.45); city.add(car);
  const carTex = core.canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#5A2418'; g.fillRect(0, 0, w, h); g.fillStyle = '#7A3422'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 22, w, 22);
    for (let i = 0; i < 12; i++) { const x = 40 + i * 80; g.fillStyle = '#C9A24A'; g.fillRect(x - 4, 34, 52, 62); g.fillStyle = '#F2D08A'; g.fillRect(x, 38, 44, 54); g.fillStyle = '#8A4A2A'; g.fillRect(x, 64, 44, 4); }
    g.fillStyle = '#E8C86A'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('PULLMAN  SLEEPING  CAR', w / 2, 132);
  });
  const carM = MS('#ffffff', { map: carTex, roughness: .5, emissive: '#3A2410', emissiveIntensity: .25 });
  mesh(car, new THREE.BoxGeometry(20, 3.2, 3.2), [MS('#5A2418'), MS('#5A2418'), MS('#3A2A22'), MS('#3A2A22'), carM, carM], 0, 2.3, 0);
  Bx(car, 20.4, .25, 3.5, MS('#3A2A22'), 0, 4, 0); Bx(car, 16, .6, 2, MS('#4A2A1E'), 0, 4.4, 0); Bx(car, 16.4, .12, 2.3, MS('#3A2A22'), 0, 4.75, 0);
  for (const x of [-7.5, 7.5]) for (const z of [-1, 1]) { const w = Cy(car, .45, .45, .2, ironM, x, .45, z * 1.05, 12); w.rotation.x = PI / 2; const w2 = Cy(car, .45, .45, .2, ironM, x + 1.3, .45, z * 1.05, 12); w2.rotation.x = PI / 2; }
  for (const x of [-10.4, 10.4]) Bx(car, .6, .2, 2.4, ironM, x, .9, 0);

  // ---------------------------------------------------------------- chimney smoke anchors (tops of a few roofs)
  const SMOKE = [];
  [...lowN, ...lowS, ...BLOCK, ...backs].forEach((b, i) => { if (i % 5 === 0) SMOKE.push(new THREE.Vector3(b.position.x + (i % 3 - 1) * 2, (b.userData.height || 10) + 2.6, b.position.z + (b.userData.side > 0 ? -4 : 4))); });

  city.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (m.emissive && m.emissiveIntensity > .2 && m.emissiveIntensity < 1) m.emissiveIntensity *= .35; }); });
  function update(t) { N.update(t); C.update(t); for (const it of items) it.fn(t); }
  return { city, update, N, C, HCRIB, NEEDLE, BLOCK, lowN, lowS, backs, JACKS, CRIB, BRIDGES, hotel, STEPS, HJACKS, GUESTWIN, PIPES, FILL, CARTS, wagon, car, SMOKE, STAIRS };
}
