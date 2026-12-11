// v2 PROPS: bevelled, detail-rich stylized buildings, structures and vehicles (three.js r170, plain ES module).
// Conventions: every builder returns a THREE.Group, origin = ground centre, metres, +Z = front, all meshes cast+receive
// shadows, fully deterministic from `seed` (mulberry32; no Math.random), repeated parts are InstancedMesh.
// Materials are PBR MeshStandardMaterial (painted metal / brass / iron / wood / stone differ in rough+metal).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _hsl = {};

// ------------------------------------------------------------------ deterministic RNG
export function rng(seed = 1) {
  let a = (Math.imul((seed * 1000) | 0 || 1, 2654435761) ^ 0x9e3779b9) >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (lo, hi) => lo + (hi - lo) * f();
  f.s = (amp = 1) => (f() * 2 - 1) * amp;
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}

// ------------------------------------------------------------------ materials (cached, shared)
const _mats = new Map();
/** cached MeshStandardMaterial. o: {emissive, ei, opacity, side, flat} */
export function M(color, rough = 0.8, metal = 0, o = {}) {
  const key = [color, rough, metal, o.emissive || "", o.ei ?? "", o.opacity ?? "", o.side ?? "", o.flat ? 1 : 0].join("|");
  let m = _mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough, metalness: metal, flatShading: !!o.flat });
    if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
    if (o.side !== undefined) m.side = o.side;
    if (o.opacity !== undefined && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
    _mats.set(key, m);
  }
  return m;
}
/** white base for instanced meshes (instance colours multiply) */
const W = (rough = 0.85, metal = 0) => M("#ffffff", rough, metal);
export const MAT = {
  brass: () => M("#d8a640", 0.26, 1.0),
  copper: () => M("#c8713e", 0.32, 1.0),
  iron: () => M("#2e2e33", 0.5, 0.75),
  steel: () => M("#a9afb6", 0.28, 0.95),
  black: () => M("#1c1d22", 0.42, 0.45),
  paint: (c) => M(c, 0.33, 0.3),           // painted steel (glossy, slight metal sheen)
  wood: (c = "#8a5a36") => M(c, 0.78, 0.0),
  stone: (c = "#8e8a82") => M(c, 0.9, 0.0),
  snow: () => M("#f4f7ff", 0.62, 0.0),
  ice: () => M("#dff0ff", 0.12, 0.05),
};
/** per-building glass: dark reflective by day, emissive warm glow at night via group.userData.setLit(k) */
export function glassMat(lit = 0, glow = "#ffb35a") {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color("#2b3f57"), roughness: 0.06, metalness: 0.2, emissive: new THREE.Color(glow), emissiveIntensity: lit });
  return m;
}
const lampGlass = (k = 3.5) => M("#ffe3a8", 0.3, 0, { emissive: "#ffb049", ei: k });

/** colour jitter in HSL: l = relative lightness, s = abs saturation, h = abs hue */
export function tint(hex, r, l = 0.1, s = 0.04, h = 0.008) {
  const c = new THREE.Color(hex); c.getHSL(_hsl);
  c.setHSL((_hsl.h + r.s(h) + 1) % 1, clamp01(_hsl.s + r.s(s)), clamp01(_hsl.l * (1 + r.s(l))));
  return c;
}
const shade = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();

// ------------------------------------------------------------------ geometry cache
const _geos = new Map();
const gk = (...a) => a.map((v) => (typeof v === "number" ? v.toFixed(3) : v)).join(",");
export function G(key, make) { let g = _geos.get(key); if (!g) { g = make(); _geos.set(key, g); } return g; }
/** bevelled box, cached */
export function rbox(w, h, d, r) {
  const mn = Math.min(w, h, d);
  r = Math.max(0.002, Math.min(r ?? mn * 0.2, mn / 2 - 0.001));
  return G("rb" + gk(w, h, d, r), () => new RoundedBoxGeometry(w, h, d, 2, r));
}
const lathe = (key, pts, seg = 32) => G("la" + key, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg));
const cyl = (rt, rb, h, seg = 16, open = false) => G("cy" + gk(rt, rb, h, seg, open ? 1 : 0), () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
const sph = (r, ws = 10, hs = 8) => G("sp" + gk(r, ws, hs), () => new THREE.SphereGeometry(r, ws, hs));
const torus = (R, t, rs = 8, ts = 40, arc = 2 * PI) => G("to" + gk(R, t, rs, ts, arc), () => new THREE.TorusGeometry(R, t, rs, ts, arc));

// ------------------------------------------------------------------ mesh helpers
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m;
}
const box = (p, w, h, d, mat, x, y, z, r, rx = 0, ry = 0, rz = 0) => mesh(p, rbox(w, h, d, r), mat, x, y, z, rx, ry, rz);
/** bevelled beam between two points */
function beam(p, a, b, w, h, mat, r) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const m = mesh(p, rbox(w, h, L, r), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
}
/** round bar between two points */
function rod(p, a, b, rad, mat, seg = 10) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const m = mesh(p, cyl(rad, rad, L, seg), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
export function shadowAll(o) { o.traverse((c) => { if (c.isMesh) { c.castShadow = !c.userData.noShadow; c.receiveShadow = true; } }); return o; }

/** Collects transforms per (geometry, material) pair and emits one InstancedMesh each. */
export class Pool {
  constructor() { this.map = new Map(); }
  /** rot: Euler-like {x,y,z} or Quaternion; scl number|Vector3; col Color|undefined; frame Matrix4|undefined */
  add(geo, mat, pos, rot, scl, col, frame) {
    const k = geo.uuid + mat.uuid; let e = this.map.get(k);
    if (!e) { e = { geo, mat, list: [] }; this.map.set(k, e); }
    if (rot && rot.isQuaternion) _q.copy(rot); else _q.setFromEuler(_e.set(rot?.x || 0, rot?.y || 0, rot?.z || 0, rot?.order || "XYZ"));
    if (typeof scl === "number") _s.setScalar(scl); else if (scl) _s.copy(scl); else _s.set(1, 1, 1);
    const m = new THREE.Matrix4().compose(pos, _q, _s);
    if (frame) m.premultiply(frame);
    e.list.push({ m, c: col });
  }
  build(parent, cast = true) {
    const out = [];
    for (const e of this.map.values()) {
      const im = new THREE.InstancedMesh(e.geo, e.mat, e.list.length);
      const anyC = e.list.some((i) => i.c);
      e.list.forEach((it, i) => { im.setMatrixAt(i, it.m); if (anyC) im.setColorAt(i, it.c || new THREE.Color(1, 1, 1)); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true;
      parent.add(im); out.push(im);
    }
    this.map.clear();
    return out;
  }
}
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const RY = (a) => new THREE.Matrix4().makeRotationY(a);
/** frame for a vertical face whose outward normal is rotY(a)*(+Z) at distance dist from origin */
const faceFrame = (a, dist, ox = 0, oy = 0) => RY(a).multiply(T(ox, oy, dist));

// ------------------------------------------------------------------ openings + masonry
/** opening: {x, hw (half width), y0 (bottom), y1 (top of opening / apex for arches), arch?:bool, ring?: voussoir depth} */
function holeHW(h, ya, yb) {
  if (yb <= h.y0 + 1e-3) return 0;
  const pad = h.pad ?? 0;
  if (!h.arch) return ya >= h.y1 - 1e-3 ? 0 : h.hw + pad;
  const R = h.hw + (h.ring ?? 0), ys = h.y1 - h.hw;
  if (ya >= ys + R - 1e-3) return 0;
  let w = ya < ys ? h.hw + pad : 0;
  if (yb > ys) { const yy = Math.max(ya, ys) - ys; w = Math.max(w, Math.sqrt(Math.max(R * R - yy * yy, 0)) + pad); }
  return w;
}
function subtract(segs, a, b) {
  const out = [];
  for (const [s, e] of segs) { if (b <= s || a >= e) out.push([s, e]); else { if (a > s) out.push([s, a]); if (b < e) out.push([b, e]); } }
  return out;
}
const q05 = (v) => Math.round(v / 0.05) * 0.05;

/** Staggered courses of bevelled blocks on a vertical face (face-local: x right, y up, front at z = 0, blocks behind it).
 *  o: {x0,x1,y0,y1, course, len, lenVar, depth, gap, bevel, color, colVar, jitter, holes, xRange(ya,yb)->[a,b], frame, mat, moss, r} */
export function masonry(pool, o) {
  const r = o.r, gap = o.gap ?? 0.04, mat = o.mat ?? W(0.9), bev = o.bevel ?? Math.min(o.course * 0.22, 0.07);
  const lenVar = o.lenVar ?? 0.6, jit = o.jitter ?? 0.015;
  let y = o.y0, row = o.row0 ?? 0;
  while (y < o.y1 - 0.03) {
    let ch = o.courseVar ? q05(o.course * (1 + r.s(o.courseVar))) : o.course;
    if (o.y1 - y - ch < o.course * 0.45) ch = o.y1 - y;
    const ya = y, yb = Math.min(y + ch, o.y1);
    let segs = [o.xRange ? o.xRange(ya, yb) : [o.x0, o.x1]];
    if (segs[0][1] - segs[0][0] < 0.12) break;
    for (const h of o.holes || []) { const hw = holeHW(h, ya, yb); if (hw > 0) segs = subtract(segs, h.x - hw, h.x + hw); }
    for (const [sa, sb] of segs) {
      let x = sa, first = true;
      while (x < sb - 0.03) {
        let L = o.len * (first && row % 2 ? 0.45 + r() * 0.3 : 1 - lenVar / 2 + r() * lenVar);
        first = false; L = Math.max(q05(L), 0.1);
        if (sb - x - L < o.len * 0.35) L = sb - x;
        if (L > sb - x) L = sb - x;
        emit(x + L / 2, (ya + yb) / 2, L, yb - ya);
        x += L;
      }
    }
    y = yb; row++;
  }
  function emit(cx, cy, L, H) {
    let w = Math.round((L - gap) / 0.05) * 0.05; if (w > L - 0.012) w -= 0.05; if (w < 0.05) w = Math.max(L - gap, 0.03);
    let h = Math.round((H - gap) / 0.02) * 0.02; if (h > H - 0.01) h -= 0.02; if (h < 0.03) h = Math.max(H - gap, 0.02);
    const geo = rbox(w, h, o.depth, bev);
    const col = tint(o.color, r, o.colVar ?? 0.16, 0.04, 0.01);
    if (o.moss && cy < o.moss && r() < 0.5) col.lerp(new THREE.Color("#5d6b3a"), r() * 0.35 * (1 - cy / o.moss));
    if (r() < 0.07) col.multiplyScalar(0.8);
    pool.add(geo, mat, V(cx, cy, -o.depth / 2 + r.s(jit)), { x: r.s(0.012), y: r.s(0.012), z: r.s(0.01) }, null, col, o.frame);
  }
}
/** wedge-shaped bevelled voussoirs around an arched opening (face-local frame) */
export function voussoirs(pool, h, o) {
  const r = o.r, ri = h.hw, k = h.ring, ro = ri + k, ys = h.y1 - h.hw;
  let N = Math.max(5, Math.round((PI * (ri + ro)) / 2 / (o.size ?? 0.5))); if (N % 2 === 0) N++;
  const bs = 0.025, gap = 0.045;
  const ti = (PI * ri) / N - gap - 2 * bs, to = (PI * ro) / N - gap - 2 * bs, kk = k - gap - 2 * bs;
  const geo = G("vs" + gk(ri, ro, N, o.depth), () => {
    const s = new THREE.Shape(); s.moveTo(-kk / 2, -ti / 2); s.lineTo(kk / 2, -to / 2); s.lineTo(kk / 2, to / 2); s.lineTo(-kk / 2, ti / 2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: o.depth - 2 * bs, bevelEnabled: true, bevelThickness: bs, bevelSize: bs, bevelSegments: 2 });
    g.translate(0, 0, -o.depth + bs); return g;
  });
  for (let i = 0; i < N; i++) {
    const a = (PI * (i + 0.5)) / N, key = i === (N - 1) / 2, rm = (ri + ro) / 2;
    const sc = key ? V(1.18, 1.12, 1.0) : V(1, 1, 1);
    const col = tint(o.color, r, 0.12, 0.03, 0.008); if (key) col.multiplyScalar(1.06);
    pool.add(geo, o.mat ?? W(0.88), V(h.x + Math.cos(a) * (rm + (key ? 0.06 : 0)), ys + Math.sin(a) * (rm + (key ? 0.06 : 0)), (key ? 0.1 : 0.05) + r.s(0.01)), { z: a }, sc, col, o.frame);
  }
}
/** solid slab with openings (extruded shape), front at z=0, back at z=-depth. top: polyline from right to left (default flat). */
export function slabGeo(w, h, depth, holes = [], top = null) {
  const key = "sl" + gk(w, h, depth) + JSON.stringify(holes) + JSON.stringify(top);
  return G(key, () => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0);
    const ground = holes.filter((o) => o.y0 <= 0.001).sort((a, b) => a.x - b.x);
    for (const o of ground) {
      s.lineTo(o.x - o.hw, 0);
      if (o.arch) { const ys = o.y1 - o.hw; s.lineTo(o.x - o.hw, ys); s.absarc(o.x, ys, o.hw, PI, 0, true); }
      else { s.lineTo(o.x - o.hw, o.y1); s.lineTo(o.x + o.hw, o.y1); }
      s.lineTo(o.x + o.hw, 0);
    }
    s.lineTo(w / 2, 0);
    for (const [x, y] of top || [[w / 2, h], [-w / 2, h]]) s.lineTo(x, y);
    s.closePath();
    for (const o of holes.filter((o) => o.y0 > 0.001)) {
      const p = new THREE.Path(); p.moveTo(o.x - o.hw, o.y0); p.lineTo(o.x + o.hw, o.y0);
      if (o.arch) { const ys = o.y1 - o.hw; p.lineTo(o.x + o.hw, ys); p.absarc(o.x, ys, o.hw, 0, PI, false); }
      else { p.lineTo(o.x + o.hw, o.y1); p.lineTo(o.x - o.hw, o.y1); }
      p.closePath(); s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
    g.translate(0, 0, -depth); return g;
  });
}
function slab(parent, w, h, depth, holes, mat, frame, top) {
  const m = mesh(parent, slabGeo(w, h, depth, holes, top), mat);
  if (frame) m.applyMatrix4(frame);
  return m;
}

// ================================================================== STONE ARCHITECTURE
/** Castle wall of individually varied stone blocks. holes: openings (see masonry). */
export function stoneWall({ length = 12, height = 4, thickness = 1.6, blockSize = 0.6, color = "#8e8a82", seed = 1, crenellations = true, holes = [], ring = 0.55 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed), t = thickness;
  g.name = "stoneWall";
  const fd = Math.min(0.32, t * 0.22), course = blockSize * 0.72;
  const mortar = M(shade(color, 0.55), 0.95);
  const hs = holes.map((h) => ({ ...h, ring: h.arch ? h.ring ?? ring : 0 }));
  slab(g, length - 0.08, height - 0.02, t - 0.1, hs, mortar, T(0, 0, t / 2 - 0.05));
  const base = { r, course, len: blockSize, depth: fd, color, moss: 1.2, y0: 0, y1: height };
  for (const side of [0, 1]) {
    const fr = faceFrame(side * PI, t / 2), hh = side ? hs.map((h) => ({ ...h, x: -h.x })) : hs;
    masonry(pool, { ...base, x0: -length / 2, x1: length / 2, holes: hh, frame: fr, row0: side });
    for (const h of hh) if (h.arch) voussoirs(pool, h, { r, depth: fd + 0.04, color: shade(color, 1.04), frame: fr, size: blockSize * 0.75 });
  }
  for (const s of [-1, 1]) masonry(pool, { ...base, x0: -t / 2, x1: t / 2, frame: faceFrame((s * PI) / 2, length / 2), row0: 1 });
  // string course + walkway / coping
  const sc = height - course * 0.5;
  for (const side of [-1, 1]) {
    let x = -length / 2;
    while (x < length / 2 - 0.05) { const L = Math.min(q05(blockSize * r.r(0.9, 1.5)), length / 2 - x); pool.add(rbox(Math.max(L - 0.04, 0.06), 0.2, fd + 0.14, 0.05), W(0.88), V(x + L / 2, sc, side * (t / 2 - fd / 2 + 0.07)), null, null, tint(color, r, 0.12)); x += L; }
  }
  for (let x = -length / 2; x < length / 2 - 0.05;) {
    const L = Math.min(q05(blockSize * r.r(1.0, 1.6)), length / 2 - x);
    for (const zz of [-1, 1]) pool.add(rbox(Math.max(L - 0.04, 0.06), 0.16, t / 2 - 0.03, 0.05), W(0.88), V(x + L / 2, height + 0.08, zz * t / 4), null, null, tint(shade(color, 1.05), r, 0.1));
    x += L;
  }
  if (crenellations) {
    const mw = blockSize * 1.7, cw = blockSize * 1.05, mh = blockSize * 1.45, md = Math.min(0.62, t * 0.38);
    const n = Math.max(1, Math.floor((length + cw) / (mw + cw))), span = n * mw + (n - 1) * cw;
    for (let i = 0; i < n; i++) {
      const cx = -span / 2 + mw / 2 + i * (mw + cw);
      masonry(pool, { r, course: mh / 2, len: mw / 1.6, lenVar: 0.3, depth: md, color, x0: cx - mw / 2, x1: cx + mw / 2, y0: height + 0.16, y1: height + 0.16 + mh, frame: T(0, 0, t / 2), row0: i });
      pool.add(rbox(mw + 0.14, 0.16, md + 0.14, 0.05), W(0.88), V(cx, height + 0.24 + mh, t / 2 - md / 2), null, null, tint(shade(color, 1.08), r, 0.08));
    }
    masonry(pool, { r, course: 0.32, len: blockSize, depth: 0.34, color, x0: -length / 2, x1: length / 2, y0: height + 0.16, y1: height + 0.8, frame: faceFrame(PI, t / 2) });
  }
  pool.build(g);
  g.userData.height = height; g.userData.thickness = t;
  return g;
}

/** stepped-shingle cone profile (lathe) — every row overlaps the next like tiles */
function shingleCone(Rb, H, rows, lip = 0.07, flare = 1.25, Rin = 0) {
  const pts = [[Math.max(Rin, 0.01), 0.02]], cone = (f) => [Rb * Math.pow(1 - f, flare), H * f];
  for (let i = 0; i < rows; i++) {
    const f0 = i / rows, f1 = (i + 1) / rows, [r0, y0] = cone(f0), [r1, y1] = cone(f1);
    pts.push([r0 + lip, y0 - 0.03], [r1 + 0.005, y1 - 0.02]);
  }
  pts.push([0.001, H]);
  return pts;
}

/** Round stone tower with corbelled upper drum and conical shingled roof */
export function tower({ radius = 2.2, height = 9, roofColor = "#c23b2c", color = "#8e8a82", seed = 3, blockSize = 0.62, roof = true } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "tower";
  const ch = blockSize * 0.72, dep = 0.34;
  mesh(g, cyl(radius - 0.12, radius - 0.12, height, 32), M(shade(color, 0.55), 0.95), 0, height / 2, 0);
  const ringRow = (R, y, h, n, off, col, d = dep) => {
    const arc = (2 * PI) / n, w = 2 * R * Math.sin(arc / 2) - 0.05, geo = rbox(q05(w), h - 0.045, d, Math.min(0.07, h * 0.2));
    for (let i = 0; i < n; i++) {
      const a = i * arc + off + r.s(arc * 0.03), c = tint(col, r, 0.16, 0.04, 0.01);
      if (y < 1.2 && r() < 0.4) c.lerp(new THREE.Color("#5d6b3a"), r() * 0.25);
      pool.add(geo, W(0.9), V(Math.sin(a) * (R - d / 2 + r.s(0.015)), y, Math.cos(a) * (R - d / 2 + r.s(0.015))), { y: a + r.s(0.01), z: r.s(0.01) }, null, c);
    }
  };
  const n = Math.max(10, Math.round((2 * PI * radius) / blockSize));
  for (let i = 0; i < 2; i++) ringRow(radius + 0.14, ch * 0.6 + i * ch * 1.1, ch * 1.1, n, (i * PI) / n, shade(color, 0.92), dep + 0.14);
  const rows = Math.floor((height - ch * 2.2) / ch);
  for (let i = 0; i < rows; i++) ringRow(radius, ch * 2.2 + ch * (i + 0.5), ch, n, i % 2 ? PI / n : 0, color);
  // arrow slits
  for (const [fy, a] of [[0.38, 0.35], [0.66, -0.5], [0.5, 2.4]]) {
    const y = height * fy, fr = RY(a);
    pool.add(rbox(0.14, 0.95, 0.1, 0.03), M("#16171c", 0.9), V(0, y, radius + 0.02), null, null, undefined, fr);
    for (const s of [-1, 1]) pool.add(rbox(0.2, 1.15, 0.42, 0.05), W(0.88), V(s * 0.19, y, radius - 0.12), null, null, tint(shade(color, 1.08), r, 0.08), fr);
    for (const s of [-1, 1]) pool.add(rbox(0.6, 0.16, 0.44, 0.05), W(0.88), V(0, y + s * 0.62, radius - 0.1), null, null, tint(shade(color, 1.1), r, 0.08), fr);
  }
  // corbels + upper drum
  const R2 = radius + 0.32, nc = Math.round((2 * PI * radius) / 0.55);
  for (let i = 0; i < nc; i++) {
    const a = (i / nc) * 2 * PI;
    for (let k = 0; k < 3; k++) pool.add(rbox(0.26, 0.2, 0.3 + k * 0.14, 0.05), W(0.88), V(Math.sin(a) * (radius + 0.04 + k * 0.07), height - 0.55 + k * 0.2, Math.cos(a) * (radius + 0.04 + k * 0.07)), { y: a }, null, tint(color, r, 0.12));
  }
  mesh(g, cyl(R2 - 0.15, R2 - 0.15, 1.6, 32), M(shade(color, 0.55), 0.95), 0, height + 0.6, 0);
  const n2 = Math.round((2 * PI * R2) / blockSize);
  ringRow(R2 + 0.06, height + 0.02, 0.22, n2, 0, shade(color, 1.06), dep + 0.1);
  for (let i = 0; i < 3; i++) ringRow(R2, height + 0.13 + ch * (i + 0.5), ch, n2, i % 2 ? PI / n2 : 0, color);
  const topY = height + 0.13 + ch * 3;
  const gl = glassMat(0);
  for (const a of [0.2, 2.3, 4.3]) {
    const fr = RY(a);
    pool.add(rbox(0.5, 0.75, 0.1, 0.03), gl, V(0, topY - ch * 1.6, R2 + 0.01), null, null, undefined, fr);
    pool.add(rbox(0.7, 0.14, 0.4, 0.04), W(0.88), V(0, topY - ch * 1.6 - 0.44, R2 - 0.08), null, null, tint(shade(color, 1.1), r, 0.06), fr);
    for (const s of [-1, 1]) pool.add(rbox(0.12, 0.95, 0.42, 0.04), W(0.88), V(s * 0.3, topY - ch * 1.6, R2 - 0.08), null, null, tint(shade(color, 1.1), r, 0.06), fr);
  }
  if (roof) {
    const Rb = R2 + 0.6, H = Rb * 2.0;
    const prof = shingleCone(Rb, H, 13, 0.075, 1.2, R2 - 0.2);
    mesh(g, lathe("roof" + gk(Rb, H), prof, 40), M(roofColor, 0.62, 0.0), 0, topY - 0.05, 0);
    mesh(g, torus(Rb - 0.02, 0.06, 6, 48), M(shade(roofColor, 0.6), 0.6), 0, topY + 0.02, 0, PI / 2);
    mesh(g, lathe("fin", [[0.001, 0], [0.1, 0.02], [0.06, 0.3], [0.13, 0.42], [0.001, 0.58], [0.02, 0.6], [0.015, 1.1], [0.001, 1.12]], 16), MAT.brass(), 0, topY + H - 0.2, 0);
    g.userData.top = topY + H + 0.9;
  } else {
    const nm = Math.round(n2 / 2);
    for (let i = 0; i < nm; i++) { const a = ((i + 0.5) / nm) * 2 * PI, w = 2 * R2 * Math.sin(PI / nm) * 0.55; pool.add(rbox(q05(w), 0.62, 0.5, 0.07), W(0.9), V(Math.sin(a) * (R2 - 0.25), topY + 0.31, Math.cos(a) * (R2 - 0.25)), { y: a }, null, tint(color, r, 0.14)); }
    g.userData.top = topY + 0.62;
  }
  pool.build(g);
  g.userData.setLit = (k) => { gl.emissiveIntensity = k; };
  return g;
}

/** plank door leaf (hinge at local x=0, extends to +x*dir) clipped by an arch */
function plankLeaf(parent, { hw, height, ys, archR, cx0, dir, wood, r, thick = 0.1, studs = true }) {
  const pool = new Pool(), n = Math.max(3, Math.round(hw / 0.22)), pw = hw / n;
  for (let i = 0; i < n; i++) {
    const xl = (i + 0.5) * pw, xg = cx0 + dir * xl;               // xg: x relative to arch centre
    const top = archR ? ys + Math.sqrt(Math.max(archR * archR - xg * xg, 0)) - 0.03 : height;
    const ht = q05(top);
    pool.add(rbox(pw - 0.02, ht, thick, 0.025), W(0.8), V(dir * xl, ht / 2, 0), null, null, tint(wood, r, 0.12, 0.03));
  }
  const iron = MAT.iron();
  for (const y of [0.45, height * 0.42, Math.min(height * 0.75, ys)]) {
    const w = hw - 0.12;
    pool.add(rbox(w, 0.11, 0.03, 0.012), iron, V(dir * (w / 2 + 0.04), y, thick / 2 + 0.012));
    if (studs) for (let x = 0.12; x < w; x += 0.2) pool.add(sph(0.025, 8, 6), iron, V(dir * x, y, thick / 2 + 0.03));
  }
  pool.build(parent);
}

/** Arched stone gatehouse with timber doors, voussoirs, crenellations and banners */
export function gate({ width = 3.2, height = 4.4, depth = 2.4, color = "#8e8a82", seed = 11, open = 0.55, banner = "#1f3f8f", wood = "#7a4f2e" } = {}) {
  const W2 = width + 4.6, H = height + 2.6, hw = width / 2;
  const g = stoneWall({ length: W2, height: H, thickness: depth, blockSize: 0.62, color, seed, crenellations: true, holes: [{ x: 0, hw, y0: 0, y1: height, arch: true, ring: 0.6 }] });
  g.name = "gate";
  const r = rng(seed + 5), ys = height - hw;
  // passage floor (cobbles)
  const pool = new Pool();
  for (let z = -depth / 2; z < depth / 2; z += 0.3) for (let x = -hw + 0.12; x < hw; x += 0.3) pool.add(rbox(0.26, 0.08, 0.26, 0.04), W(0.9), V(x + r.s(0.03), 0.02, z + 0.15), { y: r.s(0.2) }, null, tint("#77736c", r, 0.15));
  pool.build(g);
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group(); leaf.position.set(s * (hw - 0.04), 0, -depth * 0.12);
    plankLeaf(leaf, { hw: hw - 0.06, height, ys, archR: hw - 0.04, cx0: s * (hw - 0.04), dir: -s, wood, r });
    leaf.rotation.y = s * open * 1.2;
    mesh(leaf, torus(0.09, 0.018, 6, 16), MAT.iron(), -s * (hw - 0.35), 1.15, 0.08);
    g.add(leaf);
  }
  if (banner) {
    for (const s of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(s * (hw + 1.45), H - 0.55, depth / 2 + 0.08);
      const geo = G("banner", () => { const p = new THREE.PlaneGeometry(1.0, 2.4, 6, 12); const a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, 0.05 * Math.sin(x * 5 + y * 1.3) + 0.02 * y); if (y < -1.05) a.setY(i, y - (1 - Math.abs(x) * 2) * 0.25); } p.translate(0, -1.25, 0); p.computeVertexNormals(); return p; });
      mesh(b, geo, M(banner, 0.85, 0, { side: THREE.DoubleSide }));
      const chev = G("chev", () => { const sh = new THREE.Shape(); sh.moveTo(-0.38, -0.1); sh.lineTo(0, 0.22); sh.lineTo(0.38, -0.1); sh.lineTo(0.38, 0.08); sh.lineTo(0, 0.4); sh.lineTo(-0.38, 0.08); sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }); });
      mesh(b, chev, MAT.brass(), 0, -2.1, 0.06);
      mesh(b, G("crest", () => new THREE.CircleGeometry(0.22, 24)), M("#e8e2d0", 0.8), 0, -0.85, 0.07);
      mesh(b, cyl(0.03, 0.03, 1.3, 8), MAT.brass(), 0, 0, 0.02, 0, 0, PI / 2);
      for (const e of [-1, 1]) mesh(b, sph(0.05), MAT.brass(), e * 0.66, 0, 0.02);
      g.add(b);
    }
  }
  return shadowAll(g);
}

