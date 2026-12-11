// ===== sets.js — S11 "The General Who Brought Elephants Over the Alps" (Hannibal, 218 BC) =====
// ONE continuous journey landscape, west → east (x), realistic (photo PBR + triplanar terrain + HDRI skies):
//   x -480..-300  RHÔNE    wide river running along z, flat banks, Gaulish woods; rafts covered with earth
//   x -300.. -60  FOOTHILLS rising pine forests, grassy slopes
//   x  -60.. 110  ALPS     ledge path (z = PZ(x)) climbing to the PASS (x 60..110, y ≈ 150): rock wall north, cliff south, snow
//   x  110.. 300  DESCENT  long slopes down to Italy
//   x  300.. 800  ITALY    green plains, patchwork fields (procedural in the terrain shader), villages, the Po, Roman battlefield
//   z  > 520      SEA      the Mediterranean far south (Roman galleys) for "Rome ruled the sea"
import { makeNature } from '../../engine3d/nature.js';
import { makeLandscape } from '../../engine3d/landscape.js';

export const PZ = x => 9 * Math.sin(x * .021);                       // path centre line (z) through the Alps
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const PY = x => x < -120 ? 0 : x < 60 ? 72 * ss(-120, 60, x) : x < 92 ? 72 : x < 160 ? 72 - 60 * ss(92, 160, x) : x < 220 ? 12 - 4 * ss(160, 220, x) : 8 - 6 * ss(220, 440, x);
export const RX = z => -175 + 8 * Math.sin(z * .012);              // Rhône centre line (x as a function of z)
export const PASS = [84, 72, PZ(84)], ROCK = [36, 0, PZ(36)], RAFT = [-175, 0, 0], BATTLE = [300, 0, -10], WINTER = [400, 0, 30];

// ---------------------------------------------------------------- height field
const hsh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + 18.7) * 43758.5453; return s - Math.floor(s); };
const sm = x => x * x * (3 - 2 * x); const lerp = (a, b, t) => a + (b - a) * t;
const nz = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = sm(x - i), fz = sm(z - j); const a = hsh(i, j), b = hsh(i + 1, j), c = hsh(i, j + 1), d = hsh(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; };
const fbm = (x, z, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * nz(x * f, z * f); a *= .5; f *= 2.03; } return s; };
const ridged = (x, z) => { let s = 0, a = .55, f = 1; for (let i = 0; i < 5; i++) { const v = nz(x * f, z * f) * 2 - 1; s += a * (1 - Math.sqrt(v * v + .012)) ** 2; a *= .5; f *= 2.1; } return s; };
export function H(x, z) {
  // macro: plains + alpine massif (peaks up to ~300 m) centred on the pass, fading west/east
  const xw = x + 45 * Math.sin(z * .009) + 25 * Math.sin(z * .023 + 1); const alp = ss(-150, -30, xw) * (1 - ss(120, 250, xw)) * (1 - ss(140, 330, z)) * (1 - ss(320, 520, -z) * .5);
  const m = ridged(x * .0026 + 3, z * .0026 + 1.7);   // long-wavelength massif (broad mountains, no spikes)
  let h = 1.5 + (fbm(x * .006, z * .006) - .4) * 10 + alp * (Math.pow(m, 1.5) * 270 + 18 + (fbm(x * .03, z * .03) - .5) * 10 * m);
  h = Math.max(h, -2);
  // Italy plains: gentle
  const it = ss(180, 280, x); h = h * (1 - it * .92) + it * (fbm(x * .01, z * .01) * 8);
  // Rhône: flat banks + river bed
  const rk = 1 - ss(0, 90, Math.abs(x - RX(z))) * 1; h = h * (1 - rk) + rk * (Math.max(0, (Math.abs(x - RX(z)) - 40) * .02) + fbm(x * .05, z * .05) * .6);
  const bed = 1 - ss(30, 42, Math.abs(x - RX(z))); h = h * (1 - bed) + bed * -3.2;
  // sea far south
  const sea = ss(430, 560, z); h = h * (1 - sea) + sea * -9;
  // the path: carved ledge with rock wall (north) and cliff (south) through the Alps
  if (x > -140 && x < 250) { const pz = PZ(x), py = PY(x), d = z - pz, ad = Math.abs(d);
    const k = 1 - ss(4.5, 9, ad); const zone = ss(-140, -120, x) * (1 - ss(215, 245, x));
    // ledge cut into the mountainside: rising slope north, falling slope south, blending back into the natural massif within ~70 m
    const open = ss(40, 66, x) * (1 - ss(96, 120, x));   // the pass: an open saddle (wide view east), not a trench
    const side = d < 0 ? py + Math.max(0, -d - 5) * lerp(1.5, .32, open) + fbm(x * .12, z * .12) * 4 : py - Math.max(0, d - 6) * lerp(lerp(.85, 3.6, ss(-25, -8, x) * (1 - ss(28, 42, x))), .28, open) - fbm(x * .1, z * .1) * 3; const sideC = Math.max(side, Math.min(py, 1));
    const cw = (1 - ss(10, lerp(80, 140, open), ad)) * zone; h = lerp(h, sideC, cw);
    h = h * (1 - k * zone) + (py + fbm(x * .2, z * .2) * .25) * k * zone; }
  return h;
}


