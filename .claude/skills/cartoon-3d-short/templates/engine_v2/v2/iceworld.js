// iceworld.js - the WHOLE board of "How He Got Rich Selling Ice" (Frederic Tudor, 1806-1833) as one outdoor diorama.
// Obeys stories/ice_layout.js (BOARD, R regions, WATERWAY, SPOT, SHIP_A/B). Winter on the left -> tropics on the right.
//   const W = buildIceWorld(scene, look, { renderer, w, h });   // once, in story.build
//   W.update(f, t, camera)                                       // every frame (pure function of f; t = f / 30 default)
// Handles: world, water, heightAt (surface for pieces: deck/ghat/ice/ground), ter (terrain: mesh, heightAt), prisonDoor,
// pond, martShed, icehouses[3], shipA, shipB (brig groups), shipAt(which, f), boxes {region: Box3}, od (outdoor), tt.
// Pure path functions (module level): shipA(f) / shipB(f) -> { pos:[x,y,z], yaw, roll, pitch, moving, sailK }.
// Conventions: ship bow = local +Z, yaw = rotation.y (atan2(dx, dz)). Every random value is seeded.
import * as THREE from "three";
import * as P from "./props.js";
import { Kit, warehouse } from "./buildings1919.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { BOARD, WATER_Y, R as REG, SPOT, SHIP_A, SHIP_B } from "./stories/ice_layout.js";

const PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(a, b, su), lerp(c, d, su), sv); }
const fbm = (x, z) => 0.55 * vnoise(x, z) + 0.3 * vnoise(x * 2.1 + 5.2, z * 2.1 - 1.3) + 0.15 * vnoise(x * 4.3 - 2.7, z * 4.3 + 8.1);
const C = (h) => new THREE.Color(h);

// =====================================================================================================================
// LAND / WATER SHAPE (pure; also used by the ship paths)
const CH = [[-24, -36], [-23, -20], [-17, -6], [-6, 10], [4, 24], [12, 34], [22, 40], [34, 38.5], [43, 26], [46, 8], [45.5, -8], [43, -18], [38, -26]];
const CREEK = [[-73, 1.6], [-62, 1.8], [-52, 1.6], [-42, 3.6], [-31, 1.6], [-21, -4]];
const POND = { x: -43, z: 39, rx: 13.8, rz: 11.8, ice: -0.1 };
const DECK = { x0: -8, x1: 7, z0: 39, z1: 53.5, wx0: -14.5, wz0: 45, wz1: 48.5 };   // hero dock + walkway to the left bank
const MJ = { x0: 35, x1: 45.5, z0: 42.3, z1: 44.3 };                                // Martinique jetty
const GHAT = { x0: 20, x1: 50, z0: -44, z1: -37, n: 8 };                            // Calcutta ghat (steps fall toward +Z)
function segD(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t); }
function polyD(pts, x, z) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segD(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return d; }
function rbS(x, z, x0, x1, z0, z1, r) { const hx = (x1 - x0) / 2 - r, hz = (z1 - z0) / 2 - r, qx = Math.abs(x - (x0 + x1) / 2) - hx, qz = Math.abs(z - (z0 + z1) / 2) - hz; return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r; }
const elS = (x, z, cx, cz, rx, rz) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz);
/** signed distance to open water (negative = water) */
function waterSDF(x, z) {
  const hw = x > 38 && z > -20 && z < 22 ? 5.0 : 6.5;
  return Math.min(polyD(CH, x, z) - hw, elS(x, z, 15, 12, 23, 18), rbS(x, z, -12, 12, 26, 70, 5), rbS(x, z, -27.5, -12, -37, -8, 2), rbS(x, z, 17, 55, -37, -21, 3), rbS(x, z, 27, 44, 33, 42.2, 2));
}
const creekSDF = (x, z) => polyD(CREEK, x, z) - 1.7;
const hardLand = (x, z) => (x < -27.5 && z > -40 && z < -9) || (x > 51.5 && z > -21 && z < 21) || (z < -37 && x > 17 && x < 55);
const inGhat = (x, z) => x > GHAT.x0 && x < GHAT.x1 && z > GHAT.z0 && z < GHAT.z1 + 0.5;
const GSTEP = [-0.09, -0.18, -0.27, -0.36, -0.45, -0.52, -0.82, -1.12];   // 6 dry steps, 2 under water
const ghatI = (z) => Math.min(GHAT.n - 1, Math.max(0, Math.floor((z - GHAT.z0) / ((GHAT.z1 - GHAT.z0) / GHAT.n))));
const ghatY = (z) => GSTEP[ghatI(z)];
const pondK = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
// flat footprints (no ground noise under buildings)
const FLATS = [[-64, -16, -50, -18], [-68, -52, -19, -4], [-67, -45, 3, 16], [38, 68, 24, 60], [51, 70, -21, 21], [14, 68, -52, -37], [50, 68, -37, -24], [-12, 10, -48, -36],
  [-44, -34, -16, -7], [-42, -32, 11, 20], [-26, -18, 10, 18]];   // + village cottages / barn between Boston and the pond
const VILLAGE = [[-39.5, -11.5, 0.25], [-37, 15.5, -0.2], [-22, 13.8, -0.5]];
const flatK = (x, z) => { let k = 0; for (const [a, b, c, d] of FLATS) k = Math.max(k, 1 - sm(0, 2.5, Math.max(a - x, x - b, c - z, z - d))); return k; };
const tropic = (x, z) => sm(-16, 16, x + 7 * (vnoise(x * 0.07, z * 0.07) - 0.5));

function terrainH(x, z) {
  if (hardLand(x, z)) return inGhat(x, z) ? -1.45 : 0;
  const d = waterSDF(x, z), dc = creekSDF(x, z);
  let h = d < 0 ? -0.8 - Math.min(1.7, -d * 0.5) : -0.8 + 0.8 * sm(0, 1.8, d);
  if (dc < 1.4) { const hc = dc < 0 ? -0.78 - Math.min(0.6, -dc * 0.6) : -0.78 + 0.78 * sm(0, 1.4, dc); h = Math.min(h, hc); }
  const lm = sm(0.6, 3.5, d) * sm(0.4, 2.2, dc), fk = flatK(x, z);
  const hills = 5.5 * Math.exp(-((x + 1) ** 2) / 160 - ((z + 48) ** 2) / 40) + 3.2 * Math.exp(-((x - 12) ** 2) / 70 - ((z + 50) ** 2) / 22)
    + 2.4 * Math.exp(-((x + 69) ** 2) / 30 - ((z - 22) ** 2) / 90) + 1.6 * Math.exp(-((x + 20) ** 2) / 30 - ((z - 58) ** 2) / 20);
  h += lm * (1 - fk) * (0.5 * (fbm(x * 0.09, z * 0.09) - 0.45) + hills);
  const pk = pondK(x, z);
  if (pk < 1.3) { const rim = 0.35 * sm(0.98, 1.1, pk) * (1 - sm(1.1, 1.3, pk)); h = lerp(-0.7, h + rim, sm(0.97, 1.03, pk)); }
  return h;
}
/** where a piece stands (deck / jetty / ghat step / pond ice / ground; water = WATER_Y) */
export function surfaceAt(x, z) {
  if ((x > DECK.x0 && x < DECK.x1 && z > DECK.z0 && z < DECK.z1) || (x > DECK.wx0 && x <= DECK.x0 && z > DECK.wz0 && z < DECK.wz1)) return 0;
  if (x > MJ.x0 && x < MJ.x1 && z > MJ.z0 && z < MJ.z1) return 0.05;
  if (inGhat(x, z)) return ghatY(z);
  if (pondK(x, z) < 1) return POND.ice;
  return Math.max(terrainH(x, z), WATER_Y);
}

// =====================================================================================================================
// SHIP PATHS (pure functions of f). Brig A: Boston quay -> Martinique jetty; brig B: second Boston berth -> Calcutta ghat.
const BERTH_B = [-24.5, -31];
const ROUTE_A = [[SPOT.bostonQuay[0], SPOT.bostonQuay[1]], [-21, -10], [-13, 0], [-4, 11], [5, 21], [14, 31], [25, 36.5], [32, 38.5], [SPOT.martDock[0], SPOT.martDock[1]]];
const ROUTE_B = [BERTH_B, [-22.5, -18], [-16, -5], [-4, 7], [12, 11], [28, 10], [41, 6], [45.5, -4], [43.5, -15], [38.5, -26], [33.5, -33], [SPOT.calcDock[0], SPOT.calcDock[1]]];
const mkCurve = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)), false, "centripetal"); c.arcLengthDivisions = 400; c.updateArcLengths(); return c; };
const CUR = { A: mkCurve(ROUTE_A), B: mkCurve(ROUTE_B) };
const trap = (k, a = 0.2) => { k = cl(k); const v = 1 / (1 - a); if (k < a) return v * k * k / (2 * a); if (k > 1 - a) return 1 - v * (1 - k) * (1 - k) / (2 * a); return v * (k - a / 2); };
const _pt = V(), _tg = V();
function shipPath(which, f) {
  const S = which === "A" ? SHIP_A : SHIP_B, cv = CUR[which], t = f / 30, ph = which === "A" ? 0 : 2.1;
  const k = (f - S.f0) / (S.f1 - S.f0), u = trap(k, 0.22), moving = k > 0 && k < 1;
  cv.getPointAt(u, _pt); cv.getTangentAt(cl(u, 0.002, 0.998), _tg);
  let yaw = Math.atan2(_tg.x, _tg.z);
  if (k <= 0) yaw = which === "A" ? 0.18 : 0.12;                       // moored along the Boston quay (bow +Z)
  else if (k < 0.12) yaw = lerp(which === "A" ? 0.18 : 0.12, yaw, sm(0, 0.12, k));
  const endYaw = which === "A" ? PI / 2 : -PI / 2;        // alongside the jetty / along the ghat
  if (k >= 1) yaw = endYaw; else if (k > 0.85) { let dy = endYaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * sm(0.85, 1, k); }
  const sp = moving ? Math.sin(PI * cl(k)) : 0;
  return { pos: [_pt.x, WATER_Y + 0.04 * Math.sin(t * 1.7 + ph) + 0.02 * Math.sin(t * 2.9 + ph), _pt.z], yaw,
    roll: 0.025 * Math.sin(t * 1.15 + ph) + 0.06 * sp, pitch: 0.018 * Math.sin(t * 1.45 + ph + 1), moving, sailK: 0.25 + 0.75 * sm(0, 0.08, k) * (1 - sm(0.92, 1, k)) };
}
export const shipA = (f) => shipPath("A", f);
export const shipB = (f) => shipPath("B", f);

// =====================================================================================================================
// MERGE BAG (like buildings1919 Kit, but with our own flat-colour materials incl. double-sided leaves/cloth)
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _n = V(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const BMAT = {};
const bmat = (k) => BMAT[k] || (BMAT[k] = ({
  paint: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
  matte: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }),
  gloss: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }),
  snow: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: C("#24324a"), emissiveIntensity: 0.35 }),
  leaf: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }),
  cloth: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }),
  metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.75 }),
  glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.35 }),
  lit: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: C("#ffb85a"), emissiveIntensity: 0.6 }),
  ice: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, emissive: C("#3f8fb0"), emissiveIntensity: 0.35, envMapIntensity: 1.3 }),
  plank: () => plankMat(false), plankZ: () => plankMat(true),
  dust: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: C("#5a3a08"), emissiveIntensity: 0.25 }),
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
  m.customProgramCacheKey = () => "plank" + zAlong; return m;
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
  rod(k, a, b, r, col, seg = 6) { const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); _q.setFromUnitVectors(V(0, 1, 0), d.normalize());
    _l.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, L, 1)); return this.add(k, GC(`rod${r},${seg}`, () => new THREE.CylinderGeometry(r, r, 1, seg)), _l, col); }
  build(parent, { cast = true } = {}) {
    const out = [];
    for (const [k, b] of this.B) { if (!b.v) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.v > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, bmat(k)); me.castShadow = cast && !["glass", "lit"].includes(k); me.receiveShadow = true; me.name = "ice_" + k; parent.add(me); out.push(me); }
    this.B.clear(); return out;
  }
}
const _GC = new Map(); const GC = (k, f) => { let g = _GC.get(k); if (!g) _GC.set(k, g = f()); return g; };
const TRS = (x, y, z, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
/** run fn with both kits transformed (building frame: origin = ground centre, front = +Z) */
const at = (kits, x, y, z, ry, fn) => { const M4 = TRS(x, y, z, ry); for (const k of kits) k.push(M4); fn(); for (const k of kits) k.pop(); };
const toWorld = (x, z, ry, lx, ly, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), ly, z - lx * Math.sin(ry) + lz * Math.cos(ry)];

// ---------------------------------------------------------------- shared geometry
const lumpGeo = (seed, det = 2) => GC("lump" + seed + "," + det, () => { const g0 = new THREE.IcosahedronGeometry(1, det); g0.deleteAttribute("normal"); g0.deleteAttribute("uv"); const g = mergeVertices(g0), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { _v.fromBufferAttribute(pa, i); const k = 1 + 0.16 * (vnoise(_v.x * 2.2 + seed, _v.z * 2.2 - seed) - 0.5) + 0.1 * (vnoise(_v.y * 3 + seed * 2, _v.x * 3) - 0.5); pa.setXYZ(i, _v.x * k, _v.y * k, _v.z * k); }
  g.computeVertexNormals(); return g; });
const triPrism = (w, h) => GC(`tri${w},${h}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); g.translate(0, 0, -0.1); return g; });
const halfDisc = (r, d) => GC(`hd${r},${d}`, () => { const g = new THREE.CylinderGeometry(r, r, d, 16, 1, false, -PI / 2, PI); g.rotateX(PI / 2); return g; });
const leafGeo = GC("leaf", () => { const n = 14, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, wd = 0.26 * Math.pow(Math.sin(PI * Math.min(1, u * 1.08)), 0.6) * (i % 2 ? 1 : 0.6), y = -0.42 * u * u, x = u;
    pos.push(x, y + 0.05 * (1 - u), -wd, x, y + 0.06, 0, x, y + 0.05 * (1 - u), wd); if (i < n) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); return g; });

// ---------------------------------------------------------------- canvas textures (signs, stripes, flags)
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function signMesh(text, w, h, { bg = "#efe2c2", fg = "#2a1d12", border = "#5a3a1e", font = "Georgia, serif", weight = "bold", sub = "" } = {}) {
  const tex = canvasTex(1024, Math.round(1024 * h / w), (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const R = P.rng(text.length); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(80,50,20,${0.03 + R() * 0.05})`; x.fillRect(0, R() * H, W, 1 + R() * 3); }
    x.strokeStyle = border; x.lineWidth = H * 0.07; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; let fs = H * (sub ? 0.46 : 0.58); x.font = `${weight} ${fs}px ${font}`;
    while (x.measureText(text).width > W * 0.84 && fs > 8) { fs *= 0.93; x.font = `${weight} ${fs}px ${font}`; }
    x.fillText(text, W / 2, H * (sub ? 0.42 : 0.53));
    if (sub) { x.font = `bold ${H * 0.2}px ${font}`; x.fillText(sub, W / 2, H * 0.78); } });
  const g = new THREE.Group();
  const board = new THREE.Mesh(P.rbox(w + 0.12, h + 0.12, 0.1, 0.04), P.M(border, 0.8)); g.add(board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); face.position.z = 0.056; g.add(face);
  return g;
}
const stripeTex = (a, b, n = 8, vertical = true) => canvasTex(256, 256, (x, W, H) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; if (vertical) x.fillRect(i * W / n, 0, W / n + 1, H); else x.fillRect(0, i * H / n, W, H / n + 1); }
  x.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i < 40; i++) x.fillRect(i * 6.4, 0, 1, H); });
const FLAGS = {
  us: (x, W, H) => { for (let i = 0; i < 15; i++) { x.fillStyle = i % 2 ? "#f4efe4" : "#b5302c"; x.fillRect(0, i * H / 15, W, H / 15 + 1); } x.fillStyle = "#26386e"; x.fillRect(0, 0, W * 0.42, H * 8 / 15); x.fillStyle = "#f4efe4"; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { x.beginPath(); x.arc(W * (0.05 + c * 0.08), H * (0.09 + r * 0.17), H * 0.035, 0, 7); x.fill(); } },
  fr: (x, W, H) => { ["#2a4a9a", "#f4efe4", "#c53a32"].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * W / 3, 0, W / 3 + 1, H); }); },
  es: (x, W, H) => { x.fillStyle = "#b8302a"; x.fillRect(0, 0, W, H); x.fillStyle = "#f2c230"; x.fillRect(0, H * 0.25, W, H * 0.5); x.fillStyle = "#b8302a"; x.fillRect(W * 0.2, H * 0.38, W * 0.08, H * 0.24); },
  eic: (x, W, H) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? "#f4efe4" : "#b5302c"; x.fillRect(0, i * H / 13, W, H / 13 + 1); } x.fillStyle = "#26386e"; x.fillRect(0, 0, W * 0.42, H * 7 / 13); x.strokeStyle = "#f4efe4"; x.lineWidth = H * 0.1; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * 0.42, H * 7 / 13); x.moveTo(W * 0.42, 0); x.lineTo(0, H * 7 / 13); x.moveTo(W * 0.21, 0); x.lineTo(W * 0.21, H * 7 / 13); x.moveTo(0, H * 3.5 / 13); x.lineTo(W * 0.42, H * 3.5 / 13); x.stroke(); x.strokeStyle = "#c53a32"; x.lineWidth = H * 0.05; x.stroke(); },
};
/** waving flag (pure: animate(t)). Hoist edge at x = 0, flies toward +X. */
function makeFlag(kind, w = 1.4, h = 0.9) {
  const geo = new THREE.PlaneGeometry(w, h, 12, 4); geo.translate(w / 2, 0, 0);
  const pa = geo.attributes.position, base = Float32Array.from(pa.array);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, FLAGS[kind]), roughness: 0.85, side: THREE.DoubleSide }));
  const ph = hash(kind.length, w * 10) * 6;
  m.userData.animate = (t) => { for (let i = 0; i < pa.count; i++) { const x = base[i * 3], u = x / w; pa.setZ(i, (0.16 * Math.sin(u * 5.5 - t * 6.5 + ph) + 0.05 * Math.sin(u * 11 - t * 9.7 + ph)) * u * w * 0.6); pa.setY(i, base[i * 3 + 1] - 0.08 * u * u * w * 0.3); }
    pa.needsUpdate = true; geo.computeVertexNormals(); };
  m.castShadow = true; return m;
}
function flagPole(kind, height = 5, fw = 1.5) {
  const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, height, 8), P.M("#efe9dc", 0.5)); pole.position.y = height / 2; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), P.M("#d8a640", 0.3, 0.9)); ball.position.y = height + 0.08; g.add(ball);
  const fl = makeFlag(kind, fw, fw * 0.62); fl.position.set(0.06, height - fw * 0.36, 0); g.add(fl); g.userData.flag = fl; return g;
}

