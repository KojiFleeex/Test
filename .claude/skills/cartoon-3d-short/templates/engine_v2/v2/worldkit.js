// worldkit.js - shared world-building helpers extracted from catsworld.js (2026-12-17, pigeon): canvas textures, wood/noise tiles,
// merge bag (flat-colour bevelled parts merged per material key). catsworld.js keeps its own copy (unchanged, no regress needed).
import * as THREE from "three";
import * as P from "./props.js";
const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function canvasTex(w, h, draw, { rep = null, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
export const woodTile = (seed = 3, base = "#b8875a", dark = "50,28,12", w = 256, h = 256, rep = [1, 1], lines = 70) => canvasTex(w, h, (x, W, H) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${r() < 0.5 ? dark : "235,200,150"},${0.04 + r() * 0.07})`; x.fillRect(0, r() * H, W, 3 + r() * 20); }
  for (let k = 0; k < lines; k++) { x.strokeStyle = `rgba(${dark},${0.05 + r() * 0.16})`; x.lineWidth = 0.6 + r() * 1.5; x.beginPath(); const yy = r() * H, a = r() * 5;
    x.moveTo(0, yy); x.bezierCurveTo(W * 0.33, yy + a, W * 0.66, yy - a, W, yy + r() * 4 - 2); x.stroke(); }
  for (let k = 0; k < 2; k++) { const cx = r() * W, cy = r() * H; for (let j = 5; j > 0; j--) { x.strokeStyle = `rgba(${dark},${0.08 + j * 0.02})`; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx, cy, j * 6, j * 2, 0, 0, TAU); x.stroke(); } }
}, { rep });
export const noiseTile = (seed, w, base, spots, rep = [1, 1], srgb = true) => canvasTex(w, w, (x, W) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, W);
  for (const [n, col, s0, s1, a0, a1] of spots) for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${col},${a0 + r() * (a1 - a0)})`; const s = s0 + r() * (s1 - s0); x.beginPath(); x.ellipse(r() * W, r() * W, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); x.fill(); }
}, { rep, srgb });
// ---------------------------------------------------------------- merge bag (flat-colour bevelled parts merged per material key; copied from dazzleworld.js)
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _n = V(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const _GC = new Map(); const GC = (k, f) => { let g = _GC.get(k); if (!g) _GC.set(k, g = f()); return g; };
export class Bag {
  constructor(mats) { this.B = new Map(); this.mats = mats; }
  add(k, geo, local, col) {
    let b = this.B.get(k); if (!b) this.B.set(k, b = { p: [], n: [], u: [], c: [], i: [], v: 0 });
    _nm.getNormalMatrix(local);
    const Pa = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, base = b.v;
    if (col == null) _c.setRGB(1, 1, 1); else if (col.isColor) _c.copy(col); else _c.set(col);
    for (let j = 0; j < Pa.count; j++) {
      _v.fromBufferAttribute(Pa, j).applyMatrix4(local); _n.fromBufferAttribute(N, j).applyMatrix3(_nm).normalize();
      b.p.push(_v.x, _v.y, _v.z); b.n.push(_n.x, _n.y, _n.z); b.u.push(U ? U.getX(j) : 0, U ? U.getY(j) : 0); b.c.push(_c.r, _c.g, _c.b);
    }
    if (geo.index) { const I = geo.index.array; for (let j = 0; j < I.length; j++) b.i.push(I[j] + base); } else for (let j = 0; j < Pa.count; j++) b.i.push(j + base);
    b.v += Pa.count; return this;
  }
  geo(k, geo, x, y, z, col, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _l.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); return this.add(k, geo, _l, col); }
  box(k, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0, r) { if (w <= 0 || h <= 0 || d <= 0) return this; return this.geo(k, P.rbox(w, h, d, r ?? Math.min(w, h, d) * 0.18), x, y, z, col, rx, ry, rz); }
  cyl(k, rt, rb, h, seg, x, y, z, col, rx = 0, ry = 0, rz = 0) { return this.geo(k, GC(`cy${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), x, y, z, col, rx, ry, rz); }
  sph(k, r, x, y, z, col, sx = 1, sy = 1, sz = 1, seg = 8) { return this.geo(k, GC(`sp${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2))), x, y, z, col, 0, 0, 0, sx, sy, sz); }
  rod(k, a, b, r, col, seg = 6) { const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this; _q.setFromUnitVectors(V(0, 1, 0), d.normalize());
    _l.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, L, 1)); return this.add(k, GC(`rod${r},${seg}`, () => new THREE.CylinderGeometry(r, r, 1, seg)), _l, col); }
  /** beam with rectangular section w x h between two points (up hint +y) */
  beam(k, a, b, w, h, col, r) { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this;
    const z = d.clone().normalize(), x = V().crossVectors(V(0, 1, 0), z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); const y = V().crossVectors(z, x);
    _m.makeBasis(x, y, z); _m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return this.add(k, P.rbox(w, h, L, r ?? Math.min(w, h) * 0.2), _m.clone(), col); }
  build(parent, { cast = true } = {}) {
    const out = {};
    for (const [k, b] of this.B) { if (!b.v) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.v > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, this.mats(k)); me.castShadow = cast && k !== "glass" && k !== "lit"; me.receiveShadow = true; me.name = "cw_" + k; parent.add(me); out[k] = me; }
    this.B.clear(); return out;
  }
}
let _bm = null;
export function bagMats() {
  if (_bm) return _bm;
  const cache = {}, wood = woodTile(5, "#d9bb92", "60,34,14", 256, 256, [1, 1], 60), hair = noiseTile(6, 128, "#ffffff", [[160, "120,100,70", 1, 4, 0.1, 0.25]]);
  const mk = { matte: { roughness: 0.9 }, stone: { roughness: 0.85 }, paint: { roughness: 0.55 }, gloss: { roughness: 0.32 }, metal: { roughness: 0.42, metalness: 0.6 },
    brass: { roughness: 0.3, metalness: 0.85 }, glass: { roughness: 0.1, metalness: 0.3 }, wood: { roughness: 0.78, map: wood }, canvas: { roughness: 0.95, map: hair, side: THREE.DoubleSide },
    lit: { roughness: 0.4, emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0.9 }, litwin: { roughness: 0.4, emissive: new THREE.Color("#ffbe5a"), emissiveIntensity: 0.55 }, leaf: { roughness: 0.8, flatShading: true } };
  return (_bm = (k) => cache[k] || (cache[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...(mk[k] || mk.matte) })));
}