/** Stone tunnel portal (snowy mountain railway). Returns group with userData.lampPositions (local Vector3[]). */
export function tunnelPortal({ width = 5, height = 5.6, stone = "#8f949c", lanterns = true, icicles = true, snow = icicles, depth = 14, seed = 21 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "tunnelPortal";
  const hw = width / 2, Wf = width + 5.6, Hf = height + 2.4, fd = 0.36;
  const hole = { x: 0, hw, y0: 0, y1: height, arch: true, ring: 0.7 };
  slab(g, Wf - 0.1, Hf, depth, [hole], M(shade(stone, 0.45), 0.95), T(0, 0, -0.02));
  // inner barrel: dark falloff end cap
  mesh(g, G("tend", () => new THREE.PlaneGeometry(width + 0.2, height + 0.2)), M("#07080b", 1), 0, height / 2, -depth + 0.5);
  masonry(pool, { r, course: 0.46, len: 0.85, depth: fd, color: stone, x0: -Wf / 2, x1: Wf / 2, y0: 0, y1: Hf - 0.55, holes: [hole], frame: T(0, 0, 0), moss: 0 });
  voussoirs(pool, hole, { r, depth: fd + 0.06, color: shade(stone, 1.08), size: 0.48 });
  // reveal: first metre of the bore lined with blocks
  for (let k = 0; k < 3; k++) {
    const z = -fd - 0.25 - k * 0.5, n = 13;
    for (let i = 0; i <= n; i++) { const a = (PI * i) / n, x = Math.cos(a) * (hw + 0.06), y = height - hw + Math.sin(a) * (hw + 0.06); pool.add(rbox(0.16, q05((PI * hw) / n) - 0.04, 0.46, 0.05), W(0.9), V(x, y, z), { z: a }, null, tint(shade(stone, 0.8), r, 0.15)); }
    for (const s of [-1, 1]) for (let y = 0.25; y < height - hw; y += 0.46) pool.add(rbox(0.16, 0.42, 0.46, 0.05), W(0.9), V(s * (hw + 0.06), y, z), null, null, tint(shade(stone, 0.8), r, 0.15));
  }
  // pilasters
  for (const s of [-1, 1]) {
    const px = s * (hw + 1.75);
    masonry(pool, { r, course: 0.46, len: 0.5, lenVar: 0.3, depth: 0.62, color: shade(stone, 1.05), x0: px - 0.5, x1: px + 0.5, y0: 0, y1: Hf - 0.55, frame: T(0, 0, 0.3), row0: s > 0 ? 1 : 0 });
    pool.add(rbox(1.3, 0.5, 0.95, 0.08), W(0.9), V(px, 0.25, 0.1), null, null, tint(shade(stone, 0.9), r, 0.1));
  }
  // cornice (two stepped courses) + parapet
  const cy = Hf - 0.55;
  for (const [y, h, dz, d] of [[cy + 0.12, 0.24, 0.22, 0.75], [cy + 0.4, 0.32, 0.38, 1.05]]) {
    for (let x = -Wf / 2 - 0.25; x < Wf / 2 + 0.2;) { const L = Math.min(q05(r.r(0.7, 1.2)), Wf / 2 + 0.25 - x); pool.add(rbox(Math.max(L - 0.04, 0.1), h - 0.03, d, 0.06), W(0.88), V(x + L / 2, y, dz - d / 2 + 0.05), null, null, tint(shade(stone, 1.1), r, 0.1)); x += L; }
  }
  const capY = cy + 0.56;
  if (snow) {
    const sm = MAT.snow();
    mesh(g, rbox(Wf + 0.75, 0.32, 1.5, 0.15), sm, 0, capY + 0.1, -0.2);
    for (let x = -Wf / 2 - 0.2; x < Wf / 2 + 0.2; x += 0.45) pool.add(sph(0.3, 10, 6), sm, V(x + r.s(0.1), capY + 0.16, 0.45 + r.s(0.06)), null, V(1.3, 0.45 + r() * 0.25, 1));
  }
  if (icicles) {
    const ice = MAT.ice(), geo = G("icicle", () => { const c = new THREE.ConeGeometry(0.05, 1, 6, 1); c.translate(0, -0.5, 0); return c; });
    for (let x = -Wf / 2 - 0.2; x < Wf / 2 + 0.2; x += 0.09 + r() * 0.12) pool.add(geo, ice, V(x, cy + 0.24, 0.42 + r.s(0.04)), null, V(0.6 + r() * 0.8, 0.12 + Math.pow(r(), 2) * 0.75, 0.6 + r() * 0.8));
    for (let i = 0; i < 26; i++) { const a = PI * (0.08 + (0.84 * i) / 25), rr = hw + 0.05; pool.add(geo, ice, V(Math.cos(a) * rr, height - hw + Math.sin(a) * rr, 0.08), null, V(0.5 + r() * 0.5, 0.08 + Math.pow(r(), 2) * 0.4, 0.5 + r() * 0.5)); }
  }
  pool.build(g);
  const lampPositions = [];
  if (lanterns) {
    for (const s of [-1, 1]) {
      const L = lantern({ seed: seed + s });
      const bx = s * (hw + 0.95), by = height - hw + 0.1;
      L.position.set(bx, by - 0.48, 0.58); g.add(L);
      beam(g, V(bx, by + 0.12, 0.05), V(bx, by + 0.12, 0.62), 0.05, 0.06, MAT.iron());
      beam(g, V(bx, by - 0.35, 0.05), V(bx, by + 0.1, 0.5), 0.035, 0.035, MAT.iron());
      box(g, 0.2, 0.32, 0.06, MAT.iron(), bx, by, 0.05, 0.02);
      lampPositions.push(L.position.clone().add(L.userData.lightPos));
    }
  }
  g.userData.lampPositions = lampPositions;
  return shadowAll(g);
}

/** simple stone-walled mountain railway track. length along Z, centred. */
export function track({ length = 40, gauge = 1.44, seed = 31, ballast = "#7d756c", sleepers = "#5d4330" } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "track";
  const railGeo = G("rail" + length, () => {
    const s = new THREE.Shape();
    const p = [[-0.07, 0], [0.07, 0], [0.07, 0.015], [0.016, 0.03], [0.016, 0.1], [0.035, 0.11], [0.035, 0.15], [-0.035, 0.15], [-0.035, 0.11], [-0.016, 0.1], [-0.016, 0.03], [-0.07, 0.015]];
    s.moveTo(...p[0]); p.slice(1).forEach((q) => s.lineTo(...q)); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
    e.translate(0, 0, -length / 2); return e;
  });
  const bed = G("bed" + length, () => { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(1.5, 0.22); s.lineTo(-1.5, 0.22); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); e.translate(0, -0.02, -length / 2); return e; });
  mesh(g, bed, M(ballast, 0.95));
  for (let z = -length / 2 + 0.3; z < length / 2; z += 0.62) {
    pool.add(rbox(2.5, 0.13, 0.24, 0.03), W(0.85), V(r.s(0.03), 0.27, z + r.s(0.02)), { y: r.s(0.02) }, null, tint(sleepers, r, 0.18, 0.04));
    for (const s of [-1, 1]) {
      pool.add(rbox(0.26, 0.025, 0.2, 0.008), MAT.iron(), V(s * gauge / 2, 0.345, z));
      for (const e of [-1, 1]) pool.add(rbox(0.03, 0.05, 0.03, 0.01), MAT.iron(), V(s * gauge / 2 + e * 0.1, 0.36, z + e * 0.05));
    }
  }
  for (let i = 0; i < length * 70; i++) { const x = r.s(1.9), z = r.s(length / 2); pool.add(G("pebble", () => new THREE.DodecahedronGeometry(0.05, 0)), W(0.95), V(x, 0.2 - Math.max(0, Math.abs(x) - 1.4) * 0.35 + r() * 0.03, z), { x: r() * 3, y: r() * 3 }, 0.6 + r() * 0.9, tint(ballast, r, 0.25, 0.03)); }
  pool.build(g);
  for (const s of [-1, 1]) mesh(g, railGeo, MAT.steel(), s * gauge / 2, 0.355, 0);
  g.userData.railTop = 0.505;
  return shadowAll(g);
}

