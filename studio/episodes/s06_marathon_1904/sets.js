// ===== sets.js — locations for S06 "The Craziest Race in Olympic History" (St. Louis marathon, 30 Aug 1904) =====
// STAD : Francis Field: dirt oval, packed grandstand (cards + instanced far crowd), bunting, flags, finish tape,
//        entrance gate with the infamous car parked outside.                                                  origin
// ROAD : hot dusty country road: corn fields, dry grass, fences, telegraph poles, farm + windmill, the ONE well,
//        vintage cars, runners; a meadow off the road for the dog chase.                                       ROAD
// ORCH : apple orchard beside a lane (Carvajal's nap) + a hitch-hiking lane.                                   ORCH
// Exteriors: engine3d/nature.js. Crowds: engine3d/director.js crowd().
import { makeNature } from '../../engine3d/nature.js';
import { crowd } from '../../engine3d/director.js';
export const ROAD = [0, 0, 300], ORCH = [300, 0, 0];

export function buildSets({ THREE, scene, core, P, TX }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const R = P.rng(606);
  const N = makeNature(66);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .92, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 16, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const noInk = o => { o.userData.noOutline = true; return o; };
  const wood = MF('#8A6038'), woodD = MF('#5A3A22');
  function person(parent, x, z, role, { h = 1.7, y = 0, name = null } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = name || role + '_' + x.toFixed(1) + '_' + z.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }

  // ---------- 1904 automobile: pivot at ground centre, drives toward +x; userData.wheels spin ----------
  function car(color = '#B8352E') {
    const g = new THREE.Group(); const body = MF(color, { roughness: .5 }), black = MF('#1E1E22'), brass = M('#C9A24A', { metalness: .8, roughness: .3 });
    Bx(g, 2.6, .12, 1.1, black, 0, .55, 0);                        // chassis
    Bx(g, .8, .5, .9, body, .95, .85, 0);                           // bonnet
    Bx(g, 1.5, .55, 1.15, body, -.35, .88, 0);                      // tub
    Bx(g, .55, .45, 1.1, MF('#5A2A1A'), -.8, 1.25, 0);              // rear seat back
    Bx(g, .5, .3, 1.1, MF('#5A2A1A'), .05, 1.12, 0);                // front seat back
    const col = Cy(g, .03, .03, .7, black, .55, 1.25, -.25, 6); col.rotation.z = .5;
    const sw = mesh(g, new THREE.TorusGeometry(.17, .025, 6, 16), black, .72, 1.55, -.25); sw.rotation.set(0, PI / 2, .5);
    for (const z of [-.35, .35]) { Cy(g, .09, .07, .14, brass, 1.38, 1.0, z, 10).rotation.z = PI / 2; }
    g.userData.wheels = [];
    for (const [x, r] of [[.95, .38], [-.85, .42]]) for (const z of [-.62, .62]) { const w = new THREE.Group(); w.position.set(x, r, z); g.add(w);
      mesh(w, new THREE.TorusGeometry(r, .06, 6, 18), black, 0, 0, 0); for (let i = 0; i < 6; i++) { const s = Cy(w, .02, .02, r * 2, MF('#E8D8B0'), 0, 0, 0, 4); s.rotation.z = i / 6 * PI; }
      Cy(w, .07, .07, .12, brass, 0, 0, 0, 8).rotation.x = PI / 2; g.userData.wheels.push(w); w.userData.r = r; }
    return g;
  }
  // ---------- low-poly dog: legs swing in world.js via userData.legs ----------
  function dog(color = '#8A5A3A') {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b); g.userData.body = b; const m = MF(color), dk = MF('#3A2A1E');
    Bx(b, .75, .28, .3, m, 0, .52, 0); const head = Bx(b, .26, .24, .24, m, .44, .66, 0); Bx(b, .18, .1, .14, m, .6, .62, 0); Bx(b, .05, .05, .06, dk, .7, .64, 0);
    for (const z of [-.08, .08]) { const e = mesh(b, new THREE.ConeGeometry(.05, .14, 4), dk, .42, .82, z); e.rotation.z = -.3; }
    const tail = Bx(b, .3, .05, .05, m, -.5, .66, 0); tail.rotation.z = .6;
    g.userData.legs = [[.28, -.1], [.28, .1], [-.28, -.1], [-.28, .1]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, .45, z); b.add(p); Bx(p, .07, .42, .07, m, 0, -.21, 0); return p; });
    return g;
  }

  // =========================================================================================
  // STADIUM (Francis Field)
  // =========================================================================================
  const stad = new THREE.Group(); stad.name = 'stad'; scene.add(stad);
  const stadA = {};
  {
    N.sky(stad, { r: 300, top: '#2E6ED8', low: '#D8ECFF', ground: '#A8C0D0', sun: [.7, .3], bands: 16 });
    const H = N.terrain(stad, { size: 220, seg: 60, amp: .5, flatR: 45, colors: ['#6EA844', '#7EB04C', '#8AB854'] });
    // dirt oval (ellipse): straights along x, main straight at z = -16 (in front of the grandstand)
    const trackT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#B8764A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = R() < .5 ? '#A86A40' : '#C8865A'; g.fillRect(R() * w, R() * h, 3, 2); } g.fillStyle = 'rgba(255,255,255,.7)'; for (const y of [2, 21, 42, 61]) g.fillRect(0, y, w, 2); }, [20, 1]);
    const tg = new THREE.RingGeometry(14, 18, 96, 1); const tr = noInk(mesh(stad, tg, new THREE.MeshStandardMaterial({ map: trackT, roughness: 1 }), 0, .03, 0)); tr.rotation.x = -PI / 2; tr.scale.set(1.8, 1, 1);
    N.grass(stad, { area: [-26, -13, 26, 13], n: 5000, h: [.12, .22], exclude: (x, z) => (x / 1.8) ** 2 + z * z > 13.5 ** 2 });
    // finish line + posts + tape
    noInk(mesh(stad, new THREE.PlaneGeometry(.25, 4), M('#FFFFFF'), 0, .045, -16)).rotation.x = -PI / 2;
    for (const z of [-18.3, -13.7]) { Cy(stad, .06, .06, 1.6, M('#F4F4F4'), 0, .8, z, 8); Bx(stad, .12, .12, .12, M('#D7263D'), 0, 1.62, z); }
    const tape = noInk(mesh(stad, new THREE.BoxGeometry(.03, .05, 4.6), M('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: .3 }), 0, 1.2, -16, false)); stadA.tape = tape;
    // grandstand: 7 tiers, roof on posts, back wall, banner + bunting
    const tierY = z => z > -20.4 ? 0 : Math.min(7, Math.floor((-20.4 - z) / 1.1) + 1) * .55;
    stadA.tierY = tierY;
    const st = MF('#C8B898'), stD = MF('#8A7A62');
    for (let i = 0; i < 7; i++) Bx(stad, 44, .55 * (i + 1), 1.1, i % 2 ? st : MF('#D8C8A8'), 0, .55 * (i + 1) / 2, -21 - i * 1.1);
    Bx(stad, 44, 7, .3, stD, 0, 3.5, -28.9);
    for (let i = 0; i < 12; i++) Cy(stad, .1, .12, 6.8, woodD, -21 + i * 3.8, 3.4, -20.6, 8);
    const roof = Bx(stad, 45, .25, 9.2, MF('#6A2A2A'), 0, 7.2, -24.6); roof.rotation.x = -.08;
    const banT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#F4ECD6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A3A6A'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#B8352E'; g.font = '900 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('OLYMPIC GAMES · ST. LOUIS 1904', w / 2, 86); });
    noInk(mesh(stad, new THREE.PlaneGeometry(14, 1.75), new THREE.MeshStandardMaterial({ map: banT, roughness: .9 }), 0, 6.3, -20.35));
    // bunting: triangular pennants along the roof edge, fluttering
    const pen = [], penCols = ['#D7263D', '#FFFFFF', '#2E6FD0', '#F2C230'];
    for (let i = 0; i < 60; i++) { const x = -22 + i * .75, y = 6.95 - .35 * Math.sin(((i % 6) / 6) * PI); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-.3, 0, 0, .3, 0, 0, 0, -.45, 0], 3)); geo.computeVertexNormals();
      const p = noInk(mesh(stad, geo, new THREE.MeshStandardMaterial({ color: penCols[i % 4], side: THREE.DoubleSide, roughness: .8 }), x, y, -20.3, false)); p.userData.ph = i * .7; pen.push(p); }
    N.add(pen[0], t => pen.forEach(p => { p.rotation.x = .35 * Math.sin(t * 3.1 + p.userData.ph); }));
    // flags on poles at the turns
    const flags = [];
    for (const [x, z] of [[-34, -8], [-34, 8], [34, -8], [34, 8], [-12, -19.6], [12, -19.6]]) { Cy(stad, .06, .08, 7, M('#F4F4F4'), x, 3.5, z, 8);
      const fg = new THREE.PlaneGeometry(1.6, 1, 8, 1); fg.translate(.8, 0, 0); const f = noInk(mesh(stad, fg, new THREE.MeshStandardMaterial({ color: penCols[flags.length % 4], side: THREE.DoubleSide, roughness: .8 }), x, 6.4, z, false)); f.userData.base = fg.attributes.position.array.slice(); flags.push(f); }
    N.add(flags[0], t => flags.forEach((f, k) => { const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = f.userData.base[i * 3]; a.array[i * 3 + 2] = .18 * x * Math.sin(t * 5 + x * 3 + k); } a.needsUpdate = true; }));
    // crowd: cards on the tiers near the finish + instanced far crowd everywhere else
    stadA.crowd = crowd(core, stad, { n: 46, area: [-11, -27.5, 11, -21.2], roles: ['lady', 'gent', 'gent2', 'lady2', 'boy', 'official', 'helper1', 'helper3'], h: [1.45, 1.75], y: (x, z) => tierY(z), seed: 3, prefix: 'stand' });
    stadA.rail = crowd(core, stad, { n: 14, line: [-12, -19.5, 12, -19.5, .25], roles: ['gent', 'boy', 'lady', 'gent2', 'lady2'], h: [1.4, 1.78], seed: 9, prefix: 'rail' });
    const fpts = []; for (let i = 0; i < 520; i++) { const x = -21.5 + R() * 43, z = -21.2 - R() * 6.4; if (Math.abs(x) < 11.5) continue; fpts.push([x, tierY(z), z]); }
    const bodyG = new THREE.CylinderGeometry(.2, .24, .8, 6); bodyG.translate(0, .4, 0); const headG = new THREE.IcosahedronGeometry(.17, 0); headG.translate(0, 1.0, 0);
    const im = new THREE.InstancedMesh(bodyG, MF('#FFFFFF'), fpts.length), ih = new THREE.InstancedMesh(headG, MF('#F0C8A0'), fpts.length); const mm = new THREE.Matrix4();
    const cc = ['#D7263D', '#2E6FD0', '#F2C230', '#3FAF6B', '#F4F4F4', '#2A2630', '#E8A0B8', '#8AC0E8', '#C9A46A'];
    fpts.forEach((p, i) => { mm.makeTranslation(...p); im.setMatrixAt(i, mm); ih.setMatrixAt(i, mm); im.setColorAt(i, new THREE.Color(cc[i % cc.length])); ih.setColorAt(i, new THREE.Color(['#F0C8A0', '#C89068', '#8A5A3A', '#F4D8B8'][i % 4])); });
    for (const x of [im, ih]) { x.castShadow = true; x.frustumCulled = false; stad.add(x); }
    stadA.far = [im, ih, fpts];
    N.add(im, t => { fpts.forEach((p, i) => { const b = Math.max(0, Math.sin(t * 7 + i * 1.7)) * (stadA.cheer || 0) * .18; mm.makeTranslation(p[0], p[1] + b, p[2]); im.setMatrixAt(i, mm); ih.setMatrixAt(i, mm); }); im.instanceMatrix.needsUpdate = ih.instanceMatrix.needsUpdate = true; });
    // gate at the east end + the car parked outside
    const gate = new THREE.Group(); put(stad, gate, 35.5, 0, 0, PI / 2);
    for (const x of [-2.2, 2.2]) Bx(gate, .8, 4.2, .8, MF('#B8A888'), x, 2.1, 0); Bx(gate, 5.4, .8, .9, MF('#B8A888'), 0, 4.4, 0);
    stadA.car = put(stad, car('#2E5A9A'), 40, 0, 2.5, -PI / 2 + .3);
    // trees, hills, clouds, birds outside
    N.trees(stad, { ring: [0, 0, 48, 70], n: 40, y: H.y, h: [5, 8] });
    N.ridges(stad, { center: [0, 0], haze: '#C8DCEC', layers: [{ r: 110, n: 12, h: [8, 16], color: '#6A9A5A' }] });
    N.clouds(stad, { n: 12, r: [80, 160], y: [40, 70] }); N.birds(stad, { n: 7, c: [0, 18, -10], r: 26 });
    // principals
    stadA.official = person(stad, 2.0, -19.0, 'official', { h: 1.76 }); stadA.sullivan = person(stad, -2.2, -19.2, 'sullivan', { h: 1.8 });
    stadA.lorz = person(stad, 20, -16, 'lorz', { h: 1.74 }); stadA.hicks = person(stad, 14, -16, 'hicks', { h: 1.72 });
    stadA.tr1 = person(stad, 14, -15.2, 'trainer', { h: 1.78 }); stadA.tr2 = person(stad, 14, -16.8, 'trainer2', { h: 1.8 });
    stadA.H = H;
  }

  // =========================================================================================
  // ROAD (hot dusty country road)
  // =========================================================================================
  const road = new THREE.Group(); road.name = 'road'; road.position.set(...ROAD); scene.add(road);
  const roadA = {};
  {
    N.sky(road, { r: 300, top: '#3A78D0', low: '#F4E2C0', ground: '#C8B490', sun: [.62, .22], bands: 10, bandCol: 'rgba(255,240,220,.5)' });
    const roadZ = x => 3 * Math.sin(x * .03); roadA.roadZ = roadZ;
    const hf = (x, z) => { const d = Math.abs(z - roadZ(x)); return (.6 * Math.sin(x * .05) + .5 * Math.sin(z * .07 + 2) + Math.max(0, Math.abs(z) - 30) * .3 - .8) * Math.min(1, d / 12); };
    const H = N.terrain(road, { size: 220, seg: 120, height: hf, amp: 1.5, colors: ['#A8A458', '#B8AE60', '#C4B468', '#9AA050'] });
    roadA.y = H.y;
    const pts = []; for (let i = 0; i <= 110; i++) { const x = -95 + i * 1.75; pts.push([x, roadZ(x)]); }
    const rg = new THREE.BufferGeometry(); const pos = [], col = [];
    for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; const w = 2.6;
      const q = [[x0, z0 - w], [x1, z1 - w], [x1, z1 + w], [x0, z0 + w]].map(([x, z]) => [x, H.y(x, z) + .03, z]);
      pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); for (let k = 0; k < 6; k++) { const c = new THREE.Color('#D2B07A').offsetHSL(0, 0, (R() - .5) * .07); col.push(c.r, c.g, c.b); } }
    rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rg.computeVertexNormals();
    noInk(mesh(road, rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }), 0, 0, 0, false)).receiveShadow = true;
    const onRoad = (x, z, m = 3.2) => Math.abs(z - roadZ(x)) < m;
    const meadow = (x, z) => x > 32 && x < 75 && z < -6 && z > -34;
    // corn fields (tall swaying stalks), dry grass, flowers, rocks, bushes
    N.reeds(road, { area: [-80, -34, 25, -7], n: 7000, h: [1.7, 2.4], colors: ['#5E9A3C', '#6EA844', '#7EAA4A', '#A8A050'], y: H.y, exclude: (x, z) => onRoad(x, z, 6) || (x > 12 && x < 26 && z > -12) });
    N.reeds(road, { area: [-30, 9, 80, 34], n: 7000, h: [1.7, 2.4], colors: ['#5E9A3C', '#6EA844', '#7EAA4A', '#A8A050'], y: H.y, exclude: (x, z) => onRoad(x, z, 6) || (x > 14 && x < 30 && z < 14) });
    N.grass(road, { area: [-90, -40, 90, 40], n: 12000, colors: ['#B8B060', '#A8A858', '#C8B870', '#9A9A50'], y: H.y, exclude: (x, z) => onRoad(x, z) });
    N.flowers(road, { area: [30, -34, 80, -6], n: 500, y: H.y, colors: ['#FFE14A', '#FFFFFF', '#B88AFF'] });
    N.rocks(road, { area: [-90, -40, 90, 40], n: 90, y: H.y, exclude: (x, z) => onRoad(x, z) });
    N.rocks(road, { area: [-90, -3, 90, 3], n: 60, size: [.05, .14], y: H.y, colors: ['#A8906A', '#9A8460'] });
    N.trees(road, { area: [-90, -60, 90, -40], n: 18, y: H.y, h: [6, 9] }); N.trees(road, { area: [-90, 40, 90, 60], n: 14, y: H.y, h: [6, 9] });
    N.bushes(road, { area: [-90, -40, 90, 40], n: 50, y: H.y, exclude: (x, z) => onRoad(x, z, 4) || meadow(x, z) });
    // fences both sides + telegraph poles
    const fpt = []; for (let x = -90; x < 90; x += 2.4) for (const s of [-1, 1]) { const z = roadZ(x) + s * 4.2; if (x > 14 && x < 28 && s < 0) continue; fpt.push([x, H.y(x, z), z]); }
    const postG = new THREE.BoxGeometry(.12, 1.1, .12); postG.translate(0, .55, 0); const posts = new THREE.InstancedMesh(postG, woodD, fpt.length); const mm = new THREE.Matrix4();
    fpt.forEach((p, i) => { mm.makeTranslation(...p); posts.setMatrixAt(i, mm); }); posts.castShadow = true; road.add(posts);
    const railG = new THREE.BoxGeometry(2.5, .08, .05); const rails = new THREE.InstancedMesh(railG, wood, fpt.length * 2); let ri = 0;
    fpt.forEach(p => { for (const y of [.5, .9]) { mm.makeTranslation(p[0] + 1.2, p[1] + y, p[2]); rails.setMatrixAt(ri++, mm); } }); rails.castShadow = true; road.add(rails);
    roadA.poles = []; for (let x = -88; x < 90; x += 14) { const z = roadZ(x) - 6; const g = new THREE.Group(); put(road, g, x, H.y(x, z), z); Cy(g, .1, .13, 6, woodD, 0, 3, 0, 6); Bx(g, 1.2, .1, .1, woodD, 0, 5.6, 0); roadA.poles.push(g); }
    road.updateMatrixWorld(true);
    for (const s of [-.45, .45]) { const wp = []; roadA.poles.forEach((p, i) => { const a = p.localToWorld(new THREE.Vector3(s, 5.7, 0)).sub(road.position); if (i) { const b = wp[wp.length - 1]; for (let k = 1; k < 5; k++) { const u = k / 5; wp.push(new THREE.Vector3(b.x + (a.x - b.x) * u, b.y + (a.y - b.y) * u - .4 * Math.sin(u * PI), b.z + (a.z - b.z) * u)); } } wp.push(a); });
      noInk(mesh(road, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wp), 400, .015, 4), MF('#222222'), 0, 0, 0, false)); }
    // farm: house, red barn, windmill (blades turn)
    const farm = new THREE.Group(); put(road, farm, -34, H.y(-34, -24), -24, .3);
    Bx(farm, 6, 3.4, 4.5, MF('#F2ECDC'), 0, 1.7, 0); const rf = mesh(farm, new THREE.CylinderGeometry(.01, 3.8, 2.2, 4), MF('#5A3A3A'), 0, 4.5, 0); rf.rotation.y = PI / 4; rf.scale.set(1.15, 1, .85);
    for (const x of [-1.8, 0, 1.8]) Bx(farm, .8, 1, .05, M('#6A9ACF', { emissive: '#3A5A8A', emissiveIntensity: .2 }), x, 2, 2.27);
    const barn = new THREE.Group(); put(road, barn, -18, H.y(-18, -30), -30, -.2); Bx(barn, 7, 5, 6, MF('#B8352E'), 0, 2.5, 0); const br = mesh(barn, new THREE.CylinderGeometry(.01, 4.9, 2.6, 4), MF('#3A3A3A'), 0, 6.3, 0); br.rotation.y = PI / 4; br.scale.set(1.0, 1, .86);
    Bx(barn, 2.4, 3, .1, MF('#F4F4F4'), 0, 1.5, 3.02);
    const mill = new THREE.Group(); put(road, mill, -46, H.y(-46, -16), -16); const tw = mesh(mill, new THREE.CylinderGeometry(.25, .9, 9, 4), MF('#8A7A6A'), 0, 4.5, 0); tw.rotation.y = PI / 4;
    const hub = new THREE.Group(); hub.position.set(0, 9, .6); mill.add(hub); for (let i = 0; i < 12; i++) { const b = Bx(hub, .3, 1.8, .03, MF('#E8E0D0'), 0, 1.1, 0); const p = new THREE.Group(); p.rotation.z = i / 12 * TAU; hub.add(p); p.add(b); }
    N.add(hub, t => { hub.rotation.z = -t * 2.2; });
    // the ONE well (+ table with a single cup) at x = 20
    const wz = roadZ(20) - 7.5; const well = new THREE.Group(); put(road, well, 20, H.y(20, wz), wz); roadA.well = well;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const s = Bx(well, .55, .7, .3, MF(['#8A8478', '#9A9488', '#7A746A'][i % 3]), Math.cos(a) * .85, .35, Math.sin(a) * .85); s.rotation.y = -a + PI / 2; }
    noInk(mesh(well, new THREE.CircleGeometry(.7, 16), M('#1A2A3A'), 0, .5, 0, false)).rotation.x = -PI / 2;
    for (const x of [-.95, .95]) Cy(well, .07, .07, 2.2, woodD, x, 1.1, 0, 6); const wr = Bx(well, 2.6, .1, 1.6, MF('#6A4428'), 0, 2.3, 0); wr.rotation.z = 0;
    Cy(well, .05, .05, 1.9, woodD, 0, 1.75, 0, 6).rotation.z = PI / 2; Cy(well, .16, .13, .24, MF('#8A6A3E'), .3, 1.2, 0, 10);
    const tbl = new THREE.Group(); put(road, tbl, 22.6, H.y(22.6, wz + 1.2), wz + 1.2); Bx(tbl, 1.4, .06, .7, wood, 0, .78, 0); for (const [x, z] of [[-.6, -.28], [.6, -.28], [-.6, .28], [.6, .28]]) Bx(tbl, .06, .76, .06, woodD, x, .38, z);
    Cy(tbl, .05, .04, .12, M('#F4F4F4'), .2, .87, 0, 10); roadA.wellP = new THREE.Vector3(20, H.y(20, wz) + 1, wz).add(road.position);
    // cars + runners + people
    roadA.car1 = put(road, car('#B8352E'), 0, 0, 0); roadA.car2 = put(road, car('#2E5A9A'), 0, 0, 0); roadA.car3 = put(road, car('#2A6A3A'), 0, 0, 0);
    roadA.dogs = ['#8A5A3A', '#5A4A3A', '#A88A5A'].map(c => put(road, dog(c), 0, -50, 0));
    roadA.sullivan = person(road, 21.4, wz + 1.9, 'sullivan', { h: 1.8 });
    roadA.pack = ['runner1', 'runner2', 'runner3', 'hicks', 'lorz', 'taunyane', 'carvajal', 'runner1', 'runner3', 'runner2', 'runner1', 'runner3'].map((r, i) => person(road, -60 - i * 1.4, roadZ(-60) + ((i % 3) - 1) * 1.2, r, { h: 1.66 + (i % 4) * .03, name: 'pack_' + i }));
    roadA.lorz = person(road, 0, 0, 'lorz', { h: 1.74, name: 'lorz_road' }); roadA.hicks = person(road, 0, 0, 'hicks', { h: 1.72, name: 'hicks_road' });
    roadA.garcia = person(road, 0, 0, 'runner2', { h: 1.7, name: 'garcia' });
    roadA.tr1 = person(road, 0, 0, 'trainer', { h: 1.78, name: 'tr1_road' }); roadA.tr2 = person(road, 0, 0, 'trainer2', { h: 1.8, name: 'tr2_road' });
    roadA.driver = person(road, 0, 0, 'driver', { h: 1.7, name: 'driver1' }); roadA.driver2 = person(road, 0, 0, 'driver', { h: 1.7, name: 'driver2' }); roadA.driver3 = person(road, 0, 0, 'gent', { h: 1.7, name: 'driver3' });
    roadA.tay = person(road, 0, 0, 'taunyane', { h: 1.72, name: 'tay_road' });
    roadA.farmers = crowd(core, road, { n: 6, line: [8, roadZ(8) + 5.4, 26, roadZ(26) + 5.6, .4], roles: ['boy', 'gent2', 'lady', 'helper2', 'lady2', 'gent'], h: [1.3, 1.78], y: H.y, seed: 21, prefix: 'farm' });
    N.clouds(road, { n: 10, r: [80, 160], y: [45, 70] }); N.birds(road, { n: 6, c: [0, 16, -12], r: 22 });
    N.ridges(road, { center: [0, 0], haze: '#E8DCC0', layers: [{ r: 95, n: 14, h: [8, 18], color: '#7A9A5A' }, { r: 140, n: 14, h: [18, 34], color: '#8A9A8A' }] });
  }

  // =========================================================================================
  // ORCHARD
  // =========================================================================================
  const orch = new THREE.Group(); orch.name = 'orch'; orch.position.set(...ORCH); scene.add(orch);
  const orchA = {};
  {
    N.sky(orch, { r: 300, top: '#2E78E0', low: '#E0F0FF', ground: '#A8C090', sun: [.4, .25], bands: 12 });
    const H = N.terrain(orch, { size: 160, seg: 80, amp: .8, flatR: 14, colors: ['#5E9A3C', '#6EA844', '#7EB04C'] });
    orchA.y = H.y;
    // the lane (+z side, along x)
    noInk(mesh(orch, new THREE.PlaneGeometry(120, 4.4), MF('#C8A878'), 0, .03, 7)).rotation.x = -PI / 2;
    // apple trees in rows (the hero tree at 0,0)
    const rows = []; for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) { const x = i * 6 + (j % 2) * 3, z = -j * 6; if (Math.hypot(x, z) < 2) continue; rows.push([x, z]); }
    for (const [x, z] of rows) N.trees(orch, { area: [x, z, x + .01, z + .01], n: 1, kind: 'fruit', h: [3.6, 4.4], y: H.y });
    N.trees(orch, { area: [0, 0, .01, .01], n: 1, kind: 'fruit', h: [4.4, 4.5], y: H.y });
    N.grass(orch, { area: [-40, -40, 40, 30], n: 9000, y: H.y, exclude: (x, z) => Math.abs(z - 7) < 2.4 || Math.hypot(x - 1.2, z - 1.4) < 1.5 });
    N.flowers(orch, { area: [-30, -30, 30, 4], n: 500, y: H.y });
    const fallen = []; for (let i = 0; i < 40; i++) fallen.push([(R() - .5) * 30, .08, -R() * 20]);
    const ag = new THREE.IcosahedronGeometry(.1, 1); const ai = new THREE.InstancedMesh(ag, M('#B8301E', { roughness: .6 }), fallen.length); const mm = new THREE.Matrix4(); fallen.forEach((p, i) => { mm.makeTranslation(...p); ai.setMatrixAt(i, mm); }); orch.add(ai);
    // fence along the lane
    for (let x = -40; x < 40; x += 2.4) { Bx(orch, .12, 1.1, .12, woodD, x, .55, 4.6); Bx(orch, 2.5, .08, .05, wood, x + 1.2, .5, 4.6); Bx(orch, 2.5, .08, .05, wood, x + 1.2, .9, 4.6); }
    orchA.apple = mesh(orch, new THREE.IcosahedronGeometry(.11, 1), M('#B8301E', { roughness: .5 }), 0, -5, 0);
    orchA.car = put(orch, car('#6A3A8A'), 0, 0, 7.6);
    orchA.carv = person(orch, 1.2, 1.4, 'carvajal', { h: 1.66 }); orchA.carvLane = person(orch, 0, 0, 'carvajal', { h: 1.66, name: 'carv_lane' });
    orchA.driver = person(orch, 0, 0, 'gent2', { h: 1.7, name: 'orch_driver' });
    N.ridges(orch, { center: [0, 0], haze: '#D8E8F0', layers: [{ r: 70, n: 12, h: [8, 16], color: '#5E8A4A' }] });
    N.clouds(orch, { n: 10, r: [70, 140], y: [40, 60] }); N.birds(orch, { n: 5, c: [0, 12, -8], r: 14 });
  }

  // =========================================================================================
  const sets = { stad, road, orch };
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  const LIGHT = {
    stad: { pos: [24, 40, 26], tgt: [0, 0, -12], i: 2.8, c: '#FFF2DC', hemi: .85, hc: ['#DCEBFF', '#6A8A5A'], fog: ['#C8DCEC', 80, 300] },
    road: { pos: [ROAD[0] + 30, 34, ROAD[2] + 20], tgt: [ROAD[0], 0, ROAD[2]], i: 3.2, c: '#FFE8C0', hemi: .8, hc: ['#FFF0DC', '#8A7A5A'], fog: ['#F0E2C4', 70, 280] },
    orch: { pos: [ORCH[0] - 20, 30, ORCH[2] + 24], tgt: [ORCH[0], 0, ORCH[2]], i: 2.6, c: '#FFF4E0', hemi: .85, hc: ['#E8F4FF', '#5A7A4A'], fog: ['#D8E8F0', 60, 260] },
  };
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (!sunL) return; const L = LIGHT[name];
    sunL.position.set(...L.pos); sunL.target.position.set(...L.tgt); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]);
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
  }
  function update(t) { N.update(t); }
  return { sets, stad, road, orch, stadA, roadA, orchA, use, update, bindLights };
}
