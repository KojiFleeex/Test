// copperworld.js - the WHOLE board of "Why Old Ships Wore Copper Pants" (HMS Alarm 1761, copper sheathing) as one outdoor diorama.
// Obeys stories/copper_layout.js (BOARD, R regions, ALARM/OLDSHIP pose windows, FRIGATE size, SPOT, PILE). England (cool, grey)
// on the left -> Caribbean (warm, turquoise) on the right, fleet + Saintes battle on the back water.
//   const W = buildCopperWorld(scene, look, { renderer, w, h });   // once, in story.build
//   W.update(f, t, camera)                                          // every frame (pure function of voice frame f; t = f / 30)
// Handles: world, water, heightAt(x, z), ter, od (outdoor), tt (tabletop), alarm + oldShip (frigate groups), slings, fleet,
// saintes, boxes {region: Box3}, forgeLight. Pure pose functions (module level): alarmAt(f), oldShipAt(f), saintesAt(f).
// frigate(opts) = HMS Alarm style 32-gun frigate. bow = local +Z, yaw = rotation.y = atan2(dx, dz). Every random value is seeded.
import * as THREE from "three";
import * as P from "./props.js";
import { Kit } from "./buildings1919.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { BOARD, WATER_Y, DOCK_Y, R as REG, SPOT, FRIGATE, ALARM, OLDSHIP, PILE, HERO, END } from "./stories/copper_layout.js";

const PI = Math.PI, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (k) => { k = cl(k); return k * k * k * (k * (6 * k - 15) + 10); };
const hash = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(a, b, su), lerp(c, d, su), sv); }
const fbm = (x, z) => 0.55 * vnoise(x, z) + 0.3 * vnoise(x * 2.1 + 5.2, z * 2.1 - 1.3) + 0.15 * vnoise(x * 4.3 - 2.7, z * 4.3 + 8.1);
const C = (h) => new THREE.Color(h);
function segD(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); }
function polyD(pts, x, z) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segD(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return d; }
const trap = (k, a = 0.2) => { k = cl(k); const v = 1 / (1 - a); if (k < a) return v * k * k / (2 * a); if (k > 1 - a) return 1 - v * (1 - k) * (1 - k) / (2 * a); return v * (k - a / 2); };
const mkCurve = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, "centripetal"); c.arcLengthDivisions = 400; c.updateArcLengths(); return c; };

// =====================================================================================================================
// LAND / WATER SHAPE (pure; used by terrain, water, heightAt and the ship paths)
const VOY = mkCurve(ALARM.voyage.path);
const VOYPTS = Array.from({ length: 61 }, (_, i) => { const p = VOY.getPointAt(i / 60); return [p.x, p.z]; });
// dry dock (stone pit): floor rect + 4 stepped altars on the long sides and the head; the +X end is closed by a caisson gate
const DK = { x0: -45.6, x1: -16.4, z0: 22.4, z1: 41.6, fx0: -42.1, fx1: -17.6, fz0: 25.9, fz1: 38.1, n: 4 };
const DK_STEP = (DK.fz0 - DK.z0) / DK.n, DK_RISE = -DOCK_Y / DK.n;
const beachZ = (x) => 37.6 + 0.9 * Math.sin(x * 0.19 + 0.4) + 0.5 * Math.sin(x * 0.47 + 2.0);
const headZ = (x) => 22.6 + 7.8 * ((x - 20) / 6) ** 2;
const shoreR = (x) => (x < 14 ? 50 : x < 26 ? headZ(x) : lerp(headZ(26), beachZ(x), sm(26, 31.5, x)));
const leftEdge = (z) => lerp(-20.5, -14, sm(17, 21, z));
/** + land / - water (approximate distance to the shore) */
function landD(x, z) { return Math.max(leftEdge(z) - x, (z - shoreR(x)) * (x >= 14 && x < 26 ? 0.55 : 1)); }
const natural = (x, z) => x >= 14 && z > 12;          // beach + headland shores are natural; everything left is a stone quay wall
const inPit = (x, z, pad = 0) => x > DK.x0 - pad && x < DK.x1 + pad && z > DK.z0 - pad && z < DK.z1 + pad;
const ISLETS = [[SPOT.fleetSign[0], SPOT.fleetSign[1] - 0.2, 2.0], [SPOT.saintesSign[0], SPOT.saintesSign[1] - 0.2, 1.8]];
/** dock pit surface (floor or altar step), pure */
function dockY(x, z) {
  const dz = Math.min(z - DK.z0, DK.z1 - z), dx = x - DK.x0;
  const k = Math.min(Math.floor(dz / DK_STEP), Math.floor(dx / DK_STEP));   // 0 = outermost (rim) step
  if (x > DK.fx1) return z > DK.fz0 && z < DK.fz1 ? DOCK_Y : 0;              // gate end: floor up to the caisson
  return k >= DK.n ? DOCK_Y : -DK_RISE * (k + 1) + 0;                           // step k top
}
function trench(x, z) { return -2.7 + 2.1 * sm(2.4, 5.5, polyD(VOYPTS, x, z)); }
function seabed(x, z, d) {
  if (x > -14.2 && x < 14.2 && z > 20.5 && z < 50.2) return -3.3;                 // dredged hoist basin
  if (natural(x, z)) return Math.min(-0.62 - Math.min(2.3, d * 0.16 + d * d * 0.004), trench(x, z));
  return Math.min(-1.6 - Math.min(1.7, d * 0.35), z > 8 ? trench(x, z) : 0);
}
function terrainH(x, z) {
  const L = landD(x, z);
  if (L < 0) return seabed(x, z, -L);
  if (!natural(x, z)) return 0;
  // beach / headland: sand rises out of the water, small dunes, a rocky knoll on the headland, a low tropical rise at the back
  let h = -0.62 + 0.62 * sm(0, 2.8, L) + sm(1.5, 5, L) * 0.22 * (fbm(x * 0.18, z * 0.18) - 0.35);
  h += 1.25 * Math.exp(-((x - 20.5) ** 2) / 10 - ((z - 29.5) ** 2) / 14) + 0.6 * Math.exp(-((x - 17) ** 2) / 16 - ((z - 41) ** 2) / 30);
  h += 0.9 * sm(53, 61, z) * sm(26, 40, x);
  return h;
}
/** where a piece stands: dock floor / altar steps / quay / yard / beach / islet; water = WATER_Y */
export function surfaceAt(x, z) {
  if (inPit(x, z)) return dockY(x, z);
  for (const [ix, iz, r] of ISLETS) if (Math.hypot(x - ix, z - iz) < r * 0.75) return 0.32;
  return Math.max(terrainH(x, z), WATER_Y);
}

// =====================================================================================================================
// FRIGATE HULL SHAPE (pure; shared by the hull mesh, the copper plates, fouling, slings, shores, the fleet models)
const HL = FRIGATE.L, HB = FRIGATE.beam, KEEL = 0.12, HD = FRIGATE.draft - KEEL, DY = FRIGATE.deckY, EXP = 0.62;
function ring(s) {
  const taper = s > 0.55 ? Math.pow(Math.max(0, Math.cos(((s - 0.55) / 0.45) * PI / 2)), 0.62) : s < 0.1 ? 0.8 + 0.2 * sm(0, 0.1, s) : 1;
  return { hw: (HB / 2) * Math.max(0.03, taper), top: 1.98 + 0.42 * (2 * s - 1) ** 2, dep: HD * (1 - 0.62 * sm(0.7, 1, s)), z: -HL / 2 + s * HL };
}
const runK = (s) => 0.07 + 0.93 * sm(0, 0.26, s);
/** hull surface point: s 0 (transom) .. 1 (stem), a 0 (rail, +X side) .. 0.5 (keel) .. 1 (rail, -X side) */
export function hullP(s, a, o = [0, 0, 0]) {
  const r = ring(cl(s)), th = cl(a) * PI, sa = Math.sin(th), y = r.top - (r.top + r.dep) * Math.pow(sa, EXP);
  let x = r.hw * Math.cos(th) * (1 + 0.08 * sa);
  if (y < 0) x *= lerp(1, runK(cl(s)), Math.min(1, -y / r.dep));
  o[0] = x; o[1] = y; o[2] = r.z; return o;
}
const aAtY = (s, y) => { const r = ring(cl(s)); return Math.asin(Math.pow(cl((r.top - y) / (r.top + r.dep)), 1 / EXP)) / PI; };   // +X side, a in [0, .5]
const hullXAtY = (s, y) => hullP(s, aAtY(s, y))[0];
const _ha = [0, 0, 0], _hb = [0, 0, 0], _hc = [0, 0, 0], _hd = [0, 0, 0];
function hullN(s, a, out = V()) {
  const e = 1.5e-3; hullP(s + e, a, _ha); hullP(s - e, a, _hb); hullP(s, a + e, _hc); hullP(s, a - e, _hd);
  const ds = V(_ha[0] - _hb[0], _ha[1] - _hb[1], _ha[2] - _hb[2]), da = V(_hc[0] - _hd[0], _hc[1] - _hd[1], _hc[2] - _hd[2]);
  out.crossVectors(ds, da).normalize(); hullP(s, a, _ha); if (out.x * _ha[0] + out.y * (_ha[1] - 0.3) < 0) out.negate(); return out;
}
const CU_TOP = 0.15;   // copper from the keel up to the waterline + 0.15
/** arc-length table from the keel (v 0) up to the copper top (v 1) on the +X side, cached per s */
const _arc = new Map();
function aOfV(s, v) {
  const key = Math.round(s * 4000); let t = _arc.get(key);
  if (!t) { const n = 48, a1 = aAtY(s, CU_TOP), A = new Float32Array(n + 1), Ls = new Float32Array(n + 1); let acc = 0, prev = hullP(s, 0.5, [0, 0, 0]);
    for (let i = 0; i <= n; i++) { const a = lerp(0.5, a1, i / n), p = hullP(s, a, [0, 0, 0]); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; A[i] = a; Ls[i] = acc; }
    t = { A, Ls, L: acc }; _arc.set(key, t); }
  const target = cl(v) * t.L; let i = 1; while (i < t.Ls.length - 1 && t.Ls[i] < target) i++;
  const k = (target - t.Ls[i - 1]) / Math.max(1e-6, t.Ls[i] - t.Ls[i - 1]); return { a: lerp(t.A[i - 1], t.A[i], cl(k)), girth: t.L };
}
/** hull surface strip between a0(s) and a1(s) (functions), N along s, M across. outward winding. colFn(x, y, z) -> THREE.Color|null */
function hullSurface(N, M, a0, a1, colFn = null, s0 = 0, s1 = 1) {
  const pos = [], col = [], uv = [], idx = [], p = [0, 0, 0];
  for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N), A0 = a0(s), A1 = a1(s);
    for (let j = 0; j <= M; j++) { const a = lerp(A0, A1, j / M); hullP(s, a, p); pos.push(p[0], p[1], p[2]); uv.push(s, a);
      if (colFn) { const c = colFn(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); }
      if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (colFn) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// =====================================================================================================================
// MERGE BAG (copied from iceworld.js: own flat-colour materials, merged per material key)
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _n = V(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const BMAT = {};
const objWood = (zAlong, key) => {   // procedural planks in OBJECT space (decks of moving ships)
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOW = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOW; float wh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nfloat wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }")
      .replace("#include <color_fragment>", "#include <color_fragment>\n { vec2 p = " + (zAlong ? "vOW.zx" : "vOW.xz") + "; float row = floor(p.y / 0.2); float sx = p.x + wh(vec2(row, 3.0)) * 3.0; float g = wn(vec2(p.x * 1.2, p.y * 30.0)) * 0.6 + wn(vec2(p.x * 4.0, p.y * 70.0)) * 0.4;\n" +
        "   float seam = 1.0 - smoothstep(0.004, 0.012, abs(fract(p.y / 0.2) - 0.5) * 0.2 - 0.088); float butt = 1.0 - smoothstep(0.006, 0.016, abs(fract(sx / 2.6) - 0.5) * 2.6 - 1.28);\n" +
        "   diffuseColor.rgb *= (0.82 + 0.26 * g) * (1.0 - 0.38 * max(seam, butt)) * (0.92 + 0.12 * wh(vec2(row, floor(sx / 2.6)))); }"); };
  m.customProgramCacheKey = () => key; return m;
};
const bmat = (k) => BMAT[k] || (BMAT[k] = ({
  paint: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
  paintD: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }),
  matte: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }),
  gloss: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }),
  leaf: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }),
  cloth: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }),
  metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.6 }),
  gild: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.55, emissive: C("#4a3208"), emissiveIntensity: 0.45 }),
  rust: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.25 }),
  copper: () => cuStatic(0.34), copperR: () => cuStatic(0.46),
  glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.35 }),
  lit: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: C("#ffb85a"), emissiveIntensity: 0.6 }),
  coal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: C("#ff5a14"), emissiveIntensity: 1.6 }),
  thatch: () => thatchMat(),
  plank: () => plankMat(false), plankZ: () => plankMat(true), deck: () => objWood(true, "cwDeck"),
  water: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1 }),
})[k]());
/** wood with procedural grain + knots (world space; zAlong = planks run along Z) */
function plankMat(zAlong) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWW; float wh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n" +
      "float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }")
      .replace("#include <color_fragment>", "#include <color_fragment>\n  { vec2 p = " + (zAlong ? "vWW.zx" : "vWW.xz") + "; float g = wn(vec2(p.x * 0.7, p.y * 26.0)) * 0.6 + wn(vec2(p.x * 2.5, p.y * 70.0)) * 0.4;\n" +
        "    float ring = sin(p.y * 40.0 + wn(p * vec2(0.8, 6.0)) * 6.0) * 0.5 + 0.5; float knot = smoothstep(0.93, 0.99, wn(p * vec2(1.6, 9.0)));\n" +
        "    diffuseColor.rgb *= (0.8 + 0.3 * g) * (0.94 + 0.08 * ring) * (1.0 - 0.35 * knot); }"); };
  m.customProgramCacheKey = () => "cwPlank" + zAlong; return m;
}
function thatchMat() {   // straw: streaky along the slope (object Y), world-space noise
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWT;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWT = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWT; float th(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }")
      .replace("#include <color_fragment>", "#include <color_fragment>\n { float a = atan(vWT.z, vWT.x); float st = th(vec2(floor((vWT.x + vWT.z) * 9.0), floor(vWT.y * 2.5))); float rowl = smoothstep(0.0, 0.12, fract(vWT.y * 2.2));\n   diffuseColor.rgb *= (0.78 + 0.32 * st) * (0.8 + 0.2 * rowl); }"); };
  m.customProgramCacheKey = () => "cwThatch"; return m;
}
/** static copper (plate stack, sheets, mini-fleet bottoms): metal that stays warm-bright under the outdoor grade (CM-15) */
function cuStatic(r) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.82, roughness: r, envMapIntensity: 1.3 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.18;")
    .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n radiance = mix(radiance, vec3(dot(radiance, vec3(0.299, 0.587, 0.114))) * vec3(1.18, 1.02, 0.86), 0.8);\n#endif"); };
  m.customProgramCacheKey = () => "cwCuS"; return m;
}
class Bag {
  constructor() { this.B = new Map(); this.F = new THREE.Matrix4(); this.st = []; }
  push(m) { this.st.push(this.F.clone()); this.F.multiply(m); return this; }
  pop() { this.F = this.st.pop(); return this; }
  add(k, geo, local, col) {
    let b = this.B.get(k); if (!b) this.B.set(k, b = { p: [], n: [], u: [], c: [], i: [], v: 0 });
    const m = _m.multiplyMatrices(this.F, local); _nm.getNormalMatrix(m);
    const Pa = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, base = b.v;
    if (col == null) _c.setRGB(1, 1, 1); else if (col.isColor) _c.copy(col); else _c.set(col);
    const vc = geo.attributes.color;
    for (let j = 0; j < Pa.count; j++) {
      _v.fromBufferAttribute(Pa, j).applyMatrix4(m); _n.fromBufferAttribute(N, j).applyMatrix3(_nm).normalize();
      b.p.push(_v.x, _v.y, _v.z); b.n.push(_n.x, _n.y, _n.z); b.u.push(U ? U.getX(j) : 0, U ? U.getY(j) : 0);
      if (vc) b.c.push(_c.r * vc.getX(j), _c.g * vc.getY(j), _c.b * vc.getZ(j)); else b.c.push(_c.r, _c.g, _c.b);
    }
    if (geo.index) { const I = geo.index.array; for (let j = 0; j < I.length; j++) b.i.push(I[j] + base); } else for (let j = 0; j < Pa.count; j++) b.i.push(j + base);
    b.v += Pa.count; return this;
  }
  geo(k, geo, x, y, z, col, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _l.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); return this.add(k, geo, _l, col); }
  box(k, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0, r) { if (w <= 0 || h <= 0 || d <= 0) return this; return this.geo(k, P.rbox(w, h, d, r ?? Math.min(w, h, d) * 0.18), x, y, z, col, rx, ry, rz); }
  cyl(k, rt, rb, h, seg, x, y, z, col, rx = 0, ry = 0, rz = 0) { return this.geo(k, GC(`cy${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), x, y, z, col, rx, ry, rz); }
  rod(k, a, b, r, col, seg = 6) { const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this; _q.setFromUnitVectors(V(0, 1, 0), d.normalize());
    _l.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, L, 1)); return this.add(k, GC(`rod${r},${seg}`, () => new THREE.CylinderGeometry(r, r, 1, seg)), _l, col); }
  build(parent, { cast = true } = {}) {
    const out = [];
    for (const [k, b] of this.B) { if (!b.v) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.v > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, bmat(k)); me.castShadow = cast && !["glass", "lit", "coal", "water"].includes(k); me.receiveShadow = true; me.name = "cw_" + k; parent.add(me); out.push(me); }
    this.B.clear(); return out;
  }
}
const _GC = new Map(); const GC = (k, f) => { let g = _GC.get(k); if (!g) _GC.set(k, g = f()); return g; };
const TRS = (x, y, z, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
const at = (kits, x, y, z, ry, fn) => { const M4 = TRS(x, y, z, ry); for (const k of kits) k.push(M4); fn(); for (const k of kits) k.pop(); };
const toWorld = (x, z, ry, lx, ly, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), ly, z - lx * Math.sin(ry) + lz * Math.cos(ry)];

// ---------------------------------------------------------------- shared geometry
const lumpGeo = (seed, det = 2) => GC("lump" + seed + "," + det, () => { const g0 = new THREE.IcosahedronGeometry(1, det); g0.deleteAttribute("normal"); g0.deleteAttribute("uv"); const g = mergeVertices(g0), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { _v.fromBufferAttribute(pa, i); const k = 1 + 0.16 * (vnoise(_v.x * 2.2 + seed, _v.z * 2.2 - seed) - 0.5) + 0.1 * (vnoise(_v.y * 3 + seed * 2, _v.x * 3) - 0.5); pa.setXYZ(i, _v.x * k, _v.y * k, _v.z * k); }
  g.computeVertexNormals(); return g; });
const triPrism = (w, h) => GC(`tri${w},${h}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); g.translate(0, 0, -0.1); return g; });
const CONE = (seg = 8) => GC("cone" + seg, () => new THREE.ConeGeometry(1, 1, seg));
const SPH = () => GC("sph", () => new THREE.SphereGeometry(1, 12, 9));
const leafGeo = GC("leaf", () => { const n = 14, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, wd = 0.26 * Math.pow(Math.sin(PI * Math.min(1, u * 1.08)), 0.6) * (i % 2 ? 1 : 0.6), y = -0.42 * u * u, x = u;
    pos.push(x, y + 0.05 * (1 - u), -wd, x, y + 0.06, 0, x, y + 0.05 * (1 - u), wd); if (i < n) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); return g; });
function tubeGeo(pts, r, seg = 6) { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); return new THREE.TubeGeometry(c, Math.max(4, pts.length * 3), r, seg, false); }

// ---------------------------------------------------------------- canvas textures (name boards, flags, sail cloth)
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function signMesh(text, w, h, { bg = "#efe2c2", fg = "#2a1d12", border = "#5a3a1e", font = "Georgia, serif", weight = "bold" } = {}) {
  const tex = canvasTex(1024, Math.round(1024 * h / w), (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); const R = P.rng(text.length); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(80,50,20,${0.03 + R() * 0.05})`; x.fillRect(0, R() * H, W, 1 + R() * 3); }
    x.strokeStyle = border; x.lineWidth = H * 0.07; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; let fs = H * 0.58; x.font = `${weight} ${fs}px ${font}`;
    while (x.measureText(text).width > W * 0.84 && fs > 8) { fs *= 0.93; x.font = `${weight} ${fs}px ${font}`; } x.fillText(text, W / 2, H * 0.53); });
  const g = new THREE.Group(); g.add(new THREE.Mesh(P.rbox(w + 0.12, h + 0.12, 0.1, 0.04), P.M(border, 0.8)));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); face.position.z = 0.056; g.add(face);
  return g;
}
const unionCanton = (x, W, H) => {   // pre-1801 Union flag (St George + St Andrew), drawn into [0,W]x[0,H]
  x.fillStyle = "#23336b"; x.fillRect(0, 0, W, H); x.strokeStyle = "#f4efe4"; x.lineWidth = H * 0.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, H); x.moveTo(W, 0); x.lineTo(0, H); x.stroke();
  x.lineWidth = H * 0.32; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke();
  x.strokeStyle = "#c22a2a"; x.lineWidth = H * 0.18; x.stroke(); };
const FLAGS = {
  red: (x, W, H) => { x.fillStyle = "#b8282a"; x.fillRect(0, 0, W, H); x.save(); unionCanton(x, W * 0.48, H * 0.5); x.restore(); },
  union: (x, W, H) => unionCanton(x, W, H),
  white: (x, W, H) => { x.fillStyle = "#f4f1e8"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(200,170,90,0.35)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(W * (0.15 + (i % 3) * 0.33), H * (0.2 + Math.floor(i / 3) * 0.3), H * 0.05, 0, 7); x.fill(); } },
  pen: (x, W, H) => { x.fillStyle = "#c02a2a"; x.fillRect(0, 0, W, H); x.fillStyle = "#f4efe4"; x.fillRect(0, 0, W * 0.12, H); },
};
const sailTex = () => GC("sailTex", () => canvasTex(256, 256, (x, W, H) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { x.fillStyle = "rgba(120,100,70,0.13)"; x.fillRect(i * W / 10, 0, 2, H); }
  for (let i = 0; i < 4; i++) { x.fillStyle = "rgba(120,100,70,0.1)"; x.fillRect(0, (i + 0.5) * H / 4, W, 1); }
  const R = P.rng(4); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(110,90,60,${R() * 0.04})`; x.fillRect(R() * W, R() * H, 3, 3); } }));
