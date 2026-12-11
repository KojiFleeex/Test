// ===== landscape.js — a living landscape around any set (S10 v6+) =====
// User (S10): "when the camera goes up over the city you only see green = nothing; every video needs landscape;
// everything is always on a flat plane". One call builds a non-flat world around the action area:
//   const LS = makeLandscape(THREE, core, N, { flat: [[x0, z0, x1, z1], ...], ... })
//   - terrain: flat where the sets are (flat rects, blended out over `blend` m), rolling prairie / hills elsewhere,
//     rising with distance into low moraine hills; optional marsh basin, river channel, lake shore (carved below water)
//   - water: marsh water + river (flat glossy planes) + animated lake (N.ocean)
//   - life: groves (N.trees on the terrain), farms (house, barn, fences, striped fields, haystacks), windmills,
//     distant ridges ring, extra cloud layers, birds; marsh reeds + cattails + dead snags + lily pads + mist
//   LS.y(x, z) = ground height, LS.update(t) = mist drift (N.update animates trees/water/clouds/birds).
// Deterministic (seeded) so every render worker builds the identical world.
const PI = Math.PI, TAU = PI * 2;
function rng(sd = 1) { return () => ((sd = (sd * 16807) % 2147483647) / 2147483647); }
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function makeLandscape(THREE, core, N, o = {}) {
  o = { size: 2200, seg: 190, center: [60, 0], flat: [], blend: 28, hillAmp: 9, farRise: 12, seed: 7,
    marsh: null,            // { x0, x1, z0, z1, water: -.12 }
    river: null,            // { z: f(x) centre line, w: half width, x0, x1, depth, water }
    lake: null,             // { x: shore x (lake toward +x), water: -.35, color }
    farms: 18, groves: 26, windmills: 4, ridges: true, ...o };
  const R = rng(o.seed * 7919 + 3), g = new THREE.Group(); g.name = 'landscape';
  const MF = (c, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .95, flatShading: true, ...x });
  const noInk = m => { m.userData.noOutline = true; return m; };
  const mesh = (p, geo, m, x = 0, y = 0, z = 0, sh = true) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = sh; p.add(k); return k; };
  // value noise
  const hsh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + o.seed * 74.7) * 43758.5453; return s - Math.floor(s); };
  const sm = x => x * x * (3 - 2 * x);
  const nz = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = sm(x - i), fz = sm(z - j); const a = hsh(i, j), b = hsh(i + 1, j), c = hsh(i, j + 1), d = hsh(i + 1, j + 1); return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; };
  const fbm = (x, z) => nz(x, z) * .6 + nz(x * 2.1 + 5, z * 2.1) * .28 + nz(x * 4.3 + 11, z * 4.3) * .12;
  // distance to the nearest flat rect (0 inside)
  const flatD = (x, z) => { let d = 1e9; for (const [x0, z0, x1, z1] of o.flat) { const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1); d = Math.min(d, Math.hypot(dx, dz)); } return o.flat.length ? d : 1e9; };
  function height(x, z) {
    if (o.heightFn) return o.heightFn(x, z, flatD(x, z));
    const fd = flatD(x, z), k = sstep(0, o.blend, fd);
    let h = (fbm(x * .011, z * .011) - .45) * o.hillAmp + (fbm(x * .045 + 3, z * .045) - .5) * 1.6 + sstep(120, 700, fd) * o.farRise * (.55 + .45 * fbm(x * .004 + 7, z * .004));
    h = Math.max(h, -1.2) * k;
    if (o.marsh) { const M = o.marsh; const dx = Math.max(M.x0 - x, 0, x - M.x1), dz = Math.max(M.z0 - z, 0, z - M.z1); const mk = 1 - sstep(0, M.blend ?? 90, Math.hypot(dx, dz));
      const mh = (M.depth ?? -.42) + fbm(x * .09, z * .09) * .62 + (fbm(x * .02 + 9, z * .02) - .5) * .5; h = h * (1 - mk) + mh * mk * (k > .02 ? 1 : .5); }
    if (o.river) { const Rv = o.river; if (x > Rv.x0 - 40 && x < Rv.x1 + 40) { const dz = Math.abs(z - Rv.z(x)), ex = sstep(Rv.x0 - 40, Rv.x0, x) * (1 - sstep(Rv.x1, Rv.x1 + 40, x));
      const rk = (1 - sstep(Rv.w * .6, Rv.w + 22, dz)) * ex; h = h * (1 - rk) + (-Rv.depth) * rk; } }
    if (o.lake) { const L = o.lake; const lk = sstep(L.x - 2, L.x + 26, x + (fbm(z * .01, 3) - .5) * 14); h = h * (1 - lk) + (-4.5) * lk; }
    return h;
  }
  // ---------------------------------------------------------------- terrain mesh (vertex colours by height/slope/zone)
  const G = new THREE.PlaneGeometry(o.size, o.size, o.seg, o.seg); G.rotateX(-PI / 2);
  const P = G.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + o.center[0], z = P.getZ(i) + o.center[1]; P.setXYZ(i, x, height(x, z), z); }
  let geo; if (o.triplanar) { G.computeVertexNormals(); geo = G.toNonIndexed(); } else { geo = G.toNonIndexed(); geo.computeVertexNormals(); }   // triplanar = realistic → smooth normals
  const pp = geo.attributes.position, nn = geo.attributes.normal, col = [];
  const C = c => new THREE.Color(c), PR = [C('#7E9A48'), C('#94A852'), C('#A8AE5E'), C('#6E8E42'), C('#B8A862')], MARSH = C('#5E7448'), MUD = C('#6A5A3E'), SAND = C('#D8C48E'), ROCK = C('#8A8270'), FAR = C('#7E9070');
  for (let t = 0; t < pp.count; t += 3) {   // one colour per face (flat, painterly patches)
    const x = (pp.getX(t) + pp.getX(t + 1) + pp.getX(t + 2)) / 3, y = (pp.getY(t) + pp.getY(t + 1) + pp.getY(t + 2)) / 3, z = (pp.getZ(t) + pp.getZ(t + 1) + pp.getZ(t + 2)) / 3, slope = 1 - nn.getY(t);
    let c = PR[Math.floor(fbm(x * .03 + 20, z * .03) * 5.0) % 5].clone();
    const fd = flatD(x, z); if (fd < 6) c.lerp(MUD, .55);
    if (o.marsh && x < o.marsh.x1 + 20 && x > o.marsh.x0 - 20 && z > o.marsh.z0 - 20 && z < o.marsh.z1 + 20) c.lerp(y < (o.marsh.water ?? -.12) + .1 ? MUD : MARSH, .7);
    if (o.lake && x > o.lake.x - 4 && y < 1.2) c.lerp(SAND, sstep(o.lake.x - 4, o.lake.x + 6, x));
    if (o.river && Math.abs(z - o.river.z(x)) < o.river.w + 9 && y < .6) c.lerp(MUD, .6);
    c.lerp(ROCK, Math.min(.5, slope * 2)); c.lerp(FAR, sstep(300, 900, fd) * .45);
    c.offsetHSL(0, 0, (hsh(Math.floor(x), Math.floor(z)) - .5) * .05);
    if (o.groundTex) { c.lerp(new THREE.Color('#A8B070'), .35); c.multiplyScalar(1.15); }
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const tm = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', flatShading: !o.groundTex, roughness: 1 });
  if (o.groundTex) { // real photo ground (grass/soil) tiled every ~5 m; planar UVs in metres
    const uv = geo.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / 5, pp.getZ(i) / 5); uv.needsUpdate = true;
    tm.map = o.groundTex.map; tm.normalMap = o.groundTex.normalMap; tm.roughnessMap = o.groundTex.roughnessMap; for (const k of ['map', 'normalMap', 'roughnessMap']) if (tm[k]) tm[k].repeat.set(1, 1); tm.normalScale = new THREE.Vector2(1, 1); tm.userData.noToon = true; geo.computeVertexNormals(); }
  if (o.triplanar) {   // S11: real mountains — triplanar photo grass / rock (steep) / snow (high), no stretching on cliffs
    const T = o.triplanar; tm.vertexColors = false; tm.map = null; tm.normalMap = null; tm.roughnessMap = null; tm.flatShading = false; tm.color.set('#ffffff'); tm.userData.noToon = true;
    tm.userData.uni = { tG: { value: T.grass }, tR: { value: T.rock }, tS: { value: T.snow }, sc: { value: new THREE.Vector3(...(T.scale || [6, 14, 9])) }, snowLine: { value: T.snowLine ?? 120 }, rockSlope: { value: T.rockSlope ?? .38 }, tint: { value: new THREE.Color(T.tint || '#ffffff') }, rtint: { value: new THREE.Color(T.rockTint || '#ffffff') } };
    tm.onBeforeCompile = sh => { Object.assign(sh.uniforms, tm.userData.uni);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; varying vec3 vWN; uniform sampler2D tG, tR, tS; uniform vec3 sc; uniform float snowLine, rockSlope; uniform vec3 tint; uniform vec3 rtint;
vec3 tri(sampler2D t, float s, vec3 bw) { return texture2D(t, vWP.zy / s).rgb * bw.x + texture2D(t, vWP.xz / s).rgb * bw.y + texture2D(t, vWP.xy / s).rgb * bw.z; }`)
      .replace('#include <map_fragment>', `{ vec3 n = normalize(vWN); vec3 bw = pow(abs(n), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  float macro = texture2D(tG, vWP.xz / 260.0).g; float slope = 1.0 - n.y;
  vec3 g = tri(tG, sc.x, bw) * mix(0.82, 1.18, macro * 1.6) * tint; vec3 r = mix(tri(tR, sc.y, bw), tri(tR, sc.y * 3.7, bw), 0.45) * rtint; vec3 sn = tri(tS, sc.z, bw) * 1.08;
  float rk = smoothstep(rockSlope, rockSlope + 0.18, slope + (macro - 0.4) * 0.15);
  float sk = smoothstep(snowLine - 12.0, snowLine + 12.0, vWP.y + (macro - 0.4) * 40.0) * (1.0 - smoothstep(0.62, 0.85, slope));
  vec3 c = mix(g, r, rk); c = mix(c, sn, sk); diffuseColor.rgb *= c; }`); };
    tm.customProgramCacheKey = () => 'tri3';
  }
  const terrain = noInk(new THREE.Mesh(geo, tm)); terrain.receiveShadow = true; g.add(terrain);
  const out = { group: g, y: height, terrain, update: () => {} };

  // ---------------------------------------------------------------- water
  const ripple = (() => { const N2 = 256, cv = document.createElement('canvas'); cv.width = cv.height = N2; const q = cv.getContext('2d'), im = q.createImageData(N2, N2), H = new Float32Array(N2 * N2);
    for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) { let h = 0; for (let k = 1; k <= 5; k++) h += Math.sin((x * (k * 1.7) + y * (6 - k) * .9) / N2 * TAU * 2 + k * 1.3) / k + Math.sin((y * k * 1.3 - x * .7 * k) / N2 * TAU * 3 + k) / (k * 1.6); H[y * N2 + x] = h; }
    for (let y = 0; y < N2; y++) for (let x = 0; x < N2; x++) { const dx = H[y * N2 + (x + 1) % N2] - H[y * N2 + (x + N2 - 1) % N2], dy = H[((y + 1) % N2) * N2 + x] - H[((y + N2 - 1) % N2) * N2 + x]; const nx = -dx * .35, ny = -dy * .35, nz = 1, l = Math.hypot(nx, ny, nz), i = (y * N2 + x) * 4;
      im.data[i] = (nx / l * .5 + .5) * 255; im.data[i + 1] = (ny / l * .5 + .5) * 255; im.data[i + 2] = (nz / l * .5 + .5) * 255; im.data[i + 3] = 255; }
    q.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const waters = [];
  const waterM = (c, r = .06, rep = 30) => { const n = ripple.clone(); n.needsUpdate = true; n.repeat.set(rep, rep); const m = noInk(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: .05, envMapIntensity: 1.6, normalMap: n, normalScale: new THREE.Vector2(.35, .35) })); m.userData.noToon = true; waters.push(n); return m; };
  if (o.marsh) { const M = o.marsh; const m = mesh(g, new THREE.PlaneGeometry(o.size, o.size), waterM(M.color || '#4E6E6A', .03, 240), o.center[0], M.water ?? -.12, o.center[1], false); /* one sheet everywhere: low ground floods naturally, no straight plane edge (sawtooth bug) */ m.rotation.x = -PI / 2; m.receiveShadow = false; out.marshWater = m; }
  if (o.river) { const Rv = o.river, pts = []; for (let x = Rv.x0 - 30; x <= Rv.x1 + 30; x += 6) pts.push([x, Rv.z(x)]);
    const shape = new THREE.Shape(); pts.forEach(([x, z], i) => i ? shape.lineTo(x, -(z - Rv.w - 2)) : shape.moveTo(x, -(z - Rv.w - 2))); pts.slice().reverse().forEach(([x, z]) => shape.lineTo(x, -(z + Rv.w + 2)));
    const rg = new THREE.ShapeGeometry(shape); rg.rotateX(-PI / 2); const m = mesh(g, rg, waterM(Rv.color || '#3E6478', .05, .12), 0, Rv.water ?? -.5, 0, false); m.receiveShadow = true; out.river = m; }
  if (o.lake) { const L = o.lake; out.lake = N.ocean(g, { size: 900, seg: 64, center: [L.x + 450, 0], y: L.water ?? -.35, color: L.color || '#3E86B0', deep: L.deep || '#1E4E7A', amp: .22 }); const lm = out.lake.mesh.material; lm.flatShading = false; lm.roughness = .07; lm.metalness = .05; lm.envMapIntensity = 1.5; const rn = ripple.clone(); rn.needsUpdate = true; rn.repeat.set(60, 60); lm.normalMap = rn; lm.normalScale = new THREE.Vector2(.4, .4); lm.userData.noToon = true; lm.needsUpdate = true; waters.push(rn); }

  // ---------------------------------------------------------------- distant ridges (atmospheric perspective)
  if (o.ridges) N.ridges(g, { center: o.center, haze: '#B8CCE0', arc: o.ridgeArc || (o.lake ? [.75, TAU - .75] : [0, TAU]), layers: [
    { r: 820, n: 40, h: [8, 16], w: 90, color: '#6E8A52', hazeK: .45 }, { r: 1000, n: 36, h: [10, 22], w: 120, color: '#6A8064', hazeK: .62 }, { r: 1180, n: 30, h: [14, 30], w: 160, color: '#7A8C90', hazeK: .78 }] });

  // ---------------------------------------------------------------- free spots on the prairie
  const free = (x, z, pad = 10) => flatD(x, z) > o.blend + pad && height(x, z) > .3 && !(o.lake && x > o.lake.x - 8) && !(o.river && Math.abs(z - o.river.z(x)) < o.river.w + 12) &&
    !(o.marsh && x > o.marsh.x0 - 25 && x < o.marsh.x1 + 25 && z > o.marsh.z0 - 25 && z < o.marsh.z1 + 25);
  const spot = (rr, near = 90, far = 620, pad = 12) => { for (let k = 0; k < 60; k++) { const a = rr() * TAU, d = near + rr() * (far - near), x = o.center[0] + Math.cos(a) * d * 1.2, z = o.center[1] + Math.sin(a) * d; if (free(x, z, pad)) return [x, z]; } return null; };
  // groves
  for (let i = 0; i < o.groves; i++) { const rr = rng(500 + i), s = spot(rr, 70, 560, 6); if (!s) continue; const n = 5 + Math.floor(rr() * 14), rad = 8 + rr() * 22;
    N.trees(g, { n, area: [s[0] - rad, s[1] - rad, s[0] + rad, s[1] + rad], h: [5, 11], kind: rr() < .3 ? 'pine' : 'round', colors: ['#4E7A3A', '#5E8A44', '#3E6A36', '#6E8E48', '#7A8A40'], exclude: (x, z) => !free(x, z, 0), y: height }); }
  // farms: house + barn + fence + striped fields + haystacks
  const wood = MF('#7A6450'), red = MF('#6E5644'), white = MF('#B8AE9C'), roof = MF('#4A4440'), hay = MF('#C8AE70');
  const fieldCols = ['#C8B058', '#A8B858', '#8AA048', '#B89A50', '#D0C070', '#7E9A44'];
  for (let i = 0; i < o.farms; i++) { const rr = rng(700 + i), s = spot(rr, 80, 520, 30); if (!s) continue; const [fx, fz] = s, y = height(fx, fz), f = new THREE.Group(); f.position.set(fx, y, fz); f.rotation.y = rr() * TAU; g.add(f);
    // fields: long strips laid on the terrain (thin boxes) with crop rows
    for (let k = 0; k < 3; k++) { const w = 26 + rr() * 30, d = 12 + rr() * 10, ox = -10 + k * 0, oz = 14 + k * (d + 1.5); const fm = MF(fieldCols[Math.floor(rr() * fieldCols.length)]); const fld = mesh(f, new THREE.BoxGeometry(w, .25, d), fm, ox + w / 2 - 12, .02, oz, false); fld.receiveShadow = true; noInk(fld);
      for (let r = 0; r < d / 1.6; r++) noInk(mesh(f, new THREE.BoxGeometry(w - 1, .12, .25), MF(new THREE.Color(fm.color).offsetHSL(0, 0, -.07).getStyle()), ox + w / 2 - 12, .18, oz - d / 2 + .8 + r * 1.6, false)); }
    const house = new THREE.Group(); f.add(house); mesh(house, new THREE.BoxGeometry(7, 4, 6), rr() < .5 ? white : wood, 0, 2, 0); const rf = mesh(house, new THREE.ConeGeometry(5.6, 2.6, 4), roof, 0, 5.3, 0); rf.rotation.y = PI / 4; rf.scale.z = .8;
    mesh(house, new THREE.BoxGeometry(.7, 2, .7), MF('#8A5A44'), 1.6, 6, 0);
    const barn = new THREE.Group(); barn.position.set(-13, 0, -2); f.add(barn); mesh(barn, new THREE.BoxGeometry(9, 6, 12), red, 0, 3, 0); const br = mesh(barn, new THREE.CylinderGeometry(.01, 6.8, 4, 4, 1), roof, 0, 7.9, 0); br.rotation.y = PI / 4; br.scale.set(1, 1, 1.25);
    mesh(barn, new THREE.BoxGeometry(3, 3.6, .1), white, 0, 1.8, 6.05);
    for (let k = 0; k < 4; k++) { const h = mesh(f, new THREE.CylinderGeometry(1.1, 1.4, 1.8, 7), hay, 8 + rr() * 14, .8, 18 + rr() * 14); h.rotation.y = rr() * 3; }
    for (let k = 0; k < 16; k++) mesh(f, new THREE.CylinderGeometry(.08, .08, 1.3, 5), wood, -14 + k * 3, .65, 9);
    noInk(mesh(f, new THREE.BoxGeometry(48, .08, .08), wood, 8, 1.1, 9)); }
  // windmills on the prairie (slow turning)
  const mills = []; for (let i = 0; i < o.windmills; i++) { const rr = rng(800 + i), s = spot(rr, 110, 420, 16); if (!s) continue; const m = new THREE.Group(); m.position.set(s[0], height(s[0], s[1]), s[1]); g.add(m);
    mesh(m, new THREE.CylinderGeometry(1.2, 2.4, 10, 8), white, 0, 5, 0); const cap = mesh(m, new THREE.ConeGeometry(1.8, 2.2, 8), roof, 0, 11.1, 0);
    const hub = new THREE.Group(); hub.position.set(0, 10, 1.7); m.add(hub); for (let k = 0; k < 4; k++) { const b = mesh(hub, new THREE.BoxGeometry(.6, 7, .12), wood, 0, 3.5, 0); const piv = new THREE.Group(); piv.rotation.z = k * PI / 2; piv.add(b); hub.add(piv); }
    m.rotation.y = rr() * TAU; mills.push(hub); }
  // ---------------------------------------------------------------- marsh life: reeds clumps, cattails, snags, lily pads, mist
  const mist = [];
  if (o.marsh) { const M = o.marsh, wl = M.water ?? -.12;
    const clump = (x, z) => fbm(x * .07 + 31, z * .07) > (M.clumpK ?? .44);
    N.reeds(g, { area: [M.x0, M.z0, M.x1, M.z1], n: M.reeds ?? 5200, h: [1.3, 2.6], colors: ['#8A9A4A', '#A8A45A', '#6E8A3E', '#9A8A4A', '#B8A860'], exclude: (x, z) => { const y = height(x, z); return y < wl - .25 || y > .55 || !clump(x, z) || (M.exclude && M.exclude(x, z)); }, y: (x, z) => Math.max(height(x, z), wl) });
    N.grass(g, { area: [M.x0 - 20, M.z0 - 20, M.x1 + 20, M.z1 + 20], n: 4000, colors: ['#7E9A48', '#94A852', '#6E8A3E'], exclude: (x, z) => height(x, z) < wl + .05 || (M.exclude && M.exclude(x, z)), y: height });
    // cattails: thin stalk + brown head (instanced)
    const ct = []; const rr = rng(901); for (let i = 0; i < 900; i++) { const x = M.x0 + rr() * (M.x1 - M.x0), z = M.z0 + rr() * (M.z1 - M.z0), y = height(x, z); if (y < wl - .2 || y > .3 || !clump(x + 3, z) || (M.exclude && M.exclude(x, z))) continue; ct.push([x, Math.max(y, wl), z, 1.4 + rr() * .9, (rr() - .5) * .25]); }
    const stalk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .025, 1, 4).translate(0, .5, 0), MF('#6E8A3E'), ct.length), head = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .06, .32, 6), MF('#6A4428'), ct.length);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    ct.forEach(([x, y, z, h, tl], i) => { q.setFromEuler(new THREE.Euler(tl, 0, tl * .7)); mm.compose(pv.set(x, y, z), q, sc.set(1, h, 1)); stalk.setMatrixAt(i, mm); const tip = new THREE.Vector3(0, h - .25, 0).applyQuaternion(q); mm.compose(pv.set(x + tip.x, y + tip.y, z + tip.z), q, sc.set(1, 1, 1)); head.setMatrixAt(i, mm); });
    noInk(stalk); noInk(head); stalk.castShadow = true; g.add(stalk); g.add(head);
    // dead snags (grey, branched)
    const snagM = MF('#8E887C'); for (let i = 0; i < (M.snags ?? 26); i++) { const r2 = rng(950 + i), x = M.x0 + r2() * (M.x1 - M.x0), z = M.z0 + r2() * (M.z1 - M.z0); if (M.exclude && M.exclude(x, z)) continue; const sg = new THREE.Group(); sg.position.set(x, Math.max(height(x, z), wl), z); g.add(sg);
      const h = 4 + r2() * 6; const tr = mesh(sg, new THREE.CylinderGeometry(.12, .3, h, 5), snagM, 0, h / 2, 0); tr.rotation.z = (r2() - .5) * .2;
      for (let k = 0; k < 3; k++) { const b = mesh(sg, new THREE.CylinderGeometry(.05, .1, 2 + r2() * 2, 4), snagM, 0, h * (.5 + k * .15), 0); b.rotation.z = (r2() < .5 ? 1 : -1) * (.7 + r2() * .5); b.rotation.y = r2() * 3; b.position.x += Math.sin(b.rotation.z) * -1; } }
    // lily pads on open water
    const lp = []; const r3 = rng(977); for (let i = 0; i < 700; i++) { const x = M.x0 + r3() * (M.x1 - M.x0), z = M.z0 + r3() * (M.z1 - M.z0); if (height(x, z) > wl - .08 || (M.exclude && M.exclude(x, z))) continue; lp.push([x, wl + .015, z]); }
    const pad = new THREE.InstancedMesh(new THREE.CircleGeometry(.45, 9, .3, TAU - .6).rotateX(-PI / 2), MF('#5E8A3E'), lp.length); lp.forEach(([x, y, z], i) => { mm.compose(pv.set(x, y, z), q.setFromEuler(new THREE.Euler(0, (i * 2.3) % TAU, 0)), sc.setScalar(.7 + (i % 5) * .15)); pad.setMatrixAt(i, mm); }); noInk(pad); g.add(pad);
    // low mist banks (soft sprites, slow drift)
    const mt = core.canvasTex(256, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const mm2 = new THREE.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, opacity: .35, fog: true, color: '#F2F4EC' });
    for (let i = 0; i < 0; i++) { const r4 = rng(990 + i); const s = new THREE.Sprite(mm2); const x = M.x0 + r4() * (M.x1 - M.x0), z = M.z0 + r4() * (M.z1 - M.z0); if (M.exclude && M.exclude(x, z)) continue; s.position.set(x, wl + .9 + r4() * .8, z); s.scale.set(26 + r4() * 20, 4 + r4() * 3, 1); s.userData.noOutline = true; s.userData.x0 = x; s.userData.ph = r4() * TAU; g.add(s); mist.push(s); } }
  out.update = t => { waters.forEach((n, i) => { n.offset.set(t * .01 * (i + 1), t * .006); }); mills.forEach((h, i) => h.rotation.z = t * (.6 + i * .1)); mist.forEach(s => s.position.x = s.userData.x0 + 2.5 * Math.sin(t * .15 + s.userData.ph)); };
  out.free = free; out.flatD = flatD;
  return out;
}