export function buildSets({ THREE, scene, core, PT }) {
  const PI = Math.PI, TAU = PI * 2;
  const N = makeNature(218);
  const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 10, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const rng = sd => () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const world = new THREE.Group(); world.name = 'world'; scene.add(world);

  // ---------------------------------------------------------------- terrain (triplanar photo grass/rock/snow + procedural fields in Italy)
  const LS = makeLandscape(THREE, core, N, { size: 2100, seg: 560, center: [150, 60], heightFn: (x, z) => H(x, z), ridges: false, farms: 0, groves: 0, windmills: 0,
    triplanar: { grass: PT.tex('leafy_grass'), rock: PT.tex('gray_rocks'), snow: PT.tex('snow_02'), scale: [5, 14, 9], snowLine: 120, rockSlope: .3, tint: '#AECB8E', rockTint: '#D0D0CC' } });
  world.add(LS.group);
  const TU = LS.terrain.material.userData.uni;
  TU.fieldsX = { value: 165 };
  LS.terrain.material.onBeforeCompile = ((prev) => sh => { prev(sh); sh.uniforms.fieldsX = TU.fieldsX;
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 tint;', 'uniform vec3 tint; uniform float fieldsX;').replace('vec3 c = mix(g, r, rk);', `vec3 c = mix(g, r, rk);
      { float fk = smoothstep(fieldsX - 30.0, fieldsX + 30.0, vWP.x) * (1.0 - smoothstep(34.0, 52.0, vWP.y)) * (1.0 - smoothstep(380.0, 470.0, vWP.z));
        vec2 cell = floor(vec2(vWP.x / 46.0 + floor(vWP.z / 70.0) * .37, vWP.z / 70.0)); float hh = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 fc = hh < .25 ? vec3(.80, .74, .42) : hh < .5 ? vec3(.55, .78, .36) : hh < .7 ? vec3(.62, .76, .38) : hh < .85 ? vec3(.46, .70, .30) : vec3(.88, .80, .50);
        float rows = .9 + .1 * sin(vWP.x * 1.6 + hh * 6.0); vec2 e = abs(fract(vec2(vWP.x / 46.0 + floor(vWP.z / 70.0) * .37, vWP.z / 70.0)) - .5); float edge = smoothstep(.47, .5, max(e.x, e.y));
        c = mix(c, c * fc * 1.5 * rows, fk * (1.0 - edge * .7)); }`); })(LS.terrain.material.onBeforeCompile);
  LS.terrain.material.customProgramCacheKey = () => 'tri3f';

  // ---------------------------------------------------------------- water: Rhône (flowing), sea, Po
  const ripple = (() => { const N2 = 256, cv = document.createElement('canvas'); cv.width = cv.height = N2; const q = cv.getContext('2d'), im = q.createImageData(N2, N2), Hh = new Float32Array(N2 * N2);
    for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) { let h = 0; for (let k = 1; k <= 5; k++) h += Math.sin((x * (k * 1.7) + y * (6 - k) * .9) / N2 * TAU * 2 + k * 1.3) / k + Math.sin((y * k * 1.3 - x * .7 * k) / N2 * TAU * 3 + k) / (k * 1.6); Hh[y * N2 + x] = h; }
    for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) { const dx = Hh[y * N2 + (x + 1) % N2] - Hh[y * N2 + (x + N2 - 1) % N2], dy = Hh[((y + 1) % N2) * N2 + x] - Hh[((y + N2 - 1) % N2) * N2 + x]; const l = Math.hypot(dx * .35, dy * .35, 1), i = (y * N2 + x) * 4; im.data[i] = (-dx * .35 / l * .5 + .5) * 255; im.data[i + 1] = (-dy * .35 / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255; }
    q.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const WATERS = [];
  const water = (w, d, x, y, z, col, rep) => { const n = ripple.clone(); n.needsUpdate = true; n.repeat.set(rep, rep * d / w); const m = new THREE.MeshStandardMaterial({ color: col, roughness: .05, metalness: 0, envMapIntensity: 1.4, normalMap: n, normalScale: new THREE.Vector2(.5, .5) });
    const p = mesh(world, new THREE.PlaneGeometry(w, d), m, x, y, z, false); p.rotation.x = -PI / 2; p.receiveShadow = true; WATERS.push(n); return p; };
  water(110, 1400, -175, -.6, 0, '#3E5A58', 2.5).material.normalScale.set(.22, .22);           // Rhône
  water(3000, 1400, 150, -1.2, 1260, '#2E5A78', 60);       // sea
  water(900, 26, 450, 1.0, 150, '#3E5A58', 30);            // the Po (a flat ribbon across the plain)

  // ---------------------------------------------------------------- forests (pines on foothills + valleys, broadleaf near the Rhône & Italy)
  const okTree = (x, z, lo, hi) => { const y = H(x, z); if (y < lo || y > hi) return false; const e = 2; const sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e); return sl < .7 && Math.abs(z - PZ(x)) > 20 && Math.abs(x - RX(z)) > 48; };
  N.trees(world, { n: 1400, kind: 'pine', area: [-140, -340, 230, 400], h: [7, 15], colors: ['#2E4A2E', '#36543A', '#2A4230', '#3E5A3A'], exclude: (x, z) => !okTree(x, z, 4, 120) || fbm(x * .02, z * .02) < .42, y: H });
  N.trees(world, { n: 500, kind: 'round', area: [-420, -340, -110, 400], h: [6, 12], colors: ['#4E6A34', '#5E7A3A', '#3E5A2E', '#6A7A3A'], exclude: (x, z) => !okTree(x, z, -1, 30) || fbm(x * .03 + 7, z * .03) < .45, y: H });
  N.trees(world, { n: 420, kind: 'round', area: [230, -300, 900, 420], h: [6, 11], colors: ['#4E6A34', '#5E7A3A', '#3E5A2E'], exclude: (x, z) => Math.hypot(x - WINTER[0] - 4, z - WINTER[2] - 6) < 34 || Math.hypot(x - BATTLE[0] - 10, z - BATTLE[2] - 10) < 30 || !okTree(x, z, -1, 40) || fbm(x * .03 + 3, z * .03) < .5, y: H });
  N.grass(world, { area: [-250, -50, -100, 50], n: 7000, h: [.3, .6], colors: ['#6E8A3E', '#7E9A48', '#5E7A36'], exclude: (x, z) => Math.abs(x - RX(z)) < 44, y: H });
  N.grass(world, { area: [70, -10, 110, 40], n: 1200, h: [.2, .4], colors: ['#7E8A5A', '#8E9A68'], exclude: (x, z) => Math.abs(z - PZ(x)) < 6, y: H });
  N.grass(world, { area: [270, -60, 450, 90], n: 6000, h: [.35, .7], colors: ['#6E9A3E', '#86AA4A', '#5E8A36'], y: H });
  N.rocks(world, { area: [-60, -40, 130, 50], n: 110, size: [.3, 1.0], colors: ['#7E7A72', '#8E887C', '#6A665E'], exclude: (x, z) => Math.abs(z - PZ(x)) < 5.5, y: H });

  // ---------------------------------------------------------------- props
  const woodM = PT.mat('brown_planks_07', { normalScale: 1.2 }), darkWood = PT.mat('dark_wooden_planks'), dirtM = PT.mat('forrest_ground_01', { normalScale: 1.2 }), rockM = PT.mat('rock_face', { rx: 1, ry: 1, tint: '#B8BCC0' });
  // Rhône rafts covered with earth (+ low earthen rims, grass tufts) — world moves them
  function raft(sd) { const g = new THREE.Group(), r = rng(sd); for (let i = 0; i < 9; i++) { const lg = Cy(g, .28, .28, 12, darkWood, -4.4 + i * 1.1, 0, 0, 8); lg.rotation.x = PI / 2; }
    const top = Bx(g, 10.4, .35, 11.6, dirtM, 0, .42, 0); top.material = dirtM; TXw(top, 2);
    for (let k = 0; k < 14; k++) { const tf = mesh(g, new THREE.ConeGeometry(.15, .5, 4), MS('#6E8A3E'), -4.5 + r() * 9, .8, -5 + r() * 10); }
    for (const sd2 of [-1, 1]) Bx(g, 10.4, .5, .3, darkWood, 0, .6, sd2 * 5.7); return g; }
  function TXw(m, mpt) { const geo = m.geometry, uv = geo.attributes.uv, pos = geo.attributes.position, nor = geo.attributes.normal; for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)); uv.setXY(i, (ny > .5 ? pos.getX(i) : nx > .5 ? pos.getZ(i) : pos.getX(i)) / mpt, (ny > .5 ? pos.getZ(i) : pos.getY(i)) / mpt); } uv.needsUpdate = true; }
  const RAFTS = [raft(3), raft(7), raft(11)]; RAFTS.forEach(r => world.add(r));
  // boulders the tribes roll + the blocking ROCK (splits in two halves on "cracked")
  const BOULDERS = Array.from({ length: 4 }, (_, i) => { const b = mesh(world, new THREE.IcosahedronGeometry(1.1 + i * .2, 1), rockM); return b; });
  const ROCKG = new THREE.Group(); ROCKG.position.set(ROCK[0], H(ROCK[0], ROCK[2]), ROCK[2]); world.add(ROCKG);
  const halves = [-1, 1].map(sd => { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 2), rockM); h.scale.set(.55, 1.1, 1.15); h.position.set(sd * 1.0, 2.2, 0); h.castShadow = h.receiveShadow = true; ROCKG.add(h); return h; });
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(.25, 4.2), new THREE.MeshBasicMaterial({ color: '#FFB060' })); crack.position.set(0, 2.4, 2.75); crack.visible = false; ROCKG.add(crack);
  // campfire at the rock: logs + flames (world animates) + point light
  const FIRE = new THREE.Group(); FIRE.position.set(ROCK[0] - 3.4, H(ROCK[0] - 3.4, ROCK[2] + 2.5), ROCK[2] + 2.5); world.add(FIRE);
  for (let k = 0; k < 5; k++) { const l = Cy(FIRE, .12, .12, 1.6, darkWood, 0, .15, 0, 6); l.rotation.set(PI / 2, k * 1.26, 0); }
  const FLAMES = Array.from({ length: 6 }, (_, k) => { const f = new THREE.Mesh(new THREE.ConeGeometry(.35 - k * .03, 1.3, 7), new THREE.MeshBasicMaterial({ color: k % 2 ? '#FFB040' : '#FF7020', transparent: true, opacity: .9 })); f.position.set(Math.cos(k * 1.1) * .25, .7, Math.sin(k * 1.1) * .25); f.userData.noOutline = true; FIRE.add(f); return f; });
  const fireLight = new THREE.PointLight('#FF9A4A', 0, 40, 1.6); fireLight.position.set(0, 1.6, 0); fireLight.castShadow = false; FIRE.add(fireLight);
  // amphora of vinegar
  const AMPH = new THREE.Group(); world.add(AMPH); { const am = MS('#A85A34', { roughness: .7 }); const b = mesh(AMPH, new THREE.SphereGeometry(.28, 10, 8), am, 0, .45, 0); b.scale.set(1, 1.5, 1); Cy(AMPH, .06, .09, .3, am, 0, .95, 0, 8); mesh(AMPH, new THREE.ConeGeometry(.12, .3, 8), am, 0, .08, 0).rotation.x = PI; }
  // Roman galleys on the sea (south)
  for (let i = 0; i < 6; i++) { const r = rng(90 + i), g = new THREE.Group(); g.position.set(-200 + i * 120 + r() * 60, -1.2, 640 + r() * 220); g.rotation.y = .3 + r() * .4; world.add(g);
    const hull = Bx(g, 4, 2, 26, MS('#4A3020'), 0, .6, 0); Bx(g, 3.6, .3, 22, MS('#C8A060'), 0, 1.7, 0); Cy(g, .2, .25, 14, darkWood, 0, 8, 2, 6);
    const sail = mesh(g, new THREE.PlaneGeometry(9, 8), MS('#E8DCC0', { side: THREE.DoubleSide }), 0, 9, 2.3, false); sail.rotation.y = PI / 2;
    for (let k = 0; k < 10; k++) for (const sd of [-1, 1]) { const o = Cy(g, .05, .05, 5, darkWood, sd * 3.6, .4, -10 + k * 2.2, 4); o.rotation.z = sd * 1.1; } }
  // Italian villages (stone houses with terracotta roofs) + Roman camp
  const stoneM = PT.mat('stone_wall', { tint: '#E8DCC8' }), roofM = MS('#A8503A', { roughness: .8 });
  const VILL = []; const HOUSES = [];
  for (let v = 0; v < 7; v++) { const r = rng(300 + v), cx = v < 2 ? [165, 192][v] : 250 + r() * 380, cz = v < 2 ? [30, -25][v] : -120 + r() * 340; if (v >= 2 && Math.hypot(cx - WINTER[0], cz - WINTER[2]) < 260) continue; for (let k = 0; k < 6 + Math.floor(r() * 6); k++) { const x = cx + (r() - .5) * 46, z = cz + (r() - .5) * 46; if (Math.abs(z - 150) < 20) continue; const w = 5 + r() * 4, d = 4 + r() * 3, h = 3 + r() * 2.5, y = H(x, z), g = new THREE.Group(); g.position.set(x, y - .3, z); g.rotation.y = r() * TAU; world.add(g); HOUSES.push(g); g.userData.vill = v;
      const b = Bx(g, w, h, d, stoneM, 0, h / 2, 0); TXw(b, 2.2); const rf = mesh(g, new THREE.CylinderGeometry(.01, Math.hypot(w, d) * .55, 2, 4, 1), roofM, 0, h + 1, 0); rf.rotation.y = PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.45, 1, d / Math.hypot(w, d) * 1.45); VILL.push(new THREE.Vector3(x + w * .3, y + h + 2, z)); } }
  // Roman camp tents near the battlefield
  for (let i = 0; i < 18; i++) { const r = rng(500 + i), x = BATTLE[0] + 40 + (i % 6) * 7, z = BATTLE[2] - 30 + Math.floor(i / 6) * 8, y = H(x, z); const t = mesh(world, new THREE.ConeGeometry(2.2, 2.6, 4), MS('#E8DCC0', { roughness: .9 }), x, y + 1.3, z); t.rotation.y = PI / 4; }
  // battle standards (Carthage purple/gold, Rome red)
  const flagTex = (bg, fg, sym) => core.canvasTex(128, 192, (q, w, h) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.strokeStyle = fg; q.lineWidth = 8; q.strokeRect(6, 6, w - 12, h - 12); q.fillStyle = fg; q.font = 'bold 70px serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(sym, w / 2, h / 2); });
  const BANNERS = { carth: flagTex('#4A2A6A', '#E8C24A', '☾'), rome: flagTex('#9A2A22', '#E8C24A', 'SPQR') };
  function banner(kind) { const g = new THREE.Group(); Cy(g, .05, .05, 5.5, darkWood, 0, 2.75, 0, 6); const f = mesh(g, new THREE.PlaneGeometry(1.4, 2.1, 6, 1), new THREE.MeshStandardMaterial({ map: BANNERS[kind], side: THREE.DoubleSide, roughness: .9 }), .7, 4.3, 0, false); Bx(g, 1.6, .06, .06, darkWood, .7, 5.4, 0); g.userData.cloth = f; return g; }

  function update(t) { N.update(t); LS.update(t); WATERS.forEach((n, i) => n.offset.set(t * (i === 0 ? .0 : .004), t * (i === 0 ? .03 : .003))); }
  return { world, update, N, LS, H, TU, RAFTS, BOULDERS, ROCKG, halves, crack, FIRE, FLAMES, fireLight, AMPH, VILL, HOUSES, banner };
}