/** waving flag (pure: animate(t)). Hoist edge at x = 0, flies toward +X. */
function makeFlag(kind, w = 1.4, h = 0.9) {
  const geo = new THREE.PlaneGeometry(w, h, 12, 4); geo.translate(w / 2, 0, 0);
  const pa = geo.attributes.position, base = Float32Array.from(pa.array);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: GC("flagtex" + kind, () => canvasTex(256, 160, FLAGS[kind])), roughness: 0.85, side: THREE.DoubleSide }));
  const ph = hash(kind.length, w * 10) * 6;
  m.userData.animate = (t) => { for (let i = 0; i < pa.count; i++) { const x = base[i * 3], u = x / w; pa.setZ(i, (0.16 * Math.sin(u * 5.5 - t * 6.5 + ph) + 0.05 * Math.sin(u * 11 - t * 9.7 + ph)) * u * w * 0.6); pa.setY(i, base[i * 3 + 1] - 0.08 * u * u * w * 0.3); }
    pa.needsUpdate = true; geo.computeVertexNormals(); };
  m.castShadow = true; return m;
}
function flagPole(kind, height = 5, fw = 1.5) {
  const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, height, 8), P.M("#efe9dc", 0.5)); pole.position.y = height / 2; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), P.M("#d8a640", 0.3, 0.6)); ball.position.y = height + 0.08; g.add(ball);
  const fl = makeFlag(kind, fw, fw * 0.62); fl.position.set(0.06, height - fw * 0.36, 0); g.add(fl); g.userData.flag = fl; return g;
}

// =====================================================================================================================
// VEGETATION + SMALL PROPS (write into bags)
function broadleaf(B, x, y, z, s, R, cols = ["#4f7f3c", "#5a8a42", "#46743a"]) {
  B.cyl("matte", 0.12 * s, 0.2 * s, 2.2 * s, 7, x, y + 1.1 * s, z, "#6b5038");
  const n = 4 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const a = R() * 6.28, rr = k ? 0.6 * s * R() + 0.4 * s : 0, sc = (0.9 + R() * 0.6) * s;
    B.geo("matte", lumpGeo(k % 4, 1), x + Math.cos(a) * rr, y + 2.6 * s + R() * 0.9 * s, z + Math.sin(a) * rr, P.tint(cols[k % cols.length], R, 0.1), 0, R() * 6, 0, sc, sc * 0.85, sc); }
}
function rock(B, x, y, z, s, R, col = "#8b8e96") { const ry = R() * 6, sy = 0.55 + R() * 0.4;
  B.geo("matte", lumpGeo(4 + (Math.floor(R() * 4)), 1), x, y + s * sy * 0.4, z, P.tint(col, R, 0.12), 0, ry, 0, s, s * sy, s * (0.8 + R() * 0.4)); }
function palm(B, parent, x, y, z, s, R) {
  const a = R() * 6.28, lean = (0.8 + R() * 1.4) * s, H = (4.2 + R() * 1.6) * s, segs = 8, pt = (u) => [x + lean * u * u * Math.cos(a), y + u * H, z + lean * u * u * Math.sin(a)];
  for (let i = 0; i < segs; i++) { const p0 = pt(i / segs), p1 = pt((i + 1) / segs), r = (0.2 - 0.07 * i / segs) * s;
    B.rod("matte", p0, p1, r, i % 2 ? "#8b6b48" : "#72563a", 8); B.geo("matte", GC("ring", () => new THREE.TorusGeometry(1, 0.25, 6, 12)), p1[0], p1[1] - 0.05, p1[2], "#5e4630", PI / 2, 0, 0, r * 1.02, r * 1.02, r * 1.6); }
  const top = pt(1), crown = new THREE.Group(); crown.position.set(...top); parent.add(crown);
  const C2 = new Bag(), n = 9 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) { const ay = (i / n) * 6.28 + R() * 0.4, tilt = 0.25 + R() * 0.45 - (i % 3 === 0 ? 0.35 : 0), L = (2.1 + R() * 0.7) * s;
    _l.compose(_p.set(0, 0, 0), _q.setFromEuler(_e.set(0, ay, tilt, "YZX")), _s.set(L, L, L * (0.9 + R() * 0.3))); C2.add("leaf", leafGeo, _l, P.tint(i % 2 ? "#3f8a36" : "#5a9e3c", R, 0.12)); }
  for (let i = 0; i < 3; i++) C2.geo("matte", SPH(), Math.cos(i * 2.1) * 0.22 * s, -0.25 * s, Math.sin(i * 2.1) * 0.22 * s, "#5a3e22", 0, 0, 0, 0.16 * s, 0.16 * s, 0.16 * s);
  C2.build(crown); const ph = R() * 6.28;
  crown.userData.animate = (t) => { crown.rotation.z = 0.06 * Math.sin(t * 1.25 + ph) + 0.03 * Math.sin(t * 2.9 + ph * 2); crown.rotation.x = 0.045 * Math.sin(t * 1.05 + ph * 1.7); crown.rotation.y = 0.05 * Math.sin(t * 0.7 + ph); };
  return crown;
}
function barrel(B, x, y, z, R, s = 1, col = "#8b5a32") { B.geo("matte", GC("barrel", () => { const g = new THREE.CylinderGeometry(0.33, 0.33, 0.85, 14, 4); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.cos(p.getY(i) / 0.425 * PI / 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; }), x, y + 0.425 * s, z, P.tint(col, R, 0.12), 0, R() * 6, 0, s, s, s);
  for (const yy of [0.12, 0.73]) B.cyl("metal", 0.355 * s, 0.355 * s, 0.05 * s, 14, x, y + yy * s, z, "#3a3a3e");
  B.cyl("matte", 0.3 * s, 0.3 * s, 0.02, 14, x, y + 0.855 * s, z, P.tint("#6e4a2a", R, 0.1)); }
function crate(B, x, y, z, R, s = 0.8, col = "#b3814b", ry = null) { const c = P.tint(col, R, 0.1), r = ry ?? R() * 0.5; B.box("matte", s, s, s, x, y + s / 2, z, c, 0, r, 0, 0.04);
  at([B], x, y, z, r, () => { for (const d of [-1, 1]) { B.box("matte", s * 1.02, s * 0.12, 0.05, 0, s / 2, d * s * 0.5, P.tint("#7a5230", R, 0.1), 0, 0, 0, 0.02); B.box("matte", s * 1.02, s * 0.12, 0.05, 0, s / 2, 0, P.tint("#7a5230", R, 0.1), 0, PI / 2, 0, 0.02); } }); }
function bollard(B, x, y, z) { B.cyl("metal", 0.17, 0.21, 0.55, 12, x, y + 0.27, z, "#2b2b30"); B.cyl("metal", 0.25, 0.25, 0.09, 12, x, y + 0.56, z, "#2b2b30"); }
function coil(B, x, y, z, s = 1, col = "#c2a46e") { for (let i = 0; i < 3; i++) B.geo("matte", GC("coil", () => new THREE.TorusGeometry(0.32, 0.075, 6, 20)), x, y + 0.07 + i * 0.12, z, P.tint(col, P.rng(i + x), 0.06), PI / 2, 0, i * 0.4, s * (1 - i * 0.06), s * (1 - i * 0.06), s); }
function ladder(B, a, b, w = 0.5, n = 8, col = "#6e5236") { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), side = [d[2] / Math.hypot(d[0], d[2]) * w / 2 || w / 2, 0, -d[0] / Math.hypot(d[0], d[2]) * w / 2 || 0];
  for (const sg of [-1, 1]) B.rod("matte", [a[0] + side[0] * sg, a[1], a[2] + side[2] * sg], [b[0] + side[0] * sg, b[1], b[2] + side[2] * sg], 0.045, col, 6);
  for (let i = 1; i < n; i++) { const k = i / n, p = [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k]; B.rod("matte", [p[0] - side[0], p[1], p[2] - side[2]], [p[0] + side[0], p[1], p[2] + side[2]], 0.03, col, 5); } }

// =====================================================================================================================
// BUILDINGS (England = grey stone + slate; Caribbean = thatch)
function sashWin(B, x, y0, zf, ww, wh, side, { trim = "#e9e6de", lintel = "#c9c6bd", lit = false, glass = "#273444" } = {}) {
  const z = zf + side * 0.02;
  B.box(lit ? "lit" : "glass", ww, wh, 0.06, x, y0 + wh / 2, z - side * 0.02, lit ? "#ffe2a8" : glass, 0, 0, 0, 0.01);
  for (const s of [-1, 1]) B.box("paint", 0.08, wh + 0.04, 0.1, x + s * (ww / 2), y0 + wh / 2, z + side * 0.03, trim, 0, 0, 0, 0.02);
  B.box("paint", ww + 0.1, 0.08, 0.1, x, y0 + wh, z + side * 0.03, trim, 0, 0, 0, 0.02); B.box("paint", ww - 0.05, 0.06, 0.08, x, y0 + wh * 0.5, z + side * 0.04, trim, 0, 0, 0, 0.015);
  B.box("paint", 0.03, wh, 0.05, x, y0 + wh / 2, z + side * 0.04, trim, 0, 0, 0, 0.01); B.box("paint", ww, 0.03, 0.05, x, y0 + wh * 0.25, z + side * 0.04, trim, 0, 0, 0, 0.01); B.box("paint", ww, 0.03, 0.05, x, y0 + wh * 0.75, z + side * 0.04, trim, 0, 0, 0, 0.01);
  B.box("paint", ww + 0.26, 0.09, 0.22, x, y0 - 0.04, zf + side * 0.09, "#c9c5bb", 0, 0, 0, 0.03);
  if (lintel) B.box("paint", ww + 0.3, 0.18, 0.1, x, y0 + wh + 0.14, zf + side * 0.04, lintel, 0, 0, 0, 0.03);
}
function doorway(B, x, y0, zf, side, { col = "#2f3e48", trim = "#d9d5cb", w = 1.0, h = 2.0 } = {}) {
  B.box("paint", w, h, 0.1, x, y0 + h / 2, zf + side * 0.01, col, 0, 0, 0, 0.02);
  for (const sy of [0.3, 0.72]) for (const s of [-1, 1]) B.box("paint", w * 0.34, h * 0.32, 0.04, x + s * w * 0.22, y0 + h * sy, zf + side * 0.07, P.tint(col, P.rng(3), 0.12), 0, 0, 0, 0.01);
  for (const s of [-1, 1]) B.box("paint", 0.16, h + 0.1, 0.14, x + s * (w / 2 + 0.08), y0 + h / 2, zf + side * 0.05, trim, 0, 0, 0, 0.03);
  B.box("paint", w + 0.4, 0.2, 0.16, x, y0 + h + 0.12, zf + side * 0.06, trim, 0, 0, 0, 0.03);
}
/** gable roof along x over a w x d footprint at eave height H. returns ridge y */
function gableRoof(K, B, w, d, H, ph, { col = "#5b636e", gable = "stoneW", gableCol = "#a9a8a2", ov = 0.35, key = "shingle" } = {}) {
  const hd = d / 2 + ov, a = Math.atan2(ph, d / 2), Ls = hd / Math.cos(a), yc = H + ph - (hd * Math.tan(a)) / 2;
  for (const s of [1, -1]) K.box(key, w + 0.5, 0.16, Ls, 0, yc + 0.08 * Math.cos(a), s * (hd / 2 + 0.08 * Math.sin(a)), col, s * a, 0, 0);
  for (const s of [-1, 1]) K.geo(gable, triPrism(d, ph), s * (w / 2 - 0.1), H, 0, gableCol, 0, PI / 2, 0);
  B.box("paint", w + 0.55, 0.14, 0.22, 0, H + ph + 0.1, 0, "#3a3f48");
  return H + ph;
}
/** Georgian dockyard storehouse: grey stone, string courses, small sash windows, stacked loading doors + hoist beam, slate roof. front +Z */
function storehouse(K, B, { w = 10, d = 6, floors = 3, R, stone = "#b3b1aa", roof = "#5b636e", chims = null, lit = 0.05 }) {
  const fh = 2.3, H = 0.5 + floors * fh;
  K.box("stoneW", w, H, d, 0, H / 2, 0, P.tint(stone, R, 0.05)); K.box("ashlar", w + 0.16, 0.55, d + 0.16, 0, 0.27, 0, "#9e9c96");
  for (let f = 1; f <= floors; f++) B.box("paint", w + 0.08, 0.1, d + 0.08, 0, 0.5 + f * fh - 0.12, 0, "#c8c5bc", 0, 0, 0, 0.02);
  for (const s of [-1, 1]) for (let i = 0; i < Math.floor(H / 0.62); i++) B.box("paint", 0.34, 0.3, 0.14, s * (w / 2 - 0.12), 0.7 + i * 0.62, d / 2 + 0.02, i % 2 ? "#c9c6be" : "#bdbab2", 0, 0, 0, 0.03);   // quoins
  const bays = Math.max(3, Math.round(w / 1.7)), bw = w / bays, mid = Math.floor(bays / 2);
  for (const side of [1, -1]) for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const x = -w / 2 + bw * (b + 0.5), zf = side * d / 2;
    if (b === mid && side === 1) { B.box("paint", 1.3, f === 0 ? 2.1 : 1.7, 0.1, x, 0.5 + f * fh + (f === 0 ? 1.05 : 0.95), zf + 0.02, f === 0 ? "#2f3c46" : "#3a4a52", 0, 0, 0, 0.02);
      B.box("paint", 1.55, 0.14, 0.18, x, 0.5 + f * fh + (f === 0 ? 2.15 : 1.85), zf + 0.06, "#cfcbc2", 0, 0, 0, 0.03); continue; }
    sashWin(B, x, 0.5 + f * fh + 0.45, zf, Math.min(0.75, bw * 0.48), 1.15, side, { lit: R() < lit }); }
  // hoist beam + pulley over the loading bay
  B.box("matte", 0.22, 0.22, 1.3, -w / 2 + bw * (mid + 0.5), H - 0.15, d / 2 + 0.55, "#5e452e", 0, 0, 0, 0.04);
  B.geo("metal", GC("pully", () => new THREE.TorusGeometry(0.14, 0.05, 6, 12)), -w / 2 + bw * (mid + 0.5), H - 0.42, d / 2 + 1.05, "#3a3a3e", 0, PI / 2, 0);
  B.rod("matte", [-w / 2 + bw * (mid + 0.5), H - 0.5, d / 2 + 1.05], [-w / 2 + bw * (mid + 0.5), 1.6, d / 2 + 1.05], 0.025, "#b49a6a", 4);
  const ph = d * 0.33, top = gableRoof(K, B, w, d, H, ph, { col: roof, gableCol: P.tint(stone, R, 0.05) });
  for (const s of [-1, 1]) { const cx = s * (w / 2 - 0.7); K.box("stoneW", 0.85, ph + 1.3, 0.75, cx, H + (ph + 1.3) / 2, 0, "#a3a19b");
    B.box("paint", 1.0, 0.14, 0.9, cx, H + ph + 1.35, 0, "#6c6a66", 0, 0, 0, 0.03); for (const dx of [-0.18, 0.18]) B.cyl("matte", 0.09, 0.11, 0.3, 8, cx + dx, H + ph + 1.55, 0, "#9a5a3a");
    if (chims) chims.push([cx, H + ph + 1.75, 0]); }
  return { H, top };
}
/** English parish church: stone nave + square west tower with crenellations + pinnacles. front (tower) +Z */
function church(K, B) {
  const w = 6.2, d = 10, H = 5.2;
  K.box("stoneW", w, H, d, 0, H / 2, -d / 2, "#aeaca5"); K.box("ashlar", w + 0.16, 0.5, d + 0.16, 0, 0.25, -d / 2, "#9a9890");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -1.6 - i * 2.2;
    B.box("glass", 0.08, 2.3, 0.8, s * (w / 2 + 0.01), 2.6, z, "#2a3440", 0, 0, 0, 0.01); B.geo("glass", GC("archT", () => new THREE.CylinderGeometry(0.4, 0.4, 0.08, 12, 1, false, 0, PI)), s * (w / 2 + 0.01), 3.75, z, "#2a3440", 0, 0, PI / 2);
    B.box("paint", 0.16, 0.12, 1.0, s * (w / 2 + 0.03), 1.45, z, "#c9c6bd", 0, 0, 0, 0.02);
    B.box("stoneW" === "x" ? "paint" : "matte", 0.4, H * 0.9, 0.5, s * (w / 2 + 0.15), H * 0.45, z - 1.1, "#a3a19a", 0, 0, 0, 0.05); }   // buttresses
  at([K, B], 0, 0, -d / 2, PI / 2, () => gableRoof(K, B, d, w, H, 2.4, { col: "#48505c" }));
  const tw = 3.4, th = 10.5; K.box("stoneW", tw, th, tw, 0, th / 2, tw / 2, "#b2b0a8"); K.box("ashlar", tw + 0.3, 0.6, tw + 0.3, 0, 0.3, tw / 2, "#9a9890");
  for (const y of [3.6, 7.0]) B.box("paint", tw + 0.12, 0.14, tw + 0.12, 0, y, tw / 2, "#c4c1b8", 0, 0, 0, 0.03);
  doorway(B, 0, 0, tw, 1, { col: "#4a3226", w: 1.2, h: 2.3 });
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { B.box("glass", dz ? 0.6 : 0.06, 1.3, dz ? 0.06 : 0.6, dx * (tw / 2 + 0.01), 8.4, tw / 2 + dz * (tw / 2 + 0.01), "#1e242c", 0, 0, 0, 0.01);
    for (const k of [-0.2, 0, 0.2]) B.box("paint", dz ? 0.6 : 0.08, 0.05, dz ? 0.08 : 0.6, dx * (tw / 2 + 0.03), 8.4 + k * 1.6, tw / 2 + dz * (tw / 2 + 0.03), "#5a5048", 0, 0, 0, 0.01); }
  B.geo("paint", GC("clockC", () => new THREE.CylinderGeometry(0.55, 0.55, 0.1, 24)), 0, 6.0, tw + 0.05, "#f2eee2", PI / 2, 0, 0);
  B.box("metal", 0.05, 0.42, 0.04, 0, 6.12, tw + 0.12, "#1c1c1c", 0, 0, 0.5, 0.01); B.box("metal", 0.05, 0.3, 0.04, 0.06, 6.0, tw + 0.12, "#1c1c1c", 0, 0, -1.6, 0.01);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const sgn = [[1, 0], [-1, 0], [0, 1], [0, -1]][i], u = -1.1 + j * 1.1;
    B.box("paint", sgn[0] ? 0.4 : 0.6, 0.55, sgn[0] ? 0.6 : 0.4, sgn[0] * (tw / 2 - 0.1) + (sgn[0] ? 0 : u), th + 0.27, tw / 2 + sgn[1] * (tw / 2 - 0.1) + (sgn[1] ? 0 : u), "#b9b6ae", 0, 0, 0, 0.04); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { B.box("paint", 0.42, 1.0, 0.42, sx * (tw / 2 - 0.1), th + 0.5, tw / 2 + sz * (tw / 2 - 0.1), "#bdbab2", 0, 0, 0, 0.05);
    B.geo("paint", CONE(4), sx * (tw / 2 - 0.1), th + 1.35, tw / 2 + sz * (tw / 2 - 0.1), "#bdbab2", 0, PI / 4, 0, 0.32, 0.8, 0.32); }
  B.rod("metal", [0, th, tw / 2], [0, th + 2.2, tw / 2], 0.03, "#2a2a2a"); B.box("metal", 0.7, 0.06, 0.05, 0.1, th + 2.0, tw / 2, "#c8a040", 0, 0, 0, 0.01);
}
/** long low ropewalk (Chatham) along Z: brick, many small windows, tiled roof */
function ropewalk(K, B, len) {
  const w = 3.2, H = 2.6;
  K.box("b_brown", w, H, len, 0, H / 2, 0, null); K.box("ashlar", w + 0.12, 0.35, len + 0.12, 0, 0.17, 0, "#9e9c96");
  for (let i = 0; i < Math.floor(len / 1.6); i++) for (const s of [-1, 1]) B.box("glass", 0.06, 0.6, 0.55, s * (w / 2 + 0.01), 1.6, -len / 2 + 0.8 + i * 1.6, "#2a3440", 0, 0, 0, 0.01);
  at([K, B], 0, 0, 0, PI / 2, () => gableRoof(K, B, len, w, H, 1.0, { col: "#6a4a3e", gable: "b_brown", gableCol: null, ov: 0.25 }));
  for (let i = 0; i < 5; i++) B.box("paint", 0.5, 0.35, 0.7, 0, H + 0.95, -len / 2 + 2 + i * (len - 4) / 4, "#8a8a84", 0, 0, 0, 0.05);   // roof vents
}
/** quay crane: timber post, raking jib, rope + hook + hanging load. faces the water at local +X */
function quayCrane(B, x, z, ry, R, load = true) {
  at([B], x, 0, z, ry, () => {
    B.box("matte", 1.4, 0.3, 1.4, 0, 0.15, 0, "#6e6a62", 0, 0, 0, 0.06); B.cyl("matte", 0.2, 0.26, 4.6, 10, 0, 2.6, 0, "#6e5236");
    for (const s of [-1, 1]) B.rod("matte", [s * 0.62, 0.3, 0], [0, 2.2, 0], 0.08, "#5e452e", 6), B.rod("matte", [0, 0.3, s * 0.62], [0, 2.2, 0], 0.08, "#5e452e", 6);
    B.rod("matte", [0, 1.1, 0], [3.6, 5.2, 0], 0.13, "#7a5a3c", 8); B.rod("matte", [0, 4.8, 0], [3.6, 5.2, 0], 0.06, "#5e452e", 6);
    B.box("matte", 0.6, 0.6, 0.5, -0.45, 1.3, 0, "#5e452e", 0, 0, 0, 0.05);   // winch drum
    B.geo("metal", GC("pully", () => new THREE.TorusGeometry(0.14, 0.05, 6, 12)), 3.6, 5.0, 0, "#3a3a3e");
    B.rod("matte", [3.6, 4.9, 0], [3.6, 2.4, 0], 0.025, "#c2a46e", 4); B.geo("metal", GC("hook", () => new THREE.TorusGeometry(0.12, 0.035, 6, 10, PI * 1.4)), 3.6, 2.3, 0, "#2e2e33");
    if (load) { B.rod("matte", [3.6, 2.2, 0], [3.3, 1.7, 0.3], 0.02, "#c2a46e", 4); B.rod("matte", [3.6, 2.2, 0], [3.9, 1.7, -0.3], 0.02, "#c2a46e", 4); crate(B, 3.6, 1.0, 0, R, 0.7); }
  });
}
function thatchedHut(K, B, x, z, ry, R) {
  at([B], x, 0, z, ry, () => {
    const w = 3.4, d = 3.0, H = 1.9;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl("matte", 0.1, 0.12, H + 0.4, 6, sx * w / 2, (H + 0.4) / 2 - 0.2, sz * d / 2, "#6e5236");
    B.box("matte", w + 0.3, 0.12, d + 0.3, 0, 0.35, 0, "#8a6a48", 0, 0, 0, 0.03);
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) B.cyl("matte", 0.055, 0.055, H - 0.4, 5, -w / 2 + 0.1 + i * (w - 0.2) / 15, 0.4 + (H - 0.4) / 2, s * d / 2, P.tint(i % 3 ? "#b89a62" : "#a6884f", R, 0.06));   // bamboo walls
    for (let i = 0; i < 13; i++) { const zz = -d / 2 + 0.1 + i * (d - 0.2) / 12; if (Math.abs(zz) < 0.55) continue; B.cyl("matte", 0.055, 0.055, H - 0.4, 5, -w / 2, 0.4 + (H - 0.4) / 2, zz, P.tint("#b89a62", R, 0.06)); B.cyl("matte", 0.055, 0.055, H - 0.4, 5, w / 2, 0.4 + (H - 0.4) / 2, zz, P.tint("#a6884f", R, 0.06)); }
    B.box("matte", 0.05, 1.5, 1.0, w / 2 + 0.03, 1.1, 0, "#2a1e14", 0, 0, 0, 0.01);   // dark doorway
    B.geo("thatch", CONE(4), 0, H + 1.05, 0, P.tint("#c9a45a", R, 0.06), 0, PI / 4, 0, w * 0.95, 2.2, d * 0.95);
    B.geo("thatch", GC("fringe", () => new THREE.CylinderGeometry(0.7, 0.72, 0.3, 4, 1, true)), 0, H - 0.02, 0, "#b8934a", 0, PI / 4, 0, w * 0.97, 1, d * 0.97);
    B.box("matte", 0.18, 0.5, 0.18, 0, H + 2.1, 0, "#a68a4a", 0, 0, 0, 0.05);
  });
}

