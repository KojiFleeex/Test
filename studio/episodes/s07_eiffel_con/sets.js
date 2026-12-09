// ===== sets.js — S07 "The Man Who Sold the Eiffel Tower" (Victor Lustig, Paris 1925) =====
// PARIS : boulevard (textured Haussmann rows, shops, café terrace, kiosk, Morris column, lamps, plane trees, cars,
//         walkers, pigeons), grand hotel + police station facades, open Champ de Mars vista with the Eiffel Tower.  origin
// SALON : hotel salon: boiserie walls, parquet, chandeliers, tall windows onto the roofs + tower, long meeting table
//         with a tower model, forger's desk by the window.                                                 SALON
// GARE  : train shed (iron arches + glass), platform, steam locomotive + carriages "PARIS – VIENNE".        GARE
// CHI   : Chicago office at night (Capone): wood panels, desk, money, skyline window.                       CHI
// ALCA  : Alcatraz at dusk (island, cellhouse, lighthouse beam, bay) + a cell interior.                     ALCA
// Built with engine3d/city.js (S07) + nature.js + props.js.
import { makeNature } from '../../engine3d/nature.js';
import { makeCity } from '../../engine3d/city.js';
import { crowd } from '../../engine3d/director.js';
export const SALON = [0, 0, -400], GARE = [400, 0, 0], CHI = [-400, 0, 0], ALCA = [0, 0, 400];
export const TOWER_X = -250;