// ================================================================== SMALL PROPS
/** wall/hand lantern: iron frame, glowing glass, ring handle. userData.lightPos (local), userData.glass */
export function lantern({ size = 1, glow = 3.5, seed = 1 } = {}) {
  const g = new THREE.Group(), s = size, iron = MAT.iron(); g.name = "lantern";
  const gl = lampGlass(glow);
  mesh(g, lathe("lanb", [[0.001, 0], [0.1, 0], [0.11, 0.03], [0.09, 0.06], [0.001, 0.06]], 16), iron, 0, 0, 0).scale.setScalar(s);
  mesh(g, rbox(0.15 * s, 0.24 * s, 0.15 * s, 0.02 * s), gl, 0, 0.18 * s, 0).userData.noShadow = true;
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; mesh(g, rbox(0.025 * s, 0.27 * s, 0.025 * s, 0.006), iron, Math.sin(a) * 0.105 * s, 0.18 * s, Math.cos(a) * 0.105 * s, 0, a); }
  for (const y of [0.065, 0.3]) mesh(g, rbox(0.2 * s, 0.025 * s, 0.2 * s, 0.008), iron, 0, y * s, 0);
  mesh(g, lathe("lanr", [[0.001, 0], [0.14, 0], [0.13, 0.025], [0.04, 0.14], [0.04, 0.17], [0.001, 0.17]], 4), iron, 0, 0.31 * s, 0, 0, PI / 4).scale.setScalar(s);
  mesh(g, torus(0.05 * s, 0.01 * s, 6, 16), iron, 0, 0.53 * s, 0);
  g.userData.lightPos = V(0, 0.18 * s, 0); g.userData.glass = gl;
  return shadowAll(g);
}

/** stave barrel with iron hoops */
export function barrel({ seed = 1, wood = "#8b5a32", h = 1.0, r0 = 0.36 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "barrel";
  const N = 18, prof = []; const bul = (y) => r0 * (0.84 + 0.16 * Math.sin((y / h) * PI));
  for (let i = 0; i <= 8; i++) { const y = (i / 8) * h; prof.push([bul(y), y]); }
  for (let i = 8; i >= 0; i--) { const y = (i / 8) * h; prof.push([bul(y) - 0.035, y]); }
  prof.push(prof[0]);
  const stave = G("stave" + gk(h, r0), () => new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 2, 0, (2 * PI) / N - 0.025));
  for (let i = 0; i < N; i++) pool.add(stave, W(0.75), V(0, 0, 0), { y: (i * 2 * PI) / N }, null, tint(wood, r, 0.16, 0.04));
  pool.build(g);
  mesh(g, cyl(r0 * 0.82, r0 * 0.82, 0.04, 20), M(shade(wood, 0.8), 0.8), 0, h - 0.05, 0);
  mesh(g, cyl(r0 * 0.8, r0 * 0.8, h * 0.9, 16), M("#2a1d14", 1), 0, h / 2, 0);
  for (const f of [0.08, 0.27, 0.73, 0.92]) mesh(g, torus(bul(f * h) + 0.004, 0.018, 6, 36), MAT.iron(), 0, f * h, 0, PI / 2).scale.set(1, 1, 1.4);
  return shadowAll(g);
}

/** framed plank crate */
export function crate({ seed = 1, size = 0.8, wood = "#b3814b" } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed), s = size, fw = 0.09; g.name = "crate";
  mesh(g, rbox(s - 0.06, s - 0.06, s - 0.06, 0.02), M(shade(wood, 0.6), 0.9), 0, s / 2, 0);
  const faces = [[0, 0], [PI / 2, 0], [PI, 0], [-PI / 2, 0]];
  const np = 4, ph = (s - 2 * fw) / np;
  for (const [a] of faces) {
    const fr = RY(a);
    for (let i = 0; i < np; i++) pool.add(rbox(s - 2 * fw + 0.02, ph - 0.012, 0.035, 0.01), W(0.8), V(0, fw + ph * (i + 0.5), s / 2 - 0.035), null, null, tint(wood, r, 0.15, 0.04), fr);
  }
  for (let i = 0; i < np; i++) pool.add(rbox(ph - 0.012, 0.035, s - 2 * fw + 0.02, 0.01), W(0.8), V(-s / 2 + fw + ph * (i + 0.5), s - 0.035, 0), null, null, tint(wood, r, 0.15, 0.04));
  const ec = shade(wood, 0.85);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    pool.add(rbox(s, fw, fw, 0.02), W(0.8), V(0, s / 2 + a * (s / 2 - fw / 2), b * (s / 2 - fw / 2) * 1.02), null, null, tint(ec, r, 0.1));
    pool.add(rbox(fw, s - 0.002, fw, 0.02), W(0.8), V(a * (s / 2 - fw / 2) * 1.02, s / 2, b * (s / 2 - fw / 2) * 1.02), null, null, tint(ec, r, 0.1));
    pool.add(rbox(fw, fw, s - 0.004, 0.02), W(0.8), V(a * (s / 2 - fw / 2) * 1.02, s / 2 + b * (s / 2 - fw / 2), 0), null, null, tint(ec, r, 0.1));
  }
  const dl = Math.hypot(s - 2 * fw, s - 2 * fw);
  for (const a of [0, PI]) pool.add(rbox(dl - 0.04, fw * 0.85, 0.03, 0.01), W(0.8), V(0, s / 2, s / 2 + 0.002), { z: PI / 4 }, null, tint(ec, r, 0.1), RY(a));
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [0, PI]) pool.add(sph(0.012, 6, 4), MAT.iron(), V(a * (s / 2 - fw / 2), s / 2 + b * (s / 2 - fw / 2), s / 2 + 0.01), null, null, undefined, RY(c));
  pool.build(g);
  return shadowAll(g);
}

/** picket fence along X from -length/2..length/2 */
export function fence({ length = 6, color = "#efe9dc", seed = 1, height = 1.0 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "fence";
  const picket = G("picket" + height, () => { const s = new THREE.Shape(); const w = 0.05; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, height - 0.08); s.lineTo(0, height); s.lineTo(-w, height - 0.08); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }); });
  const np = Math.max(2, Math.round(length / 1.8) + 1);
  for (let i = 0; i < np; i++) { const x = -length / 2 + (i / (np - 1)) * length; pool.add(rbox(0.12, height + 0.1, 0.12, 0.025), W(0.8), V(x, (height + 0.1) / 2, -0.06), { y: r.s(0.04) }, null, tint(color, r, 0.06)); pool.add(rbox(0.16, 0.05, 0.16, 0.02), W(0.8), V(x, height + 0.12, -0.06), null, null, tint(color, r, 0.06)); }
  for (const y of [0.25, height - 0.25]) pool.add(rbox(length, 0.08, 0.045, 0.015), W(0.8), V(0, y, -0.01), null, null, tint(color, r, 0.04));
  for (let x = -length / 2 + 0.1; x < length / 2 - 0.05; x += 0.16) pool.add(picket, W(0.8), V(x, 0.02, 0.02), { z: r.s(0.025) }, V(1, 0.92 + r() * 0.1, 1), tint(color, r, 0.08, 0.02));
  pool.build(g);
  return shadowAll(g);
}

/** park/station bench with cast-iron sides and wooden slats */
export function bench({ length = 1.8, wood = "#9b6436", seed = 1 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "bench";
  const side = G("benchside", () => {
    const s = new THREE.Shape(); s.moveTo(-0.28, 0); s.lineTo(-0.2, 0); s.quadraticCurveTo(-0.15, 0.25, -0.2, 0.44); s.lineTo(0.18, 0.44); s.quadraticCurveTo(0.12, 0.25, 0.2, 0); s.lineTo(0.27, 0);
    s.quadraticCurveTo(0.2, 0.3, 0.26, 0.48); s.lineTo(0.3, 0.92); s.lineTo(0.24, 0.92); s.lineTo(0.2, 0.5); s.lineTo(-0.26, 0.5); s.quadraticCurveTo(-0.22, 0.25, -0.28, 0); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); e.translate(0, 0, -0.02); e.rotateY(-PI / 2); return e;
  });
  for (const s of [-1, 1]) mesh(g, side, MAT.iron(), s * (length / 2 - 0.15), 0, 0);
  for (let i = 0; i < 4; i++) pool.add(rbox(length, 0.04, 0.1, 0.015), W(0.75), V(0, 0.48, 0.22 - i * 0.125), null, null, tint(wood, r, 0.12));
  for (let i = 0; i < 3; i++) pool.add(rbox(length, 0.1, 0.035, 0.015), W(0.75), V(0, 0.6 + i * 0.13, -0.24 - i * 0.017), { x: -0.13 }, null, tint(wood, r, 0.12));
  pool.build(g);
  return shadowAll(g);
}

// ================================================================== WINDOWS / DOORS (shared by cabin + house)
/** window in a face frame: opening centred at (x, y0..y1), front plane z=0. opts: frame colour, shutters, sill, flowers */
function windowUnit(parent, pool, { x, hw, y0, y1, glass, frameCol = "#f3ede0", shutters, sill = "#d9d2c4", flowers, r, fr, depth = 0.12, archTop = false }) {
  const h = y1 - y0, cy = (y0 + y1) / 2, ft = 0.075;
  const P = (geo, mat, px, py, pz, rot, scl, col) => pool.add(geo, mat, V(px, py, pz), rot, scl, col, fr);
  P(rbox(hw * 2 - 0.02, h - 0.02, 0.03, 0.01), glass, x, cy, -depth);
  const fm = W(0.55);
  const fcol = new THREE.Color(frameCol);
  P(rbox(ft, h + ft, 0.1, 0.02), fm, x - hw - ft / 2 + 0.02, cy, -0.03, null, null, fcol);
  P(rbox(ft, h + ft, 0.1, 0.02), fm, x + hw + ft / 2 - 0.02, cy, -0.03, null, null, fcol);
  P(rbox(hw * 2 + 2 * ft, ft, 0.1, 0.02), fm, x, y1 + ft / 2 - 0.02, -0.03, null, null, fcol);
  P(rbox(0.04, h, 0.05, 0.012), fm, x, cy, -depth + 0.03, null, null, fcol);
  P(rbox(hw * 2, 0.04, 0.05, 0.012), fm, x, y0 + h * 0.62, -depth + 0.03, null, null, fcol);
  P(rbox(hw * 2 + 0.3, 0.07, 0.22, 0.02), W(0.8), x, y0 - 0.02, 0.06, null, null, new THREE.Color(sill));
  if (shutters) {
    for (const s of [-1, 1]) {
      const sx = x + s * (hw + ft + hw / 2 + 0.03);
      P(rbox(hw - 0.02, h + 0.05, 0.05, 0.015), W(0.6), sx, cy, 0.03, { y: s * 0.12 }, null, tint(shutters, r, 0.05));
      for (let k = 0; k < 7; k++) P(rbox(hw - 0.12, 0.035, 0.03, 0.01), W(0.6), sx, y0 + 0.12 + (k * (h - 0.2)) / 6, 0.065, { x: 0.35, y: s * 0.12 }, null, tint(shade(shutters, 0.85), r, 0.05));
    }
  }
  if (flowers) {
    P(rbox(hw * 2 + 0.2, 0.2, 0.22, 0.03), W(0.8), x, y0 - 0.16, 0.18, null, null, tint("#7b4a2c", r, 0.1));
    for (let k = 0; k < 9; k++) {
      P(sph(0.09, 8, 6), W(0.8), x + r.s(hw), y0 - 0.02 + r() * 0.06, 0.16 + r.s(0.05), null, null, tint("#3f7a34", r, 0.2));
      P(sph(0.045, 6, 4), W(0.7), x + r.s(hw), y0 + 0.07 + r() * 0.06, 0.2 + r.s(0.05), null, null, new THREE.Color(r.pick(["#e2463a", "#f2c12e", "#f4f0ea", "#d6589a"])));
    }
  }
}
/** panelled / planked door in a face frame */
function doorUnit(parent, pool, { x, hw, y0, y1, color = "#6b3b26", frameCol = "#f3ede0", r, fr, planked = false, transom, glass, steps = 2, stepCol = "#a29b90" }) {
  const P = (geo, mat, px, py, pz, rot, scl, col) => pool.add(geo, mat, V(px, py, pz), rot, scl, col, fr);
  const h = y1 - y0, ft = 0.1, dh = transom ? h - 0.42 : h;
  if (planked) { const n = Math.round((hw * 2) / 0.18); for (let i = 0; i < n; i++) P(rbox((hw * 2) / n - 0.015, dh, 0.06, 0.015), W(0.8), x - hw + ((i + 0.5) * hw * 2) / n, y0 + dh / 2, -0.1, null, null, tint(color, r, 0.12)); for (const yy of [0.3, dh - 0.3]) P(rbox(hw * 2 - 0.1, 0.12, 0.04, 0.015), W(0.8), x, y0 + yy, -0.05, null, null, tint(shade(color, 0.9), r, 0.05)); P(rbox(0.1, Math.hypot(hw * 2 - 0.2, dh - 0.6), 0.04, 0.015), W(0.8), x, y0 + dh / 2, -0.05, { z: Math.atan2(hw * 2 - 0.2, dh - 0.6) }, null, tint(shade(color, 0.9), r, 0.05)); }
  else {
    P(rbox(hw * 2, dh, 0.07, 0.02), W(0.5), x, y0 + dh / 2, -0.1, null, null, new THREE.Color(color));
    for (const px of [-1, 1]) for (const py of [0.28, 0.68]) P(rbox(hw * 0.7, dh * 0.3, 0.04, 0.02), W(0.5), x + px * hw * 0.45, y0 + dh * py, -0.06, null, null, new THREE.Color(shade(color, 1.12)));
  }
  P(sph(0.04, 10, 8), MAT.brass(), x + hw * 0.72, y0 + dh * 0.48, -0.03);
  if (transom) { P(rbox(hw * 2 - 0.04, 0.34, 0.03, 0.01), glass, x, y1 - 0.2, -0.1); P(rbox(hw * 2, 0.06, 0.08, 0.015), W(0.55), x, y1 - 0.4, -0.07, null, null, new THREE.Color(frameCol)); }
  const fc = new THREE.Color(frameCol);
  for (const s of [-1, 1]) P(rbox(ft, h + ft, 0.14, 0.025), W(0.55), x + s * (hw + ft / 2 - 0.01), y0 + h / 2, -0.03, null, null, fc);
  P(rbox(hw * 2 + 2 * ft + 0.1, ft + 0.04, 0.18, 0.03), W(0.55), x, y1 + ft / 2, -0.01, null, null, fc);
  for (let i = 0; i < steps; i++) P(rbox(hw * 2 + 0.7 - i * 0.2, y0 / steps, 0.4 + (steps - 1 - i) * 0.32, 0.04), W(0.9), x, (y0 / steps) * (i + 0.5), 0.2 + ((steps - 1 - i) * 0.32) / 2, null, null, tint(stepCol, r, 0.08));
}