// =====================================================================================================================
// THE FRIGATE (HMS Alarm style, 32 guns). bow = local +Z. FRIGATE: L 14, beam 3.8, draft 1.5, deckY 1.15.
const MASTS = [{ z: 3.7, h: 10.8, k: 0.92 }, { z: -0.5, h: 12.2, k: 1 }, { z: -4.3, h: 9.0, k: 0.74, mizzen: true }];
const HCOL = { tar: "#2a2119", black: "#1d1b1a", ochre: "#c9913b", inner: "#8a3426", wale: "#141210" };
/** hull paint by object height: tarred bottom, black topsides, yellow-ochre gunport band; plank seams + butt joints */
function hullMat() {
  const U = { uTar: { value: C(HCOL.tar) }, uBlk: { value: C(HCOL.black) }, uOch: { value: C(HCOL.ochre) } };
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHO = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vHO; uniform vec3 uTar, uBlk, uOch;
float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float hn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  float yH = vHO.y, row = floor(yH / 0.165), fy = abs(fract(yH / 0.165) - 0.5) * 0.165;
  float seam = 1.0 - smoothstep(0.0705, 0.0785, fy);
  float sz = vHO.z + hh(vec2(row, 7.0)) * 2.4, butt = 1.0 - smoothstep(0.006, 0.016, abs(fract(sz / 2.4) - 0.5) * 2.4 - 1.18);
  float g = hn(vec2(vHO.z * 2.0, yH * 24.0)) * 0.6 + hn(vec2(vHO.z * 7.0, yH * 60.0)) * 0.4;
  vec3 hc = yH < 0.03 ? uTar * (0.85 + 0.3 * hn(vHO.zy * vec2(1.3, 3.0))) : (yH > 1.24 && yH < 1.82) ? uOch : uBlk;
  float edge = (1.0 - smoothstep(0.0, 0.025, abs(yH - 1.24))) + (1.0 - smoothstep(0.0, 0.025, abs(yH - 1.82)));
  hc = mix(hc, uBlk * 0.6, clamp(edge, 0.0, 1.0));
  diffuseColor.rgb = hc * (0.86 + 0.2 * g) * (1.0 - 0.42 * max(seam, butt) * (yH < 0.03 ? 0.8 : 0.55)) * (0.95 + 0.1 * hh(vec2(row, floor(sz / 2.4))));`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = vHO.y < 0.03 ? 0.62 : (vHO.y > 1.24 && vHO.y < 1.82) ? 0.62 : 0.42;"); };
  m.customProgramCacheKey = () => "cwHull"; return m;
}
/** copper plate material: per-plate tone (vertex colour), rivet/nail rows from plate uv, hammer mottling, setCopper discard by aK */
function plateMat(rough, U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.95, roughness: rough, envMapIntensity: 1.5, side: THREE.DoubleSide });   // V2: fresh copper 0.95 / ~0.3
  m.onBeforeCompile = (s) => { s.uniforms.uK = U.uK; s.uniforms.uEm = U.uEm; s.uniforms.uSwA = U.uSwA; s.uniforms.uSwP = U.uSwP;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aK; attribute vec2 aWH; varying float vK; varying vec2 vPU; varying vec2 vWH; varying vec3 vSwW;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvK = aK; vPU = uv; vWH = aWH; vSwW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform float uK, uEm; uniform vec4 uSwA, uSwP; varying float vK; varying vec2 vPU; varying vec2 vWH; varying vec3 vSwW;
float ch(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ch(i), ch(i+vec2(1,0)), f.x), mix(ch(i+vec2(0,1)), ch(i+vec2(1,1)), f.x), f.y); }
float nailD(vec2 p, vec2 wh){ float sp = 0.075, e = 0.032, d = 1e3;
  for (int k = 0; k < 3; k++) { float yl = k == 0 ? e : k == 1 ? wh.y - e : wh.y * 0.5; float xx = clamp(floor((p.x - e) / sp + 0.5) * sp + e, e, wh.x - e); d = min(d, length(p - vec2(xx, yl))); }
  for (int k = 0; k < 2; k++) { float xl = k == 0 ? e : wh.x - e; float yy = clamp(floor((p.y - e) / sp + 0.5) * sp + e, e, wh.y - e); d = min(d, length(p - vec2(xl, yy))); }
  return d; }`)
      .replace("#include <clipping_planes_fragment>", "if (vK >= uK) discard;\n#include <clipping_planes_fragment>")
      .replace("#include <color_fragment>", `#include <color_fragment>
  float nd = nailD(vPU, vWH), head = 1.0 - smoothstep(0.007, 0.011, nd), rim = smoothstep(0.009, 0.012, nd) * (1.0 - smoothstep(0.012, 0.018, nd));
  float mott = cn(vPU * 22.0) * 0.6 + cn(vPU * 61.0) * 0.4; float edgeD = min(min(vPU.x, vWH.x - vPU.x), min(vPU.y, vWH.y - vPU.y));
  float topE = 1.0 - smoothstep(0.0, 0.007, min(vWH.y - vPU.y, vPU.x));   // V2: fine LIGHT edge (top + leading edge of the overlapping sheet), no dark brick joint
  vec2 sq = vec2(vPU.x * 0.94 + vPU.y * 0.34, vPU.y * 0.94 - vPU.x * 0.34); float scr = smoothstep(0.86, 1.0, cn(vec2(sq.x * 2.0, sq.y * 90.0))) * smoothstep(0.45, 0.8, cn(vPU * 7.0 + 3.1));   // fine scratches
  diffuseColor.rgb *= (0.94 + 0.1 * mott) * (1.0 - 0.05 * rim) * (1.0 + 0.28 * topE) * (1.0 + 0.18 * scr);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.76, 0.64), head * 0.28);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + 0.06 * (cn(vPU * 30.0) - 0.5) + 0.2 * (1.0 - smoothstep(0.007, 0.011, nailD(vPU, vWH))), 0.12, 0.9);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uEm;\n if (uSwP.w > 0.0) { float sd = dot(vSwW - uSwP.xyz, uSwA.xyz) - uSwA.w; totalEmissiveRadiance += (diffuseColor.rgb * 2.2 + vec3(0.3, 0.2, 0.1)) * uSwP.w * exp(-sd * sd / 0.03); }")   // V2: broad soft gloss band (story drives uSwA/uSwP)
      // sky reflection made neutral-warm: a blue sky times the copper F0 reads brown; the miniature's copper must stay orange (CM-15)
      .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\n radiance = mix(radiance, vec3(dot(radiance, vec3(0.299, 0.587, 0.114))) * vec3(1.18, 1.02, 0.86), 0.45);\n#endif"); };   // V2: lighter neutralisation -> sky + quay stay readable in the metal
  m.customProgramCacheKey = () => "cwPlate2"; return m;
}
/** the copper sheathing: NR rows x NC staggered plates per side, overlapping like shingles (upper row over the lower), small dark gaps
 *  along the length, keel + rudder strips. Three meshes (roughness .28/.36/.45). aK = appear order (row-major from the keel). */
function buildPlates(seed, U) {
  const NR = 10, NC = 24, R = P.rng(seed), groups = [0, 1, 2].map(() => ({ p: [], n: [], c: [], u: [], k: [], wh: [], i: [] }));
  const tones = ["#de7c3a", "#d9783a", "#e2823f", "#dc7a3c", "#d6763a", "#e4863f"], nrm = V(), pt = [0, 0, 0];
  const addV = (G, x, y, z, nx, ny, nz, col, u, v, k, w, h) => { G.p.push(x, y, z); G.n.push(nx, ny, nz); G.c.push(col.r, col.g, col.b); G.u.push(u, v); G.k.push(k); G.wh.push(w, h); return G.p.length / 3 - 1; };
  for (const side of [1, -1]) for (let r = 0; r < NR; r++) for (let c = -1; c < NC; c++) {
    let s0 = (c + (r % 2) * 0.5) / NC, s1 = s0 + 1 / NC; s0 = Math.max(0.004, s0); s1 = Math.min(0.993, s1); if (s1 - s0 < 0.25 / NC) continue;
    const gapS = 0.0025 / HL; s1 -= gapS;   // V2: narrow joints (0.007 read as brick mortar)
    const G = groups[Math.floor(R() * 3)], col = P.tint(tones[Math.floor(R() * tones.length)], R, 0.035, 0.03, 0.004), k = (r + (c + 1 + R() * 0.4) / (NC + 1)) / NR;
    const v0 = Math.max(0, r / NR - (r ? 0.22 / NR : 0)), v1 = (r + 1) / NR, NS = 3, NV = 2;
    const tilt = V(R.s(0.09), R.s(0.09), R.s(0.09));
    const w = (s1 - s0) * HL, gS = aOfV((s0 + s1) / 2, 1).girth, h = (v1 - v0) * gS, base = G.p.length / 3;
    for (let i = 0; i <= NS; i++) { const s = lerp(s0, s1, i / NS);
      for (let j = 0; j <= NV; j++) { const vl = j / NV, v = lerp(v0, v1, vl), A = aOfV(s, v).a, a = side > 0 ? A : 1 - A;
        hullP(s, a, pt); hullN(s, a, nrm); const off = 0.014 + r * 0.0032 + 0.011 * (1 - vl);
        _v.copy(nrm).addScaledVector(tilt, 0.3).addScaledVector(_n.set(0, 1, 0), -0.06 * (vl - 0.5)).normalize();   // per-plate tilt: every sheet catches the sun differently
        addV(G, pt[0] + nrm.x * off, pt[1] + nrm.y * off, pt[2] + nrm.z * off, _v.x, _v.y, _v.z, col, (i / NS) * w, (side > 0 ? vl : vl) * h, k, w, h); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { const q = base + i * (NV + 1) + j;
      if (side < 0) G.i.push(q, q + NV + 1, q + 1, q + 1, q + NV + 1, q + NV + 2); else G.i.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); }
    // bottom-edge skirt (plate thickness: catches the light, reads as an overlapping sheet)
    const sb = G.p.length / 3;
    for (let i = 0; i <= NS; i++) { const s = lerp(s0, s1, i / NS), A = aOfV(s, v0).a, a = side > 0 ? A : 1 - A; hullP(s, a, pt); hullN(s, a, nrm);
      const o1 = 0.014 + r * 0.0032 + 0.011, o0 = Math.max(0.004, o1 - 0.024), dn = side > 0 ? 1 : 1;
      addV(G, pt[0] + nrm.x * o1, pt[1] + nrm.y * o1, pt[2] + nrm.z * o1, -nrm.y * dn * 0 + nrm.x, nrm.y, nrm.z, col.clone().multiplyScalar(1.22), (i / NS) * w, 0.001, k, w, h);
      addV(G, pt[0] + nrm.x * o0, pt[1] + nrm.y * o0, pt[2] + nrm.z * o0, nrm.x, nrm.y, nrm.z, col.clone().multiplyScalar(0.9), (i / NS) * w, 0.001, k, w, h); }
    for (let i = 0; i < NS; i++) { const q = sb + i * 2; if (side > 0) G.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); else G.i.push(q, q + 2, q + 1, q + 2, q + 3, q + 1); }
  }
  // keel strip (both faces + bottom) and rudder plates: copper too, first row
  const keel = [];
  for (let i = 0; i <= 40; i++) { const s = 0.003 + i / 40 * 0.985; const r = ring(s); keel.push([r.z, -r.dep]); }
  { const G = groups[1], col = C("#d4753a");
    for (const sx of [1, -1, 0]) { const base = G.p.length / 3;
      for (let i = 0; i < keel.length; i++) { const [z, y] = keel[i];
        if (sx) { addV(G, sx * 0.105, y + 0.02, z, sx, 0, 0, col, z, 0.0, 0.001, 0.3, 0.14); addV(G, sx * 0.105, y - KEEL, z, sx, 0, 0, col, z, 0.14, 0.001, 0.3, 0.14); }
        else { addV(G, 0.105, y - KEEL, z, 0, -1, 0, col, z, 0, 0.001, 0.3, 0.2); addV(G, -0.105, y - KEEL, z, 0, -1, 0, col, z, 0.2, 0.001, 0.3, 0.2); } }
      for (let i = 0; i < keel.length - 1; i++) { const q = base + i * 2; if (sx >= 0) G.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else G.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }
  { const z0 = -HL / 2 - 0.42, z1 = -HL / 2 - 0.02, G = groups[0];   // rudder: 4 rows per side up to the copper top
    for (const sx of [1, -1]) for (let r = 0; r < 5; r++) { const y0 = -HD - KEEL + r * (HD + KEEL + CU_TOP) / 5, y1 = y0 + (HD + KEEL + CU_TOP) / 5 + 0.03, col = P.tint("#d9783a", R, 0.06), base = G.p.length / 3, k = r / 5 * 0.99;
      for (const [z, y] of [[z0, y0], [z1, y0], [z0, y1], [z1, y1]]) addV(G, sx * (0.1 + r * 0.002), y, z, sx, 0, 0, col, (z - z0), (y - y0), k, z1 - z0, y1 - y0);
      if (sx > 0) G.i.push(base, base + 2, base + 1, base + 1, base + 2, base + 3); else G.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); } }
  return groups.map((G, gi) => { const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(G.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(G.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(G.u, 2)); g.setAttribute("aK", new THREE.Float32BufferAttribute(G.k, 1)); g.setAttribute("aWH", new THREE.Float32BufferAttribute(G.wh, 2));
    g.setIndex(G.i); g.computeBoundingSphere();
    const me = new THREE.Mesh(g, plateMat([0.26, 0.3, 0.35][gi], U)); me.castShadow = false; me.receiveShadow = true; me.name = "copperPlates"; return me; });
}
/** weed strands + barnacle clusters on the underwater hull + the waterline band (instanced, seeded). set(k) 0..1 */
function buildFoul(group, seed) {
  const R = P.rng(seed), NB = 1700, NW = 420, nrm = V(), pt = [0, 0, 0];
  const bGeo = new THREE.CylinderGeometry(0.42, 1, 0.75, 7, 1); bGeo.translate(0, 0.375, 0);
  const wGeo = (() => { const g = new THREE.PlaneGeometry(0.16, 1, 1, 6); g.translate(0, -0.5, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setZ(i, 0.16 * Math.sin(y * 3.2) * y); p.setX(i, p.getX(i) * (1 - 0.7 * y)); } g.computeVertexNormals(); return g; })();
  const bar = new THREE.InstancedMesh(bGeo, new THREE.MeshStandardMaterial({ roughness: 0.8, color: "#ffffff" }), NB), weed = new THREE.InstancedMesh(wGeo, new THREE.MeshStandardMaterial({ roughness: 0.7, color: "#ffffff", side: THREE.DoubleSide, emissive: "#2c5a1c", emissiveIntensity: 0.45 }), NW);
  bar.castShadow = weed.castShadow = false; bar.receiveShadow = weed.receiveShadow = true; group.add(bar, weed);
  const B = [], Wd = [];
  const hullPick = (yMax, yMin = -HD + 0.05) => { for (let t = 0; t < 60; t++) { const s = 0.05 + R() * 0.9, a = R() < 0.5 ? 0.02 + R() * 0.48 : 0.5 + R() * 0.48; hullP(s, a, pt); if (pt[1] < yMax && pt[1] > yMin) return [s, a]; } return [0.5, 0.3]; };
  // clusters: centres biased toward the waterline band (light) and the bilge; each cluster has a growth threshold
  const ncl = 120; for (let c = 0; c < ncl; c++) { const [s, a] = hullPick(0.3), thr = R() * 0.75 + 0.05; hullP(s, a, pt); const wl = sm(-1.0, 0.1, pt[1]);
    const n = Math.round(NB / ncl); for (let i = 0; i < n; i++) { const ss = cl(s + R.s(0.025)), aa = cl(a + R.s(0.03)); hullP(ss, aa, pt); if (pt[1] > 0.32) continue; hullN(ss, aa, nrm);
      B.push({ p: [...pt], n: nrm.clone(), thr: cl(thr + R() * 0.18 - wl * 0.12), s: 0.035 + R() * 0.05, col: P.tint(R() < 0.7 ? "#e6e1d4" : "#a9a49a", R, 0.08), ry: R() * 6 }); } }
  for (let i = 0; i < NW; i++) { const band = i % 2 === 0, [s, a] = band ? hullPick(0.3, 0.02) : hullPick(0.28); hullP(s, a, pt); hullN(s, a, nrm); const wl = sm(-0.9, 0.2, pt[1]);   // V2: half the weed starts AT the waterline (readable)
    Wd.push({ p: [...pt], n: nrm.clone(), thr: cl(R() * 0.32 + 0.52 - wl * 0.06), L: (band ? 0.36 : 0.22) + R() * 0.55, wd: band ? 1.9 : 1.2, col: P.tint(R() < 0.5 ? "#4f8a32" : R() < 0.5 ? "#6aa83c" : "#3c7a2e", R, 0.12), sw: R.s(0.5) }); }
  B.forEach((b, i) => bar.setColorAt(i, b.col)); Wd.forEach((w, i) => weed.setColorAt(i, w.col));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), sc = V(), ps = V(), up = V(0, 1, 0), aft = V(), tg = V();
  let last = -1;
  const set = (k) => { k = cl(k); if (Math.abs(k - last) < 1e-4) return; last = k; group.visible = k > 0.001;
    B.forEach((b, i) => { const g = sm(b.thr, b.thr + 0.16, k), s = b.s * g; q.setFromUnitVectors(up, b.n); q2.setFromAxisAngle(up, b.ry); q.multiply(q2);
      sc.set(s, s * (0.8 + 0.4 * g), s); ps.set(b.p[0] + b.n.x * 0.01, b.p[1] + b.n.y * 0.01, b.p[2] + b.n.z * 0.01); m4.compose(ps, q, g > 0.001 ? sc : sc.set(1e-4, 1e-4, 1e-4)); bar.setMatrixAt(i, m4); });
    Wd.forEach((w, i) => { const g = sm(w.thr, w.thr + 0.2, k), L = w.L * g;
      tg.set(0, -1, -0.35 + w.sw * 0.3); tg.addScaledVector(w.n, -tg.dot(w.n)).normalize();   // hang down + stream aft, along the hull surface
      aft.crossVectors(tg, w.n).normalize(); const mtx = new THREE.Matrix4().makeBasis(aft, tg.clone().negate(), w.n); q.setFromRotationMatrix(mtx);
      sc.set((w.wd || 1) * (1 + g * 0.3), Math.max(1e-4, L), 1); ps.set(w.p[0] + w.n.x * 0.02, w.p[1] + w.n.y * 0.02, w.p[2] + w.n.z * 0.02); m4.compose(ps, q, g > 0.002 ? sc : sc.set(1e-4, 1e-4, 1e-4)); weed.setMatrixAt(i, m4); });   // V2: no zero-length leaf flecks before growth
    bar.instanceMatrix.needsUpdate = true; weed.instanceMatrix.needsUpdate = true; };
  return { set };
}

/** HMS Alarm style 32-gun frigate. opts: { seed, flag, name, copper (start state), sails (start state) }.
 *  userData: setCopper(k), setFoul(k), animate(t, sailK), setSails(on), boltSpot (Object3D on a top-row plate near the
 *  waterline, local -X side = the side facing the camera in the hoist + beach poses), L, plates[], cuU (uniforms). */
export function frigate({ seed = 1, flag = "red", name = "ALARM", copper = 1, sails = true, foulSeed = null } = {}) {
  const g = new THREE.Group(); g.name = "frigate";
  const R = P.rng(seed), Bs = new Bag(), pt = [0, 0, 0];
  // ---- hull + transom (one material, paint by height)
  const hm = hullMat();
  const hull = new THREE.Mesh(hullSurface(56, 30, () => 0, () => 1), hm); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  { const pos = [], idx = [], r0 = ring(0), cy = (r0.top - r0.dep) / 2, n = 30; pos.push(0, cy, r0.z - 0.002);
    for (let j = 0; j <= n; j++) { hullP(0, j / n, pt); pos.push(pt[0], pt[1], pt[2] - 0.002); if (j < n) idx.push(0, j + 2, j + 1); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); tg.setIndex(idx); tg.computeVertexNormals();
    const tm = new THREE.Mesh(tg, hm); tm.castShadow = tm.receiveShadow = true; g.add(tm); }
  // ---- bulwark inner faces (red), deck, rails, wales
  { const pos = [], idx = [], N = 40;
    for (const sd of [1, -1]) { const base = pos.length / 3;
      for (let i = 0; i <= N; i++) { const s = 0.01 + i / N * 0.975, r = ring(s), xd = hullXAtY(s, DY) - 0.1, xt = hullXAtY(s, r.top - 0.01) - 0.1;
        pos.push(sd * Math.max(0.02, xd), DY, r.z, sd * Math.max(0.02, xt), r.top - 0.02, r.z);
        if (i < N) { const q = base + i * 2; if (sd > 0) idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); else idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); Bs.add("paint", bg, new THREE.Matrix4(), HCOL.inner); }
  { const pos = [], idx = [], N = 40;
    for (let i = 0; i <= N; i++) { const s = 0.012 + i / N * 0.968, r = ring(s), x = Math.max(0.03, hullXAtY(s, DY) - 0.04); pos.push(x, DY, r.z, -x, DY, r.z); if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); dg.setIndex(idx); dg.computeVertexNormals(); Bs.add("deck", dg, new THREE.Matrix4(), "#c8a576"); }
  for (const sd of [1, -1]) {
    const rail = [], wale = [], wale2 = [];
    for (let i = 0; i <= 30; i++) { const s = 0.005 + i / 30 * 0.985, r = ring(s); rail.push([sd * (hullXAtY(s, r.top) - 0.03), r.top + 0.03, r.z]);
      wale.push([sd * (hullXAtY(s, 0.98) + 0.03), 0.98, r.z]); wale2.push([sd * (hullXAtY(s, 2.02 + 0.3 * (2 * s - 1) ** 2) + 0.025), 1.9 + 0.3 * (2 * s - 1) ** 2, r.z]); }
    Bs.add("gloss", tubeGeo(rail, 0.06, 6), new THREE.Matrix4(), "#1a1816"); Bs.add("gloss", tubeGeo(wale, 0.055, 6), new THREE.Matrix4(), HCOL.wale);
  }
  // ---- gunports (13 a side): dark opening, open red lid, iron muzzle; channels for the shrouds
  const portY = 1.52, nP = 13;
  for (const sd of [1, -1]) for (let i = 0; i < nP; i++) { const s = 0.16 + i * (0.68 / (nP - 1)), r = ring(s), x = hullXAtY(s, portY), dx = (hullXAtY(s + 0.01, portY) - hullXAtY(s - 0.01, portY)) / (0.02 * HL), ry = -sd * Math.atan(dx);
    at([Bs], sd * (x + 0.005), portY, r.z, ry, () => {
      Bs.box("matte", 0.06, 0.29, 0.33, 0, 0, 0, "#0e0b09", 0, 0, 0, 0.01);
      Bs.box("paint", 0.04, 0.31, 0.36, sd * 0.13, 0.27, 0, "#1a1816", 0, 0, sd * -1.05, 0.01); Bs.box("paint", 0.01, 0.27, 0.32, sd * 0.11, 0.27, 0, "#a3322a", 0, 0, sd * -1.05, 0.005);
      Bs.cyl("metal", 0.055, 0.065, 0.34, 8, sd * 0.15, -0.02, 0, "#26262a", 0, 0, PI / 2); Bs.cyl("metal", 0.075, 0.075, 0.05, 8, sd * 0.31, -0.02, 0, "#202024", 0, 0, PI / 2); }); }
  for (const m of MASTS) { const s = (m.z + HL / 2) / HL; for (const sd of [1, -1]) Bs.box("gloss", 0.26, 0.1, 1.5, sd * (hullXAtY(s, 1.9) + 0.12), 1.92, m.z - 0.35, "#1c1a18", 0, 0, 0, 0.02); }
  // ---- stern: windows, quarter galleries, taffrail lanterns, name board (local -Z face)
  { const r0 = ring(0), zt = r0.z - 0.03;
    for (let i = 0; i < 5; i++) { const x = -1.0 + i * 0.5; Bs.box("glass", 0.36, 0.42, 0.04, x, 1.95, zt - 0.01, "#28394c", 0, 0, 0, 0.01);
      for (const dx of [-0.2, 0.2]) Bs.box("gild", 0.05, 0.5, 0.05, x + dx, 1.95, zt - 0.03, "#d8a84a", 0, 0, 0, 0.01); }
    Bs.box("gild", 2.6, 0.06, 0.06, 0, 2.21, zt - 0.03, "#d8a84a", 0, 0, 0, 0.01); Bs.box("gild", 2.6, 0.06, 0.06, 0, 1.7, zt - 0.03, "#d8a84a", 0, 0, 0, 0.01);
    Bs.box("paint", 2.8, 0.2, 0.12, 0, r0.top + 0.05, zt + 0.02, "#c9913b", 0, 0, 0, 0.04);
    for (const sd of [1, -1]) { Bs.box("paint", 0.34, 0.75, 0.8, sd * (r0.hw + 0.12), 1.85, r0.z + 0.6, HCOL.ochre, 0, 0, 0, 0.06); Bs.box("glass", 0.36, 0.3, 0.5, sd * (r0.hw + 0.13), 1.9, r0.z + 0.6, "#28394c", 0, 0, 0, 0.02);
      Bs.geo("paint", CONE(8), sd * (r0.hw + 0.12), 1.38, r0.z + 0.6, "#1d1b1a", PI, 0, 0, 0.22, 0.3, 0.4); }
    for (const x of [-0.9, 0, 0.9]) { Bs.box("gild", 0.22, 0.06, 0.22, x, r0.top + 0.48, zt + 0.1, "#d8a84a", 0, 0, 0, 0.02); Bs.box("glass", 0.18, 0.3, 0.18, x, r0.top + 0.32, zt + 0.1, "#f2e2b0", 0, 0, 0, 0.02); Bs.rod("metal", [x, r0.top, zt + 0.1], [x, r0.top + 0.17, zt + 0.1], 0.025, "#2a2a2a"); }
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.34), new THREE.MeshStandardMaterial({ map: canvasTex(512, 92, (x, W, H) => { x.fillStyle = "#1f2b45"; x.fillRect(0, 0, W, H); x.strokeStyle = "#d8a84a"; x.lineWidth = 6; x.strokeRect(5, 5, W - 10, H - 10);
      x.fillStyle = "#f0c45a"; x.font = "bold 66px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name, W / 2, H / 2 + 3); }), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
    nb.position.set(0, 1.42, zt - 0.02); nb.rotation.y = PI; g.add(nb);
    // rudder (wood above the copper)
    Bs.box("matte", 0.18, 0.95, 0.42, 0, 1.0, r0.z - 0.22, HCOL.black, 0, 0, 0, 0.03); Bs.box("matte", 0.18, HD + KEEL + 0.25, 0.4, 0, (-HD - KEEL + 0.25) / 2 + 0.0, r0.z - 0.22, HCOL.tar, 0, 0, 0, 0.02);
    for (let i = 0; i < 4; i++) Bs.box("metal", 0.22, 0.05, 0.5, 0, -1.1 + i * 0.6, r0.z - 0.2, "#3a2a20", 0, 0, 0, 0.01); }
  // ---- bow: stem, figurehead (gilded lion), headrails, anchors at the catheads
  { const r1 = ring(1); Bs.rod("matte", [0, -r1.dep - KEEL, r1.z - 0.05], [0, r1.top + 0.1, r1.z + 0.25], 0.1, HCOL.black, 8);
    Bs.geo("gild", lumpGeo(3, 2), 0, 2.0, r1.z + 0.35, "#d8a84a", -0.3, 0, 0, 0.26, 0.32, 0.38); Bs.geo("gild", lumpGeo(5, 1), 0, 2.32, r1.z + 0.55, "#d8a84a", 0, 0, 0, 0.17, 0.17, 0.2);
    for (const sd of [1, -1]) { Bs.rod("gloss", [sd * 0.1, 2.05, r1.z + 0.4], [sd * 0.55, 2.3, r1.z - 1.2], 0.04, "#c9913b", 5); Bs.rod("gloss", [sd * 0.1, 1.75, r1.z + 0.3], [sd * 0.62, 1.95, r1.z - 1.3], 0.04, "#1a1816", 5);
      const s = 0.86, xa = sd * (hullXAtY(s, 1.6) + 0.25), za = ring(s).z; Bs.box("matte", 0.6, 0.16, 0.16, sd * (hullXAtY(s, 2.2) + 0.1), 2.25, za, "#1a1816", 0, 0, 0, 0.03);
      Bs.rod("metal", [xa, 2.1, za], [xa, 0.75, za], 0.04, "#2a2a2e"); Bs.rod("metal", [xa, 0.8, za], [xa, 0.55, za + 0.4], 0.035, "#2a2a2e"); Bs.rod("metal", [xa, 0.8, za], [xa, 0.55, za - 0.4], 0.035, "#2a2a2e");
      Bs.box("matte", 0.1, 0.1, 0.9, xa, 2.0, za, "#6e5236", 0, 0, 0, 0.02); } }
  // ---- deck furniture: gratings, capstan, wheel, boats, belfry, carronades
  for (const [z, w, d] of [[1.6, 1.1, 1.0], [0.4, 1.0, 0.8], [-1.8, 1.0, 0.9], [5.2, 0.8, 0.7]]) { Bs.box("matte", w, 0.16, d, 0, DY + 0.08, z, "#6e5236", 0, 0, 0, 0.03); for (let i = 0; i < 5; i++) Bs.box("matte", w - 0.1, 0.03, 0.04, 0, DY + 0.17, z - d / 2 + 0.1 + i * (d - 0.2) / 4, "#3a2a1e", 0, 0, 0, 0.01); }
  Bs.cyl("matte", 0.26, 0.3, 0.5, 10, 0, DY + 0.25, -2.6, "#7a5a3c"); for (let i = 0; i < 6; i++) Bs.box("matte", 0.9, 0.05, 0.05, 0, DY + 0.45, -2.6, "#8a6a48", 0, i * PI / 6, 0, 0.01);
  Bs.geo("matte", GC("swheel", () => new THREE.TorusGeometry(0.34, 0.035, 6, 18)), 0, DY + 0.65, -5.4, "#6e5236"); Bs.box("matte", 0.1, 0.6, 0.1, 0, DY + 0.3, -5.4, "#5e452e", 0, 0, 0, 0.02);
  for (const sd of [1, -1]) { const bz = 1.9; Bs.box("matte", 0.62, 0.3, 2.2, sd * 0.42, DY + 0.75, bz, "#e8e0cc", 0, 0, 0, 0.12); Bs.box("matte", 0.5, 0.12, 2.0, sd * 0.42, DY + 0.88, bz, "#5e452e", 0, 0, 0, 0.04); }
  for (const z of [1.0, 2.8]) Bs.box("matte", 1.6, 0.1, 0.12, 0, DY + 0.55, z, "#5e452e", 0, 0, 0, 0.02);
  for (const sd of [1, -1]) for (const z of [-3.4, -4.9, 5.6]) { const x = sd * (hullXAtY((z + HL / 2) / HL, DY + 0.3) - 0.45); Bs.box("matte", 0.36, 0.18, 0.5, x, DY + 0.1, z, "#7a5a3c", 0, 0, 0, 0.03); Bs.cyl("metal", 0.07, 0.09, 0.6, 8, x + sd * 0.1, DY + 0.28, z, "#24242a", 0, 0, PI / 2); }
  // ---- masts, tops, yards, sails, rigging
  const sailMat = new THREE.MeshStandardMaterial({ color: "#efe6d2", map: sailTex(), roughness: 0.9, side: THREE.DoubleSide }), sailsArr = [], furled = new THREE.Group(); g.add(furled);
  const Bf = new Bag(); const rope = "#2e2620", Rr = 0.016;
  for (const m of MASTS) { const H = m.h, y0 = DY, k = m.k, mz = m.z, s = (mz + HL / 2) / HL;
    Bs.cyl("matte", 0.13, 0.19, H * 0.58, 10, 0, y0 + H * 0.29, mz, "#8a6a48"); Bs.cyl("matte", 0.09, 0.12, H * 0.34, 8, 0, y0 + H * 0.68, mz - 0.05, "#8a6a48"); Bs.cyl("matte", 0.05, 0.07, H * 0.2, 8, 0, y0 + H * 0.9, mz - 0.07, "#8a6a48");
    Bs.box("matte", 1.25 * k, 0.1, 0.95, 0, y0 + H * 0.55, mz - 0.05, "#5e452e", 0, 0, 0, 0.03); Bs.box("matte", 0.9 * k, 0.07, 0.4, 0, y0 + H * 0.82, mz - 0.07, "#5e452e", 0, 0, 0, 0.02);
    Bs.geo("matte", SPH(), 0, y0 + H + 0.02, mz - 0.07, "#d8c8a0", 0, 0, 0, 0.09, 0.09, 0.09);
    const yards = [{ y: y0 + H * 0.45, w: 6.4 * k }, { y: y0 + H * 0.76, w: 4.9 * k }, { y: y0 + H * 0.95, w: 3.2 * k }];
    yards.forEach((yd, i) => { Bs.cyl("matte", 0.055, 0.075, yd.w, 8, 0, yd.y, mz + 0.18, "#5e452e", 0, 0, PI / 2);
      if (m.mizzen && i === 0) return;
      const bot = i === 0 ? y0 + 1.5 : yards[i - 1].y + 0.08, sh = yd.y - bot - 0.06, wTop = yd.w * 0.93, wBot = i === 0 ? yd.w * 0.95 : yards[i - 1].w * 0.9;
      const geo = new THREE.PlaneGeometry(1, sh, 8, 6), pa = geo.attributes.position;
      for (let v = 0; v < pa.count; v++) { const yy = pa.getY(v) / sh + 0.5; pa.setX(v, pa.getX(v) * lerp(wBot, wTop, yy)); }
      const base = Float32Array.from(pa.array), me = new THREE.Mesh(geo, sailMat); me.position.set(0, yd.y - sh / 2 - 0.05, mz + 0.26); me.castShadow = true; me.receiveShadow = true; g.add(me);
      sailsArr.push({ me, base, sw: Math.max(wTop, wBot), sh, ph: R() * 6 });
      Bf.cyl("cloth", 0.15, 0.15, yd.w * 0.82, 8, 0, yd.y - 0.15, mz + 0.22, "#e6dcc6", 0, 0, PI / 2); });
    // shrouds + ratlines (lower), topmast shrouds, backstays
    for (const sd of [1, -1]) { const xc = sd * (hullXAtY(s, 1.9) + 0.24), topY = y0 + H * 0.55, sh = [];
      for (let i = 0; i < 4; i++) { const a = [xc, 1.95, mz - 0.95 + i * 0.36], b = [sd * 0.5 * k, topY, mz - 0.1 + (i - 1.5) * 0.08]; sh.push([a, b]); Bs.rod("matte", a, b, Rr, rope, 4); }
      for (let l = 1; l < 9; l++) { const t = l / 9; for (let i = 0; i < 3; i++) { const p0 = sh[i][0].map((v, j) => lerp(v, sh[i][1][j], t)), p1 = sh[i + 1][0].map((v, j) => lerp(v, sh[i + 1][1][j], t)); Bs.rod("matte", p0, p1, 0.008, rope, 3); } }
      for (let i = 0; i < 3; i++) Bs.rod("matte", [sd * 0.55 * k, topY, mz - 0.4 + i * 0.3], [sd * 0.12, y0 + H * 0.82, mz - 0.07], 0.012, rope, 3);
      Bs.rod("matte", [sd * 0.1, y0 + H * 0.84, mz - 0.07], [sd * (hullXAtY(cl(s - 0.16), 1.9) + 0.2), 1.95, mz - 2.2], 0.012, rope, 3);
      for (const yd of yards) Bs.rod("matte", [sd * yd.w / 2, yd.y, mz + 0.18], [sd * 0.4, yd.y + 0.9, mz], 0.008, rope, 3); }
  }
  // stays + bowsprit + jib boom
  const rb = ring(1), bsA = [0, 2.1, 5.8], bsB = [0, 3.6, 10.4], jbB = [0, 4.15, 12.4];
  Bs.rod("matte", bsA, bsB, 0.12, "#8a6a48", 8); Bs.rod("matte", [0, 3.3, 9.6], jbB, 0.07, "#8a6a48", 6); Bs.box("matte", 0.36, 0.3, 0.3, 0, 3.55, 10.25, "#5e452e", 0, 0, 0, 0.04);
  const [fm, mm, zm] = MASTS;
  Bs.rod("matte", [0, DY + fm.h * 0.55, fm.z], [0, 3.45, 10.1], 0.022, rope, 4); Bs.rod("matte", [0, DY + fm.h * 0.82, fm.z - 0.07], jbB, 0.016, rope, 4);
  Bs.rod("matte", [0, DY + mm.h * 0.55, mm.z], [0, DY + 0.5, fm.z - 0.25], 0.022, rope, 4); Bs.rod("matte", [0, DY + mm.h * 0.82, mm.z - 0.05], [0, DY + fm.h * 0.56, fm.z - 0.05], 0.016, rope, 4);
  Bs.rod("matte", [0, DY + zm.h * 0.55, zm.z], [0, DY + 2.0, mm.z - 0.2], 0.016, rope, 4); Bs.rod("matte", [0, DY + zm.h * 0.82, zm.z - 0.05], [0, DY + mm.h * 0.56, mm.z - 0.05], 0.012, rope, 4);
  Bs.rod("matte", [0, 3.0, 10.0], [0, rb.top - 0.6, rb.z + 0.1], 0.016, rope, 4);   // bobstay
  // jib + fore staysail (triangles), spanker on the mizzen gaff
  const tri = (a, b, c) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 0, 0, 0], 2)); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, sailMat); me.castShadow = true; g.add(me); sailsArr.push({ me, tri: true }); return me; };
  tri([0, DY + fm.h * 0.8, fm.z + 0.2], [0, 4.1, 12.2], [0, 2.95, 7.6]); tri([0, DY + fm.h * 0.52, fm.z + 0.2], [0, 3.45, 9.9], [0, 2.4, 5.6]);
  { const sp = new THREE.PlaneGeometry(3.4, 4.0, 6, 5); sp.rotateY(PI / 2); const spb = Float32Array.from(sp.attributes.position.array), spm = new THREE.Mesh(sp, sailMat);
    spm.position.set(0, DY + 3.15, zm.z - 1.85); spm.castShadow = true; g.add(spm); sailsArr.push({ me: spm, base: spb, sw: 3.4, sh: 4.0, ph: 1.3, gaff: true });
    Bs.rod("matte", [0, DY + 5.3, zm.z - 0.1], [0, DY + 5.05, zm.z - 3.7], 0.055, "#5e452e", 6); Bs.rod("matte", [0, DY + 1.1, zm.z - 0.1], [0, DY + 1.1, zm.z - 3.9], 0.06, "#5e452e", 6);
    Bf.cyl("cloth", 0.17, 0.17, 3.2, 8, 0, DY + 5.0, zm.z - 1.9, "#e6dcc6", PI / 2, 0, 0); Bf.rod("cloth", [0, 3.75, 10.6], [0, 3.15, 8.2], 0.12, "#e6dcc6", 8); }
  Bs.build(g); Bf.build(furled);
  // ---- flags: red ensign on the stern staff, long pennant at the main truck
  const fl = makeFlag(flag, 1.5, 0.95); { const r0 = ring(0); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.9, 6), P.M("#5e452e")); pole.position.set(0, r0.top + 0.8, r0.z - 0.25); pole.rotation.x = -0.35; g.add(pole);
    fl.position.set(0, r0.top + 1.45, r0.z - 0.55); fl.rotation.y = -PI / 2; g.add(fl); }
  const pen = makeFlag("pen", 2.2, 0.18); pen.position.set(0, DY + mm.h + 0.1, mm.z - 0.07); pen.rotation.y = -PI / 2; g.add(pen);
  // ---- copper plates + iron fastenings near the copper edge + bolt spot
  const cuU = { uK: { value: copper }, uEm: { value: 0.14 }, uSwA: { value: new THREE.Vector4() }, uSwP: { value: new THREE.Vector4() } };
  const plates = buildPlates(seed * 7 + 3, cuU); plates.forEach((p) => g.add(p));
  { const Bi = new Bag(); const nrm = V();
    for (const sd of [1, -1]) for (let i = 0; i < 30; i++) { const s = 0.06 + i * 0.03, a0 = aAtY(s, CU_TOP + 0.1), a = sd > 0 ? a0 : 1 - a0; hullP(s, a, pt); hullN(s, a, nrm);
      const o = [pt[0] + nrm.x * 0.012, pt[1] + nrm.y * 0.012, pt[2] + nrm.z * 0.012]; Bi.geo("rust", GC("bolthd", () => new THREE.CylinderGeometry(0.03, 0.035, 0.025, 8)), o[0], o[1], o[2], P.tint(i % 4 ? "#3a2c26" : "#6b3a22", R, 0.1), 0, 0, sd * PI / 2 * 0.98 + (nrm.y * sd) * 0.6);
      if (i % 5 === 2) Bi.box("rust", 0.012, 0.16, 0.05, o[0] + nrm.x * 0.004, o[1] - 0.09, o[2], "#7a4426", 0, 0, 0, 0.004); }
    Bi.build(g); }
  const boltSpot = new THREE.Object3D(); boltSpot.name = "boltSpot";
  { const s = 0.386, A = aOfV(s, 0.93).a, a = 1 - A, nrm = hullN(s, a); hullP(s, a, pt); const off = 0.014 + 9 * 0.0032 + 0.004;
    boltSpot.position.set(pt[0] + nrm.x * off, pt[1] + nrm.y * off, pt[2] + nrm.z * off); boltSpot.quaternion.setFromUnitVectors(V(0, 0, 1), nrm); g.add(boltSpot);
    const Bb = new Bag(); for (const [ds, dv] of [[-0.035, 0], [0.035, 0], [0.0, -0.28]]) { const s2 = s + ds, A2 = aOfV(s2, 0.93 + dv).a, a2 = 1 - A2, n2 = hullN(s2, a2); hullP(s2, a2, pt);
      Bb.geo("rust", SPH(), pt[0] + n2.x * off, pt[1] + n2.y * off, pt[2] + n2.z * off, "#5a3020", 0, 0, 0, 0.045, 0.045, 0.045);
      Bb.box("rust", 0.01, 0.2, 0.06, pt[0] + n2.x * (off - 0.003), pt[1] - 0.11, pt[2], "#7a4022", 0, 0, 0, 0.004); }
    Bb.build(g); }
  // ---- API
  const foulG = new THREE.Group(); foulG.name = "foul"; g.add(foulG); let foul = null;
  g.userData = { L: HL, plates, cuU, boltSpot, sails: sailsArr, furled, flag: fl, pennant: pen, hullMat: hm,
    setCopper(k) { cuU.uK.value = cl(k); for (const p of plates) p.visible = k > 0.0005; },
    setFoul(k) { if (!foul && k <= 0) { foulG.visible = false; return; } if (!foul) foul = buildFoul(foulG, foulSeed ?? seed * 13 + 5); foul.set(k); },
    setSails(on) { for (const s of sailsArr) s.me.visible = !!on; furled.visible = !on; },
    animate(t, k = 0.6) {
      for (const s of sailsArr) { if (s.tri || !s.me.visible) continue; const pa = s.me.geometry.attributes.position;
        for (let i = 0; i < pa.count; i++) { const bx = s.base[i * 3], by = s.base[i * 3 + 1], bz = s.base[i * 3 + 2];
          const u = s.gaff ? (bz / s.sw + 0.5) : (bx / s.sw + 0.5), v = by / s.sh + 0.5;
          const bul = (0.1 + 0.8 * k) * (1 - (2 * u - 1) ** 2) * (0.45 + 0.55 * Math.sin(PI * v)) + 0.035 * Math.sin(t * 5.2 + u * 6 + v * 3 + s.ph) * (0.4 + k);
          if (s.gaff) pa.setXYZ(i, bul * 0.7, by, bz); else pa.setXYZ(i, bx, by, bz + bul * (s.sh > 2.5 ? 1 : 0.75)); }
        pa.needsUpdate = true; s.me.geometry.computeVertexNormals(); }
      fl.userData.animate(t); pen.userData.animate(t * 1.3); } };
  g.userData.setSails(sails); g.userData.setCopper(copper); g.userData.setFoul(0);
  P.shadowAll(g); plates.forEach((p) => (p.castShadow = false)); g.traverse((o) => { if (o.name === "foul") o.traverse((c) => (c.castShadow = false)); });
  return g;
}

// =====================================================================================================================
// MINI SHIPS (fleet + Saintes): one simplified prototype per kind, every material an InstancedMesh (few draw calls)
function miniProto({ sails = true, copper = true, decks = 1, flag = "red" }) {
  const B = new Bag(), tmp = new THREE.Group();
  const bandF = decks > 1 ? (y) => (y > 0.62 && y < 0.98) || (y > 1.3 && y < 1.75) : (y) => y > 1.24 && y < 1.82;
  const colTop = (x, y) => (y < 0.2 ? C(copper ? "#1d1b1a" : HCOL.tar) : bandF(y) ? C(decks > 1 ? "#d8b46a" : HCOL.ochre) : C("#1d1b1a"));
  const up = hullSurface(16, 5, () => 0, (s) => aAtY(s, CU_TOP), colTop), up2 = hullSurface(16, 5, (s) => 1 - aAtY(s, CU_TOP), () => 1, colTop);
  // flip winding on the second strip is already handled by hullSurface (same a direction)
  B.add("paintD", up, new THREE.Matrix4(), null); B.add("paintD", up2, new THREE.Matrix4(), null);
  const low = hullSurface(16, 8, (s) => aAtY(s, CU_TOP), (s) => 1 - aAtY(s, CU_TOP));
  B.add(copper ? "copper" : "matte", low, new THREE.Matrix4(), copper ? "#d9783a" : HCOL.tar);
  { const pos = [], idx = []; for (let i = 0; i <= 16; i++) { const s = 0.012 + i / 16 * 0.968, r = ring(s), x = Math.max(0.03, hullXAtY(s, DY)); pos.push(x, DY, r.z, -x, DY, r.z); if (i < 16) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); dg.setIndex(idx); dg.computeVertexNormals(); B.add("matte", dg, new THREE.Matrix4(), "#b48e62"); }
  if (decks > 1) for (const sd of [1, -1]) for (let i = 0; i < 14; i++) { const s = 0.14 + i * 0.054; for (const y of [0.8, 1.52]) B.box("matte", 0.06, 0.2, 0.24, sd * (hullXAtY(s, y) + 0.01), y, ring(s).z, "#141210", 0, 0, 0, 0.01); }
  else for (const sd of [1, -1]) for (let i = 0; i < 13; i++) { const s = 0.16 + i * 0.0567; B.box("matte", 0.06, 0.24, 0.28, sd * (hullXAtY(s, 1.52) + 0.01), 1.52, ring(s).z, "#141210", 0, 0, 0, 0.01); }
  for (const m of MASTS) { const H = m.h * (decks > 1 ? 1.1 : 1); B.cyl("matte", 0.12, 0.17, H, 6, 0, DY + H / 2, m.z, "#8a6a48"); B.box("matte", 1.1 * m.k, 0.1, 0.8, 0, DY + H * 0.55, m.z, "#5e452e", 0, 0, 0, 0.03);
    const ys = [0.45, 0.76, 0.95].map((v) => DY + H * v), ws = [6.4, 4.9, 3.2].map((v) => v * m.k);
    ys.forEach((y, i) => { B.cyl("matte", 0.06, 0.06, ws[i], 5, 0, y, m.z + 0.18, "#5e452e", 0, 0, PI / 2);
      if (m.mizzen && i === 0) return;
      if (sails) { const bot = i === 0 ? DY + 1.5 : ys[i - 1] + 0.08, sh = y - bot; B.box("cloth", ws[i] * 0.92, sh, 0.12, 0, y - sh / 2, m.z + 0.42, "#efe6d2", -0.06, 0, 0, 0.05); B.box("cloth", ws[i] * 0.6, sh * 0.8, 0.12, 0, y - sh / 2, m.z + 0.58, "#efe6d2", -0.06, 0, 0, 0.05); }
      else B.cyl("cloth", 0.14, 0.14, ws[i] * 0.8, 6, 0, y - 0.15, m.z + 0.22, "#e6dcc6", 0, 0, PI / 2); });
    for (const sd of [1, -1]) B.rod("matte", [sd * 1.95, 1.95, m.z - 0.5], [sd * 0.3, DY + H * 0.55, m.z], 0.03, "#2e2620", 3); }
  B.rod("matte", [0, 2.1, 5.8], [0, 3.6, 10.4], 0.12, "#8a6a48", 6); B.rod("matte", [0, DY + MASTS[0].h * 0.55, MASTS[0].z], [0, 3.5, 10.2], 0.03, "#2e2620", 3);
  if (sails) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, DY + MASTS[0].h * 0.8, MASTS[0].z + 0.2, 0, 3.9, 10.6, 0, 2.95, 7.4], 3)); geo.computeVertexNormals(); B.add("cloth", geo, new THREE.Matrix4(), "#efe6d2");
    B.box("cloth", 0.1, 3.6, 3.0, 0, DY + 3.0, MASTS[2].z - 1.8, "#efe6d2", 0, 0, 0, 0.04); }
  const fc = flag === "white" ? "#f2efe6" : "#b8282a", r0 = ring(0);
  B.box("cloth", 0.05, 0.9, 1.4, 0, r0.top + 1.3, r0.z - 0.8, fc, 0, 0, 0, 0.02); if (flag === "red") B.box("cloth", 0.06, 0.45, 0.68, 0, r0.top + 1.53, r0.z - 0.4, "#23336b", 0, 0, 0, 0.02);
  B.box("cloth", 0.05, 0.42, 4.6, 0, DY + MASTS[1].h + 0.2, MASTS[1].z - 2.3, flag === "white" ? "#f6f3ea" : "#c42a2a", 0, 0, 0, 0.02);   // V2: long masthead pennant: red = British, white = French (readable at fleet scale)
  B.build(tmp); return tmp.children.map((me) => ({ geo: me.geometry, mat: me.material, cast: me.castShadow }));
}
function instancedFleet(parent, proto, n) {
  const list = proto.map(({ geo, mat, cast }) => { const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), ps = V(), sc = V();
  return { list, tint(i, c) { for (const im of list) { im.setColorAt(i, c); im.instanceColor.needsUpdate = true; } }, set(i, pos, yaw, roll, pitch, s) { e.set(pitch, yaw, roll, "YXZ"); q.setFromEuler(e); m4.compose(ps.set(...pos), q, sc.set(s, s, s)); for (const im of list) im.setMatrixAt(i, m4); },
    done() { for (const im of list) im.instanceMatrix.needsUpdate = true; } };
}

// =====================================================================================================================
// POSES (pure functions of the voice frame f)
const BEACH_Y = (() => {   // careened: lowest hull point rests `sink` into the sand (computed once from the hull + terrain, pure)
  const B = ALARM.beach, rz = -B.heel, pt = [0, 0, 0]; let need = -1e9;
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 40; j++) { const s = 0.04 + i / 24 * 0.92; hullP(s, j / 40, pt); if (j === 20) pt[1] -= KEEL;
    const x1 = pt[0] * Math.cos(rz) - pt[1] * Math.sin(rz), y1 = pt[0] * Math.sin(rz) + pt[1] * Math.cos(rz), wx = B.pos[0] + pt[2], wz = B.pos[1] - x1;   // yaw PI/2: local z -> +X, local x -> -Z
    need = Math.max(need, terrainH(wx, wz) - B.sink - y1); }
  return need; })();
const OLD_X = (() => { const F = OLDSHIP.fouling, f0 = F.f[0], f1 = F.f[1], vel = (f) => lerp(1, 0.25, sm(f0, 721, f)); const T = [0]; let acc = 0;
  for (let f = f0; f < f1; f++) { acc += (vel(f) + vel(f + 1)) / 2; T.push(acc); } return (f) => { const u = cl(f - f0, 0, f1 - f0), i = Math.min(T.length - 2, Math.floor(u)), k = u - i; return lerp(F.x[0], F.x[1], lerp(T[i], T[i + 1], k) / acc); }; })();
function hoistPose(f, end) {
  const H = ALARM.hoist, Hn = ALARM.hoistEnd;
  const lift = end ? (f < END - 12 ? H.lift1 : H.lift0) : lerp(H.lift0, H.lift1, s5((f - H.liftF[0]) / (H.liftF[1] - H.liftF[0])));   // V2: stays up through the end; drops to lift0 on the cut 1918 (hidden by the cut) -> END = f 0
  const amp = end ? 0.016 * (1 - sm(END - 60, END - 8, f)) : 0.016 * sm(38, 58, f);
  const roll = amp * Math.sin(TAU * 21 * f / END) + (end ? 0 : 0.008 * Math.sin(PI * cl((f - H.liftF[0]) / (H.liftF[1] - H.liftF[0])))), pitch = amp * 0.45 * Math.sin(TAU * 13 * f / END + 1.1);
  const p = end ? Hn.pos : H.pos;
  return { pos: [p[0], WATER_Y + lift, p[1]], yaw: end ? Hn.yaw : H.yaw, roll, pitch, lift, copperK: 1, sailK: 0.18, sails: true, mode: end ? "hoistEnd" : "hoist" };
}
/** HMS Alarm pose for voice frame f (copper_layout ALARM windows). lift = waterline height above WATER_Y (hoist) */
export function alarmAt(f) {
  const A = ALARM, t = f / 30;
  if (f < A.dock.f[0]) return hoistPose(f, false);
  if (f <= A.dock.f[1]) { const ck = A.dock.copperK, k = lerp(ck[0][1], ck[1][1], cl((f - ck[0][0]) / (ck[1][0] - ck[0][0])));
    return { pos: [A.dock.pos[0], DOCK_Y + 0.75 + HD + KEEL, A.dock.pos[1]], yaw: A.dock.yaw, roll: 0, pitch: 0, lift: 0, copperK: k, sailK: 0, sails: false, mode: "dock" }; }
  if (f <= A.voyage.f[1]) { const k = (f - A.voyage.f[0]) / (A.voyage.f[1] - A.voyage.f[0]), u = trap(k, 0.16), p = VOY.getPointAt(u), tg = VOY.getTangentAt(cl(u, 0.002, 0.998));
    let yaw = Math.atan2(tg.x, tg.z); if (k > 0.78) { let dy = A.beach.yaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * sm(0.78, 1, k); }
    const sp = Math.sin(PI * cl(k));
    return { pos: [p.x, WATER_Y + 0.12 + 0.035 * Math.sin(t * 1.7) + 0.015 * Math.sin(t * 2.9), p.z], yaw, roll: 0.05 * sp + 0.022 * Math.sin(t * 1.15), pitch: 0.016 * Math.sin(t * 1.45 + 1),
      lift: 0.12, copperK: 1, sailK: lerp(0.35, 1, sm(0, 0.1, k)) * lerp(1, 0.55, sm(0.85, 1, k)), sails: true, mode: "voyage" }; }
  if (f < A.hoistEnd.f[0]) return { pos: [A.beach.pos[0], BEACH_Y, A.beach.pos[1]], yaw: A.beach.yaw, roll: -A.beach.heel, pitch: 0.012, lift: 0, copperK: 1, sailK: 0, sails: false, mode: "beach" };
  return hoistPose(f, true);
}
/** the OLD uncoppered ship: moored in the channel, then the fouling pass along the PILE (slows to 25 %). visible only 475..733 */
/** V2 race: x of the fouled (k = 1) or the clean twin (k = 0) bow position along +X */
export function raceX(f, fouled) { const R = OLDSHIP.race, u = Math.max(0, f - R.f[0]);
  if (!fouled) return R.x0 + R.v * u;
  const a = R.slowF[0] - R.f[0], b = R.slowF[1] - R.f[0]; let x = R.x0 + R.v * Math.min(u, a);
  if (u > a) { const d = Math.min(u, b) - a, L = b - a; x += R.v * d - (R.v - R.vSlow) * d * d / (2 * L); }   // linear speed drop v -> vSlow over [a, b]
  if (u > b) x += R.vSlow * (u - b); return x; }
export function cleanShipAt(f) { const R = OLDSHIP.race, t = f / 30, visible = f >= R.f[0] && f <= R.f[1];
  return { pos: [raceX(f, false), WATER_Y + 0.3 + 0.03 * Math.sin(t * 1.6 + 1), R.zC], yaw: PI / 2, roll: 0.025 + 0.012 * Math.sin(t * 1.2), pitch: 0.012 * Math.sin(t * 1.5), foulK: 0, sailK: 0.95, sails: true, visible }; }
export function oldShipAt(f) {
  const t = f / 30, O = OLDSHIP, visible = f >= O.moored.f[0] && f <= O.fouling.f[1];
  if (f >= O.moorV2.f[0] && f < O.race.f[0]) return { pos: [O.moorV2.pos[0], WATER_Y + 0.3 + O.moorV2.lift + 0.02 * Math.sin(t * 1.3), O.moorV2.pos[1]], yaw: PI / 2, roll: 0.01 * Math.sin(t * 0.9), pitch: 0.006 * Math.sin(t * 1.2),
    foulK: cl((f - HERO.foul[0]) / (HERO.foul[1] - HERO.foul[0])), sailK: 0, sails: false, visible };
  if (f >= O.race.f[0]) { const slow = sm(O.race.slowF[0], O.race.slowF[1], f);
    return { pos: [raceX(f, true), WATER_Y + 0.3 + 0.03 * Math.sin(t * 1.5), O.race.zF], yaw: PI / 2, roll: 0.025 * (1 - slow) + 0.012 * Math.sin(t * 1.1), pitch: 0.012 * Math.sin(t * 1.4), foulK: 1, sailK: lerp(0.95, 0.35, slow), sails: true, visible }; }
  if (f < O.fouling.f[0]) return { pos: [O.moored.pos[0], WATER_Y + 0.3 + 0.03 * Math.sin(t * 1.3), O.moored.pos[1]], yaw: O.moored.yaw, roll: 0.018 * Math.sin(t * 0.9), pitch: 0.01 * Math.sin(t * 1.2), foulK: 0, sailK: 0, sails: false, visible };
  const x = OLD_X(f), slow = sm(O.fouling.f[0], 721, f);
  return { pos: [x, WATER_Y + 0.3 + 0.03 * Math.sin(t * 1.5), O.fouling.z], yaw: O.fouling.yaw, roll: 0.03 * (1 - slow) + 0.015 * Math.sin(t * 1.1), pitch: 0.012 * Math.sin(t * 1.4),
    foulK: cl((f - HERO.foul[0]) / (HERO.foul[1] - HERO.foul[0])), sailK: lerp(0.9, 0.35, slow), sails: true, visible, speed: lerp(1, 0.25, slow) };
}
// Saintes (12 Apr 1782): French line sails -X (gap near x 44 at f 1684), 3 British ships cut through the gap toward -Z (1640..1728)
const FR_LINE = { z: (x) => -31 + (x - 44) * -0.25, gapX: 44, sp: 7.2, gap: 12.5, v: 0.025 };
const FR_X0 = (() => { const xs = []; const dx = Math.cos(Math.atan(0.25)); let x = FR_LINE.gapX - FR_LINE.gap * dx / 2; for (let i = 0; i < 3; i++) { xs.unshift(x); x -= FR_LINE.sp * dx; }
  x = FR_LINE.gapX + FR_LINE.gap * dx / 2; for (let i = 0; i < 4; i++) { xs.push(x); x += FR_LINE.sp * dx; } return xs; })();
const BR_PATH = [[48.6, -12.0], [43.2, -40.5]];
export function saintesAt(f) {
  const t = f / 30, ff = cl(f, 1600, 1740) - 1684, yawF = Math.atan2(-1, 0.25);
  const french = FR_X0.map((x0, i) => { const x = x0 - FR_LINE.v * ff; return { pos: [x, WATER_Y + 0.08 + 0.03 * Math.sin(t * 1.3 + i), FR_LINE.z(x)], yaw: yawF, roll: 0.03 + 0.015 * Math.sin(t * 1.1 + i * 2), pitch: 0.01 * Math.sin(t * 1.4 + i) }; });
  const p = s5((f - 1640) / (1728 - 1640)) * 0.85 + 0.15 * cl((f - 1640) / 88), [a, b] = BR_PATH, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), yawB = Math.atan2(dx, dz);
  const british = [0, 1, 2].map((i) => { const u = p - (i * 7.4) / L; return { pos: [a[0] + dx * u, WATER_Y + 0.28 + 0.03 * Math.sin(t * 1.6 + i * 1.3), a[1] + dz * u], yaw: yawB, roll: -0.04 + 0.015 * Math.sin(t * 1.2 + i), pitch: 0.012 * Math.sin(t * 1.5 + i) }; });
  return { french, british, gapX: FR_LINE.gapX - FR_LINE.v * ff };
}

// =====================================================================================================================
// TERRAIN + WATER MESHES
function groundInfo(x, z, h, out) {   // colour + paving kind (0 none, 1 granite slabs, 2 setts)
  const n = fbm(x * 0.21, z * 0.21), n2 = vnoise(x * 1.3, z * 1.3), L = landD(x, z);
  if (L < 0) { const warm = natural(x, z) || x > 10; out.copy(warm ? C("#e8d6a0") : C("#6f7f80")).lerp(warm ? C("#c9b47e") : C("#4f5f62"), sm(-0.8, -2.6, h)); return 0; }
  if (natural(x, z)) {   // beach + headland + tropical back
    const sand = C("#f1dfb0").lerp(C("#f6e8c4"), n2), wet = C("#d6bd86"), grass = C("#76aa48").lerp(C("#9cc25a"), n), rockc = C("#9a8c74");
    out.copy(sand).lerp(wet, (1 - sm(0.1, 1.3, L)) * 0.85);
    const g = sm(0.45, 0.62, n + (z - 50) * 0.04 + (x < 26 ? 0.25 : 0) - (Math.hypot(x - 44, z - 41) < 11 ? 0.6 : 0)) * sm(1.5, 3.5, L); out.lerp(grass, g);
    if (x < 26 && z < 36) out.lerp(rockc.clone().lerp(grass, n2 * 0.6), 0.55 * sm(0.5, 1.2, h));
    return 0; }
  if (x < -46 && z >= 17) { out.copy(C("#a28a6a").lerp(C("#8e7a5e"), n)); if (vnoise(x * 0.5, z * 0.5) > 0.62) out.lerp(C("#d4b47e"), 0.5); return 0; }   // yard earth + sawdust
  if (x < -14 && z >= 17 && z < 46) { out.copy(C("#a5a195").lerp(C("#979387"), n2)); return 1; }    // dock surround: granite slabs
  if (z >= 46 && x < -14) { out.copy(C("#a99c84").lerp(C("#8f8a6e"), n)); if (n > 0.55) out.lerp(C("#7a9258"), 0.35); return 0; }
  if (x > -14.5 && x < 14 && z >= 50) { out.copy(C("#a39d90").lerp(C("#958f84"), n2)); return 1; }   // hoist quay
  // England town: setts in the streets, a green churchyard, grey stone yards
  if (x > -58.5 && x < -45.5 && z > -48 && z < -31) { out.copy(C("#6f8f52").lerp(C("#86a060"), n)); return 0; }
  out.copy(C("#9c9890").lerp(C("#b2aea4"), n2)); return 2;
}
function buildTerrain() {
  const { x0, x1, z0, z1 } = BOARD, st = 0.5, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), N1 = nx + 1;
  const Hs = new Float32Array(N1 * (nz + 1)), pos = [], col = [], pave = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = terrainH(x, z); Hs[j * N1 + i] = h; pos.push(x, h, z); pave.push(groundInfo(x, z, h, c)); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * st, z = z0 + (j + 0.5) * st; if (inPit(x, z, -0.25)) continue;   // the dock pit is built from stone blocks
    const a = j * N1 + i; idx.push(a, a + N1, a + 1, a + 1, a + N1, a + N1 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aPave", new THREE.Float32BufferAttribute(pave, 1)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aPave; varying float vPave; varying vec3 vGW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz; vPave = aPave;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vGW; varying float vPave; float gh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { float g = gn(vGW.xz * 2.6) * 0.55 + gn(vGW.xz * 9.0) * 0.3 + gn(vGW.xz * 0.7) * 0.15; diffuseColor.rgb *= 0.86 + 0.26 * g;
    if (vPave > 0.5) { vec2 sz = vPave > 1.5 ? vec2(0.34, 0.26) : vec2(1.15, 0.62); vec2 p = vGW.xz / sz; float row = floor(p.y); p.x += gh(vec2(row, 1.0)) * 0.9 + row * 0.5;
      vec2 f = fract(p), id = floor(p); vec2 dd = min(f, 1.0 - f) * sz; float jd = min(dd.x, dd.y);
      float joint = 1.0 - smoothstep(0.012, vPave > 1.5 ? 0.04 : 0.03, jd); float k = clamp(vPave > 1.5 ? vPave - 1.0 : vPave, 0.0, 1.0);
      diffuseColor.rgb *= mix(1.0, (0.9 + 0.16 * gh(id)) * (1.0 - 0.45 * joint), k); } }`); };
  mat.customProgramCacheKey = () => "cwTerrain";
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.name = "terrain";
  const group = new THREE.Group(); group.add(mesh);
  const heightAt = (x, z) => { const fx = cl((x - x0) / st, 0, nx - 1e-4), fz = cl((z - z0) / st, 0, nz - 1e-4), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    const a = Hs[j * N1 + i], b = Hs[j * N1 + i + 1], cc = Hs[(j + 1) * N1 + i], dd = Hs[(j + 1) * N1 + i + 1]; return lerp(lerp(a, b, u), lerp(cc, dd, u), w); };
  return { mesh, group, heightAt: (x, z) => (inPit(x, z) ? dockY(x, z) : heightAt(x, z)), exact: terrainH };
}
function buildWater() {
  const { x0, x1, z0, z1 } = BOARD, st = 0.5, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), N1 = nx + 1;
  const pos = [], col = [], idx = [], H = new Float32Array(N1 * (nz + 1)), c = new THREE.Color();
  const wS = C("#8fe9d8"), wM = C("#33c2c4"), wD = C("#1a8aa6"), cS = C("#86b8c0"), cM = C("#4f8fa8"), cD = C("#2c6582"), foam = C("#eefcf8");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = terrainH(x, z), dp = WATER_Y - h; H[j * N1 + i] = h;
    const warm = sm(6, 30, x + (z > 10 ? 6 : -4)) * (z > -6 ? 1 : 0.55);
    pos.push(x, 0, z); const a = C("#000").copy(cS).lerp(cM, sm(0.15, 1.1, dp)).lerp(cD, sm(1.2, 2.6, dp)), b = c.copy(wS).lerp(wM, sm(0.1, 0.9, dp)).lerp(wD, sm(1.0, 2.4, dp));
    c.copy(a).lerp(b, warm); c.lerp(foam, (1 - sm(0.02, natural(x, z) ? 0.22 : 0.05, dp)) * 0.85); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * N1 + i, hs = [H[a], H[a + 1], H[a + N1], H[a + N1 + 1]];
    if (Math.min(...hs) > WATER_Y + 0.05) continue; const x = x0 + (i + 0.5) * st, z = z0 + (j + 0.5) * st; if (inPit(x, z, 0.3)) continue;
    idx.push(a, a + N1, a + 1, a + 1, a + N1, a + N1 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const U = { uT: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.05, envMapIntensity: 1.0 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    const W = `uniform float uT; float wv(vec2 p){ return 0.04*sin(p.x*0.9 + uT*1.6) + 0.03*sin(p.y*1.3 - uT*1.9 + p.x*0.4) + 0.018*sin((p.x + p.y)*2.3 + uT*2.7) + 0.01*sin(p.x*4.1 - p.y*3.3 - uT*3.6); }`;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + W)
      .replace("#include <beginnormal_vertex>", `vec2 wp0 = position.xz; float h0 = wv(wp0); vec3 objectNormal = normalize(vec3(-(wv(wp0 + vec2(0.12, 0.0)) - h0) / 0.12, 1.0, -(wv(wp0 + vec2(0.0, 0.12)) - h0) / 0.12));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1.0, 0.0, 0.0);
      #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + wv(position.xz), position.z);");
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.12;"); };
  mat.customProgramCacheKey = () => "cwWater";
  const m = new THREE.Mesh(g, mat); m.position.y = WATER_Y; m.receiveShadow = true; m.castShadow = false; m.name = "water"; m.frustumCulled = false;
  m.userData.update = (t) => { U.uT.value = t; }; m.userData.U = U;
  return m;
}

// =====================================================================================================================
// BOARD LIFE (pure functions of t)
function gullFlocks(parent) {
  const F = [{ c: [-30, -14], r: 8, h: 11, n: 4, w: 0.3 }, { c: [4, 30], r: 11, h: 12, n: 5, w: -0.22 }, { c: [46, 48], r: 7, h: 9, n: 4, w: 0.38 }, { c: [8, -28], r: 10, h: 13, n: 4, w: -0.3 }];
  const bodyM = P.M("#f4f2ec", 0.7), wingM = P.M("#c9ccd2", 0.7), tipM = P.M("#2a2a2e", 0.6), beakM = P.M("#e8a838", 0.5), gulls = [];
  F.forEach((fl, fi) => { for (let i = 0; i < fl.n; i++) { const g = new THREE.Group(), R = P.rng(fi * 10 + i + 50);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), bodyM); b.scale.set(0.11, 0.1, 0.3); g.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), bodyM); hd.position.set(0, 0.05, 0.28); g.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 6), beakM); bk.rotation.x = PI / 2; bk.position.set(0, 0.04, 0.38); g.add(bk);
    const wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.08, 0.03, 0); const wm = new THREE.Mesh(P.rbox(0.5, 0.025, 0.2, 0.01), wingM); wm.position.x = s * 0.25; p.add(wm);
      const tp = new THREE.Mesh(P.rbox(0.18, 0.026, 0.14, 0.01), tipM); tp.position.x = s * 0.55; p.add(tp); g.add(p); return p; });
    g.scale.setScalar(1.2); parent.add(g); gulls.push({ g, wings, fl, r: fl.r * (0.7 + R() * 0.5), ph: R() * 6.28, hh: fl.h + R() * 3, sp: fl.w * (0.85 + R() * 0.3), fq: 7 + R() * 2 }); } });
  return (t) => { for (const q of gulls) { const a = q.ph + t * q.sp, r = q.r + 1.5 * Math.sin(t * 0.4 + q.ph);
    q.g.position.set(q.fl.c[0] + Math.cos(a) * r, q.hh + 0.8 * Math.sin(t * 0.7 + q.ph * 2), q.fl.c[1] + Math.sin(a) * r);
    q.g.rotation.set(0, Math.atan2(-Math.sin(a) * Math.sign(q.sp), Math.cos(a) * Math.sign(q.sp)), -0.35 * Math.sign(q.sp));
    const glide = sm(0.3, 0.7, Math.sin(t * 0.5 + q.ph) * 0.5 + 0.5), fl = Math.sin(t * q.fq + q.ph) * 0.75 * (1 - glide) + 0.08;
    q.wings[0].rotation.z = fl; q.wings[1].rotation.z = -fl; } };
}
function smokeSystem(parent, srcs) {
  const N = 7, geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color: "#e4e5e9", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false, emissive: C("#4a4e58"), emissiveIntensity: 0.25 });
  const im = new THREE.InstancedMesh(geo, mat, srcs.length * N); im.castShadow = false; im.frustumCulled = false; parent.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V();
  return (t) => { let k = 0; srcs.forEach(([x, y, z, sc = 1], si) => { for (let i = 0; i < N; i++) { const a = ((t * 0.22 * (0.9 + 0.2 * hash(si)) + i / N + hash(si, 3)) % 1);
      p.set(x + a * a * 3.2 * sc + 0.15 * Math.sin(t * 2 + i), y + a * 4.2 * sc, z - a * 1.0 * sc); const r = (0.16 + a * 0.7) * sc * (1 - sm(0.78, 1, a));
      s.setScalar(Math.max(0.001, r)); q.setFromEuler(_e.set(i, a * 2, 0)); m4.compose(p, q, s); im.setMatrixAt(k++, m4); } });
    im.instanceMatrix.needsUpdate = true; };
}
function rippleSystem(parent, srcs) {
  const geo = new THREE.RingGeometry(0.85, 1, 32); geo.rotateX(-PI / 2); const rings = [];
  for (const [x, z, s = 1, sp = 1] of srcs) for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#eafcff", transparent: true, opacity: 0.4, depthWrite: false }));
    m.position.set(x, WATER_Y + 0.07, z); parent.add(m); rings.push({ m, s, sp, ph: i * 0.5 + hash(x, z) }); }
  return (t) => { for (const r of rings) { const a = (t * 0.45 * r.sp + r.ph) % 1; r.m.scale.setScalar((0.35 + a * 1.4) * r.s); r.m.material.opacity = 0.4 * (1 - a) * sm(0, 0.1, a); } };
}
function plinthBase(scene, title) {   // layered wooden tray under the board with brass trim + nameplate (miniature cue)
  const { x0, x1, z0, z1, tableY } = BOARD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0, g = new THREE.Group(); g.name = "plinth";
  const layers = [[tableY, -9.2, 4.2, "#c9a274", 1.6], [-9.2, -7.8, 3.9, "#5e3a24", 0.6], [-7.8, -3.4, 3.4, "#d9b98a", 1.2]];
  const wood = new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = 512; c.height = 64; const x = c.getContext("2d"), R = P.rng(5); x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(90,55,25,${0.05 + R() * 0.12})`; x.lineWidth = 1 + R() * 2; x.beginPath(); const y = R() * 64; x.moveTo(0, y); x.bezierCurveTo(170, y + R() * 8 - 4, 340, y + R() * 8 - 4, 512, y + R() * 6 - 3); x.stroke(); } return c; })());
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(6, 1); wood.colorSpace = THREE.SRGBColorSpace;
  for (const [ya, yb, pad, col, r] of layers) { const m = new THREE.Mesh(P.rbox(W + pad, yb - ya, D + pad, r), new THREE.MeshStandardMaterial({ color: col, map: wood, roughness: 0.55 })); m.position.set(cx, (ya + yb) / 2, cz); g.add(m); }
  const brass = new THREE.MeshPhysicalMaterial({ color: "#d4a648", metalness: 0.85, roughness: 0.28, clearcoat: 0.5 });
  for (const [w, d, x, z] of [[W + 3.6, 0.35, cx, z1 + 1.7], [W + 3.6, 0.35, cx, z0 - 1.7], [0.35, D + 3.6, x1 + 1.7, cz], [0.35, D + 3.6, x0 - 1.7, cz]]) { const m = new THREE.Mesh(P.rbox(w, 0.5, d, 0.12), brass); m.position.set(x, -3.6, z); g.add(m); }
  for (const x of [x0 - 1.7, x1 + 1.7]) for (const z of [z0 - 1.7, z1 + 1.7]) { const m = new THREE.Mesh(P.rbox(2.4, 6.4, 2.4, 0.5), brass); m.position.set(x, -6.7, z); g.add(m);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), brass); k.position.set(x, -3.2, z); g.add(k); }
  const pl = signMesh(title, 22, 2.2, { bg: "#d8b058", fg: "#3a2410", border: "#8a6224", font: "Georgia, serif" }); pl.position.set(cx, -5.6, z1 + 2.08); g.add(pl);
  pl.traverse((o) => { if (o.isMesh && !o.material.map) { o.material = brass; } });
  for (const m of g.children) { m.castShadow = true; m.receiveShadow = true; }
  scene.add(g); return g;
}
const setRod = (mesh, a, b, r) => { _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _v.length(); mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); mesh.quaternion.setFromUnitVectors(V(0, 1, 0), _v.normalize()); mesh.scale.set(r, L, r); };

