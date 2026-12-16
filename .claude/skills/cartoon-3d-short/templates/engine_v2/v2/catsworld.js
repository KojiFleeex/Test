// catsworld.js - the WORLD / SET of "Why Ships Carried Cats" (shorts/cats/REGIE.md): a small harbour as an outdoor diorama on a garden table.
// Quay with ramp + loading dressing, a merchant sailing ship moored broadside, the thick TOW ROPE (W.tow), the open-front HOLD dollhouse (flap, lid,
// lamp, rat holes, rope coil), the COOKIE (biscuit) path, and the river corner with the grey warship AMETHYST, shell splashes, tree and "1949" sign.
// Obeys stories/cats_layout.js (all positions + timing from there). All units cm, y up, +z toward the camera.
//   const W = buildCatsWorld(scene, look, { renderer });   W.update(f, t)   (f = STORY/voice frame, pure function of f)
//   W.tow.set(handA, handB) / W.tow.notch(k)   W.hold.{flap,lid,lidObj,cookHand,roof}(f)   W.holdRope.update(f)   W.cookie / W.cookiePos(f) / W.crumb / W.rollBarrel / W.bowl
import * as THREE from "three";
import * as P from "./props.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { studioEnv } from "./reflect.js";
import { lampStandard } from "./city.js";
import { BOARD, SEA, QUAY, SHIP, PLANK, BED, ROPE, ROPE_COIL, BELL, HOLD, HOLE_IN, HOLE_OUT, BARRELS, SHELF, RIVER, AMETHYST, TREE, HONOUR, GAP, K, END, ramp, cl, sm } from "./stories/cats_layout.js";
const PI = Math.PI, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const eo = (x) => 1 - (1 - cl(x)) ** 3;                 // ease out
const ei = (x) => cl(x) ** 2;                            // ease in
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------- layout extras of THIS world (derived from the contract, nothing moved)
export const RV = { x0: BOARD.x0, x1: RIVER.x1, z0: 28.0, z1: BOARD.z1 };      // river water rectangle (RIVER.x1 -17, back bank at z 28 carries the tree)
export const BACK = { z1: -31 };                                                 // far quay strip z -36..-31
const FIRE = [K.fire, K.fire + 14, K.months + 10];                               // shell splash frames (see report: contract literal K.months-20 precedes K.fire)
export const RAMP = { x0: -37, x1: -32, z: 16.5, w: 3.6, yTop: 2.3 };           // loading ramp (descends toward +x onto the quay)
export const CRACK = { x0: -18.6, x1: -17.3, z0: 15.2, z1: 17.8 };              // crack between two quay planks (the cookie is pulled in here)
export const OPENBARREL = { x: -28.9, z: ROPE_COIL.z, r: 1.3, h: 2.0 };          // standing open biscuit barrel at the ramp foot
export const CKR = 1.0;                                                          // cookie radius
export function heightAt(x, z) {
  if (x < BOARD.x0 || x > BOARD.x1 || z < BOARD.z0 || z > BOARD.z1) return BOARD.tableY;
  if (z < BACK.z1) return 0;
  if (z < QUAY.z0) return SEA.y;
  if (x < RV.x1 && z > RV.z0) return SEA.y;
  return 0;
}

// ---------------------------------------------------------------- textures
function canvasTex(w, h, draw, { rep = null, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const woodTile = (seed = 3, base = "#b8875a", dark = "50,28,12", w = 256, h = 256, rep = [1, 1], lines = 70) => canvasTex(w, h, (x, W, H) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${r() < 0.5 ? dark : "235,200,150"},${0.04 + r() * 0.07})`; x.fillRect(0, r() * H, W, 3 + r() * 20); }
  for (let k = 0; k < lines; k++) { x.strokeStyle = `rgba(${dark},${0.05 + r() * 0.16})`; x.lineWidth = 0.6 + r() * 1.5; x.beginPath(); const yy = r() * H, a = r() * 5;
    x.moveTo(0, yy); x.bezierCurveTo(W * 0.33, yy + a, W * 0.66, yy - a, W, yy + r() * 4 - 2); x.stroke(); }
  for (let k = 0; k < 2; k++) { const cx = r() * W, cy = r() * H; for (let j = 5; j > 0; j--) { x.strokeStyle = `rgba(${dark},${0.08 + j * 0.02})`; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx, cy, j * 6, j * 2, 0, 0, TAU); x.stroke(); } }
}, { rep });
const noiseTile = (seed, w, base, spots, rep = [1, 1], srgb = true) => canvasTex(w, w, (x, W) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, W);
  for (const [n, col, s0, s1, a0, a1] of spots) for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${col},${a0 + r() * (a1 - a0)})`; const s = s0 + r() * (s1 - s0); x.beginPath(); x.ellipse(r() * W, r() * W, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); x.fill(); }
}, { rep, srgb });
function stoneBlockTex(rep) {   // quay wall: rows of rectangular blocks
  return canvasTex(256, 128, (x, W, H) => { const r = P.rng(17); x.fillStyle = "#b9b09e"; x.fillRect(0, 0, W, H);
    for (let j = 0; j < 4; j++) { const y = j * H / 4; let xx = (j % 2) * 30; while (xx < W + 60) { const w = 50 + r() * 40; x.fillStyle = `rgba(${r() < 0.5 ? "80,72,62" : "235,228,212"},${0.08 + r() * 0.14})`; x.fillRect(xx, y, w, H / 4);
      x.fillStyle = "rgba(50,44,38,0.55)"; x.fillRect(xx, y, 2.2, H / 4); xx += w; } x.fillStyle = "rgba(50,44,38,0.55)"; x.fillRect(0, y, W, 2.2); } }, { rep });
}
function hullTex() {   // broadside planking of the merchant ship: u 0 stern..1 bow (28 cm), v 0 keel..1 deck edge (y -1.6..3.2)
  return canvasTex(1024, 256, (x, W, H) => { const r = P.rng(44), cm = W / 28, ycm = (y) => (1 - (y + 1.6) / 4.8) * H;
    x.fillStyle = "#7a4e30"; x.fillRect(0, 0, W, H);
    for (let y = -1.6; y < 3.2; y += 0.38) { x.fillStyle = `rgba(${r() < 0.5 ? "40,22,10" : "230,190,140"},${0.05 + r() * 0.08})`; x.fillRect(0, ycm(y + 0.38), W, 0.38 * H / 4.8);
      let xx = r() * 4; while (xx < 28) { x.fillStyle = "rgba(30,16,8,0.5)"; x.fillRect(xx * cm, ycm(y + 0.38), 1.6, 0.38 * H / 4.8); xx += 3.2 + r() * 3; }
      x.fillStyle = "rgba(25,14,6,0.7)"; x.fillRect(0, ycm(y + 0.38) - 0.8, W, 1.6); }
    x.fillStyle = "#2c2118"; x.fillRect(0, ycm(3.2), W, ycm(2.62) - ycm(3.2));                         // black upper strake
    x.fillStyle = "#e8d9a8"; x.fillRect(0, ycm(2.12), W, ycm(1.74) - ycm(2.12));                       // cream wale
    x.fillStyle = "#2c2118"; for (let i = 0; i < 6; i++) { const cx = (6.5 + i * 3.1) * cm; x.fillRect(cx - 0.55 * cm, ycm(2.05), 1.1 * cm, ycm(1.8) - ycm(2.05)); }   // gun ports
    x.fillStyle = "#6b2a22"; x.fillRect(0, ycm(-0.45), W, H - ycm(-0.45));                              // red-brown copper/underbody below water line
    x.fillStyle = "rgba(255,255,255,0.18)"; x.fillRect(0, ycm(-0.52), W, 0.1 * H / 4.8);               // waterline weed
  });
}