// =====================================================================================================================
// VEGETATION + ROCKS
const CONE = () => GC("cone8", () => new THREE.ConeGeometry(1, 1, 8));
function fir(B, x, y, z, s, snow, R) {
  B.cyl("matte", 0.1 * s, 0.16 * s, 1.0 * s, 6, x, y + 0.5 * s, z, "#5a4030");
  for (let k = 0; k < 4; k++) { const r = (1.35 - k * 0.27) * s, h = (1.5 - k * 0.18) * s, yy = y + (1.05 + k * 0.85) * s, ry = R() * 6;
    B.geo("matte", CONE(), x, yy, z, P.tint(snow ? "#2c5238" : "#335f34", R, 0.14), 0, ry, 0, r, h, r);
    if (snow) B.geo("snow", CONE(), x, yy + h * 0.3, z, "#f3f6fc", 0, ry + 0.2, 0, r * 0.62, h * 0.42, r * 0.62); }
}
function broadleaf(B, x, y, z, s, R, cols = ["#5f9a3c", "#6fa844", "#4e8a36"]) {
  B.cyl("matte", 0.12 * s, 0.2 * s, 2.2 * s, 7, x, y + 1.1 * s, z, "#6b5038");
  const n = 4 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const a = R() * 6.28, rr = k ? 0.6 * s * R() + 0.4 * s : 0, sc = (0.9 + R() * 0.6) * s;
    B.geo("matte", lumpGeo(k % 4, 1), x + Math.cos(a) * rr, y + 2.6 * s + R() * 0.9 * s, z + Math.sin(a) * rr, P.tint(cols[k % cols.length], R, 0.1), 0, R() * 6, 0, sc, sc * 0.85, sc); }
}
function rock(B, x, y, z, s, R, snow = false, col = "#8b8e96") {
  const ry = R() * 6, sy = 0.55 + R() * 0.4;
  B.geo("matte", lumpGeo(4 + (Math.floor(R() * 4)), 1), x, y + s * sy * 0.4, z, P.tint(col, R, 0.12), 0, ry, 0, s, s * sy, s * (0.8 + R() * 0.4));
  if (snow) B.geo("snow", lumpGeo(9, 2), x, y + s * sy * 0.82, z, "#f5f8fd", 0, ry, 0, s * 0.82, s * 0.28, s * 0.75);
}
function snowHeap(B, x, y, z, s, R) { B.geo("snow", lumpGeo(Math.floor(R() * 5), 2), x, y, z, P.tint("#f2f6fc", R, 0.03), 0, R() * 6, 0, s, s * (0.4 + R() * 0.2), s * (0.7 + R() * 0.4)); }
/** palm: trunk into the static bag, crown = own group (sways). returns crown */
function palm(B, parent, x, y, z, s, R) {
  const a = R() * 6.28, lean = (0.8 + R() * 1.4) * s, H = (4.2 + R() * 1.6) * s, segs = 8, pt = (u) => [x + lean * u * u * Math.cos(a), y + u * H, z + lean * u * u * Math.sin(a)];
  for (let i = 0; i < segs; i++) { const p0 = pt(i / segs), p1 = pt((i + 1) / segs), r = (0.2 - 0.07 * i / segs) * s;
    B.rod("matte", p0, p1, r, i % 2 ? "#8b6b48" : "#72563a", 8); B.geo("matte", GC("ring", () => new THREE.TorusGeometry(1, 0.25, 6, 12)), p1[0], p1[1] - 0.05, p1[2], "#5e4630", PI / 2, 0, 0, r * 1.02, r * 1.02, r * 1.6); }
  const top = pt(1), crown = new THREE.Group(); crown.position.set(...top); parent.add(crown);
  const C2 = new Bag(), n = 9 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) { const ay = (i / n) * 6.28 + R() * 0.4, tilt = 0.25 + R() * 0.45 - (i % 3 === 0 ? 0.35 : 0), L = (2.1 + R() * 0.7) * s;
    _l.compose(_p.set(0, 0, 0), _q.setFromEuler(_e.set(0, ay, tilt, "YZX")), _s.set(L, L, L * (0.9 + R() * 0.3))); C2.add("leaf", leafGeo, _l, P.tint(i % 2 ? "#3f8a36" : "#5a9e3c", R, 0.12)); }
  for (let i = 0; i < 3; i++) C2.geo("matte", GC("coco", () => new THREE.SphereGeometry(1, 10, 8)), Math.cos(i * 2.1) * 0.22 * s, -0.25 * s, Math.sin(i * 2.1) * 0.22 * s, "#5a3e22", 0, 0, 0, 0.16 * s, 0.16 * s, 0.16 * s);
  C2.build(crown); const ph = R() * 6.28;
  crown.userData.animate = (t) => { crown.rotation.z = 0.06 * Math.sin(t * 1.25 + ph) + 0.03 * Math.sin(t * 2.9 + ph * 2); crown.rotation.x = 0.045 * Math.sin(t * 1.05 + ph * 1.7); crown.rotation.y = 0.05 * Math.sin(t * 0.7 + ph); };
  return crown;
}
function barrel(B, x, y, z, R, s = 1) { B.geo("matte", GC("barrel", () => new THREE.CylinderGeometry(0.33, 0.33, 0.85, 12)), x, y + 0.425 * s, z, P.tint("#8b5a32", R, 0.12), 0, R() * 6, 0, s * (1.08), s, s * 1.08);
  for (const yy of [0.12, 0.73]) B.cyl("metal", 0.37 * s, 0.37 * s, 0.06 * s, 12, x, y + yy * s, z, "#3a3a3e"); }
function crate(B, x, y, z, R, s = 0.8, col = "#b3814b") { const c = P.tint(col, R, 0.1); B.box("matte", s, s, s, x, y + s / 2, z, c, 0, R() * 0.5, 0, 0.04);
  for (const d of [-1, 1]) { B.box("matte", s * 1.02, s * 0.12, 0.05, x, y + s / 2, z + d * s * 0.5, P.tint("#7a5230", R, 0.1), 0, 0, 0, 0.02); } }
function bollard(B, x, y, z) { B.cyl("metal", 0.17, 0.2, 0.55, 10, x, y + 0.27, z, "#2e2e33"); B.cyl("metal", 0.24, 0.24, 0.08, 10, x, y + 0.56, z, "#2e2e33"); }

// =====================================================================================================================
// BUILDINGS
/** sash window on a facade (face at z = zf, outward = side): glass, white frame, 6-over-6 muntins, sill, lintel, shutters */
function sashWin(B, x, y0, zf, ww, wh, side, { trim = "#f1ece0", shut = null, lintel = "#d9d2c2", lit = false } = {}) {
  const z = zf + side * 0.02;
  B.box(lit ? "lit" : "glass", ww, wh, 0.06, x, y0 + wh / 2, z - side * 0.02, lit ? "#ffe2a8" : "#2c3c52", 0, 0, 0, 0.01);
  for (const s of [-1, 1]) B.box("paint", 0.09, wh + 0.04, 0.1, x + s * (ww / 2), y0 + wh / 2, z + side * 0.03, trim, 0, 0, 0, 0.02);
  B.box("paint", ww + 0.1, 0.09, 0.1, x, y0 + wh, z + side * 0.03, trim, 0, 0, 0, 0.02); B.box("paint", ww - 0.05, 0.07, 0.08, x, y0 + wh * 0.5, z + side * 0.04, trim, 0, 0, 0, 0.015);
  B.box("paint", 0.035, wh, 0.05, x, y0 + wh / 2, z + side * 0.04, trim, 0, 0, 0, 0.01); B.box("paint", ww, 0.035, 0.05, x, y0 + wh * 0.25, z + side * 0.04, trim, 0, 0, 0, 0.01); B.box("paint", ww, 0.035, 0.05, x, y0 + wh * 0.75, z + side * 0.04, trim, 0, 0, 0, 0.01);
  B.box("paint", ww + 0.3, 0.1, 0.26, x, y0 - 0.04, zf + side * 0.1, "#d8d0bf", 0, 0, 0, 0.03);
  if (lintel) B.box("paint", ww + 0.34, 0.2, 0.12, x, y0 + wh + 0.16, zf + side * 0.05, lintel, 0, 0, 0, 0.03);
  if (shut) for (const s of [-1, 1]) { B.box("paint", ww * 0.52, wh, 0.05, x + s * (ww * 0.78), y0 + wh / 2, zf + side * 0.04, shut, 0, 0, 0, 0.015);
    for (let k = 1; k < 6; k++) B.box("paint", ww * 0.46, 0.025, 0.03, x + s * (ww * 0.78), y0 + wh * k / 6, zf + side * 0.07, P.tint(shut, P.rng(k), 0.15), 0, 0, 0, 0.008); }
}
function doorway(B, x, y0, zf, side, { col = "#2f4a3a", trim = "#f1ece0", fan = true, w = 1.0, h = 2.0 } = {}) {
  B.box("paint", w, h, 0.1, x, y0 + h / 2, zf + side * 0.01, col, 0, 0, 0, 0.02);
  for (const sy of [0.3, 0.72]) for (const s of [-1, 1]) B.box("paint", w * 0.34, h * 0.32, 0.04, x + s * w * 0.22, y0 + h * sy, zf + side * 0.07, P.tint(col, P.rng(3), 0.12), 0, 0, 0, 0.01);
  B.box("metal", 0.07, 0.07, 0.07, x + w * 0.32, y0 + h * 0.5, zf + side * 0.1, "#d8b060");
  for (const s of [-1, 1]) B.box("paint", 0.16, h + 0.1, 0.14, x + s * (w / 2 + 0.08), y0 + h / 2, zf + side * 0.05, trim, 0, 0, 0, 0.03);
  if (fan) { B.geo("glass", halfDisc(w / 2, 0.06), x, y0 + h + 0.02, zf + side * 0.01, "#3a4c62", 0, side > 0 ? 0 : PI, 0);
    B.geo("paint", GC("arc" + w, () => new THREE.TorusGeometry(w / 2 + 0.05, 0.07, 6, 16, PI)), x, y0 + h + 0.02, zf + side * 0.05, trim); }
  else B.box("paint", w + 0.4, 0.2, 0.16, x, y0 + h + 0.12, zf + side * 0.06, trim, 0, 0, 0, 0.03);
}
/** gable roof along x over a w x d footprint at eave height H; snow = white pillow on each slope. returns ridge y */
function gableRoof(K, B, w, d, H, ph, { col = "#4a4e58", snow = true, gable = "b_red", gableCol = null, ov = 0.35, key = "shingle" } = {}) {
  const hd = d / 2 + ov, a = Math.atan2(ph, d / 2), Ls = hd / Math.cos(a), yc = H + ph - (hd * Math.tan(a)) / 2;
  for (const s of [1, -1]) {
    K.box(key, w + 0.5, 0.16, Ls, 0, yc + 0.08 * Math.cos(a), s * (hd / 2 + 0.08 * Math.sin(a)), col, s * a, 0, 0);
    if (snow) B.box("snow", w + 0.42, 0.24, Ls * 0.94, 0, yc + 0.24 * Math.cos(a), s * (hd / 2 + 0.24 * Math.sin(a)), "#f5f8fd", s * a, 0, 0, 0.1);
  }
  for (const s of [-1, 1]) K.geo(gable, triPrism(d, ph), s * (w / 2 - 0.1), H, 0, gableCol, 0, PI / 2, 0);
  B.box("paint", w + 0.55, 0.14, 0.2, 0, H + ph + 0.1, 0, snow ? "#f5f8fd" : col);
  return H + ph;
}
/** Federal row house (Boston 1806): brick or clapboard, 3-5 bays, sash windows, fanlight door, gable roof with snow, end chimneys */
function fedHouse(K, B, { w = 6.5, d = 6, floors = 3, brick = "b_red", clap = null, R, roof = "#4a4e58", trim = "#f1ece0", door = "#2f4a3a", shut = null, back = true, dormer = false }) {
  const fh = 2.45, H = 0.6 + floors * fh;
  if (clap) K.box("wood", w, H, d, 0, H / 2, 0, clap); else K.box(brick, w, H, d, 0, H / 2, 0, null);
  K.box("stoneW", w + 0.14, 0.62, d + 0.14, 0, 0.31, 0, "#c4bcae");
  B.box("paint", w + 0.32, 0.3, d + 0.32, 0, H + 0.06, 0, trim, 0, 0, 0, 0.06);
  if (!clap) for (let f = 1; f < floors; f++) B.box("paint", w + 0.06, 0.1, d + 0.06, 0, 0.6 + f * fh - 0.1, 0, "#d8cfbd", 0, 0, 0, 0.02);
  const bays = w > 7.4 ? 5 : 3, bw = w / bays, db = bays === 5 ? 2 : (R() < 0.5 ? 0 : 2);
  for (const side of back ? [1, -1] : [1]) for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
    const x = -w / 2 + bw * (b + 0.5), zf = side * d / 2;
    if (f === 0 && b === db && side === 1) { doorway(B, x, 0.6, zf, side, { col: door, trim });
      for (let k = 0; k < 3; k++) B.box("matte", 1.5, 0.2, 0.36, x, 0.1 + k * 0.2, zf + 0.25 + (2 - k) * 0.3, "#b9b1a2", 0, 0, 0, 0.03); continue; }
    const wh = f === floors - 1 ? 1.25 : 1.55; sashWin(B, x, 0.6 + f * fh + 0.55, zf, Math.min(0.95, bw * 0.55), wh, side, { trim, shut, lintel: clap ? null : "#d9d2c2", lit: R() < 0.08 });
  }
  const ph = d * 0.36, top = gableRoof(K, B, w, d, H + 0.2, ph, { col: roof, gable: clap ? "wood" : brick, gableCol: clap ? clap : null });
  if (dormer) for (const x of [-w / 4, w / 4]) { const zz = d * 0.18, yy = H + 0.2 + ph * 0.45; B.box("paint", 1.1, 1.1, 1.2, x, yy + 0.5, zz, "#f1ece0", 0, 0, 0, 0.05);
    B.box("glass", 0.6, 0.65, 0.05, x, yy + 0.55, zz + 0.61, "#2c3c52"); B.box("snow", 1.35, 0.22, 1.4, x, yy + 1.15, zz, "#f5f8fd", 0, 0, 0, 0.09); }
  const chims = [];
  for (const s of [-1, 1]) { const cx = s * (w / 2 - 0.55), ch = ph + 1.1;
    K.box(brick === "b_buff" ? "b_red" : brick, 0.95, ch, 0.8, cx, H + 0.2 + ch / 2, 0, null);
    B.box("paint", 1.1, 0.14, 0.95, cx, H + 0.2 + ch + 0.05, 0, "#6c6862", 0, 0, 0, 0.03); B.box("snow", 1.0, 0.12, 0.85, cx, H + 0.2 + ch + 0.17, 0, "#f5f8fd", 0, 0, 0, 0.05);
    for (const dx of [-0.2, 0.2]) B.cyl("matte", 0.1, 0.12, 0.32, 8, cx + dx, H + 0.2 + ch + 0.36, 0, "#a65a3a");
    chims.push([cx, H + 0.2 + ch + 0.55, 0]); }
  return { H, top, chims };
}
/** Old North-style church: brick nave (z -10..0), square tower in front (z 0..3.4), white staged steeple. front +Z */
function church(K, B) {
  const w = 7, d = 10, H = 6.5;
  K.box("b_red", w, H, d, 0, H / 2, -d / 2, null); K.box("stoneW", w + 0.14, 0.5, d + 0.14, 0, 0.25, -d / 2, "#c4bcae");
  for (const s of [-1, 1]) at([B], s * w / 2, 0, -d / 2, s * PI / 2, () => { for (let i = 0; i < 4; i++) sashWin(B, -3.4 + i * 2.27, 1.3, 0, 0.9, 2.8, 1, { lintel: "#efe9dc" }); });
  at([K, B], 0, 0, -d / 2, PI / 2, () => gableRoof(K, B, d, w, H, 2.6, { col: "#3e4450", gable: "b_red" }));
  K.box("b_red", 3.4, 9.2, 3.4, 0, 4.6, 1.7, null); doorway(B, 0, 0, 3.4, 1, { col: "#5a2a22", w: 1.3, h: 2.5 });
  sashWin(B, 0, 4.4, 3.4, 0.9, 1.6, 1, { lintel: "#efe9dc" });
  B.geo("paint", GC("clockface", () => new THREE.CylinderGeometry(0.62, 0.62, 0.1, 24)), 0, 7.6, 3.45, "#f4efe2", PI / 2, 0, 0);
  B.box("paint", 3.7, 0.3, 3.7, 0, 9.3, 1.7, "#efe9dc"); B.box("snow", 3.5, 0.14, 3.5, 0, 9.5, 1.7, "#f5f8fd", 0, 0, 0, 0.06);
  B.box("paint", 2.9, 2.2, 2.9, 0, 10.6, 1.7, "#f1ece0", 0, 0, 0, 0.08);
  for (const [dx, dz] of [[0, 1.46], [0, -1.46], [1.46, 0], [-1.46, 0]]) B.box("glass", dz ? 0.8 : 0.06, 1.3, dz ? 0.06 : 0.8, dx, 10.6, 1.7 + dz, "#1e2530", 0, 0, 0, 0.01);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.geo("paint", GC("urn", () => new THREE.SphereGeometry(0.22, 10, 8)), sx * 1.55, 11.9, 1.7 + sz * 1.55, "#f1ece0");
  B.box("paint", 3.1, 0.22, 3.1, 0, 11.8, 1.7, "#e9e2d2"); B.box("paint", 2.2, 1.8, 2.2, 0, 12.8, 1.7, "#f1ece0", 0, 0, 0, 0.07);
  B.cyl("paint", 0.85, 0.95, 1.5, 8, 0, 14.4, 1.7, "#f1ece0"); B.cyl("paint", 1.05, 1.05, 0.16, 8, 0, 15.2, 1.7, "#e9e2d2");
  B.geo("paint", CONE(), 0, 17.6, 1.7, "#f4f0e6", 0, PI / 8, 0, 0.95, 4.6, 0.95);
  B.geo("metal", GC("vball", () => new THREE.SphereGeometry(0.16, 10, 8)), 0, 20.0, 1.7, "#d8a640"); B.box("metal", 0.9, 0.08, 0.05, 0.15, 20.35, 1.7, "#d8a640", 0, 0, 0, 0.02);
}
/** Faneuil-style market hall: 2 storeys, arched windows, hip-ish roof, cupola + grasshopper vane. front +Z */
function marketHall(K, B) {
  const w = 11, d = 7, H = 6.0;
  K.box("b_red", w, H, d, 0, H / 2, 0, null); K.box("stoneW", w + 0.14, 0.6, d + 0.14, 0, 0.3, 0, "#c4bcae");
  for (const side of [1, -1]) for (let i = 0; i < 5; i++) { const x = -w / 2 + 1.1 + i * 2.2; if (side > 0 && i === 2) { doorway(B, x, 0.6, d / 2, 1, { col: "#3a3a32", w: 1.4, h: 2.3 }); } else sashWin(B, x, 1.1, side * d / 2, 1.0, 1.8, side, { lintel: "#efe9dc" }); sashWin(B, x, 3.8, side * d / 2, 1.0, 1.6, side, { lintel: "#efe9dc" }); }
  for (let i = 0; i < 6; i++) B.box("paint", 0.4, H, 0.22, -w / 2 + i * 2.2, H / 2, d / 2 + 0.05, "#c89a7a", 0, 0, 0, 0.05);
  gableRoof(K, B, w, d, H, 2.4, { col: "#3e4450" });
  B.box("paint", 1.8, 1.4, 1.8, 0, H + 2.9, 0, "#f1ece0", 0, 0, 0, 0.08); B.cyl("paint", 0.7, 0.8, 1.2, 8, 0, H + 4.2, 0, "#f1ece0");
  B.geo("metal", GC("dome", () => new THREE.SphereGeometry(0.8, 12, 8, 0, PI * 2, 0, PI / 2)), 0, H + 4.8, 0, "#c8a050");
  B.box("metal", 0.7, 0.18, 0.12, 0, H + 5.85, 0, "#c8a050", 0, 0, 0, 0.05);
}