export function buildSets({ THREE, scene, core, P, TX }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const N = makeNature(77), C = makeCity(THREE, core, 25);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 16, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const noInk = o => { o.userData.noOutline = true; return o; };
  const glowM = (c = '#FFD07A', k = 1.6) => new THREE.MeshStandardMaterial({ color: '#FFF2C8', emissive: c, emissiveIntensity: k });
  function person(parent, x, z, role, { h = 1.7, y = 0, name = null } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = name || role + '_' + x.toFixed(1) + '_' + z.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }
  const plane = (g, w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  // painted backdrop (window views): Paris roofs + tower by day, Chicago skyline at night
  const parisView = canvasTex(1024, 512, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#6AA8E8'); sk.addColorStop(1, '#F2E6D2'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y, r] of [[160, 90, 50], [220, 80, 40], [700, 120, 60], [780, 110, 44]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    // tower silhouette
    g.fillStyle = '#7A5A44'; g.beginPath(); g.moveTo(520, 40); g.lineTo(600, 380); g.lineTo(568, 380); g.quadraticCurveTo(520, 330, 472, 380); g.lineTo(440, 380); g.closePath(); g.fill();
    g.fillStyle = '#5A4434'; g.fillRect(470, 250, 100, 10); g.fillRect(492, 160, 56, 8);
    for (let i = 0; i < 26; i++) { const x = i * 42 - 10, hh = 70 + (i * 37 % 60); g.fillStyle = ['#C8BCA8', '#B8AC98', '#D8CCB8'][i % 3]; g.fillRect(x, h - hh - 60, 44, hh + 60); g.fillStyle = '#5E6A7A'; g.beginPath(); g.moveTo(x - 2, h - hh - 60); g.lineTo(x + 8, h - hh - 92); g.lineTo(x + 36, h - hh - 92); g.lineTo(x + 46, h - hh - 60); g.fill();
      g.fillStyle = '#3A4A6A'; for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) g.fillRect(x + 8 + k * 12, h - hh - 40 + j * 30, 7, 16); g.fillStyle = '#B86A4A'; g.fillRect(x + 30, h - hh - 108, 8, 18); }
  });
  const chiView = canvasTex(1024, 512, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#0E1230'); sk.addColorStop(1, '#3A2A5A'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#F2ECDC'; g.beginPath(); g.arc(820, 90, 34, 0, TAU); g.fill();
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect((i * 173) % w, (i * 71) % 200, 2, 2); }
    let x = 0, k = 0; while (x < w) { const bw = 50 + (k * 29 % 60), bh = 140 + (k * 53 % 230); g.fillStyle = ['#1A1E36', '#22284A', '#161A2E'][k % 3]; g.fillRect(x, h - bh, bw, bh);
      if (k % 4 === 1) { g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - 50); g.lineTo(x + bw, h - bh); g.fill(); }
      for (let yy = h - bh + 12; yy < h - 8; yy += 16) for (let xx = x + 6; xx < x + bw - 8; xx += 12) if (((xx * 7 + yy * 3 + k) % 5) < 2) { g.fillStyle = '#F2C46A'; g.fillRect(xx, yy, 6, 9); }
      x += bw + 4; k++; }
  });
  const sets = {};

  // =========================================================================================
  // PARIS — the boulevard
  // =========================================================================================
  const paris = new THREE.Group(); paris.name = 'paris'; scene.add(paris); sets.paris = paris;
  const PA = {};
  {
    N.sky(paris, { r: 600, top: '#3E7FD8', low: '#E8F0FA', ground: '#B8C8D8', sun: [.3, .26], bands: 12 });
    N.clouds(paris, { n: 14, r: [160, 380], y: [70, 120] }); N.birds(paris, { n: 8, c: [-30, 28, 0], r: 30 });
    const gnd = mesh(paris, new THREE.PlaneGeometry(1400, 1400), MF('#8AAE6A'), 0, -.02, 0); gnd.rotation.x = -PI / 2;
    C.street(paris, { x0: -110, x1: 110, z0: -6, z1: 6, walk: 4.5 });
    // rows (gaps for the hotel, the café block and the police station)
    PA.north = C.row(paris, { x0: -104, x1: 104, z: -10.5, side: 1, floors: [5, 6], styles: ['haussmann', 'haussmann', 'plaster'], gaps: [[18, 50], [-22, -10]], sd: 3 });
    PA.south = C.row(paris, { x0: -104, x1: 104, z: 10.5, side: -1, floors: [4, 6], styles: ['haussmann', 'plaster', 'brick'], gaps: [[26, 40]], sd: 7 });
    PA.cafeB = C.building(paris, { x: -16, z: -10.5, w: 12, floors: 5, style: 'haussmann', shop: { kind: 'cafe', sign: 'CAFÉ DE LA TOUR', awn: ['#B8352E', '#F2ECDC'] }, sd: 41 });
    PA.terrace = C.cafe(paris, -16, -9.4, { n: 3, cols: 2, sp: 1.45 });
    // grand hotel: wide, colonnade, flags, gold sign, red carpet
    const hotel = C.building(paris, { x: 34, z: -10.5, w: 30, floors: 5, floorH: 3.4, groundH: 5, style: 'haussmann', wall: '#F0E6D2', shop: { kind: 'books', sign: 'GRAND HÔTEL', awn: ['#7A1F2A', '#F2D27A'], color: '#5A1A24' }, sd: 51 });
    PA.hotel = hotel;
    const colM = M('#F4ECDC');
    for (let i = 0; i < 8; i++) { const x = 34 - 12.6 + i * 3.6; Cy(paris, .32, .38, 5, colM, x, 2.5, -9.8, 14); Bx(paris, .9, .3, .9, colM, x, 5.1, -9.8); }
    Bx(paris, 29, .6, 1.6, colM, 34, 5.5, -9.6);
    for (let i = 0; i < 4; i++) { const fx = 34 - 9 + i * 6; const pole = Cy(paris, .05, .05, 3.2, M('#C9A24A', { metalness: .7 }), fx, 7.6, -9.0, 6); pole.rotation.x = .5;
      const fl = noInk(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: canvasTex(96, 64, (g, w, h) => { const c = ['#2A4A9A', '#F2F2F2', '#C8302A']; c.forEach((cc, k) => { g.fillStyle = cc; g.fillRect(k * w / 3, 0, w / 3 + 1, h); }); }) })));
      fl.position.set(fx + .75, 8.6, -8.2); paris.add(fl); C.add(fl, t => { fl.rotation.y = .25 * Math.sin(t * 3 + i); fl.scale.x = 1 - .08 * Math.sin(t * 5 + i); }); }
    const carpet = Bx(paris, 3, .03, 4.4, M('#8A1A24'), 34, .17, -7.6, false);
    
    const hs = C.sign('GRAND HÔTEL ★★★★★', { w: 10, h: 1.2, bg: '#5A1A24', fg: '#F2D27A', glow: true }); put(paris, hs, 34, 6.5, -8.75);
    // police station (south side, facing -z)
    const pol = C.building(paris, { x: 33, z: 10.5, ry: PI, w: 13, floors: 4, style: 'plaster', wall: '#D8D0C0', shop: { kind: 'books', sign: 'COMMISSARIAT DE POLICE', awning: false, color: '#1E2A5A' }, sd: 61 });
    PA.police = pol;
    const pl = C.sign('POLICE', { w: 2.4, h: .7, bg: '#1E3A8A', fg: '#FFFFFF', glow: true }); put(paris, pl, 33, 5.2, 9.05, PI);
    for (const x of [29.8, 36.2]) { const l = C.lamp(paris, x, 8.6, { h: 3.4 }); }
    // the tricolour over the police door
    // street furniture
    for (let x = -100; x <= 100; x += 14) { if (x + 3 !== 1 && x + 3 !== 15 && x + 3 !== -13) C.lamp(paris, x + 3, -6.9, { double: x % 28 === 0 }); C.lamp(paris, x + 10, 6.9); }
    for (let x = -96; x <= 96; x += 16) { if (Math.abs(x + 16) > 8 && Math.abs(x - 34) > 16 && (x < -8 || x > 18)) C.tree(paris, x, -7.6, { h: 7, r: 2.4, sd: x + 200 }); if (Math.abs(x - 33) > 9) C.tree(paris, x + 8, 7.6, { h: 7, r: 2.4, sd: x + 400 }); }
    C.kiosk(paris, -34, 8.4, PI); C.morris(paris, 20, 8.2); C.morris(paris, -62, 8.2);
    C.bench(paris, -48, 8.6, PI); C.bench(paris, 58, -8.6, 0);
    for (const b of [...PA.north, ...PA.south, PA.cafeB]) { const w = b.userData.w; for (let k = 0; k < 2; k++) C.flowerBox(b, -w / 4 + k * w / 2, 7.9, .7, 1.4); }
    PA.pigeons = C.pigeons(paris, { area: [-14, -8.5, -4, -7], n: 9, y: .16 });
    PA.pigeons2 = C.pigeons(paris, { area: [-232, -6, -222, 4], n: 8, y: 0, sd: 7 });
    // cars
    PA.cars = ['#1E2A4A', '#7A1F2A', '#2E4A2E', '#1E1E22'].map((c, i) => { const car = C.car(c); paris.add(car); car.position.set(-60 + i * 40, 0, i % 2 ? 2.6 : -2.6); car.rotation.y = i % 2 ? PI : 0; return car; });
    // Champ de Mars vista + the tower
    const lawn = mesh(paris, new THREE.PlaneGeometry(300, 160), MF('#7AA85A'), TOWER_X + 40, .01, 0); lawn.rotation.x = -PI / 2;
    const path = mesh(paris, new THREE.PlaneGeometry(260, 14), MF('#D8C8A0'), TOWER_X + 60, .02, 0); path.rotation.x = -PI / 2;
    for (let x = -120; x > TOWER_X + 40; x -= 12) for (const z of [-16, 16]) C.tree(paris, x, z, { h: 8, r: 3, col: '#5A9A44', sd: x * 3 + z });
    N.grass(paris, { area: [TOWER_X - 40, -70, -112, 70], n: 5000, exclude: (x, z) => Math.abs(z) < 9 || (Math.abs(x - TOWER_X) < 50 && Math.abs(z) < 50) });
    N.flowers(paris, { area: [-200, -40, -112, 40], n: 500, exclude: (x, z) => Math.abs(z) < 9 });
    PA.tower = C.eiffel(paris, { H: 150, color: '#8A6244' }); PA.tower.position.set(TOWER_X, 0, 0);
    // background city ring so the vista is never empty
    for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, rr = 330 + (k % 3) * 25; const b = C.building(paris, { x: TOWER_X + Math.cos(a) * rr, z: Math.sin(a) * rr, ry: -a - PI / 2, w: 26, d: 14, floors: 5, style: k % 3 ? 'haussmann' : 'plaster', shop: false, balcony: false, sd: 900 + k }); }
    // carousel near the tower (moving element) + crowd at the tower base
    const car0 = new THREE.Group(); car0.position.set(TOWER_X + 70, 0, 22); paris.add(car0);
    Cy(car0, 5, 5, .5, M('#F2ECDC'), 0, .25, 0, 20); mesh(car0, new THREE.ConeGeometry(5.6, 2.4, 20), MF('#C8302A'), 0, 4.6, 0); Cy(car0, .3, .3, 4, M('#C9A24A'), 0, 2.2, 0, 8);
    const rot = new THREE.Group(); car0.add(rot); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const h = Bx(rot, .5, .7, 1.1, MF(['#F2ECDC', '#E8C04A', '#8AC0E8'][i % 3]), Math.cos(a) * 3.8, 1.4, Math.sin(a) * 3.8); h.rotation.y = -a; Cy(rot, .04, .04, 3.4, M('#C9A24A'), Math.cos(a) * 3.8, 2.3, Math.sin(a) * 3.8, 5); }
    C.add(rot, t => { rot.rotation.y = t * .6; rot.children.forEach((c, i) => { if (c.geometry.type === 'BoxGeometry') c.position.y = 1.4 + .3 * Math.sin(t * 2 + i); }); });
    PA.towerCrowd = crowd(core, paris, { n: 22, area: [TOWER_X + 50, -24, TOWER_X + 110, 24], roles: ['flapper', 'gent', 'lady', 'boy', 'artist', 'flapper2', 'gent2', 'lady2', 'waiter'], h: [1.5, 1.8], seed: 71, prefix: 'tc', exclude: (x, z) => Math.hypot(x - TOWER_X - 70, z - 22) < 7 });
    // café patrons, waiter, walkers, gendarmes, the hotel doorman
    PA.patrons = [person(paris, -18.2, -8.9, 'flapper', { h: 1.55 }), person(paris, -16.3, -8.9, 'artist', { h: 1.66 }), person(paris, -19.6, -7.6, 'lady2', { h: 1.6 }), person(paris, -17.9, -7.4, 'gent', { h: 1.7 })];
    PA.waiter = person(paris, -11.6, -8.0, 'waiter', { h: 1.72 });
    PA.lustig = person(paris, 0, -8, 'lustig', { h: 1.78, name: 'lustigP' });
    PA.poisson = person(paris, 30, 7.5, 'poisson', { h: 1.7, name: 'poissonP' });
    PA.gend = [person(paris, 31.4, 8.4, 'gendarme', { h: 1.76 }), person(paris, 35, 8.4, 'gendarme2', { h: 1.72 }), person(paris, 33, 7.6, 'gendarme', { h: 1.74, name: 'gend3' })];
    PA.doorman = person(paris, 31.6, -7.2, 'porter', { h: 1.74, name: 'doorman' });
    PA.dealers = ['dealer1', 'dealer2', 'dealer3', 'dealer4', 'dealer5', 'poisson'].map((r, i) => person(paris, 40 + i * 1.3, -6.9, r, { h: 1.66 + (i % 3) * .05, name: 'arr_' + r }));
    const roles = ['flapper', 'gent', 'lady', 'boy', 'gent2', 'flapper2', 'lady2', 'artist', 'dealer4', 'dealer2'];
    PA.walkers = [...Array(18)].map((_, i) => { const c = person(paris, 0, 0, roles[i % roles.length], { h: 1.5 + (i * 37 % 30) / 100, name: 'walker' + i }); c.userData.lane = i % 4 < 2 ? -10.0 + (i % 2) * .25 : 7.4 + (i % 2) * 1.5; c.userData.dir = i % 3 ? 1 : -1; c.userData.ph = (i * 23.7) % 200; c.userData.v = 1.0 + (i % 5) * .12; return c; });
  }

  // =========================================================================================
  // SALON — the hotel meeting room (local origin = SALON)
  // =========================================================================================
  const salon = new THREE.Group(); salon.name = 'salon'; salon.position.set(...SALON); scene.add(salon); sets.salon = salon;
  const SA = {};
  {
    const panelTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#EFE4CC'; g.fillRect(0, 0, w, h);
      for (const [x, y, ww, hh] of [[40, 40, 432, 250], [40, 330, 432, 140]]) { g.strokeStyle = '#C9A24A'; g.lineWidth = 8; g.strokeRect(x, y, ww, hh); g.strokeStyle = '#B8A888'; g.lineWidth = 3; g.strokeRect(x + 14, y + 14, ww - 28, hh - 28); g.fillStyle = 'rgba(200,170,120,.18)'; g.fillRect(x + 14, y + 14, ww - 28, hh - 28); }
      g.fillStyle = '#C9A24A'; g.beginPath(); g.arc(256, 165, 22, 0, TAU); g.fill(); }, [6, 1]);
    const wallM = M('#ffffff', { map: panelTex });
    const W = 18, D = 14, HH = 6.2;
    const floorT = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const o = (y / 32) % 2 ? 32 : 0; g.fillStyle = ['#9A6A3E', '#8A5A32', '#A87A4A', '#7E5230'][(x / 64 + y / 32) % 4 | 0]; g.fillRect(x + o, y, 62, 30); g.fillStyle = 'rgba(255,230,190,.15)'; g.fillRect(x + o, y, 62, 4); } }, [6, 5]);
    const fl = mesh(salon, new THREE.PlaneGeometry(W, D), M('#ffffff', { map: floorT, roughness: .45 }), 0, 0, 0); fl.rotation.x = -PI / 2;
    const ceil = mesh(salon, new THREE.PlaneGeometry(W, D), M('#F4ECDC'), 0, HH, 0); ceil.rotation.x = PI / 2;
    const back = plane(salon, W, HH, wallM, 0, HH / 2, -D / 2); const front = plane(salon, W, HH, wallM, 0, HH / 2, D / 2, PI);
    plane(salon, D, HH, wallM, -W / 2, HH / 2, 0, PI / 2); plane(salon, D, HH, wallM, W / 2, HH / 2, 0, -PI / 2);
    Bx(salon, W, .4, .3, M('#F4ECDC'), 0, HH - .2, -D / 2 + .15); Bx(salon, W, .3, .15, M('#E8DCC0'), 0, .15, -D / 2 + .08);
    // three tall windows in the back wall onto the roofs and the tower
    for (const x of [-5.5, 0, 5.5]) {
      plane(salon, 2.2, 3.8, new THREE.MeshBasicMaterial({ map: parisView, toneMapped: false }), x, 2.9, -D / 2 + .03);
      const fr = new THREE.MeshStandardMaterial({ color: '#F4ECDC' }); Bx(salon, 2.5, .2, .2, fr, x, 4.85, -D / 2 + .1); Bx(salon, 2.5, .2, .2, fr, x, .95, -D / 2 + .1); for (const s of [-1, 0, 1]) Bx(salon, .12, 3.8, .12, fr, x + s * 1.15, 2.9, -D / 2 + .1); Bx(salon, 2.3, .08, .08, fr, x, 3.6, -D / 2 + .1);
      const cu = P.curtains({ w: 1.0, h: 4.6, color: '#7A1F2A', trim: '#F2D27A' }); for (const s of [-1, 1]) { const c = cu.clone(); put(salon, c, x + s * 1.55, 0, -D / 2 + .35); }
    }
    const shaft = P.lightShaft({ r0: 1.0, r1: 2.2, L: 9, opacity: .05 }); shaft.position.set(0, 4.6, -D / 2 + .5); shaft.rotation.x = -.9; salon.add(shaft);
    // chandeliers, sconces, paintings, mirror, plants, rug
    for (const x of [-3.5, 3.5]) { const ch = P.chandelier({ radius: .9, arms: 8, tiers: 2, drop: 1.4, light: false }); put(salon, ch, x, HH, .2); }
    for (const x of [-6, 6]) for (const z of [-3, 3]) { const sc = P.wallSconce({ arms: 2 }); put(salon, sc, x < 0 ? -W / 2 + .1 : W / 2 - .1, 2.9, z, x < 0 ? PI / 2 : -PI / 2); }
    put(salon, P.paintingFrame({ w: 1.8, h: 1.3, subject: 'landscape' }), -W / 2 + .06, 3.3, 0, PI / 2);
    put(salon, P.paintingFrame({ w: 1.3, h: 1.6, subject: 'portrait' }), W / 2 - .06, 3.3, 0, -PI / 2);
    for (const [x, z] of [[-8, -6], [8, -6], [-8, 6], [8, 6]]) put(salon, P.pottedPlant({ kind: 'palm', size: 1.3 }), x, 0, z);
    put(salon, P.rug({ w: 9, d: 5.5 }), 0, .01, 0);
    // the long meeting table with green baize, papers, the tower MODEL
    const tb = new THREE.Group(); salon.add(tb);
    Bx(tb, 7, .12, 2.2, M('#5A3A22'), 0, .82, 0); Bx(tb, 6.9, .02, 2.1, M('#2E5A3A'), 0, .89, 0);
    for (const [x, z] of [[-3.2, -.9], [3.2, -.9], [-3.2, .9], [3.2, .9]]) Cy(tb, .07, .05, .8, M('#5A3A22'), x, .4, z, 8);
    for (let i = 0; i < 6; i++) { const p = Bx(tb, .32, .01, .42, M('#F4F0E4'), -2.4 + i * .95, .91, (i % 2 ? .55 : -.55), false); p.rotation.y = (i - 3) * .1; }
    SA.model = C.eiffel(salon, { H: 1.25, color: '#8A6244' }); SA.model.position.set(.4, .9, 0);
    SA.scrap = new THREE.Group(); salon.add(SA.scrap); SA.scrap.position.set(.4, .9, 0);
    for (let i = 0; i < 18; i++) { const b = Bx(SA.scrap, .05, .05, .2 + (i % 4) * .08, MF('#7A5A44'), (Math.sin(i * 7.1)) * .25, .03 + (i % 3) * .03, Math.cos(i * 3.3) * .18); b.rotation.y = i; }
    SA.scrap.visible = false;
    for (let i = 0; i < 7; i++) { const ch = P.chair({ style: 'chair', cushion: '#7A1F2A' }); const x = -2.4 + (i % 3) * 2.4, z = i < 3 ? -1.75 : 1.75; if (i >= 6) continue; put(salon, ch, x, 0, z, i < 3 ? 0 : PI); }
    // forger's desk by the right window
    const desk = new THREE.Group(); desk.position.set(6.2, 0, -4.6); salon.add(desk);
    Bx(desk, 2.2, .1, 1.1, M('#5A3A22'), 0, .8, 0); for (const [x, z] of [[-1, -.45], [1, -.45], [-1, .45], [1, .45]]) Bx(desk, .1, .8, .1, M('#4A2E1A'), x, .4, z);
    SA.letter = Bx(desk, .5, .01, .7, M('#F8F4E8', { map: canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#F8F4E8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1E2A5A'; g.font = 'bold 18px Georgia'; g.textAlign = 'center'; g.fillText('RÉPUBLIQUE FRANÇAISE', w / 2, 40); g.font = '13px Georgia'; g.fillText('Ministère des Postes et Télégraphes', w / 2, 62); g.fillStyle = '#555'; for (let k = 0; k < 9; k++) g.fillRect(30, 100 + k * 22, 160 + (k * 37 % 40), 4); }) }), 0, .86, .05, false);
    SA.stamp = new THREE.Group(); SA.stamp.position.set(.5, .86, .1); desk.add(SA.stamp); Cy(SA.stamp, .07, .07, .05, M('#B8352E'), 0, .02, 0, 10); Cy(SA.stamp, .03, .03, .14, M('#5A3A22'), 0, .12, 0, 8); mesh(SA.stamp, new THREE.SphereGeometry(.05, 8, 6), M('#5A3A22'), 0, .2, 0);
    SA.ink = Bx(desk, .22, .02, .22, M('#B8352E'), .55, .855, -.3, false);
    const dl = Cy(desk, .02, .02, .5, M('#C9A24A', { metalness: .7 }), -.8, 1.1, -.3, 6); mesh(desk, new THREE.ConeGeometry(.2, .2, 8, 1, true), M('#2E6A4A', { side: THREE.DoubleSide }), -.8, 1.38, -.3); mesh(desk, new THREE.SphereGeometry(.06, 8, 6), glowM(), -.8, 1.3, -.3);
    SA.envelopes = [...Array(6)].map((_, i) => { const e = Bx(desk, .3, .01, .2, M('#F2E6C8'), -.5 + (i % 3) * .32, .87 + Math.floor(i / 3) * .012, .35, false); return e; });
    // cards
    SA.lustig = person(salon, -3.9, 0, 'lustig', { h: 1.78, name: 'lustigS' });
    SA.dealers = [['dealer1', -1.5, -1.55], ['poisson', 0.2, -1.6], ['dealer2', 1.9, -1.55], ['dealer3', -2.9, -1.5], ['dealer4', 3.4, -1.45], ['dealer5', 4.2, .3]].map(([r, x, z]) => person(salon, x, z, r, { h: 1.68 + (r === 'poisson' ? .02 : 0), name: 'S_' + r }));
    SA.poisson = SA.dealers[1];
    SA.forger = person(salon, 6.2, -3.6, 'lustig', { h: 1.78, name: 'lustigDesk' });
    SA.gend = [person(salon, -8, 5.5, 'gendarme', { h: 1.76, name: 'gS1' }), person(salon, -8, 6.5, 'gendarme2', { h: 1.72, name: 'gS2' })];
  }

  // =========================================================================================
  // GARE — the train shed (local origin = GARE)
  // =========================================================================================
  const gare = new THREE.Group(); gare.name = 'gare'; gare.position.set(...GARE); scene.add(gare); sets.gare = gare;
  const GA = {};
  {
    N.sky(gare, { r: 300, top: '#4A84D8', low: '#F2E8D8', ground: '#B8B0A0', sun: [.6, .3], bands: 8 });
    const fl = mesh(gare, new THREE.PlaneGeometry(200, 60), MF('#6A625A'), 0, 0, 0); fl.rotation.x = -PI / 2;
    const plat = mesh(gare, new THREE.BoxGeometry(120, .9, 8), [MF('#A89C8A'), MF('#A89C8A'), new THREE.MeshStandardMaterial({ map: (() => { const t = C.facadeTex ? null : null; return null; })() || null, color: '#C8BCA8' }), MF('#A89C8A'), MF('#8A8070'), MF('#8A8070')], 0, .45, 4);
    Bx(gare, 120, .06, .3, M('#F2D27A'), 0, .92, .2, false);
    for (const z of [-2.0, -3.4]) Bx(gare, 200, .12, .12, M('#7A7A82', { metalness: .6 }), 0, .1, z);
    for (let x = -96; x < 96; x += 1.2) Bx(gare, .25, .08, 2.2, MF('#4A3A2A'), x, .04, -2.7, false);
    // iron arches + glass roof
    const ironM = M('#3A4A5A', { metalness: .5, roughness: .5 });
    for (let x = -56; x <= 56; x += 8) { const arc = mesh(gare, new THREE.TorusGeometry(11, .22, 5, 24, PI), ironM, x, 4, 0); arc.rotation.y = PI / 2; Cy(gare, .25, .3, 4, ironM, x, 2, -11, 8); Cy(gare, .25, .3, 4, ironM, x, 2, 11, 8); }
    const glass = noInk(new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 120, 24, 1, true, 0, PI), new THREE.MeshStandardMaterial({ color: '#CFE6F2', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })));
    glass.rotation.z = PI / 2; glass.rotation.y = 0; glass.position.set(0, 4, 0); gare.add(glass);
    for (let x = -56; x <= 56; x += 2) { const r = mesh(gare, new THREE.TorusGeometry(11, .05, 3, 24, PI), ironM, x, 4, 0, false); r.rotation.y = PI / 2; }
    // end wall with arched window + clock
    Bx(gare, 2, 15, 24, MF('#C8B8A0'), -60, 7.5, 0);
    const clk = new THREE.Group(); clk.position.set(-58.9, 9, 0); clk.rotation.y = PI / 2; gare.add(clk); Cy(clk, 1.4, 1.4, .2, M('#F4F0E4'), 0, 0, 0, 24).rotation.x = PI / 2;
    GA.hands = [Bx(clk, .08, 1.0, .05, M('#1E1E26'), 0, .4, .14), Bx(clk, .06, 1.2, .05, M('#1E1E26'), 0, .5, .16)];
    const sg = C.sign("PARIS · GARE DE L'EST", { w: 9, h: 1.1, bg: '#1E3A2A', fg: '#F2D27A' }); put(gare, sg, -58.8, 12, 0, PI / 2);
    // locomotive + carriages along the track (z = -2.7), facing +x
    GA.train = new THREE.Group(); gare.add(GA.train); GA.train.position.set(0, 0, -2.7);
    const tr = GA.train, black = MF('#1E1E22'), green = MF('#2E4A3A'), red = MF('#8A2A2A'), brass = M('#C9A24A', { metalness: .7, roughness: .3 });
    const loco = new THREE.Group(); loco.position.x = 26; tr.add(loco);
    Cy(loco, 1.1, 1.1, 6, black, 0, 2.1, 0, 16).rotation.z = PI / 2; Bx(loco, 2.6, 2.6, 2.6, black, -3.8, 2.6, 0); Bx(loco, 2.9, .2, 2.9, red, -3.8, 4.0, 0);
    GA.chimney = Cy(loco, .35, .45, 1.3, black, 2.2, 3.6, 0, 10); Cy(loco, .4, .4, .6, brass, .4, 3.4, 0, 10); Bx(loco, 8, .3, 2.6, red, -1, .9, 0);
    GA.wheels = []; for (const x of [-3.2, -1.2, .8, 2.6]) for (const s of [-1, 1]) { const w = Cy(loco, .75, .75, .2, MF('#8A2A2A'), x, .8, s * 1.15, 14); w.rotation.x = PI / 2; GA.wheels.push(w); }
    mesh(loco, new THREE.ConeGeometry(.9, 1.2, 4), MF('#3A3A44'), 3.6, .9, 0).rotation.z = -PI / 2;
    for (const s of [-1, 1]) Bx(loco, 1.2, .9, .05, M('#F2C46A', { emissive: '#C88A2A', emissiveIntensity: .5 }), -3.8, 2.9, s * 1.31, false);
    const plaq = C.textTex('PARIS — VIENNE', { w: 512, h: 96, bg: '#F2ECDC', fg: '#1E2A5A', border: '#C9A24A', font: 'bold 56px Georgia' });
    for (let i = 0; i < 3; i++) { const cg = new THREE.Group(); cg.position.x = 14 - i * 15; tr.add(cg);
      Bx(cg, 13.6, 3, 2.8, green, 0, 2.5, 0); Bx(cg, 13.8, .3, 3, MF('#1E2A22'), 0, 4.1, 0);
      for (let k = 0; k < 6; k++) Bx(cg, 1.2, .9, 2.85, M('#F2C46A', { emissive: '#A86A2A', emissiveIntensity: .45 }), -5.5 + k * 2.2, 2.9, 0, false);
      Bx(cg, 3, .5, 2.86, M('#ffffff', { map: plaq }), 0, 1.65, 0, false); Bx(cg, 13.6, .12, 2.9, brass, 0, 3.6, 0, false);
      for (const x of [-4.5, 4.5]) for (const s of [-1, 1]) { const w = Cy(cg, .5, .5, .2, black, x, .55, s * 1.15, 12); w.rotation.x = PI / 2; GA.wheels.push(w); } }
    GA.steam = []; const smM = new THREE.MeshStandardMaterial({ color: '#F4F4F4', transparent: true, opacity: .8, roughness: 1, depthWrite: false });
    for (let i = 0; i < 18; i++) { const p = noInk(mesh(gare, new THREE.IcosahedronGeometry(1, 1), smM.clone(), 0, -50, 0, false)); GA.steam.push(p); }
    // platform life
    for (let x = -50; x <= 50; x += 12) { C.lamp(gare, x, 6.8, { h: 3.6 }); C.bench(gare, x + 6, 7.0, PI); }
    for (let i = 0; i < 6; i++) { const c = P.crate({ size: .7 }); put(gare, c, -20 + i * 7.3, .9, 6.6, i * .4); }
    const trunk = (x, z, col) => { const g = new THREE.Group(); g.position.set(x, .9, z); gare.add(g); Bx(g, 1, .6, .6, MF(col), 0, .3, 0); Bx(g, 1.02, .08, .62, M('#C9A24A', { metalness: .6 }), 0, .45, 0); return g; };
    trunk(-6, 6.2, '#7A4A2A'); trunk(-5.6, 6.5, '#2A4A6A').position.y = 1.5; trunk(12, 6.4, '#5A2A3A');
    GA.case = new THREE.Group(); Bx(GA.case, .55, .38, .16, MF('#6A3A1A'), 0, 0, 0); Bx(GA.case, .2, .06, .04, M('#C9A24A'), 0, .22, 0); gare.add(GA.case);
    GA.lustig = person(gare, 0, 1.6, 'lustig', { h: 1.78, y: .9, name: 'lustigG' });
    GA.porter = person(gare, 4, 2.6, 'porter', { h: 1.74, y: .9, name: 'porterG' });
    GA.crowd = crowd(core, gare, { n: 14, area: [-30, 2.2, 30, 7.2], roles: ['flapper', 'gent', 'lady', 'boy', 'gent2', 'flapper2', 'lady2', 'dealer4', 'artist'], h: [1.5, 1.8], y: () => .9, seed: 81, prefix: 'gc', exclude: (x, z) => Math.abs(x) < 6 });
  }

  // =========================================================================================
  // CHI — Capone's office, Chicago, night (local origin = CHI)
  // =========================================================================================
  const chi = new THREE.Group(); chi.name = 'chi'; chi.position.set(...CHI); scene.add(chi); sets.chi = chi;
  const CA_ = {};
  {
    const W = 13, D = 11, HH = 4.6;
    const woodV = canvasTex(512, 512, (g, w, h) => { for (let x = 0; x < w; x += 64) { g.fillStyle = ['#4A2E1E', '#5A3824', '#3E2618'][x / 64 % 3]; g.fillRect(x, 0, 64, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 3, h); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,220,180,.05)'; g.fillRect(x + 8 + k * 9, 0, 2, h); } } g.fillStyle = '#2A1A10'; g.fillRect(0, h * .42, w, 14); }, [5, 1]);
    const wm = M('#ffffff', { map: woodV });
    const fl = mesh(chi, new THREE.PlaneGeometry(W, D), M('#3A2418', { roughness: .5 }), 0, 0, 0); fl.rotation.x = -PI / 2;
    const ce = mesh(chi, new THREE.PlaneGeometry(W, D), M('#2A2420'), 0, HH, 0); ce.rotation.x = PI / 2;
    plane(chi, W, HH, wm, 0, HH / 2, -D / 2); plane(chi, W, HH, wm, 0, HH / 2, D / 2, PI); plane(chi, D, HH, wm, -W / 2, HH / 2, 0, PI / 2); plane(chi, D, HH, wm, W / 2, HH / 2, 0, -PI / 2);
    // big window with the skyline + blinds
    plane(chi, 6, 2.6, new THREE.MeshBasicMaterial({ map: chiView, toneMapped: false }), 0, 2.5, -D / 2 + .03);
    for (let k = 0; k < 9; k++) Bx(chi, 6, .04, .1, M('#C8B890'), 0, 1.35 + k * .3, -D / 2 + .12, false);
    const frM = M('#2A1A10'); Bx(chi, 6.3, .2, .2, frM, 0, 3.85, -D / 2 + .1); Bx(chi, 6.3, .2, .2, frM, 0, 1.15, -D / 2 + .1); for (const s of [-1, 0, 1]) Bx(chi, .15, 2.8, .15, frM, s * 3, 2.5, -D / 2 + .1);
    // desk, lamp, money, phone, safe, shelf, globe, rug, fan
    Bx(chi, 3.4, .14, 1.5, M('#5A3420', { roughness: .4 }), 0, .86, -2.2); Bx(chi, 3.2, .8, 1.3, M('#4A2A18'), 0, .4, -2.2);
    Cy(chi, .02, .02, .45, M('#C9A24A', { metalness: .7 }), -1.2, 1.15, -2.5, 6); const shade = mesh(chi, new THREE.CylinderGeometry(.12, .3, .2, 12, 1, true), M('#2E7A4A', { side: THREE.DoubleSide, emissive: '#1E5A3A', emissiveIntensity: .5 }), -1.2, 1.4, -2.5); mesh(chi, new THREE.SphereGeometry(.07, 8, 6), glowM('#FFE2A0', 2.5), -1.2, 1.32, -2.5);
    CA_.lampP = new THREE.Vector3(-1.2, 1.3, -2.5);
    const phone = Cy(chi, .08, .12, .3, M('#1A1A1A'), 1.2, 1.08, -2.4, 8);
    const money = (n) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = Bx(g, .32, .1, .16, M('#5A8A4A'), (i % 3) * .34 - .34, .05 + Math.floor(i / 6) * .1, (Math.floor(i / 3) % 2) * .18, false); Bx(g, .06, .105, .165, M('#F2ECDC'), (i % 3) * .34 - .34, .05 + Math.floor(i / 6) * .1, (Math.floor(i / 3) % 2) * .18, false); } return g; };
    CA_.money = money(12); CA_.money.position.set(.2, .93, -1.9); chi.add(CA_.money);
    CA_.reward = money(3); CA_.reward.position.set(-.4, .93, -1.7); chi.add(CA_.reward); CA_.reward.visible = false;
    const safe = new THREE.Group(); safe.position.set(5, 0, -4); chi.add(safe); Bx(safe, 1.2, 1.4, 1, MF('#3A3A44'), 0, .7, 0); Cy(safe, .22, .22, .06, M('#C9A24A', { metalness: .7 }), 0, .8, .52, 14).rotation.x = PI / 2;
    put(chi, P.bookshelf({ w: 1.8, h: 2.4 }), -5.4, 0, -3.5, PI / 2); put(chi, P.globe({}), -4.6, 0, -1, 0); put(chi, P.rug({ w: 5, d: 4, colors: ['#5A1A24', '#2A1A30', '#C9A24A', '#E8D8B0'] }), 0, .01, -.5);
    put(chi, P.pottedPlant({ kind: 'palm', size: 1.2 }), 5.2, 0, 3.6); put(chi, P.paintingFrame({ w: 1.2, h: .9, subject: 'landscape' }), 6.44, 2.6, 0, -PI / 2);
    CA_.fan = new THREE.Group(); CA_.fan.position.set(0, HH - .3, 0); chi.add(CA_.fan); Cy(CA_.fan, .1, .1, .3, M('#C9A24A'), 0, .1, 0, 8); for (let i = 0; i < 4; i++) { const b = Bx(CA_.fan, 1.4, .03, .22, M('#4A2E1E'), .7, 0, 0); const h = new THREE.Group(); h.rotation.y = i * PI / 2; CA_.fan.add(h); h.add(b); }
    C.add(CA_.fan, t => CA_.fan.rotation.y = t * 2.2);
    CA_.smoke = []; for (let i = 0; i < 8; i++) { const p = noInk(mesh(chi, new THREE.IcosahedronGeometry(.12, 1), new THREE.MeshStandardMaterial({ color: '#D8D8E0', transparent: true, opacity: .4, depthWrite: false }), 0, -9, 0, false)); CA_.smoke.push(p); }
    CA_.capone = person(chi, .1, -3.2, 'capone', { h: 1.74, name: 'capone' });
    CA_.goons = [person(chi, -2.6, -3.6, 'goon', { h: 1.9, name: 'goon1' }), person(chi, 2.8, -3.5, 'goon', { h: 1.86, name: 'goon2' })];
    CA_.lustig = person(chi, .4, .9, 'lustig', { h: 1.78, name: 'lustigC' });
  }

  // =========================================================================================
  // ALCA — Alcatraz at dusk + a cell (local origin = ALCA)
  // =========================================================================================
  const alca = new THREE.Group(); alca.name = 'alca'; alca.position.set(...ALCA); scene.add(alca); sets.alca = alca;
  const AA = {};
  {
    N.sky(alca, { r: 400, top: '#2A2A6A', low: '#F28C5A', ground: '#3A2A4A', sun: [.75, .1], bands: 10, bandCol: 'rgba(255,180,140,.45)' });
    N.ocean(alca, { size: 900, seg: 120, y: 0, color: '#3A4A8A', deep: '#1E2A5A', amp: .35 });
    const isl = N.terrain(alca, { size: 120, seg: 60, center: [0, 0], height: (x, z) => Math.max(-3, 9 - .0045 * (x * x + z * z * 1.8)) + 1.2 * Math.sin(x * .2) * Math.cos(z * .3), colors: ['#6A5A4A', '#8A7A5A', '#6A8A4A'], amp: 10 });
    AA.y = isl.y;
    const cellM = M('#ffffff', { map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#C8BCA8'; g.fillRect(0, 0, w, h); for (let x = 12; x < w; x += 28) for (const y of [40, 120, 190]) { g.fillStyle = (x * 7 + y) % 5 < 2 ? '#F2C46A' : '#2A2A36'; g.fillRect(x, y, 14, 34); g.strokeStyle = '#1E1E26'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 2 + k * 3.5, y); g.lineTo(x + 2 + k * 3.5, y + 34); g.stroke(); } } }, [3, 1]) });
    const ch = Bx(alca, 46, 11, 14, [MF('#B8AC98'), MF('#B8AC98'), MF('#8A8070'), MF('#8A8070'), cellM, cellM], 0, 13, 0);
    Bx(alca, 47, .8, 15, MF('#8A8070'), 0, 18.8, 0);
    const lh = new THREE.Group(); lh.position.set(18, 18, -4); alca.add(lh); Cy(lh, 1.1, 1.6, 14, MF('#E8E0CC'), 0, 7, 0, 10); Cy(lh, 1.3, 1.3, 2, M('#FFF2C8', { emissive: '#FFD07A', emissiveIntensity: 2 }), 0, 15, 0, 10); mesh(lh, new THREE.ConeGeometry(1.6, 1.4, 10), MF('#2A2A33'), 0, 16.7, 0);
    AA.beam = noInk(new THREE.Mesh(new THREE.ConeGeometry(6, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#FFF2C8', transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
    AA.beamPivot = new THREE.Group(); AA.beamPivot.position.set(0, 15, 0); lh.add(AA.beamPivot); AA.beam.rotation.z = PI / 2; AA.beam.position.x = 30; AA.beamPivot.add(AA.beam);
    C.add(AA.beamPivot, t => AA.beamPivot.rotation.y = t * .9);
    const wt = new THREE.Group(); wt.position.set(-22, 12, 10); alca.add(wt); for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) Cy(wt, .12, .12, 9, MF('#8A8070'), x, 4.5, z, 6); Cy(wt, 2.4, 2.4, 3, MF('#C8BCA8'), 0, 10, 0, 12);
    // distant shore lights + gulls + a patrol boat
    const lights = new THREE.Group(); alca.add(lights); for (let i = 0; i < 90; i++) { const a = -1.2 + i / 90 * 2.4, r = 300 + (i * 37 % 40); mesh(lights, new THREE.SphereGeometry(.9 + (i % 3) * .3, 6, 4), new THREE.MeshBasicMaterial({ color: i % 4 ? '#FFD890' : '#FFFFFF', toneMapped: false }), Math.sin(a) * r, 2 + (i % 5) * 1.5, -Math.cos(a) * r, false); }
    N.birds(alca, { n: 9, c: [0, 26, 0], r: 30 });
    AA.boat = new THREE.Group(); alca.add(AA.boat); Bx(AA.boat, 6, 1.2, 2.2, MF('#E8E0CC'), 0, .6, 0); Bx(AA.boat, 2.2, 1.4, 1.8, MF('#3A4A6A'), -.6, 1.8, 0);
    C.add(AA.boat, t => { AA.boat.position.set(-40 + t * 1.2 % 80, Math.sin(t * 1.5) * .15, 46); AA.boat.rotation.z = Math.sin(t * 1.3) * .03; });
    // the cell (behind bars), far from the island
    const cell = new THREE.Group(); cell.position.set(120, 0, 0); alca.add(cell); AA.cell = cell;
    const conc = M('#ffffff', { map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9A968C'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '60,60,60' : '230,230,220'},.12)`; g.fillRect((i * 97) % w, (i * 53) % h, 3, 3); } g.fillStyle = 'rgba(60,60,60,.3)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); }, [3, 2]) });
    const cf = mesh(cell, new THREE.PlaneGeometry(10, 10), M('#6A665C'), 0, 0, 0); cf.rotation.x = -PI / 2;
    plane(cell, 6, 3.4, conc, 0, 1.7, -1.6); plane(cell, 4, 3.4, conc, -2.6, 1.7, .4, PI / 2); plane(cell, 4, 3.4, conc, 2.6, 1.7, .4, -PI / 2);
    Bx(cell, 2, .3, .9, MF('#7A7A82'), -1.4, .55, -1.05); Bx(cell, 1.9, .1, .8, MF('#E8E0CC'), -1.4, .75, -1.05);
    const win = plane(cell, .8, .5, new THREE.MeshBasicMaterial({ color: '#F28C5A', toneMapped: false }), .8, 2.6, -1.58); for (let k = 0; k < 4; k++) Bx(cell, .04, .5, .04, M('#2A2A30'), .5 + k * .2, 2.6, -1.56, false);
    const shaftC = P.lightShaft({ r0: .3, r1: 1.0, L: 3.2, color: '#FFB07A', opacity: .08 }); shaftC.position.set(.8, 2.6, -1.4); shaftC.rotation.x = -1.1; cell.add(shaftC);
    AA.bars = new THREE.Group(); cell.add(AA.bars); AA.bars.position.set(0, 0, 2.3); const barM = M('#3A3A44', { metalness: .6, roughness: .4 });
    for (let k = -12; k <= 12; k++) Cy(AA.bars, .035, .035, 3.4, barM, k * .22, 1.7, 0, 6); for (const y of [.15, 1.2, 3.3]) Bx(AA.bars, 5.6, .1, .1, barM, 0, y, 0);
    AA.lustig = person(cell, .2, .2, 'lustig', { h: 1.78, name: 'lustigCell' });
    AA.guard = person(alca, 6, 4, 'goon', { h: 1.8, name: 'guardA' });
  }

  // ---------------------------------------------------------------- lights per set
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  const LIGHT = {
    paris: { pos: [40, 60, 30], tgt: [0, 0, -4], i: 2.8, c: '#FFF0D8', hemi: .85, hc: ['#DCEBFF', '#8A7A6A'], fog: ['#D8E4F0', 120, 700] },
    parisDusk: { pos: [-260, 40, 60], tgt: [TOWER_X, 0, 0], i: 2.4, c: '#FFB070', hemi: .7, hc: ['#FFC8A0', '#5A4A6A'], fog: ['#F0B890', 140, 700] },
    salon: { pos: [SALON[0] + 2, 9, SALON[2] - 16], tgt: [SALON[0], 0, SALON[2]], i: 2.0, c: '#FFE8C0', hemi: .9, hc: ['#FFF0DC', '#8A6A4A'], fog: ['#E8DCC8', 40, 120] },
    gare: { pos: [GARE[0] + 20, 40, GARE[2] + 30], tgt: [GARE[0], 0, GARE[2]], i: 2.4, c: '#FFEBC8', hemi: .9, hc: ['#E8F0FF', '#7A6A5A'], fog: ['#D8DCE0', 60, 260] },
    chi: { pos: [CHI[0] - 3, 8, CHI[2] + 6], tgt: [CHI[0], 0, CHI[2] - 2], i: .7, c: '#C8D0FF', hemi: .45, hc: ['#8A8AC8', '#3A2418'], fog: ['#1A1A2A', 40, 120] },
    alca: { pos: [ALCA[0] + 80, 30, ALCA[2] - 60], tgt: [ALCA[0], 0, ALCA[2]], i: 2.0, c: '#FFA070', hemi: .6, hc: ['#FFB090', '#2A2A5A'], fog: ['#C88A8A', 120, 600] },
  };
  const SETOF_L = { parisDusk: 'paris' };
  function use(name) {
    const set = SETOF_L[name] || name;
    for (const k in sets) sets[k].visible = (k === set);
    if (!sunL) return; const L = LIGHT[name];
    sunL.position.set(...L.pos); sunL.target.position.set(...L.tgt); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
  }
  function update(t) {
    N.update(t); C.update(t);
    GA.hands[0].rotation.z = -t * .05; GA.hands[1].rotation.z = -t * .6;
  }
  return { sets, paris, salon, gare, chi, alca, PA, SA, GA, CA: CA_, AA, C, N, use, update, bindLights };
}