// ================================================================== CABIN
/** Log cabin with crossed corner logs, shingled gable roof, chimney, door, shuttered windows, optional snow. */
export function cabin({ w = 5, d = 4, h = 2.6, wood = "#8a5a36", roofColor = "#6e4b3a", snow = false, seed = 4, lit = 0 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "cabin";
  const glass = glassMat(lit), rl = 0.15, sp = rl * 1.82, over = 0.32, pitch = (34 * PI) / 180;
  const ridge = h + (d / 2 + 0.05) * Math.tan(pitch);
  const logGeo = (L) => G("log" + gk(L), () => { const b = 0.04; return new THREE.LatheGeometry([[0.001, -L / 2], [rl - b, -L / 2], [rl, -L / 2 + b], [rl, L / 2 - b], [rl - b, L / 2], [0.001, L / 2]].map(([a, c]) => new THREE.Vector2(a, c)), 14); });
  const endGeo = G("logend", () => new THREE.CircleGeometry(rl - 0.035, 14));
  const front = [{ x: -w * 0.2, hw: 0.5, y0: 0.18, y1: 2.05 }, { x: w * 0.22, hw: 0.48, y0: 0.95, y1: 1.85 }];
  const side = [{ x: 0, hw: 0.45, y0: 0.95, y1: 1.8 }];
  const walls = [[0, d / 2, w, front], [PI, d / 2, w, []], [PI / 2, w / 2, d, side], [-PI / 2, w / 2, d, []]];
  walls.forEach(([a, dist, len, ops], wi) => {
    const fr = faceFrame(a, dist - rl), along = wi < 2, off = along ? 0 : sp / 2;
    for (let i = 0; ; i++) {
      const y = rl + off + i * sp;
      let x0 = -len / 2 - over, x1 = len / 2 + over;
      if (y > h) { if (along) break; const hwz = (ridge - y - rl * 1.4) / Math.tan(pitch); if (hwz < 0.25) break; x0 = -hwz; x1 = hwz; }
      let segs = [[x0, x1]];
      for (const o of ops) if (y + rl > o.y0 && y - rl < o.y1) segs = subtract(segs, o.x - o.hw - 0.08, o.x + o.hw + 0.08);
      for (const [a0, b0] of segs) {
        const L = Math.round((b0 - a0) / 0.05) * 0.05; if (L < 0.2) continue;
        pool.add(logGeo(L), W(0.82), V((a0 + b0) / 2, y, 0), { z: PI / 2, x: r.s(0.01) }, null, tint(wood, r, 0.14, 0.04, 0.01), fr);
        if (y <= h) for (const [ex, s] of [[a0, -1], [b0, 1]]) if (Math.abs(ex) > len / 2) pool.add(endGeo, W(0.8), V(ex + s * 0.002, y, 0), { y: (s * PI) / 2 }, null, tint("#d2a36a", r, 0.1), fr);
      }
    }
    pool.add(rbox(len - 0.1, h, 0.1, 0.03), M(shade(wood, 0.45), 0.9), V(0, h / 2, -0.12), null, null, undefined, fr);
    for (const o of ops) {
      if (o.y0 < 0.5) doorUnit(g, pool, { ...o, color: shade(wood, 0.85), frameCol: shade(wood, 0.7), r, fr: faceFrame(a, dist + 0.02), planked: true, steps: 1, stepCol: "#8c8780" });
      else windowUnit(g, pool, { ...o, glass, frameCol: shade(wood, 0.62), shutters: shade(roofColor, 1.25), sill: shade(wood, 0.7), r, fr: faceFrame(a, dist + 0.04) });
    }
  });
  // roof: deck + shingle rows + ridge
  const run = d / 2 + 0.55, sl = run / Math.cos(pitch), eaveY = ridge - run * Math.tan(pitch) + 0.12, RL = w + 2 * over + 0.5;
  for (const s of [-1, 1]) {
    const up = V(0, Math.sin(pitch), -s * Math.cos(pitch)), nrm = V(0, Math.cos(pitch), s * Math.sin(pitch));
    const base = V(0, eaveY, s * run);
    const deck = mesh(g, rbox(RL, 0.12, sl + 0.1, 0.04), M(shade(roofColor, 0.7), 0.85));
    deck.position.copy(base).addScaledVector(up, sl / 2).addScaledVector(nrm, -0.04); deck.rotation.x = s * pitch;
    const rows = Math.floor(sl / 0.26);
    for (let k = 0; k < rows; k++) {
      let x = -RL / 2 + (k % 2 ? 0.12 : 0);
      while (x < RL / 2 - 0.05) {
        const sw = Math.min(q05(r.r(0.25, 0.45)), RL / 2 - x); if (sw < 0.1) break;
        const p = base.clone().addScaledVector(up, 0.17 + k * 0.26).addScaledVector(nrm, 0.05); p.x = x + sw / 2;
        pool.add(rbox(Math.max(sw - 0.025, 0.06), 0.045, 0.36, 0.015), W(0.78), p, { x: s * (pitch + 0.07) }, null, tint(roofColor, r, 0.18, 0.04));
        x += sw;
      }
    }
    if (snow) {
      const sn = mesh(g, rbox(RL - 0.1, 0.16, sl - 0.15, 0.07), MAT.snow());
      sn.position.copy(base).addScaledVector(up, sl / 2 + 0.05).addScaledVector(nrm, 0.13); sn.rotation.x = s * pitch;
      for (let x = -RL / 2 + 0.15; x < RL / 2 - 0.1; x += 0.28) { const p = base.clone().addScaledVector(up, 0.16).addScaledVector(nrm, 0.13); p.x = x + r.s(0.05); pool.add(sph(0.2, 16, 8), MAT.snow(), p, { x: s * pitch }, V(1.0 + r() * 0.4, 0.45 + r() * 0.25, 0.9)); }
      for (let k = 0; k < 14; k++) { const p = base.clone().addScaledVector(up, 0.5 + r() * (sl - 0.8)).addScaledVector(nrm, 0.2); p.x = r.s(RL / 2 - 0.4); pool.add(sph(0.35, 18, 8), MAT.snow(), p, { x: s * pitch }, V(1.4 + r(), 0.22, 1.0 + r() * 0.5)); }
      const ice = MAT.ice(), ig = G("icicle", () => { const c = new THREE.ConeGeometry(0.05, 1, 6, 1); c.translate(0, -0.5, 0); return c; });
      for (let x = -RL / 2 + 0.1; x < RL / 2; x += 0.1 + r() * 0.2) { const p = base.clone().addScaledVector(up, 0.06); p.x = x; p.y -= 0.03; pool.add(ig, ice, p, null, V(0.35 + r() * 0.35, 0.08 + Math.pow(r(), 2) * 0.4, 0.35 + r() * 0.35)); }
    }
  }
  box(g, RL + 0.05, 0.14, 0.22, M(shade(roofColor, 0.6), 0.8), 0, ridge + 0.22, 0, 0.04);
  if (snow) mesh(g, G("ridgesnow" + gk(RL), () => new THREE.CapsuleGeometry(0.16, RL - 0.4, 4, 10)), MAT.snow(), 0, ridge + 0.27, 0, 0, 0, PI / 2).scale.set(1, 1, 1.4);
  for (const sx of [-1, 1]) for (const s of [-1, 1]) beam(g, V(sx * (RL / 2 + 0.02), eaveY - 0.08, s * (run + 0.02)), V(sx * (RL / 2 + 0.02), ridge + 0.14, 0), 0.07, 0.24, M(shade(wood, 0.7), 0.8), 0.025);
  // stone chimney on the left gable
  const cx = -w / 2 - over - 0.25, cz = -d * 0.1, cw = 0.85, ch = ridge + 0.9;
  for (const [a, dist] of [[0, cw / 2], [PI, cw / 2], [PI / 2, cw / 2], [-PI / 2, cw / 2]]) masonry(pool, { r, course: 0.26, len: 0.36, lenVar: 0.7, depth: 0.16, color: "#8b857c", courseVar: 0.2, x0: -cw / 2, x1: cw / 2, y0: 0, y1: ch, frame: T(cx, 0, cz).multiply(faceFrame(a, dist)), row0: a > 0 ? 1 : 0 });
  box(g, cw - 0.2, ch, cw - 0.2, M("#4b4742", 0.95), cx, ch / 2, cz);
  box(g, cw + 0.18, 0.14, cw + 0.18, M("#7a756d", 0.9), cx, ch + 0.07, cz, 0.04);
  box(g, 0.45, 0.2, 0.45, M("#26221f", 0.9), cx, ch + 0.2, cz, 0.04);
  if (snow) { box(g, cw + 0.25, 0.14, cw + 0.25, MAT.snow(), cx, ch + 0.2, cz, 0.07); for (const o of [...front.filter((o) => o.y0 > 0.5)]) mesh(g, G("sillsnow", () => new THREE.CapsuleGeometry(0.06, 1.0, 3, 8)), MAT.snow(), o.x, o.y0 + 0.04, d / 2 + 0.12, 0, 0, PI / 2); }
  // porch: log bench + barrel + lantern
  const L = lantern({ seed }); L.position.set(front[0].x + 0.85, 1.75, d / 2 + 0.12); g.add(L);
  g.userData.lampPositions = [L.position.clone().add(L.userData.lightPos)];
  pool.build(g);
  g.userData.setLit = (k) => { glass.emissiveIntensity = k; };
  return shadowAll(g);
}

// ================================================================== HOUSE
/** Town house. style 'brick' | 'plaster' | 'timber'. Windows have per-house glass (userData.setLit(k) for night glow). */
export function house({ style = "plaster", floors = 2, w = 6, d = 5, roofColor = "#b5483a", wall, trim = "#f3ede0", shutters = "#3f6e8c", seed = 5, lit = 0 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "house";
  const glass = glassMat(lit), fh = 2.75, pl = 0.35, H = pl + floors * fh, pitch = (40 * PI) / 180;
  const ridge = H + (d / 2) * Math.tan(pitch);
  const wallCol = wall ?? { brick: "#a65a3f", plaster: "#efe0c2", timber: "#f2e8d2" }[style];
  const beamC = "#4a3326", stoneC = "#c9c0b0";
  const faces = [
    { a: 0, dist: d / 2, fw: w, door: true }, { a: PI, dist: d / 2, fw: w }, { a: PI / 2, dist: w / 2, fw: d, gable: true }, { a: -PI / 2, dist: w / 2, fw: d, gable: true },
  ];
  for (const f of faces) {
    const n = Math.max(1, Math.floor(f.fw / 1.75)), ops = [];
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
      const x = -f.fw / 2 + ((i + 0.5) * f.fw) / n;
      if (f.door && fl === 0 && Math.abs(x) < 0.9) continue;
      ops.push({ x, hw: 0.42, y0: pl + fl * fh + 0.85, y1: pl + fl * fh + 2.15 });
    }
    if (f.door) ops.push({ x: 0, hw: 0.58, y0: pl, y1: pl + 2.35, door: true, arch: style === "brick" });
    if (f.gable && d > 3.5) ops.push({ x: 0, hw: 0.3, y0: H + 0.35, y1: H + 1.05 });
    f.ops = ops;
    const fr = faceFrame(f.a, f.dist);
    const top = f.gable ? [[f.fw / 2, H], [0, ridge], [-f.fw / 2, H]] : null;
    const holes = ops.map((o) => ({ x: o.x, hw: o.hw, y0: o.y0, y1: o.y1, arch: o.arch }));
    slab(g, f.fw, H, 0.3, holes, style === "brick" ? M("#b9b0a3", 0.95) : M(wallCol, 0.92), fr, top);
    if (style === "brick") {
      const mh = ops.map((o) => ({ ...o, hw: o.hw + 0.1, y1: o.arch ? o.y1 : o.y1 + 0.3, ring: o.arch ? 0.26 : 0 }));
      masonry(pool, { r, course: 0.15, len: 0.38, lenVar: 0.25, depth: 0.1, gap: 0.022, bevel: 0.025, color: wallCol, colVar: 0.2, jitter: 0.006, x0: -f.fw / 2 - 0.05, x1: f.fw / 2 + 0.05, y0: pl, y1: f.gable ? ridge : H, holes: mh, frame: faceFrame(f.a, f.dist + 0.1), xRange: f.gable ? (ya, yb) => (yb <= H ? [-f.fw / 2 - 0.05, f.fw / 2 + 0.05] : ((hw) => [-hw, hw])((ridge - yb) / Math.tan(pitch) - 0.05)) : null });
      for (const o of mh) if (!o.arch) { const nb = Math.round((o.hw * 2) / 0.13); for (let i = 0; i < nb; i++) pool.add(rbox((o.hw * 2) / nb - 0.02, 0.28, 0.12, 0.025), W(0.85), V(o.x - o.hw + ((i + 0.5) * o.hw * 2) / nb, o.y1 - 0.15, -0.05), null, null, tint(shade(wallCol, 0.85), r, 0.15), faceFrame(f.a, f.dist + 0.1)); }
        else voussoirs(pool, { ...o, hw: o.hw - 0.1, ring: 0.36 }, { r, depth: 0.14, color: shade(wallCol, 0.85), size: 0.14, frame: faceFrame(f.a, f.dist + 0.1) });
    }
    if (style === "timber") {
      const tf = faceFrame(f.a, f.dist + 0.06), bm = W(0.75);
      const B = (x0, y0, x1, y1) => { const a = V(x0, y0, -0.03), b = V(x1, y1, -0.03), dd = b.clone().sub(a), L = dd.length(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dd.normalize()); pool.add(rbox(0.16, 0.16, L, 0.03), bm, a.clone().add(b).multiplyScalar(0.5), q, null, tint(beamC, r, 0.15), tf); };
      for (let fl = 0; fl <= floors; fl++) B(-f.fw / 2, pl + fl * fh - (fl ? 0.08 : -0.08), f.fw / 2, pl + fl * fh - (fl ? 0.08 : -0.08));
      for (let fl = 0; fl < floors; fl++) {
        const y0 = pl + fl * fh + 0.08, y1 = pl + (fl + 1) * fh - 0.16;
        const xs = [-f.fw / 2 + 0.08, f.fw / 2 - 0.08];
        for (const o of ops) if (o.y0 < y1 && o.y1 > y0) { xs.push(o.x - o.hw - 0.16, o.x + o.hw + 0.16); if (!o.door) { B(o.x - o.hw - 0.08, o.y0 - 0.1, o.x + o.hw + 0.08, o.y0 - 0.1); B(o.x - o.hw - 0.08, o.y1 + 0.1, o.x + o.hw + 0.08, o.y1 + 0.1); } else B(o.x - o.hw - 0.08, o.y1 + 0.1, o.x + o.hw + 0.08, o.y1 + 0.1); }
        xs.sort((a, b) => a - b);
        xs.forEach((x) => B(x, y0, x, y1));
        for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.75 && !ops.some((o) => o.x > a && o.x < b && o.y0 < y1 && o.y1 > y0)) { if (i % 2) B(a + 0.1, y0 + 0.1, b - 0.1, y1 - 0.1); else B(a + 0.1, y1 - 0.1, b - 0.1, y0 + 0.1); } }
      }
      if (f.gable) { B(0, H, 0, ridge - 0.3); B(-f.fw / 2 + 0.4, H + 0.1, -0.15, ridge - 0.5); B(f.fw / 2 - 0.4, H + 0.1, 0.15, ridge - 0.5); }
    }
    if (style !== "brick") {
      // plinth + floor bands
      pool.add(rbox(f.fw + 0.16, pl + 0.05, 0.12, 0.03), W(0.9), V(0, (pl + 0.05) / 2, 0.0), null, null, tint(stoneC, r, 0.05), fr);
      if (style === "plaster") for (let fl = 1; fl <= floors; fl++) pool.add(rbox(f.fw + 0.14, 0.16, 0.1, 0.03), W(0.7), V(0, pl + fl * fh - 0.1, 0.03), null, null, new THREE.Color(trim), fr);
    }
    for (const o of ops) {
      const wf = faceFrame(f.a, f.dist + (style === "brick" ? 0.1 : 0.04));
      if (o.door) doorUnit(g, pool, { ...o, color: style === "timber" ? "#5a3a28" : shade(roofColor, 0.55), frameCol: style === "timber" ? beamC : trim, r, fr: wf, transom: true, glass, steps: 2, planked: style === "timber" });
      else windowUnit(g, pool, { ...o, glass, frameCol: style === "timber" ? "#efe6d4" : trim, shutters: style === "plaster" && o.y1 < ridge - 1 && o.y0 < H ? shutters : null, sill: stoneC, flowers: style !== "brick" && o.y0 < pl + 1.5 && !f.gable && r() < 0.7, r, fr: wf });
    }
  }
  if (style === "plaster") {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0, y = pl + 0.2; y < H - 0.1; i++, y += 0.36) {
      const long = (i + (sx * sz > 0 ? 0 : 1)) % 2 === 0, L1 = long ? 0.6 : 0.36, L2 = long ? 0.36 : 0.6, c = tint(stoneC, r, 0.07);
      pool.add(rbox(L1, 0.32, 0.12, 0.03), W(0.9), V(sx * (w / 2 - L1 / 2 + 0.06), y, sz * (d / 2 + 0.03)), null, null, c);
      pool.add(rbox(0.12, 0.32, L2, 0.03), W(0.9), V(sx * (w / 2 + 0.03), y, sz * (d / 2 - L2 / 2 + 0.06)), null, null, c);
    }
  }
  // roof
  const run = d / 2 + 0.5, sl = run / Math.cos(pitch), RL = w + 0.7, base0 = ridge - run * Math.tan(pitch);
  for (const s of [-1, 1]) {
    const up = V(0, Math.sin(pitch), -s * Math.cos(pitch)), nrm = V(0, Math.cos(pitch), s * Math.sin(pitch)), base = V(0, base0 + 0.12, s * run);
    const deck = mesh(g, rbox(RL, 0.14, sl + 0.05, 0.04), M(shade(roofColor, 0.55), 0.85));
    deck.position.copy(base).addScaledVector(up, sl / 2); deck.rotation.x = s * pitch;
    const tw = 0.31, rows = Math.floor((sl - 0.1) / 0.25);
    for (let k = 0; k < rows; k++) for (let x = -RL / 2 + tw / 2 + (k % 2 ? tw / 2 : 0); x < RL / 2 - tw / 2 + 0.01; x += tw) {
      const p = base.clone().addScaledVector(up, 0.2 + k * 0.25).addScaledVector(nrm, 0.1); p.x = x;
      pool.add(rbox(tw - 0.02, 0.05, 0.34, 0.022), W(0.6), p, { x: s * (pitch + 0.08) }, null, tint(roofColor, r, 0.16, 0.05));
    }
    box(g, RL, 0.22, 0.06, M(trim, 0.6), 0, base.y - 0.08, s * (run + 0.03), 0.02);
  }
  for (let x = -RL / 2 + 0.2; x < RL / 2; x += 0.38) pool.add(G("ridgetile", () => { const c = new THREE.CylinderGeometry(0.15, 0.17, 0.4, 12, 1, false, 0, PI); c.rotateZ(PI / 2); c.rotateX(PI / 2); return c; }), W(0.6), V(x, ridge + 0.17, 0), { x: PI / 2 }, null, tint(shade(roofColor, 0.85), r, 0.1));
  for (const sx of [-1, 1]) for (const s of [-1, 1]) beam(g, V(sx * (RL / 2 + 0.03), base0 + 0.02, s * (run + 0.04)), V(sx * (RL / 2 + 0.03), ridge + 0.1, 0), 0.08, 0.28, M(style === "timber" ? beamC : trim, 0.6), 0.03);
  // brick chimney with pots
  const cx = w * 0.27, cz = -d * 0.18, cw = 0.75, cb = ridge - 1.2, ct = ridge + 1.0;
  for (const a of [0, PI / 2, PI, -PI / 2]) masonry(pool, { r, course: 0.15, len: 0.38, lenVar: 0.2, depth: 0.1, gap: 0.022, bevel: 0.025, color: "#a65a3f", colVar: 0.2, x0: -cw / 2, x1: cw / 2, y0: cb, y1: ct, frame: T(cx, 0, cz).multiply(faceFrame(a, cw / 2)), row0: a === 0 || a === PI ? 0 : 1 });
  box(g, cw - 0.15, ct - cb, cw - 0.15, M("#6e5a50", 0.9), cx, (cb + ct) / 2, cz);
  box(g, cw + 0.2, 0.14, cw + 0.2, M(stoneC, 0.85), cx, ct + 0.07, cz, 0.04);
  for (const o of [-0.17, 0.17]) mesh(g, lathe("pot", [[0.001, 0], [0.13, 0], [0.11, 0.25], [0.12, 0.3], [0.09, 0.32], [0.08, 0.1], [0.001, 0.1]], 16), M("#b9623d", 0.7), cx + o, ct + 0.14, cz);
  pool.build(g);
  g.userData.setLit = (k) => { glass.emissiveIntensity = k; };
  g.userData.height = ridge;
  return shadowAll(g);
}

// ================================================================== WHEELS
/** spoked wheel, axis = local X, outer face +X, crank pin direction = local +Y. groups: 0 tyre, 1 body (rim/spokes/hub), 2 detail (pin/cap).
 *  opts: R, width, spokes, counter (counterweight), crank (pin radius or 0), wood (felloe-style rim) */
