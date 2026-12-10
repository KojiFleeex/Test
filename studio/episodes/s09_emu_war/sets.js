// S09 "The War Australia Lost to Birds" — sets: Western Australian wheat farm (Campion district, 1932)
// FARM  : golden wheat paddock, weatherboard farmhouse w/ red iron roof, Southern-Cross style windmill, water tank,
//         post-and-wire fence (breakable section), gum trees, red dirt track, low ridge for the emu "army" to crest.
// DAM   : earth dam (water hole) ringed by mud, reeds and saltbush — the ambush.
// PADDOCK: open stubble plain + dirt track for the truck chase (long, flat, dusty).
// CAMP  : army tent, folding table, ammo boxes (Major's quote).      PAPER: explainer board far away (tally).
import { makeNature } from '../../engine3d/nature.js';
import { makeMil } from '../../engine3d/military.js';

export const FARM = [0, 0, 0], DAM = [80, 0, -40], PADDOCK = [0, 0, 110], CAMP = [-60, 0, 40], PAPER = [0, 0, -420];

export function buildSets({ THREE, scene, core, TX }) {
  const PI = Math.PI, TAU = PI * 2;
  const N = makeNature(909), MI = makeMil(THREE, core, TX, 91);
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true, envMapIntensity: .2, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 8, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const noInk = o => { o.userData.noOutline = true; return o; };
  const rng = sd => () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const jit = (g, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (Math.sin(i * 12.9) * .5) * a, p.getY(i) + (Math.sin(i * 7.7) * .5) * a, p.getZ(i) + (Math.sin(i * 3.3) * .5) * a); g.computeVertexNormals(); return g; };
  const jit0 = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * .7) * .25 + Math.sin(p.getX(i) * 1.9) * .12); g.computeVertexNormals(); return g; };
  const sets = {}; const grp = (name, at) => { const g = new THREE.Group(); g.position.set(...at); scene.add(g); sets[name] = g; return g; };
  const items = []; const anim = (o, fn) => { items.push({ o, fn }); return o; };

  // ---------------------------------------------------------------- props
  function gumTree({ h = 7, sd = 1, spread = 1 } = {}) {   // eucalyptus: pale crooked trunk, clumpy grey-green crown
    const g = new THREE.Group(), r = rng(sd * 77 + 5), bark = MF('#D9D0BE'), bark2 = MF('#B8A890');
    const tr = Cy(g, .16, .3, h * .6, bark, 0, h * .3, 0, 6); tr.rotation.z = (r() - .5) * .25;
    for (let i = 0; i < 3; i++) { const a = r() * TAU, b = Cy(g, .07, .12, h * .35, i % 2 ? bark : bark2, Math.cos(a) * .4, h * .62, Math.sin(a) * .4, 5); b.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); }
    const cols = ['#7E9A6A', '#6E8A5C', '#8AA474', '#62805A'];
    for (let i = 0; i < 6; i++) { const a = r() * TAU, d = (.6 + r() * 1.4) * spread; const c = mesh(g, new THREE.IcosahedronGeometry(1.1 + r() * .7, 0), MF(cols[i % 4]), Math.cos(a) * d, h * (.72 + r() * .22), Math.sin(a) * d); c.scale.set(1.2, .7, 1.1); c.rotation.set(r() * 3, r() * 3, 0); }
    return g;
  }
  function windmill() {   // steel lattice tower + 18-blade wheel + tail vane; wheel spins via anim()
    const g = new THREE.Group(), st = MF('#9A9890', { metalness: .3, roughness: .6 }), H = 9;
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = Cy(g, .05, .06, H, st, x * .6, H / 2, z * .6, 4); l.rotation.set(-z * .07, 0, x * .07); }
    for (let k = 1; k < 6; k++) { const y = k * H / 6, w = 1.3 * (1 - y / H * .55); for (const [a, b] of [[0, 1], [1, 0]]) { const r = Bx(g, w * 2 * (a ? 1 : .05) + .04, .05, w * 2 * (b ? 1 : .05) + .04, st, 0, y, 0); r.visible = true; } }
    const head = new THREE.Group(); head.position.y = H + .2; g.add(head);
    Bx(head, .4, .35, .6, MF('#7A7870'), 0, 0, 0); const vane = Bx(head, .05, 1.0, 2.0, MF('#C8C4B8'), 0, .2, -1.4);
    const wheel = new THREE.Group(); wheel.position.set(0, 0, .5); head.add(wheel);
    for (let i = 0; i < 18; i++) { const b = new THREE.Group(); b.rotation.z = i / 18 * TAU; wheel.add(b); const bl = Bx(b, .32, 1.25, .03, MF(i % 2 ? '#D8D4C8' : '#C0BCB0'), 0, 1.0, 0); bl.rotation.y = .35; }
    Cy(wheel, .18, .18, .2, st, 0, 0, 0, 8).rotation.x = PI / 2; noInk(vane);
    anim(wheel, t => wheel.rotation.z = -t * 2.2);
    return g;
  }
  function tank() { const g = new THREE.Group(); const t = MI.ctex('corr', 256, 64, (c, W, H) => { for (let x = 0; x < W; x += 8) { c.fillStyle = x % 16 ? '#A8AAA4' : '#8A8C86'; c.fillRect(x, 0, 8, H); } });
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .7, metalness: .3, flatShading: true }); Cy(g, 1.6, 1.6, 2.4, m, 0, 3.2, 0, 14); Cy(g, 1.7, .2, .6, MF('#8A8C86'), 0, 4.7, 0, 14);
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) Cy(g, .08, .08, 2, MF('#6A5A44'), x * 1.1, 1, z * 1.1, 4); Bx(g, 3.2, .15, 3.2, MF('#6A5A44'), 0, 2, 0); return g; }
  function lewisGun() {   // finned barrel shroud, pan magazine on top, wooden stock, bipod — barrel along +z
    const g = new THREE.Group(), dk = MF('#2A2A28', { metalness: .4, roughness: .5 }), wd = MF('#7A4A26');
    const sh = Cy(g, .065, .065, .85, dk, 0, 0, .35, 8); sh.rotation.x = PI / 2;
    const mz = Cy(g, .03, .05, .14, dk, 0, 0, .84, 6); mz.rotation.x = PI / 2;
    Bx(g, .1, .14, .4, dk, 0, -.01, -.1);
    const pan = Cy(g, .17, .17, .05, MF('#3A3A36', { metalness: .4 }), 0, .1, -.02, 12); const panT = Cy(pan, .04, .04, .06, dk, 0, .03, 0, 6);
    const stock = Bx(g, .07, .14, .42, wd, 0, -.06, -.5); stock.rotation.x = .12;
    Bx(g, .05, .14, .06, wd, 0, -.12, -.2);
    const bip = new THREE.Group(); bip.position.set(0, -.03, .55); g.add(bip);
    for (const s of [1, -1]) { const l = Cy(bip, .012, .012, .5, dk, s * .12, -.22, 0, 4); l.rotation.z = s * .45; }
    g.userData.pan = pan; g.userData.muzzle = new THREE.Vector3(0, 0, .95);
    return g;
  }
  function ammoBox({ text = '.303' } = {}) { const b = MI.crate({ w: .55, h: .32, d: .3, text }); return b; }
  function ute() {   // 1930s utility truck: rounded hood, cab, flat tray, spoked wheels, running boards
    const g = new THREE.Group(), body = MF('#2E3A30'), blk = MF('#161614'), tray = MF('#7A5A3A'), chrome = MF('#C8C8C0', { metalness: .6, roughness: .3 });
    const ch = new THREE.Group(); ch.position.y = .55; g.add(ch); g.userData.body = ch;
    Bx(ch, 1.5, .18, 4.4, blk, 0, 0, 0);
    const hood = Bx(ch, 1.0, .62, 1.4, body, 0, .4, 1.45); Bx(ch, 1.04, .7, .08, chrome, 0, .4, 2.17);   // radiator
    Cy(ch, .1, .1, .06, MF('#F0E8C0', { emissive: '#3A3420' }), .42, .72, 2.2, 8).rotation.x = PI / 2; Cy(ch, .1, .1, .06, MF('#F0E8C0', { emissive: '#3A3420' }), -.42, .72, 2.2, 8).rotation.x = PI / 2;
    const cab = Bx(ch, 1.5, 1.15, 1.2, body, 0, .7, .25); Bx(ch, 1.56, .08, 1.3, body, 0, 1.3, .25);
    noInk(Bx(ch, 1.3, .5, .02, MF('#3A4A5A', { metalness: .4, roughness: .2 }), 0, .95, .86)); noInk(Bx(ch, 1.3, .45, .02, MF('#3A4A5A'), 0, .95, -.36));
    for (const s of [1, -1]) { noInk(Bx(ch, .02, .45, .7, MF('#3A4A5A'), s * .76, .95, .3)); }
    const tr = new THREE.Group(); tr.position.set(0, .12, -1.25); ch.add(tr); Bx(tr, 1.6, .1, 2.0, tray, 0, 0, 0); for (const s of [1, -1]) Bx(tr, .06, .35, 2.0, tray, s * .8, .2, 0); Bx(tr, 1.6, .35, .06, tray, 0, .2, -1.0);
    for (const s of [1, -1]) { Bx(ch, .3, .05, 2.4, blk, s * .85, -.08, .2); for (const z of [1.45, -1.3]) { const f = mesh(ch, new THREE.CylinderGeometry(.5, .5, .32, 10, 1, false, -PI / 2, PI), body, s * .7, .05, z); f.rotation.z = PI / 2; f.scale.set(1, 1, 1.2); } }
    const wheels = [];
    for (const s of [1, -1]) for (const z of [1.45, -1.3]) { const w = new THREE.Group(); w.position.set(s * .72, .42, z); g.add(w); const tyre = Cy(w, .42, .42, .2, blk, 0, 0, 0, 12); tyre.rotation.z = PI / 2;
      for (let i = 0; i < 6; i++) { const sp = Bx(w, .03, .66, .04, MF('#B8A070'), s * .02, 0, 0); sp.rotation.x = i / 6 * PI; } Cy(w, .1, .1, .22, chrome, 0, 0, 0, 8).rotation.z = PI / 2; wheels.push(w); }
    g.userData.wheels = wheels; g.userData.tray = tr;
    const gun = lewisGun(); gun.position.set(0, 1.05, .45); tr.add(gun); const post = Cy(tr, .04, .05, .9, MF('#2A2A28'), 0, .55, .45, 5); g.userData.gun = gun;
    return g;
  }

  // ---------------------------------------------------------------- FARM
  const farm = grp('farm', FARM);
  const skyDay = N.sky(farm, { r: 520, top: '#2E78D8', low: '#BFE0F8', ground: '#D8B878', bands: 14 });
  const skyDawn = N.sky(farm, { r: 515, top: '#2E6AD0', low: '#FFD8A8', ground: '#D8A868', sun: [.28, .44], bands: 10, bandCol: 'rgba(255,210,170,.6)' });
  const skyGold = N.sky(farm, { r: 510, top: '#2E66C8', low: '#FFCC90', ground: '#C89058', sun: [.7, .42], bands: 12, bandCol: 'rgba(255,220,180,.55)' });
  const skies = { day: skyDay, dawn: skyDawn, gold: skyGold };
  N.clouds(farm, { n: 16, r: [90, 260], y: [34, 70], size: [6, 12] });
  N.birds(farm, { n: 8, c: [0, 26, -40], r: 40, size: .9 });
  // fuller world (S09 v2): gum-tree belts along the paddock edges, telegraph line along the track, wheat stooks,
  // machinery shed + hay barn, a neighbour's homestead on the far rise, scrub + red termite mounds
  { const belt = (x0, z0, x1, z1, n, sd) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), r = rng(sd + i); put(farm, gumTree({ h: 6 + r() * 4, sd: sd + i, spread: .9 }), x0 + (x1 - x0) * k + (r() - .5) * 4, 0, z0 + (z1 - z0) * k + (r() - .5) * 4, r() * 6); } };
    belt(-95, -95, 95, -98, 16, 300); belt(-98, -90, -96, 70, 12, 330); belt(96, -90, 98, 60, 12, 360); belt(-60, 70, 60, 72, 9, 390);
    const pole = MF('#6A5034'); for (let x = -120; x <= 120; x += 14) { Cy(farm, .09, .11, 7, pole, x, 3.5, 9.5, 5); Bx(farm, 1.6, .1, .1, pole, x, 6.6, 9.5); }
    for (let x = -120; x < 120; x += 14) for (const dz of [-.6, .6]) { const w = Bx(farm, 14, .02, .02, MF('#3A3A34'), x + 7, 6.6 - .35, 9.5 + dz * .5, false); w.rotation.z = 0; noInk(w); }
    const stookM = MF('#E2BE5A'); for (let i = 0; i < 26; i++) { const r = rng(500 + i), x = -60 + r() * 120, z = 14 + r() * 40; if (Math.abs(z - 6) < 3 || Math.hypot(x + 60, z - 40) < 18 || (x > -24 && x < 2 && z > 14 && z < 32)) continue; const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const c = mesh(g, new THREE.ConeGeometry(.25, 1.4, 5), stookM, Math.cos(k * 1.26) * .22, .65, Math.sin(k * 1.26) * .22); c.rotation.set(Math.sin(k * 1.26) * .2, 0, -Math.cos(k * 1.26) * .2); } put(farm, g, x, 0, z, r() * 3); }
    const shed = new THREE.Group(); Bx(shed, 8, 3.4, 5, MF('#A8A8A0', { metalness: .3, roughness: .6 }), 0, 1.7, 0); const sr = Bx(shed, 8.6, .15, 6, MF('#8A8A84', { metalness: .3 }), 0, 3.6, 0); sr.rotation.x = .12; noInk(Bx(shed, 3, 2.6, .05, MF('#2A2A28'), 0, 1.3, 2.52)); put(farm, shed, 14, 0, 34, -.3);
    const barn = new THREE.Group(); Bx(barn, 6, 3, 6, MF('#8A4A2E'), 0, 1.5, 0); mesh(barn, new THREE.ConeGeometry(4.6, 2, 4), MF('#5A3A2A'), 0, 4, 0).rotation.y = PI / 4; put(farm, barn, -34, 0, 40, .4);
    put(farm, MI.farmhouse({ w: 8, d: 6, floors: 1, wall: '#E0D2B4', roof: '#7A8A90' }), 70, 0, -120, .3); put(farm, windmill(), 62, 0, -116, 1);
    for (let i = 0; i < 18; i++) { const r = rng(700 + i), x = -110 + r() * 220, z = -60 + r() * 140; if (Math.abs(z - 6) < 6 || Math.hypot(x, z) < 30 || Math.hypot(x - 80, z + 40) < 30 || Math.hypot(x + 60, z - 40) < 18) continue; const m = mesh(farm, jit(new THREE.ConeGeometry(.5 + r() * .4, 1.4 + r() * 1.4, 6), .08), MF('#B8603A'), x, .6, z); m.rotation.y = r() * 3; } }
  const terr = N.terrain(farm, { size: 520, seg: 110, amp: .22, freq: .025, y0: -.05, colors: ['#C8A050', '#D8B060', '#C89848', '#B88A40'] });
  // distant ridge ring (low, red-brown) + the CREST north of the wheat where the emu line appears
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, R0 = 210 + (i % 3) * 25; const h = mesh(farm, new THREE.ConeGeometry(30 + (i * 7 % 20), 14 + (i * 13 % 12), 6), MF(['#B87A4A', '#A86E44', '#C08A58'][i % 3]), Math.cos(a) * R0, -3, Math.sin(a) * R0); h.scale.y = .6; noInk(h); }
  
  // wheat: dense golden tufts everywhere north of the track, thinner stubble south
  const onTrack = (x, z) => Math.abs(z - 6) < 2.4 || (x > -22 && x < -6 && z > 6 && z < 22) || (Math.abs(x) < 7 && z < -54 && z > -70) || (Math.abs(x) < 2.5 && z < -25 && z > -31) || Math.hypot(x - 80, z + 40) < 30 || Math.hypot(x + 60, z - 40) < 12;
  N.grass(farm, { n: 26000, area: [-70, -70, 70, 3], h: [.55, .9], colors: ['#E0B850', '#D0A440', '#E8C860', '#C89A3A'], blades: 5, amp: .18, exclude: onTrack });
  N.grass(farm, { n: 7000, area: [-70, 9, 70, 60], h: [.18, .32], colors: ['#C8A858', '#B89848', '#D4B868'], blades: 4, exclude: onTrack });
  N.rocks(farm, { n: 40, area: [-60, 8, 60, 50], size: [.12, .35], colors: ['#A86A44', '#B87A50', '#9A6040'], exclude: onTrack });
  N.bushes(farm, { n: 30, area: [-80, 10, 80, 70], size: [.4, .9], colors: ['#8A9A6A', '#7A8A5E', '#9AA878'], exclude: onTrack });
  // the CREST the emu army rises over (hook): a low dune bank north of the crew
  { const r = jit0(new THREE.BoxGeometry(90, 2.4, 3.2, 24, 1, 2)); const m = mesh(farm, r, MF('#D2AA52'), 0, 0, -71.6); m.receiveShadow = true; }
  // red dirt track
  const dirt = MF('#B8683C'); { const tr = noInk(mesh(farm, new THREE.PlaneGeometry(200, 4.4), dirt, 0, .04, 6, false)); tr.rotation.x = -PI / 2; tr.receiveShadow = true;
    const dr = noInk(mesh(farm, new THREE.PlaneGeometry(4, 16), dirt, -14, .045, 14, false)); dr.rotation.x = -PI / 2; dr.receiveShadow = true; }
  // homestead: weatherboard house, red iron roof, veranda; tank stand; windmill; gums
  const house = put(farm, MI.farmhouse({ w: 9, d: 7, floors: 1, wall: '#E8DCC0', roof: '#A83A2A' }), -14, 0, 24, PI);
  { const v = new THREE.Group(); v.position.set(-14, 0, 19.6); farm.add(v); const vr = Bx(v, 10, .12, 2.2, MF('#A83A2A'), 0, 2.6, 0); vr.rotation.x = -.18; for (const x of [-4.8, -1.6, 1.6, 4.8]) Cy(v, .07, .07, 2.6, MF('#E8E0D0'), x, 1.3, -1, 5); }
  put(farm, tank(), -6, 0, 26); const mill = put(farm, windmill(), 6, 0, 20, -.4);
  for (const [x, z, h, sd] of [[-26, 18, 8, 1], [-30, 30, 9, 2], [16, 28, 7, 3], [26, 16, 8.5, 4], [-48, -6, 9, 5], [44, -12, 8, 6], [60, 20, 7, 7], [-62, 26, 9, 8]]) put(farm, gumTree({ h, sd }), x, 0, z);
  // fence along z = -2 (post + wire); the section x∈[-3,5] is the one the emus smash (posts + wires are movable)
  const post = MF('#7A5A3A'), wireM = MF('#5A5A54', { metalness: .4 });
  const fence = []; for (let x = -60; x <= 60; x += 3) { const p = Cy(farm, .07, .09, 1.25, post, x, .62, -2, 5); p.rotation.z = (x * 37 % 7 - 3) * .01; if (x > -4 && x < 7) fence.push(p); }
  const wires = []; for (const y of [.45, .8, 1.1]) { for (const [a, b] of [[-60, -4], [7, 60]]) { const w = Bx(farm, b - a, .025, .025, wireM, (a + b) / 2, y, -2, false); } const w = Bx(farm, 11, .025, .025, wireM, 1.5, y, -2, false); wires.push(w); }
  // ---------------------------------------------------------------- DAM
  const dam = grp('dam', DAM);
  { const mud = noInk(mesh(dam, new THREE.CircleGeometry(15, 20), MF('#8A6A4A'), 0, .05, 0, false)); mud.rotation.x = -PI / 2; mud.receiveShadow = true;
    const water = noInk(mesh(dam, new THREE.CircleGeometry(11, 20), new THREE.MeshStandardMaterial({ color: '#6A8A9A', roughness: .15, metalness: .2, flatShading: true }), 0, .1, 0, false)); water.rotation.x = -PI / 2;
    const bank = mesh(dam, new THREE.TorusGeometry(16, 1.6, 4, 24), MF('#A87A50'), 0, -.4, 0); bank.rotation.x = -PI / 2; bank.scale.z = .6;
    N.reeds(dam, { n: 260, area: [-15, -15, 15, 15], h: [.8, 1.5], exclude: (x, z) => { const d = Math.hypot(x, z); return d < 10.5 || d > 14; } });
    N.bushes(dam, { n: 7, exclude: (x, z) => Math.hypot(x + 15, z - 15.2) < 1.6, area: [-19, 15.5, -14.5, 19], size: [.6, 1.1], colors: ['#7A8A5E', '#8A9A6A', '#6A7A50'] }); N.bushes(dam, { n: 10, area: [10, -24, 24, -8], size: [.7, 1.3], colors: ['#7A8A5E', '#8A9A6A'] });
    for (const [x, z, sd] of [[-27, 6, 11], [14, -20, 12], [24, 8, 13]]) put(dam, gumTree({ h: 7, sd }), x, 0, z); }
  // ---------------------------------------------------------------- PADDOCK (truck chase)
  const pad = grp('paddock', PADDOCK);
  { const tr = noInk(mesh(pad, new THREE.PlaneGeometry(260, 5), MF('#B8683C'), 0, .05, 0, false)); tr.rotation.x = -PI / 2; tr.receiveShadow = true;
    N.grass(pad, { n: 9000, area: [-110, -40, 110, 40], h: [.2, .4], colors: ['#C8A858', '#B89848', '#D4B868'], blades: 4, exclude: (x, z) => Math.abs(z) < 3 });
    N.bushes(pad, { n: 60, area: [-120, -50, 120, 50], size: [.4, 1.0], colors: ['#8A9A6A', '#7A8A5E', '#9AA878'], exclude: (x, z) => Math.abs(z) < 6 });
    N.rocks(pad, { n: 50, area: [-110, -30, 110, 30], size: [.15, .4], colors: ['#A86A44', '#B87A50'], exclude: (x, z) => Math.abs(z) < 3.5 });
    for (let i = 0; i < 10; i++) put(pad, gumTree({ h: 6 + i % 3, sd: 20 + i }), -100 + i * 22, 0, (i % 2 ? 1 : -1) * (28 + i * 3 % 10)); }
  // ---------------------------------------------------------------- CAMP (army tent)
  const camp = grp('camp', CAMP);
  { put(camp, MI.tent({ w: 4.4, d: 5, h: 2.8, color: '#B8A878' }), 9, 0, -10, -.6); const tb = new THREE.Group(); tb.position.set(4.5, 0, -3); camp.add(tb); Bx(tb, 1.8, .06, .9, MF('#8A6A44'), 0, .78, 0); for (const [x, z] of [[-.8, -.38], [.8, -.38], [-.8, .38], [.8, .38]]) Cy(tb, .03, .03, .78, MF('#5A4A34'), x, .39, z, 4);
    for (let i = 0; i < 5; i++) put(camp, ammoBox(), 6.2 + (i % 2) * .6, .16 + Math.floor(i / 2) * .32, -.4 + (i % 3) * .1, .1 * i); }
  // ---------------------------------------------------------------- PAPER board
  const paperG = grp('paper', PAPER);

  // shared movable props (placed per shot in world.js)
  const props = { ute: ute(), gun1: lewisGun(), gun2: lewisGun(), boxes: Array.from({ length: 8 }, () => ammoBox()), fence, wires, mill, house, skies, terr };
  props.ute.userData.anim = true; scene.add(props.ute); scene.add(props.gun1); scene.add(props.gun2); props.boxes.forEach(b => scene.add(b));

  let cur = null;
  function use(name) { cur = name; for (const k in sets) sets[k].visible = (k === name) || (k === 'farm' && name !== 'paper'); }
  function update(t) { N.update(t); MI.update(t); for (const it of items) { let o = it.o, v = true; while (o) { if (!o.visible) { v = false; break; } o = o.parent; } if (v) it.fn(t); } }
  return { sets, use, update, props, N, MI, lewisGun, ammoBox, gumTree };
}