// =====================================================================================================================
// THE BOARD
export function buildCopperWorld(scene, look, { renderer, w = 540, h = 960 } = {}) {
  const world = new THREE.Group(); world.name = "copperWorld"; scene.add(world);
  const K = new Kit(), B = new Bag(), R = P.rng(1761), flags = [], crowns = [], chims = [];
  const ter = buildTerrain(); world.add(ter.group);
  const water = buildWater(); world.add(water);

  // ------------------------------------------------ QUAY WALLS (granite, coping) along every walled shore
  const wall = (ax, az, bx, bz, top = 0.1) => { const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
    at([K, B], (ax + bx) / 2, 0, (az + bz) / 2, ry, () => { K.box("ashlar", 1.0, 3.4, L, 0, top - 1.7, 0, "#a29e95");
      B.box("matte", 1.25, 0.22, L + 0.1, 0, top + 0.02, 0, "#aaa59a", 0, 0, 0, 0.06);
      for (let z = -L / 2 + 0.6; z < L / 2 - 0.3; z += 1.5) B.box("matte", 0.06, 0.18, 0.04, 0.63, top + 0.02, z, "#8f8a80", 0, 0, 0, 0.01);   // coping joints
      for (let z = -L / 2 + 1; z < L / 2; z += 3.1) B.box("matte", 0.04, 0.9, 1.2, 0.52, WATER_Y + 0.05, z, "#4f6a3a", 0, 0, 0, 0.02); }); };   // green weed line at the waterline
  wall(-20.5, -52, -20.5, 16.6); wall(-20.3, 16.6, -14.2, 21.2); wall(-14, 21.2, -14, 26.6); wall(-14, 37.4, -14, 50.4);
  wall(-14.4, 50, 14.4, 50); wall(14, 30.6, 14, 50.4);
  // dock-gate reveal between the pit and the basin: stone abutments + the gate sill
  K.box("ashlar", 2.4, 3.4, 1.0, -15.2, -1.6, 26.4, "#a29e95"); K.box("ashlar", 2.4, 3.4, 1.0, -15.2, -1.6, 37.6, "#a29e95");
  B.box("matte", 2.6, 0.2, 12.4, -15.2, 0.0, 32, "#aaa59a", 0, 0, 0, 0.05);

  const shores = new THREE.Group(); shores.name = "shores"; world.add(shores);
  // ------------------------------------------------ DRY DOCK (stone altars, floor, keel blocks, caisson, shores, ladders, plates)
  { const { x0, x1, z0, z1, fx0, fx1, fz0, fz1, n } = DK, Rd = P.rng(17);
    K.box("stoneW", fx1 - fx0 + 0.2, 0.3, fz1 - fz0 + 0.2, (fx0 + fx1) / 2, DOCK_Y - 0.15, (fz0 + fz1) / 2, "#9c988f");
    for (let k = 0; k < n; k++) { const top = -DK_RISE * (k + 1) + 0.03, hh = top - DOCK_Y + 0.05, inset = k * DK_STEP;
      // long sides (-Z and +Z) and the head (-X); outermost step (k 0) extends 0.6 outward under the rim
      const ext = k === 0 ? 0.6 : 0, za = z0 + inset - ext, zb = z0 + inset + DK_STEP, zc = z1 - inset - DK_STEP, zd = z1 - inset + ext, xa = x0 + inset - ext, xb = x0 + inset + DK_STEP;
      const col = P.tint("#aaa69c", Rd, 0.04);
      K.box("ashlar", fx1 + 1.2 - xa, hh, zb - za, (xa + fx1 + 1.2) / 2, DOCK_Y - 0.05 + hh / 2, (za + zb) / 2, col);
      K.box("ashlar", fx1 + 1.2 - xa, hh, zd - zc, (xa + fx1 + 1.2) / 2, DOCK_Y - 0.05 + hh / 2, (zc + zd) / 2, col);
      K.box("ashlar", xb - xa, hh, zd - za - 2 * (DK_STEP + ext), (xa + xb) / 2, DOCK_Y - 0.05 + hh / 2, (za + zd) / 2, col);
      B.box("matte", fx1 + 1.2 - xa, 0.08, 0.18, (xa + fx1 + 1.2) / 2, top + 0.02, zb - 0.09, "#a9a498", 0, 0, 0, 0.03);
      B.box("matte", fx1 + 1.2 - xa, 0.08, 0.18, (xa + fx1 + 1.2) / 2, top + 0.02, zc + 0.09, "#a9a498", 0, 0, 0, 0.03); }
    // floor slab joints + drain channel
    B.box("matte", fx1 - fx0, 0.04, 0.3, (fx0 + fx1) / 2, DOCK_Y + 0.0, fz0 + 0.5, "#5a5852", 0, 0, 0, 0.01);
    // caisson gate (timber, iron straps) at the +X end + the sill
    { const gx = fx1 + 0.55; for (let i = 0; i < 9; i++) K.box("wood", 1.1, 0.29, fz1 - fz0 + 1.6, gx, DOCK_Y + 0.15 + i * 0.3, (fz0 + fz1) / 2, P.tint("#6e5638", Rd, 0.08));
      for (let i = 0; i < 5; i++) B.box("metal", 0.06, 2.7, 0.16, gx - 0.56, DOCK_Y + 1.35, fz0 + 1 + i * (fz1 - fz0 - 2) / 4, "#2e2e33", 0, 0, 0, 0.02);
      B.box("matte", 1.3, 0.12, fz1 - fz0 + 1.8, gx, 0.06, (fz0 + fz1) / 2, "#7a5a3c", 0, 0, 0, 0.03);
      for (const z of [fz0 + 0.5, fz1 - 0.5]) { B.cyl("matte", 0.3, 0.34, 0.6, 10, gx + 1.6, 0.3, z, "#5e452e"); for (let i = 0; i < 4; i++) B.box("matte", 1.2, 0.06, 0.06, gx + 1.6, 0.55, z, "#7a5a3c", 0, i * PI / 4, 0, 0.01); } }
    // keel blocks along the keel line (ship at ALARM.dock.pos, yaw +X)
    const [sx, sz] = ALARM.dock.pos;
    for (let x = sx - 6.4; x <= sx + 5.6; x += 1.3) for (let l = 0; l < 3; l++) B.box("matte", l === 2 ? 0.5 : 0.55, 0.25, 1.5 - l * 0.2, x, DOCK_Y + 0.125 + l * 0.25, sz, P.tint(l === 2 ? "#7a5a3c" : "#5e452e", Rd, 0.1), 0, 0, 0, 0.03);
    for (let x = sx - 3; x <= sx + 3; x += 2) for (const s of [-1, 1]) B.box("matte", 0.4, 0.5, 0.6, x, DOCK_Y + 0.25, sz + s * 1.25, "#6e5236", 0, 0, 0, 0.03);   // bilge blocks
    // shores: timber props from the 2nd altar to the hull (above the copper, on the wale); own group, shown only while the Alarm is docked
    const Bsh = new Bag();
    const pose = alarmAt(ALARM.dock.f[0] + 1), pt = [0, 0, 0];
    for (const sd of [1, -1]) for (let i = 0; i < 6; i++) { const s = 0.17 + i * 0.13, a = sd > 0 ? aAtY(s, 0.95) : 1 - aAtY(s, 0.95); hullP(s, a, pt);
      const hx = pose.pos[0] + pt[2], hz = pose.pos[2] - pt[0], hy = pose.pos[1] + pt[1], bz = sd > 0 ? z0 + DK_STEP * 1.5 : z1 - DK_STEP * 1.5, by = -DK_RISE * 2 + 0.03;
      Bsh.rod("matte", [hx, by, bz], [hx, hy, hz + (sd > 0 ? -0.06 : 0.06)], 0.09, P.tint("#6e5638", Rd, 0.1), 7); Bsh.box("matte", 0.36, 0.14, 0.36, hx, by + 0.07, bz, "#4e3a26", 0, 0, 0, 0.03);
      Bsh.box("matte", 0.3, 0.08, 0.3, hx, hy, hz + (sd > 0 ? -0.1 : 0.1), "#4e3a26", 0, 0, 0, 0.02); }
    Bsh.build(shores);
    // ladders on the altars + workers' gear on the floor (front side): plate stack, nail tubs, hammers, tool chest, tar pot
    ladder(B, [-26, DOCK_Y, fz1 + 0.15], [-26, 0.6, z1 - 0.05], 0.55, 11); ladder(B, [-38, DOCK_Y, fz0 - 0.15], [-38, 0.6, z0 + 0.05], 0.55, 11);
    { const [px, pz] = SPOT.plateStack; B.box("matte", 1.3, 0.16, 0.9, px, DOCK_Y + 0.08, pz, "#6e5236", 0, 0.1, 0, 0.03);
      for (let i = 0; i < 14; i++) B.box(i % 3 ? "copper" : "copperR", 1.15, 0.022, 0.6, px + Rd.s(0.03), DOCK_Y + 0.18 + i * 0.024, pz + Rd.s(0.03), P.tint("#d9783a", Rd, 0.06), 0, 0.1 + Rd.s(0.05), 0, 0.006);
      B.box("copper", 1.15, 0.022, 0.6, px + 0.9, DOCK_Y + 0.35, pz - 0.2, "#dc7c3e", 0, 0.5, -0.5, 0.006);   // one sheet leaning on the stack
      B.cyl("matte", 0.22, 0.2, 0.32, 10, px - 1.1, DOCK_Y + 0.16, pz + 0.3, "#7a5a3c"); for (let i = 0; i < 9; i++) B.cyl("copper", 0.012, 0.012, 0.12, 4, px - 1.1 + Rd.s(0.12), DOCK_Y + 0.33, pz + 0.3 + Rd.s(0.12), "#d9783a", Rd.s(0.4), 0, Rd.s(0.4));
      B.box("matte", 0.9, 0.45, 0.5, px + 0.4, DOCK_Y + 0.22, pz + 0.75, "#5e3e26", 0, -0.2, 0, 0.04); B.box("metal", 0.92, 0.06, 0.52, px + 0.4, DOCK_Y + 0.46, pz + 0.75, "#3a3a3e", 0, -0.2, 0, 0.01);
      B.rod("matte", [px - 0.4, DOCK_Y + 0.03, pz + 0.95], [px - 0.05, DOCK_Y + 0.03, pz + 1.2], 0.025, "#8a6a48", 5); B.box("metal", 0.08, 0.08, 0.2, px - 0.42, DOCK_Y + 0.05, pz + 0.94, "#2e2e33", 0, 0.6, 0, 0.02);
      B.cyl("matte", 0.2, 0.17, 0.3, 10, px - 2.4, DOCK_Y + 0.15, pz - 0.1, "#1e1a16"); B.cyl("matte", 0.18, 0.18, 0.02, 10, px - 2.4, DOCK_Y + 0.3, pz - 0.1, "#0c0a08"); B.rod("matte", [px - 2.4, DOCK_Y + 0.3, pz - 0.1], [px - 2.3, DOCK_Y + 0.75, pz - 0.2], 0.02, "#8a6a48"); }
    for (const [x, z] of [[-36.5, 37], [-21, 27], [-40.2, 27.5]]) barrel(B, x, DOCK_Y, z, Rd, 0.85, "#6e4a2a");
    // rim: bollards, capstans, a crane, timber + plank stacks
    for (let x = x0 + 2; x < x1 - 1; x += 4.2) { bollard(B, x, 0, z0 - 0.9); bollard(B, x, 0, z1 + 0.9); }
    quayCrane(B, -40, z1 + 2.2, -PI / 2 + 0.25, Rd, false);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) B.box("matte", 4.6, 0.36, 0.36, -30, 0.18 + r * 0.38, 18.6 + (i + r * 0.5) * 0.4, P.tint("#8a6a48", Rd, 0.08), 0, 0, 0, 0.04);
    for (let i = 0; i < 8; i++) B.box("plank", 3.6, 0.1, 0.42, -24.5, 0.05 + i * 0.11, 44.2, P.tint("#b8946a", Rd, 0.06), 0, 0.03 * i, 0, 0.02);
    coil(B, -34, 0, 21.1); coil(B, -21.6, 0, 43.3, 0.9); crate(B, -44.4, 0, 43, Rd, 0.8); crate(B, -43.5, 0, 43.4, Rd, 0.6);
  }

  // ------------------------------------------------ ENGLAND (back left): storehouses on the quay, church, ropewalk, terraces, cranes
  const house = (x, z, ry, o) => at([K, B], x, 0, z, ry, () => { const loc = []; storehouse(K, B, { R, chims: loc, ...o }); for (const c of loc) chims.push(toWorld(x, z, ry, ...c)); });
  house(-27.6, -40, PI / 2, { w: 10.5, d: 6, floors: 3 }); house(-27.6, -27.5, PI / 2, { w: 9.5, d: 6, floors: 3, stone: "#aeaba3" }); house(-27.6, -14.8, PI / 2, { w: 10, d: 6, floors: 2 });
  house(-27.6, -2.4, PI / 2, { w: 8, d: 6, floors: 2, stone: "#b9b6ae" });
  house(-39.5, -42, 0, { w: 8, d: 5, floors: 2, roof: "#535b66" }); house(-39, -21, PI / 2, { w: 7.5, d: 5, floors: 3, stone: "#bcb8ae" }); house(-40, -7.5, PI / 2, { w: 9, d: 5.5, floors: 2 });
  at([K, B], -52, 0, -42.5, 0, () => church(K, B));
  at([K, B], -64.2, 0, -21, 0, () => ropewalk(K, B, 40));
  // brick officers' terrace (Georgian, a touch of red in the grey town)
  for (let i = 0; i < 4; i++) at([K, B], -55.5 + i * 3.4, 0, -14, 0, () => { const ww = 3.3, H = 5.4;
    K.box(i % 2 ? "b_brown" : "b_red", ww, H, 5, 0, H / 2, 0, null); B.box("paint", ww + 0.1, 0.24, 5.1, 0, H + 0.04, 0, "#e9e5dc", 0, 0, 0, 0.04);
    doorway(B, -0.7, 0, 2.5, 1, { col: ["#1f2a3a", "#2f4a3a", "#5a2a22", "#2a2a2a"][i], w: 0.85, h: 1.9 }); for (let f = 0; f < 2; f++) for (const x of [0.6, f ? -0.7 : 99]) if (x < 50) sashWin(B, x, 0.6 + f * 2.4, 2.5, 0.7, 1.4, 1, { lit: false });
    gableRoof(K, B, ww, 5, H, 1.6, { col: "#5b636e", gable: i % 2 ? "b_brown" : "b_red", gableCol: null }); K.box("b_red", 0.7, 1.6, 0.7, 0, H + 1.6, 0, null); chims.push([-55.5 + i * 3.4, H + 2.5, -14]); });
  // cottages + trees toward the front of England (cool greens)
  for (const [x, z, ry] of [[-58, -3, 0.1], [-50, 1.5, -0.1], [-44, 6, 0.2]]) at([K, B], x, 0, z, ry, () => { const r = storehouse(K, B, { R, w: 5.2, d: 4.2, floors: 1, stone: "#c2bfb6", roof: "#58606a" }); });
  for (const [x, z, s] of [[-62, 6, 1], [-53, -6, 0.9], [-47.5, -27, 1.1], [-60, -33, 1], [-35, 9.5, 0.8], [-63.5, -44, 1.1], [-46.5, -36, 0.8], [-33.5, -46.5, 0.9]]) broadleaf(B, x, 0, z, s, R);
  for (let i = 0; i < 12; i++) { const x = -21.8, z = -49 + i * 5.6; if (Math.abs(z + 30) < 2.5 || Math.abs(z + 8) < 2.5) continue; bollard(B, x, 0, z); }
  quayCrane(B, -22.4, -33.8, 0, R); quayCrane(B, -22.4, -8.2, 0, R);
  for (const [x, z] of [[-23.6, -45], [-24, -44.2], [-23.4, -20.8], [-24.2, -21.4], [-23.6, 3.5], [-24.3, 4.3]]) barrel(B, x, 0, z, R, 1, "#7a5232");
  for (const [x, z] of [[-23.8, -36.5], [-24.4, -37.4], [-23.6, -11.5], [-23.4, 9.8]]) crate(B, x, 0, z, R, 0.75);
  for (const [x, z] of [[-24.5, -30], [-25, 1]]) coil(B, x, 0, z);
  { const fp = flagPole("union", 6.5, 1.7); fp.position.set(-24.5, 0, 12.5); world.add(fp); flags.push(fp.userData.flag); }
  // mast house + timber pond area between England and the dock
  at([K, B], -36, 0, 13.4, 0, () => { K.box("wood", 11, 3.2, 4.4, 0, 1.6, 0, "#8d7a62"); gableRoof(K, B, 11, 4.4, 3.2, 1.5, { col: "#4f5660", gable: "wood", gableCol: "#8d7a62" });
    B.box("matte", 3.4, 2.6, 0.1, 1.5, 1.3, 2.22, "#2a221a", 0, 0, 0, 0.02); });
  for (let i = 0; i < 5; i++) B.cyl("matte", 0.28, 0.32, 9, 10, -49 + i * 0.66, 0.3, 13.3, P.tint("#a07a52", R, 0.06), 0, 0, PI / 2);

  // ------------------------------------------------ YARD (front left): carpenter's bench, timber stacks, smithy with forge + anvil
  { const Ry = P.rng(23), [bx, bz] = SPOT.bench;
    // bench: top y 0.95 along X, legs, vice, tools at the ends (centre stays free for the plank macro)
    B.box("plank", 3.4, 0.14, 0.9, bx, 0.88, bz, "#b48a5e", 0, 0, 0, 0.03);
    for (const sx of [-1.45, 1.45]) for (const sz of [-0.32, 0.32]) B.box("matte", 0.14, 0.81, 0.14, bx + sx, 0.405, bz + sz, "#7a5a3c", 0, 0, 0, 0.03);
    B.box("matte", 3.0, 0.1, 0.1, bx, 0.25, bz - 0.32, "#7a5a3c", 0, 0, 0, 0.02); B.box("matte", 3.0, 0.1, 0.1, bx, 0.25, bz + 0.32, "#7a5a3c", 0, 0, 0, 0.02);
    B.box("matte", 0.3, 0.28, 0.16, bx - 1.5, 0.92, bz + 0.5, "#6e5236", 0, 0, 0, 0.03); B.cyl("metal", 0.025, 0.025, 0.5, 6, bx - 1.5, 0.95, bz + 0.72, "#3a3a3e", PI / 2, 0, 0);
    B.box("matte", 0.32, 0.12, 0.09, bx + 1.3, 1.01, bz - 0.15, "#a07a50", 0, 0.3, 0, 0.03); B.box("metal", 0.05, 0.04, 0.07, bx + 1.33, 1.08, bz - 0.15, "#2e2e33", 0, 0.3, 0, 0.01);   // plane
    B.cyl("matte", 0.09, 0.09, 0.22, 10, bx - 1.15, 1.06, bz - 0.2, "#8a6a48", 0, 0, PI / 2); B.rod("matte", [bx - 1.15, 1.06, bz - 0.2], [bx - 1.05, 1.0, bz + 0.15], 0.025, "#6e5236", 5);   // mallet
    for (let i = 0; i < 3; i++) { B.rod("matte", [bx + 0.95 + i * 0.1, 0.97, bz + 0.25], [bx + 0.98 + i * 0.1, 0.97, bz + 0.05], 0.018, "#8a6a48", 5); B.box("metal", 0.03, 0.012, 0.14, bx + 0.99 + i * 0.1, 0.97, bz - 0.02, "#b8bcc4", 0, 0, 0, 0.004); }
    // tool rack behind the bench with saws
    B.box("matte", 3.2, 0.12, 0.1, bx, 1.9, bz - 0.95, "#6e5236", 0, 0, 0, 0.02); for (const sx of [-1.5, 1.5]) B.box("matte", 0.12, 2.0, 0.12, bx + sx, 1.0, bz - 0.95, "#5e452e", 0, 0, 0, 0.03);
    for (const [x, w] of [[-0.9, 0.8], [0.1, 1.0], [0.95, 0.6]]) { B.box("metal", w, 0.3, 0.012, bx + x, 1.55, bz - 0.88, "#b8bcc4", 0, 0, 0, 0.004); B.box("matte", 0.18, 0.14, 0.04, bx + x + w / 2, 1.62, bz - 0.88, "#8a5a32", 0, 0, 0, 0.01); }
    // shavings: curls on the bench + a heap on the ground
    for (let i = 0; i < 26; i++) { const on = i < 8; B.geo("matte", GC("curl", () => new THREE.TorusGeometry(0.05, 0.012, 4, 10, PI * 1.6)), on ? bx + 0.6 + Ry.s(0.3) : bx + Ry.s(1.6), on ? 0.97 : 0.03 + Ry() * 0.04, on ? bz + 0.1 + Ry.s(0.2) : bz + 0.3 + Ry() * 1.0, P.tint("#e2c08a", Ry, 0.08), Ry() * 3, Ry() * 3, Ry() * 3); }
    B.geo("matte", lumpGeo(2, 2), bx - 0.4, 0, bz + 0.85, "#dcbc88", 0, 0, 0, 0.7, 0.12, 0.45);
    // timber stacks + sawpit trestle + grindstone
    for (const [tx, tz, ry] of [[-61.5, 41.5, 0.05], [-50.6, 38.6, PI / 2 + 0.1], [-62.5, 55.5, -0.08]]) at([B], tx, 0, tz, ry, () => {
      for (let r = 0; r < 4; r++) { B.box("matte", 0.16, 0.12, 2.6, (r % 2 ? -1 : 1) * 1.3, 0.06 + r * 0.42, 0, "#6e5236", 0, 0, 0, 0.02); for (let i = 0; i < 5 - (r > 2 ? 1 : 0); i++) B.box("matte", 4.2, 0.32, 0.36, 0, 0.28 + r * 0.42, -0.9 + i * 0.45, P.tint("#9a7650", Ry, 0.08), 0, 0, 0, 0.04); } });
    at([B], -49.5, 0, 31.5, 0.3, () => { for (const sx of [-1.6, 1.6]) for (const sz of [-0.4, 0.4]) B.rod("matte", [sx, 0, sz * 1.8], [sx, 1.5, sz * 0.2], 0.08, "#6e5236", 6);
      B.cyl("matte", 0.36, 0.4, 4.4, 10, 0, 1.75, 0, "#8a6a48", 0, 0, PI / 2); B.box("metal", 0.02, 1.6, 0.25, 0.8, 1.2, 0, "#b8bcc4", 0, 0, 0, 0.005); B.geo("matte", lumpGeo(1, 2), 0.5, 0, 0, "#d8b479", 0, 0, 0, 1.0, 0.18, 0.7); });
    at([B], -47.6, 0, 44, -0.4, () => { B.cyl("matte", 0.5, 0.5, 0.18, 18, 0, 0.75, 0, "#a5a09a", PI / 2, 0, 0); for (const sx of [-0.25, 0.25]) B.box("matte", 0.1, 0.75, 0.1, 0, 0.37, sx, "#6e5236", 0, 0, 0, 0.02); B.cyl("matte", 0.3, 0.3, 0.2, 10, 0, 0.2, 0.6, "#4a5a5a"); });
    for (const [x, z] of [[-57.3, 45.2], [-50.6, 49.4], [-64.5, 49]]) barrel(B, x, 0, z, Ry, 0.9, "#7a5232"); crate(B, -50.6, 0, 46.8, Ry, 0.8); crate(B, -51.4, 0, 47.4, Ry, 0.6);
    // ---- SMITHY: back + side stone walls, roof on posts, forge hearth with hood + chimney, bellows, anvil, quench tub, racks
    const [ax, az] = SPOT.anvil, [fx, fz] = SPOT.forge;
    at([K, B], -60.2, 0, 26.3, 0, () => {
      K.box("stoneW", 7.6, 3.0, 0.5, 0, 1.5, -3.3, "#9a968e"); K.box("stoneW", 0.5, 3.0, 5.6, -3.6, 1.5, -0.75, "#9a968e");
      for (const [px, pz] of [[3.6, 2.0], [-3.6, 2.0], [3.6, -3.2]]) B.box("matte", 0.26, 3.1, 0.26, px, 1.55, pz, "#5e452e", 0, 0, 0, 0.04);
      B.box("matte", 7.8, 0.2, 0.22, 0, 3.05, 2.0, "#5e452e", 0, 0, 0, 0.03);
      const rp = 0.36; K.box("shingle", 8.4, 0.14, 6.4, 0, 3.55, -0.6, "#57524e", -rp * 0.5); });
    { // forge hearth
      K.box("b_brown", 2.1, 0.95, 1.7, fx, 0.475, fz, null); B.box("matte", 2.2, 0.12, 1.8, fx, 1.0, fz, "#7a756d", 0, 0, 0, 0.03);
      for (let i = 0; i < 14; i++) { const cx = fx + Ry.s(0.45), cz = fz + Ry.s(0.35), hot = Math.hypot(cx - fx, cz - fz) < 0.3; B.geo(hot ? "coal" : "matte", lumpGeo(i % 5, 1), cx, 1.08, cz, hot ? P.tint("#ff8a3a", Ry, 0.1) : "#1c1a18", 0, Ry() * 6, 0, 0.13, 0.08, 0.13); }
      B.geo("matte", GC("hood", () => new THREE.CylinderGeometry(0.35, 1.15, 1.0, 4, 1, true)), fx, 2.0, fz - 0.15, "#5e3a2a", 0, PI / 4, 0); K.box("b_red", 0.7, 3.2, 0.7, fx, 4.0, fz - 0.3, null);
      chims.push([fx, 5.7, fz - 0.3, 0.6]);
      // bellows on a stand at the hearth's side
      at([B], fx - 1.65, 0, fz + 0.2, 0, () => { B.box("matte", 0.16, 0.8, 0.16, 0, 0.4, 0, "#5e452e", 0, 0, 0, 0.03); B.geo("matte", GC("bel", () => { const s = new THREE.Shape(); s.moveTo(0, -0.35); s.lineTo(1.2, -0.08); s.lineTo(1.2, 0.08); s.lineTo(0, 0.35); s.lineTo(0, -0.35);
          const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); g.translate(0, 0, -0.12); return g; }), -0.3, 1.0, 0, "#5a3a24", PI / 2, 0, 0);
        B.rod("matte", [-0.35, 1.0, 0], [-0.8, 1.5, 0], 0.03, "#6e5236", 5); });
      // anvil on a stump
      B.cyl("matte", 0.36, 0.42, 0.62, 12, ax, 0.31, az, "#6e5236"); B.box("metal", 0.36, 0.18, 0.28, ax, 0.71, az, "#3a3b40", 0, 0, 0, 0.03); B.box("metal", 0.26, 0.16, 0.2, ax, 0.86, az, "#3a3b40", 0, 0, 0, 0.02);
      B.box("metal", 0.62, 0.14, 0.26, ax, 1.0, az, "#45474d", 0, 0, 0, 0.03); B.geo("metal", CONE(10), ax + 0.48, 1.01, az, "#45474d", 0, 0, -PI / 2, 0.11, 0.38, 0.11);
      B.box("metal", 0.3, 0.06, 0.06, ax - 0.1, 1.1, az + 0.06, "#2a2a2e", 0, 0.3, 0, 0.01); B.rod("matte", [ax - 0.2, 1.1, az + 0.06], [ax - 0.55, 1.1, az + 0.3], 0.02, "#6e5236", 5);
      // quench tub + tongs + bar stock + coal heap + horseshoes on the wall
      B.cyl("matte", 0.48, 0.42, 0.62, 14, fx + 1.5, 0.31, fz + 1.9, "#6e4a2a"); B.cyl("water", 0.44, 0.44, 0.02, 14, fx + 1.5, 0.56, fz + 1.9, "#24363a");
      for (const yy of [0.12, 0.5]) B.cyl("metal", 0.49, 0.45, 0.04, 14, fx + 1.5, yy, fz + 1.9, "#3a3a3e");
      for (let i = 0; i < 3; i++) B.rod("metal", [fx + 1.3 + i * 0.12, 0.6, fz + 1.75], [fx + 1.45 + i * 0.1, 1.2, fz + 1.5], 0.018, "#2a2a2e", 4);
      for (let i = 0; i < 6; i++) B.box("metal", 2.2, 0.05, 0.05, -57.6, 0.04 + (i % 3) * 0.05, 23.6 + i * 0.07, "#4a3a30", 0, 0, 0, 0.01);
      B.geo("matte", lumpGeo(4, 2), -63.0, 0, 27.6, "#18171a", 0, 0, 0, 0.8, 0.35, 0.7);
      for (let i = 0; i < 4; i++) B.geo("metal", GC("shoe", () => new THREE.TorusGeometry(0.11, 0.025, 5, 10, PI * 1.5)), -59.8 + i * 0.36, 1.9, 23.3, "#3a3a3e", 0, 0, -PI * 0.25);
      for (let i = 0; i < 4; i++) B.rod("metal", [-61 + i * 0.22, 1.5, 23.32], [-61 + i * 0.22, 0.75, 23.32], 0.02, "#2a2a2e", 4); }
  }

  // ------------------------------------------------ HOIST QUAY (front middle): paving, bollards, capstan, crates, lantern, wash line
  { const Rq = P.rng(31);
    for (const x of [-12.2, -5.8, 8.6, 12.4]) bollard(B, x, 0, 50.75);
    coil(B, -6.4, 0, 51.5, 1); coil(B, 9.5, 0, 51.6, 0.85, "#b8986a");
    for (const [x, z] of [[11.6, 58.4], [12.4, 57.6], [11.9, 59.3], [-12.4, 59]]) barrel(B, x, 0, z, Rq);
    barrel(B, 12.1, 0.85, 58.2, Rq, 0.95); crate(B, 10.2, 0, 59.2, Rq, 0.85); crate(B, -11.2, 0, 58.4, Rq, 0.8); crate(B, -12.4, 0, 57.4, Rq, 0.7); crate(B, -11.6, 0.8, 58.3, Rq, 0.55);
    // lantern post on the quay corner
    B.cyl("matte", 0.07, 0.09, 2.8, 8, -13.2, 1.4, 51.2, "#2e2a26"); B.box("glass", 0.3, 0.42, 0.3, -13.2, 2.95, 51.2, "#f2e6c0", 0, 0, 0, 0.04); B.box("metal", 0.42, 0.08, 0.42, -13.2, 3.2, 51.2, "#2a2a2e", 0, 0, 0, 0.03);
    // water stairs down the quay wall (left)
    for (let i = 0; i < 6; i++) K.box("ashlar", 1.4, 0.32, 1.0, -9.8, -0.16 - i * 0.3, 49.0 - i * 0.0, "#aaa69c");
    for (let i = 0; i < 6; i++) B.box("matte", 1.42, 0.06, 0.3, -9.8, -0.02 - i * 0.3, 48.62 - 0.0, "#aaa59a", 0, 0, 0, 0.02);
    // capstan for the hoist fall
    const [hx, hz] = [1.8, 56.6]; B.cyl("matte", 0.42, 0.5, 0.25, 14, hx, 0.12, hz, "#6e5236"); B.cyl("matte", 0.3, 0.36, 0.9, 12, hx, 0.7, hz, "#8a6a48"); B.cyl("matte", 0.44, 0.44, 0.16, 12, hx, 1.2, hz, "#6e5236");
    for (let i = 0; i < 4; i++) B.box("matte", 2.6, 0.08, 0.08, hx, 1.12, hz, "#9a7650", 0, i * PI / 4, 0, 0.02);
    for (let i = 0; i < 4; i++) B.geo("matte", GC("wrap", () => new THREE.TorusGeometry(0.33, 0.04, 5, 16)), hx, 0.5 + i * 0.1, hz, "#c2a46e", PI / 2, 0, 0);
    // wash line (two posts, sagging line at y 1.55): the mini copper pants hang at [5.3, 53.4] (copperfx)
    if (!SPOT.noWashLine) {
    const [[ax_, az_], [bx_, bz_]] = SPOT.washLine;
    for (const [x, z] of [[ax_, az_], [bx_, bz_]]) { B.cyl("matte", 0.06, 0.08, 1.75, 8, x, 0.875, z, "#7a5a3c"); B.box("matte", 0.26, 0.08, 0.08, x, 1.62, z, "#6e5236", 0, 0, 0, 0.02); }
    { const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push([lerp(ax_, bx_, k), 1.58 - 0.09 * Math.sin(PI * k), lerp(az_, bz_, k)]); } B.add("matte", tubeGeo(pts, 0.012, 4), new THREE.Matrix4(), "#e6dcc6"); }
    // a striped shirt + a sock on the line (left part; the middle is reserved for the pants)
    B.box("cloth", 0.5, 0.55, 0.03, ax_ + 0.55, 1.26, az_, "#e9e2d0", 0, 0, 0.02, 0.02); for (let i = 0; i < 4; i++) B.box("cloth", 0.51, 0.045, 0.035, ax_ + 0.55, 1.08 + i * 0.12, az_, "#2f4a7a", 0, 0, 0.02, 0.01);
    B.box("cloth", 0.12, 0.34, 0.03, bx_ - 0.45, 1.36, bz_, "#b8302a", 0, 0, 0.05, 0.02);
    for (const x of [ax_ + 0.33, ax_ + 0.77, bx_ - 0.45]) B.box("matte", 0.035, 0.1, 0.05, x, 1.56, az_, "#c9a274", 0, 0, 0, 0.01);
    }
  }

  // ------------------------------------------------ FRONT STRIP between yard and hoist quay: open timber shed, oak knees, handcart, carts
  { const Rs = P.rng(37);
    at([K, B], -31, 0, 56.2, 0, () => {   // open-sided seasoning shed: posts, tiled roof, timber racked inside
      for (const sx of [-5.6, -1.9, 1.9, 5.6]) for (const sz of [-1.6, 1.6]) B.box("matte", 0.24, 2.6, 0.24, sx, 1.3, sz, "#5e452e", 0, 0, 0, 0.04);
      for (const sz of [-1.6, 1.6]) B.box("matte", 11.6, 0.2, 0.22, 0, 2.6, sz, "#5e452e", 0, 0, 0, 0.03);
      gableRoof(K, B, 11.4, 3.2, 2.6, 1.2, { col: "#6a4a3e", gable: "wood", gableCol: "#7a6248", ov: 0.4 });
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) B.box("matte", 10.4, 0.24, 0.28, 0, 0.2 + r * 0.3, -1.1 + i * 0.44, P.tint(r % 2 ? "#9a7650" : "#8a6a48", Rs, 0.08), 0, 0, 0, 0.04); });
    for (let i = 0; i < 6; i++) { const x = -22.5 + (i % 3) * 0.9, z = 55 + Math.floor(i / 3) * 1.1;   // curved oak knees for ship frames
      B.geo("matte", GC("knee", () => new THREE.TorusGeometry(0.7, 0.13, 6, 10, PI / 2)), x, 0.13 + Math.floor(i / 3) * 0.0, z, P.tint("#8a6440", Rs, 0.1), PI / 2, 0, Rs() * 6); }
    at([B], -18.6, 0, 53.6, 0.5, () => {   // two-wheeled handcart with a coil + a copper sheet
      for (const s of [-1, 1]) { B.geo("matte", GC("cwheel", () => new THREE.TorusGeometry(0.42, 0.06, 6, 16)), s * 0.62, 0.45, 0, "#5e452e", 0, PI / 2, 0); B.cyl("matte", 0.06, 0.06, 0.12, 6, s * 0.62, 0.45, 0, "#3a2a1e", 0, 0, PI / 2); }
      B.box("plank", 1.15, 0.1, 1.5, 0, 0.62, 0.1, "#9a7650", 0, 0, 0, 0.03); for (const s of [-1, 1]) B.box("matte", 0.08, 0.25, 1.5, s * 0.55, 0.76, 0.1, "#7a5a3c", 0, 0, 0, 0.02);
      for (const s of [-0.4, 0.4]) B.rod("matte", [s, 0.62, 0.85], [s * 1.1, 0.05, 2.0], 0.04, "#7a5a3c", 5);
      coil(B, -0.2, 0.67, 0.3, 0.7); B.box("copper", 0.9, 0.02, 0.55, 0.15, 0.7, -0.3, "#d9783a", 0, 0.2, 0.05, 0.005); });
    for (const [x, z] of [[-16.4, 57.6], [-17.2, 58.2], [-16.6, 58.6]]) barrel(B, x, 0, z, Rs, 0.95);
    for (const [x, z] of [[-38.5, 50.4], [-24.5, 51.2]]) bollard(B, x, 0, z);
    crate(B, -35.5, 0, 51.4, Rs, 0.7); crate(B, -36.2, 0, 50.8, Rs, 0.55);
    for (const [x, z, s] of [[-64, 57, 0.9], [-18.5, 47.5, 0.7]]) broadleaf(B, x, 0, z, s, Rs); }

  // ------------------------------------------------ SHEERLEGS hoist (two timber legs, apex over the hull between fore + main mast)
  const APEX = [1.8, 13.6, 44.2], LEGF = [[APEX[0] - 2.4, 0, 50.95], [APEX[0] + 2.4, 0, 50.95]];
  for (const lf of LEGF) { B.rod("matte", lf, APEX, 0.2, "#7a5a3c", 10); B.box("matte", 0.7, 0.25, 0.7, lf[0], 0.12, lf[2], "#5e452e", 0, 0, 0, 0.05);
    for (let i = 0; i < 4; i++) { const k = 0.18 + i * 0.22, p = lf.map((v, j) => lerp(v, APEX[j], k)); B.geo("metal", GC("band", () => new THREE.TorusGeometry(0.22, 0.03, 5, 14)), p[0], p[1], p[2], "#2e2e33", PI / 2 - 0.45, 0, 0); } }
  B.geo("matte", GC("lash", () => new THREE.TorusGeometry(0.26, 0.07, 6, 14)), APEX[0], APEX[1] - 0.2, APEX[2], "#c2a46e", 0.4, 0, 0, 1, 1, 1.4);
  for (const gx of [-3.2, 6.8]) { B.rod("matte", [APEX[0], APEX[1] - 0.1, APEX[2]], [gx, 0.4, 60.6], 0.035, "#c2a46e", 5); B.cyl("metal", 0.12, 0.14, 0.4, 8, gx, 0.2, 60.6, "#2e2e33"); }   // back guys
  B.box("matte", 0.5, 0.75, 0.32, APEX[0], APEX[1] - 0.85, APEX[2], "#6e5236", 0, 0, 0, 0.06);   // main block
  B.rod("matte", [APEX[0] + 0.1, APEX[1] - 0.6, APEX[2]], [LEGF[1][0] - 0.1, 0.55, LEGF[1][2] - 0.25], 0.04, "#c2a46e", 5);   // fall -> leading block -> capstan
  B.box("matte", 0.3, 0.42, 0.24, LEGF[1][0] - 0.1, 0.45, LEGF[1][2] - 0.25, "#6e5236", 0, 0, 0, 0.05); B.rod("matte", [LEGF[1][0] - 0.1, 0.5, LEGF[1][2] - 0.2], [2.2, 0.6, 56.2], 0.04, "#c2a46e", 5);
  // slings: two rope pairs under the hull (ship-local, follow the Alarm in the hoist windows), spreader beams, dynamic bridles
  const slings = new THREE.Group(); slings.name = "slings"; world.add(slings);
  const SL = [0.35, 3.25], bridles = [], ropeM = new THREE.MeshStandardMaterial({ color: "#c9ac74", roughness: 0.9 }), SPRY = 0.95;
  { const Bl = new Bag(), pt = [0, 0, 0];
    for (const lz of SL) { const s = (lz + HL / 2) / HL, r = ring(s);
      for (const dz of [-0.09, 0.09]) { const pts = []; pts.push([2.45, r.top + SPRY, lz + dz]);
        for (let j = 0; j <= 24; j++) { const a = j / 24, n = hullN(s, a); hullP(s, a, pt); const kk = j === 12 ? KEEL + 0.06 : 0.07; pts.push([pt[0] + n.x * 0.07, pt[1] + n.y * kk - (j === 12 ? 0 : 0), pt[2] + dz]); }
        pts.push([-2.45, r.top + SPRY, lz + dz]); Bl.add("matte", tubeGeo(pts, 0.045, 6), new THREE.Matrix4(), "#c9ac74"); }
      for (const sx of [2.45, -2.45]) Bl.geo("metal", GC("thim", () => new THREE.TorusGeometry(0.09, 0.03, 5, 10)), sx, r.top + SPRY, lz, "#2e2e33", 0, PI / 2, 0); }
    for (const sx of [2.45, -2.45]) Bl.rod("matte", [sx, ring(0.5).top + SPRY, SL[0] - 0.4], [sx, ring(0.5).top + SPRY, SL[1] + 0.4], 0.11, "#7a5a3c", 8);
    Bl.build(slings); P.shadowAll(slings);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(GC("unitRod", () => new THREE.CylinderGeometry(1, 1, 1, 6)), ropeM); m.castShadow = true; world.add(m); bridles.push(m); } }
  const _bw = V();
  const slingEnds = () => { const out = []; for (const sx of [2.45, -2.45]) for (const lz of [SL[0] - 0.3, SL[1] + 0.3]) { _bw.set(sx, ring(0.5).top + SPRY, lz); slings.localToWorld(_bw); out.push([_bw.x, _bw.y, _bw.z]); } return out; };

  // ------------------------------------------------ the fixed PILE (fouling-shot reference): timber, iron bands, weed + barnacles, ring
  { const [px, pz] = PILE, top = 1.8; B.cyl("matte", 0.32, 0.36, top + 3.4, 12, px, (top - 3.4) / 2, pz, "#6e5236"); B.geo("matte", CONE(12), px, top + 0.08, pz, "#5e452e", 0, 0, 0, 0.33, 0.18, 0.33);
    for (const y of [0.6, 1.5]) B.cyl("metal", 0.345, 0.345, 0.07, 12, px, y, pz, "#2e2e33");
    { const Rp = P.rng(90); B.cyl("matte", 0.355, 0.36, 0.3, 14, px, WATER_Y + 0.02, pz, "#35552a");
      for (let i = 0; i < 26; i++) { const a = Rp() * TAU, y = WATER_Y + 0.12 + Rp() * 0.32, r = 0.335 + 0.012; B.geo("matte", SPH(), px + Math.cos(a) * r, y, pz + Math.sin(a) * r, P.tint(Rp() < 0.7 ? "#d8d3c6" : "#9d988d", Rp, 0.06), 0, -a, 0, 0.022, 0.03 + Rp() * 0.015, 0.03 + Rp() * 0.015); }
      for (let i = 0; i < 18; i++) { const a = Rp() * TAU, r = 0.35; B.geo("leaf", leafGeo, px + Math.cos(a) * r, WATER_Y + 0.17 + Rp() * 0.1, pz + Math.sin(a) * r, P.tint("#3f6a2c", Rp, 0.12), 0, -a, -1.35, 0.22 + Rp() * 0.15, 0.22, 0.25); } }
    B.geo("metal", GC("mring", () => new THREE.TorusGeometry(0.16, 0.035, 6, 14)), px, 1.0, pz + 0.37, "#2e2e33"); }

  // ------------------------------------------------ HEADLAND (rocks + 2 palms) and the land behind it
  { const Rh = P.rng(41);
    for (let i = 0; i < 26; i++) { const a = -PI * 0.95 + Rh() * PI * 0.9, x = 20 + Math.cos(a) * (5.2 + Rh() * 1.2), z = 30 + Math.sin(a) * (7.2 + Rh() * 1.5); if (z > 34) continue; rock(B, x, terrainH(x, z) - 0.3, z, 0.5 + Rh() * 0.9, Rh, "#8f8574"); }
    for (const [x, z] of [[19.5, 27.5], [21.8, 30.8]]) crowns.push(palm(B, world, x, terrainH(x, z), z, 1.0, Rh));
    for (const [x, z, s] of [[17.2, 40.5, 0.8], [23.2, 44, 0.7], [15.8, 47.5, 0.75]]) broadleaf(B, x, terrainH(x, z), z, s, Rh, ["#5f9a3c", "#6fa844", "#4e8a36"]);
    for (let i = 0; i < 10; i++) { const x = 15 + Rh() * 10, z = 36 + Rh() * 22; B.geo("leaf", lumpGeo(i % 4, 1), x, terrainH(x, z) + 0.2, z, P.tint("#4f8a36", Rh, 0.1), 0, Rh() * 6, 0, 0.6, 0.4, 0.6); }
    // little stone beacon on the headland tip
    { const x = 20.4, z = 26.2, y = terrainH(x, z); B.cyl("matte", 0.55, 0.7, 1.6, 8, x, y + 0.8, z, "#b8b0a0"); B.cyl("matte", 0.6, 0.6, 0.15, 8, x, y + 1.65, z, "#8a8070"); B.cyl("metal", 0.25, 0.3, 0.35, 8, x, y + 1.9, z, "#2a2a2e"); } }

  // ------------------------------------------------ CARIBBEAN (front right): huts, palms, rowboat, barrels, lantern pole, nets
  { const Rc = P.rng(53);
    thatchedHut(K, B, 57.5, 49.5, -0.25, Rc); thatchedHut(K, B, 63.2, 41.6, PI / 2 + 0.2, Rc);
    for (const [x, z] of [[27.5, 52], [31.5, 58.5], [36.5, 55.5], [52.5, 56.5], [60.5, 56.5], [66, 50.5], [55.5, 42.5], [66.5, 35.5], [48.8, 51.6], [41, 58.8], [29.3, 44.8], [62, 31.5]]) crowns.push(palm(B, world, x, terrainH(x, z), z, 0.95 + Rc() * 0.25, Rc));
    for (const [x, z] of [[52.2, 47.4], [53.0, 47.9], [52.6, 48.7]]) barrel(B, x, terrainH(x, z) - 0.05, z, Rc); barrel(B, 52.6, terrainH(52.6, 47.9) + 0.8, 47.95, Rc, 0.9);
    crate(B, 50.6, terrainH(50.6, 48.6) - 0.03, 48.6, Rc, 0.8); crate(B, 54.2, terrainH(54.2, 46.2) - 0.03, 46.2, Rc, 0.7);
    { const rb = rowboat("#3f6a8a", 5); rb.position.set(31.6, terrainH(31.6, 41.2) + 0.18, 41.2); rb.rotation.set(0.04, 0.9, 0.22); world.add(rb); }
    { const x = 36.4, z = 45.2, y = terrainH(x, z); B.cyl("matte", 0.07, 0.09, 2.8, 8, x, y + 1.4, z, "#6e5236"); B.box("matte", 0.6, 0.07, 0.07, x + 0.25, y + 2.75, z, "#5e452e", 0, 0, 0, 0.02);
      B.rod("metal", [x + 0.5, y + 2.72, z], [x + 0.5, y + 2.45, z], 0.012, "#2a2a2e"); B.box("glass", 0.24, 0.32, 0.24, x + 0.5, y + 2.27, z, "#f6e4b4", 0, 0, 0, 0.03); B.box("metal", 0.3, 0.06, 0.3, x + 0.5, y + 2.46, z, "#2a2a2e", 0, 0, 0, 0.02); }
    // fishing nets drying on poles + a tar kettle on a tripod (careening camp)
    { const x = 60.5, z = 53.2, y = terrainH(x, z); for (const dx of [-1.4, 1.4]) B.cyl("matte", 0.06, 0.07, 1.9, 6, x + dx, y + 0.95, z, "#7a5a3c");
      B.geo("cloth", GC("net", () => { const g = new THREE.PlaneGeometry(2.8, 1.4, 10, 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.15 * Math.sin(p.getX(i) * 2) * (0.7 - p.getY(i))); g.computeVertexNormals(); return g; }), x, y + 1.15, z, "#8a8a6a", 0, 0.1, 0); }
    { const x = 48.6, z = 47.8, y = terrainH(x, z); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; B.rod("matte", [x + Math.cos(a) * 0.7, y, z + Math.sin(a) * 0.7], [x, y + 1.6, z], 0.045, "#6e5236", 5); }
      B.rod("metal", [x, y + 1.6, z], [x, y + 0.95, z], 0.012, "#2a2a2e"); B.geo("metal", SPH(), x, y + 0.72, z, "#1e1c1c", 0, 0, 0, 0.28, 0.24, 0.28); B.geo("matte", lumpGeo(3, 1), x, y + 0.05, z, "#2a2420", 0, 0, 0, 0.5, 0.1, 0.5); }
    for (let i = 0; i < 9; i++) { const x = 26 + Rc() * 40, z = 47 + Rc() * 12; if (Math.hypot(x - 44, z - 41) < 9 || Math.hypot(x - SPOT.macroStage[0], z - SPOT.macroStage[1]) < 3) continue; B.geo("leaf", lumpGeo(i % 4, 1), x, terrainH(x, z) + 0.15, z, P.tint("#5a9a3c", Rc, 0.1), 0, Rc() * 6, 0, 0.55, 0.35, 0.55); }
    for (let i = 0; i < 14; i++) { const x = 27 + Rc() * 39, z = beachZ(27 + Rc() * 39) + 0.4 + Rc() * 1.5; if (Math.abs(x - 44) < 8) continue; B.geo("matte", lumpGeo(i % 5, 1), x, terrainH(x, z) - 0.02, z, P.tint(i % 3 ? "#efe7d6" : "#e8b8a8", Rc, 0.05), 0, Rc() * 6, 0, 0.08, 0.04, 0.06); }   // shells
    { const fp = flagPole("red", 5.2, 1.4); fp.position.set(57.2, terrainH(57.2, 45.4), 45.4); world.add(fp); flags.push(fp.userData.flag); }
  }
  // islets in front of the fleet + the Saintes (sign posts stand at y 0.32)
  for (const [ix, iz, r] of ISLETS) { const Ri = P.rng(ix * 3 + 7); B.geo("matte", lumpGeo(6, 2), ix, -1.6, iz, "#8f8a80", 0, 0.4, 0, r, 1.92, r * 0.85);
    for (let i = 0; i < 6; i++) { const a = Ri() * TAU; rock(B, ix + Math.cos(a) * r * 0.95, WATER_Y - 0.3, iz + Math.sin(a) * r * 0.85, 0.35 + Ri() * 0.45, Ri, "#8a857a"); }
    B.geo("matte", lumpGeo(2, 2), ix, 0.16, iz, "#7e9a58", 0, 0, 0, r * 0.78, 0.26, r * 0.66); }

  // ------------------------------------------------ build the static bags
  K.build(world); B.build(world);
  const forgeLight = new THREE.PointLight("#ff8a3a", 9, 6, 2); forgeLight.position.set(SPOT.forge[0], 1.45, SPOT.forge[1] + 0.2); forgeLight.castShadow = false; world.add(forgeLight);

  // ------------------------------------------------ SHIPS: Alarm, the old ship, fleet (instanced), Saintes (instanced)
  const alarm = frigate({ seed: 1761, flag: "red", name: "ALARM" }); alarm.name = "alarm"; world.add(alarm);
  const oldShip = frigate({ seed: 1740, flag: "red", name: "ROYAL OAK", copper: 0 }); oldShip.name = "oldShip"; world.add(oldShip);
  const cleanShip = frigate({ seed: 1740, flag: "red", name: "ROYAL OAK", copper: 0 }); cleanShip.name = "cleanShip"; cleanShip.visible = false; world.add(cleanShip);   // V2 race twin (same build, clean bottom)
  const buoy = new THREE.Group(); buoy.name = "raceBuoy"; buoy.visible = false; world.add(buoy);
  { const bm = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }); const b0 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), bm("#d8382c")); b0.scale.set(1, 0.8, 1); buoy.add(b0);
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.75, 12), bm("#f2ede2")); b1.position.y = 0.62; buoy.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.35, 10), bm("#d8382c")); b2.position.y = 1.15; buoy.add(b2);
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bm("#2b2b2b")); b3.position.y = 1.36; buoy.add(b3); buoy.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
  oldShip.userData.hullMat.userData = {}; // (same paint; the uncovered bottom is tarred wood)
  const fleetG = new THREE.Group(); fleetG.name = "fleet"; world.add(fleetG);
  const PR = { set: miniProto({ sails: true }), furl: miniProto({ sails: false }), fr: miniProto({ sails: true, copper: false, decks: 2, flag: "white" }) };
  const FLEET = []; { const Rf = P.rng(1781);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { if (r === 0 && c === 2) continue;
      FLEET.push({ x: -15.5 + c * 8.0 + (r % 2) * 3.4 + Rf.s(2.2), z: -15.5 - r * 6.6 + Rf.s(1.8), yaw: PI / 2 + 0.12 + Rf.s(0.22), s: 0.4 + Rf() * 0.22, set: Rf() < 0.5, ph: Rf() * 6, r, tone: Rf() }); }   // V2: looser spacing, varied yaw/size/tone
    FLEET.forEach((s) => { if (s.x > 21.5) s.x -= 40.5; });
    { const L = FLEET.filter((s) => s.r <= 1 && s.x > 3 && s.x < 9).sort((a, b) => a.z - b.z).pop() || FLEET[0]; L.leave = true; L.set = true; L.yaw = PI / 2 + 0.05; } }   // V2: on "without cleaning" one ship sails off
  const nSet = FLEET.filter((s) => s.set).length;
  const fleetSet = instancedFleet(fleetG, PR.set, nSet + 3), fleetFurl = instancedFleet(fleetG, PR.furl, FLEET.length - nSet), frLine = instancedFleet(fleetG, PR.fr, 7);
  const fleetHero = frigate({ seed: 1782, flag: "red", name: "AJAX" }); fleetHero.scale.setScalar(0.58); fleetHero.name = "fleetHero"; world.add(fleetHero);
  const FH = { x: SPOT.fleetSign[0] + 0.5, z: -16.2, yaw: PI / 2 + 0.1 };

  // ------------------------------------------------ life
  const gulls = gullFlocks(world);
  const smoke = smokeSystem(world, chims.filter((_, i) => i % 2 === 0).map((c) => [c[0], c[1], c[2], c[3] ?? 0.75]));
  const ripples = rippleSystem(world, [[PILE[0], PILE[1], 0.7, 1.1], [-14.4, 49.8, 0.7], [14.3, 49.8, 0.7], [-20.6, -30, 0.8]]);
  const sittingGull = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), P.M("#f4f2ec", 0.7)); b.scale.set(0.12, 0.12, 0.26); sittingGull.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), P.M("#f4f2ec", 0.7)); hd.position.set(0, 0.12, 0.16); sittingGull.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 6), P.M("#e8a838", 0.5)); bk.rotation.x = PI / 2; bk.position.set(0, 0.11, 0.27); sittingGull.add(bk);
    for (const s of [-1, 1]) { const wg = new THREE.Mesh(P.rbox(0.05, 0.1, 0.3, 0.02), P.M("#b9bcc4", 0.7)); wg.position.set(s * 0.11, 0.03, -0.03); sittingGull.add(wg); }
    sittingGull.position.set(PILE[0], 1.98 + 0.12, PILE[1]); sittingGull.rotation.y = -2.2; world.add(sittingGull); }
  P.shadowAll(world); water.castShadow = false; water.receiveShadow = false; ter.mesh.castShadow = false;
  alarm.traverse((o) => { if (o.name === "copperPlates") o.castShadow = false; }); oldShip.traverse((o) => { if (o.name === "copperPlates" || o.parent?.name === "foul") o.castShadow = false; });
  fleetHero.traverse((o) => { if (o.name === "copperPlates") o.castShadow = false; });

  // ------------------------------------------------ the miniature: wooden tray + plinth + garden table + mountains
  plinthBase(scene, "HMS ALARM  ·  COPPER  ·  1761");
  const resin = [];
  { const scan = (axis, at_, a0, a1) => { let s = null; for (let u = a0; u <= a1 + 0.01; u += 0.25) { const hh = axis === "z" ? terrainH(u, at_) : terrainH(at_, u), wet = hh < WATER_Y - 0.05;
      if (wet && s === null) s = { from: u, y0: hh }; if (wet) s.y0 = Math.min(s.y0, hh); if ((!wet || u > a1) && s) { resin.push({ axis, at: at_, from: s.from, to: u, y0: s.y0 - 0.1, y1: WATER_Y }); s = null; } } };
    scan("z", BOARD.z1, BOARD.x0, BOARD.x1); scan("z", BOARD.z0, BOARD.x0, BOARD.x1); scan("x", BOARD.x0, BOARD.z0, BOARD.z1); scan("x", BOARD.x1, BOARD.z0, BOARD.z1); }
  const TT = buildTabletop(scene, { clipRoot: world, heightAt: (x, z) => terrainH(x, z), bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin, outdoor: true,
    pencil: [30, 132], pots: [[122, 104, "#c0392b"], [150, 70, "#2f6aa8"]] });
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });
  OD.group.traverse((o) => { if (o.isInstancedMesh && o.count > 500) o.visible = false; });

  // ------------------------------------------------ handles
  const box = ([x0, x1, z0, z1], y1 = 16, y0 = -3) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
  const boxes = { board: box([BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], 22) }; for (const [k, r] of Object.entries(REG)) boxes[k] = box(r, k === "england" ? 16 : 14, k === "drydock" ? DOCK_Y - 0.2 : -3);
  boxes.smithy = box([-64.2, -56.2, 22.6, 28.6], 3.8, 0); boxes.sheerlegs = box([APEX[0] - 3, APEX[0] + 3, 43.5, 51.5], 14, 0); boxes.pile = box([PILE[0] - 0.4, PILE[0] + 0.4, PILE[1] - 0.4, PILE[1] + 0.4], 2, -3.5);
  const applyPose = (g, S) => { g.position.set(...S.pos); g.rotation.set(S.pitch, S.yaw, S.roll, "YXZ"); };
  let lastAlarmSails = null, lastOldSails = null;
  const update = (f, t = f / 30, camera) => {
    water.userData.update(t);
    for (const c of crowns) c.userData.animate(t);
    for (const fl of flags) fl.userData.animate(t);
    gulls(t); smoke(t); ripples(t);
    forgeLight.intensity = 9 * (0.86 + 0.08 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 13.1 + 1.3));
    // Alarm
    const A = alarmAt(f); applyPose(alarm, A); alarm.userData.setCopper(A.copperK); if (A.sails !== lastAlarmSails) { alarm.userData.setSails(A.sails); lastAlarmSails = A.sails; } alarm.userData.animate(t, A.sailK);
    const hoisting = A.mode === "hoist" || A.mode === "hoistEnd"; slings.visible = hoisting; shores.visible = A.mode === "dock"; for (const b of bridles) b.visible = hoisting;
    if (hoisting) { slings.position.copy(alarm.position); slings.quaternion.copy(alarm.quaternion); slings.updateMatrixWorld(true);
      slingEnds().forEach((e, i) => setRod(bridles[i], [APEX[0] + (i % 2 ? 0.12 : -0.12), APEX[1] - 1.2, APEX[2]], e, 0.035)); }
    // the old ship
    const O = oldShipAt(f); oldShip.visible = O.visible; applyPose(oldShip, O); oldShip.userData.setCopper(0); oldShip.userData.setFoul(O.foulK);
    if (O.sails !== lastOldSails) { oldShip.userData.setSails(O.sails); lastOldSails = O.sails; } if (O.visible) oldShip.userData.animate(t, O.sailK);
    { const C2 = cleanShipAt(f); cleanShip.visible = C2.visible; if (C2.visible) { applyPose(cleanShip, C2); cleanShip.userData.setCopper(0); cleanShip.userData.setFoul(0); cleanShip.userData.animate(t, C2.sailK); }
      const BY = OLDSHIP.race.buoy; buoy.visible = f >= OLDSHIP.race.f[0] - 2 && f <= OLDSHIP.race.f[1]; buoy.position.set(BY[0], WATER_Y + 0.05 + 0.04 * Math.sin(t * 2.1), BY[1]); buoy.rotation.set(0.06 * Math.sin(t * 1.7), 0, 0.05 * Math.sin(t * 1.3)); }
    // fleet (moored, gentle bob) + hero ship of the fleet
    let iS = 0, iF = 0;
    for (const s of FLEET) { const bob = WATER_Y + 0.3 + 0.03 * Math.sin(t * 1.3 + s.ph); const tgt = s.set ? fleetSet : fleetFurl, i = s.set ? iS++ : iF++;
      if (!s.tinted) { const k = 0.8 + 0.25 * s.tone; tgt.tint(i, new THREE.Color(k * (s.tone > 0.6 ? 1.04 : 1), k, k * (s.tone < 0.3 ? 1.06 : 0.97))); s.tinted = true; }
      const go = s.leave ? 7.5 * sm(1596, 1642, f) : 0;   // V2: the clean ship leaves the group (+X, open water)
      tgt.set(i, [s.x + go, bob, s.z + 0.25 * go], s.yaw - 0.06 * go / 7.5, 0.02 * Math.sin(t * 0.9 + s.ph) + 0.03 * sm(1596, 1610, f) * (s.leave ? 1 : 0), 0.012 * Math.sin(t * 1.1 + s.ph * 2), s.s); }
    fleetHero.position.set(FH.x, WATER_Y + 0.1 + 0.03 * Math.sin(t * 1.2), FH.z); fleetHero.rotation.set(0.01 * Math.sin(t * 1.1), FH.yaw, 0.018 * Math.sin(t * 0.9), "YXZ"); fleetHero.userData.animate(t, 0.4);
    // the Saintes
    const SA = saintesAt(f); SA.french.forEach((p, i) => frLine.set(i, p.pos, p.yaw, p.roll, p.pitch, 0.5)); SA.british.forEach((p, i) => fleetSet.set(nSet + i, p.pos, p.yaw, p.roll, p.pitch, 0.5));
    fleetSet.done(); fleetFurl.done(); frLine.done();
  };
  update(0, 0);
  return { world, water, heightAt: surfaceAt, surfaceAt, terrainH, ter, od: OD, tt: TT, alarm, oldShip, fleetHero, slings, bridles, forgeLight, crowns, flags,
    fleet: { group: fleetG, ships: FLEET, hero: fleetHero }, saintes: { french: frLine, british: fleetSet, n0: nSet }, saintesAt, alarmAt, oldShipAt, apex: APEX, update, boxes };
}
function rowboat(col = "#3f6a8a", seed = 3) {
  const g = new THREE.Group(), Bs = new Bag(), pos = [], idx = [], N = 12, M = 8;
  for (let i = 0; i <= N; i++) { const s = i / N, hw = 0.5 * Math.pow(Math.sin(PI * (0.08 + 0.84 * s)), 0.6), z = -1.3 + s * 2.6, top = 0.42 + 0.12 * (2 * s - 1) ** 2;
    for (let j = 0; j <= M; j++) { const th = (j / M) * PI; pos.push(hw * Math.cos(th), top - 0.62 * Math.pow(Math.sin(th), 0.7), z); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const me = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, side: THREE.DoubleSide })); g.add(me);
  Bs.box("matte", 0.9, 0.06, 0.25, 0, 0.3, 0.2, "#8a6a48", 0, 0, 0, 0.02); Bs.box("matte", 0.8, 0.06, 0.25, 0, 0.3, -0.6, "#8a6a48", 0, 0, 0, 0.02);
  for (const s of [-1, 1]) Bs.rod("matte", [s * 0.3, 0.36, 0.1], [s * 0.15, 0.4, -1.1], 0.03, "#c9a274");
  Bs.build(g); P.shadowAll(g); return g;
}