export function spokedWheelGeo({ R = 0.6, width = 0.13, spokes = 14, counter = true, crank = 0, wood = false } = {}) {
  return G("wheel" + gk(R, width, spokes, counter ? 1 : 0, crank, wood ? 1 : 0), () => {
    const w = width, P = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg);
    const parts = [], mats = [];
    const add = (geo, m) => { parts.push(geo.index ? geo.toNonIndexed() : geo); mats.push(m); };
    // tyre with flange (railway) or plain iron tyre (cart)
    const tyre = wood
      ? P([[R - 0.035, -w / 2], [R, -w / 2 + 0.01], [R, w / 2 - 0.01], [R - 0.035, w / 2], [R - 0.035, -w / 2]])
      : P([[R * 0.9, -w / 2], [R + 0.045, -w / 2], [R + 0.05, -w / 2 + 0.025], [R, -w / 2 + 0.045], [R, w / 2 - 0.012], [R - 0.012, w / 2], [R * 0.9, w / 2], [R * 0.9, -w / 2]]);
    add(tyre, 0);
    const rimIn = wood ? R - 0.13 : R * 0.8, rimOut = wood ? R - 0.035 : R * 0.9;
    add(P([[rimOut, -w * 0.42], [rimOut, w * 0.42], [rimIn + 0.02, w * 0.38], [rimIn, w * 0.3], [rimIn, -w * 0.3], [rimIn + 0.02, -w * 0.38], [rimOut, -w * 0.42]]), 1);
    const hubR = wood ? R * 0.2 : R * 0.22;
    add(P([[0.001, w / 2 + 0.07], [hubR * 0.55, w / 2 + 0.07], [hubR * 0.8, w / 2 + 0.03], [hubR, w * 0.3], [hubR, -w * 0.4], [hubR * 0.6, -w / 2 - 0.04], [0.001, -w / 2 - 0.04]], 20), 1);
    const sl = rimIn - hubR * 0.8 + 0.02;
    for (let i = 0; i < spokes; i++) {
      const c = new THREE.CylinderGeometry(wood ? 0.026 : 0.024, wood ? 0.034 : 0.038, sl, 8);
      c.scale(1, 1, wood ? 1 : 0.7);
      c.translate(0, hubR * 0.8 + sl / 2 - 0.01, 0); c.rotateX(PI / 2); c.rotateY((i / spokes) * 2 * PI + PI / spokes);
      add(c, 1);
    }
    if (counter) {
      const s = new THREE.Shape(), a0 = -0.85, a1 = 0.85, r0 = R * 0.38, r1 = R * 0.78;
      s.absarc(0, 0, r1, a0, a1, false); s.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
      const e = new THREE.ExtrudeGeometry(s, { depth: w * 0.45, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 16 });
      e.translate(0, 0, -w * 0.22); e.rotateX(-PI / 2); add(e, 1);
    }
    if (crank) {
      const b = P([[0.001, 0], [0.1, 0], [0.1, 0.06], [0.07, 0.1], [0.045, 0.1], [0.045, 0.2], [0.001, 0.2]], 16); b.translate(0, w / 2, 0); b.translate(-crank, 0, 0); add(b, 2);
    }
    if (wood) for (let i = 0; i < 2; i++) { const t = new THREE.TorusGeometry(hubR * (0.95 - i * 0.15), 0.014, 6, 24); t.rotateX(PI / 2); t.translate(0, (i ? 1 : -1) * w * 0.25 + (i ? 0.04 : 0), 0); add(t, 0); }
    const geo = mergeGeometries(parts, true);
    geo.groups.forEach((gr, i) => (gr.materialIndex = mats[i]));
    geo.rotateZ(-PI / 2); // lathe axis Y -> X ; pre(-X) (crank) -> +Y
    geo.computeBoundingSphere();
    return geo;
  });
}
function wheelMesh(parent, geo, mats, x, y, z, side) {
  const m = new THREE.Mesh(geo, mats); m.position.set(x, y, z); m.scale.x = side; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

// ================================================================== LOCOMOTIVE
/** 19th-century 4-4-0 steam locomotive + tender. +Z = front, wheels on rails at y=0 (place group at rail-top height).
 *  userData.animate(t, speed) spins wheels + drives rods (absolute time → deterministic). userData.smokeOrigin, headlampPos. */
export function locomotive({ body = "#1f3c88", trim = "brass", wheels = "#b3262b", seed = 7, tender = true, lamp = 4 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "locomotive";
  const P = MAT.paint(body), Pd = MAT.paint(shade(body, 0.55)), B = trim === "brass" ? MAT.brass() : M(trim, 0.3, 0.9);
  const K = MAT.black(), ST = MAT.steel(), Wm = M(wheels, 0.36, 0.3), CU = MAT.copper();
  const wheelMats = [ST, Wm, B];
  const Rd = 0.64, Rt = 0.36, GX = 0.72, crank = 0.26, axD = [0.25, -1.25], axT = [3.15, 2.4], boY = 1.95, boR = 0.72;
  // frame & running gear support
  for (const s of [-1, 1]) box(g, 0.14, 0.3, 5.5, K, s * 0.46, 0.78, 0.8, 0.04);
  box(g, 1.1, 0.5, 1.3, K, 0, 1.05, 2.75, 0.08);           // smokebox saddle
  // running boards, valances, splashers
  for (const s of [-1, 1]) {
    box(g, 0.4, 0.05, 5.15, K, s * 1.02, 1.22, 0.95, 0.015);
    box(g, 0.05, 0.22, 5.15, P, s * 1.22, 1.1, 0.95, 0.02);
    box(g, 0.03, 0.035, 5.15, B, s * 1.245, 1.17, 0.95, 0.012);
    for (const z of axD) {
      mesh(g, G("splash", () => { const a = 0.68, sh = new THREE.Shape(); sh.absarc(0, 0, Rd + 0.08, PI / 2 - a, PI / 2 + a, false); sh.absarc(0, 0, Rd - 0.0, PI / 2 + a, PI / 2 - a, true); sh.closePath(); const e = new THREE.ExtrudeGeometry(sh, { depth: 0.13, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 24 }); e.translate(0, 0, -0.065); e.rotateY(PI / 2); return e; }), P, s * GX, Rd, z);
      mesh(g, G("splashrim", () => { const t = new THREE.TorusGeometry(Rd + 0.085, 0.018, 6, 32, 1.36); t.rotateZ(PI / 2 - 0.68); t.rotateY(PI / 2); return t; }), B, s * (GX + 0.09), Rd, z);
    }
  }
  // boiler, bands, smokebox
  mesh(g, cyl(boR, boR, 3.9, 40), P, 0, boY, 0.35, PI / 2);
  for (const z of [-1.45, -0.75, 0.05, 0.85, 1.6, 2.25]) mesh(g, torus(boR + 0.004, 0.026, 8, 48), B, 0, boY, z);
  mesh(g, cyl(boR + 0.06, boR + 0.06, 1.12, 40), K, 0, boY, 2.86, PI / 2);
  mesh(g, torus(boR + 0.06, 0.03, 8, 48), K, 0, boY, 3.42);
  mesh(g, lathe("smdoor", [[0.001, 0.1], [0.3, 0.085], [0.55, 0.05], [0.68, 0.0], [0.7, -0.02], [0.001, -0.02]], 40), K, 0, boY, 3.42, PI / 2);
  mesh(g, cyl(0.05, 0.05, 0.08, 12), B, 0, boY, 3.56, PI / 2);
  for (const a of [-1, 1]) box(g, 0.5, 0.05, 0.04, K, a * 0.25, boY + 0.18 * a, 3.5, 0.015, 0, 0, a * 0.2);
  mesh(g, G("numplate", () => { const c = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24); c.rotateX(PI / 2); return c; }), B, 0, boY + 0.36, 3.5);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 2 * PI; pool.add(sph(0.022, 6, 4), K, V(Math.cos(a) * (boR + 0.04), boY + Math.sin(a) * (boR + 0.04), 3.43)); pool.add(sph(0.02, 6, 4), K, V(Math.cos(a) * (boR + 0.065), boY + Math.sin(a) * (boR + 0.065), 2.32)); }
  // stack, domes, bell, whistle
  mesh(g, lathe("stack", [[0.001, 0], [0.36, 0], [0.3, 0.12], [0.22, 0.25], [0.21, 0.5], [0.26, 0.78], [0.33, 0.9], [0.36, 0.98], [0.32, 1.0], [0.26, 0.99], [0.24, 0.9], [0.001, 0.9]], 32), K, 0, boY + boR - 0.06, 2.9);
  mesh(g, torus(0.35, 0.03, 8, 32), B, 0, boY + boR + 0.88, 2.9, PI / 2);
  mesh(g, torus(0.22, 0.022, 8, 32), B, 0, boY + boR + 0.42, 2.9, PI / 2);
  const dome = (key, z, h, rr) => { mesh(g, lathe(key, [[0.001, h], [rr * 0.45, h - 0.025], [rr * 0.7, h - 0.09], [rr * 0.84, h - 0.19], [rr * 0.88, h * 0.5], [rr * 0.95, 0.1], [rr * 1.1, 0.02], [rr * 1.16, -0.02], [rr * 1.18, -0.3], [0.001, -0.3]], 32), B, 0, boY + boR - 0.04, z); };
  dome("sanddome", 1.3, 0.48, 0.32); dome("steamdome", -0.6, 0.55, 0.34);
  const bz = 0.4, by = boY + boR;
  for (const s of [-1, 1]) box(g, 0.05, 0.42, 0.06, B, s * 0.2, by + 0.18, bz, 0.015);
  box(g, 0.46, 0.05, 0.06, B, 0, by + 0.4, bz, 0.015);
  mesh(g, lathe("bell", [[0.001, 0.32], [0.06, 0.32], [0.1, 0.27], [0.12, 0.12], [0.17, 0.02], [0.19, -0.01], [0.17, 0.0], [0.001, 0.05]], 28), B, 0, by + 0.05, bz);
  mesh(g, lathe("whistle", [[0.001, 0], [0.04, 0], [0.04, 0.22], [0.06, 0.24], [0.06, 0.28], [0.03, 0.32], [0.001, 0.34]], 16), B, 0.25, boY + boR + 0.02, -1.3);
  // handrails + pipes
  for (const s of [-1, 1]) {
    rod(g, V(s * 0.8, boY + 0.32, -1.5), V(s * 0.8, boY + 0.32, 3.25), 0.017, B);
    for (const z of [-1.1, -0.2, 0.7, 1.6, 2.5, 3.2]) rod(g, V(s * 0.66, boY + 0.28, z), V(s * 0.8, boY + 0.32, z), 0.012, B);
    const tube = (pts, rad, m) => mesh(g, G("tube" + s + JSON.stringify(pts), () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V(s * x, y, z))), 40, rad, 8)), m);
    tube([[0.3, boY + boR + 0.1, -0.6], [0.6, boY + 0.55, -0.2], [0.78, boY - 0.05, 0.6], [0.92, 1.5, 1.5], [1.05, 0.98, 1.9]], 0.042, CU);
    tube([[0.25, boY + boR + 0.1, 1.3], [0.55, boY + 0.4, 1.1], [0.74, 1.35, 0.9], [0.74, 0.9, 0.6]], 0.022, B);
    tube([[0.55, boY + 0.45, -1.55], [0.76, boY + 0.1, -1.0], [0.78, boY - 0.25, 0.3], [0.8, boY - 0.5, 1.8]], 0.03, CU);
  }
  // headlamp
  const lz = 3.15, ly = boY + boR + 0.36;
  box(g, 0.5, 0.06, 0.5, K, 0, ly - 0.29, lz, 0.02);
  box(g, 0.48, 0.5, 0.56, P, 0, ly, lz, 0.06);
  box(g, 0.54, 0.07, 0.62, B, 0, ly + 0.28, lz, 0.025);
  mesh(g, cyl(0.07, 0.09, 0.18, 12), K, 0, ly + 0.4, lz - 0.05);
  mesh(g, torus(0.17, 0.03, 8, 28), B, 0, ly, lz + 0.29);
  mesh(g, G("lens", () => { const c = new THREE.SphereGeometry(0.17, 24, 12, 0, 2 * PI, 0, PI / 2.6); c.rotateX(PI / 2); return c; }), M("#fff4d6", 0.2, 0, { emissive: "#ffe2a0", ei: lamp }), 0, ly, lz + 0.2).userData.noShadow = true;
  // cylinders, valve chests, guides
  for (const s of [-1, 1]) {
    mesh(g, cyl(0.27, 0.27, 0.72, 28), K, s * 1.08, 0.74, 2.05, PI / 2);
    for (const z of [1.69, 2.41]) { mesh(g, cyl(0.29, 0.29, 0.06, 28), K, s * 1.08, 0.74, z, PI / 2); mesh(g, torus(0.28, 0.025, 8, 32), B, s * 1.08, 0.74, z + (z > 2 ? 0.03 : -0.03)); }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; pool.add(sph(0.02, 6, 4), B, V(s * 1.08 + Math.cos(a) * 0.2, 0.74 + Math.sin(a) * 0.2, 2.45)); }
    box(g, 0.34, 0.26, 0.62, P, s * 1.05, 1.08, 2.05, 0.05);
    box(g, 0.36, 0.04, 0.66, B, s * 1.05, 1.22, 2.05, 0.015);
    for (const dy of [-0.11, 0.11]) box(g, 0.05, 0.04, 0.72, ST, s * 1.0, 0.74 + dy, 1.33, 0.012);
  }
  // pilot (cowcatcher) + buffer beam
  box(g, 2.35, 0.32, 0.18, Wm, 0, 0.86, 3.62, 0.05);
  box(g, 2.45, 0.05, 0.22, B, 0, 1.04, 3.62, 0.015);
  box(g, 0.24, 0.18, 0.3, K, 0, 0.62, 3.75, 0.04);
  const tip = V(0, 0.1, 4.3);
  for (let i = -7; i <= 7; i++) { const f = i / 7, top = V(f * 1.05, 0.72, 3.68), bot = V(f * 1.0, 0.12, 4.3 - Math.abs(f) * 0.62); beam(g, top, bot, 0.05, 0.05, Wm, 0.015); }
  for (const s of [-1, 1]) beam(g, tip, V(s * 1.05, 0.12, 3.68), 0.08, 0.06, K, 0.02);
  // cab
  const cz0 = -3.45, cz1 = -1.6, cy0 = 1.2, cy1 = 3.2, cw = 1.15;
  box(g, 2.5, 0.08, cz1 - cz0 + 0.2, K, 0, cy0, (cz0 + cz1) / 2, 0.02);
  for (const s of [-1, 1]) {
    const x = s * cw, L = cz1 - cz0;
    box(g, 0.08, 1.0, L, P, x, cy0 + 0.5, (cz0 + cz1) / 2, 0.025);
    box(g, 0.1, 0.06, L + 0.04, B, x, cy0 + 1.02, (cz0 + cz1) / 2, 0.02);
    for (const z of [cz0 + 0.1, (cz0 + cz1) / 2 - 0.05, cz1 - 0.1]) box(g, 0.08, cy1 - cy0 - 1.0, 0.16, P, x, (cy0 + 1.0 + cy1) / 2, z, 0.025);
    box(g, 0.08, 0.14, L, P, x, cy1 - 0.07, (cz0 + cz1) / 2, 0.025);
    for (const [za, zb] of [[cz0 + 0.18, (cz0 + cz1) / 2 - 0.13], [(cz0 + cz1) / 2 + 0.03, cz1 - 0.18]]) {
      const zc = (za + zb) / 2, wz = zb - za, hy = cy1 - 0.14 - (cy0 + 1.05);
      box(g, 0.025, hy - 0.04, wz - 0.04, glassMat(0), x, cy0 + 1.05 + hy / 2, zc, 0.01);
      for (const e of [-1, 1]) { box(g, 0.05, 0.04, wz, B, x + s * 0.02, cy0 + 1.05 + hy / 2 + e * (hy / 2 - 0.02), zc, 0.012); box(g, 0.05, hy, 0.04, B, x + s * 0.02, cy0 + 1.05 + hy / 2, zc + e * (wz / 2 - 0.02), 0.012); }
    }
    box(g, 0.02, 0.32, 0.6, B, x + s * 0.05, cy0 + 0.5, (cz0 + cz1) / 2, 0.01);
    box(g, 0.025, 0.26, 0.54, Pd, x + s * 0.062, cy0 + 0.5, (cz0 + cz1) / 2, 0.01);
    for (let z = cz0 + 0.06; z < cz1; z += 0.11) for (const yy of [cy0 + 0.06, cy0 + 0.94]) pool.add(sph(0.018, 6, 4), B, V(x + s * 0.045, yy, z));
    for (const z of [cz0 - 0.05, cz1 + 0.05]) rod(g, V(x + s * 0.1, cy0 + 0.15, z), V(x + s * 0.1, cy0 + 1.6, z), 0.018, B);
    box(g, 0.5, 0.05, 0.35, K, x + s * 0.05, 0.55, cz1 - 0.35, 0.015);
    box(g, 0.5, 0.05, 0.35, K, x + s * 0.05, 0.9, cz1 - 0.35, 0.015);
  }
  const fw = G("cabfront", () => { const s = new THREE.Shape(); s.moveTo(-cw, 0); s.lineTo(cw, 0); s.lineTo(cw, cy1 - cy0); s.lineTo(-cw, cy1 - cy0); s.closePath(); for (const e of [-1, 1]) { const h = new THREE.Path(); h.absarc(e * 0.68, 1.5, 0.2, 0, 2 * PI, true); s.holes.push(h); } const ex = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }); ex.translate(0, 0, -0.04); return ex; });
  mesh(g, fw, P, 0, cy0, cz1);
  for (const e of [-1, 1]) { mesh(g, torus(0.21, 0.035, 8, 28), B, e * 0.68, cy0 + 1.5, cz1 + 0.06); mesh(g, G("portg", () => new THREE.CircleGeometry(0.2, 24)), glassMat(0), e * 0.68, cy0 + 1.5, cz1 + 0.01); }
  const roof = G("cabroof", () => { const s = new THREE.Shape(); s.moveTo(-1.42, 0); s.quadraticCurveTo(0, 0.5, 1.42, 0); s.lineTo(1.42, 0.07); s.quadraticCurveTo(0, 0.57, -1.42, 0.07); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: 2.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20 }); e.translate(0, 0, -1.25); return e; });
  mesh(g, roof, Pd, 0, cy1 - 0.02, (cz0 + cz1) / 2 - 0.1);
  box(g, 2.86, 0.06, 0.08, B, 0, cy1 + 0.02, cz1 + 0.7, 0.02);
  box(g, 1.6, 1.3, 0.1, K, 0, cy0 + 0.7, cz1 - 0.08, 0.04); // backhead
  for (const e of [-0.3, 0.3]) mesh(g, G("gauge", () => { const c = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20); c.rotateX(PI / 2); return c; }), B, e, cy0 + 1.15, cz1 - 0.15);
  // drivers, truck wheels, rods
  const dGeo = spokedWheelGeo({ R: Rd, width: 0.13, spokes: 14, counter: true, crank: crank }), tGeo = spokedWheelGeo({ R: Rt, width: 0.11, spokes: 10, counter: false });
  const drivers = [], trucks = [], rods = [];
  for (const s of [-1, 1]) {
    for (const z of axD) drivers.push({ m: wheelMesh(g, dGeo, wheelMats, s * GX, Rd, z, s), s, z });
    for (const z of axT) trucks.push(wheelMesh(g, tGeo, wheelMats, s * GX, Rt, z, s));
    const cr = new THREE.Group(); g.add(cr);
    box(cr, 0.06, 0.11, axD[0] - axD[1] + 0.25, ST, 0, 0, 0, 0.025);
    for (const z of axD) mesh(cr, G("rodboss", () => { const c = new THREE.CylinderGeometry(0.085, 0.085, 0.08, 16); c.rotateZ(PI / 2); return c; }), ST, 0, 0, z - (axD[0] + axD[1]) / 2);
    const mr = new THREE.Group(); g.add(mr);
    box(mr, 0.06, 0.1, 1.15, ST, 0, 0, 0.575, 0.025);
    mesh(mr, G("rodboss", null), ST, 0, 0, 0);
    const xh = new THREE.Group(); g.add(xh); box(xh, 0.12, 0.18, 0.26, ST, 0, 0, 0, 0.03);
    const pr = mesh(g, cyl(0.03, 0.03, 0.8, 10), ST, s * 1.08, 0.74, 0, PI / 2);
    rods.push({ s, cr, mr, xh, pr });
  }
  for (const s of [-1, 1]) for (const z of axT) mesh(g, cyl(0.05, 0.05, 1.7, 10), K, 0, Rt, z, 0, 0, PI / 2);
  for (const s of [-1, 1]) box(g, 0.1, 0.22, 1.2, K, s * 0.5, Rt + 0.05, (axT[0] + axT[1]) / 2, 0.03);
  const smokeOrigin = V(0, boY + boR + 0.95, 2.9), headlampPos = V(0, ly, lz + 0.35);
  // tender
  const tw = [];
  if (tender) {
    const tz0 = -3.65, tz1 = -8.0, tl = tz0 - tz1, tc = (tz0 + tz1) / 2;
    box(g, 2.3, 0.2, tl + 0.1, K, 0, 1.0, tc, 0.04);
    box(g, 2.3, 1.35, tl, P, 0, 1.78, tc, 0.08);
    box(g, 2.42, 0.1, tl + 0.12, Pd, 0, 2.48, tc, 0.04);
    for (const s of [-1, 1]) { box(g, 0.02, 0.05, tl - 0.3, B, s * 1.16, 1.25, tc, 0.01); box(g, 0.02, 0.05, tl - 0.3, B, s * 1.16, 2.3, tc, 0.01); box(g, 0.015, 0.7, 1.6, B, s * 1.152, 1.77, tc, 0.01); box(g, 0.02, 0.6, 1.5, Pd, s * 1.155, 1.77, tc, 0.01); for (let z = tz1 + 0.1; z < tz0; z += 0.13) for (const yy of [1.17, 2.38]) pool.add(sph(0.018, 6, 4), K, V(s * 1.16, yy, z)); }
    box(g, 2.0, 0.1, tl * 0.55, M("#141416", 0.9), 0, 2.48, tz0 - tl * 0.3, 0.03);
    for (let i = 0; i < 420; i++) { const x = r.s(0.95), z = tz0 - 0.15 - r() * tl * 0.62, hgt = 0.42 * (1 - Math.pow(Math.abs(x) / 1.0, 2)) * Math.sin(Math.min(1, (tz0 - z) / 1.0) * PI * 0.5) * (1 - Math.pow((tz0 - z) / (tl * 0.66), 3)); pool.add(G("coal", () => new THREE.DodecahedronGeometry(0.1, 0)), M("#1a1a1e", 0.45, 0.3, { flat: true }), V(x, 2.5 + Math.max(0, hgt) * r.r(0.6, 1.0), z), { x: r() * 3, y: r() * 3 }, r.r(0.6, 1.4)); }
    mesh(g, cyl(0.28, 0.3, 0.12, 20), B, 0, 2.6, tz1 + 0.8);
    box(g, 0.08, 1.2, 0.5, K, 0.7, 2.2, tz1 - 0.04, 0.02);
    const twg = spokedWheelGeo({ R: 0.4, width: 0.11, spokes: 10, counter: false });
    for (const zc of [tz0 - 0.95, tz1 + 0.95]) {
      for (const s of [-1, 1]) { box(g, 0.12, 0.32, 1.55, K, s * 0.92, 0.45, zc, 0.04); mesh(g, lathe("spring", [[0.001, 0], [0.09, 0], [0.09, 0.22], [0.001, 0.22]], 12), ST, s * 0.92, 0.6, zc); for (const dz of [-0.45, 0.45]) tw.push(wheelMesh(g, twg, wheelMats, s * GX, 0.4, zc + dz, s)); }
      for (const dz of [-0.45, 0.45]) mesh(g, cyl(0.05, 0.05, 1.7, 10), K, 0, 0.4, zc + dz, 0, 0, PI / 2);
    }
  }
  pool.build(g);
  const tmp = V();
  const animate = (t = 0, speed = 0) => {
    const dist = t * speed, ad = dist / Rd, at = dist / Rt;
    for (const d of drivers) d.m.rotation.x = ad + (d.s < 0 ? PI / 2 : 0);
    for (const m of trucks) m.rotation.x = at;
    for (const m of tw) m.rotation.x = dist / 0.4;
    for (const o of rods) {
      const ph = ad + (o.s < 0 ? PI / 2 : 0), py = Math.cos(ph) * crank, pz = Math.sin(ph) * crank;
      o.cr.position.set(o.s * 0.88, Rd + py, (axD[0] + axD[1]) / 2 + pz);
      const pin = tmp.set(o.s * 0.95, Rd + py, axD[0] + pz), cyY = 0.74, dy = cyY - pin.y, L = 1.15, xz = pin.z + Math.sqrt(L * L - dy * dy);
      o.mr.position.copy(pin); o.mr.rotation.x = Math.atan2(-dy, xz - pin.z);
      o.xh.position.set(o.s * 1.0, cyY, xz);
      o.pr.position.set(o.s * 1.08, cyY, xz + 0.4);
    }
  };
  animate(0, 0);
  Object.assign(g.userData, { animate, smokeOrigin, headlampPos, length: tender ? 12.3 : 7.8 });
  return shadowAll(g);
}