// ---------------------------------------------------------------- merge bag (flat-colour bevelled parts merged per material key; copied from dazzleworld.js)
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _n = V(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const _GC = new Map(); const GC = (k, f) => { let g = _GC.get(k); if (!g) _GC.set(k, g = f()); return g; };
class Bag {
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
function bagMats() {
  if (_bm) return _bm;
  const cache = {}, wood = woodTile(5, "#d9bb92", "60,34,14", 256, 256, [1, 1], 60), hair = noiseTile(6, 128, "#ffffff", [[160, "120,100,70", 1, 4, 0.1, 0.25]]);
  const mk = { matte: { roughness: 0.9 }, stone: { roughness: 0.85 }, paint: { roughness: 0.55 }, gloss: { roughness: 0.32 }, metal: { roughness: 0.42, metalness: 0.6 },
    brass: { roughness: 0.3, metalness: 0.85 }, glass: { roughness: 0.1, metalness: 0.3 }, wood: { roughness: 0.78, map: wood }, canvas: { roughness: 0.95, map: hair, side: THREE.DoubleSide },
    lit: { roughness: 0.4, emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0.9 }, litwin: { roughness: 0.4, emissive: new THREE.Color("#ffbe5a"), emissiveIntensity: 0.55 }, leaf: { roughness: 0.8, flatShading: true } };
  return (_bm = (k) => cache[k] || (cache[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...(mk[k] || mk.matte) })));
}

// ---------------------------------------------------------------- water (gentle waves, quay + hull foam, slight shading patches); material is ready for planarMaterial()
function makeWater({ x0, x1, z0, z1, nx, nz, cA, cB, shade, hull = true, quayFoam = true, amp = 1 }) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, col = [], t = new THREE.Color(), ca = new THREE.Color(cA), cb = new THREE.Color(cB);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = cl(shade(x, z)); t.copy(ca).lerp(cb, k).multiplyScalar(0.94 + 0.1 * hash(Math.floor(x * 0.3), Math.floor(z))); col.push(t.r, t.g, t.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const U = { uT: { value: 0 }, uHull: { value: new THREE.Vector4(0, -50, 14, 3.6) }, uAmp: { value: amp }, uQF: { value: quayFoam ? 1 : 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.05 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    const Wv = `uniform float uT; uniform float uAmp; varying vec2 vWp; float wv(vec2 p){ return uAmp*(0.035*sin(p.x*0.42 + p.y*0.27 + uT*0.9) + 0.02*sin(p.x*1.1 + uT*1.4) + 0.016*sin(p.y*1.7 - uT*1.7 + p.x*0.5) + 0.008*sin((p.x + p.y)*2.9 + uT*2.6)); }`;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + Wv)
      .replace("#include <beginnormal_vertex>", `vec2 wp0 = position.xz; float h0 = wv(wp0); vec3 objectNormal = normalize(vec3(-(wv(wp0 + vec2(0.1, 0.0)) - h0) / 0.1, 1.0, -(wv(wp0 + vec2(0.0, 0.1)) - h0) / 0.1));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1.0, 0.0, 0.0);
      #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + wv(position.xz), position.z); vWp = position.xz;");
    const F = `uniform float uT; uniform vec4 uHull; uniform float uQF; varying vec2 vWp;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
      vec2 rip(vec2 p){ vec2 g = vec2(0.0); float a = 0.5, fq = 2.1; for (int i = 0; i < 3; i++) { float ph = uT * (1.1 + 0.5*float(i)); vec2 dir = vec2(cos(1.9*float(i)+0.4), sin(1.9*float(i)+0.4));
        float w = dot(p, dir) * fq + ph + 2.0*vn(p*0.6 + float(i)); g += dir * cos(w) * a; a *= 0.6; fq *= 1.9; } return g; }`;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + F)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec2 p = vWp; vec2 g = rip(p) * 0.1 + rip(p * 3.1 + 7.0) * 0.04;
        vec2 hd = abs(p - uHull.xy) - uHull.zw; float dh = length(max(hd, 0.0)) + min(max(hd.x, hd.y), 0.0);
        float dq = ${QUAY.z0.toFixed(1)} - p.y;
        float fN = vn(p * 7.0 + vec2(uT * 0.5, -uT * 0.35)) * 0.6 + vn(p * 17.0 - uT) * 0.4;
        float foam = smoothstep(0.7, 0.05, dh) * smoothstep(0.35, 0.65, fN) + uQF * smoothstep(0.65, 0.05, dq + 0.12 * sin(p.x * 1.3 + uT * 1.5)) * smoothstep(0.3, 0.6, fN);
        vec3 gv = (viewMatrix * vec4(-g.x, 0.0, -g.y, 0.0)).xyz * (1.0 - clamp(foam, 0.0, 1.0)); normal = normalize(normal + gv);
        float deep = vn(p * 0.16 + vec2(uT * 0.02, 0.0)); diffuseColor.rgb *= mix(0.84, 1.1, deep);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 0.98), clamp(foam, 0.0, 1.0) * 0.85);
        roughnessFactor = mix(roughnessFactor, 0.55, clamp(foam, 0.0, 1.0)); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.1;"); };
  mat.customProgramCacheKey = () => "catsWater" + (hull ? "H" : "N");
  const m = new THREE.Mesh(g, mat); m.position.y = SEA.y; m.receiveShadow = true; m.castShadow = false; m.userData.U = U; return m;
}

// =====================================================================================================================
export function buildCatsWorld(scene, look, { renderer } = {}) {
  const t0 = performance.now();
  const world = new THREE.Group(); world.name = "catsWorld"; scene.add(world);
  const env = renderer ? studioEnv(renderer) : null;
  const C = { world, env, B: new Bag(bagMats()), R: P.rng(1949), ups: [], A: {}, W: {} };
  const { W, A } = C;
  buildGround(C); buildQuay(C); buildShip(C); buildTow(C); buildHold(C); buildCookie(C); buildRiver(C);
  C.B.build(world);
  // ------------------------------------------------ the miniature: tabletop skirts + outdoor garden + golden rim
  const resin = [{ axis: "x", at: BOARD.x0, from: BACK.z1, to: QUAY.z0, y0: SEA.bed, y1: SEA.y }, { axis: "x", at: BOARD.x1, from: BACK.z1, to: QUAY.z0, y0: SEA.bed, y1: SEA.y },
    { axis: "x", at: BOARD.x0, from: RV.z0, to: RV.z1, y0: SEA.bed, y1: SEA.y }, { axis: "z", at: BOARD.z1, from: RV.x0, to: RV.x1, y0: SEA.bed, y1: SEA.y }];
  const TTop = buildTabletop(scene, { clipRoot: null, heightAt, bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin, outdoor: true, pencil: null, pots: [] });
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });
  const goldM = new THREE.MeshPhysicalMaterial({ color: "#d6a84c", metalness: 0.85, roughness: 0.3, clearcoat: 0.4, emissive: new THREE.Color("#3a2406"), emissiveIntensity: 0.35 });
  if (env) { goldM.envMap = env; goldM.envMapIntensity = 1.2; }
  { const rimG = new THREE.Group(); world.add(rimG); const y = 0.21, t = 0.55, h = 0.42, rim = (w, d, x, z) => { const m = new THREE.Mesh(P.rbox(w, h, d, 0.12), goldM); m.position.set(x, y, z); m.castShadow = true; rimG.add(m); };
    rim(BOARD.x1 - BOARD.x0 + t, t, 0, BOARD.z0); rim(t, BOARD.z1 - BOARD.z0, BOARD.x0, (BOARD.z0 + BOARD.z1) / 2); rim(t, BOARD.z1 - BOARD.z0, BOARD.x1, (BOARD.z0 + BOARD.z1) / 2);
    const fx0 = HOLD.x0 - 0.3, fx1 = HOLD.x1 + 0.3;   // front rim leaves the hold flap free
    rim(fx0 - BOARD.x0, t, (BOARD.x0 + fx0) / 2, BOARD.z1); rim(BOARD.x1 - fx1, t, (fx1 + BOARD.x1) / 2, BOARD.z1); }
  // ------------------------------------------------ update (pure function of the story frame)
  const update = (f, t = f / 30) => { for (const u of C.ups) u(f, t); };
  W.world = world; W.heightAt = heightAt; W.od = OD; W.tt = TTop; W.update = update; W.anchors = A; W.layout = { RV, RAMP, CRACK, OPENBARREL, BACK };
  update(0, 0);
  console.log("[catsworld] build ms", Math.round(performance.now() - t0));
  return W;
}

// ---------------------------------------------------------------- ground: land blocks, sea bed, water, far quay strip
function buildGround(C) {
  const { world, W, B, R } = C;
  const grassM = new THREE.MeshStandardMaterial({ map: noiseTile(5, 256, "#7aa04c", [[260, "60,100,40", 3, 14, 0.1, 0.3], [180, "170,200,90", 2, 8, 0.1, 0.3]], [6, 4]), roughness: 0.95 });
  const cobM = new THREE.MeshStandardMaterial({ map: noiseTile(8, 256, "#a69d8a", [[500, "60,58,55", 2, 6, 0.15, 0.35], [300, "210,200,185", 2, 7, 0.1, 0.3]], [14, 6]), roughness: 0.9 });
  const sideM = new THREE.MeshStandardMaterial({ map: stoneBlockTex([6, 1]), roughness: 0.85 });
  const slab = (x0, x1, z0, z1, top) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, -SEA.bed, z1 - z0), [sideM, sideM, top, sideM, sideM, sideM]);
    m.position.set((x0 + x1) / 2, SEA.bed / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; world.add(m); return m; };
  slab(BOARD.x0, BOARD.x1, BOARD.z0, BACK.z1, cobM);
  slab(BOARD.x0, BOARD.x1, QUAY.z0, 26.2, cobM);
  slab(BOARD.x0, RV.x1, 26.2, RV.z0, grassM);
  slab(RV.x1, BOARD.x1, 26.2, BOARD.z1, grassM);
  { const g = new THREE.PlaneGeometry(BOARD.x1 - BOARD.x0, BOARD.z1 - BOARD.z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#2a4a44", roughness: 0.95 }));
    m.position.set(0, SEA.bed + 0.01, (BOARD.z0 + BOARD.z1) / 2); world.add(m); }
  const water = makeWater({ x0: BOARD.x0, x1: BOARD.x1, z0: BACK.z1, z1: QUAY.z0, nx: 150, nz: 60, cA: "#4a8a8c", cB: "#2d5f66", shade: (x, z) => (QUAY.z0 - z) / 22 });
  world.add(water); W.water = water; water.name = "water";
  const river = makeWater({ x0: RV.x0, x1: RV.x1, z0: RV.z0, z1: RV.z1, nx: 60, nz: 28, cA: "#7d7a66", cB: "#5f6256", shade: (x, z) => (z - RV.z0) / 12 + 0.2 * Math.sin(x * 0.3), hull: false, quayFoam: false, amp: 0.7 });
  world.add(river); W.riverWater = river; river.name = "riverWater"; river.userData.U.uHull.value.set(AMETHYST.x, AMETHYST.z, AMETHYST.L * 0.5, 1.7);
  C.ups.push((f, t) => { water.userData.U.uT.value = t; river.userData.U.uT.value = t; });
  // far quay strip: simple sheds, crates, bollards, a crane (background)
  for (const [x, w, d, col] of [[-30, 13, 4, "#9c4a3a"], [-6, 11, 4, "#6f6a5c"], [20, 16, 4, "#8a6a48"], [38, 8, 4, "#9c4a3a"]]) { const h = 4.6, z = -33.2;
    B.box("paint", w, h, d, x, h / 2, z, col, 0, 0, 0, 0.08);
    for (let i = 0; i < Math.floor(w / 3.2); i++) B.box("glass", 1.0, 1.1, 0.06, x - w / 2 + 2 + i * 3.2, 3.0, z + d / 2 + 0.02, "#2a3440");
    B.box("paint", w + 0.7, 0.35, d + 0.7, x, h + 0.15, z, "#5e5a58"); B.box("paint", w + 0.2, 0.9, d + 0.2, x, h + 0.7, z, "#6b5a50", 0, 0, 0, 0.2); }
  for (let i = 0; i < 12; i++) { const x = -42 + R() * 84, z = -35 + R() * 2.2, s = 0.7 + R() * 0.7; B.box("wood", s, s, s, x, s / 2, z, ["#b3814b", "#8b5a32", "#7a6a50"][i % 3], 0, R() * 0.6, 0, 0.05); }
  for (let x = -40; x <= 40; x += 6) { B.cyl("metal", 0.3, 0.34, 0.6, 10, x, 0.3, BACK.z1 + 0.5, "#2c2c30"); B.cyl("metal", 0.4, 0.4, 0.1, 10, x, 0.62, BACK.z1 + 0.5, "#2c2c30"); }
  B.box("stone", BOARD.x1 - BOARD.x0, 0.3, 0.6, 0, 0.15, BACK.z1 - 0.3, "#d9d0bd", 0, 0, 0, 0.05);
  // far crane (slowly turning)
  const crane = new THREE.Group(); crane.position.set(8, 0, -33); world.add(crane);
  { const Bc = new Bag(bagMats()); Bc.box("paint", 1.6, 1.2, 1.6, 0, 0.6, 0, "#7a2e22"); Bc.rod("metal", [0, 1.2, 0], [0, 9, 0], 0.22, "#3a3d44", 8);
    Bc.rod("metal", [0, 9, 0], [-7, 9.6, 0], 0.16, "#3a3d44", 6); Bc.rod("metal", [0, 9, 0], [2.5, 8.8, 0], 0.16, "#3a3d44", 6); Bc.box("matte", 1, 1, 1, 2.5, 8.4, 0, "#3a3d44");
    Bc.rod("metal", [-6.8, 9.5, 0], [-6.8, 5.5, 0], 0.02, "#202020", 4); Bc.box("wood", 1.2, 0.8, 0.8, -6.8, 5.1, 0, "#b3814b"); Bc.build(crane); }
  C.ups.push((f, t) => { crane.rotation.y = 0.5 * Math.sin(t * 0.15); });
  // a little far boat sailing slowly across the harbour (background life)
  const boat = new THREE.Group(); world.add(boat);
  { const Bb = new Bag(bagMats()); Bb.box("wood", 3.2, 0.5, 1.1, 0, 0.2, 0, "#8a5a36", 0, 0, 0, 0.2); Bb.box("wood", 1.0, 0.4, 1.0, 1.9, 0.45, 0, "#8a5a36", 0, 0, 0, 0.15); Bb.rod("wood", [0, 0.4, 0], [0, 3.6, 0], 0.05, "#6e4b30");
    Bb.geo("canvas", GC("sail", () => { const g = new THREE.PlaneGeometry(1.7, 2.8); g.translate(-0.85, 1.6, 0); return g; }), 0.05, 0.4, 0, "#efe8d4"); Bb.build(boat); }
  C.ups.push((f, t) => { const u = (f % 2600) / 2600; boat.position.set(-40 + 80 * u, SEA.y + 0.06 + 0.04 * Math.sin(t * 1.3), -24 + 2 * Math.sin(u * 5)); boat.rotation.set(0.03 * Math.sin(t * 1.1), 0, 0.04 * Math.sin(t * 0.9)); });
}

// ---------------------------------------------------------------- quay: stone kerb, plank deck with a crack, bollards, ramp + trestle, dressing
function buildQuay(C) {
  const { world, B, R, A, ups, W } = C;
  const qy = QUAY.y, th = 0.3;
  // stone kerb along the water edge (whole board width), higher in front of the quay deck
  for (let x = -45; x < 45; x += 3) { const onQ = x + 3 > QUAY.x0 && x < QUAY.x1, h = onQ ? 0.5 : 0.16;
    B.box("stone", 2.94, h, 0.9, x + 1.5, h / 2, QUAY.z0 + 0.45, ["#d4cbb6", "#c8bfaa", "#dcd3be"][Math.floor(hash(x) * 3)], 0, 0, 0, 0.05); }
  // dark underlay (with a pit under the crack) + planks running toward the water (so the seams between them are the cracks)
  const x0 = QUAY.x0, x1 = QUAY.x1, z0 = QUAY.z0 + 0.9, z1 = QUAY.z1, dk = "#17100a";
  B.box("matte", x1 - x0, 0.26, CRACK.z0 - z0, (x0 + x1) / 2, 0.13, (z0 + CRACK.z0) / 2, dk, 0, 0, 0, 0.01);
  B.box("matte", x1 - x0, 0.26, z1 - CRACK.z1, (x0 + x1) / 2, 0.13, (CRACK.z1 + z1) / 2, dk, 0, 0, 0, 0.01);
  B.box("matte", CRACK.x0 - x0, 0.26, CRACK.z1 - CRACK.z0, (x0 + CRACK.x0) / 2, 0.13, (CRACK.z0 + CRACK.z1) / 2, dk, 0, 0, 0, 0.01);
  B.box("matte", x1 - CRACK.x1, 0.26, CRACK.z1 - CRACK.z0, (CRACK.x1 + x1) / 2, 0.13, (CRACK.z0 + CRACK.z1) / 2, dk, 0, 0, 0, 0.01);
  B.box("matte", CRACK.x1 - CRACK.x0, 0.03, CRACK.z1 - CRACK.z0, (CRACK.x0 + CRACK.x1) / 2, 0.02, (CRACK.z0 + CRACK.z1) / 2, "#050302", 0, 0, 0, 0.005);   // the dark pit floor
  const pw = 1.52, tint = (i, j) => { const c = new THREE.Color("#a98458"); c.offsetHSL(0, 0, (hash(i, j) - 0.5) * 0.14); return c; };
  for (let i = 0; i < 25; i++) { const xa = x0 + i * pw + 0.04, xb = Math.min(x1, xa + pw - 0.08), crack = (xa < CRACK.x0 && xb > CRACK.x0 - 1.5) || (xb > CRACK.x1 && xa < CRACK.x1 + 0.4);
    const seg = (za, zb, a, b, j) => { if (b - a < 0.1 || zb - za < 0.1) return; B.box("wood", b - a, th, zb - za - 0.04, (a + b) / 2, th / 2, (za + zb) / 2, tint(i, j), 0, 0, 0, 0.04); };
    if (crack) { seg(z0, CRACK.z0, xa, xb, 0); seg(CRACK.z0, CRACK.z1, xa < CRACK.x0 ? xa : CRACK.x1, xa < CRACK.x0 ? CRACK.x0 : xb, 1); seg(CRACK.z1, z1, xa, xb, 2); }
    else { const cut = 17 + hash(i) * 6; seg(z0, cut, xa, xb, 0); seg(cut, z1, xa, xb, 3); } }
  // bollards, cleats, hatch for the plank landing
  for (const x of [-27, -20, -6, 3]) { B.cyl("metal", 0.3, 0.38, 0.8, 10, x, qy + 0.4, QUAY.z0 + 1.5, "#2c2c30"); B.cyl("metal", 0.46, 0.4, 0.14, 10, x, qy + 0.86, QUAY.z0 + 1.5, "#2c2c30"); }
  B.box("wood", 2.4, 0.18, 0.9, PLANK.from[0], qy + 0.09 + 0.28, PLANK.from[1] + 0.6, "#8a6a48", 0, 0, 0, 0.04);   // landing step under the gangway foot
  // loading ramp (planks sloping down toward +x) + trestle platform
  const ang = Math.atan2(RAMP.yTop - qy, RAMP.x1 - RAMP.x0), rl = Math.hypot(RAMP.x1 - RAMP.x0, RAMP.yTop - qy);
  const rcx = (RAMP.x0 + RAMP.x1) / 2, rcy = (RAMP.yTop + qy) / 2;
  for (let k = 0; k < 4; k++) { const z = RAMP.z - RAMP.w / 2 + (k + 0.5) * RAMP.w / 4; B.box("wood", rl, 0.22, RAMP.w / 4 - 0.06, rcx, rcy - 0.11, z, tint(k, 7), 0, 0, -ang, 0.03); }
  for (let k = 0; k <= 6; k++) { const u = k / 6, x = lerp(RAMP.x0, RAMP.x1, u), y = lerp(RAMP.yTop, qy, u); B.box("wood", 0.22, 0.12, RAMP.w + 0.3, x, y + 0.02, RAMP.z, "#6f5238", 0, 0, -ang, 0.02); }
  for (const s of [-1, 1]) B.box("wood", rl, 0.45, 0.2, rcx, rcy + 0.18, RAMP.z + s * (RAMP.w / 2 + 0.08), "#7a5a3a", 0, 0, -ang, 0.05);   // side boards
  const px0 = RAMP.x0 - 4.4;
  B.box("wood", RAMP.x0 - px0, 0.3, RAMP.w + 0.6, (px0 + RAMP.x0) / 2, RAMP.yTop - 0.15, RAMP.z, "#9a7648", 0, 0, 0, 0.05);
  for (const [dx, dz] of [[0.4, -1], [0.4, 1], [4.0, -1], [4.0, 1]]) B.box("wood", 0.45, RAMP.yTop - 0.3, 0.45, px0 + dx, (RAMP.yTop - 0.3) / 2, RAMP.z + dz * (RAMP.w / 2 + 0.1), "#6f5238", 0, 0, 0, 0.05);
     // chock that holds the barrel before it rolls
  for (const [x, z, s] of [[px0 + 0.7, RAMP.z - 1.0, 1.3], [px0 + 0.7, RAMP.z + 0.9, 1.1], [px0 + 1.4, RAMP.z - 0.1, 1.0]]) B.box("wood", s, s, s, x, RAMP.yTop + s / 2, z, "#b3814b", 0, hash(z) * 0.6, 0, 0.06);
  // dressing at the water edge and in the corners (the action zone z 16..23 stays free)
  const barrelStatic = (x, z, r, h, col) => addBarrel(B, x, qy, z, r, h, col, true);
  barrelStatic(-3.2, 15.0, 1.15, 1.9, "#8b5a32"); barrelStatic(-1.6, 15.4, 1.15, 1.9, "#7a4e2a"); barrelStatic(-2.4, 14.7, 1.15, 1.9, "#94603a");
  barrelStatic(-30.6, 14.6, 1.1, 1.8, "#8b5a32"); barrelStatic(4.2, 24.6, 1.1, 1.8, "#7a4e2a");
  for (const [x, z, s, ry] of [[1.6, 14.6, 1.5, 0.1], [1.6, 14.6 + 0.0, 1.2, 0.3], [-24.2, 14.9, 1.4, 0.2], [-5.5, 14.5, 1.1, 0.5]]) B.box("wood", s, s, s, x, qy + s / 2 + (s === 1.2 ? 1.5 : 0), z, ["#b3814b", "#a47340"][Math.abs(Math.round(x)) % 2], 0, ry, 0, 0.06);
  for (const [x, z, ry] of [[-30.0, 24.2, 0.3], [-29.0, 23.2, -0.4], [4.4, 17.0, 0.2]]) { B.geo("canvas", sackGeo(), x, qy + 0.62, z, "#c2a574", 0, ry * 3, 0, 0.9, 0.85, 0.85); B.cyl("rope", 0.2, 0.2, 0.1, 6, x, qy + 1.05, z, "#8a6a3a"); }
  // lamps (city lampStandard) + stacked coil of thin rope on the kerb
  for (const x of [-30.5, 3.4]) { const l = lampStandard({ h: 4.2, color: "#2e3a34", n: 1 }); l.scale.setScalar(0.62); l.position.set(x, qy, QUAY.z0 + 1.4); world.add(l); }
  A.deckY = SHIP.deckY; A.quayY = qy; A.bed = [BED.x, BED.y, BED.z]; A.crack = [(CRACK.x0 + CRACK.x1) / 2, qy, (CRACK.z0 + CRACK.z1) / 2];
  A.ramp = { top: [RAMP.x0, RAMP.yTop, RAMP.z], bottom: [RAMP.x1, qy, RAMP.z] };
}
function addBarrel(B, x, y, z, r, h, col, closed = true) {
  const prof = [[0, 0], [r * 0.82, 0], [r * 0.96, h * 0.14], [r, h * 0.5], [r * 0.96, h * 0.86], [r * 0.84, h]];
  const key = `bar${r.toFixed(2)},${h.toFixed(2)}`; const geo = GC(key, () => new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 14));
  B.geo("wood", geo, x, y, z, col);
  if (closed) B.cyl("wood", r * 0.84, r * 0.84, 0.08, 14, x, y + h - 0.02, z, new THREE.Color(col).multiplyScalar(0.85));
  for (const k of [0.17, 0.8]) { const rr = (k < 0.5 ? r * 0.97 : r * 0.95) + 0.02; B.cyl("metal", rr, rr, 0.13, 14, x, y + h * k, z, "#2f2f34"); }
  B.cyl("metal", r * 0.99 + 0.02, r * 0.99 + 0.02, 0.1, 14, x, y + h * 0.5, z, "#2f2f34");
}

// ---------------------------------------------------------------- merchant sailing ship, moored broadside (bow +x), hull side faces the camera
function buildShip(C) {
  const { world, A, ups, W } = C;
  const L = SHIP.L, B2 = SHIP.B / 2, x0 = SHIP.x0, dY = SHIP.deckY;
  const g = new THREE.Group(); g.name = "ship"; g.position.set(0, 0, SHIP.z); world.add(g);
  const hbAt = (u) => { let w = 1; if (u < 0.06) w = 0.8 + 0.2 * Math.sqrt(Math.max(0, 1 - ((0.06 - u) / 0.06) ** 2)); if (u > 0.64) w = 1 - 0.97 * Math.pow((u - 0.64) / 0.36, 1.55); return B2 * w; };
  const sheer = (u) => 0.42 * Math.pow(Math.max(0, (u - 0.62) / 0.38), 2) + 0.5 * Math.pow(Math.max(0, (0.18 - u) / 0.18), 2);   // bulwark rise at bow and stern
  const RING = [[dY, 0.94], [2.2, 0.99], [0.9, 1.0], [-0.6, 0.98], [-1.1, 0.8], [-1.45, 0.45], [-1.62, 0]];
  const n = 56, pos = [], uv = [], idx = [], nr = RING.length * 2 - 1;
  for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + L * u, hb = hbAt(u);
    for (let j = 0; j < RING.length; j++) { const [y, k] = RING[j]; pos.push(x, y, -hb * k); uv.push(u, (y + 1.62) / (dY + 1.62)); }
    for (let j = RING.length - 2; j >= 0; j--) { const [y, k] = RING[j]; pos.push(x, y, hb * k); uv.push(u, (y + 1.62) / (dY + 1.62)); }
    if (i < n) for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = a + nr; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();
  const hullM = new THREE.MeshStandardMaterial({ map: hullTex(), roughness: 0.78, side: THREE.DoubleSide });
  const hull = new THREE.Mesh(hg, hullM); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  { const tp = [], ti = []; for (let j = 0; j < nr; j++) tp.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]); tp.push(x0, 0.8, 0); for (let j = 0; j < nr - 1; j++) ti.push(nr, j, j + 1);
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute("uv", new THREE.Float32BufferAttribute(tp.filter((_, i) => i % 3 !== 1).map((v, i) => i % 2 ? 0.5 : v * 0.1), 2)); tg.setIndex(ti); tg.computeVertexNormals();
    const tm = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: "#5a3a24", roughness: 0.8, side: THREE.DoubleSide })); tm.castShadow = true; g.add(tm); }
  // deck strip
  { const dp = [], di = [], du = []; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + L * u, hb = hbAt(u) * 0.94 - 0.05; dp.push(x, dY, -hb, x, dY, hb); du.push(x * 0.35, 0, x * 0.35, 1); if (i < n) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3)); dg.setAttribute("uv", new THREE.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals();
    const tex = woodTile(21, "#b89068", "60,36,16", 256, 128, [1, 3], 50); const deck = new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); deck.receiveShadow = true; g.add(deck); }
  const S = new Bag(bagMats());
  // bulwark (both sides) with a gap for the gangway on the camera side, cap rail, stanchions
  const GAPX = [-15.1, -12.9];
  for (const s of [-1, 1]) for (let i = 0; i < n; i += 1) { const u0 = i / n, u1 = (i + 1) / n, xa = x0 + L * u0, xb = x0 + L * u1;
    if (s > 0 && xb > GAPX[0] && xa < GAPX[1]) continue; const za = s * (hbAt(u0) * 0.94 - 0.14), zb = s * (hbAt(u1) * 0.94 - 0.14), h = 0.95 + sheer((u0 + u1) / 2);
    S.beam("wood", [xa, dY + h / 2, za], [xb, dY + h / 2, zb], 0.2, h, i % 2 ? "#6b3a28" : "#74402c", 0.03);
    S.beam("wood", [xa, dY + h + 0.04, za], [xb, dY + h + 0.04, zb], 0.36, 0.1, "#b08a5a", 0.03); }
  for (const s of [-1, 1]) for (const xx of [GAPX[0] - 0.12, GAPX[1] + 0.12]) if (s > 0) { const hb = hbAt((xx - x0) / L) * 0.94 - 0.14; S.box("wood", 0.22, 1.5, 0.3, xx, dY + 0.75, hb, "#b08a5a", 0, 0, 0, 0.04); }
  // stern cabin
  const cx = -27.1, cw = 6.0, cd = 5.4, ch = 3.1;
  S.box("wood", cw, ch, cd, cx, dY + ch / 2, 0, "#8a5a3a", 0, 0, 0, 0.08); S.box("wood", cw + 0.5, 0.3, cd + 0.5, cx, dY + ch + 0.15, 0, "#4e3322", 0, 0, 0, 0.06);
  S.box("wood", cw - 0.2, 0.25, cd - 0.2, cx, dY + ch + 0.42, 0, "#a07848", 0, 0, 0, 0.05);
  for (let k = 0; k < 3; k++) { const wx = cx - 1.75 + k * 1.75; S.box("litwin", 1.0, 1.05, 0.08, wx, dY + 1.7, cd / 2 + 0.02, "#ffc870"); S.box("wood", 1.25, 0.2, 0.14, wx, dY + 1.12, cd / 2 + 0.05, "#e8d9a8", 0, 0, 0, 0.03); S.box("wood", 0.08, 1.05, 0.12, wx, dY + 1.7, cd / 2 + 0.06, "#e8d9a8"); }
  S.box("wood", 0.08, 1.4, 1.1, cx + cw / 2 + 0.02, dY + 0.85, 0.2, "#4e3322"); S.box("litwin", 0.06, 0.6, 0.6, cx + cw / 2 + 0.03, dY + 1.0, -1.6, "#ffc870");
  for (let k = 0; k < 4; k++) S.rod("wood", [cx - cw / 2 + 0.5 + k * 1.6, dY + ch + 0.55, cd / 2 - 0.2], [cx - cw / 2 + 0.5 + k * 1.6, dY + ch + 1.2, cd / 2 - 0.2], 0.05, "#e8d9a8");
  S.rod("wood", [cx - cw / 2 + 0.2, dY + ch + 1.2, cd / 2 - 0.2], [cx + cw / 2 - 0.2, dY + ch + 1.2, cd / 2 - 0.2], 0.05, "#e8d9a8");
  S.rod("metal", [cx - cw / 2 - 0.1, dY + ch + 0.45, 0], [cx - cw / 2 - 0.1, dY + ch + 2.2, 0], 0.05, "#3a3a3a"); S.box("litwin", 0.5, 0.7, 0.5, cx - cw / 2 - 0.1, dY + ch + 2.0, 0, "#ffd890");
  // deck dressing: hatches, capstan, wheel, rope coils, boat on skids, skylight
  for (const [hx, hw] of [[-19.4, 2.6], [-9.8, 2.4]]) { S.box("wood", hw, 0.5, 2.2, hx, dY + 0.25, 0, "#6e4a30", 0, 0, 0, 0.05);
    for (let k = 0; k < 5; k++) S.box("wood", 0.14, 0.12, 2.2, hx - hw / 2 + 0.3 + k * (hw - 0.6) / 4, dY + 0.56, 0, "#8a6a48"); S.box("wood", hw, 0.1, 0.16, hx, dY + 0.58, 0, "#3a2a1c"); }
  S.cyl("wood", 0.5, 0.62, 1.1, 10, -4.8, dY + 0.55, 0, "#7a5636"); S.cyl("metal", 0.3, 0.3, 0.2, 8, -4.8, dY + 1.2, 0, "#2c2c30"); for (const a of [0, PI / 2, PI / 4, 3 * PI / 4]) S.rod("wood", [-4.8 + Math.cos(a) * 1.0, dY + 0.95, Math.sin(a) * 1.0], [-4.8 - Math.cos(a) * 1.0, dY + 0.95, -Math.sin(a) * 1.0], 0.07, "#a07848");
  S.cyl("wood", 0.9, 0.9, 0.12, 12, -23.0, dY + 0.06, 0, "#5e4630"); S.rod("wood", [-23.0, dY, 0], [-23.0, dY + 1.1, 0], 0.1, "#6e4a30");
  for (let k = 0; k < 8; k++) { const a = k * PI / 4; S.rod("wood", [-23.0, dY + 1.4, 0], [-23.0, dY + 1.4 + Math.cos(a) * 0.8, Math.sin(a) * 0.8], 0.05, "#c09858"); }
  S.cyl("wood", 0.8, 0.8, 0.12, 14, -23.0, dY + 1.4, 0, "#8a6a48", PI / 2, 0, 0).geo("wood", GC("torw", () => new THREE.TorusGeometry(0.85, 0.06, 5, 16)), -23.0, dY + 1.4, 0, "#c09858", 0, PI / 2 * 0, 0);
  for (const [rx, rz] of [[-12.0, -1.6], [-17.0, 1.8], [-5.6, 1.6]]) { for (let k = 0; k < 3; k++) S.geo("rope", GC("coilt", () => new THREE.TorusGeometry(0.55, 0.16, 5, 12)), rx, dY + 0.18 + k * 0.28, rz, "#c4a56a", PI / 2, 0, 0); }
  S.sph("wood", 1.6, -5.4 - 4.4, dY + 0.1, -1.7, "#7a4e30", 1.5, 0.45, 0.55, 10); S.box("wood", 3.0, 0.15, 0.2, -9.6, dY + 0.14, -1.2, "#4e3322"); S.box("wood", 3.0, 0.15, 0.2, -9.6, dY + 0.14, -2.3, "#4e3322");
  S.box("wood", 1.8, 0.7, 1.0, -21.2, dY + 0.35, -1.8, "#6e4a30", 0, 0, 0, 0.05); S.box("glass", 1.5, 0.08, 0.7, -21.2, dY + 0.74, -1.8, "#3a4a50");
  for (const [bx, bz, bs] of [[-0.4 - 3.4, -2.0, 1.0], [-2.6, 1.0, 0.9]]) S.box("wood", bs, bs, bs, bx, dY + bs / 2, bz, "#b3814b", 0, 0.3, 0, 0.05);
  // masts, crosstrees, yards, furled sails, crow's nest
  const masts = [{ x: -15.5, h: 16.5, r: 0.38, yards: [[4.6, 9.2], [7.7, 7.6], [11.0, 5.2]], nest: 12.6, name: "main" }, { x: -7.5, h: 14.0, r: 0.33, yards: [[4.4, 8.0], [7.2, 6.4], [9.8, 4.6]], name: "fore" }, { x: -21.4, h: 11.5, r: 0.3, yards: [[6.6, 5.4]], name: "miz" }];
  const rope = "#c4a56a", cloth = "#ddd2b0";
  for (const m of masts) {
    S.cyl("wood", m.r * 0.55, m.r, m.h * 0.72, 8, m.x, dY + m.h * 0.36, 0, "#7a5636"); S.cyl("wood", m.r * 0.35, m.r * 0.55, m.h * 0.32, 8, m.x, dY + m.h * 0.84, 0, "#8a6a48");
    S.box("wood", 0.5, 0.2, 1.9, m.x, dY + m.h * 0.7, 0, "#5e4630"); S.cyl("metal", m.r * 0.5, m.r * 0.5, 0.5, 8, m.x, dY + m.h + 0.2, 0, "#2c2c30");
    for (const [yy, w] of m.yards) { S.cyl("wood", 0.1, 0.16, w, 8, m.x - 0.1, dY + yy, 0, "#6e4a30", PI / 2, 0, 0);
      S.cyl("canvas", 0.46, 0.46, w * 0.88, 9, m.x - 0.1, dY + yy + 0.52, 0, cloth, PI / 2, 0, 0);
      for (let k = 0; k < 5; k++) S.cyl("rope", 0.5, 0.5, 0.11, 9, m.x - 0.1, dY + yy + 0.52, (k - 2) * w * 0.2, rope, PI / 2, 0, 0); }
    if (m.nest) { const ny = dY + m.nest; S.cyl("wood", 1.75, 1.75, 0.2, 14, m.x, ny, 0, "#6e4a30"); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; S.rod("wood", [m.x + Math.cos(a) * 1.7, ny, Math.sin(a) * 1.7], [m.x + Math.cos(a) * 1.7, ny + 1.15, Math.sin(a) * 1.7], 0.07, "#8a6a48"); }
      S.geo("wood", GC("nestring", () => new THREE.TorusGeometry(1.7, 0.1, 5, 24)), m.x, ny + 1.15, 0, "#b08a5a", PI / 2, 0, 0); A.nest = [m.x, ny + 0.1, SHIP.z]; }
    // shrouds with ratlines
    for (const s of [-1, 1]) for (const dx of [-0.75, 0.55]) { const hbm = hbAt((m.x + dx - x0) / L) * 0.94 - 0.2, top = [m.x, dY + m.h * 0.72, s * 0.25], bot = [m.x + dx, dY + 1.1, s * hbm];
      S.rod("rope", top, bot, 0.035, "#2c2418", 5);
      if (dx > 0) for (let k = 1; k < 7; k++) { const t = k / 7.5, a = [lerp(top[0], bot[0], t), lerp(top[1], bot[1], t), lerp(top[2], bot[2], t)], t2 = t, b = [lerp(m.x - 0.75, m.x + dx, 0) , 0, 0]; const bA = lerp3([m.x, dY + m.h * 0.72, s * 0.25], [m.x - 0.75, dY + 1.1, s * hbAt((m.x - 0.75 - x0) / L) * 0.94 - 0.2], t2); S.rod("rope", a, bA, 0.022, "#2c2418", 4); } }
  }
  // bowsprit, jib, stays
  const bsA = [-6.2, dY + 0.5, 0], bsB = [0.2, dY + 2.6, 0]; S.rod("wood", bsA, bsB, 0.2, "#6e4a30", 8); S.cyl("canvas", 0.34, 0.34, 4.6, 8, -2.8, dY + 1.7, 0, cloth, 0, 0, 1.2);
  S.rod("rope", [-7.5, dY + 14.0, 0], bsB, 0.03, "#2c2418", 4); S.rod("rope", [-15.5, dY + 16.5, 0], [-7.5, dY + 10.6, 0], 0.03, "#2c2418", 4); S.rod("rope", [-21.4, dY + 11.5, 0], [-15.5, dY + 11.8, 0], 0.03, "#2c2418", 4);
  S.rod("rope", [-15.5, dY + 16.5, 0], [-27.5, dY + 4.2, 0], 0.03, "#2c2418", 4); S.rod("rope", [-7.5, dY + 14, 0], [-1.9, dY + 1.0, 0], 0.03, "#2c2418", 4);
  S.rod("wood", [-21.4, dY + 3.0, 0], [-27.6, dY + 3.4, 0], 0.13, "#6e4a30", 6); S.cyl("canvas", 0.4, 0.4, 5.0, 8, -24.5, dY + 3.7, 0, cloth, 0, 0, PI / 2 + 0.05);   // spanker boom + furled spanker
  // ship's bell on a post at the gangway side + davit, anchor on the bow
  S.rod("wood", [BELL.x, dY, BELL.z - SHIP.z - 1.1], [BELL.x, BELL.y + 0.7, BELL.z - SHIP.z - 1.1], 0.14, "#6e4a30", 6); S.rod("wood", [BELL.x, BELL.y + 0.7, BELL.z - SHIP.z - 1.1], [BELL.x, BELL.y + 0.7, BELL.z - SHIP.z], 0.1, "#6e4a30", 6);
  S.box("wood", 0.5, 0.24, 0.5, -0.0 - 3.6, dY + 0.12, 0, "#4e3322"); S.rod("metal", [-2.3, dY + 0.3, B2 * 0.2], [-2.0, dY + 1.9, B2 * 0.2], 0.1, "#2c2c30");
  const parts = S.build(g); for (const k of ["metal", "brass"]) if (parts[k] && C.env) parts[k].material.envMap = C.env;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
  // bell (swings)
  const bell = new THREE.Group(); bell.position.set(BELL.x, BELL.y + 0.55, BELL.z - SHIP.z); g.add(bell);
  { const bg = new THREE.LatheGeometry([[0, -0.5], [0.52, -0.5], [0.46, -0.3], [0.3, 0.05], [0.18, 0.3], [0.1, 0.42]].map(([a, b]) => new THREE.Vector2(a, b)), 12); const bm = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: "#d8a640", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide })); bm.castShadow = true; bell.add(bm); if (C.env) bm.material.envMap = C.env; }
  // pennant at the main top + gull on the foremast top
  const flagG = new THREE.PlaneGeometry(2.2, 0.9, 10, 1); flagG.translate(1.1, 0, 0); const f0 = Float32Array.from(flagG.attributes.position.array);
  const flag = new THREE.Mesh(flagG, new THREE.MeshStandardMaterial({ color: "#c8282e", roughness: 0.7, side: THREE.DoubleSide })); flag.position.set(-15.5, dY + 17.0, 0); g.add(flag);
  const gull = makeGull(); gull.position.set(-7.5, dY + 14.35, 0.05); gull.rotation.y = 0.3; g.add(gull); A.gull = [-7.5, dY + 14.35, SHIP.z];
  A.mast = masts.map((m) => [m.x, dY, SHIP.z]); A.shipG = g;
  // gangway plank (world coordinates, static) with rope rails
  { const a = [PLANK.from[0], QUAY.y + 0.2, PLANK.from[1]], b = [PLANK.to[0], dY + 0.18, PLANK.to[1]], PB = new Bag(bagMats()), d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
    PB.beam("wood", a, b, PLANK.w, 0.22, "#a98458", 0.03);
    for (let k = 0; k <= 9; k++) { const t = (k + 0.5) / 10, p = lerp3(a, b, t); PB.beam("wood", [p[0] - PLANK.w / 2, p[1] + 0.13, p[2]], [p[0] + PLANK.w / 2, p[1] + 0.13, p[2]], 0.07, 0.06, "#6e4a30", 0.01); }
    for (const s of [-1, 1]) { const px = PLANK.from[0] + s * (PLANK.w / 2 + 0.05), pts = [0.04, 0.5, 0.96].map((t) => lerp3(a, b, t)), tops = pts.map((p) => [px, p[1] + 1.15, p[2]]);
      pts.forEach((p, i) => PB.rod("wood", [px, p[1] + 0.1, p[2]], tops[i], 0.07, "#8a6a48", 6)); PB.rod("rope", tops[0], tops[1], 0.05, "#c4a56a", 5); PB.rod("rope", tops[1], tops[2], 0.05, "#c4a56a", 5);
      PB.rod("rope", [tops[0][0], tops[0][1] - 0.45, tops[0][2]], [tops[2][0], tops[2][1] - 0.45, tops[2][2]], 0.03, "#c4a56a", 4); }
    PB.build(world); A.plankTop = [PLANK.to[0], dY + 0.29, PLANK.to[1]]; A.plankBottom = [PLANK.from[0], QUAY.y + 0.31, PLANK.from[1]]; A.plankLen = len; }
  W.ship = { group: g, bell, flag, gull, hbAt };
  A.bell = [BELL.x, BELL.y, BELL.z];
  ups.push((f, t) => {
    g.position.y = 0.035 * Math.sin(t * 1.1); g.rotation.set(0.004 * Math.sin(t * 0.8), 0, 0.005 * Math.sin(t * 0.9 + 1));
    bell.rotation.set(0.12 * Math.sin(t * 1.5 + 2), 0, 0.05 * Math.sin(t * 1.1));
    const fp = flagG.attributes.position; for (let i = 0; i < fp.count; i++) { const xx = f0[i * 3]; fp.setZ(i, 0.2 * Math.sin(xx * 3.4 - t * 6) * xx / 2.2); fp.setY(i, f0[i * 3 + 1] - 0.08 * xx * Math.sin(t * 2)); } fp.needsUpdate = true;
    flag.rotation.y = 0.15 * Math.sin(t * 0.5);
    gull.userData.anim(f, t);
    W.water.userData.U.uHull.value.set(x0 + L / 2, SHIP.z, L / 2 - 0.4, B2 - 0.1);
  });
}
// a small low-poly gull (preens, turns its head, now and then shakes its wings)
function makeGull() {
  const g = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: "#f4f2ee", roughness: 0.7 }), grey = new THREE.MeshStandardMaterial({ color: "#9aa3aa", roughness: 0.7 }), yel = new THREE.MeshStandardMaterial({ color: "#f0b030", roughness: 0.5 });
  const mk = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, par = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; par.add(m); return m; };
  const sp = new THREE.SphereGeometry(0.5, 8, 6);
  mk(sp, white, 0, 0.42, 0, 0.55, 0.42, 0.85); const head = new THREE.Group(); head.position.set(0.32, 0.82, 0.05); g.add(head);
  mk(sp, white, 0, 0, 0, 0.3, 0.3, 0.3, head); mk(new THREE.ConeGeometry(0.1, 0.42, 5), yel, 0.34, -0.03, 0, 1, 1, 1, head).rotation.z = -PI / 2;
  mk(new THREE.SphereGeometry(0.045, 5, 4), new THREE.MeshBasicMaterial({ color: "#151515" }), 0.17, 0.08, 0.13, 1, 1, 1, head); mk(new THREE.SphereGeometry(0.045, 5, 4), new THREE.MeshBasicMaterial({ color: "#151515" }), 0.17, 0.08, -0.1, 1, 1, 1, head);
  const wings = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(-0.05, 0.62, s * 0.3); g.add(w); mk(new THREE.BoxGeometry(0.9, 0.06, 0.4), grey, -0.1, 0, s * 0.12, 1, 1, 1, w); wings.push(w); }
  mk(new THREE.BoxGeometry(0.5, 0.06, 0.3), white, -0.6, 0.45, 0, 1, 1, 1).rotation.z = 0.2;
  for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 4), yel, 0.05, 0.1, s * 0.14);
  g.userData.anim = (f, t) => { const k = f % 220, preen = k > 60 && k < 100, shake = k > 150 && k < 170;
    head.rotation.set(preen ? 0.25 * Math.sin(k * 0.9) : 0, 0.5 * Math.sin(t * 0.7) * (preen ? 0.2 : 1), preen ? -0.6 : 0.1 * Math.sin(t * 1.3));
    const fl = shake ? 0.9 * Math.abs(Math.sin(k * 1.1)) : 0.04 * Math.sin(t * 2); wings[0].rotation.x = fl; wings[1].rotation.x = -fl; g.position.y += 0; };
  g.scale.setScalar(1.15); return g;
}

// ---------------------------------------------------------------- braided, lumpy rope along any polyline (3 twisted strands + core + blue whipping bands)
function sackGeo() {   // lumpy burlap sack: wide belly, pinched neck, flat bottom
  return GC("sackgeo", () => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.1 * (hash(Math.round(v.x * 9), Math.round(v.z * 9 + v.y * 5)) - 0.5); v.multiplyScalar(k);
      if (v.y > 0.35) { const t = cl((v.y - 0.35) / 0.65); const sq = lerp(1, 0.42, t * t); v.x *= sq; v.z *= sq; v.y += 0.18 * t; } if (v.y < -0.7) v.y = -0.7; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; });
}
class RopeMesh {
  /** N samples; r = rope radius; wound(s, L) -> 0..1 mask of the blue whipping; lay = length of one twist */
  constructor(N, { r = 0.28, seg = 7, lay = 1.7, wound = null, pitch = 0.3, phase = 0 } = {}) {
    this.N = N; this.r = r; this.seg = seg; this.lay = lay; this.wound = wound; this.pitch = pitch; this.phase = phase; const tubes = 5, vc = N * seg * tubes;
    this.pos = new Float32Array(vc * 3); this.nor = new Float32Array(vc * 3); this.col = new Float32Array(vc * 3);
    const idx = []; for (let t = 0; t < tubes; t++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) { const a = (t * N + i) * seg + j, b = (t * N + i) * seg + (j + 1) % seg, c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    g.setIndex(vc > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); this.geo = g;
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.sc = [new THREE.Color("#ecd49a"), new THREE.Color("#dcc080"), new THREE.Color("#f2e0ac")]; this.core = new THREE.Color("#8a6c40"); this.b1 = new THREE.Color("#3a78e0"); this.b2 = new THREE.Color("#2150a8");
    this.length = 0; this._T = V(); this._Nn = V(); this._Bb = V(); this._tmp = V();
  }
  rebuild(pts) {
    const { N, seg, r, pos, nor, col } = this, T = this._T, Nn = this._Nn, Bb = this._Bb, tmp = this._tmp, tc = new THREE.Color(); let s = 0; const S = new Float32Array(N);
    for (let i = 1; i < N; i++) { s += pts[i].distanceTo(pts[i - 1]); S[i] = s; } this.length = s;
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)]; T.subVectors(b, a).normalize();
      if (i === 0) { Nn.set(0, 1, 0); if (Math.abs(T.y) > 0.9) Nn.set(1, 0, 0); } Nn.addScaledVector(T, -Nn.dot(T)).normalize(); Bb.crossVectors(T, Nn);
      const p = pts[i], si = S[i];
      for (let t = 0; t < 5; t++) for (let j = 0; j < seg; j++) {
        const ph = j * TAU / seg; let cx = p.x, cy = p.y, cz = p.z, rad, lc; const cph = Math.cos(ph), sph = Math.sin(ph);
        if (t < 3) { const ang = t * TAU / 3 + si * TAU / this.lay + this.phase, rho = r * 0.5, ca = Math.cos(ang), sa = Math.sin(ang); rad = r * 0.56 * (1 + 0.15 * Math.sin(si * 8.3 + t * 2.1));
          cx += (Nn.x * ca + Bb.x * sa) * rho; cy += (Nn.y * ca + Bb.y * sa) * rho; cz += (Nn.z * ca + Bb.z * sa) * rho;
          tc.copy(this.sc[t]).multiplyScalar(0.8 + 0.2 * Math.sin(si * 5.1 + t * 1.3) + 0.12 * Math.cos(ph - ang)); }
        else if (t === 3) { rad = r * 0.55; tc.copy(this.core); }
        else { const m = this.wound ? this.wound(si, s, i) : 0, band = Math.sin(si * TAU / this.pitch) > 0.1; rad = m > 0.02 ? r * (1.1 + 0.07 * (band ? 1 : 0) * m) : r * 0.4; tc.copy(band ? this.b1 : this.b2); if (m <= 0.02) tc.copy(this.core); }
        tmp.set(Nn.x * cph + Bb.x * sph, Nn.y * cph + Bb.y * sph, Nn.z * cph + Bb.z * sph); const k = ((t * N + i) * seg + j) * 3;
        pos[k] = cx + tmp.x * rad; pos[k + 1] = cy + tmp.y * rad; pos[k + 2] = cz + tmp.z * rad; nor[k] = tmp.x; nor[k + 1] = tmp.y; nor[k + 2] = tmp.z; col[k] = tc.r; col[k + 1] = tc.g; col[k + 2] = tc.b;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = this.geo.attributes.color.needsUpdate = true; this.geo.computeBoundingSphere();
  }
}
/** coiled rope: 2.5 turns on the floor, then climbs to a second layer; returns dense points, the ring-height profile and the outer end point */
function coilPoints(cx, y0, cz, { r = 0.28, rOut = 2.3, a0 = 0.3 } = {}) {
  const pts = [], pitch = r * 1.95, y1 = y0 + r, turns1 = (rOut - 0.95) / pitch;
  for (let i = 0; i <= 150; i++) { const k = i / 150, th = a0 + k * turns1 * TAU, rr = rOut - k * turns1 * pitch; pts.push(V(cx + Math.cos(th) * rr, y1, cz + Math.sin(th) * rr)); }
  const th1 = a0 + turns1 * TAU, r1 = rOut - turns1 * pitch;
  for (let i = 1; i <= 110; i++) { const k = i / 110, th = th1 + k * 1.6 * TAU, rr = lerp(r1, 1.95, k), up = sm(Math.min(1, k * 5)); pts.push(V(cx + Math.cos(th) * rr, y1 + up * (r * 1.7), cz + Math.sin(th) * rr)); }
  return pts;
}
const coilRingsProfile = (rOut = 2.3, r = 0.28) => { const pitch = r * 1.95, rings = []; for (let rr = rOut; rr > 0.95; rr -= pitch) rings.push([rr, r]); return rings; };
function coilTop(rr, y0, r = 0.28, rOut = 2.3) {   // height of the coil top surface at plan distance rr from the coil centre
  let h = y0;   // ground
  for (const [rc] of coilRingsProfile(rOut, r)) { const d = Math.abs(rr - rc); if (d < r) h = Math.max(h, y0 + r + Math.sqrt(r * r - d * d)); }
  for (const rc of [1.42, 1.9]) { const d = Math.abs(rr - rc); if (d < r) h = Math.max(h, y0 + r + r * 1.7 + Math.sqrt(r * r - d * d)); }
  return h;
}

// ---------------------------------------------------------------- the TOW ROPE (W.tow) + quay coil with the callback notch
function buildTow(C) {
  const { world, W, A, ups } = C, r = ROPE.r, gy = ROPE.y;
  const N = 170, tow = new RopeMesh(N, { r, lay: 1.7, pitch: 0.32, wound: (s, L) => { const a = sm((s - 0.1) / 0.3) * (1 - sm((s - 1.5) / 0.3)), b = sm((s - (L - 7.0)) / 0.5) * (1 - sm((s - (L - 2.2)) / 0.5)); return Math.max(a, b); } });
  tow.mesh.name = "towRope"; world.add(tow.mesh);
  // static coil (blue wound all along), outer end at E
  const a0 = 0.3, coilRes = 260, coil = new RopeMesh(coilRes, { r, seg: 7, lay: 1.7, pitch: 0.3, wound: () => 1 }); coil.mesh.name = "quayCoil";
  const cpts = coilPoints(ROPE_COIL.x, ROPE_COIL.y, ROPE_COIL.z, { r, a0 }); const dense = new THREE.CatmullRomCurve3(cpts, false, "centripetal").getSpacedPoints(coilRes - 1);
  coil.rebuild(dense); world.add(coil.mesh);
  const E = V(ROPE_COIL.x + Math.cos(a0) * 2.3, ROPE_COIL.y + r + 0.0, ROPE_COIL.z + Math.sin(a0) * 2.3);
  // the dummy "core disc" inside the coil so the sun does not fall through the gap
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.14, 16), new THREE.MeshStandardMaterial({ color: "#3a2e22", roughness: 1 })); m.position.set(ROPE_COIL.x, ROPE_COIL.y + 0.07, ROPE_COIL.z); world.add(m); }
  // notch: a bitten cavity with frayed fibres on the front of the outer ring (appears with k)
  const nG = new THREE.Group(); nG.visible = false; world.add(nG);
  { const rr = 2.3 - 0.55 * (PI / 2 - a0) / TAU, base = V(ROPE_COIL.x + 0.1, ROPE_COIL.y + r + 0.05, ROPE_COIL.z + rr + r * 0.55); nG.position.copy(base);
    const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: "#3a2a18", roughness: 1 })); cav.scale.set(0.5, 0.3, 0.22); cav.rotation.x = -0.5; nG.add(cav);
    const cut = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 5, 12), new THREE.MeshStandardMaterial({ color: "#f0dca0", roughness: 0.9 })); cut.scale.set(1.3, 0.8, 1); cut.position.set(0, 0.02, 0.12); cut.rotation.x = -0.5; nG.add(cut);
    const fm = new THREE.MeshStandardMaterial({ color: "#e0cb94", roughness: 0.9 }); const fr = P.rng(5);
    for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2, len = 0.32 + fr() * 0.28, c = new THREE.CatmullRomCurve3([V(Math.sin(a) * 0.18, 0.05, 0.13), V(Math.sin(a) * 0.3, 0.12 + fr() * 0.1, 0.22 + len * 0.5), V(Math.sin(a) * 0.45 + (fr() - 0.5) * 0.2, 0.1 + fr() * 0.2, 0.3 + len)]);
      const tb = new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.022 + fr() * 0.01, 4), fm); tb.castShadow = false; nG.add(tb); }
    nG.userData.base = nG.position.clone(); }
  // lag / sag path
  const bed = V(BED.x, 0, BED.z), need = BED.r + GAP + r, state = { a: [ROPE.x0 - 2, gy + 0.1, ROPE.z], b: [ROPE.x0 - 10, gy + 0.1, ROPE.z], t: 0, custom: false };
  const sMax = (a, b, k) => 0.5 * (a + b + Math.sqrt((a - b) * (a - b) + k * k));
  const base = [], sample = new THREE.Vector3();
  function build(t) {
    let A_ = V(...state.a), B_ = V(...state.b); if (A_.distanceTo(E) < B_.distanceTo(E)) { const x = A_; A_ = B_; B_ = x; }
    const dir = V(A_.x - B_.x, 0, A_.z - B_.z); if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0); dir.normalize();
    const pl = [], lat = V(-dir.z, 0, dir.x), wob = (u) => 0.14 * Math.sin(t * 2.1 + u * 7);
    for (const k of [7.0, 4.6, 2.3]) { const y = gy + Math.max(0, A_.y - gy) * Math.max(0, 1 - k / 3.4) ** 2; pl.push(V(A_.x + dir.x * k + lat.x * wob(k) * 0.5, y, A_.z + dir.z * k + lat.z * wob(k) * 0.5)); }
    pl.push(A_.clone()); const dAB = A_.distanceTo(B_); pl.push(V((A_.x + B_.x) / 2, (A_.y + B_.y) / 2 - 0.05 * dAB, (A_.z + B_.z) / 2)); pl.push(B_.clone());
    const toE = V(E.x - B_.x, 0, E.z - B_.z), dl = toE.length(), nrm = V(-toE.z, 0, toE.x).normalize();
    for (const u of [0.2, 0.4, 0.62, 0.82]) { const y = gy + Math.max(0, B_.y - gy) * Math.pow(1 - u, 2.4), w = wob(u * 3) * u * (1 - u) * 4; pl.push(V(B_.x + toE.x * u + nrm.x * w, y, B_.z + toE.z * u + nrm.z * w)); }
    pl.push(E.clone());
    const sideP = ((A_.z + B_.z) / 2 >= bed.z) ? 1 : -1, cur = new THREE.CatmullRomCurve3(pl, false, "centripetal"), pts = cur.getSpacedPoints(N - 1);
    for (const p of pts) { const w = 1 - sm((p.y - 1.1) / 1.2), dx = p.x - bed.x; if (w <= 0.001 || Math.abs(dx) > need + 1) continue; const zz = Math.sqrt(Math.max(0, need * need - Math.min(need * need, dx * dx)));
      const zn = sideP > 0 ? sMax(p.z, bed.z + zz, 0.5) : -sMax(-p.z, -(bed.z - zz), 0.5); p.z = lerp(p.z, zn, w); if (p.y < gy) p.y = gy; }
    for (const p of pts) if (p.y < r * 0.9 + QUAY.y) p.y = Math.max(p.y, QUAY.y + r * 0.95);
    tow.rebuild(pts);
  }
  const tw = { mesh: tow.mesh, rope: tow, coil: coil.mesh, coilEnd: E.toArray(), notchG: nG, k: 0,
    set(handA, handB) { state.a = handA; state.b = handB; state.custom = true; build(state.t); },
    notch(k) { tw.k = k; nG.visible = k > 0.001; const s = 0.5 + 1.0 * cl(k); nG.scale.setScalar(s); },
    update: (f, t) => { state.t = t; build(t); } };
  W.tow = tw; ups.push((f, t) => tw.update(f, t));
  A.coil = [ROPE_COIL.x, ROPE_COIL.y, ROPE_COIL.z]; A.notch = nG.position.toArray(); A.coilTop = (rr) => coilTop(rr, ROPE_COIL.y, r);
  C.coilTop = (rr) => coilTop(rr, ROPE_COIL.y, r);
}

// ---------------------------------------------------------------- the HOLD (dollhouse, open front): hull-plank walls, floor, roof lid, flap, lamp, barrels, props, rat holes, rope coil
const HB = { y0: HOLD.y, h: HOLD.wallH, lx: 14.35, rx: 34.65, flare: 2.0 };
const wallIn = (y, side) => side < 0 ? HB.lx - HB.flare * Math.pow(cl((y - HB.y0) / (HB.h - HB.y0)), 1.7) : HB.rx + HB.flare * Math.pow(cl((y - HB.y0) / (HB.h - HB.y0)), 1.7);
const skinColor = (y) => { const c = new THREE.Color(y > 5.75 ? "#2c2118" : (y > 4.25 && y < 5.0) ? "#e8d9a8" : "#7a4e30"); if (y <= 4.25 || y >= 5.0) c.offsetHSL(0, 0, hash(Math.round(y * 10)) * 0.06 - 0.03); return c; };
function lidPoseAt(f) {   // pure function: position + quaternion of the cook barrel lid (barrel 0)
  const b = BARRELS[0], top = b[1] + 3.4, hinge = V(b[0], top + 0.1, b[2] - 2.0), q = new THREE.Quaternion(), p = V();
  const closed = () => ({ p: V(b[0], top + 0.12, b[2]), q: new THREE.Quaternion() });
  const open = (k) => { const phi = -1.38 * k; q.setFromAxisAngle(V(1, 0, 0), phi); p.copy(V(0, 0.02, 2.0).applyQuaternion(q)).add(hinge); return { p: p.clone(), q: q.clone() }; };
  const holeP = { p: V(14.46, 2.3, HOLE_IN[2]), q: new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -PI / 2) };
  if (f < K.opened) return closed();
  if (f < K.groaned) return open(eo((f - K.opened) / (K.groaned - K.opened - 6)));
  const t0 = K.empty + 12, t1 = K.again + 8;
  if (f < t0) return open(1);
  const o = open(1); if (f >= t1) { const u = cl((f - t1) / 6); return { p: holeP.p.clone().add(V(-0.07 * Math.sin(PI * u), 0, 0)), q: holeP.q.clone() }; }
  const u = sm((f - t0) / (t1 - t0)); const pp = o.p.clone().lerp(holeP.p, u); pp.y += 1.4 * Math.sin(PI * u); return { p: pp, q: o.q.clone().slerp(holeP.q, u) };
}
const LID_GRIP = V(0, 0.15, 1.7);
const lidGrip = (f) => { const ps = lidPoseAt(f); return LID_GRIP.clone().applyQuaternion(ps.q).add(ps.p); };
function cookHandAt(f) {
  const b = BARRELS[0], rest = V(b[0] + 3.0, 5.4, b[2] + 4.2), inside = V(b[0] + 0.1, b[1] + 3.0, b[2] + 0.5), up = V(b[0] + 0.7, b[1] + 4.7, b[2] + 1.1);
  let h;
  if (f < K.cook) h = rest.clone();
  else if (f < K.opened) h = rest.clone().lerp(lidGrip(K.opened), sm((f - K.cook) / (K.opened - K.cook)));
  else if (f < K.groaned) h = lidGrip(f);
  else if (f < K.groaned + 14) h = lidGrip(K.groaned).lerp(inside, sm((f - K.groaned) / 14));
  else if (f < K.empty - 6) { const w = (f - K.groaned) * 0.18; h = inside.clone().add(V(0.35 * Math.cos(w), 0.12 * Math.sin(w * 1.3), 0.3 * Math.sin(w))); }
  else if (f < K.empty + 6) h = inside.clone().lerp(up, sm((f - (K.empty - 6)) / 12));
  else if (f < K.empty + 14) h = up.clone().lerp(lidGrip(K.empty + 14), sm((f - (K.empty + 6)) / 8));
  else if (f < K.again + 14) h = lidGrip(f);
  else h = lidGrip(K.again + 14).lerp(rest.clone().add(V(-1.5, 0.5, 0)), sm((f - (K.again + 14)) / 22));
  return h;
}
function buildHold(C) {
  const { world, W, A, ups, B: _B } = C, HG = new THREE.Group(); HG.name = "hold"; world.add(HG);
  const H = new Bag(bagMats()), z0 = HOLD.z0, z1 = HOLD.z1, x0 = HOLD.x0, x1 = HOLD.x1, y0 = HB.y0, yt = HB.h, dkw = (i, j, b = "#4a3220") => { const c = new THREE.Color(b); c.offsetHSL(0, 0, (hash(i, j) - 0.5) * 0.08); return c; };
  const rows = 9, rh = (yt - y0) / rows;
  const hole = (zc, side) => ({ za: zc - 0.65, zb: zc + 0.65, side });
  const holes = [{ ...hole(HOLE_IN[2], -1), rowMax: 2 }, { ...hole(HOLE_OUT[2], 1), rowMax: 2 }];
  // floor + outer skins
  for (let k = 0; k < 16; k++) H.box("wood", x1 - x0, 0.4, (z1 - z0) / 16 - 0.05, (x0 + x1) / 2, 0.2, z0 + (k + 0.5) * (z1 - z0) / 16, dkw(k, 1, "#80603a"), 0, 0, 0, 0.03);
  // back wall: 9 plank rows x 4 bulging segments (curved stern wall), ribs, slit window
  const bulge = (x) => -0.9 * Math.max(0, 1 - ((x - 24) / 13.4) ** 2), nseg = 4, sw = (x1 - x0) / nseg;
  for (let i = 0; i < rows; i++) for (let s = 0; s < nseg; s++) { const xa = x0 + s * sw, xb = xa + sw, xm = (xa + xb) / 2, ang = Math.atan2(bulge(xb) - bulge(xa), sw), y = y0 + (i + 0.5) * rh;
    H.box("wood", sw / Math.cos(ang) + 0.02, rh - 0.05, 0.6, xm, y, z0 + 0.3 + bulge(xm), dkw(i, s, "#7a5636"), 0, -ang, 0, 0.03); }
  for (const x of [17.2, 24, 30.8]) H.box("wood", 0.55, yt - y0, 0.5, x, (yt + y0) / 2, z0 + 0.85 + bulge(x), "#33241a", 0, 0, 0, 0.06);
  H.box("lit", 0.8, 2.4, 0.06, 21.2, 5.1, z0 + 0.62 + bulge(21.2) + 0.02, "#d8ecff"); for (const dx of [-0.5, 0.5]) H.box("wood", 0.16, 2.7, 0.22, 21.2 + dx, 5.1, z0 + 0.7 + bulge(21.2), "#33241a"); for (const dy of [-1.35, 1.35]) H.box("wood", 1.2, 0.16, 0.22, 21.2, 5.1 + dy, z0 + 0.7 + bulge(21.2), "#33241a");
  // outer skin of the back wall
  for (let i = 0; i < rows; i++) H.box("wood", x1 - x0 + 0.3, rh - 0.04, 0.16, (x0 + x1) / 2, y0 + (i + 0.5) * rh, z0 - 0.45 + bulge(24) - 0.0, skinColor(y0 + (i + 0.5) * rh), 0, 0, 0, 0.03);
  // side walls: stepped clinker rows (inner face flares), outer skin, cut-face caps, holes cut into rows 0-1(2)
  for (const side of [-1, 1]) for (let i = 0; i < rows; i++) { const y = y0 + (i + 0.5) * rh, xi = wallIn(y, side), xo = side < 0 ? x0 : x1, w = Math.abs(xi - xo), cx = (xi + xo) / 2, hl = holes[side < 0 ? 0 : 1];
    const col = dkw(i, side + 3, side < 0 ? "#74502e" : "#70502e"), seg = (za, zb) => { if (zb - za > 0.1) H.box("wood", w, rh - 0.05, zb - za, cx, y, (za + zb) / 2, col, 0, 0, 0, 0.03); };
    if (i <= hl.rowMax) { seg(z0 + 0.5, hl.za); seg(hl.zb, z1); } else seg(z0 + 0.5, z1);
    H.box("wood", 0.16, rh - 0.04, z1 - z0 - 0.4, side < 0 ? x0 - 0.12 : x1 + 0.12, y, (z0 + z1) / 2 - 0.0, skinColor(y), 0, 0, 0, 0.03);
    H.box("wood", w, rh - 0.06, 0.1, cx, y, z1 - 0.05, "#a07848", 0, 0, 0, 0.02); }   // cut-face band at the open front
  // rat holes: liners (dark tunnels), frames + chamfers
  holes.forEach((hl, k) => { const side = hl.side, xi = wallIn(y0 + 0.9, side), xo = side < 0 ? x0 : x1, zc = (hl.za + hl.zb) / 2, hh = 1.45 + 0.02;
    H.box("matte", Math.abs(xi - xo) - 0.2, hh, 1.3, (xi + xo) / 2, y0 + hh / 2, zc, "#050302", 0, 0, 0, 0.0);
    for (const s of [-1, 1]) { H.box("wood", 0.22, hh, 0.16, xi, y0 + hh / 2, zc + s * 0.72, "#9a7648", 0, 0, 0, 0.03); H.box("wood", 0.25, 0.5, 0.5, xi, y0 + hh - 0.05, zc + s * 0.52, "#4a3220", 0, 0, s * 0.0, 0.03); }
    H.box("wood", 0.22, 0.16, 1.62, xi, y0 + hh + 0.06, zc, "#9a7648", 0, 0, 0, 0.03);
    for (let c = 0; c < 6; c++) H.box("wood", 0.12, 0.1, 0.1 + 0.08 * hash(c, k), xi - side * 0.04, y0 + 0.05 + hash(c, 3) * 0.1, zc + (hash(c, k + 5) - 0.5) * 1.5, "#d9c18a");   // gnaw splinters on the floor
  });
  // ribs on the side walls (follow the stepped faces) + cross beams under the roof
  for (const side of [-1, 1]) for (const z of [19.5, 28.8, 35.5]) for (let i = 0; i < rows - 1; i++) { const ya = y0 + (i + 0.5) * rh, yb = y0 + (i + 1.5) * rh; if (Math.abs(z - (side < 0 ? HOLE_IN[2] : HOLE_OUT[2])) < 1.6 && i < 3) continue;
    H.beam("wood", [wallIn(ya, side) - side * -0.2, ya, z], [wallIn(yb, side) - side * -0.2, yb, z], 0.4, 0.4, "#33241a", 0.06); }
  const by = yt - 0.55;
  for (const z of []) { H.box("wood", x1 - x0 - 0.4, 0.55, 0.55, (x0 + x1) / 2, by, z, "#3a2a1c", 0, 0, 0, 0.06); }
  // shelf (cat shortcut) with braces
  { const sx = (SHELF.x0 + SHELF.x1) / 2, sw2 = SHELF.x1 - SHELF.x0; H.box("wood", sw2, 0.42, 2.2, sx, SHELF.y - 0.21, SHELF.z, "#a07848", 0, 0, 0, 0.05);
    for (const x of [15, 20, 26, 31, 35.2]) { H.beam("wood", [x, 0.9 + 0.5, z0 + 0.9], [x, SHELF.y - 0.5, SHELF.z - 0.5], 0.3, 0.3, "#5e4630", 0.05); H.box("wood", 0.4, 0.14, 1.6, x, SHELF.y - 0.5, SHELF.z - 0.3, "#5e4630"); } }
  // barrels (0 = cook's barrel, open; 1 + 2 closed with lids), sacks, crates
  const barrelCols = ["#8b5a32", "#7a4e2a", "#94603a"], bh = 3.4, br = 2.0;
  BARRELS.forEach((b, i) => addBarrel(H, b[0], b[1], b[2], br, bh, barrelCols[i], i > 0));
  H.cyl("wood", br * 0.83, br * 0.83, 0.04, 14, BARRELS[0][0], BARRELS[0][1] + 0.5, BARRELS[0][2], "#1d130a");   // barrel 0 interior floor
  H.box("wood", 1.5, 0.5, 0.8, 21.8, y0 + 0.25, 16.0, "#7a6a50", 0, 0.2, 0, 0.05);
  for (const [x, z, s, ry, y] of [[22.4, 15.9, 1.6, 0.1, 0], [24.2, 15.8, 1.5, -0.15, 0], [23.3, 15.9, 1.3, 0.2, 1.6]]) H.box("wood", s, s, s, x, y0 + s / 2 + y, z, ["#b3814b", "#9a6c3c", "#a77a45"][Math.round(x * 3) % 3], 0, ry, 0, 0.06);
  for (const [x, z, ry, sc] of [[16.4, 17.6, 0.3, 1.0], [33.4, 25.8, -0.4, 1.0], [32.6, 27.4, 0.2, 0.9], [33.4, 15.6, 0.1, 1.0], [16.2, 33.4, 0.5, 0.9]]) {
    H.geo("canvas", sackGeo(), x, y0 + 1.0 * sc, z, "#c2a574", 0, ry * 4, 0, 1.3 * sc, 1.2 * sc, 1.2 * sc); H.cyl("rope", 0.3 * sc, 0.3 * sc, 0.1, 8, x, y0 + 1.6 * sc, z, "#8a6a3a"); }
  // rope hooks, hanging lantern bracket, bilge details
  for (const x of [13.6 + 2.6, 30.8]) { H.rod("metal", [x, 6.2, z0 + 1.0 + bulge(x)], [x, 5.7, z0 + 1.6 + bulge(x)], 0.07, "#2c2c30"); }
  const parts = H.build(HG);
  // inner shell of barrel 0 (dark inside, seen when the lid is open)
  { const inner = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [br * 0.8, 0], [br * 0.86, bh * 0.5], [br * 0.8, bh]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshStandardMaterial({ color: "#2a1c10", roughness: 1, side: THREE.BackSide })); inner.position.set(BARRELS[0][0], BARRELS[0][1] + 0.55, BARRELS[0][2]); inner.scale.y = 0.85; HG.add(inner); }
  // lids of barrels 1,2 get a rope tie; barrel 0 has the removable lid (separate object)
  const lidGeo = new THREE.LatheGeometry([[0, 0.11], [1.78, 0.11], [1.86, 0.05], [1.86, -0.08], [1.7, -0.11], [0, -0.11]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
  const lidObj = new THREE.Group(); lidObj.name = "cookLid";
  { const m = new THREE.Mesh(lidGeo, new THREE.MeshStandardMaterial({ color: "#a47340", roughness: 0.8, map: woodTile(9, "#d9bb92", "60,34,14", 128, 128, [1, 1], 30) })); m.castShadow = m.receiveShadow = true; lidObj.add(m);
    for (const x of [-0.8, 0.8]) { const bt = new THREE.Mesh(P.rbox(0.36, 0.1, 3.5, 0.03), new THREE.MeshStandardMaterial({ color: "#5e4630", roughness: 0.8 })); bt.position.set(x, 0.15, 0); bt.castShadow = true; lidObj.add(bt); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 5, 12), new THREE.MeshStandardMaterial({ color: "#2f2f34", roughness: 0.4, metalness: 0.7 })); ring.position.set(0, 0.22, 1.2); ring.rotation.x = PI / 2 - 0.4; lidObj.add(ring); }
  HG.add(lidObj);
  // lamp (swings), light shaft from the slit, dust motes
  const lampP = new THREE.Group(); lampP.position.set(24.6, by - 0.27, 24.2); HG.add(lampP);
  { const LB = new Bag(bagMats()); LB.rod("metal", [0, 0, 0], [0, -0.9, 0], 0.04, "#2c2c30"); LB.cyl("brass", 0.5, 0.35, 0.18, 8, 0, -1.0, 0, "#d8a640"); LB.cyl("lit", 0.38, 0.38, 0.78, 8, 0, -1.5, 0, "#ffdc9a"); LB.cyl("brass", 0.3, 0.5, 0.14, 8, 0, -1.95, 0, "#d8a640");
    for (let k = 0; k < 4; k++) LB.rod("metal", [Math.cos(k * PI / 2) * 0.4, -1.1, Math.sin(k * PI / 2) * 0.4], [Math.cos(k * PI / 2) * 0.4, -1.9, Math.sin(k * PI / 2) * 0.4], 0.03, "#2c2c30");
    const lp = LB.build(lampP); if (lp.brass && C.env) lp.brass.material.envMap = C.env; }
  const lampL = new THREE.PointLight("#ffc46a", 22, 26, 1.4); lampL.position.set(0, -1.6, 0.3); lampP.add(lampL); lampL.castShadow = false;
  const SA = V(21.2, 5.6, z0 + 0.9), SB = V(26.8, y0 + 0.1, 26.0);
  const shaftTex = canvasTex(32, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,238,200,0.0)"); g.addColorStop(0.08, "rgba(255,238,200,0.55)"); g.addColorStop(1, "rgba(255,230,170,0.0)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const gx = x.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.3, "rgba(0,0,0,0)"); gx.addColorStop(0.7, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = gx; x.fillRect(0, 0, w, h); });
  const shaft = new THREE.Group(); HG.add(shaft);
  for (const side of [0, 1]) { const dir = SB.clone().sub(SA), axisX = side ? V().crossVectors(dir, V(1, 0, 0)).normalize() : V(1, 0, 0), g = new THREE.BufferGeometry(), wa = 0.45, wb = 1.9, pa = [], uvs = [0, 1, 1, 1, 0, 0, 1, 0];
    const P0 = SA.clone().addScaledVector(axisX, -wa), P1 = SA.clone().addScaledVector(axisX, wa), P2 = SB.clone().addScaledVector(axisX, -wb), P3 = SB.clone().addScaledVector(axisX, wb); pa.push(...P0.toArray(), ...P1.toArray(), ...P2.toArray(), ...P3.toArray());
    g.setAttribute("position", new THREE.Float32BufferAttribute(pa, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.8 })); m.renderOrder = 3; m.castShadow = false; shaft.add(m); }
  const NM = 18, motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 5, 4), new THREE.MeshBasicMaterial({ color: "#fff3d0" }), NM); motes.frustumCulled = false; HG.add(motes);
  // roof lid (deck) hinged at the back edge; flap (outer side plate) hinged at the floor edge
  const roofG = new THREE.Group(); roofG.position.set((x0 + x1) / 2, yt, z0 - 0.1); HG.add(roofG);
  { const RB = new Bag(bagMats()), wd = x1 - x0 + 0.3, dp = z1 - z0 + 0.3; RB.box("wood", wd, 0.4, dp, 0, 0.2, dp / 2, "#8a6a48", 0, 0, 0, 0.04);
    for (let k = 0; k < 14; k++) RB.box("wood", wd - 0.1, 0.06, dp / 14 - 0.07, 0, 0.42, (k + 0.5) * dp / 14, dkw(k, 8, "#9a7648"), 0, 0, 0, 0.01);
    RB.box("wood", 3.4, 0.5, 2.8, 20.0 - 24.0, 0.65, 8.0, "#5e4630"); for (let k = 0; k < 6; k++) RB.box("wood", 0.2, 0.12, 2.5, 20.0 - 24.0 - 1.3 + k * 0.52, 0.95, 8.0, "#8a6a48");
    RB.cyl("metal", 0.4, 0.5, 1.2, 10, 31 - 24.0, 1.0, 14.0, "#2c2c30"); RB.cyl("metal", 0.55, 0.5, 0.14, 10, 31 - 24.0, 1.65, 14.0, "#2c2c30");
    for (let k = 0; k < 3; k++) RB.geo("rope", GC("coilt2", () => new THREE.TorusGeometry(0.9, 0.22, 5, 14)), 27 - 24.0, 0.7 + k * 0.4, 5.0, "#c4a56a", PI / 2, 0, 0);
    addBarrel(RB, 14.4 - 24.0, 0.4, 16.0, 1.2, 1.9, "#8b5a32", true); for (const sx of [-1, 1]) RB.box("wood", 0.3, 1.3, dp, sx * wd / 2, 0.9, dp / 2, "#33241a", 0, 0, 0, 0.04); RB.build(roofG); }
  const flapG = new THREE.Group(); flapG.position.set((x0 + x1) / 2, y0, z1); HG.add(flapG);
  { const FB = new Bag(bagMats()), wd = x1 - x0 + 0.3, fh = yt - y0;
    for (let i = 0; i < rows; i++) FB.box("wood", wd, rh - 0.04, 0.34, 0, (i + 0.5) * rh, 0.5, skinColor(y0 + (i + 0.5) * rh), 0, 0, 0, 0.03);
    FB.box("wood", wd - 0.1, fh, 0.3, 0, fh / 2, 0.2, "#6a4a2c", 0, 0, 0, 0.03);   // dark inner face (visible when folded down)
    for (const x of [-7.5, 7.5]) FB.box("wood", 0.4, fh, 0.12, x, fh / 2, 0.02, "#2c2118");
    for (const x of [-9.5, 3.5]) { FB.box("wood", 2.0, 2.0, 0.12, x, 2.55, 0.74, "#17100a", 0, 0, 0, 0.03); FB.box("wood", 1.5, 1.5, 0.1, x, 2.55, 0.82, "#3a2a1c", 0, 0, 0, 0.02); FB.box("metal", 0.2, 0.2, 0.08, x + 0.4, 2.55, 0.9, "#2c2c30"); }   // two gun-port lids
    for (const x of [-11.5, 11.5]) { FB.box("metal", 0.9, 0.6, 0.3, x, fh - 0.9, 0.74, "#2c2c30", 0, 0, 0, 0.05); FB.rod("metal", [x, fh - 1.3, 0.8], [x, fh - 0.5, 0.8], 0.06, "#d8a640", 6); }   // latch boxes
    for (const x of [-11, 0, 11]) FB.box("metal", 0.8, 0.6, 0.4, x, 0.1, 0.55, "#2c2c30", 0, 0, 0, 0.05);   // hinge barrels
    FB.rod("metal", [-wd / 2 + 0.2, 0.05, 0.2], [wd / 2 - 0.2, 0.05, 0.2], 0.16, "#2c2c30", 6);
    const pp = FB.build(flapG); }
  A.hold = { floorY: y0, x0, x1, z0, z1, wallH: yt, shelf: SHELF, holeIn: [...HOLE_IN], holeOut: [...HOLE_OUT] };
  A.holdFloorY = y0; A.shelf = { ...SHELF }; A.holeIn = [...HOLE_IN]; A.holeOut = [...HOLE_OUT]; A.barrel = BARRELS.map((b) => ({ pos: [...b], r: br, top: b[1] + bh }));
  const hold = { group: HG, flapG, roofG, lidObj, lampP, lampL, flap: (f) => ramp(f, K.worst - 26, K.worst - 8), roof: (f) => ramp(f, K.worst - 36, K.worst - 14), lid: (f) => { const ps = lidPoseAt(f); lidObj.position.copy(ps.p); lidObj.quaternion.copy(ps.q); return ps; },
    cookHand: (f) => cookHandAt(f).toArray(), lidGrip: (f) => lidGrip(f).toArray(), wallIn };
  W.hold = hold; A.cookHand = (f) => hold.cookHand(f); A.lidClosed = (f) => hold.lid(f).p.toArray();
  const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc = V();
  ups.push((f, t) => {
    const fk = hold.flap(f); flapG.rotation.x = 1.5 * fk; { const rk = hold.roof(f); roofG.position.set((x0 + x1) / 2, yt + 1.4 * Math.sin(PI * rk), z0 - 0.1 - 24 * sm(rk)); }
    flapG.position.y = y0 + 0.0; hold.lid(f);
    lampP.rotation.set(0.05 * Math.sin(t * 1.3 + 1), 0, 0.13 * Math.sin(t * 1.9)); lampL.intensity = 22 + 1.0 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
    for (let i = 0; i < NM; i++) { const u = (i / NM + f * 0.0007 + hash(i) * 0.3) % 1, lat = V(Math.sin(f * 0.012 + i * 2.1) * 0.5, Math.sin(f * 0.017 + i * 1.3) * 0.3, Math.cos(f * 0.013 + i) * 0.4), p = SA.clone().lerp(SB, u).add(lat.multiplyScalar(0.3 + u * 1.4)), s = Math.sin(PI * u);
      mm.compose(p, qq, sc.set(s, s, s)); motes.setMatrixAt(i, mm); } motes.instanceMatrix.needsUpdate = true;
  });
  // ------------------------------------------------ hold rope coil (blue wound) + the two outer fibres that get cut (W.holdRope)
  const hc = { x: 31.4, y: y0, z: 32.2 }, a0 = 0.3, rr = ROPE.r, hcN = 260, hcm = new RopeMesh(hcN, { r: rr, lay: 1.7, pitch: 0.3 });
  const hpts = new THREE.CatmullRomCurve3(coilPoints(hc.x, hc.y, hc.z, { r: rr, a0 }), false, "centripetal").getSpacedPoints(hcN - 1);
  hcm.wound = (s, L, i) => { const a = Math.atan2(hpts[i].z - hc.z, hpts[i].x - hc.x); return (i < 80 && Math.abs(a - PI / 2) < 0.55) ? 0 : 1; };
  hcm.rebuild(hpts); HG.add(hcm.mesh);
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.14, 16), new THREE.MeshStandardMaterial({ color: "#3a2e22", roughness: 1 })); m.position.set(hc.x, hc.y + 0.07, hc.z); HG.add(m); }
  const NF = 3, FP = 9, fibres = [], fmat = new THREE.MeshStandardMaterial({ color: "#e2cc96", roughness: 0.9 }), ring0 = 2.3 - 0.55 * (PI / 2 - a0) / TAU * 1.0, psi = [0.15, 0.7, 1.25];
  for (let k = 0; k < NF; k++) { const pa = new Float32Array(FP * 3), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pa, 3)); const ids = []; for (let i = 0; i < FP - 1; i++) ids.push(i, i + 1);
    const ln = new THREE.Mesh(new THREE.BufferGeometry(), fmat); ln.frustumCulled = false; ln.castShadow = false; HG.add(ln); fibres.push({ ln, k, tube: null }); }
  const fibBase = (k, u) => { const th = PI / 2 + (u - 0.5) * 0.9 + (k - 1) * 0.0, rrg = ring0 + 0.0 + 0.55 * (th - PI / 2) / TAU * -1, ps = psi[k], rc = rrg + 1.1 * rr * Math.cos(ps) * 1.0; return V(hc.x + Math.cos(th) * rc, hc.y + rr + 1.1 * rr * Math.sin(ps) + 0.01, hc.z + Math.sin(th) * rc); };
  const cutT = [K.chewed + 2, K.chewed + 14, 1e9], cutU = [0.5, 0.55, 2];
  const holdRope = { group: HG, coil: hcm.mesh, center: [hc.x, hc.y, hc.z], fibres, cutT,
    update(f) { fibres.forEach(({ ln, k }) => { const pts = [], fc = cutT[k], tau = (f - fc) / 30;
      for (let i = 0; i < FP; i++) { const u = i / (FP - 1), p = fibBase(k, u); if (f >= fc && u > cutU[k]) { const w = (u - cutU[k]) / (1 - cutU[k]), spring = k === 1 ? 1.5 * (1 - Math.exp(-tau * 14)) * (1 + 0.25 * Math.cos(tau * 26) * Math.exp(-tau * 5)) : 0.18 * (1 - Math.exp(-tau * 10));
        p.y += spring * w ** 1.4; const out = V(p.x - hc.x, 0, p.z - hc.z).normalize(); p.addScaledVector(out, spring * 0.5 * w * w); p.z += (k === 1 ? 0.35 : 0.0) * spring * w; }
        pts.push(p); }
      const old = ln.geometry; ln.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.024, 4); old.dispose(); }); } };
  W.holdRope = holdRope; ups.push((f) => holdRope.update(f)); A.holdRope = [hc.x, hc.y, hc.z];
}

// ---------------------------------------------------------------- COOKIE (biscuit), rolling barrel, sack, open biscuit barrel, crumbs
const P0C = [23.4, HOLD.y + 0.25, 33.6], P1C = [17.4, HOLD.y + 0.25, 29.6];             // cookie in the hold: arrives at P0 (front), is dragged to P1 near the rat hole
const CK_SLIDE = [K.worst, K.rats - 8];
function makeBarrelObj(r, h, { open = true, col = "#8b5a32" } = {}) {
  const g = new THREE.Group(), tex = woodTile(12, "#d9bb92", "60,34,14", 128, 128, [2, 1], 30), wm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, map: tex });
  const prof = [[0, 0], [r * 0.82, 0], [r * 0.96, h * 0.14], [r, h * 0.5], [r * 0.96, h * 0.86], [r * 0.84, h]];
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 14), wm); body.castShadow = body.receiveShadow = true; g.add(body);
  const hm = new THREE.MeshStandardMaterial({ color: "#2f2f34", roughness: 0.45, metalness: 0.6 });
  for (const [k, rr] of [[0.17, 0.97], [0.5, 1.0], [0.8, 0.95]]) { const hp = new THREE.Mesh(new THREE.CylinderGeometry(r * rr + 0.02, r * rr + 0.02, 0.13, 14), hm); hp.position.y = h * k; hp.castShadow = true; g.add(hp); }
  if (open) { const inner = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.1], [r * 0.8, 0.1], [r * 0.9, h * 0.5], [r * 0.82, h]].map(([a, b]) => new THREE.Vector2(a, b)), 14), new THREE.MeshStandardMaterial({ color: "#2a1c10", roughness: 1, side: THREE.BackSide })); g.add(inner);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, 0.07, 5, 14), wm); rim.rotation.x = PI / 2; rim.position.y = h; g.add(rim); }
  else { const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.08, 14), wm); top.position.y = h - 0.02; g.add(top); }
  return g;
}
function buildCookie(C) {
  const { world, W, A, ups } = C, qy = QUAY.y, OB = OPENBARREL;
  // cookie: lathe disc (axis z) with a rounded rim and nine dark holes
  const cookie = new THREE.Group(); cookie.name = "cookie"; const body = new THREE.Group(); body.rotation.x = PI / 2; cookie.add(body);
  { const prof = [[0, 0.24], [0.86, 0.24], [0.96, 0.18], [1.0, 0.08], [1.0, -0.08], [0.96, -0.18], [0.86, -0.24], [0, -0.24]];
    const disc = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a * CKR, b)), 22), new THREE.MeshStandardMaterial({ color: "#d9b070", roughness: 0.9, side: THREE.DoubleSide })); disc.castShadow = true; body.add(disc);
    
    const hm = new THREE.MeshBasicMaterial({ color: "#2a1a0c" }), hg = new THREE.CylinderGeometry(0.11, 0.11, 0.49, 8);
    for (let i = 0; i < 9; i++) { const a = i * TAU / 8, rad = i === 8 ? 0 : 0.55; if (i === 8) { } const m = new THREE.Mesh(hg, hm); m.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad); body.add(m); }
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 4, 3), new THREE.MeshBasicMaterial({ color: "#8a6030" })); const a = hash(i) * TAU, rad = 0.2 + 0.6 * hash(i, 4); m.position.set(Math.cos(a) * rad, 0.24 * (i % 2 ? 1 : -1), Math.sin(a) * rad); body.add(m); } }
  world.add(cookie); W.cookie = cookie;
  // standing open biscuit barrel on the quay: pivot at its +x bottom edge; tips over when the sack hits it
  const ob = new THREE.Group(); ob.position.set(OB.x + OB.r, qy, OB.z); world.add(ob); const obm = makeBarrelObj(OB.r, OB.h, { open: true, col: "#8b5a32" }); obm.position.x = -OB.r; ob.add(obm);
  { const fill = new THREE.Mesh(new THREE.CylinderGeometry(OB.r * 0.84, OB.r * 0.84, 0.1, 14), new THREE.MeshStandardMaterial({ color: "#caa060", roughness: 0.95 })); fill.position.set(-OB.r, OB.h * 0.62, 0); ob.add(fill);
    for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 10), new THREE.MeshStandardMaterial({ color: "#d9b070", roughness: 0.9 })); b.position.set(-OB.r + (hash(i) - 0.5) * 1.3, OB.h * 0.62 + 0.1 + i * 0.01, (hash(i, 3) - 0.5) * 1.1); b.rotation.set((hash(i, 5) - 0.5) * 0.3, 0, (hash(i, 6) - 0.5) * 0.3); fill.add(b); } }
  W.openBarrel = ob;
  // sack at the ramp foot
  const sack = new THREE.Group(); sack.position.set(-31.2, qy + 0.66, OB.z); world.add(sack);
  { const sm_ = new THREE.MeshStandardMaterial({ color: "#c2a574", roughness: 0.95 }); const b = new THREE.Mesh(sackGeo(), sm_); b.scale.set(0.9, 0.85, 0.9); b.position.y = 0.02; b.castShadow = true; sack.add(b);
    
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 6), new THREE.MeshStandardMaterial({ color: "#8a6a3a" })); tie.position.y = 0.42; sack.add(tie); }
  W.sack = sack;
  // rolling barrel (lying, axis along z) on the trestle platform; chock holds it until the rope of the story pulls it away
  const rb = new THREE.Group(), rbm = makeBarrelObj(1.0, 1.8, { open: false, col: "#94603a" }); rbm.rotation.x = PI / 2; rbm.position.z = -0.9; rb.add(rbm); world.add(rb); W.rollBarrel = rb;
  const surf = (x) => x < RAMP.x0 ? RAMP.yTop : x < RAMP.x1 ? lerp(RAMP.yTop, qy, (x - RAMP.x0) / (RAMP.x1 - RAMP.x0)) : qy, RBX0 = RAMP.x0 - 1.75, XHIT = -33.1, FH = K.barrels + 10, FR = K.barrels - 8;
  const rbX = (f) => { if (f <= FR) return RBX0; if (f < FH) return lerp(RBX0, XHIT, ((f - FR) / (FH - FR)) ** 1.8); const v = cl((f - FH) / 11); return XHIT - 0.5 * Math.sin(PI * v) * (1 - 0.5 * v); };
  // tip angle of the open barrel + cookie flight
  const tipPhi = (f) => { const u = cl((f - (K.barrels + 13)) / 15); return -(PI / 2) * u * u + (f > K.barrels + 29 ? 0.07 * Math.exp(-(f - K.barrels - 29) / 3) * Math.sin((f - K.barrels - 29) * 0.9) : 0); };
  const FREL = K.barrels + 27, FLIP = K.biscuits + 35, XEND = CRACK.x0 - 0.05, TIP1 = FLIP + 14;
  const envY = (x) => { let best = qy + CKR; for (let s = -CKR; s <= CKR; s += 0.1) { const rr = Math.abs(x + s - ROPE_COIL.x); if (rr < 2.7) best = Math.max(best, C.coilTop(rr) + Math.sqrt(Math.max(0, CKR * CKR - s * s))); } return best; };
  const hinge = V(OB.x + OB.r, qy, OB.z), inLocal = V(-OB.r, OB.h * 0.78, 0);
  const releasePos = () => { const phi = tipPhi(FREL); return inLocal.clone().applyAxisAngle(V(0, 0, 1), phi).add(hinge); };
  const qz = new THREE.Quaternion(), qy_ = new THREE.Quaternion(), qx = new THREE.Quaternion();
  function cookieState(f) {
    const st = { p: V(), q: new THREE.Quaternion(), vis: true, s: 1 };
    if (f < FREL) { const phi = tipPhi(f); st.p = inLocal.clone().applyAxisAngle(V(0, 0, 1), phi).add(hinge); st.q.setFromAxisAngle(V(0, 0, 1), phi); return st; }
    const rp = releasePos(), phiR = tipPhi(FREL);
    if (f < FLIP) { const u = (f - FREL) / (FLIP - FREL), x = rp.x + (XEND + 0.3 - rp.x) * (1 - (1 - u) ** 1.5), yy = lerp(rp.y, envY(x), sm(u * 5));
      st.p.set(x, Math.max(yy, qy + CKR), OB.z); st.q.setFromAxisAngle(V(0, 0, 1), phiR - (x - rp.x) / CKR); return st; }
    if (f < TIP1 + 4) { const u = cl((f - FLIP) / (TIP1 - FLIP)), x0 = XEND + 0.3, xc = (CRACK.x0 + CRACK.x1) / 2, yaw = (PI / 2) * sm(cl(u / 0.45)), rz = phiR - (x0 - rp.x) / CKR + 0.5 * sm(u);
      st.p.set(lerp(x0, xc, eo(u)), lerp(qy + CKR, -1.5, ei(cl((u - 0.25) / 0.75))), OB.z + 0.0); qz.setFromAxisAngle(V(0, 0, 1), rz); qy_.setFromAxisAngle(V(0, 1, 0), yaw); st.q.copy(qy_).multiply(qz); st.vis = st.p.y > -1.08; return st; }
    if (f < CK_SLIDE[0]) { st.vis = false; st.p.set(...P0C); return st; }   // under the quay (the hold is still closed)
    // in the hold: pulled from P0 to P1, rat sits on it until it is eaten
    const u = sm((f - CK_SLIDE[0]) / (CK_SLIDE[1] - CK_SLIDE[0])), hop = 0.1 * Math.abs(Math.sin(u * 36)) * (1 - u) * (u > 0 ? 1 : 0);
    st.p.set(lerp(P0C[0], P1C[0], u), P0C[1] + hop, lerp(P0C[2], P1C[2], u)); qx.setFromAxisAngle(V(1, 0, 0), -PI / 2); qy_.setFromAxisAngle(V(0, 1, 0), 0.4 * u + 0.15 * Math.sin(u * 12)); st.q.copy(qy_).multiply(qx);
    const eat = sm((f - K.ate) / (K.food + 14 - K.ate)); st.s = 1 - eat; st.vis = f < K.food + 15; return st; }
  W.cookiePos = (f) => { const s = cookieState(f); return [s.p.x, s.p.y, s.p.z]; };
  // crumb the cook drops and a paw pulls into the hole; crumbs of the eaten cookie
  const crumb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: "#d9b070", roughness: 0.95, flatShading: true })); crumb.castShadow = true; crumb.scale.set(1.2, 0.8, 1); world.add(crumb); W.crumb = crumb;
  const CR_REST = [16.5, HOLD.y + 0.16, 28.9];
  W.crumbAt = (f) => { if (f < K.empty + 2) return null; const hp = cookHandAt(K.empty + 2).toArray(), u = cl((f - K.empty - 2) / 9);
    if (f < K.empty + 11) return [lerp(hp[0], CR_REST[0], u), lerp(hp[1], CR_REST[1], u * u), lerp(hp[2], CR_REST[2], u)];
    const pu = cl((f - (K.empty + 18)) / (K.again + 4 - (K.empty + 18))), pu2 = pu < 0.5 ? sm(pu * 1.6) * 0.6 : 0.6 + sm((pu - 0.5) * 2) * 0.4;
    return f < K.empty + 18 ? CR_REST.slice() : [lerp(CR_REST[0], 12.9, pu2), CR_REST[1], lerp(CR_REST[2], HOLE_IN[2], pu2)]; };
  const bits = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + hash(i) * 0.08, 0), crumb.material); m.position.set(P1C[0] + (hash(i, 2) - 0.5) * 2.2, HOLD.y + 0.1, P1C[2] + (hash(i, 3) - 0.5) * 2.2); m.castShadow = true; world.add(m); bits.push(m); }
  const chock = new THREE.Mesh(P.rbox(0.3, 0.3, RAMP.w + 0.4, 0.05), new THREE.MeshStandardMaterial({ color: "#5e4630", roughness: 0.9 })); chock.castShadow = true; world.add(chock);
  ups.push((f, t) => {
    const x = rbX(f), rr = 1.0; rb.position.set(x, surf(x) + rr * 1.08 + 0.4 * Math.sin(PI * cl((f - FR) / 5)) * (f > FR ? 1 : 0), RAMP.z); rb.rotation.set(0, 0, -(x - RBX0) / rr - 0.0);
    chock.position.set(RAMP.x0 - 0.6, RAMP.yTop + 0.15, RAMP.z + 4.5 * ramp(f, FR - 4, FR)); chock.visible = chock.position.z < RAMP.z + 4.4;
    const sv = sm(cl((f - FH) / 6)); sack.position.set(-31.2 + 0.28 * sv, qy + 0.66 - 0.05 * Math.sin(PI * cl((f - FH) / 6)), OB.z); sack.rotation.set(0, 0, -0.16 * sv + 0.05 * Math.sin((f - FH) * 0.5) * Math.exp(-(f - FH) / 8) * (f > FH ? 1 : 0));
    ob.rotation.z = tipPhi(f);
    const cs = cookieState(f); cookie.visible = cs.vis; cookie.position.copy(cs.p); cookie.quaternion.copy(cs.q); cookie.scale.setScalar(Math.max(0.001, cs.s));
    const cp = W.crumbAt(f); crumb.visible = !!cp && !(cp[0] < 13.2); if (cp) crumb.position.set(...cp);
    bits.forEach((m, i) => { m.visible = f >= K.food + (i % 3) * 3; });
  });
  A.cookieAt = (f) => W.cookiePos(f); A.cookieP0 = P0C; A.cookieP1 = P1C; A.crumbRest = CR_REST;
}

// ---------------------------------------------------------------- RIVER corner: bank + ONE tree + "1949" sign, grey warship AMETHYST, shell splashes, food bowl
const BOWL = { x0: -4.8, z0: 0.45 };   // bowl rest place in the ship's local frame (aft deck, next to the stores crate)
function buildRiver(C) {
  const { world, W, A, ups, B } = C, qy = 0, AM = AMETHYST, dY = AM.deckY, L = AM.L, hb0 = 1.6;
  // bank: stone coping along both river edges, reeds, rocks, bollard
  B.box("stone", RV.x1 - RV.x0, 0.14, 0.55, (RV.x0 + RV.x1) / 2, 0.07, RV.z0 - 0.15, "#cfc6b0", 0, 0, 0, 0.04); B.box("stone", 0.55, 0.14, RV.z1 - RV.z0, RV.x1 + 0.15, 0.07, (RV.z0 + RV.z1) / 2, "#cfc6b0", 0, 0, 0, 0.04);
  for (let i = 0; i < 26; i++) { const t = i / 25, onN = i % 2 === 0, x = onN ? RV.x0 + 3 + t * 26 + hash(i) * 1.2 : RV.x1 + 0.9 + hash(i, 1) * 0.8, z = onN ? RV.z0 - 0.7 - hash(i, 2) * 0.8 : RV.z0 + 1 + t * 10, h = 0.9 + hash(i, 3) * 0.9;
    B.geo("leaf", GC("reed", () => new THREE.ConeGeometry(0.1, 1, 4)), x, h / 2, z, ["#6b9a4a", "#7aa64e", "#5a8a40"][i % 3], (hash(i, 4) - 0.5) * 0.4, 0, (hash(i, 5) - 0.5) * 0.4, 1, h, 1); }
  for (const [x, z, s] of [[-24, 27.2, 0.9], [-18.2, 30.5, 0.7], [-18.4, 38.2, 1.0], [-44, 27.2, 0.8], [-41.0, 27.1, 0.6]]) B.geo("stone", GC("rock", () => new THREE.IcosahedronGeometry(1, 0)), x, s * 0.3, z, "#8a8780", 0.3, hash(x) * 3, 0.2, s, s * 0.6, s * 0.8);
  B.cyl("metal", 0.3, 0.36, 0.7, 10, -27.0, 0.35, RV.z0 - 0.7, "#2c2c30"); B.cyl("metal", 0.46, 0.4, 0.12, 10, -27.0, 0.74, RV.z0 - 0.7, "#2c2c30");
  B.cyl("metal", 0.3, 0.36, 0.7, 10, -38.0, 0.35, RV.z0 - 0.7, "#2c2c30"); B.cyl("metal", 0.46, 0.4, 0.12, 10, -38.0, 0.74, RV.z0 - 0.7, "#2c2c30");
  // the ONE tree
  const tree = new THREE.Group(); tree.position.set(TREE.x, 0, TREE.z); world.add(tree);
  { const TB = new Bag(bagMats()); TB.cyl("wood", 0.4, 0.62, 4.6, 7, 0, 2.3, 0, "#6e4a30"); TB.beam("wood", [0, 3.6, 0], [1.4, 5.2, 0.3], 0.34, 0.34, "#6e4a30", 0.1); TB.beam("wood", [0, 3.9, 0], [-1.3, 5.4, -0.2], 0.3, 0.3, "#6e4a30", 0.1);
    for (const [x, z, s] of [[0.7, 0.6, 0.5], [-0.6, 0.5, 0.4], [0.2, -0.7, 0.35]]) TB.geo("wood", GC("root", () => new THREE.ConeGeometry(0.4, 0.9, 5)), x, 0.2, z, "#6e4a30", 0.9 * Math.sign(z), 0, -0.9 * Math.sign(x), s * 1.5, s * 1.5, s * 1.5); TB.build(tree);
    const can = new THREE.Group(); can.position.y = 5.4; tree.add(can); tree.userData.can = can; const gm = new THREE.MeshStandardMaterial({ color: "#5f9a44", roughness: 0.85, flatShading: true }), gm2 = new THREE.MeshStandardMaterial({ color: "#4f8a3a", roughness: 0.85, flatShading: true }), gm3 = new THREE.MeshStandardMaterial({ color: "#78ad4c", roughness: 0.85, flatShading: true });
    for (const [x, y, z, r, m] of [[0, 1.4, 0, 2.7, gm], [-1.8, 0.4, 0.3, 2.0, gm2], [1.9, 0.2, -0.3, 2.1, gm3], [0.4, 2.8, 0.2, 1.7, gm3], [-0.4, 0.2, 1.6, 1.8, gm2]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); b.position.set(x, y, z); b.scale.y = 0.85; b.castShadow = b.receiveShadow = true; can.add(b); } }
  // sign "1949" on the bank right of the river, large and readable
  const sign = new THREE.Group(); sign.position.set(-13.2, 0, 33.8); world.add(sign);
  { const tex = canvasTex(512, 224, (x, w, h) => { x.fillStyle = "#34505c"; x.fillRect(0, 0, w, h); const r = P.rng(8); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},0.05)`; x.fillRect(0, r() * h, w, 1 + r() * 4); }
      x.strokeStyle = "#e8dcb4"; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = "#f2e8c4"; x.font = "bold 168px Impact, 'Arial Black', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 8; x.strokeStyle = "#1c2a30"; x.strokeText("1949", w / 2, h / 2 + 8); x.fillText("1949", w / 2, h / 2 + 8); });
    const board = new THREE.Mesh(P.rbox(8.4, 3.7, 0.36, 0.1), [0, 1, 2, 3, 4, 5].map((i) => i === 4 ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: "#5e4630", roughness: 0.85 }))); board.position.set(0, 5.6, 0); board.castShadow = true; sign.add(board);
    for (const x of [-3.4, 3.4]) { const p = new THREE.Mesh(P.rbox(0.5, 5.2, 0.5, 0.1), new THREE.MeshStandardMaterial({ color: "#6e4a30", roughness: 0.9 })); p.position.set(x, 2.6, -0.3); p.castShadow = true; sign.add(p); } }
  // ---- AMETHYST
  const ag = new THREE.Group(); ag.name = "amethyst"; ag.position.set(AM.x, 0, AM.z); world.add(ag);
  const hbA = (u) => { let w = 1; if (u < 0.05) w = 0.86 + 0.14 * Math.sqrt(Math.max(0, 1 - ((0.05 - u) / 0.05) ** 2)); if (u > 0.7) w = 1 - 0.96 * Math.pow((u - 0.7) / 0.3, 1.5); return hb0 * w; };
  { const RING = [[dY, 0.98], [0.8, 1.0], [-0.6, 0.97], [-1.1, 0.75], [-1.5, 0.3], [-1.6, 0]], n = 36, pos = [], col = [], idx = [], nr = RING.length * 2 - 1, cG = new THREE.Color("#7d868f"), cD = new THREE.Color("#4a5058"), cR = new THREE.Color("#7a3a30"), t = new THREE.Color();
    for (let i = 0; i <= n; i++) { const u = i / n, x = -L / 2 + L * u, hb = hbA(u), rise = 0.35 * Math.pow(Math.max(0, (u - 0.8) / 0.2), 2);
      const push = (j, s) => { const [y, k] = RING[j]; pos.push(x, y + (j === 0 ? rise : 0), s * hb * k); t.copy(y > -0.45 ? cG : y > -1.2 ? cR : cD); if (j === 0) t.multiplyScalar(0.8); col.push(t.r, t.g, t.b); };
      for (let j = 0; j < RING.length; j++) push(j, -1); for (let j = RING.length - 2; j >= 0; j--) push(j, 1);
      if (i < n) for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = a + nr; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const hull = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide })); hull.castShadow = hull.receiveShadow = true; ag.add(hull);
    const dg = new THREE.PlaneGeometry(L, 2 * hb0); dg.rotateX(-PI / 2); const dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) { const u = (dp.getX(i) + L / 2) / L, k = hbA(u) / hb0; dp.setZ(i, dp.getZ(i) * k * 0.97); dp.setY(i, dY + 0.35 * Math.pow(Math.max(0, (u - 0.8) / 0.2), 2) * 0.0); } dg.computeVertexNormals();
    const deck = new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ map: woodTile(23, "#b6a78a", "50,40,30", 128, 128, [4, 1], 30), roughness: 0.85, side: THREE.DoubleSide })); deck.receiveShadow = true; ag.add(deck); }
  { const AB = new Bag(bagMats()), grey = "#9aa2a8", dark = "#3a4046";
    for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const u0 = i / 20, u1 = (i + 1) / 20, xa = -L / 2 + L * u0, xb = -L / 2 + L * u1; AB.beam("paint", [xa, dY + 0.22, s * (hbA(u0) * 0.97 - 0.07)], [xb, dY + 0.22, s * (hbA(u1) * 0.97 - 0.07)], 0.14, 0.44, "#868f97", 0.03); }
    AB.box("paint", 3.3, 1.0, 2.1, -0.4, dY + 0.5, 0, grey, 0, 0, 0, 0.08); AB.box("paint", 2.4, 1.0, 1.75, -0.7, dY + 1.5, 0, "#a6adb3", 0, 0, 0, 0.08); AB.box("paint", 2.6, 0.14, 2.0, -0.7, dY + 2.05, 0, dark, 0, 0, 0, 0.03);
    for (let k = 0; k < 4; k++) AB.box("glass", 0.1, 0.36, 0.34, 0.54, dY + 1.65, -0.62 + k * 0.42, "#26323c"); for (const s of [-1, 1]) AB.box("glass", 0.8, 0.34, 0.06, -0.7, dY + 1.65, s * 0.9, "#26323c");
    AB.rod("metal", [-0.7, dY + 2.05, 0], [-0.7, dY + 4.2, 0], 0.07, "#3a4046"); AB.rod("metal", [-0.7, dY + 3.7, -0.8], [-0.7, dY + 3.7, 0.8], 0.04, "#3a4046"); AB.rod("metal", [-0.7, dY + 4.2, 0], [-3.6, dY + 3.0, 0], 0.02, "#3a4046", 4);
    AB.cyl("paint", 0.55, 0.62, 2.0, 12, -3.2, dY + 1.0, 0, "#8a929a"); AB.cyl("paint", 0.58, 0.58, 0.5, 12, -3.2, dY + 2.15, 0, "#1c1f23"); AB.cyl("metal", 0.5, 0.5, 0.06, 12, -3.2, dY + 2.42, 0, "#0e0f12");
    AB.cyl("paint", 0.6, 0.7, 0.45, 12, 5.0, dY + 0.22, 0, dark); AB.box("paint", 1.1, 0.5, 0.9, 5.0, dY + 0.65, 0, grey, 0, 0, 0, 0.08); AB.rod("metal", [5.3, dY + 0.75, 0], [7.2, dY + 0.95, 0], 0.13, "#2a2e33"); AB.cyl("metal", 0.17, 0.17, 0.3, 8, 7.2, dY + 0.95, 0, "#1c1f23", 0, 0, PI / 2 - 0.1);
    AB.box("wood", 1.0, 1.0, 1.0, -5.9, dY + 0.5, -0.5, "#b3814b", 0, 0.2, 0, 0.05); AB.box("wood", 0.85, 0.85, 0.85, -5.9, dY + 1.42, -0.4, "#a47340", 0, -0.1, 0, 0.05); AB.box("wood", 1.2, 0.9, 0.9, -6.6, dY + 0.45, 0.35, "#7a6a50", 0, 0.3, 0, 0.05);
    for (const [x, z] of [[2.9, 1.0], [2.9, -1.0], [-2.0, 1.2], [-2.0, -1.2]]) { AB.cyl("metal", 0.12, 0.14, 0.2, 6, x, dY + 0.1, z * 0.75, "#2c2c30"); }
    AB.box("paint", 1.6, 0.5, 0.7, 2.0, dY + 0.52, 0.0, "#8b939a", 0, 0, 0, 0.06); for (let k = 0; k < 6; k++) AB.rod("metal", [-4.9 + k * 0.4, dY + 0.44, 1.2], [-4.9 + k * 0.4, dY + 0.44, 1.4], 0.02, "#3a4046", 4);
    AB.rod("metal", [-7.0, dY, 0], [-7.0, dY + 2.4, 0], 0.05, "#3a4046"); const parts = AB.build(ag); ag.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  const nameTex = canvasTex(1024, 200, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = "bold 150px 'Arial Black', Impact, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 14; x.strokeStyle = "#20262c"; x.strokeText("AMETHYST", w / 2, h / 2 + 6); x.fillStyle = "#f4f2ea"; x.fillText("AMETHYST", w / 2, h / 2 + 6); });
  const nameP = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.98), new THREE.MeshStandardMaterial({ map: nameTex, transparent: true, alphaTest: 0.5, roughness: 0.6, depthWrite: true })); nameP.position.set(0.55, 0.78, hbA(0.66) * 1.0 + 0.035); nameP.name = "amethystName"; ag.add(nameP);
  const ensT = canvasTex(128, 64, (x, w, h) => { x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, w, h); x.fillStyle = "#c8282e"; x.fillRect(w * 0.44, 0, w * 0.12, h); x.fillRect(0, h * 0.4, w, h * 0.2); x.fillStyle = "#1f3a7a"; x.fillRect(0, 0, w * 0.4, h * 0.34); });
  const ensG = new THREE.PlaneGeometry(1.3, 0.8, 8, 1); ensG.translate(0.65, 0, 0); const e0 = Float32Array.from(ensG.attributes.position.array); const ens = new THREE.Mesh(ensG, new THREE.MeshStandardMaterial({ map: ensT, side: THREE.DoubleSide, roughness: 0.7 })); ens.position.set(-7.0, dY + 2.0, 0); ens.rotation.y = PI; ag.add(ens);
  // food bowl on the aft deck (child of the ship so it rocks with it)
  const bowl = new THREE.Group(); bowl.name = "bowl"; ag.add(bowl); { const bm = new THREE.MeshStandardMaterial({ color: "#c9d2d8", roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide }); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 6, 0, TAU, PI / 2, PI / 2), bm); sh.castShadow = true; sh.position.y = 0.5; bowl.add(sh);
    const fd = new THREE.Mesh(new THREE.SphereGeometry(0.44, 8, 5, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: "#c9733a", roughness: 0.9, flatShading: true })); fd.scale.y = 0.55; fd.position.y = 0.46; bowl.add(fd); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 4, 14), bm); rim.rotation.x = PI / 2; rim.position.y = 0.5; bowl.add(rim); }
  W.bowl = bowl; W.amethyst = { group: ag, name: nameP, bowl, hbA };
  // smoke puffs (opaque, low-poly) from the funnel
  const puffM = new THREE.MeshStandardMaterial({ color: "#8a9096", roughness: 1, flatShading: true }), puffs = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), puffM); m.castShadow = true; ag.add(m); puffs.push(m); }
  // splashes: a low-poly angular water column with a crown, a foam ring, and ballistic droplets (no particle fog)
  const SPL = [[-36.4, 28.9], [-27.4, 28.7], [-32.2, 28.8]], spl = [];
  const colMat = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: false, roughness: 0.35, flatShading: true, emissive: new THREE.Color("#7aa0b0"), emissiveIntensity: 0.18 }), colMatV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, flatShading: true, emissive: new THREE.Color("#7aa0b0"), emissiveIntensity: 0.2 });
  SPL.forEach((sp, k) => { const g = new THREE.Group(); g.position.set(sp[0], SEA.y, sp[1]); world.add(g);
    const prof = [[0, 0], [1.25, 0], [1.0, 0.7], [0.6, 1.8], [0.44, 3.2], [0.52, 4.8], [0.9, 6.1], [1.2, 6.7], [0.7, 7.4], [0.2, 7.9]].map(([a, b]) => new THREE.Vector2(a, b));
    const lg = new THREE.LatheGeometry(prof, 7), lp = lg.attributes.position, lc = [], ca = new THREE.Color("#7fb8cc"), cb = new THREE.Color("#f6fcfe"), ct = new THREE.Color(); for (let i = 0; i < lp.count; i++) { ct.copy(ca).lerp(cb, cl(lp.getY(i) / 6.5)); lc.push(ct.r, ct.g, ct.b); } lg.setAttribute("color", new THREE.Float32BufferAttribute(lc, 3));
    const col = new THREE.Mesh(lg, colMatV); col.castShadow = true; g.add(col);
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + k, sp_ = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.3, 4), colMat); sp_.position.set(Math.cos(a) * 1.1, 6.3, Math.sin(a) * 1.1); sp_.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); col.add(sp_); }
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.4, sp_ = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.8, 4), colMat); sp_.position.set(Math.cos(a) * 0.55, 3.4, Math.sin(a) * 0.55); sp_.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); col.add(sp_); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 4, 14), colMat); ring.rotation.x = PI / 2; ring.position.y = 0.08; g.add(ring);
    const drops = []; for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + hash(i, k) * 0.1, 0), colMat); d.userData.v = [(hash(i, k + 2) - 0.5) * 3.2, 4.5 + hash(i, k + 4) * 4, (hash(i, k + 7) - 0.5) * 3.2]; g.add(d); drops.push(d); }
    spl.push({ g, col, ring, drops }); });
  const tilt = (f) => { let s = 0; for (const fs of FIRE) { const tau = (f - fs) / 30; if (tau > 0) s += 0.05 * Math.exp(-tau * 3) * Math.sin(tau * 15); } return s; };
  const bowlAt = (f) => { const rr = 0.5, t0 = K.fire + 10, t1 = t0 + 14, y0 = dY + 0.02; if (f < t0) return { x: BOWL.x0, y: y0, z: BOWL.z0, rz: 0, rx: 0 };
    if (f < t1) { const u = (f - t0) / (t1 - t0); return { x: BOWL.x0 + 0.25 * u, y: y0, z: lerp(BOWL.z0, 1.62, u * u), rz: 0, rx: 2.5 * u * u }; }
    const v = cl((f - t1) / 16), z = lerp(1.62, 3.0, v), y = lerp(y0, SEA.y + 0.1, v * v); const bob = f > t1 + 16 ? 0.05 * Math.sin((f - t1) * 0.22) : 0; return { x: BOWL.x0 + 0.3 + (f > t1 + 16 ? 0.004 * (f - t1 - 16) : 0), y: y + bob, z: z + (f > t1 + 16 ? 0.005 * (f - t1 - 16) : 0), rz: 0.3 * v, rx: 2.5 + 3 * v }; };
  W.bowlAt = (f) => { const b = bowlAt(f); return [AM.x + b.x, b.y, AM.z + b.z]; };
  A.riverDeckY = dY; A.honour = [HONOUR.x, HONOUR.y, HONOUR.z]; A.bowlAt = (f) => W.bowlAt(f); A.tree = [TREE.x, 0, TREE.z]; A.sign = [-13.2, 3.8, 33.8 + 0.2]; A.splashes = SPL.map((s, i) => [s[0], SEA.y, s[1], FIRE[i]]); W.river = { splashTimes: FIRE, splashPos: SPL, ship: ag, tree, sign, tilt };
  ups.push((f, t) => {
    ag.position.y = 0.03 * Math.sin(t * 1.3); ag.rotation.set(0.012 * Math.sin(t * 1.0) + tilt(f), 0, 0.01 * Math.sin(t * 0.8 + 1));
    const b = bowlAt(f); bowl.position.set(b.x, b.y, b.z); bowl.rotation.set(b.rx, 0, b.rz); bowl.visible = !(b.y < SEA.y - 0.0 && false);
    const ep = ensG.attributes.position; for (let i = 0; i < ep.count; i++) { const xx = e0[i * 3]; ep.setZ(i, 0.14 * Math.sin(xx * 3.6 - t * 6) * xx / 1.3); } ep.needsUpdate = true;
    puffs.forEach((m, i) => { const a = (t * 0.28 + i / 5) % 1; m.position.set(-3.2 - a * 3.2, dY + 2.7 + a * 2.8, 0.2 * Math.sin(a * 6 + i)); m.scale.setScalar((0.45 + a * 1.1) * Math.sin(PI * Math.min(1, a * 1.15))); });
    tree.userData.can.rotation.set(0.02 * Math.sin(t * 0.8), 0.03 * Math.sin(t * 0.5), 0.025 * Math.sin(t * 0.7 + 1)); tree.userData.can.position.y = 5.4;
    spl.forEach((s, k) => { const fs = FIRE[k], a = f - fs, on = a >= 0 && a < 44; s.g.visible = on; if (!on) return; const tau = a / 30;
      const hh = a < 9 ? eo(a / 9) : a < 15 ? 1 : 1 - ei((a - 15) / 29), wid = a < 9 ? 0.7 + 0.3 * a / 9 : 1 + 0.55 * ((a - 15) / 29 > 0 ? (a - 15) / 29 : 0);
      s.col.scale.set(wid * (a > 15 ? 1 - 0.5 * (a - 15) / 29 : 1), Math.max(0.001, hh), wid * (a > 15 ? 1 - 0.5 * (a - 15) / 29 : 1)); s.col.rotation.y = k + 0.2 * a;
      const rr = 0.6 + 2.6 * eo(a / 40); s.ring.scale.set(rr, rr, 1); s.ring.scale.z = Math.max(0.01, 1 - a / 44); s.ring.visible = a < 40;
      s.drops.forEach((d) => { const v = d.userData.v, yy = 3.4 + v[1] * tau - 7 * tau * tau; d.position.set(v[0] * tau * 0.8, yy, v[2] * tau * 0.8); d.visible = yy > 0.05 && a > 3; }); });
  });
}