// ---------------------------------------------------------------- PRISON (bar front toward +Z, barred door: set(k) 0 shut .. 1 open)
function prison(K, B, parent) {
  const g = new THREE.Group(); g.position.set(SPOT.prisonDoor[0], 0, -5.4); parent.add(g);   // local z = 0 = bar line
  const w = 9, d = 7.5, H = 4.2, Kp = new Kit(), Bp = new Bag();
  Kp.box("stoneW", w, H, 0.6, 0, H / 2, -d + 0.3, "#b0aaa0"); for (const s of [-1, 1]) Kp.box("stoneW", 0.7, H, d, s * (w / 2 - 0.35), H / 2, -d / 2, "#b0aaa0");
  Kp.box("ashlar", w + 0.3, 0.9, 0.9, 0, H + 0.1, -0.1, "#c9c2b4"); Kp.box("stoneW", w, 0.3, d, 0, 0.15, -d / 2, "#8a857c");
  for (const s of [-1, 1]) Kp.box("ashlar", 1.0, H + 0.5, 1.0, s * (w / 2 - 0.3), (H + 0.5) / 2, -0.1, "#c9c2b4");
  Bp.box("matte", w - 1.4, 0.12, d - 1.0, 0, 0.32, -d / 2, "#6d675f");   // cell floor
  // interior: bench, straw, bucket, chain ring, tiny barred back window with a light shaft
  Bp.box("matte", 2.4, 0.16, 0.7, 1.8, 0.75, -d + 1.1, "#7a5a3c"); for (const x of [0.8, 2.8]) Bp.box("matte", 0.14, 0.45, 0.6, x, 0.52, -d + 1.1, "#5f452e");
  for (let i = 0; i < 14; i++) { const R = P.rng(70 + i); Bp.box("matte", 0.5 + R() * 0.4, 0.03, 0.04, -2.2 + R() * 1.6, 0.4, -d + 1.2 + R() * 1.5, "#d8b860", 0, R() * 3, 0, 0.01); }
  Bp.cyl("matte", 0.22, 0.18, 0.4, 10, -3.2, 0.58, -2.5, "#6a5038"); Bp.geo("metal", GC("chainR", () => new THREE.TorusGeometry(0.18, 0.04, 6, 14)), -1, 2.2, -d + 0.62, "#3a3a3e");
  Bp.box("lit", 0.9, 0.7, 0.05, 0, 2.9, -d + 0.62, "#ffe8b8"); for (let i = 0; i < 3; i++) Bp.cyl("metal", 0.03, 0.03, 0.7, 6, -0.3 + i * 0.3, 2.9, -d + 0.66, "#2a2a2e");
  // roof + snow, sign
  at([Kp, Bp], 0, 0, -d / 2, 0, () => gableRoof(Kp, Bp, w + 0.4, d + 0.2, H + 0.4, 1.8, { col: "#4a4e58", gable: "stoneW", gableCol: "#b0aaa0" }));
  // bars (fixed part): x outside the door gap [-1.2, 1.2]
  for (let x = -w / 2 + 0.7; x <= w / 2 - 0.69; x += 0.3) if (Math.abs(x) > 1.25) Bp.cyl("metal", 0.045, 0.045, H - 0.3, 6, x, (H - 0.3) / 2 + 0.3, 0, "#2b2b30");
  for (const y of [0.45, 2.1, H - 0.1]) for (const s of [-1, 1]) Bp.box("metal", w / 2 - 1.9, 0.1, 0.12, s * (1.25 + (w / 2 - 1.9) / 2 + 0.2), y, 0, "#2b2b30", 0, 0, 0, 0.02);
  Kp.build(g); Bp.build(g);
  const door = new THREE.Group(); door.position.set(-1.2, 0, 0.02); g.add(door);   // hinge on the left, swings out (+Z)
  { const Bd = new Bag(); for (let i = 0; i < 8; i++) Bd.cyl("metal", 0.045, 0.045, 3.6, 6, 0.15 + i * 0.3, 2.1, 0, "#2b2b30");
    for (const y of [0.45, 2.1, 3.85]) Bd.box("metal", 2.4, 0.12, 0.14, 1.2, y, 0, "#2b2b30", 0, 0, 0, 0.02);
    Bd.box("metal", 0.25, 0.35, 0.2, 2.25, 2.1, 0.05, "#4a4038", 0, 0, 0, 0.03); Bd.geo("metal", GC("keyring", () => new THREE.TorusGeometry(0.12, 0.03, 6, 12)), 2.3, 1.85, 0.16, "#c8a050");
    Bd.build(door); }
  door.userData.set = (k) => { door.rotation.y = -cl(k) * 1.9; };
  door.userData.set(0);
  const sg = signMesh("DEBTORS' PRISON", 5.2, 0.8, { bg: "#e6dcc6", fg: "#3a2a20" }); sg.position.set(0, H + 0.15, 0.4); g.add(sg);
  P.shadowAll(g); return door;
}

// ---------------------------------------------------------------- SAWMILL (logs, water wheel, sawdust heaps, FREE sign)
function sawmill(K, B, parent) {
  const mx = -60, mz = 6.8;   // mill house centre (creek runs along z ~1.7 in front of it)
  at([K, B], mx, 0, mz, PI, () => {   // front (big door) faces -Z = toward the creek
    const w = 9, d = 6.4, H = 4.0;
    K.box("wood", w, H, d, 0, H / 2, 0, "#a3825e"); K.box("stoneW", w + 0.2, 0.7, d + 0.2, 0, 0.35, 0, "#9a948a");
    for (let i = 0; i < 6; i++) K.box("woodT", 0.22, H, 0.22, -w / 2 + i * w / 5, H / 2, d / 2 + 0.05, "#6e5236");
    B.box("matte", 3.2, 2.8, 0.1, 1.6, 1.4 + 0.7, d / 2 + 0.01, "#1c1611");   // open door (dark inside) + saw blade
    B.geo("metal", GC("blade", () => new THREE.CylinderGeometry(0.9, 0.9, 0.04, 28)), 1.6, 1.9, d / 2 - 0.6, "#c8ccd2", PI / 2, 0, 0);
    B.box("matte", 2.6, 0.18, 1.0, 1.6, 1.1, d / 2 - 0.4, "#8a6a48");
    sashWin(B, -2.6, 1.6, d / 2, 0.8, 1.0, 1, { lintel: null, trim: "#e8dcc0" });
    gableRoof(K, B, w, d, H, 2.1, { col: "#5b4a40", gable: "wood", gableCol: "#a3825e" });
    K.box("b_red", 0.8, 3.4, 0.8, -3.4, H + 1.4, -1.2, null); B.box("snow", 0.9, 0.14, 0.9, -3.4, H + 3.15, -1.2, "#f5f8fd", 0, 0, 0, 0.05);
  });
  // FREE sign stuck in the golden sawdust heap (SPOT.sawPile)
  const [sx, sz] = SPOT.sawPile, R = P.rng(81);
  for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = i ? 0.8 + R() * 1.4 : 0, s = i ? 0.9 + R() * 0.6 : 1.9;
    B.geo("dust", lumpGeo(i % 5, 2), sx + Math.cos(a) * r, 0, sz + Math.sin(a) * r, P.tint("#d9a441", R, 0.1, 0.05), 0, R() * 6, 0, s, s * 0.62, s); }
  B.geo("dust", lumpGeo(2, 2), -58, 0, 11.5, "#d2a046", 0, 1, 0, 1.3, 0.7, 1.1);
  B.box("matte", 0.12, 2.2, 0.12, sx + 0.6, 1.1, sz + 0.9, "#6e5236");
  const fr = signMesh("FREE", 1.5, 0.75, { bg: "#f2e6c8", fg: "#b2281e", border: "#6e5236", font: "Georgia, serif" }); fr.position.set(sx + 0.6, 2.0, sz + 0.98); fr.rotation.y = 0.25; parent.add(fr);
  // log pile + cut planks + sawhorse + barrow
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { const x = -50.5, y = 0.42 + row * 0.72, z = 9.5 + (i + row * 0.5) * 0.82;
    B.geo("matte", GC("log", () => new THREE.CylinderGeometry(0.4, 0.42, 4.2, 12)), x, y, z, P.tint("#6f5238", R, 0.12), 0, 0, PI / 2);
    for (const s of [-1, 1]) B.geo("matte", GC("logend", () => new THREE.CylinderGeometry(0.36, 0.36, 0.04, 12)), x + s * 2.11, y, z, "#d8b98a", 0, 0, PI / 2); }
  B.box("snow", 4.0, 0.25, 2.6, -50.5, 2.65, 10.9, "#f5f8fd", 0, 0, 0, 0.12);
  for (let i = 0; i < 6; i++) B.box("matte", 3.2, 0.12, 0.38, -63.2, 0.08 + i * 0.13, 12.6 + (i % 2) * 0.05, P.tint("#d4b080", R, 0.08), 0, 0.02 * i, 0, 0.02);
  for (const s of [-1, 1]) B.box("matte", 0.12, 0.9, 0.12, -55 + s * 0.6, 0.45, 13.2, "#6e5236", 0, 0, s * 0.25, 0.03);
  B.geo("matte", GC("log2", () => new THREE.CylinderGeometry(0.3, 0.3, 2.4, 10)), -55, 1.0, 13.2, "#7a5a3c", 0, 0, PI / 2);
  // water wheel (animate(t): turns with the creek)
  const wheel = new THREE.Group(); wheel.position.set(-61.4, 1.55, 2.35); parent.add(wheel);
  { const Bw = new Bag(), Rw = 2.1;
    for (const z of [-0.38, 0.38]) Bw.geo("matte", GC("wrim", () => new THREE.TorusGeometry(2.1, 0.09, 6, 32)), 0, 0, z, "#6e5236");
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; for (const z of [-0.38, 0.38]) Bw.box("matte", 0.12, Rw * 2, 0.1, 0, 0, z, "#7a5a3c", 0, 0, a, 0.03); }
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; Bw.box("matte", 0.06, 0.55, 0.9, Math.cos(a) * (Rw - 0.15), Math.sin(a) * (Rw - 0.15), 0, P.tint("#8a6a48", R, 0.1), 0, 0, a, 0.02); }
    Bw.cyl("metal", 0.14, 0.14, 1.6, 10, 0, 0, 0.5, "#3a3a3e", PI / 2, 0, 0); Bw.build(wheel); P.shadowAll(wheel); }
  wheel.userData.animate = (t) => { wheel.rotation.z = -t * 0.9; };
  // flume (wooden trough) feeding the wheel from upstream
  B.box("matte", 0.9, 0.3, 4.6, -61.4, 3.75, 4.6, "#7a5a3c", 0.35, 0, 0, 0.05);
  for (const z of [3.5, 5.8]) B.box("matte", 0.16, 3.6, 0.16, -61.4, 1.8, z, "#5e452e", 0, 0, 0, 0.04);
  return wheel;
}