// ================================================================== RAIL CARS
/** passenger coach / box car / coal gondola. +Z front, wheels on y=0 (place at rail top). userData.animate(t,speed) */
export function railCar({ kind = "passenger", color = "#8c2f25", roof = "#3b3d44", trim = "#d8a640", seed = 9, lit = 0, length = 8.6 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "railCar";
  const P = MAT.paint(color), K = MAT.black(), ST = MAT.steel(), B = MAT.brass(), glass = glassMat(lit);
  const L = length, hwid = 1.25, fy = 1.15;
  // underframe + bogies
  box(g, 2.4, 0.22, L - 0.2, K, 0, fy - 0.08, 0, 0.04);
  for (const s of [-1, 1]) { rod(g, V(s * 0.8, fy - 0.2, -L / 2 + 1.0), V(s * 0.8, 0.55, -1.0), 0.025, K); rod(g, V(s * 0.8, 0.55, -1.0), V(s * 0.8, 0.55, 1.0), 0.025, K); rod(g, V(s * 0.8, 0.55, 1.0), V(s * 0.8, fy - 0.2, L / 2 - 1.0), 0.025, K); }
  box(g, 0.6, 0.35, 0.9, K, 0.3, 0.8, 0.4, 0.04);
  const wgeo = spokedWheelGeo({ R: 0.42, width: 0.11, spokes: 10, counter: false }), wm = [ST, M(shade(color, 0.6), 0.4, 0.3), B], wheels = [];
  for (const zc of [-L / 2 + 1.5, L / 2 - 1.5]) {
    box(g, 1.2, 0.2, 0.5, K, 0, 0.82, zc, 0.04);
    for (const s of [-1, 1]) {
      box(g, 0.12, 0.3, 2.0, K, s * 0.9, 0.5, zc, 0.05);
      for (const dz of [-0.35, 0.35]) mesh(g, lathe("spring2", [[0.001, 0], [0.08, 0], [0.08, 0.04], [0.06, 0.05], [0.08, 0.06], [0.06, 0.07], [0.08, 0.08], [0.06, 0.09], [0.08, 0.1], [0.08, 0.14], [0.001, 0.14]], 12), ST, s * 0.9, 0.64, zc + dz);
      for (const dz of [-0.7, 0.7]) { wheels.push(wheelMesh(g, wgeo, wm, s * 0.72, 0.42, zc + dz, s)); mesh(g, cyl(0.1, 0.1, 0.18, 12), K, s * 0.9, 0.42, zc + dz, 0, 0, PI / 2); }
    }
    for (const dz of [-0.7, 0.7]) mesh(g, cyl(0.05, 0.05, 1.7, 10), K, 0, 0.42, zc + dz, 0, 0, PI / 2);
  }
  for (const s of [-1, 1]) { box(g, 0.25, 0.2, 0.4, K, 0, 0.95, s * (L / 2 + 0.05), 0.04); }
  if (kind === "passenger") {
    const bl = L - 1.4, bh = 2.05, y0 = fy + 0.04;
    box(g, 2 * hwid, bh, bl, P, 0, y0 + bh / 2, 0, 0.08);
    const nw = Math.floor(bl / 0.92), sp = bl / nw;
    for (const s of [-1, 1]) {
      const fr = faceFrame((s * PI) / 2, hwid);
      for (let i = 0; i < nw; i++) {
        const z = -bl / 2 + sp * (i + 0.5);   // face-local x = -z for +x side; symmetric so fine
        pool.add(rbox(0.56, 0.78, 0.03, 0.02), glass, V(z, y0 + 1.33, 0.0), null, null, undefined, fr);
        for (const e of [-1, 1]) { pool.add(rbox(0.06, 0.88, 0.05, 0.015), W(0.4, 0.6), V(z + e * 0.31, y0 + 1.33, 0.02), null, null, new THREE.Color(trim), fr); pool.add(rbox(0.68, 0.06, 0.05, 0.015), W(0.4, 0.6), V(z, y0 + 1.33 + e * 0.43, 0.02), null, null, new THREE.Color(trim), fr); }
        pool.add(rbox(0.05, 0.62, 0.025, 0.01), W(0.5), V(z - sp / 2, y0 + 0.4, 0.01), null, null, new THREE.Color(shade(color, 0.75)), fr);
      }
      for (const [yy, hh] of [[y0 + 0.78, 0.08], [y0 + 1.9, 0.12], [y0 + 0.08, 0.1]]) pool.add(rbox(bl + 0.02, hh, 0.05, 0.02), W(0.45, 0.5), V(0, yy, 0.02), null, null, new THREE.Color(hh > 0.1 ? shade(color, 0.7) : trim), fr);
    }
    const rf = G("coachroof" + gk(bl), () => { const s = new THREE.Shape(); s.moveTo(-1.4, 0); s.quadraticCurveTo(-1.3, 0.28, -0.7, 0.36); s.lineTo(-0.7, 0.62); s.quadraticCurveTo(0, 0.78, 0.7, 0.62); s.lineTo(0.7, 0.36); s.quadraticCurveTo(1.3, 0.28, 1.4, 0); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: bl + 0.8, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 12 }); e.translate(0, 0, -(bl + 0.8) / 2); return e; });
    mesh(g, rf, M(roof, 0.6, 0.2), 0, y0 + bh - 0.02, 0);
    for (const s of [-1, 1]) for (let i = 0; i < nw * 2; i++) box(g, 0.02, 0.16, 0.3, glass, s * 0.71, y0 + bh + 0.48, -bl / 2 + 0.2 + (i + 0.5) * (bl / (nw * 2)) - 0.1, 0.01);
    for (const e of [-1, 1]) {
      const z = e * (bl / 2 + 0.35);
      box(g, 2.3, 0.08, 0.7, K, 0, y0, z, 0.02);
      for (const s of [-1, 1]) { rod(g, V(s * 1.1, y0, e * (bl / 2 + 0.68)), V(s * 1.1, y0 + 1.0, e * (bl / 2 + 0.68)), 0.02, B); rod(g, V(s * 1.1, y0 + 1.0, e * (bl / 2 + 0.05)), V(s * 1.1, y0 + 1.0, e * (bl / 2 + 0.68)), 0.02, B); for (let k = 0; k < 2; k++) box(g, 0.45, 0.05, 0.25, K, s * 1.0, y0 - 0.3 - k * 0.3, z + e * 0.1, 0.015); }
      rod(g, V(-1.1, y0 + 1.0, e * (bl / 2 + 0.68)), V(-0.35, y0 + 1.0, e * (bl / 2 + 0.68)), 0.02, B); rod(g, V(1.1, y0 + 1.0, e * (bl / 2 + 0.68)), V(0.35, y0 + 1.0, e * (bl / 2 + 0.68)), 0.02, B);
      for (let k = -4; k <= 4; k++) if (Math.abs(k) > 1) rod(g, V(k * 0.12 * 2, y0, e * (bl / 2 + 0.68)), V(k * 0.12 * 2, y0 + 1.0, e * (bl / 2 + 0.68)), 0.012, K);
      box(g, 0.7, 1.75, 0.06, M(shade(color, 0.7), 0.4, 0.2), 0, y0 + 0.95, e * (bl / 2 + 0.02), 0.03);
      box(g, 0.42, 0.55, 0.03, glass, 0, y0 + 1.35, e * (bl / 2 + 0.05), 0.01);
      mesh(g, sph(0.035), B, 0.25, y0 + 0.95, e * (bl / 2 + 0.06));
    }
  } else if (kind === "freight") {
    const bl = L - 0.4, bh = 2.5, y0 = fy + 0.04, n = Math.round(bl / 0.24);
    box(g, 2 * hwid - 0.1, bh - 0.05, bl - 0.1, M(shade(color, 0.5), 0.9), 0, y0 + bh / 2, 0, 0.05);
    for (const s of [-1, 1]) {
      const fr = faceFrame((s * PI) / 2, hwid);
      for (let i = 0; i < n; i++) { const x = -bl / 2 + (i + 0.5) * (bl / n); if (Math.abs(x) < 0.9) continue; pool.add(rbox(bl / n - 0.018, bh, 0.05, 0.015), W(0.8), V(x, y0 + bh / 2, -0.02), null, null, tint(color, r, 0.12), fr); }
      for (let i = 0; i < 8; i++) pool.add(rbox(0.25, bh - 0.06, 0.05, 0.015), W(0.8), V(-0.85 + (i + 0.5) * 0.22, y0 + bh / 2, 0.04), null, null, tint(shade(color, 0.9), r, 0.1), fr);
      for (const x of [-bl / 2 + 0.06, -0.95, 0.95, bl / 2 - 0.06]) pool.add(rbox(0.1, bh, 0.07, 0.02), MAT.iron(), V(x, y0 + bh / 2, 0.03), null, null, undefined, fr);
      for (const [xa, xb] of [[-bl / 2 + 0.1, -0.95], [0.95, bl / 2 - 0.1]]) { const dx = xb - xa, dl = Math.hypot(dx, bh - 0.2); pool.add(rbox(0.09, dl, 0.05, 0.015), MAT.iron(), V((xa + xb) / 2, y0 + bh / 2, 0.04), { z: (s > 0 ? 1 : -1) * Math.atan2(dx, bh - 0.2) * (xa < 0 ? 1 : -1) }, null, undefined, fr); }
      pool.add(rbox(2.2, 0.08, 0.08, 0.02), MAT.iron(), V(0, y0 + bh + 0.04, 0.08), null, null, undefined, fr);
      pool.add(rbox(2.2, 0.08, 0.08, 0.02), MAT.iron(), V(0, y0 - 0.02, 0.08), null, null, undefined, fr);
      for (let k = 0; k < 6; k++) pool.add(rbox(0.5, 0.03, 0.03, 0.01), MAT.iron(), V(bl / 2 - 0.35, y0 + 0.3 + k * 0.36, 0.08), null, null, undefined, fr);
    }
    const rl = bl + 0.2;
    box(g, 2 * hwid + 0.2, 0.1, rl, M(roof, 0.7, 0.3), 0, y0 + bh + 0.08, 0, 0.04);
    for (let z = -rl / 2 + 0.3; z < rl / 2; z += 0.6) box(g, 2 * hwid + 0.24, 0.06, 0.08, MAT.iron(), 0, y0 + bh + 0.14, z, 0.02);
    box(g, 0.55, 0.06, rl, MAT.wood("#6a4a32"), 0, y0 + bh + 0.2, 0, 0.02);
    mesh(g, torus(0.2, 0.02, 6, 24), MAT.iron(), 0.6, y0 + bh - 0.2, bl / 2 + 0.08);
  } else {
    const bl = L - 0.4, bh = 0.95, y0 = fy + 0.04;
    box(g, 2 * hwid - 0.2, 0.1, bl - 0.1, MAT.wood("#5a412f"), 0, y0 + 0.05, 0, 0.02);
    for (const s of [-1, 1]) {
      for (const fr of [faceFrame((s * PI) / 2, hwid)]) {
        for (let k = 0; k < 4; k++) pool.add(rbox(bl, bh / 4 - 0.02, 0.08, 0.02), W(0.8), V(0, y0 + (k + 0.5) * (bh / 4), -0.04), null, null, tint(color, r, 0.14), fr);
        for (let x = -bl / 2 + 0.1; x <= bl / 2; x += bl / 8) pool.add(rbox(0.1, bh + 0.1, 0.08, 0.02), MAT.iron(), V(x, y0 + bh / 2, 0.02), null, null, undefined, fr);
      }
      const fe = faceFrame(s > 0 ? 0 : PI, bl / 2);
      for (let k = 0; k < 4; k++) pool.add(rbox(2 * hwid, bh / 4 - 0.02, 0.08, 0.02), W(0.8), V(0, y0 + (k + 0.5) * (bh / 4), -0.04), null, null, tint(color, r, 0.14), fe);
    }
    for (let i = 0; i < 900; i++) { const x = r.s(1.1), z = r.s(bl / 2 - 0.15), hgt = 0.45 * (1 - Math.pow(Math.abs(x) / 1.15, 2)) * (1 - Math.pow(Math.abs(z) / (bl / 2), 4)); pool.add(G("coal", () => new THREE.DodecahedronGeometry(0.1, 0)), M("#1a1a1e", 0.45, 0.3, { flat: true }), V(x, y0 + bh - 0.1 + hgt * r.r(0.5, 1), z), { x: r() * 3, y: r() * 3 }, r.r(0.6, 1.5)); }
  }
  pool.build(g);
  g.userData.animate = (t = 0, speed = 0) => { const a = (t * speed) / 0.42; for (const w of wheels) w.rotation.x = a; };
  g.userData.setLit = (k) => { glass.emissiveIntensity = k; };
  g.userData.length = L + 0.3;
  return shadowAll(g);
}

// ================================================================== CARTS
/** two-wheel wooden cart or four-wheel war wagon with plank mantlet. userData.animate(t,speed) */
export function cart({ kind = "wooden", wheelSpokes = 12, wood = "#9a6a3e", seed = 13 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "cart";
  const IR = MAT.iron(), Wd = M(wood, 0.75), Wd2 = M(shade(wood, 0.75), 0.8);
  const R = kind === "war" ? 0.55 : 0.65, wgeo = spokedWheelGeo({ R, width: 0.12, spokes: wheelSpokes, counter: false, wood: true }), wm = [IR, Wd2, IR], wheels = [];
  const axles = kind === "war" ? [-0.85, 0.85] : [-0.1], hx = 0.82, bedY = R + 0.18, bl = kind === "war" ? 2.6 : 2.0, bw = 1.3;
  for (const z of axles) { for (const s of [-1, 1]) wheels.push(wheelMesh(g, wgeo, wm, s * hx, R, z, s)); mesh(g, cyl(0.06, 0.06, 2 * hx + 0.3, 12), IR, 0, R, z, 0, 0, PI / 2); box(g, 2 * hx - 0.3, 0.14, 0.16, Wd2, 0, R + 0.06, z, 0.03); }
  for (const s of [-1, 1]) box(g, 0.12, 0.14, bl + 0.1, Wd2, s * 0.5, bedY - 0.08, 0, 0.03);
  const np = Math.round(bl / 0.2);
  for (let i = 0; i < np; i++) pool.add(rbox(bw, 0.05, bl / np - 0.015, 0.015), W(0.75), V(0, bedY, -bl / 2 + (i + 0.5) * (bl / np)), { z: r.s(0.01) }, null, tint(wood, r, 0.15, 0.04));
  if (kind === "war") {
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) pool.add(rbox(0.05, 0.17, bl, 0.015), W(0.75), V(s * (bw / 2 - 0.02), bedY + 0.14 + k * 0.19, 0), null, null, tint(wood, r, 0.14));
    const mz = bl / 2 - 0.1, mh = 1.9, nn = 9;
    for (let i = 0; i < nn; i++) pool.add(rbox((bw + 0.4) / nn - 0.015, mh, 0.08, 0.02), W(0.75), V(-(bw + 0.4) / 2 + ((i + 0.5) * (bw + 0.4)) / nn, bedY + mh / 2, mz), { x: -0.12 }, null, tint(wood, r, 0.14));
    for (const y of [0.3, 0.95, 1.6]) { box(g, bw + 0.45, 0.1, 0.03, IR, 0, bedY + y, mz + 0.05 + y * 0.12, 0.012, -0.12); for (let x = -bw / 2 - 0.1; x < bw / 2 + 0.2; x += 0.16) pool.add(sph(0.025, 8, 6), IR, V(x, bedY + y, mz + 0.075 + y * 0.12)); }
    for (let i = 0; i < 5; i++) pool.add(rbox(0.12, 0.12, 0.2, 0.02), M("#1b1b1f", 0.6), V(-0.5 + i * 0.25, bedY + 1.35, mz + 0.18), { x: -0.12 });
    box(g, 1.0, 0.8, 1.1, Wd, 0, bedY + 0.45, -0.4, 0.05);
    for (const s of [-1, 1]) box(g, 1.04, 0.08, 0.03, IR, 0, bedY + 0.45 + s * 0.3, 0.16, 0.01);
    beam(g, V(0, bedY - 0.15, -bl / 2), V(0, 0.45, -bl / 2 - 1.8), 0.12, 0.12, Wd2, 0.03);
  } else {
    for (const s of [-1, 1]) {
      for (let k = 0; k < 2; k++) pool.add(rbox(0.05, 0.16, bl + 0.05, 0.015), W(0.75), V(s * (bw / 2 + 0.02), bedY + 0.2 + k * 0.24, 0), null, null, tint(wood, r, 0.14));
      for (let z = -bl / 2 + 0.1; z <= bl / 2; z += bl / 4) pool.add(rbox(0.07, 0.6, 0.07, 0.02), W(0.75), V(s * (bw / 2 + 0.06), bedY + 0.22, z), null, null, tint(shade(wood, 0.8), r, 0.1));
      beam(g, V(s * 0.5, bedY - 0.08, bl / 2 - 0.2), V(s * 0.32, 0.75, bl / 2 + 2.2), 0.09, 0.09, Wd2, 0.03);
    }
    for (let k = 0; k < 2; k++) pool.add(rbox(bw + 0.1, 0.16, 0.05, 0.015), W(0.75), V(0, bedY + 0.2 + k * 0.24, -bl / 2 - 0.01), null, null, tint(wood, r, 0.14));
    box(g, 0.75, 0.07, 0.07, Wd2, 0, 0.75 + 0.04, bl / 2 + 2.0, 0.02);
    box(g, 0.07, bedY - 0.1, 0.07, Wd2, 0, (bedY - 0.1) / 2, bl / 2 - 0.1, 0.02);
    const sackG = G("sack", () => { const s = new THREE.SphereGeometry(0.28, 14, 10); const a = s.attributes.position; for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) * (a.getY(i) > 0 ? 1.1 : 0.6)); a.setX(i, a.getX(i) * 0.95); } s.computeVertexNormals(); return s; });
    for (let i = 0; i < 3; i++) pool.add(sackG, M("#cbb48a", 0.95), V(-0.3 + i * 0.32, bedY + 0.2, -0.45 + r.s(0.1)), { y: r() * 3, z: r.s(0.2) }, 1 + r.s(0.1));
    const b = barrel({ seed: seed + 1, h: 0.8, r0: 0.28 }); b.position.set(0.25, bedY + 0.02, 0.45); g.add(b);
  }
  pool.build(g);
  g.userData.animate = (t = 0, speed = 0) => { const a = (t * speed) / R; for (const w of wheels) w.rotation.x = a; };
  return shadowAll(g);
}

// ================================================================== KITCHEN INTERIOR
/** kitchen set, open towards +Z: checker floor, back wall with curtained window, left wall counter run with stove/kettle,
 *  upper cabinets, hood, fridge, table + chairs. Origin = floor centre. userData.windowLightPos for a fill light. */
export function kitchen({ w = 6, d = 5, h = 3, tile = ["#2a8d8f", "#f2efe6"], cabinets = "#efe3b0", curtains = "#f2c12e", walls = "#f1e8d6", counter = "#b5693c", seed = 17, ceiling = false } = {}) {
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed); g.name = "kitchen";
  const wallM = M(walls, 0.9), trimM = M("#fbf8f0", 0.5), CAB = M(cabinets, 0.45), knob = MAT.brass(), ST = M("#c9ced3", 0.3, 0.9);
  // floor: bevelled checker tiles over grout
  mesh(g, rbox(w + 0.3, 0.06, d + 0.3, 0.02), M("#9a9890", 0.9), 0, -0.03, 0);
  const ts = 0.6, nx = Math.ceil(w / ts), nz = Math.ceil(d / ts);
  const tg = rbox(ts - 0.014, 0.035, ts - 0.014, 0.012);
  const tm = [new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, metalness: 0.0 }), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.34, metalness: 0.0 })];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = (i + j) % 2; pool.add(tg, tm[k], V(-w / 2 + (i + 0.5) * ts, 0.0175, -d / 2 + (j + 0.5) * ts), null, null, tint(tile[k], r, 0.035, 0.01, 0.002)); }
  // walls: back (with window hole), left, right
  const win = { x: 1.1, hw: 0.8, y0: 1.0, y1: 2.4 };
  slab(g, w, h, 0.2, [win], wallM, T(0, 0, -d / 2));
  const wallFr = [[T(0, 0, -d / 2), w], [faceFrame(PI / 2, -w / 2), d], [faceFrame(-PI / 2, -w / 2), d]];
  for (const [fr, len] of wallFr.slice(1)) slab(g, len, h, 0.2, [], wallM, fr);
  if (ceiling) box(g, w + 0.4, 0.12, d + 0.2, wallM, 0, h + 0.06, 0, 0.02);
  for (const [fr, len] of wallFr) {
    mesh(g, rbox(len, 0.14, 0.04, 0.012), trimM, 0, 0.07, 0.02).applyMatrix4(fr);
    mesh(g, rbox(len, 0.12, 0.08, 0.02), trimM, 0, h - 0.06, 0.04).applyMatrix4(fr);
  }
  // window: frame, mullions, sill, glass, curtains, rod
  const wz = -d / 2 + 0.02, wcx = win.x, wcy = (win.y0 + win.y1) / 2, wh = win.y1 - win.y0;
  box(g, win.hw * 2 + 0.03, wh + 0.03, 0.04, M("#dfeefa", 0.05, 0, { opacity: 0.18 }), wcx, wcy, wz - 0.12, 0.01).castShadow = false;
  for (const s of [-1, 1]) { box(g, 0.1, wh + 0.2, 0.24, trimM, wcx + s * (win.hw + 0.03), wcy, wz - 0.06, 0.02); box(g, win.hw * 2 + 0.2, 0.1, 0.24, trimM, wcx, wcy + s * (wh / 2 + 0.03), wz - 0.06, 0.02); }
  box(g, 0.05, wh, 0.06, trimM, wcx, wcy, wz - 0.1, 0.015); for (const f of [0.33, 0.66]) box(g, win.hw * 2, 0.05, 0.06, trimM, wcx, win.y0 + wh * f, wz - 0.1, 0.015);
  box(g, win.hw * 2 + 0.4, 0.06, 0.24, trimM, wcx, win.y0 - 0.06, wz + 0.08, 0.02);
  const pot = lathe("kpot", [[0.001, 0], [0.08, 0], [0.11, 0.16], [0.12, 0.17], [0.1, 0.17], [0.09, 0.05], [0.001, 0.05]], 18);
  for (const px of [-0.4, 0.35]) { mesh(g, pot, M("#c66a3f", 0.7), wcx + px, win.y0 - 0.03, wz + 0.1); for (let k = 0; k < 7; k++) pool.add(sph(0.07, 8, 6), W(0.8), V(wcx + px + r.s(0.07), win.y0 + 0.2 + r() * 0.12, wz + 0.1 + r.s(0.06)), null, null, tint("#4f8a3b", r, 0.2)); }
  const curt = G("curtain" + curtains, () => { const s = new THREE.Shape(), n = 40, cw = 0.62; s.moveTo(0, 0); for (let i = 0; i <= n; i++) { const x = (i / n) * cw; s.lineTo(x, 0.045 * Math.sin((i / n) * PI * 9)); } for (let i = n; i >= 0; i--) { const x = (i / n) * cw; s.lineTo(x, 0.045 * Math.sin((i / n) * PI * 9) + 0.025); } s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: wh + 0.7, bevelEnabled: false, curveSegments: 4 }); e.rotateX(-PI / 2); e.computeVertexNormals(); return e; });
  for (const s of [-1, 1]) mesh(g, curt, M(curtains, 0.85, 0, { side: THREE.DoubleSide }), wcx + s * (win.hw + 0.05) - (s < 0 ? 0.62 : 0) + s * 0.08, win.y0 - 0.45, wz + 0.16);
  rod(g, V(wcx - win.hw - 0.9, win.y1 + 0.28, wz + 0.2), V(wcx + win.hw + 0.9, win.y1 + 0.28, wz + 0.2), 0.022, knob);
  for (const s of [-1, 1]) mesh(g, sph(0.045), knob, wcx + s * (win.hw + 0.92), win.y1 + 0.28, wz + 0.2);
  // left wall run: fridge at back, base cabinets, stove, counter, backsplash, upper cabinets, hood
  const lx = -w / 2 + 0.02, cd = 0.62, z0 = -d / 2 + 0.05, cabY = 0.88;
  const fz = z0 + 0.4;
  box(g, 0.72, 1.85, 0.78, M("#f3ead2", 0.32, 0.05), lx + 0.38, 0.93, fz, 0.09);
  for (const [y, hh] of [[1.45, 0.5], [0.7, 0.7]]) rod(g, V(lx + 0.77, y - hh / 2, fz + 0.3), V(lx + 0.77, y + hh / 2, fz + 0.3), 0.02, ST);
  box(g, 0.02, 0.02, 0.74, M("#d8cdb0", 0.5), lx + 0.745, 1.25, fz, 0.008);
  const runZ0 = fz + 0.45, runZ1 = d / 2 - 0.9, stoveZ = runZ0 + 1.55, stoveW = 0.76;
  for (let z = runZ0; z < runZ1 - 0.3;) {
    if (Math.abs(z + 0.3 - stoveZ) < 0.05 || (z < stoveZ + stoveW / 2 && z + 0.6 > stoveZ - stoveW / 2)) { z = stoveZ + stoveW / 2; continue; }
    const uw = Math.min(0.6, runZ1 - z); if (uw < 0.3) break;
    const zc = z + uw / 2;
    box(g, cd - 0.05, cabY - 0.1, uw, CAB, lx + cd / 2, 0.1 + (cabY - 0.1) / 2, zc, 0.03);
    box(g, 0.06, 0.1, uw, M("#3a332c", 0.9), lx + cd - 0.12, 0.05, zc, 0.01);
    box(g, 0.03, 0.17, uw - 0.04, CAB, lx + cd - 0.01, cabY - 0.12, zc, 0.012);
    box(g, 0.03, cabY - 0.34, uw - 0.04, CAB, lx + cd - 0.01, 0.12 + (cabY - 0.34) / 2, zc, 0.012);
    box(g, 0.02, cabY - 0.48, uw - 0.18, M(shade(cabinets, 1.04), 0.45), lx + cd + 0.012, 0.12 + (cabY - 0.34) / 2, zc, 0.01);
    pool.add(sph(0.025, 10, 8), knob, V(lx + cd + 0.03, cabY - 0.12, zc)); pool.add(sph(0.025, 10, 8), knob, V(lx + cd + 0.03, cabY - 0.32, zc + uw / 2 - 0.1));
    z += uw;
  }
  box(g, cd + 0.05, 0.06, runZ1 - runZ0 + 0.05, M(counter, 0.45), lx + cd / 2 + 0.02, cabY + 0.03, (runZ0 + runZ1) / 2, 0.02);
  // stove
  const sx = lx + cd / 2, WH = M("#f5f2ea", 0.22, 0.05);
  box(g, cd - 0.02, cabY - 0.02, stoveW, WH, sx, (cabY - 0.02) / 2, stoveZ, 0.04);
  box(g, 0.03, 0.4, stoveW - 0.14, M("#202227", 0.15, 0.2), sx + cd / 2 - 0.0, 0.42, stoveZ, 0.02);
  for (const e of [-1, 1]) box(g, 0.03, 0.04, 0.03, ST, sx + cd / 2 + 0.03, 0.72, stoveZ + e * 0.25, 0.01);
  rod(g, V(sx + cd / 2 + 0.06, 0.72, stoveZ - 0.27), V(sx + cd / 2 + 0.06, 0.72, stoveZ + 0.27), 0.015, ST);
  box(g, cd - 0.02, 0.025, stoveW, M("#2b2d32", 0.35, 0.4), sx, cabY + 0.0, stoveZ, 0.01);
  for (const [dx, dz] of [[-0.13, -0.18], [-0.13, 0.18], [0.13, -0.18], [0.13, 0.18]]) mesh(g, torus(0.09, 0.012, 6, 24), M("#111214", 0.5, 0.5), sx + dx, cabY + 0.02, stoveZ + dz, PI / 2);
  box(g, 0.1, 0.22, stoveW, WH, lx + 0.06, cabY + 0.11, stoveZ, 0.03);
  for (let i = 0; i < 4; i++) mesh(g, cyl(0.025, 0.03, 0.04, 12), M("#202227", 0.4, 0.3), sx + cd / 2 - 0.0, 0.8, stoveZ - 0.27 + i * 0.18, 0, 0, PI / 2);
  // kettle
  const kx = sx + 0.12, kz = stoveZ + 0.18, ky = cabY + 0.03;
  mesh(g, lathe("kettle", [[0.001, 0], [0.11, 0], [0.13, 0.03], [0.135, 0.08], [0.115, 0.15], [0.07, 0.19], [0.045, 0.2], [0.045, 0.21], [0.001, 0.215]], 28), M("#cf2f27", 0.25, 0.35), kx, ky, kz);
  mesh(g, sph(0.025), M("#111", 0.5), kx, ky + 0.235, kz);
  mesh(g, torus(0.09, 0.014, 6, 20, PI), M("#111214", 0.5, 0.3), kx, ky + 0.2, kz);
  rod(g, V(kx + 0.1, ky + 0.07, kz), V(kx + 0.22, ky + 0.17, kz), 0.018, M("#cf2f27", 0.25, 0.35));
  // canisters
  for (const [i, c] of [[0, "#2f7f86"], [1, "#d9822b"], [2, "#2f7f86"]]) { const zz = runZ0 + 0.15 + i * 0.2, hh = 0.26 - i * 0.04; mesh(g, cyl(0.075, 0.075, hh, 20), M(c, 0.35, 0.3), lx + 0.18, cabY + 0.06 + hh / 2, zz); mesh(g, cyl(0.08, 0.08, 0.03, 20), MAT.steel(), lx + 0.18, cabY + 0.07 + hh, zz); }
  // backsplash subway tiles
  for (let y = cabY + 0.07, row = 0; y < 1.5; y += 0.1, row++) for (let z = runZ0 + (row % 2 ? 0.1 : 0); z < runZ1 - 0.05; z += 0.2) pool.add(rbox(0.012, 0.09, Math.min(0.19, runZ1 - z), 0.006), W(0.25), V(lx + 0.01, y + 0.05, z + 0.1), null, null, tint("#f6f4ee", r, 0.025));
  // upper cabinets
  for (let z = runZ0; z < runZ1 - 0.3; z += 0.55) {
    if (z + 0.55 > stoveZ - stoveW / 2 - 0.05 && z < stoveZ + stoveW / 2 + 0.05) continue;
    const zc = z + 0.275;
    box(g, 0.36, 0.8, 0.53, CAB, lx + 0.18, 1.95, zc, 0.03);
    box(g, 0.02, 0.6, 0.38, M(shade(cabinets, 1.04), 0.45), lx + 0.37, 1.95, zc, 0.01);
    pool.add(sph(0.022, 10, 8), knob, V(lx + 0.39, 1.7, zc + 0.19));
  }
  box(g, 0.42, 0.06, runZ1 - runZ0, M(shade(cabinets, 0.95), 0.5), lx + 0.21, 2.38, (runZ0 + runZ1) / 2, 0.02);
  const hood = G("hood", () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.58, 0); s.lineTo(0.58, 0.08); s.lineTo(0.28, 0.4); s.lineTo(0, 0.4); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: stoveW, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); e.translate(0, 0, -stoveW / 2); return e; });
  mesh(g, hood, ST, lx, 1.62, stoveZ);
  box(g, 0.26, h - 2.02, 0.4, ST, lx + 0.14, 2.02 + (h - 2.02) / 2, stoveZ, 0.02);
  // table + chairs near the window
  const tx = 1.25, tz = -1.3, TW = M("#b4683a", 0.5), tH = 0.76;
  box(g, 1.3, 0.05, 0.85, TW, tx, tH, tz, 0.02);
  box(g, 1.15, 0.1, 0.7, M(shade("#b4683a", 0.8), 0.55), tx, tH - 0.07, tz, 0.02);
  const leg = lathe("tleg", [[0.001, 0], [0.025, 0], [0.03, 0.1], [0.022, 0.3], [0.032, 0.42], [0.022, 0.55], [0.03, 0.68], [0.035, 0.72], [0.001, 0.72]], 12);
  for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(g, leg, TW, tx + a * 0.57, 0, tz + b * 0.35);
  const chair = (x, z, ry) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
    box(c, 0.44, 0.05, 0.42, TW, 0, 0.45, 0, 0.02);
    for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(c, cyl(0.02, 0.022, 0.45, 10), TW, a * 0.18, 0.225, b * 0.17);
    for (const a of [-1, 1]) mesh(c, cyl(0.022, 0.022, 0.55, 10), TW, a * 0.18, 0.72, -0.18);
    for (const y of [0.72, 0.85, 0.97]) box(c, 0.4, 0.06, 0.025, TW, 0, y, -0.18, 0.01);
    for (const a of [-1, 1]) mesh(c, cyl(0.012, 0.012, 0.36, 8), TW, a * 0.18, 0.15, 0, PI / 2);
  };
  chair(tx - 0.35, tz - 0.62, 0); chair(tx + 0.35, tz - 0.62, 0.1); chair(tx + 0.8, tz + 0.15, -PI / 2 - 0.2);
  mesh(g, lathe("vase", [[0.001, 0], [0.06, 0], [0.08, 0.08], [0.04, 0.18], [0.05, 0.22], [0.001, 0.22]], 18), M("#2a8d8f", 0.2, 0.1), tx - 0.1, tH + 0.025, tz);
  for (let k = 0; k < 5; k++) mesh(g, sph(0.045, 8, 6), M(r.pick(["#f2c12e", "#e2463a", "#ffffff"]), 0.7), tx - 0.1 + r.s(0.06), tH + 0.3 + r() * 0.06, tz + r.s(0.06));
  // wall clock
  mesh(g, G("clock", () => { const c = new THREE.CylinderGeometry(0.2, 0.2, 0.04, 32); c.rotateX(PI / 2); return c; }), M("#fbfaf6", 0.4), -0.9, 2.35, -d / 2 + 0.04);
  mesh(g, torus(0.2, 0.025, 8, 32), M("#c8322c", 0.35, 0.2), -0.9, 2.35, -d / 2 + 0.05);
  box(g, 0.015, 0.13, 0.01, M("#222", 0.5), -0.9, 2.4, -d / 2 + 0.07, 0.004, 0, 0, 0.4);
  box(g, 0.015, 0.1, 0.01, M("#222", 0.5), -0.87, 2.32, -d / 2 + 0.07, 0.004, 0, 0, -1.9);
  pool.build(g);
  g.userData.windowLightPos = V(wcx, wcy, -d / 2 + 0.6);
  return shadowAll(g);
}