// ---------------------------------------------------------------- FROZEN POND (ice sheet with a cutting grid: setGrid(k) 0..1 along +X)
const GRID = { x0: -53, x1: -33, z0: 29, z1: 46.5, s: 1.75 };
function pondBuild(B, parent) {
  const g = new THREE.Group(); g.name = "pond"; parent.add(g);
  const geo = new THREE.CylinderGeometry(1, 1, 1, 96, 1); geo.translate(0, -0.5, 0);
  const U = { uGrid: { value: GRID.x0 - 1 }, uR: { value: new THREE.Vector4(GRID.x0, GRID.x1, GRID.z0, GRID.z1) }, uS: { value: GRID.s } };
  const mat = new THREE.MeshPhysicalMaterial({ color: "#d8f0fa", roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, emissive: C("#2f7896"), emissiveIntensity: 0.22, envMapIntensity: 1.2 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vPW; uniform float uGrid, uS; uniform vec4 uR;
float ph(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ph(i), ph(i+vec2(1,0)), f.x), mix(ph(i+vec2(0,1)), ph(i+vec2(1,1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vPW.xz; float n = pn(p*0.35)*0.6 + pn(p*1.3)*0.3 + pn(p*5.0)*0.1;
    vec3 deep = vec3(0.32, 0.62, 0.78), clear = vec3(0.70, 0.88, 0.96), frost = vec3(0.93, 0.97, 1.0);
    vec3 c = mix(deep, clear, smoothstep(0.3, 0.75, n)); c = mix(c, frost, smoothstep(0.62, 0.9, pn(p*0.8 + 7.0)) * 0.7);
    float cr = abs(pn(p*0.9 + 3.1) - 0.5); c = mix(c, vec3(1.0), (1.0 - smoothstep(0.0, 0.025, cr)) * 0.55);
    float sk = abs(sin(p.x*0.7 + sin(p.y*0.4)*2.0)); c = mix(c, frost, (1.0 - smoothstep(0.0, 0.04, sk)) * 0.25 * step(0.5, pn(p*0.2)));
    float bub = step(0.985, ph(floor(p*6.0))); c = mix(c, vec3(0.95), bub*0.4);
    if (vPW.y > -0.2) {
      float inR = step(uR.x, p.x) * step(p.x, uR.y) * step(uR.z, p.y) * step(p.y, uR.w);
      vec2 q = (p - uR.xz) / uS; vec2 fq = abs(fract(q + 0.5) - 0.5) * uS; float dl = min(fq.x, fq.y);
      float ln = (1.0 - smoothstep(0.035, 0.075, dl)) * inR * step(p.x, uGrid);
      float edge = (1.0 - smoothstep(0.075, 0.16, dl)) * inR * step(p.x, uGrid);
      c = mix(c, vec3(0.97, 0.99, 1.0), edge * 0.6); c = mix(c, vec3(0.10, 0.26, 0.38), ln);
      float head = (1.0 - smoothstep(0.0, 0.5, abs(p.x - uGrid))) * inR; c = mix(c, vec3(1.0), head * 0.7);
    }
    diffuseColor.rgb = c; }`); };
  mat.customProgramCacheKey = () => "icePond";
  const ice = new THREE.Mesh(geo, mat); ice.scale.set(POND.rx * 0.985, 0.25, POND.rz * 0.985); ice.position.set(POND.x, POND.ice, POND.z); ice.receiveShadow = true; g.add(ice);
  g.userData.setGrid = (k) => { U.uGrid.value = lerp(GRID.x0 - 0.6, GRID.x1 + 0.6, cl(k)); };
  g.userData.ice = ice; g.userData.grid = GRID;
  // snow heaps on the rim, firs, sledge with blocks, saw + pole (props only on the bank)
  const R = P.rng(55);
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, k = 1.06 + R() * 0.12, x = POND.x + Math.cos(a) * POND.rx * k, z = POND.z + Math.sin(a) * POND.rz * k; snowHeap(B, x, terrainH(x, z) - 0.1, z, 0.8 + R() * 1.3, R); }
  { const sx = -29.6, sz = 48.5, sg = new Bag(); at([sg], sx, terrainH(sx, sz), sz, 0.5, () => {
      for (const s of [-1, 1]) { sg.box("matte", 0.12, 0.12, 3.0, s * 0.55, 0.1, 0, "#6e5236", 0, 0, 0, 0.04); sg.geo("matte", GC("runner", () => new THREE.TorusGeometry(0.3, 0.06, 6, 10, PI / 2)), s * 0.55, 0.36, 1.5, "#6e5236", 0, PI / 2, 0);
        for (const z of [-1, 0, 1]) sg.box("matte", 0.1, 0.4, 0.1, s * 0.55, 0.35, z, "#5e452e", 0, 0, 0, 0.03); }
      for (let i = 0; i < 7; i++) sg.box("matte", 1.4, 0.08, 0.36, 0, 0.58, -1.2 + i * 0.4, P.tint("#9a7650", R, 0.1), 0, 0, 0, 0.02);
      for (const [x, z, s] of [[-0.3, -0.6, 0.62], [0.32, -0.55, 0.58], [0, 0.35, 0.66]]) sg.box("ice", s, s, s, x, 0.62 + s / 2, z, "#cfeefa", 0, R() * 0.3, 0, 0.06);
      sg.rod("matte", [0, 0.6, 1.4], [0.2, 0.9, 2.6], 0.04, "#b08a50"); });
    sg.build(g); }
  { const tx = -31.5, tz = 33; B.box("matte", 0.1, 2.6, 0.1, tx, 1.0, tz, "#6e5236", 0.3, 0, 0.25, 0.03);   // ice saw stuck in a snow heap
    B.box("metal", 0.05, 1.5, 0.3, tx + 0.2, 0.8, tz + 0.3, "#b8bcc4", 0.3, 0, 0.25, 0.02); }
  P.shadowAll(g); ice.castShadow = false;
  return g;
}

// ---------------------------------------------------------------- HERO DOCK (plank deck y 0, posts in the water, walkway to the left bank)
function heroDock(K, B) {
  const R = P.rng(31), { x0, x1, z0, z1 } = DECK, pw = 0.44, th = 0.16;
  // planks run along X, staggered joints, colour jitter, nail heads
  for (let z = z0 + pw / 2, r = 0; z < z1; z += pw, r++) { let x = x0; const off = (r % 3) * 1.4;
    for (let k = 0; x < x1 - 0.01; k++) { const L = Math.min(x1 - x, (k === 0 ? 2.2 + off : 4.2) + R.s(0.4)), c = P.tint("#a88462", R, 0.12, 0.03);
      B.geo("plank", P.rbox(L - 0.05, th, pw - 0.05, 0.035), x + L / 2, -th / 2, z, c, 0, 0, R.s(0.004));
      for (const e of [0.18, L - 0.18]) for (const s of [-1, 1]) B.box("metal", 0.035, 0.012, 0.035, x + e, 0.002, z + s * 0.1, "#4a4642", 0, 0, 0, 0.01);
      x += L; } }
  for (let z = DECK.wz0 + pw / 2; z < DECK.wz1; z += pw) B.geo("plank", P.rbox(x0 - DECK.wx0, th, pw - 0.05, 0.035), (x0 + DECK.wx0) / 2, -th / 2, z, P.tint("#a98058", R, 0.1), 0, 0, 0);
  // stringers + posts (cylinders down into the channel bed)
  for (const z of [z0 + 0.3, (z0 + z1) / 2, z1 - 0.3]) B.box("matte", x1 - x0, 0.3, 0.3, (x0 + x1) / 2, -0.33, z, "#6e5236", 0, 0, 0, 0.05);
  for (let x = x0 + 0.25; x <= x1; x += 2.45) for (const z of [z0 + 0.25, (z0 + z1) / 2, z1 - 0.25]) {
    B.cyl("matte", 0.22, 0.24, 3.3, 10, x, -1.83, z, P.tint("#6a4c32", R, 0.1)); }
  for (const z of [DECK.wz0 + 0.2, DECK.wz1 - 0.2]) for (let x = DECK.wx0 + 0.8; x < x0; x += 2.2) B.cyl("matte", 0.18, 0.2, 2.6, 10, x, -1.2, z, "#6a4c32");
  // corner bollards + rope coil, lantern post, barrels/crates at the back corners (stage centre stays clear)
  for (const [x, z] of [[x0 + 0.35, z1 - 0.35], [x1 - 0.35, z1 - 0.35], [x1 - 0.35, z0 + 0.35], [x0 + 0.35, z0 + 0.35]]) { B.cyl("matte", 0.2, 0.22, 0.9, 10, x, 0.45, z, "#5e452e"); B.cyl("matte", 0.24, 0.2, 0.1, 10, x, 0.92, z, "#4e3a26"); }
  B.geo("matte", GC("coil", () => new THREE.TorusGeometry(0.32, 0.09, 6, 18)), x1 - 1.1, 0.09, z1 - 0.6, "#c9b07a", PI / 2, 0, 0);
  B.geo("matte", GC("coil", () => new THREE.TorusGeometry(0.32, 0.09, 6, 18)), x1 - 1.1, 0.2, z1 - 0.6, "#bba06a", PI / 2, 0, 0.3);
  B.cyl("matte", 0.07, 0.08, 2.6, 8, x0 + 0.4, 1.3, z0 + 1.4, "#3a3028"); B.box("lit", 0.32, 0.42, 0.32, x0 + 0.4, 2.75, z0 + 1.4, "#ffe0a0", 0, 0, 0, 0.05); B.box("metal", 0.42, 0.08, 0.42, x0 + 0.4, 3.0, z0 + 1.4, "#2a2a2e", 0, 0, 0, 0.03);
  barrel(B, x1 - 0.8, 0, z0 + 0.9, R); barrel(B, x1 - 1.6, 0, z0 + 0.7, R); barrel(B, x1 - 1.2, 0.85, z0 + 0.8, R, 0.95);
  crate(B, x0 + 1.4, 0, z0 + 0.7, R, 0.85); crate(B, x0 + 2.3, 0, z0 + 0.65, R, 0.7, "#c09060"); crate(B, x0 + 1.5, 0.85, z0 + 0.75, R, 0.6);
  // ladder at the front edge into the water
  for (const s of [-1, 1]) B.box("matte", 0.1, 2.2, 0.1, 4.6 + s * 0.3, -0.7, z1 + 0.06, "#5e452e", 0, 0, 0, 0.03);
  for (let i = 0; i < 4; i++) B.box("matte", 0.65, 0.07, 0.08, 4.6, -1.5 + i * 0.5, z1 + 0.06, "#6e5236", 0, 0, 0, 0.02);
}

// ---------------------------------------------------------------- TROPICAL BUILDINGS
/** stucco/clapboard house with tile roof, louvred shutters, optional veranda / balcony / arcade. front +Z */
function warmHouse(K, B, { w = 6, d = 5, floors = 1, wall = "#e9b8a0", roof = "#b5532f", shut = "#3f7a5a", trim = "#f4efe4", veranda = false, balcony = false, arcade = false, iron = "#1f2226", parapet = false, R, door = "#5a3a22" }) {
  const fh = 2.6, H = 0.4 + floors * fh;
  B.box("matte", w, H, d, 0, H / 2, 0, wall, 0, 0, 0, 0.08); B.box("matte", w + 0.1, 0.4, d + 0.1, 0, 0.2, 0, P.tint(wall, R, 0.25, 0.02).multiplyScalar(0.82), 0, 0, 0, 0.05);
  for (let f = 0; f < floors; f++) for (let b = 0, n = Math.max(2, Math.round(w / 2)); b < n; b++) {
    const x = -w / 2 + (w / n) * (b + 0.5), y0 = 0.4 + f * fh;
    if (f === 0 && b === Math.floor(n / 2)) { if (!arcade) doorway(B, x, 0.4, d / 2, 1, { col: door, trim, fan: false, w: 1.0, h: 2.0 }); continue; }
    if (arcade && f === 0) continue;
    sashWin(B, x, y0 + 0.6, d / 2, 0.8, 1.4, 1, { trim, shut, lintel: null, lit: false });
  }
  if (arcade) { const n = Math.max(3, Math.round(w / 1.8)); B.box("matte", w, 0.5, 1.6, 0, fh + 0.15, d / 2 + 0.8, wall, 0, 0, 0, 0.06);
    for (let i = 0; i <= n; i++) B.box("matte", 0.36, fh - 0.1, 0.36, -w / 2 + 0.18 + (w - 0.36) * i / n, (fh - 0.1) / 2 + 0.05, d / 2 + 1.4, P.tint(trim, R, 0.04), 0, 0, 0, 0.06);
    for (let i = 0; i < n; i++) B.geo("matte", GC("arch", () => new THREE.TorusGeometry(0.62, 0.14, 6, 14, PI)), -w / 2 + (w / n) * (i + 0.5), fh - 0.75, d / 2 + 1.42, trim);
    for (let i = 0; i < n; i++) B.box("glass", 0.9, 1.8, 0.05, -w / 2 + (w / n) * (i + 0.5), 1.3, d / 2 + 0.01, "#3a2a22", 0, 0, 0, 0.01); }
  if (veranda) { B.box("matte", w + 0.4, 0.16, 1.7, 0, 0.5, d / 2 + 0.85, "#9a7650", 0, 0, 0, 0.04);
    for (let i = 0; i <= 4; i++) B.box("paint", 0.14, fh - 0.4, 0.14, -w / 2 + w * i / 4, 0.5 + (fh - 0.4) / 2, d / 2 + 1.6, trim, 0, 0, 0, 0.03);
    B.box("paint", w + 0.4, 0.1, 0.06, 0, 1.3, d / 2 + 1.65, trim, 0, 0, 0, 0.02);
    for (let i = 0; i < w * 3; i++) B.box("paint", 0.05, 0.7, 0.05, -w / 2 + 0.15 + i / 3, 0.95, d / 2 + 1.65, trim, 0, 0, 0, 0.01);
    B.box("matte", w + 0.7, 0.12, 2.1, 0, fh + 0.1, d / 2 + 0.95, roof, -0.18, 0, 0, 0.04); }
  if (balcony && floors > 1) { const y = 0.4 + fh; B.box("matte", w + 0.1, 0.12, 1.1, 0, y, d / 2 + 0.55, "#6a5040", 0, 0, 0, 0.03);
    B.box("metal", w + 0.1, 0.06, 0.06, 0, y + 0.95, d / 2 + 1.07, iron, 0, 0, 0, 0.015);
    for (let i = 0; i <= w * 5; i++) B.box("metal", 0.03, 0.9, 0.03, -w / 2 + i / 5, y + 0.5, d / 2 + 1.07, iron, 0, 0, 0, 0.008);
    for (let i = 0; i <= Math.round(w / 1.6); i++) B.box("metal", 0.08, fh, 0.08, -w / 2 + i * 1.6 * w / (Math.round(w / 1.6) * 1.6), y + fh / 2, d / 2 + 1.07, iron, 0, 0, 0, 0.02);
    for (let i = 0; i < w * 2.5; i++) B.geo("metal", GC("curl", () => new THREE.TorusGeometry(0.12, 0.02, 4, 10)), -w / 2 + 0.2 + i / 2.5, y + 0.45, d / 2 + 1.07, iron);
    B.box("matte", w + 0.3, 0.1, 1.3, 0, y + fh + 0.05, d / 2 + 0.6, iron, 0, 0, 0, 0.02); }
  if (parapet) { B.box("matte", w + 0.2, 0.9, 0.3, 0, H + 0.45, d / 2 - 0.1, wall, 0, 0, 0, 0.05); B.box("paint", w + 0.35, 0.16, 0.42, 0, H + 0.95, d / 2 - 0.1, trim, 0, 0, 0, 0.04);
    K.box("shingle", w, 0.2, d - 0.3, 0, H + 0.1, -0.1, "#6a5a50"); return H + 1; }
  // hip-ish roof: gable + low hips (tile)
  const ph = Math.min(w, d) * 0.32; return gableRoof(K, B, w, d, H, ph, { col: roof, snow: false, gable: "b_paint", gableCol: wall });
}
/** ICE HOUSE for a port: thick walls, double doors (setOpen 0..1) revealing ice blocks packed in sawdust. front +Z */
function iceHouse(K, B, parent, x, z, ry, st) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const Kh = new Kit(), Bh = new Bag(), w = 5.6, d = 4.8, H = 3.6, dw = 2.4, dh = 2.5, R = P.rng(st.seed);
  const wall = (k, ww, hh, x0, y0, z0) => st.brick ? Kh.box(st.brick, ww, hh, 0.5, x0, y0, z0, null) : Bh.box("matte", ww, hh, 0.5, x0, y0, z0, st.wall, 0, 0, 0, 0.05);
  wall(0, w, H, 0, H / 2, -d / 2 + 0.25); for (const s of [-1, 1]) { if (st.brick) Kh.box(st.brick, 0.5, H, d, s * (w / 2 - 0.25), H / 2, 0, null); else Bh.box("matte", 0.5, H, d, s * (w / 2 - 0.25), H / 2, 0, st.wall, 0, 0, 0, 0.05); }
  for (const s of [-1, 1]) wall(0, (w - dw) / 2, H, s * (dw / 2 + (w - dw) / 4), H / 2, d / 2 - 0.25);
  wall(0, dw, H - dh, 0, dh + (H - dh) / 2, d / 2 - 0.25);
  Bh.box("matte", w - 1, 0.1, d - 1, 0, 0.05, 0, "#4a3a2a"); Bh.box("matte", w - 1, 0.1, d - 0.9, 0, H - 0.05, 0, "#2a2018");   // floor + dark ceiling
  for (const s of [-1, 1]) Bh.box("paint", 0.22, dh + 0.2, 0.6, s * (dw / 2 + 0.11), dh / 2, d / 2 - 0.2, st.trim, 0, 0, 0, 0.04);
  Bh.box("paint", dw + 0.6, 0.3, 0.62, 0, dh + 0.1, d / 2 - 0.2, st.trim, 0, 0, 0, 0.04);
  // ice blocks in golden sawdust
  for (let yi = 0; yi < 3; yi++) for (let xi = 0; xi < 3; xi++) for (let zi = 0; zi < 2; zi++) { const s = 0.72;
    Bh.box("ice", s, s, s, -0.95 + xi * 0.95 + R.s(0.04), 0.5 + yi * 0.86, 0.15 + zi * 0.95, P.tint("#d4f0fb", R, 0.05), 0, R.s(0.05), 0, 0.07); }
  Bh.box("lit", w - 1.2, 0.05, 0.3, 0, H - 0.15, 0.3, "#fff4dc", 0, 0, 0, 0.02);   // skylight strip: the open interior is not a black hole
  for (let i = 0; i < 9; i++) Bh.geo("dust", lumpGeo(i % 5, 2), R.s(1.6), 0.1 + R() * 0.25, R.s(1.2) - 0.2, "#d4a040", 0, R() * 6, 0, 0.8, 0.35, 0.6);
  Bh.geo("dust", lumpGeo(3, 2), 0, 2.85, -0.4, "#d8a845", 0, 0, 0, 1.6, 0.35, 1.2);
  // roof
  at([Kh, Bh], 0, 0, 0, 0, () => gableRoof(Kh, Bh, w, d, H, 1.5, { col: st.roof, snow: false, gable: st.brick || "b_paint", gableCol: st.brick ? null : st.wall }));
  const sg = signMesh("ICE", 1.6, 0.62, { bg: "#eaf6fb", fg: "#1f6f9a", border: st.trimDark || "#3a4a5a" }); sg.position.set(0, dh + 0.68, d / 2 + 0.02); g.add(sg);
  Kh.build(g); Bh.build(g);
  const doors = [-1, 1].map((s) => { const hg = new THREE.Group(); hg.position.set(s * dw / 2, 0, d / 2 + 0.03); g.add(hg);
    const Bd = new Bag(); for (let i = 0; i < 4; i++) Bd.box("matte", 0.28, dh - 0.05, 0.1, -s * (0.16 + i * 0.29), dh / 2, 0, P.tint(st.door, R, 0.1), 0, 0, 0, 0.02);
    for (const y of [0.45, dh - 0.45]) Bd.box("matte", 1.15, 0.16, 0.08, -s * 0.6, y, 0.07, P.tint(st.door, R, 0.15).multiplyScalar(0.8), 0, 0, 0, 0.02);
    Bd.box("matte", 1.3, 0.12, 0.08, -s * 0.6, dh / 2, 0.08, P.tint(st.door, R, 0.15).multiplyScalar(0.8), 0, 0, s * 0.95, 0.02);
    Bd.box("metal", 0.06, 0.3, 0.06, -s * 1.08, dh / 2, 0.12, "#2a2a2e", 0, 0, 0, 0.02); Bd.build(hg); return hg; });
  g.userData.setOpen = (k) => { k = Math.max(0, k); doors[0].rotation.y = -k * 1.95; doors[1].rotation.y = k * 1.95; };
  g.userData.setOpen(0); g.userData.city = st.name; P.shadowAll(g);
  return g;
}

// ---------------------------------------------------------------- SHIPS
function hullGeo(L, Bm, D, cols) {
  const N = 28, M = 14, pos = [], col = [], idx = [], c = new THREE.Color();
  const ring = (s) => { const taper = s > 0.6 ? Math.pow(Math.cos(((s - 0.6) / 0.4) * PI / 2), 0.75) : s < 0.06 ? 0.86 + 0.14 * sm(0, 0.06, s) : 1;
    return { hw: (Bm / 2) * Math.max(0.03, taper), top: 0.95 + 0.55 * (2 * s - 1) ** 2 + (s > 0.92 ? (s - 0.92) * 4 : 0), dep: D * (s > 0.7 ? 1 - 0.55 * (s - 0.7) / 0.3 : s < 0.08 ? 0.72 + 0.28 * s / 0.08 : 1), z: -L / 2 + s * L }; };
  for (let i = 0; i <= N; i++) { const r = ring(i / N);
    for (let j = 0; j <= M; j++) { const a = (j / M) * PI, x = r.hw * Math.cos(a) * (1 + 0.05 * Math.sin(a)), y = lerp(r.top, -r.dep, Math.pow(Math.sin(a), 0.65));
      pos.push(x, y, r.z); c.set(y < -0.12 ? cols.bottom : y < 0.06 ? "#1e1c1a" : y > r.top - 0.32 ? cols.band : cols.side); col.push(c.r, c.g, c.b);
      if (i < N && j < M) { const a0 = i * (M + 1) + j; idx.push(a0, a0 + 1, a0 + M + 1, a0 + 1, a0 + M + 2, a0 + M + 1); } } }
  const ci = pos.length / 3, r0 = ring(0); pos.push(0, (r0.top - r0.dep) / 2, r0.z); c.set(cols.side); col.push(c.r, c.g, c.b);   // transom cap
  for (let j = 0; j < M; j++) idx.push(ci, j + 1, j);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
  return { g, ring };
}
/** two-masted brig. bow = +Z. userData.animate(t, sailK): sails billow (0 slack .. 1 full), flag waves. furled = no sails set */
function brig({ L = 11, Bm = 3.0, D = 1.05, seed = 1, cols = { bottom: "#8a4a2c", side: "#22211f", band: "#d8a640" }, flag = "us", furled = false, sailCol = "#efe6d2" } = {}) {
  const g = new THREE.Group(), R = P.rng(seed), Bs = new Bag(), Kd = new Kit();
  const { g: hg, ring } = hullGeo(L, Bm, D, cols); Bs.add("gloss", hg, new THREE.Matrix4(), null);
  // deck (planks), rails, gunport squares on the yellow band
  for (let i = 0; i < 26; i++) { const s = 0.04 + (i / 26) * 0.86, r = ring(s), w = r.hw * 1.9; if (w < 0.3) continue; Kd.box("woodT", w, 0.06, L * 0.86 / 26 + 0.01, 0, r.top - 0.18, r.z, P.tint("#c49a68", R, 0.06)); }
  for (const s of [-1, 1]) for (let i = 1; i < 26; i++) { const a = ring(i / 27), b = ring((i + 1) / 27); Bs.rod("paint", [s * a.hw * 0.97, a.top + 0.12, a.z], [s * b.hw * 0.97, b.top + 0.12, b.z], 0.05, "#3a2a1e"); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const r = ring(0.22 + i * 0.1); Bs.box("paint", 0.04, 0.2, 0.26, s * (r.hw + 0.01), r.top - 0.17, r.z, "#1c1a18", 0, 0, 0, 0.01); }
  // deck furniture: hatch, wheel, cabin, barrels, ship's boat
  Bs.box("matte", 1.1, 0.35, 1.4, 0, ring(0.5).top - 0.02, 0.3, "#6e5236", 0, 0, 0, 0.05); Bs.box("matte", 1.5, 0.7, 1.6, 0, ring(0.12).top + 0.15, -L / 2 + 1.5, "#8a6a48", 0, 0, 0, 0.06);
  Bs.geo("matte", GC("swheel", () => new THREE.TorusGeometry(0.32, 0.04, 6, 16)), 0, ring(0.06).top + 0.65, -L / 2 + 0.6, "#6e5236");
  for (let i = 0; i < 3; i++) barrel(Bs, -0.7 + i * 0.5, ring(0.62).top - 0.15, L * 0.12, R, 0.6);
  // masts, yards, sails
  const masts = [{ z: L * 0.2, h: 10.2 }, { z: -L * 0.12, h: 11.2 }], sails = [];
  const sailMat = new THREE.MeshStandardMaterial({ color: sailCol, roughness: 0.9, side: THREE.DoubleSide });
  for (const m of masts) { const y0 = ring(0.5).top - 0.15;
    Bs.cyl("matte", 0.13, 0.18, m.h, 10, 0, y0 + m.h / 2, m.z, "#7a5a3c"); Bs.box("matte", 0.9, 0.14, 0.9, 0, y0 + m.h * 0.62, m.z, "#5e452e", 0, 0, 0, 0.04);
    const ys = [3.3, 6.0, 8.4].map((v) => y0 + v * m.h / 10.2), ws = [5.0, 4.0, 2.9];
    ys.forEach((y, k) => { Bs.cyl("matte", 0.07, 0.07, ws[k] + 0.4, 8, 0, y, m.z + 0.2, "#5e452e", 0, 0, PI / 2);
      const bot = k === 0 ? y0 + 1.1 : ys[k - 1] + 0.1, sw = ws[k] * 0.94, sh = y - bot - 0.05;
      if (furled) { Bs.cyl("cloth", 0.17, 0.17, sw * 0.9, 8, 0, y - 0.16, m.z + 0.22, "#e6dcc6", 0, 0, PI / 2); return; }
      const geo = new THREE.PlaneGeometry(sw, sh, 8, 6), base = Float32Array.from(geo.attributes.position.array), me = new THREE.Mesh(geo, sailMat);
      me.position.set(0, y - sh / 2 - 0.05, m.z + 0.28); me.castShadow = true; me.receiveShadow = true; g.add(me); sails.push({ me, base, sw, sh, ph: R() * 6 }); });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = ring(0.5 + (m.z / L)); Bs.rod("matte", [s * r.hw, y0 + 0.2, m.z - 0.9 + i * 0.6], [s * 0.12, y0 + m.h * 0.6, m.z], 0.022, "#2e2620", 5); } }
  // bowsprit + stays + jib (triangles)
  const bw = ring(0.98); Bs.rod("matte", [0, bw.top - 0.1, L / 2 - 0.4], [0, bw.top + 1.4, L / 2 + 3.2], 0.1, "#7a5a3c", 8);
  const fm = masts[0], mm = masts[1], y0 = ring(0.5).top - 0.15;
  Bs.rod("matte", [0, y0 + fm.h * 0.95, fm.z], [0, bw.top + 1.35, L / 2 + 3.1], 0.025, "#2e2620", 5); Bs.rod("matte", [0, y0 + mm.h * 0.95, mm.z], [0, y0 + fm.h * 0.96, fm.z], 0.025, "#2e2620", 5);
  for (const s of [-1, 1]) Bs.rod("matte", [0, y0 + mm.h * 0.9, mm.z], [s * 1.0, ring(0.05).top + 0.1, -L / 2 + 0.4], 0.022, "#2e2620", 5);
  if (!furled) { const jib = new THREE.BufferGeometry(); const a = [0, y0 + fm.h * 0.9, fm.z + 0.15], b = [0, bw.top + 1.3, L / 2 + 2.9], cc = [0, bw.top + 0.6, fm.z + 1.4];
    jib.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...cc], 3)); jib.computeVertexNormals(); const jm = new THREE.Mesh(jib, sailMat); jm.castShadow = true; g.add(jm);
    // spanker (gaff sail aft of the main mast)
    const sp = new THREE.PlaneGeometry(3.2, 4.2, 6, 5); sp.rotateY(PI / 2); const spb = Float32Array.from(sp.attributes.position.array); const spm = new THREE.Mesh(sp, sailMat);
    spm.position.set(0, y0 + 3.2, mm.z - 1.9); spm.castShadow = true; g.add(spm); sails.push({ me: spm, base: spb, sw: 3.2, sh: 4.2, ph: 1, gaff: true });
    Bs.rod("matte", [0, y0 + 5.4, mm.z - 0.1], [0, y0 + 5.0, mm.z - 3.6], 0.06, "#5e452e", 6); Bs.rod("matte", [0, y0 + 1.1, mm.z - 0.1], [0, y0 + 1.1, mm.z - 3.6], 0.06, "#5e452e", 6); }
  Bs.build(g); Kd.build(g);
  const fl = makeFlag(flag, 1.3, 0.8); fl.position.set(0, ring(0.02).top + 1.4, -L / 2 - 0.05); fl.rotation.y = -PI / 2; g.add(fl);
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 6), P.M("#5e452e")); pole.position.set(0, ring(0.02).top + 0.8, -L / 2 - 0.05); g.add(pole); }
  const pen = makeFlag(flag === "us" ? "us" : flag, 0.9, 0.3); pen.position.set(0, y0 + mm.h + 0.05, mm.z); pen.rotation.y = -PI / 2; g.add(pen);
  g.userData.animate = (t, k = 0.6) => {
    for (const s of sails) { const pa = s.me.geometry.attributes.position;
      for (let i = 0; i < pa.count; i++) { const bx = s.base[i * 3], by = s.base[i * 3 + 1], bz = s.base[i * 3 + 2];
        const u = s.gaff ? (bz / s.sw + 0.5) : (bx / s.sw + 0.5), v = by / s.sh + 0.5;
        const bul = (0.12 + 0.75 * k) * (1 - (2 * u - 1) ** 2) * (0.45 + 0.55 * Math.sin(PI * v)) + 0.04 * Math.sin(t * 5.2 + u * 6 + v * 3 + s.ph) * (0.4 + k);
        if (s.gaff) pa.setXYZ(i, bul * 0.7, by, bz); else pa.setXYZ(i, bx, by, bz + bul); }
      pa.needsUpdate = true; s.me.geometry.computeVertexNormals(); }
    fl.userData.animate(t); pen.userData.animate(t * 1.3);
  };
  P.shadowAll(g); g.userData.L = L; return g;
}
function rowboat(col = "#3f6a8a", seed = 3, mast = false) {
  const g = new THREE.Group(), Bs = new Bag(), { g: hg } = hullGeo(2.6, 1.0, 0.35, { bottom: "#7a4a30", side: col, band: "#efe6d2" }); Bs.add("gloss", hg, new THREE.Matrix4().makeScale(1, 0.55, 1), null);
  Bs.box("matte", 0.9, 0.06, 0.25, 0, 0.42, 0.2, "#8a6a48", 0, 0, 0, 0.02); Bs.box("matte", 0.9, 0.06, 0.25, 0, 0.42, -0.6, "#8a6a48", 0, 0, 0, 0.02);
  const oars = new THREE.Group(); const Bo = new Bag(); for (const s of [-1, 1]) { Bo.rod("matte", [0, 0, 0], [s * 1.5, -0.35, 0], 0.03, "#c9a274"); Bo.box("matte", 0.4, 0.03, 0.14, s * 1.55, -0.38, 0, "#c9a274", 0, 0, s * 0.25, 0.01); }
  Bo.build(oars); oars.position.set(0, 0.55, 0.1); g.add(oars);
  if (mast) { Bs.cyl("matte", 0.04, 0.05, 2.4, 6, 0, 1.6, 0.4, "#6e5236"); const s = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 2.7, 0.42, 0, 0.6, 0.42, 0, 0.6, -0.9], 3)), new THREE.MeshStandardMaterial({ color: "#e9dcc0", side: THREE.DoubleSide, roughness: 0.9 })); s.geometry.computeVertexNormals(); g.add(s); }
  Bs.build(g); P.shadowAll(g); g.userData.oars = oars; return g;
}

// =====================================================================================================================
// TERRAIN + WATER MESHES
const PATHS = [[-34, -9], [-38, -4], [-37, 2.6], [-35, 9], [-36, 18], [-39, 25]];
const STREETS = [[-62, -27.5, -33.4, -28.8], [-46.5, -42.5, -48, -20], [-62, -27.5, -22.8, -20.2]];   // Boston lanes (trodden snow / cobbles)
function groundCol(x, z, h, out) {
  const tp = tropic(x, z), n = fbm(x * 0.21, z * 0.21), n2 = vnoise(x * 1.3, z * 1.3), d = waterSDF(x, z), dc = creekSDF(x, z);
  const snow = C("#e6ecf7").lerp(C("#fbfcff"), n), grass = C("#6f9a42").lerp(C("#a3bf58"), n), trop = C("#4f9438").lerp(C("#86bb4a"), n), sand = C("#e2c88e").lerp(C("#f4e3b2"), n2);
  out.copy(grass).lerp(snow, sm(0.32, 0.55, 1 - tp + (n - 0.5) * 0.45)); out.lerp(trop, sm(0.62, 0.9, tp));
  if (tp > 0.5) out.lerp(sand, sm(3.8, 1.2, d) * sm(0.5, 0.7, tp));
  if (x > 18 && z > 22) out.lerp(sand, sm(18, 24, x) * sm(22, 27, z) * (0.95 - 0.45 * sm(0.55, 0.75, vnoise(x * 0.12 + 3, z * 0.12))));
  if (x > 50 && z > -22 && z < 22) out.lerp(sand, 0.45);
  { const pd = polyD(PATHS, x, z); if (pd < 1.4) out.lerp(tp < 0.5 ? C("#b4aa9a") : C("#d8c094"), 0.75 * (1 - sm(0.7, 1.4, pd))); }
  if (x > 14 && z < -20) out.lerp(C("#c9a36a").lerp(C("#ddbf86"), n2), 0.55 * sm(14, 20, x));
  if (tp < 0.55 && d > -0.3 && d < 1.6) out.lerp(C("#8d919a").lerp(C("#c9ccd4"), n2), 0.5 * (1 - sm(0.8, 1.6, d)) * (1 - tp));
  if (dc > -0.3 && dc < 1.2) out.lerp(C("#80858e"), 0.45 * (1 - sm(0.4, 1.2, dc)));
  for (const [a, b, c, e] of STREETS) if (x > a && x < b && z > c && z < e) out.lerp(C("#9c958a").lerp(C("#b8b2a6"), n2), 0.8);
  if (x < -27.5 && x > -35 && z > -40 && z < -9) out.copy(C("#a29a8e").lerp(C("#bdb6aa"), n2)).lerp(C("#f2f5fb"), sm(-34, -35, x) * 0.5);
  if (x > 51.5 && x < 54 && z > -21 && z < 21) out.copy(C("#bfae8e").lerp(C("#d2c4a6"), n2));
  if (z < -37 && z > -46.5 && x > 17 && x < 55) out.copy(C("#d6b98a").lerp(C("#e6cfa4"), n2));
  if (h < WATER_Y) out.lerp(tp > 0.4 ? C("#d9cfa0") : C("#6f8a86"), sm(WATER_Y, WATER_Y - 0.5, h));
  const slope = Math.abs(terrainH(x + 0.4, z) - terrainH(x - 0.4, z)) + Math.abs(terrainH(x, z + 0.4) - terrainH(x, z - 0.4));
  if (h > 0.6) out.lerp(tp < 0.5 ? C("#878b95") : C("#8a7a5e"), sm(0.5, 1.1, slope) * 0.7);
  return out;
}
function buildTerrain() {
  const { x0, x1, z0, z1 } = BOARD, st = 0.5, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), N1 = nx + 1;
  const Hs = new Float32Array(N1 * (nz + 1)), pos = [], col = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = terrainH(x, z); Hs[j * N1 + i] = h; pos.push(x, h, z); groundCol(x, z, h, c); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * N1 + i; idx.push(a, a + N1, a + 1, a + 1, a + N1, a + N1 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vGW; float gh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { float g = gn(vGW.xz * 2.6) * 0.55 + gn(vGW.xz * 9.0) * 0.3 + gn(vGW.xz * 0.7) * 0.15; diffuseColor.rgb *= 0.86 + 0.26 * g;
    float lum = dot(diffuseColor.rgb, vec3(0.33)); if (lum > 0.8) diffuseColor.rgb += vec3(0.05) * step(0.992, gh(floor(vGW.xz * 14.0))); }`); };
  mat.customProgramCacheKey = () => "iceTerrain";
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.name = "terrain";
  const group = new THREE.Group(); group.add(mesh);
  const heightAt = (x, z) => { const fx = cl((x - x0) / st, 0, nx - 1e-4), fz = cl((z - z0) / st, 0, nz - 1e-4), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    const a = Hs[j * N1 + i], b = Hs[j * N1 + i + 1], cc = Hs[(j + 1) * N1 + i], dd = Hs[(j + 1) * N1 + i + 1]; return lerp(lerp(a, b, u), lerp(cc, dd, u), w); };
  return { mesh, group, heightAt, exact: terrainH, size: x1 - x0 };
}
function buildWater() {
  const { x0, x1, z0, z1 } = BOARD, st = 0.5, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), N1 = nx + 1;
  const pos = [], col = [], idx = [], H = new Float32Array(N1 * (nz + 1)), c = new THREE.Color();
  const shallow = C("#7fe6d6"), mid = C("#2fc0c6"), deep = C("#137e9e"), cold = C("#2f86a8"), foam = C("#e6fbf6");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = terrainH(x, z), dp = WATER_Y - h; H[j * N1 + i] = h;
    pos.push(x, 0, z); c.copy(shallow).lerp(mid, sm(0.1, 0.8, dp)).lerp(deep, sm(0.8, 1.9, dp)); c.lerp(cold, 0.6 * (1 - tropic(x, z)));
    if (creekSDF(x, z) < 1 && waterSDF(x, z) > 1) c.lerp(C("#3f8f9a"), 0.6);
    c.lerp(foam, (1 - sm(0.02, 0.2, dp)) * 0.85); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * N1 + i, hs = [H[a], H[a + 1], H[a + N1], H[a + N1 + 1]];
    if (Math.min(...hs) > WATER_Y + 0.05) continue; const x = x0 + (i + 0.5) * st, z = z0 + (j + 0.5) * st; if (pondK(x, z) < 1.02) continue;
    idx.push(a, a + N1, a + 1, a + 1, a + N1, a + N1 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const U = { uT: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.05, envMapIntensity: 1.0 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    const W = `uniform float uT; float wv(vec2 p){ return 0.045*sin(p.x*0.9 + uT*1.6) + 0.035*sin(p.y*1.3 - uT*1.9 + p.x*0.4) + 0.02*sin((p.x + p.y)*2.3 + uT*2.7) + 0.012*sin(p.x*4.1 - p.y*3.3 - uT*3.6); }`;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + W)
      .replace("#include <beginnormal_vertex>", `vec2 wp0 = position.xz; float h0 = wv(wp0); vec3 objectNormal = normalize(vec3(-(wv(wp0 + vec2(0.12, 0.0)) - h0) / 0.12, 1.0, -(wv(wp0 + vec2(0.0, 0.12)) - h0) / 0.12));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1.0, 0.0, 0.0);
      #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + wv(position.xz), position.z);");
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.2;"); };
  mat.customProgramCacheKey = () => "iceWater";
  const m = new THREE.Mesh(g, mat); m.position.y = WATER_Y; m.receiveShadow = true; m.castShadow = false; m.name = "water"; m.frustumCulled = false;
  m.userData.update = (t) => { U.uT.value = t; }; m.userData.U = U;
  return m;
}

// =====================================================================================================================
// BOARD LIFE: gulls, chimney smoke, ripples (all pure functions of t)
function gullFlocks(parent) {
  const F = [{ c: [-22, -22], r: 8, h: 10, n: 5, w: 0.35 }, { c: [14, 12], r: 13, h: 13, n: 6, w: -0.22 }, { c: [42, 44], r: 7, h: 9, n: 4, w: 0.4 }, { c: [34, -30], r: 8, h: 11, n: 4, w: -0.33 }, { c: [-4, 36], r: 9, h: 8, n: 3, w: 0.3 }];
  const bodyM = P.M("#f4f2ec", 0.7), wingM = P.M("#c9ccd2", 0.7), tipM = P.M("#2a2a2e", 0.6), beakM = P.M("#e8a838", 0.5), gulls = [];
  F.forEach((fl, fi) => { for (let i = 0; i < fl.n; i++) { const g = new THREE.Group(), R = P.rng(fi * 10 + i);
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
  const N = 7, geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color: "#e9eaee", roughness: 1, transparent: true, opacity: 0.7, depthWrite: false, emissive: C("#4a4e58"), emissiveIntensity: 0.25 });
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
  return (t) => { for (const r of rings) { const a = (t * 0.45 * r.sp + r.ph) % 1; r.m.scale.setScalar((0.35 + a * 1.4) * r.s); r.m.material.opacity = 0.45 * (1 - a) * sm(0, 0.1, a); } };
}

// =====================================================================================================================
// SMALL LANDMARK HELPERS (all write into the static bags; local frame front = +Z)
function stall(B, x, z, ry, R, { cols = ["#c0392b", "#f4efe4"], goods = ["#f2c230", "#e8742a", "#5aa040", "#c0392b"], wd = 2.4 } = {}) {
  at([B], x, 0, z, ry, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box("matte", 0.1, sz > 0 ? 1.9 : 2.3, 0.1, sx * wd / 2, (sz > 0 ? 1.9 : 2.3) / 2, sz * 0.6, "#7a5a3c", 0, 0, 0, 0.03);
    B.box("matte", wd, 0.12, 1.2, 0, 0.85, 0, "#9a7650", 0, 0, 0, 0.03); B.box("matte", wd - 0.1, 0.7, 0.06, 0, 0.45, 0.58, "#8a6a48", 0, 0, 0, 0.02);
    for (let i = 0; i < 6; i++) B.box("cloth", wd / 6 + 0.01, 0.05, 1.5, -wd / 2 + wd / 12 + i * wd / 6, 2.15, 0.05, cols[i % 2], 0.26, 0, 0, 0.01);
    for (let i = 0; i < 6; i++) B.box("cloth", wd / 6 + 0.01, 0.3, 0.04, -wd / 2 + wd / 12 + i * wd / 6, 1.82, 0.8, cols[i % 2], 0, 0, 0, 0.01);
    for (let i = 0; i < 14; i++) { const gx = -wd / 2 + 0.25 + (i % 7) * (wd - 0.5) / 6, gz = -0.3 + Math.floor(i / 7) * 0.45, c = goods[i % goods.length];
      B.geo("matte", lumpGeo(i % 5, 1), gx, 1.0, gz, P.tint(c, R, 0.1), 0, R() * 6, 0, 0.17, 0.12, 0.17); B.geo("matte", lumpGeo((i + 2) % 5, 1), gx + 0.08, 1.12, gz + 0.05, P.tint(c, R, 0.1), 0, 0, 0, 0.12, 0.1, 0.12); }
    B.cyl("matte", 0.32, 0.26, 0.45, 10, wd / 2 + 0.45, 0.22, 0.5, "#b08a50"); B.geo("matte", lumpGeo(1, 1), wd / 2 + 0.45, 0.48, 0.5, goods[0], 0, 0, 0, 0.3, 0.12, 0.3);
  });
}
function lighthouse(B, x, z) { const y = terrainH(x, z);
  for (let i = 0; i < 4; i++) B.cyl("paint", 0.95 - i * 0.1, 1.05 - i * 0.1, 1.6, 14, x, y + 0.8 + i * 1.6, z, i % 2 ? "#c23b2c" : "#f4f0e6");
  B.cyl("paint", 0.85, 0.85, 0.15, 14, x, y + 6.5, z, "#2a2a2e"); B.cyl("lit", 0.5, 0.5, 0.8, 10, x, y + 7.0, z, "#fff0c8"); B.geo("paint", CONE(), x, y + 7.8, z, "#c23b2c", 0, 0, 0, 0.7, 0.8, 0.7);
  for (let i = 0; i < 10; i++) B.cyl("metal", 0.02, 0.02, 0.45, 4, x + Math.cos(i * 0.63) * 0.82, y + 6.8, z + Math.sin(i * 0.63) * 0.82, "#2a2a2e");
  B.box("paint", 0.6, 1.0, 0.1, x, y + 1.0, z + 1.0, "#3a2a20", 0, 0, 0, 0.03); B.box("snow", 2.4, 0.25, 2.2, x, y + 0.05, z, "#f5f8fd", 0, 0, 0, 0.12); }
function towerStack(B, x, z, ry, stages, top) {   // stacked white steeple / morro tower: stages [[w, h, col, kind]]
  let y = 0; at([B], x, 0, z, ry, () => { for (const [w, h, col, kind] of stages) { if (kind === "cyl") B.cyl("paint", w / 2, w / 2 * 1.04, h, 14, 0, y + h / 2, 0, col); else B.box("paint", w, h, w, 0, y + h / 2, 0, col, 0, 0, 0, 0.06);
      if (h > 1.2 && kind !== "cyl") for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) B.box("glass", dz ? w * 0.28 : 0.05, h * 0.42, dz ? 0.05 : w * 0.28, dx * (w / 2 + 0.01), y + h * 0.55, dz * (w / 2 + 0.01), "#2a2f38", 0, 0, 0, 0.01);
      y += h; B.box("paint", w + 0.18, 0.14, w + 0.18, 0, y, 0, "#e9e2d2", 0, 0, 0, 0.04); }
    if (top) top(y); }); }
function shikhara(B, x, z) {   // Bengal temple: plinth, sanctum, curved tower (stacked tapering tiers), amalaka, kalash, saffron flag
  B.box("matte", 5.2, 0.6, 5.2, x, 0.3, z, "#c9a070", 0, 0, 0, 0.08); B.box("matte", 3.6, 2.6, 3.6, x, 1.9, z, "#e6d2b0", 0, 0, 0, 0.1);
  B.box("matte", 1.1, 1.8, 0.1, x, 1.5, z + 1.81, "#3a2418", 0, 0, 0, 0.03);
  for (let i = 0; i < 9; i++) { const k = i / 9, w = 3.4 * (1 - 0.72 * k ** 1.4), h = 0.62; B.box("matte", w, h, w, x, 3.4 + i * h * 0.95, z, P.tint(i % 2 ? "#d9a86a" : "#e8c08a", P.rng(i), 0.05), 0, PI / 4 * (i % 2) * 0, 0, 0.14); }
  B.geo("matte", GC("amalaka", () => new THREE.CylinderGeometry(0.75, 0.75, 0.32, 16)), x, 9.2, z, "#d9a86a"); B.geo("metal", GC("kal", () => new THREE.SphereGeometry(0.28, 10, 8)), x, 9.6, z, "#d8a640");
  B.rod("matte", [x, 9.6, z], [x, 11.4, z], 0.035, "#5e452e"); }
function banyan(B, x, z, R) {
  B.cyl("matte", 0.6, 0.9, 3.2, 10, x, 1.6, z, "#7a6650");
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + R() * 0.3, r = 1.4 + R() * 2.2; B.rod("matte", [x + Math.cos(a) * r, 0, z + Math.sin(a) * r], [x + Math.cos(a) * r * 0.9, 3.6, z + Math.sin(a) * r * 0.9], 0.06 + R() * 0.06, "#8a7660", 5); }
  for (let i = 0; i < 9; i++) { const a = R() * 6.28, r = i ? 1.5 + R() * 2.2 : 0, s = 1.8 + R() * 1.2; B.geo("matte", lumpGeo(i % 5, 1), x + Math.cos(a) * r, 4.4 + R() * 1.4, z + Math.sin(a) * r, P.tint(i % 2 ? "#3f7a34" : "#4f8a3a", R, 0.1), 0, R() * 6, 0, s, s * 0.7, s); } }
function chhatri(B, x, z) { B.box("matte", 2.6, 0.4, 2.6, x, 0.2, z, "#d6b98a", 0, 0, 0, 0.06);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl("matte", 0.14, 0.16, 2.2, 8, x + sx * 1.0, 1.5, z + sz * 1.0, "#ecdcc0");
  B.box("matte", 2.8, 0.3, 2.8, x, 2.7, z, "#e6d2b0", 0, 0, 0, 0.06); B.geo("matte", GC("dome2", () => new THREE.SphereGeometry(1.2, 14, 8, 0, PI * 2, 0, PI / 2)), x, 2.85, z, "#efe2c8");
  B.geo("metal", GC("kal", () => new THREE.SphereGeometry(0.28, 10, 8)), x, 4.1, z, "#d8a640"); }
function parasol(B, x, y, z, col) { B.rod("matte", [x, y, z], [x + 0.2, y + 2.4, z], 0.05, "#8a6a48"); B.geo("cloth", GC("umb", () => new THREE.ConeGeometry(1.6, 0.6, 12, 1, true)), x + 0.2, y + 2.55, z, col, 0, 0, 0.12); }
function calcHouse(K, B, w, d, R, { wall = "#efe4cc", shut = "#3f7a5a", floors = 2, ped = false } = {}) {
  const fh = 2.8, H = 0.5 + floors * fh;
  B.box("matte", w, H, d, 0, H / 2, -0.6, wall, 0, 0, 0, 0.08); B.box("matte", w + 0.1, 0.5, d + 0.1, 0, 0.25, -0.6, "#c9b48c", 0, 0, 0, 0.05);
  for (let f = 0; f < floors; f++) for (let i = 0; i < Math.round(w / 1.6); i++) { const n = Math.round(w / 1.6), x = -w / 2 + (w / n) * (i + 0.5);
    if (f === 0 && i === Math.floor(n / 2)) { doorway(B, x, 0.5, d / 2 - 0.6, 1, { col: "#4a3020", fan: true, trim: "#f4efe4", w: 1.1, h: 2.1 }); continue; }
    sashWin(B, x, 0.5 + f * fh + 0.6, d / 2 - 0.6, 0.75, 1.6, 1, { trim: "#f4efe4", shut, lintel: "#f4efe4" }); }
  const nc = Math.max(4, Math.round(w / 1.4)); for (let i = 0; i < nc; i++) { const x = -w / 2 + 0.3 + (w - 0.6) * i / (nc - 1);
    B.cyl("paint", 0.17, 0.2, H - 0.7, 12, x, 0.5 + (H - 0.7) / 2, d / 2 + 0.6, "#f6f1e6"); B.box("paint", 0.5, 0.18, 0.5, x, 0.55, d / 2 + 0.6, "#e8e0cc", 0, 0, 0, 0.03); }
  B.box("matte", w + 0.4, 0.2, 1.6, 0, 0.45, d / 2 + 0.2, "#d8c8a8", 0, 0, 0, 0.04);
  B.box("paint", w + 0.5, 0.45, d + 1.8, 0, H + 0.0, 0.1, "#f4efe4", 0, 0, 0, 0.06);
  for (let i = 0; i < w * 2.2; i++) B.cyl("paint", 0.07, 0.09, 0.55, 6, -w / 2 + 0.1 + i / 2.2, H + 0.5, d / 2 + 0.85, "#f4efe4");
  B.box("paint", w + 0.5, 0.12, 0.25, 0, H + 0.82, d / 2 + 0.85, "#f4efe4", 0, 0, 0, 0.03);
  if (ped) B.geo("paint", triPrism(w * 0.6, 1.4), 0, H + 0.2, d / 2 + 0.85, "#f4efe4", 0, 0, 0, 1, 1, 2);
  K.box("tar", w - 0.2, 0.1, d - 0.2, 0, H + 0.25, -0.6, "#8a7a6a");
}
function plinthBase(scene) {   // layered wooden tray under the board with brass trim + nameplate (miniature cue)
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
  const pl = signMesh("THE ICE KING  ·  1806 - 1833", 22, 2.2, { bg: "#d8b058", fg: "#3a2410", border: "#8a6224", font: "Georgia, serif" }); pl.position.set(cx, -5.6, z1 + 2.08); g.add(pl);
  pl.traverse((o) => { if (o.isMesh && !o.material.map) { o.material = brass; } });
  for (const m of g.children) { m.castShadow = true; m.receiveShadow = true; }
  scene.add(g); return g;
}

// =====================================================================================================================
// THE BOARD
export function buildIceWorld(scene, look, { renderer, w = 540, h = 960 } = {}) {
  const world = new THREE.Group(); world.name = "iceWorld"; scene.add(world);
  const K = new Kit(), B = new Bag(), R = P.rng(1806), flags = [], crowns = [], anim = [];
  const ter = buildTerrain(); world.add(ter.group);
  const water = buildWater(); world.add(water);
  const okLand = (x, z, pad = 0) => waterSDF(x, z) > 1.2 + pad && creekSDF(x, z) > 1.2 + pad && !hardLand(x, z) && pondK(x, z) > 1.15 && flatK(x, z) < 0.05;

  // ------------------------------------------------ BOSTON 1806 (back left): Federal brick rows, church, market hall, quay
  const chims = [];
  const house = (x, z, ry, o) => at([K, B], x, 0, z, ry, () => { const r = fedHouse(K, B, { R, ...o }); for (const c of r.chims) chims.push(toWorld(x, z, ry, ...c)); });
  const row = (xa, xb, zc, ry, seed) => { const Rr = P.rng(seed); let x = xa; const bricks = ["b_red", "b_red", "b_brown", "b_red", "b_buff"], doors = ["#2f4a3a", "#1f2a3a", "#6a2a22", "#2a2a2a", "#3a5a4a"];
    while (x < xb - 3.5) { const wdt = Math.min(xb - x, 5.2 + Rr() * 2.6), clap = Rr() < 0.22 ? Rr.pick(["#e8e2d2", "#c9cfd2", "#e2d29a", "#b8c4b0"]) : null;
      house(x + wdt / 2, zc, ry, { w: wdt - 0.08, floors: Rr() < 0.25 ? 2 : Rr() < 0.85 ? 3 : 4, brick: Rr.pick(bricks), clap, door: Rr.pick(doors), shut: clap ? "#2f4a3a" : (Rr() < 0.3 ? "#2a3a2e" : null), dormer: Rr() < 0.35 });
      x += wdt; } };
  row(-62, -46.6, -25.8, 0, 11); row(-42.4, -35.2, -25.8, 0, 12);
  row(-50.6, -46.6, -36.4, 0, 13); row(-42.4, -35.2, -36.4, 0, 14);
  at([K, B], -55, 0, -40.6, 0, () => church(K, B));
  at([K, B], -38.8, 0, -44.2, 0, () => marketHall(K, B));
  house(-60.6, -38.5, PI / 2, { w: 4.6, d: 5.2, floors: 2, clap: "#e8e2d2", shut: "#2f4a3a" });
  // quay: granite wall, bollards, warehouse, crane, crates, flag, sign
  K.box("stoneW", 0.9, 2.7, 31, -27.85, -1.25, -24.5, "#9a948a"); B.box("matte", 1.1, 0.22, 31, -27.85, 0.06, -24.5, "#b9b2a6", 0, 0, 0, 0.05);
  for (let z = -38.5; z < -10; z += 3.2) bollard(B, -28.6, 0, z);
  { const wh = warehouse({ w: 8, d: 4.6, h: 3.6, seed: 9, sign: "LONG WHARF" }); wh.position.set(-31.6, 0, -35.5); wh.rotation.y = PI / 2; world.add(wh);
    B.box("snow", 8.6, 0.3, 5.4, -31.6, 5.2, -35.5, "#f5f8fd", 0, PI / 2, 0, 0.14); }
  for (const [x, z] of [[-33.2, -28.2], [-32.4, -28.6], [-33.0, -15.2], [-32.2, -12.8], [-29.6, -27.2]]) crate(B, x, 0, z, R, 0.75 + R() * 0.2);
  for (const [x, z] of [[-31.6, -29.5], [-31.0, -29.2], [-33.8, -13.8], [-29.5, -12.4], [-30.2, -12.9]]) barrel(B, x, 0, z, R);
  { const cx = -29.4, cz = -31.2; B.rod("matte", [cx - 0.6, 0, cz], [cx, 5.2, cz], 0.12, "#6e5236", 8); B.rod("matte", [cx + 0.6, 0, cz], [cx, 5.2, cz], 0.12, "#6e5236", 8);
    B.rod("matte", [cx, 0.5, cz], [cx + 2.6, 4.0, cz + 1.0], 0.1, "#7a5a3c", 8); B.rod("matte", [cx + 2.6, 4.0, cz + 1.0], [cx + 2.6, 2.2, cz + 1.0], 0.02, "#2e2620", 4);
    crate(B, cx + 2.6, 1.6, cz + 1.0, R, 0.6); }
  { const fp = flagPole("us", 6.5, 1.6); fp.position.set(-33.6, 0, -11.4); world.add(fp); flags.push(fp.userData.flag); }
  { const s = signMesh("BOSTON", 3.0, 0.9, { bg: "#efe2c2", fg: "#2a1d12", sub: "" }); s.position.set(-32.6, 2.2, -19.8); s.rotation.y = 0.55; world.add(s);
    for (const dx of [-1.25, 1.25]) B.box("matte", 0.14, 2.3, 0.14, -32.6 + dx * Math.cos(0.55), 1.15, -19.8 - dx * Math.sin(0.55), "#6e5236", 0, 0, 0, 0.04); }
  for (let x = -60; x < -36; x += 5.2) { B.cyl("matte", 0.05, 0.07, 2.6, 6, x, 1.3, -21.2, "#2a2a2e"); B.box("lit", 0.28, 0.36, 0.28, x, 2.75, -21.2, "#ffe0a0", 0, 0, 0, 0.04); B.geo("matte", CONE(), x, 3.05, -21.2, "#2a2a2e", 0, PI / 4, 0, 0.25, 0.25, 0.25); }
  for (let i = 0; i < 16; i++) { const x = -61 + R() * 25, z = -22.4 + R() * 2.0; snowHeap(B, x, 0, z, 0.4 + R() * 0.5, R); }
  // ------------------------------------------------ PRISON (behind Boston, bar front faces +Z)
  const prisonDoor = prison(K, B, world);
  // ------------------------------------------------ SAWMILL
  const wheel = sawmill(K, B, world);
  // bridge over the creek
  { const bx = -36, bz = 2.6; for (let i = 0; i < 9; i++) B.box("matte", 0.42, 0.14, 2.4, bx - 1.7 + i * 0.43, 0.35 + Math.sin(PI * i / 8) * 0.35, bz, P.tint("#8a6a48", R, 0.1), 0, 0.85, 0, 0.03);
    for (const s of [-1, 1]) B.rod("matte", [bx - 1.9 * Math.cos(0.85) + s * 1.15 * Math.sin(0.85), 1.1, bz + 1.9 * Math.sin(0.85) + s * 1.15 * Math.cos(0.85)], [bx + 1.9 * Math.cos(0.85) + s * 1.15 * Math.sin(0.85), 1.1, bz - 1.9 * Math.sin(0.85) + s * 1.15 * Math.cos(0.85)], 0.05, "#6e5236"); }
  // ------------------------------------------------ FROZEN POND
  const pond = pondBuild(B, world);
  // ------------------------------------------------ HERO DOCK
  heroDock(K, B);
  // ------------------------------------------------ back-middle farmland + lighthouse
  at([K, B], -5.5, 0, -40.5, 0.15, () => { const r = fedHouse(K, B, { R, w: 6.4, d: 5, floors: 2, clap: "#f0ebe0", shut: "#2f4a3a", back: true }); for (const c of r.chims) chims.push(toWorld(-5.5, -40.5, 0.15, ...c)); });
  at([K, B], 4.5, 0, -45, -0.2, () => { fedHouse(K, B, { R, w: 7.2, d: 5.6, floors: 1, clap: "#9a3a2a", back: false }); });
  for (let i = 0; i < 9; i++) { const x = -12 + i * 2.2, z = -33.5; B.box("matte", 0.12, 0.9, 0.12, x, 0.45 + terrainH(x, z), z, "#6e5236", 0, 0, 0, 0.03); if (i < 8) B.box("matte", 2.2, 0.1, 0.06, x + 1.1, 0.75 + terrainH(x + 1.1, z), z, "#7a5a3c", 0, 0, 0, 0.02); }
  lighthouse(B, -8.5, -15.5);
  VILLAGE.forEach(([x, z, ry], i) => at([K, B], x, 0, z, ry, () => { const r = fedHouse(K, B, { R, w: i === 1 ? 7 : 5.2, d: 4.6, floors: i === 1 ? 1 : 2, clap: ["#efe9dc", "#9a3a2a", "#d8cfa8"][i], shut: "#2f4a3a", back: true });
    if (i !== 1) for (const c of r.chims) chims.push(toWorld(x, z, ry, ...c)); }));
  for (let i = 0; i < 8; i++) { const x = -33.5 + i * 1.9, z = 19.5; if (i < 7) B.box("matte", 1.9, 0.08, 0.06, x + 0.95, 0.7 + terrainH(x, z), z, "#7a5a3c", 0, 0, 0, 0.02); B.box("matte", 0.1, 0.85, 0.1, x, 0.42 + terrainH(x, z), z, "#6e5236", 0, 0, 0, 0.03); B.box("snow", 0.16, 0.07, 0.16, x, 0.88 + terrainH(x, z), z, "#f5f8fd", 0, 0, 0, 0.03); }
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) B.geo("matte", GC("logw", () => new THREE.CylinderGeometry(0.16, 0.16, 1.1, 8)), -41.6 + i * 0.34 + row * 0.17, 0.17 + row * 0.3, -6.6, P.tint("#7a5a3c", R, 0.1), PI / 2, 0, 0);
  B.box("snow", 2.4, 0.16, 1.3, -40.7, 1.05, -6.6, "#f5f8fd", 0, 0, 0, 0.07);
  { const sx = -36.6, sz = 7.2, sl = new Bag(); at([sl], sx, terrainH(sx, sz), sz, 0.25, () => {
      for (const s of [-1, 1]) { sl.box("matte", 0.1, 0.1, 2.6, s * 0.6, 0.12, 0, "#3a3028", 0, 0, 0, 0.03); sl.geo("matte", GC("runner", () => new THREE.TorusGeometry(0.3, 0.06, 6, 10, PI / 2)), s * 0.6, 0.4, 1.3, "#3a3028", 0, PI / 2, 0); }
      sl.box("paint", 1.4, 0.6, 1.8, 0, 0.6, -0.2, "#8a2a22", 0, 0, 0, 0.12); sl.box("paint", 1.4, 0.9, 0.3, 0, 0.9, -1.0, "#8a2a22", 0, 0, 0, 0.1); sl.box("cloth", 1.2, 0.12, 1.0, 0, 0.95, -0.4, "#2f4a6a", 0, 0, 0, 0.05);
      sl.rod("matte", [-0.4, 0.5, 0.8], [-0.35, 0.6, 2.6], 0.04, "#5e452e"); sl.rod("matte", [0.4, 0.5, 0.8], [0.35, 0.6, 2.6], 0.04, "#5e452e"); }); sl.build(world); }
  for (const [x, z] of [[-24.6, 9.6], [-25.8, 10.6]]) B.geo("dust", CONE(), x, terrainH(x, z) + 0.7, z, "#d8b860", 0, 0, 0, 0.9, 1.4, 0.9);
  // ------------------------------------------------ MARTINIQUE (front right)
  const martShed = (() => { const [sx, sz] = SPOT.martShed, ry = -PI / 4, g = new THREE.Group(); g.position.set(sx, 0, sz); g.rotation.y = ry; world.add(g);
    const Ks = new Kit(), Bs = new Bag(), w = 4.6, d = 4.2, H = 3.0, dw = 2.2, dh = 2.3;
    Ks.box("wood", w, H, 0.2, 0, H / 2, -d / 2 + 0.1, "#b89a70"); for (const s of [-1, 1]) Ks.box("wood", 0.2, H, d, s * (w / 2 - 0.1), H / 2, 0, "#b89a70");
    for (const s of [-1, 1]) Ks.box("wood", (w - dw) / 2, H, 0.2, s * (dw / 2 + (w - dw) / 4), H / 2, d / 2 - 0.1, "#b89a70"); Ks.box("wood", dw, H - dh, 0.2, 0, dh + (H - dh) / 2, d / 2 - 0.1, "#b89a70");
    Bs.box("matte", w - 0.4, 0.12, d - 0.4, 0, 0.06, 0, "#6e5a40", 0, 0, 0, 0.02);
    for (let i = 0; i < 18; i++) Bs.box("matte", 0.4 + R() * 0.3, 0.03, 0.04, R.s(1.6), 0.14, R.s(1.5), "#d8c070", 0, R() * 3, 0, 0.01);
    at([Bs], 1.4, 0.12, -1.3, 0.4, () => { for (const [x, y, z, ww, hh, dd] of [[0, 0.25, 0, 0.9, 0.5, 0.06], [0, 0.25, 0.6, 0.9, 0.5, 0.06], [-0.45, 0.25, 0.3, 0.06, 0.5, 0.6], [0.45, 0.25, 0.3, 0.06, 0.5, 0.6]]) Bs.box("matte", ww, hh, dd, x, y, z, "#a0804e", 0, 0, 0, 0.015); });
    Bs.rod("matte", [-w / 2 + 0.25, H - 0.3, -d / 2 + 0.25], [-w / 2 + 0.9, H - 0.25, -d / 2 + 0.3], 0.008, "#e8e8e8", 3);
    at([Ks, Bs], 0, 0, 0, 0, () => gableRoof(Ks, Bs, w, d, H, 1.4, { col: "#9a5a3a", snow: false, gable: "wood", gableCol: "#b89a70" }));
    const sg = signMesh("STORE", 1.4, 0.5, { bg: "#f0e2c0", fg: "#5a2a1a" }); sg.position.set(0, dh + 0.42, d / 2 + 0.02); g.add(sg);
    Ks.build(g); Bs.build(g);
    const doors = [-1, 1].map((s) => { const hg = new THREE.Group(); hg.position.set(s * dw / 2, 0, d / 2); g.add(hg); const Bd = new Bag();
      for (let i = 0; i < 4; i++) Bd.box("matte", 0.26, dh - 0.05, 0.08, -s * (0.15 + i * 0.27), dh / 2, 0, P.tint("#3f7a8a", R, 0.08), 0, 0, 0, 0.02);
      Bd.box("matte", 1.2, 0.12, 0.06, -s * 0.55, dh / 2, 0.06, "#2f5f6a", 0, 0, -s * 0.9, 0.02); Bd.build(hg); return hg; });
    g.userData.setOpen = (k) => { k = Math.max(0, k); doors[0].rotation.y = -k * 1.9; doors[1].rotation.y = k * 1.9; }; g.userData.setOpen(0); P.shadowAll(g); return g; })();
  { for (let x = MJ.x0 + 0.2; x < MJ.x1; x += 0.42) B.geo("plankZ", P.rbox(0.38, 0.14, MJ.z1 - MJ.z0, 0.03), x, -0.02, (MJ.z0 + MJ.z1) / 2, P.tint("#b98d5e", R, 0.12));
    for (let x = MJ.x0 + 0.3; x < MJ.x1; x += 2.4) for (const z of [MJ.z0 + 0.15, MJ.z1 - 0.15]) { B.cyl("matte", 0.16, 0.18, 3.0, 8, x, -1.3, z, "#6a4c32"); }
    B.cyl("matte", 0.2, 0.22, 1.0, 10, MJ.x0 + 0.3, 0.5, MJ.z0 + 0.15, "#5e452e"); }
  { const s = signMesh("MARTINIQUE", 3.4, 0.8, { bg: "#f4e6c4", fg: "#1f5a6a", border: "#7a4a2a" }); s.position.set(47.6, 2.1, 41.6); s.rotation.y = -0.6; world.add(s);
    for (const dx of [-1.45, 1.45]) B.box("matte", 0.14, 2.2, 0.14, 47.6 + dx * Math.cos(-0.6), 1.1, 41.6 - dx * Math.sin(-0.6), "#7a4a2a", 0, 0, 0, 0.04); }
  { const fp = flagPole("fr", 5.5, 1.4); fp.position.set(51.5, 0, 41.5); world.add(fp); flags.push(fp.userData.flag); }
  at([K, B], 57.5, 0, 30.5, 0, () => warmHouse(K, B, { R, w: 6, d: 4.6, wall: "#eab0a0", roof: "#b5532f", shut: "#3f7a5a", veranda: true }));
  at([K, B], 61.8, 0, 38.8, -PI / 2, () => warmHouse(K, B, { R, w: 5.4, d: 4.4, wall: "#f0d27a", roof: "#a84a2c", shut: "#2f6a8a", floors: 2, balcony: true }));
  at([K, B], 58.5, 0, 53.2, 0, () => warmHouse(K, B, { R, w: 5.4, d: 4.0, wall: "#a8d8c0", roof: "#b5532f", shut: "#c0503a", veranda: true }));
  stall(B, 53.2, 49.6, -0.3, R, { cols: ["#c0392b", "#f4efe4"] }); stall(B, 42.2, 54.2, 0.2, R, { cols: ["#2f7a9a", "#f4efe4"], goods: ["#f2c230", "#5aa040", "#e8742a"] }); stall(B, 36.6, 56.8, -0.15, R, { cols: ["#e8a030", "#f4efe4"] });
  { const rb = rowboat("#c0503a", 5); rb.position.set(30.5, 0.05, 50.6); rb.rotation.set(0.05, 1.1, 0.18); world.add(rb); }
  for (const [x, z] of [[25, 53], [28.5, 57], [33, 52.5], [39, 58.5], [45.5, 57.5], [50, 55], [55.5, 44.5], [63.5, 49], [49, 35], [54, 26.5], [64, 29], [24, 59.5]]) crowns.push(palm(B, world, x, terrainH(x, z), z, 0.95 + R() * 0.25, R));
  // ------------------------------------------------ PORTS: Havana / Charleston / New Orleans (each with an ice house, doors -X)
  K.box("stoneW", 0.9, 2.7, 42, 51.85, -1.25, 0, "#a8a090"); B.box("matte", 1.1, 0.22, 42, 51.85, 0.06, 0, "#c4b8a2", 0, 0, 0, 0.05);
  for (let z = -19.5; z < 20; z += 3.4) bollard(B, 52.5, 0, z);
  const ST = [{ name: "HAVANA", seed: 11, wall: "#e7c47a", roof: "#b5532f", trim: "#f4efe4", door: "#3f6a8a", trimDark: "#8a3a22", sign: { bg: "#f2d060", fg: "#a8281e", border: "#a8281e" }, flag: "es" },
    { name: "CHARLESTON", seed: 12, brick: "b_red", roof: "#2f5a7a",   /* (r4) distinct roofs */ trim: "#f4efe4", door: "#2f4a3a", sign: { bg: "#f4efe4", fg: "#1f2f5a", border: "#1f2f5a" }, flag: "us" },
    { name: "NEW ORLEANS", seed: 13, wall: "#b8dcd0", roof: "#3a7a4a", trim: "#2f6a4a", door: "#2f6a4a", trimDark: "#2f6a4a", sign: { bg: "#4a2a6a", fg: "#f2c230", border: "#2f7a3a" }, flag: "us" }];
  const icehouses = ST.map((st, i) => iceHouse(K, B, world, SPOT.icehouses[i][0], SPOT.icehouses[i][1], -PI / 2, st));
  ST.forEach((st, i) => { const m = SPOT.icehouses[i][1];
    const s = signMesh(st.name, 2.6, 0.7, st.sign); s.position.set(52.9, 1.9, m - 4.3); s.rotation.y = -PI / 4; world.add(s);
    for (const dx of [-1.1, 1.1]) B.box("matte", 0.12, 2.0, 0.12, 52.9 + dx * Math.cos(-PI / 4), 1.0, m - 4.3 - dx * Math.sin(-PI / 4), "#5e452e", 0, 0, 0, 0.03);
    const fp = flagPole(st.flag, 5, 1.3); fp.position.set(59.2, 0, m + 5.2); world.add(fp); flags.push(fp.userData.flag);
    crate(B, 53.4, 0, m + 3.6, R, 0.7); barrel(B, 54.1, 0, m + 4.3, R); barrel(B, 53.3, 0, m - 2.6, R); });
  // Havana: blue arcade house, yellow balcony house, Morro watchtower, palms
  at([K, B], 63.8, 0, -8.8, -PI / 2, () => warmHouse(K, B, { R, w: 5.6, d: 4.6, floors: 2, wall: "#7fb0d0", roof: "#b5532f", shut: "#f4efe4", arcade: true }));
  at([K, B], 63.8, 0, -14.6, -PI / 2, () => warmHouse(K, B, { R, w: 5.0, d: 4.6, floors: 2, wall: "#e8c060", roof: "#a84a2c", shut: "#3f7a5a", balcony: true, iron: "#5a3a2a" }));
  towerStack(B, 67.8, -18.6, 0, [[3.0, 0.9, "#b8ae98", "cyl"], [2.4, 4.2, "#cfc4aa", "cyl"], [2.7, 0.5, "#b8ae98", "cyl"]], (y) => { B.cyl("lit", 0.6, 0.6, 1.0, 10, 0, y + 0.5, 0, "#fff0c8"); B.geo("paint", CONE(), 0, y + 1.35, 0, "#a8281e", 0, 0, 0, 0.8, 0.7, 0.8);
    for (let i = 0; i < 8; i++) B.box("paint", 0.4, 0.45, 0.4, Math.cos(i * PI / 4) * 1.2, y + 0.2, Math.sin(i * PI / 4) * 1.2, "#b8ae98", 0, 0, 0, 0.05); });
  for (const [x, z] of [[59.6, -6.6], [60.4, -17.2], [69, -11.5]]) crowns.push(palm(B, world, x, 0, z, 0.85, R));
  // Charleston: Rainbow Row (narrow 3-storey pastel houses with parapets), white steeple
  [["#e9a8a8", -3.9], ["#a8d8b8", -1.2], ["#f0dc90", 1.5]].forEach(([c, z]) => at([K, B], 63.6, 0, z, -PI / 2, () => warmHouse(K, B, { R, w: 2.7, d: 4.6, floors: 3, wall: c, roof: "#5a5a5a", shut: "#2f4a3a", parapet: true, trim: "#f4efe4", door: "#2f4a3a" })));
  towerStack(B, 66.6, 4.6, -PI / 2, [[2.8, 3.4, "#f1ece0"], [2.4, 2.0, "#f1ece0"], [1.9, 1.6, "#f1ece0"], [1.4, 1.2, "#f1ece0", "cyl"]], (y) => { B.geo("paint", CONE(), 0, y + 2.0, 0, "#f4f0e6", 0, PI / 8, 0, 0.7, 4.0, 0.7); B.geo("metal", GC("vball", () => new THREE.SphereGeometry(0.16, 10, 8)), 0, y + 4.1, 0, "#d8a640"); });
  // New Orleans: Creole townhouses with iron galleries, St. Louis-style triple-spire facade
  at([K, B], 63.6, 0, 8.4, -PI / 2, () => warmHouse(K, B, { R, w: 4.6, d: 4.6, floors: 2, wall: "#d98a6a", roof: "#5a6270", shut: "#2f6a4a", balcony: true }));
  at([K, B], 63.6, 0, 13.6, -PI / 2, () => warmHouse(K, B, { R, w: 4.6, d: 4.6, floors: 2, wall: "#e3b05a", roof: "#5a6270", shut: "#2f6a4a", balcony: true }));
  at([B], 67.6, 0, 16.6, -PI / 2, () => { B.box("matte", 5.2, 5.2, 2.4, 0, 2.6, 0, "#f2ede2", 0, 0, 0, 0.08); doorway(B, 0, 0, 1.2, 1, { col: "#3a2a20", w: 1.2, h: 2.3 });
    for (const sx of [-1.9, 0, 1.9]) { const tall = sx === 0 ? 1.6 : 0; B.box("matte", 1.3, 2.0 + tall, 1.3, sx, 5.2 + (2 + tall) / 2, 0, "#f2ede2", 0, 0, 0, 0.06); B.geo("matte", CONE(), sx, 6.2 + tall + 1.6, 0, "#2e3440", 0, PI / 4, 0, 0.9, 3.0 + tall * 0.8, 0.9); } });
  crowns.push(palm(B, world, 60, 0, 17.8, 0.8, R));
  // ------------------------------------------------ CALCUTTA (back right): ghat steps, colonnaded trading houses, temple, market, banyan
  { const tr = (GHAT.z1 - GHAT.z0) / GHAT.n; for (let n = 0; n < GHAT.n; n++) { const yt = GSTEP[n], z = GHAT.z0 + (n + 0.5) * tr;
      K.geo("ashlar", P.rbox(GHAT.x1 - GHAT.x0, yt + 1.7, tr + 0.02, 0.05), (GHAT.x0 + GHAT.x1) / 2, (yt - 1.7) / 2, z, P.tint("#e2c8a0", R, 0.04)); }
    for (const x of [GHAT.x0 - 0.3, GHAT.x1 + 0.3]) K.box("stoneW", 0.6, 2.1, GHAT.z1 - GHAT.z0 + 0.6, x, -0.75, (GHAT.z0 + GHAT.z1) / 2 + 0.3, "#c8b090");
    for (const [xa, xb] of [[16.5, GHAT.x0 - 0.6], [GHAT.x1 + 0.6, 55.5]]) K.box("stoneW", xb - xa, 2.1, 0.9, (xa + xb) / 2, -0.95, -37.1, "#c8b090");
    B.box("matte", GHAT.x1 - GHAT.x0 + 1.2, 0.18, 0.6, (GHAT.x0 + GHAT.x1) / 2, 0.02, GHAT.z0 - 0.3, "#d4b88c", 0, 0, 0, 0.04); }
  chhatri(B, 21.6, -45.6); chhatri(B, 48.4, -45.6);
  [[24.2, -41.6, "#e8862a"], [28.8, -42.8, "#c0392b"], [39.5, -41.2, "#f4efe4"], [43.8, -42.6, "#2f6a9a"], [47.2, -40.4, "#e8b030"]].forEach(([x, z, c]) => parasol(B, x, ghatY(z), z, c));
  [[22.6, "#efe4cc", true], [30.6, "#f4ead6", false], [38.6, "#ece0c4", false], [46.6, "#f2e6d0", true]].forEach(([x, c, ped], i) => at([K, B], x, 0, -49.0, 0, () => calcHouse(K, B, 7.2, 5.2, R, { wall: c, ped, shut: i % 2 ? "#3f7a5a" : "#2f5a7a" })));
  shikhara(B, 60.6, -45); banyan(B, 61.2, -30.6, R);
  stall(B, 54.6, -40.2, 0, R, { cols: ["#e8862a", "#f4e0b0"], goods: ["#e8b020", "#c0392b", "#5a8a30", "#8a4a2a"] }); stall(B, 57.4, -35.4, -0.5, R, { cols: ["#b8302a", "#f2c230"], goods: ["#f2c230", "#e86a2a", "#7a9a30"] }); stall(B, 65.2, -38, -PI / 2, R, { cols: ["#2f7a5a", "#f4efe4"] });
  for (const [x, z, c] of [[53.4, -43.2, "#e8b020"], [54.2, -43.6, "#c0392b"], [55.0, -43.1, "#5a8a30"], [52.8, -33.6, "#d88a2a"], [53.6, -33.2, "#8a3a2a"]]) B.geo("matte", CONE(), x, 0.28, z, c, 0, 0, 0, 0.42, 0.56, 0.42);
  for (const [x, z] of [[17.6, -46.2], [64.6, -26.4], [55.6, -27.2], [51.2, -48.2], [66.4, -48.8]]) crowns.push(palm(B, world, x, 0, z, 0.9, R));
  { const fp = flagPole("eic", 6, 1.5); fp.position.set(52.2, 0, -45.6); world.add(fp); flags.push(fp.userData.flag); }
  { const s = signMesh("CALCUTTA", 3.2, 0.8, { bg: "#f4e6c4", fg: "#8a2a1a", border: "#2f4a6a" }); s.position.set(18.6, 1.9, -38.4); s.rotation.y = 0.5; world.add(s);
    for (const dx of [-1.35, 1.35]) B.box("matte", 0.12, 2.0, 0.12, 18.6 + dx * Math.cos(0.5), 1.0, -38.4 - dx * Math.sin(0.5), "#5e452e", 0, 0, 0, 0.03); }
  const moored = [{ x: 48.8, z: -29.2, yaw: PI / 2 + 0.05, b: brig({ L: 10, seed: 7, furled: true, flag: "eic", cols: { bottom: "#7a4a2c", side: "#3a2a20", band: "#efe6d2" } }) },
    { x: 22.2, z: -28.6, yaw: -PI / 2 + 0.1, b: brig({ L: 8.5, Bm: 2.6, seed: 8, furled: true, flag: "eic", cols: { bottom: "#6a4a2c", side: "#2f4a5a", band: "#d8a640" } }) }];
  for (const m of moored) world.add(m.b);

  // ------------------------------------------------ SCATTER: firs / broadleaf / palms / rocks / snow heaps (seeded, rejection sampled)
  { const Rs = P.rng(77); let firs = 0, tries = 0;
    while (firs < 230 && tries < 9000) { tries++; const x = lerp(BOARD.x0 + 1.5, BOARD.x1 - 1.5, Rs()), z = lerp(BOARD.z0 + 1.5, BOARD.z1 - 1.5, Rs());
      if (!okLand(x, z, 0.4)) continue; if (x > DECK.wx0 - 1.5 && x < DECK.x1 + 1 && z > DECK.z0 - 2 && z < DECK.z1 + 2) continue;
      if (x > -16 && x < 12 && z > -46 && z < -34 && Rs() < 0.75) continue;   // keep the farm open
      if (pondK(x, z) < 1.55 || polyD(PATHS, x, z) < 2.2) continue;            // pond rim + village road stay readable
      const tp = tropic(x, z), y = terrainH(x, z);
      if (tp < 0.3) { fir(B, x, y, z, 0.85 + Rs() * 0.6, true, Rs); firs++; }
      else if (tp < 0.62) { if (Rs() < 0.5) fir(B, x, y, z, 0.8 + Rs() * 0.5, tp < 0.42, Rs); else broadleaf(B, x, y, z, 0.7 + Rs() * 0.4, Rs); firs++; }
      else if (Rs() < 0.45) { if (x > 14 && z < -20) broadleaf(B, x, y, z, 0.7 + Rs() * 0.3, Rs, ["#5a8a34", "#6a9a3c"]); else crowns.push(palm(B, world, x, y, z, 0.8 + Rs() * 0.3, Rs)); firs++; } }
    let rk = 0; tries = 0;
    while (rk < 120 && tries < 9000) { tries++; const x = lerp(BOARD.x0 + 1, BOARD.x1 - 1, Rs()), z = lerp(BOARD.z0 + 1, BOARD.z1 - 1, Rs()), d = waterSDF(x, z);
      if (d < 0.1 || d > 2.4 || hardLand(x, z) || flatK(x, z) > 0.3) continue; if (x > DECK.wx0 - 1 && x < DECK.x1 + 1 && z > DECK.z0 - 1 && z < DECK.z1 + 1) continue; if (x > MJ.x0 - 1 && x < MJ.x1 + 1 && z > MJ.z0 - 1.5 && z < MJ.z1 + 1.5) continue;
      const tp = tropic(x, z); rock(B, x, terrainH(x, z) - 0.15, z, 0.4 + Rs() * 0.9, Rs, tp < 0.35, tp < 0.5 ? "#8b8e96" : "#a8916a"); rk++; }
    for (let i = 0, n = 0; n < 45 && i < 4000; i++) { const x = lerp(BOARD.x0 + 1, -6, Rs()), z = lerp(BOARD.z0 + 1, BOARD.z1 - 1, Rs()); if (!okLand(x, z, 0.2) || tropic(x, z) > 0.3) continue; snowHeap(B, x, terrainH(x, z) - 0.1, z, 0.5 + Rs() * 1.0, Rs); n++; }
    for (const [x, z] of [[-24.5, 24], [-20.5, 31], [-23, 40], [-18.5, 52], [-25, 57], [-16.5, 59]]) if (okLand(x, z)) fir(B, x, terrainH(x, z), z, 1.2 + Rs() * 0.4, true, Rs); }

  // ------------------------------------------------ build the static bags, then ships + life (not merged)
  K.build(world); B.build(world);
  const shipA_ = brig({ seed: 1, flag: "us" }), shipB_ = brig({ seed: 2, flag: "us", cols: { bottom: "#8a4a2c", side: "#2a3a30", band: "#efe6d2" }, sailCol: "#f2ead8" });
  world.add(shipA_, shipB_);
  const boats = [{ b: rowboat("#3f6a8a", 1), fn: (t) => { const a = t * 0.18; return [-19.5 + 3 * Math.cos(a), -25 + 6 * Math.sin(a), Math.atan2(-3 * Math.sin(a), 6 * Math.cos(a))]; } },
    { b: rowboat("#e8d8b0", 2, true), fn: (t) => { const a = t * 0.11 + 1; return [17 + 9 * Math.cos(a), 10 + 6 * Math.sin(a), Math.atan2(-9 * Math.sin(a), 6 * Math.cos(a))]; } },
    { b: rowboat("#c0503a", 3), fn: (t) => { const u = Math.sin(t * 0.13) * 0.5 + 0.5; return [lerp(21, 30, u), -25.6, Math.cos(t * 0.13) > 0 ? PI / 2 : -PI / 2]; } },
    { b: rowboat("#2f7a5a", 4), fn: (t) => { const u = Math.sin(t * 0.15 + 2) * 0.5 + 0.5; return [lerp(18, 30, u), 46.2, Math.cos(t * 0.15 + 2) > 0 ? PI / 2 : -PI / 2]; } }];
  for (const b of boats) world.add(b.b);
  const gulls = gullFlocks(world);
  const sawChim = toWorld(-60, 6.8, PI, -3.4, 7.4, -1.2);
  const smoke = smokeSystem(world, [...chims.filter((_, i) => i % 3 === 0).map((c) => [...c, 0.8]), [...sawChim, 1.1]]);
  const ripples = rippleSystem(world, [[DECK.x0 + 0.25, DECK.z1 - 0.25, 0.6], [DECK.x1 - 0.2, DECK.z1 - 0.25, 0.6], [2.2, DECK.z1 - 0.25, 0.55, 1.2], [DECK.x1 - 0.2, DECK.z0 + 2, 0.5],
    [MJ.x0 + 0.3, MJ.z0 + 0.15, 0.5], [MJ.x0 + 2.7, MJ.z1 - 0.15, 0.5], [-61.4, 1.2, 1.2, 1.6], [-28.6, -17, 0.8], [48.8, -27.5, 1.6, 0.7], [22.2, -27, 1.4, 0.8]]);
  // wheel splash (creek foam blobs)
  const splash = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#f2fbff", roughness: 0.3, transparent: true, opacity: 0.8 }), 10); world.add(splash);
  const _sm4 = new THREE.Matrix4(), _sq = new THREE.Quaternion();
  P.shadowAll(world); water.castShadow = false; water.receiveShadow = false; ter.mesh.castShadow = false; splash.castShadow = false;

  // ------------------------------------------------ the miniature: wooden tray + plinth clip + garden table + mountains
  plinthBase(scene);
  const resin = [];
  { const scan = (axis, at, a0, a1) => { let s = null; for (let u = a0; u <= a1 + 0.01; u += 0.25) { const hh = axis === "z" ? terrainH(u, at) : terrainH(at, u), wet = hh < WATER_Y - 0.05;
      if (wet && s === null) s = { from: u, y0: hh }; if (wet) s.y0 = Math.min(s.y0, hh); if ((!wet || u > a1) && s) { resin.push({ axis, at, from: s.from, to: u, y0: s.y0 - 0.1, y1: WATER_Y }); s = null; } } };
    scan("z", BOARD.z1, BOARD.x0, BOARD.x1); scan("z", BOARD.z0, BOARD.x0, BOARD.x1); scan("x", BOARD.x0, BOARD.z0, BOARD.z1); scan("x", BOARD.x1, BOARD.z0, BOARD.z1); }
  const TT = buildTabletop(scene, { clipRoot: world, heightAt: ter.heightAt, bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin, outdoor: true,
    pencil: [40, 128], pots: [[122, 104, "#c0392b"], [148, 84, "#2f6aa8"]] });
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });
  OD.group.traverse((o) => { if (o.isInstancedMesh && o.count > 500) o.visible = false; });   // lawn daisies read as giant lollipops next to this smaller board

  // ------------------------------------------------ handles
  const box = ([x0, x1, z0, z1], y1 = 16) => new THREE.Box3(V(x0, -3, z0), V(x1, y1, z1));
  const boxes = { board: box([BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], 22) }; for (const [k, r] of Object.entries(REG)) boxes[k] = box(r, k === "boston" ? 22 : 14);
  boxes.havana = box([50, 70, -18, -6]); boxes.charleston = box([50, 70, -6, 6]); boxes.neworleans = box([50, 70, 6, 18]);
  const shipAt = (which, f) => { const S = which === "A" ? shipA(f) : shipB(f), g = which === "A" ? shipA_ : shipB_;
    g.position.set(...S.pos); g.rotation.set(S.pitch, S.yaw, S.roll, "YXZ"); return S; };
  const update = (f, t = f / 30, camera) => {
    water.userData.update(t);
    for (const c of crowns) c.userData.animate(t);
    wheel.userData.animate(t); gulls(t); smoke(t); ripples(t);
    for (const fl of flags) fl.userData.animate(t);
    for (const w of ["A", "B"]) { const S = shipAt(w, f); (w === "A" ? shipA_ : shipB_).userData.animate(t, S.sailK); }
    moored.forEach((m, i) => { m.b.position.set(m.x, WATER_Y + 0.04 * Math.sin(t * 1.3 + i * 2), m.z); m.b.rotation.set(0.012 * Math.sin(t * 1.1 + i), m.yaw, 0.02 * Math.sin(t * 0.9 + i * 3), "YXZ"); m.b.userData.animate(t, 0.2); });
    for (const b of boats) { const [x, z, yaw] = b.fn(t); b.b.position.set(x, WATER_Y + 0.03 * Math.sin(t * 2 + x), z); b.b.rotation.set(0, yaw, 0.04 * Math.sin(t * 1.7 + z)); b.b.userData.oars.rotation.y = 0.5 * Math.sin(t * 2.4 + x); }
    for (let i = 0; i < 10; i++) { const a = (t * 0.9 + i / 10) % 1, ang = i * 0.63; _p.set(-61.4 + Math.cos(ang) * 0.6 + a * 0.6, WATER_Y + 0.1 + Math.sin(PI * a) * 0.5, 2.0 + Math.sin(ang) * 0.4);
      _s.setScalar(0.12 + 0.12 * (1 - a)); _sq.identity(); _sm4.compose(_p, _sq, _s); splash.setMatrixAt(i, _sm4); } splash.instanceMatrix.needsUpdate = true;
  };
  update(0, 0);
  return { world, water, heightAt: surfaceAt, ter, prisonDoor, pond, martShed, icehouses, shipA: shipA_, shipB: shipB_, shipAt, update, boxes, od: OD, tt: TT, crowns, flags, surfaceAt, terrainH };
}