// ================================================================== ROMANESQUE BELL TOWER (Pisa-style campanile)
/** Marble campanile: blind-arcaded ground storey, `loggias` open galleries (columns + arches + cornices), belfry with bells.
 *  Real Pisa scale by default (~55 m, 15.5 m wide). Each storey is its own group chained on the one below, so
 *  userData.set({ tilt (deg, lean toward +X), built (storeys shown, fractional = rising), curve (deg straightened per
 *  storey from storey `curveFrom` up = the "banana"), sink (m the base is sunk) }) animates lean and construction.
 *  userData.storeyTop(i) -> world-space top centre of storey i (for scaffolds, cameras, characters). */
export function campanile({ Rc = 5.0, Ro = 7.6, groundH = 10.5, loggiaH = 6.6, loggias = 6, belfryH = 5.2, Rb = 4.0, color = "#f2e8d2", band = "#b0a796", seed = 41, foundation = 3, doorA = 0 } = {}) {
  const root = new THREE.Group(); root.name = "campanile";
  const r = rng(seed), MW = W(0.55), marble = M(color, 0.5), dark = M("#8f7a5e", 0.95), shadowM = M(shade(color, 0.6), 0.95); shadowM.emissive = new THREE.Color(shade(color, 0.16)); dark.emissive = new THREE.Color("#1e160e");   // interiors read as shaded rooms, not render holes
  const storeys = [];
  const ringBlocks = (pool, R, y0, y1, col, course = 0.55, len = 1.0, depth = 0.22, holes = []) => {
    const n = Math.max(12, Math.round((2 * PI * R) / len)), arc = (2 * PI) / n;
    let row = 0;
    for (let y = y0; y < y1 - 0.05; y += course, row++) {
      const h = Math.min(course, y1 - y), cc = (row % 7 === 3) ? band : col;     // occasional grey marble band
      const geo = rbox(q05(2 * R * Math.sin(arc / 2)) - 0.03, h - 0.035, depth, Math.min(0.06, h * 0.2));
      for (let i = 0; i < n; i++) {
        const a = i * arc + (row % 2 ? arc / 2 : 0);
        if (holes.some((o) => Math.abs(((a - o.a + 3 * PI) % (2 * PI)) - PI) < o.hw && y + h / 2 > o.y0 && y + h / 2 < o.y1)) continue;
        const c = tint(cc, r, 0.05, 0.02, 0.006); if (r() < 0.05) c.multiplyScalar(0.93);
        pool.add(geo, MW, V(Math.sin(a) * (R - depth / 2), y + h / 2, Math.cos(a) * (R - depth / 2)), { y: a }, null, c);
      }
    }
  };
  const archRing = (pool, R, n, yTop, tube, col, off = 0) => {      // round arches between n columns on radius R
    const arc = (2 * PI) / n, half = R * Math.sin(arc / 2);
    const geo = torus(half, tube, 6, 18, PI);
    for (let i = 0; i < n; i++) { const a = (i + 0.5) * arc + off; pool.add(geo, MW, V(Math.sin(a) * R * Math.cos(arc / 2), yTop - half, Math.cos(a) * R * Math.cos(arc / 2)), { y: a, order: "YXZ" }, null, tint(col, r, 0.04)); }
  };
  const columns = (pool, R, n, y0, h, rad, col, off = 0) => {
    const shaft = cyl(rad * 0.9, rad, h - 0.5, 12), capG = rbox(rad * 2.7, 0.3, rad * 2.7, 0.06), baseG = cyl(rad * 1.35, rad * 1.45, 0.22, 12);
    for (let i = 0; i < n; i++) {
      const a = i * (2 * PI) / n + off, x = Math.sin(a) * R, z = Math.cos(a) * R, c = tint(col, r, 0.04);
      pool.add(baseG, MW, V(x, y0 + 0.11, z), null, null, c);
      pool.add(shaft, MW, V(x, y0 + 0.22 + (h - 0.5) / 2, z), null, null, c);
      pool.add(capG, MW, V(x, y0 + h - 0.15, z), { y: a }, null, tint(shade(col, 1.02), r, 0.03));
    }
  };
  const cornice = (g, R0, R1, y, h, col) => { mesh(g, lathe("cor" + gk(R0, R1, h), [[R0, 0], [R1, 0], [R1 + 0.12, h * 0.35], [R1 + 0.12, h * 0.7], [R1 - 0.05, h], [R0, h]], 64), M(col, 0.5), 0, y, 0); };
  const archPanels = (pool, R, n, yTop, yBand, col, off = 0) => {   // wall band above the columns with round arch openings
    const arc = (2 * PI) / n, half = R * Math.sin(arc / 2), ys = yTop - half, Rm = R * Math.cos(arc / 2);
    const geo = slabGeo(2 * half + 0.02, yBand - ys, 0.34, [{ x: 0, hw: half - 0.13, y0: 0, y1: half - 0.13, arch: true }]);
    const mold = torus(half - 0.13, 0.09, 6, 18, PI);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * arc + off;
      pool.add(geo, MW, V(Math.sin(a) * (Rm + 0.17), ys, Math.cos(a) * (Rm + 0.17)), { y: a }, null, tint(col, r, 0.04));
      pool.add(mold, MW, V(Math.sin(a) * (Rm + 0.2), ys, Math.cos(a) * (Rm + 0.2)), { y: a }, null, tint(shade(col, 1.03), r, 0.03));
    }
  };
  const shell = (g, R, y0, h) => { const m = mesh(g, cyl(R, R, h, 64, true), marble, 0, y0 + h / 2, 0); m.material = M(color, 0.5, 0, { side: THREE.DoubleSide }); };

  // ---- storey 0: ground floor with blind arcade (15 engaged columns), door
  {
    const g = new THREE.Group(), pool = new Pool(), H = groundH, Rw = Ro - 0.35;
    mesh(g, cyl(Rw - 0.2, Rw - 0.1, H, 48), shadowM, 0, H / 2, 0);
    ringBlocks(pool, Rw, 0.9, H - 1.0, color, 0.6, 1.1, 0.25, [{ a: doorA, hw: 0.13, y0: 0, y1: 4.6 }]);
    const dg = new THREE.Group(); dg.rotation.y = doorA; g.add(dg);
    mesh(g, lathe("plinth" + gk(Rw), [[Rw - 0.2, 0], [Ro + 0.25, 0], [Ro + 0.25, 0.45], [Ro + 0.05, 0.6], [Ro, 0.9], [Rw - 0.2, 0.9]], 64), M(shade(color, 0.96), 0.55), 0, 0, 0);
    columns(pool, Ro - 0.12, 15, 0.9, H - 2.6, 0.34, color);
    archRing(pool, Ro - 0.12, 15, H - 1.0, 0.22, color);
    for (let i = 0; i < 15; i++) { const a = (i + 0.5) * (2 * PI) / 15; pool.add(rbox(0.9, 0.9, 0.08, 0.04), MW, V(Math.sin(a) * (Rw + 0.02), H - 2.9, Math.cos(a) * (Rw + 0.02)), { y: a, z: PI / 4 }, null, tint(band, r, 0.08)); }   // lozenge inlays
    if (foundation > 0) {                                                        // shallow foundation (visible in a dig)
      const Rf = Ro + 0.6;
      mesh(g, cyl(Rf - 0.25, Rf - 0.25, foundation, 48), M("#8f8574", 0.95), 0, -foundation / 2, 0);
      ringBlocks(pool, Rf, -foundation, 0, "#b3a68c", 0.45, 0.8, 0.3);
    }
    box(dg, 2.1, 3.9, 0.3, dark, 0, 2.85, Rw - 0.05, 0.05);                      // door
    mesh(dg, torus(1.05, 0.16, 6, 18, PI), MW, 0, 4.8, Rw + 0.05).material = M(shade(color, 1.02), 0.5);
    cornice(g, Rc, Ro + 0.2, H - 1.0, 1.0, shade(color, 0.98));
    pool.build(g); storeys.push({ g, H });
  }
  // ---- loggias: core wall with doors, 30 columns, arches, shell band, cornice
  for (let k = 0; k < loggias; k++) {
    const g = new THREE.Group(), pool = new Pool(), H = loggiaH, colH = H - 1.9, n = 30;
    mesh(g, cyl(Rc - 0.25, Rc - 0.25, H, 40), shadowM, 0, H / 2, 0);
    const doors = []; for (let i = 0; i < 6; i++) doors.push({ a: (i / 6) * 2 * PI + k * 0.4, hw: 0.11, y0: 0, y1: 3.3 });
    ringBlocks(pool, Rc, 0, H, color, 0.55, 0.95, 0.22, doors);
    for (const d of doors) {
      const fr = RY(d.a);
      pool.add(rbox(1.0, 3.2, 0.1, 0.03), dark, V(0, 1.6, Rc - 0.24), null, null, undefined, fr);
      for (const sx of [-1, 1]) pool.add(rbox(0.28, 3.3, 0.42, 0.05), MW, V(sx * 0.64, 1.65, Rc - 0.1), null, null, tint(shade(color, 1.02), r, 0.04), fr);
      pool.add(rbox(1.6, 0.36, 0.44, 0.06), MW, V(0, 3.42, Rc - 0.1), null, null, tint(shade(color, 1.02), r, 0.04), fr);
    }
    mesh(g, cyl(Ro - 0.25, Ro - 0.25, 0.12, 48), M(shade(color, 0.85), 0.8), 0, 0.06, 0);   // gallery floor
    columns(pool, Ro - 0.45, n, 0.12, colH, 0.2, color, k % 2 ? PI / n : 0);
    archPanels(pool, Ro - 0.45, n, colH + 0.12 + 0.55, H - 0.86, color, k % 2 ? PI / n : 0);
    for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * PI; pool.add(rbox(0.5, 0.22, 0.32, 0.05), MW, V(Math.sin(a) * (Ro - 0.12), H - 0.86, Math.cos(a) * (Ro - 0.12)), { y: a }, null, tint(shade(color, 0.97), r, 0.05)); }  // corbel table
    cornice(g, Rc, Ro + 0.15, H - 0.75, 0.75, shade(color, 0.98));
    pool.build(g); storeys.push({ g, H });
  }
  // ---- belfry: smaller drum with arched openings, bells, top rail
  {
    const g = new THREE.Group(), pool = new Pool(), H = belfryH, n = 12;
    mesh(g, cyl(Rb - 0.15, Rb - 0.15, 0.3, 40), M(shade(color, 0.85), 0.8), 0, 0.15, 0);
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; pool.add(rbox(1.0, H - 1.0, 0.7, 0.08), MW, V(Math.sin(a) * (Rb - 0.35), (H - 1.0) / 2, Math.cos(a) * (Rb - 0.35)), { y: a }, null, tint(color, r, 0.05)); }
    archRing(pool, Rb - 0.3, n, H - 0.55, 0.2, color, 0);
    mesh(g, cyl(Rb + 0.05, Rb + 0.05, 0.75, 48, true), M(color, 0.5, 0, { side: THREE.DoubleSide }), 0, H - 0.4, 0);
    cornice(g, 0.5, Rb + 0.2, H, 0.45, shade(color, 0.98));
    const bronze = M("#8a6a3a", 0.35, 0.9), bell = lathe("bell", [[0.001, 0], [0.62, 0], [0.58, 0.12], [0.45, 0.5], [0.38, 0.9], [0.3, 1.05], [0.001, 1.08]], 24);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI + 0.3; mesh(g, bell, bronze, Math.sin(a) * 2.2, 1.6, Math.cos(a) * 2.2); }
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; pool.add(cyl(0.05, 0.05, 0.9, 6), MAT.iron(), V(Math.sin(a) * (Rb + 0.05), H + 0.9, Math.cos(a) * (Rb + 0.05))); }
    mesh(g, torus(Rb + 0.05, 0.05, 6, 64), MAT.iron(), 0, H + 1.35, 0, PI / 2);
    pool.build(g); storeys.push({ g, H });
  }
  // chain: storey i is a child of storey i-1, sitting on its top
  let parent = root;
  storeys.forEach((s, i) => { s.base = i === 0 ? 0 : storeys[i - 1].H; s.g.position.y = s.base; parent.add(s.g); parent = s.g; shadowAll(s.g); });
  const st = { tilt: 0, built: storeys.length, curve: 0, curveFrom: 3, sink: 0 };
  root.userData.set = (o = {}) => {
    Object.assign(st, o);
    root.rotation.z = -(st.tilt * PI) / 180; root.position.y = root.userData.baseY - (Ro + 0.3) * Math.sin((Math.abs(st.tilt) * PI) / 180) - st.sink;
    storeys.forEach((s, i) => {
      s.g.rotation.z = i >= st.curveFrom ? (st.curve * PI) / 180 : 0;
      const k = Math.min(1, Math.max(0, st.built - i));
      s.g.visible = k > 0.001;
      for (const c of s.g.children) if (!c.isGroup) { c.visible = true; c.scale.y = 1; c.position.y = c.userData.y0 ?? (c.userData.y0 = c.position.y); }
      if (k > 0 && k < 1) { for (const c of s.g.children) if (!c.isGroup) { c.scale.y = k; c.position.y = c.userData.y0 * k; } }
      if (i + 1 < storeys.length) storeys[i + 1].g.position.y = s.H * (k < 1 ? k : 1);
    });
    root.updateMatrixWorld(true);
  };
  root.userData.storeyTop = (i) => { root.updateMatrixWorld(true); const s = storeys[Math.min(i, storeys.length - 1)]; return s.g.localToWorld(V(0, s.H, 0)); };
  root.userData.storeys = storeys;
  root.userData.height = storeys.reduce((a, s) => a + s.H, 0);
  root.userData.Ro = Ro; root.userData.baseY = 0;
  root.userData.place = (x, y, z) => { root.position.set(x, y, z); root.userData.baseY = y; root.userData.set(); };
  return root;
}

/** timber scaffold ring around a cylinder (radius R) from y0 to y1: poles, ledgers, plank decks, ladders, ropes. */
export function scaffold({ R = 8.4, y0 = 0, y1 = 10, poles = 18, lift = 2.0, wood = "#9a6a3e", seed = 51, skip = null } = {}) {
  // skip(angle) -> true leaves a gap (e.g. over a dig); angle = atan2(x, z) of the pole
  const g = new THREE.Group(), pool = new Pool(), r = rng(seed), Wd = W(0.8); g.name = "scaffold";
  const ang = (i) => (i / poles) * 2 * PI;
  const sk = (i) => skip && skip(((ang(i) + PI) % (2 * PI)) - PI);
  for (const RR of [R, R + 1.2]) for (let i = 0; i < poles; i++) {
    if (sk(i)) continue;
    const a = ang(i) + r.s(0.03), h = y1 - y0 + 1.2 + r() * 0.8;
    pool.add(cyl(0.07, 0.09, h, 7), Wd, V(Math.sin(a) * RR, y0 + h / 2, Math.cos(a) * RR), { x: r.s(0.02), z: r.s(0.02) }, null, tint(wood, r, 0.18, 0.05));
  }
  for (let y = y0 + lift; y <= y1 + 0.01; y += lift) for (const RR of [R, R + 1.2]) for (let i = 0; i < poles; i++) {
    if (sk(i) || sk(i + 1)) continue;
    const a0 = ang(i), a1 = ang(i + 1), p0 = V(Math.sin(a0) * RR, y, Math.cos(a0) * RR), p1 = V(Math.sin(a1) * RR, y, Math.cos(a1) * RR);
    const d = p1.clone().sub(p0), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize());
    pool.add(rbox(0.1, 0.1, L + 0.3, 0.03), Wd, p0.clone().add(p1).multiplyScalar(0.5), q, null, tint(wood, r, 0.16, 0.04));
    if (RR === R) { // plank deck between the two rings
      const mid = (ang(i) + ang(i + 1)) / 2, pw = 2 * (R + 0.6) * Math.sin(PI / poles);
      for (let k = 0; k < 4; k++) pool.add(rbox(pw * 0.98, 0.05, 0.26, 0.015), Wd, V(Math.sin(mid) * (R + 0.15 + k * 0.29), y + 0.08, Math.cos(mid) * (R + 0.15 + k * 0.29)), { y: mid + r.s(0.02) }, null, tint(shade(wood, 1.15), r, 0.15, 0.05));
    }
  }
  for (let i = 0; i < poles; i += 2) {             // diagonal braces
    if (sk(i) || sk(i + 1)) continue;
    const a0 = ang(i), a1 = ang(i + 1);
    beam(g, V(Math.sin(a0) * (R + 1.2), y0 + 0.1, Math.cos(a0) * (R + 1.2)), V(Math.sin(a1) * (R + 1.2), y0 + lift * 2, Math.cos(a1) * (R + 1.2)), 0.08, 0.08, M(shade(wood, 0.85), 0.8), 0.02);
  }
  for (const a of [0.3, 2.4, 4.4]) {               // ladders
    const x = Math.sin(a) * (R + 1.6), z = Math.cos(a) * (R + 1.6), L = Math.min(y1 - y0, 6);
    for (const s of [-0.25, 0.25]) pool.add(cyl(0.04, 0.04, L, 6), Wd, V(x + Math.cos(a) * s, y0 + L / 2, z - Math.sin(a) * s), { x: Math.cos(a) * -0.12, z: Math.sin(a) * -0.12 }, null, tint(wood, r, 0.1));
  }
  pool.build(g);
  return shadowAll(g);
}
