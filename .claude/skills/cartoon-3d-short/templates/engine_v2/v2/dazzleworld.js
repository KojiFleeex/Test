// dazzleworld.js - the WORLD / SET of "Why Warships Were Painted Like Zebras" (shorts/dazzle/REGIE.md): a 1917 harbour as an
// outdoor diorama on a garden table. Back quay (sheds, crane), the warship moored broadside with a floating paint raft, open "board
// sea" with an inlet to the front rim, front-left meadow (wooden zebras), front-right open dollhouse STUDIO (turntable with the
// model ship, studio periscope, horizon card, notebook), and a U-boat CABIN inside the plinth behind a hinged front flap.
// Obeys stories/dazzle_layout.js. New technique: paintMask() - dazzle fields grow stroke by stroke on a hull-side canvas.
//   const W = buildDazzleWorld(scene, look, { renderer });   W.update(f, t)   (f = story frame, pure function of f)
//   W.ship.sidePoint(u, v) / W.ship.deckY(u) / W.mask.front(i, k)  -> brush targets for the cast;  W.water (PlanarReflection)
import * as THREE from "three";
import * as P from "./props.js";
import { lampStandard } from "./city.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { studioEnv } from "./reflect.js";
import { BOARD, SEA, MEADOW, STUDIO, CABIN, FLAP, SHIP, RAFT, LANE_Z, MODEL_K, TT, SCOPE, UBOAT, K, END, FIELDS, MODEL_WIN, NAVY, WHITE, PETROL, GREY,
  fieldK, shipPose, RINGCUT, ENDCAM, JETTY, herdAt, zebAt, ZBENT, ZSTOP, SINK, ZEB, WAKE, FLAPK, spinAngle, ramp, SLOW, sceneF, TORP, torpZ, RAG } from "./stories/dazzle_layout.js";
const PI = Math.PI, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const lin = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
function canvasTex(w, h, draw, { rep = null, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}

// MERGE BAG (pattern from copperworld.js): flat-colour bevelled parts merged per material key
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _n = V(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const _GC = new Map(); const GC = (k, f) => { let g = _GC.get(k); if (!g) _GC.set(k, g = f()); return g; };
const triPrism = (w, h, d = 0.2) => GC(`tri${w},${h},${d}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; });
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
  rod(k, a, b, r, col, seg = 8) { const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this; _q.setFromUnitVectors(V(0, 1, 0), d.normalize());
    _l.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, L, 1)); return this.add(k, GC(`rod${r},${seg}`, () => new THREE.CylinderGeometry(r, r, 1, seg)), _l, col); }
  build(parent, { cast = true } = {}) {
    const out = {};
    for (const [k, b] of this.B) { if (!b.v) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.v > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, this.mats(k)); me.castShadow = cast && k !== "glass" && k !== "lit"; me.receiveShadow = true; me.name = "ew_" + k; parent.add(me); out[k] = me; }
    this.B.clear(); return out;
  }
}
function bagMats() {
  const cache = {};
  const mk = { matte: { roughness: 0.9 }, stone: { roughness: 0.8 }, paint: { roughness: 0.5 }, gloss: { roughness: 0.32 }, slate: { roughness: 0.5, metalness: 0.25 },
    metal: { roughness: 0.4, metalness: 0.7 }, brass: { roughness: 0.3, metalness: 0.9 }, glass: { roughness: 0.08, metalness: 0.4 }, leaf: { roughness: 0.8 },
    lit: { roughness: 0.4, emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0.5 } };
  return (k) => cache[k] || (cache[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...(mk[k] || mk.matte) }));
}

// =====================================================================================================================
// TEXTURES
const woodTile = (seed = 3, base = "#b8875a", dark = "50,28,12", w = 512, h = 512, rep = [1, 1], lines = 140) => canvasTex(w, h, (x, W, H) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${r() < 0.5 ? dark : "235,200,150"},${0.04 + r() * 0.07})`; x.fillRect(0, r() * H, W, 4 + r() * 30); }
  for (let k = 0; k < lines; k++) { x.strokeStyle = `rgba(${dark},${0.05 + r() * 0.16})`; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); const yy = r() * H, a = r() * 6;
    x.moveTo(0, yy); x.bezierCurveTo(W * 0.33, yy + a, W * 0.66, yy - a, W, yy + r() * 4 - 2); x.stroke(); }
  for (let k = 0; k < 3; k++) { const cx = r() * W, cy = r() * H; for (let j = 6; j > 0; j--) { x.strokeStyle = `rgba(${dark},${0.08 + j * 0.02})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, j * 7, j * 2.2, 0, 0, TAU); x.stroke(); } }
}, { rep });
const noiseTile = (seed, w, base, spots, rep = [1, 1], srgb = true) => canvasTex(w, w, (x, W) => {
  const r = P.rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, W);
  for (const [n, col, s0, s1, a0, a1] of spots) for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${col},${a0 + r() * (a1 - a0)})`; const s = s0 + r() * (s1 - s0); x.beginPath(); x.ellipse(r() * W, r() * W, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); x.fill(); }
}, { rep, srgb });
function strataTex(rep) {
  return canvasTex(64, 256, (x, W, H) => { const bands = [["#c9a95a", 0.1], ["#8a6a48", 0.16], ["#b49270", 0.12], ["#6e5038", 0.2], ["#c8b08a", 0.14], ["#5c4632", 0.28]];
    let y = 0; for (const [c, h] of bands) { x.fillStyle = c; x.fillRect(0, y, W, h * H + 1); y += h * H; }
    const r = P.rng(9); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "30,20,10" : "230,210,180"},${0.15 + r() * 0.2})`; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); } }, { rep });
}

// =====================================================================================================================
// HEIGHT + WATER
/** walkable surface height: land 0, water SEA.y (open sea + inlet), garden table outside the board */
export function heightAt(x, z) {
  if (x < BOARD.x0 || x > BOARD.x1 || z < BOARD.z0 || z > BOARD.z1) return BOARD.tableY;
  if (z <= SEA.z0) return 0;
  if (z < SEA.z1) return SEA.y;
  if (x > SEA.inlet[0] && x < SEA.inlet[1]) return SEA.y;
  return 0;
}
function buildWater() {
  const x0 = BOARD.x0, x1 = BOARD.x1, z0 = SEA.z0, z1 = BOARD.z1, nx = 180, nz = 100;
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, col = [], cM = new THREE.Color("#3d7678"), cE = new THREE.Color("#2a5458"), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), e = 1 - cl((z - SEA.z0) / 2.2); t.copy(cM).lerp(cE, e * 0.8); t.multiplyScalar(0.94 + 0.1 * hash(Math.floor(p.getX(i) * 0.3), Math.floor(z))); col.push(t.r, t.g, t.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const U = { uT: { value: 0 }, uShip: { value: new THREE.Vector4(0, -4, 0, 0) }, uHull: { value: new THREE.Vector4(0, -4, 12, 2.3) }, uTorp: { value: new THREE.Vector4(0, 0, 0, 0) }, uWQ: { value: 1 }, uBrk: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.05, envMapIntensity: 1.0 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    const W = `uniform float uT; uniform vec4 uShip; uniform float uWQ; varying vec2 vWp; float wv(vec2 p){ float h = uWQ*0.03*sin(p.x*0.42 + p.y*0.27 + uT*0.75) + 0.022*sin(p.x*1.1 + uT*1.3) + 0.016*sin(p.y*1.7 - uT*1.6 + p.x*0.5) + 0.01*sin((p.x + p.y)*2.9 + uT*2.4) + 0.006*sin(p.x*5.1 - p.y*3.7 - uT*3.1);
      vec2 d = p - uShip.xy; float r = length(vec2(d.x * 0.35, d.y)); h += uShip.z * 0.05 * sin(r * 3.2 - uT * 5.0) * exp(-r * 0.35) * step(d.x, 0.0); return h; }`;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + W)
      .replace("#include <beginnormal_vertex>", `vec2 wp0 = position.xz; float h0 = wv(wp0); vec3 objectNormal = normalize(vec3(-(wv(wp0 + vec2(0.1, 0.0)) - h0) / 0.1, 1.0, -(wv(wp0 + vec2(0.0, 0.1)) - h0) / 0.1));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1.0, 0.0, 0.0);
      #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + wv(position.xz), position.z); vWp = position.xz;");
    // V4 (ChatGPT V3 "water like a tinted glass plate"): per-pixel ripples in two scales (slow swell + small fast chop) bend the
    // normal -> broken reflections + moving sun glints; shallow/deep colour patches; foam that breaks up along the hull waterline
    // and around the torpedo; uWQ = 0 gives the old water (before/after preview)
    const F = `uniform float uT; uniform vec4 uHull; uniform vec4 uTorp; uniform float uWQ; uniform float uBrk; varying vec2 vWp;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
      vec2 rip(vec2 p){ vec2 g = vec2(0.0); float a = 0.5, fq = 2.3; for (int i = 0; i < 4; i++) { float ph = uT * (1.2 + 0.55*float(i)); vec2 dir = vec2(cos(1.7*float(i)+0.4), sin(1.7*float(i)+0.4));
        float w = dot(p, dir) * fq + ph + 2.0*vn(p*0.6 + float(i)); g += dir * cos(w) * a; a *= 0.62; fq *= 1.9; } return g; }`;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + F)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec2 p = vWp; vec2 g = rip(p) * 0.13 + rip(p * 3.1 + 7.0) * 0.05;
        vec2 hd = abs(p - uHull.xy) - uHull.zw; float dh = length(max(hd, 0.0)) + min(max(hd.x, hd.y), 0.0);
        vec2 td = p - uTorp.xy; float dt = length(vec2(td.x * 1.6, td.y)) * uTorp.z + (1.0 - uTorp.z) * 99.0;
        float fN = vn(p * 7.0 + vec2(uT * 0.6, -uT * 0.4)) * 0.6 + vn(p * 17.0 - uT) * 0.4;
        float foam = smoothstep(0.75, 0.05, dh) * smoothstep(0.3 + 0.25 * smoothstep(0.0, 0.7, dh), 0.6, fN) + smoothstep(0.55, 0.12, dt) * smoothstep(0.3, 0.55, fN);
        foam *= uWQ; vec3 gv = (viewMatrix * vec4(-g.x, 0.0, -g.y, 0.0)).xyz * uWQ * (1.0 + uBrk); normal = normalize(normal + gv * (1.0 - foam));
        float deep = vn(p * 0.16 + vec2(uT * 0.02, 0.0)); diffuseColor.rgb *= mix(1.0, mix(0.68, 1.2, deep) * 0.9, uWQ);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 0.98), clamp(foam, 0.0, 1.0) * 0.85);
        roughnessFactor = mix(roughnessFactor, 0.55, clamp(foam, 0.0, 1.0)); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.1;"); };
  mat.customProgramCacheKey = () => "dzWater";
  const m = new THREE.Mesh(g, mat); m.position.y = SEA.y; m.receiveShadow = true; m.castShadow = false; m.name = "water";
  m.userData.U = U; return m;
}

// =====================================================================================================================
// PAINT MASK (new technique, Dazzle): stripe fields grow stroke by stroke on a hull-side canvas
const uvPx = (W, H, [u, v]) => [u * W, (1 - v) * H];
function fieldRange(F) { const d = F.dir, L = Math.hypot(d[0], d[1]), ux = d[0] / L, uy = d[1] / L; let a = 1e9, b = -1e9;
  for (const [u, v] of F.pts) { const p = u * ux + v * uy; a = Math.min(a, p); b = Math.max(b, p); } return { ux, uy, a, b }; }
export function paintMask({ W = 1024, H = 256, base = GREY, ks }) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const R = FIELDS.map(fieldRange); let last = "";
  const grain = (() => { const g = document.createElement("canvas"); g.width = W; g.height = H; const gx = g.getContext("2d"), r = P.rng(77);
    for (let i = 0; i < 1400; i++) { gx.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.05})`; gx.fillRect(r() * W, r() * H, 2 + r() * 30, 1 + r() * 2); }
    for (let j = 0; j < 3; j++) for (let i = 0; i <= 14; i++) { gx.fillStyle = "rgba(40,30,20,0.09)"; gx.fillRect(i * W / 14 + (j % 2) * W / 28, j * H / 3, 1.2, H / 3); gx.fillRect(0, j * H / 3, W, 1); }   // plate seams (staggered, subtle)
    for (let i = 0; i < 26; i++) { const g2 = gx.createLinearGradient(0, H * 0.85, 0, H); g2.addColorStop(0, "rgba(60,45,25,0)"); g2.addColorStop(1, "rgba(60,45,25,0.22)"); gx.fillStyle = g2; gx.fillRect(i * W / 26, H * 0.85, W / 26 * (0.5 + 0.5 * r()), H * 0.15); }   // waterline grime
    for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) { gx.fillStyle = "rgba(30,30,30,0.22)"; gx.beginPath(); gx.arc(i * W / 26 + 3, 18 + j * (H - 36) / 3, 1.6, 0, TAU); gx.fill(); }
    return g; })();
  // V3 materials: roughness canvas (plates vary, fresh paint glossy) + static bump (plate seams, rivets, dents) - see makeShip
  const rc = document.createElement("canvas"); rc.width = W; rc.height = H; const rx = rc.getContext("2d"); const rtex = new THREE.CanvasTexture(rc); rtex.anisotropy = 8;
  const rBase = (() => { const g = document.createElement("canvas"); g.width = W; g.height = H; const gx = g.getContext("2d"), r = P.rng(91);
    for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) { const v = 145 + Math.round(r() * 40); gx.fillStyle = `rgb(${v},${v},${v})`; gx.fillRect(i * W / 14 + (j % 2) * W / 28 - W / 28, j * H / 3, W / 14, H / 3); }
    for (let i = 0; i < 900; i++) { gx.fillStyle = `rgba(${r() < 0.5 ? "60,60,60" : "230,230,230"},${0.05 + r() * 0.08})`; gx.fillRect(r() * W, r() * H, 4 + r() * 40, 1 + r() * 2); }
    return g; })();
  const bump = (() => { const g = document.createElement("canvas"); g.width = W; g.height = H; const gx = g.getContext("2d"), r = P.rng(92); gx.fillStyle = "rgb(128,128,128)"; gx.fillRect(0, 0, W, H);
    for (let k = 0; k < 30; k++) { const cx = r() * W, cy = r() * H, rr = 14 + r() * 40, gr = gx.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(${r() < 0.5 ? "110,110,110" : "146,146,146"},0.5)`); gr.addColorStop(1, "rgba(128,128,128,0)"); gx.fillStyle = gr; gx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }   // dents
    for (let j = 0; j < 3; j++) { const y = j * H / 3; gx.fillStyle = "rgb(96,96,96)"; gx.fillRect(0, y - 1, W, 2); gx.fillStyle = "rgba(150,150,150,0.8)"; gx.fillRect(0, y + 1, W, 2);   // lapped strakes
      for (let i = 0; i <= 28; i++) { const xx = i * W / 14 + (j % 2) * W / 28; gx.fillStyle = "rgb(104,104,104)"; gx.fillRect(xx - 1, y, 2, H / 3); }
      for (let i = 0; i < 14 * 9; i++) { gx.fillStyle = "rgb(168,168,168)"; gx.beginPath(); gx.arc(i * W / (14 * 9) + 3, y + 5, 1.2, 0, TAU); gx.fill(); } }   // one rivet row per seam
    const t = new THREE.CanvasTexture(g); t.anisotropy = 8; return t; })();
  const fieldPath = (cx, F, R0, k, i) => { const { ux, uy, a, b } = R0, lim = a + (b - a) * (k >= 0.999 ? 1.02 : k);
    cx.beginPath(); F.pts.forEach((p, j) => { const [px, py] = uvPx(W, H, p); j ? cx.lineTo(px, py) : cx.moveTo(px, py); }); cx.closePath(); cx.clip();
    cx.beginPath(); const nx = -uy, ny = ux, S = 4, pts = [];
    for (let j = 0; j <= 24; j++) { const s = -S + (2 * S * j) / 24, jit = k < 0.999 ? 0.012 * Math.sin(j * 7.3 + i) : 0; pts.push([ux * (lim + jit) + nx * s, uy * (lim + jit) + ny * s]); }
    pts.push([ux * (lim - 9) + nx * S, uy * (lim - 9) + ny * S], [ux * (lim - 9) - nx * S, uy * (lim - 9) - ny * S]);
    pts.forEach((p, j) => { const [px, py] = uvPx(W, H, p); j ? cx.lineTo(px, py) : cx.moveTo(px, py); }); cx.closePath(); };
  /** V6: ex = { prev: k per field ~0.3 s ago (only the fresh rim between prev and now is glossy), drips: [[u, v, len(v units), k 0-1]] } */
  const draw = (kk, wet = null, ex = null) => {
    const key = kk.map((k) => k.toFixed(3)).join(",") + (wet ? "|" + wet.map((w) => w.toFixed(2)).join(",") : "") + (ex ? "|" + JSON.stringify(ex).replace(/(\.\d{3})\d+/g, "$1") : ""); if (key === last) return false; last = key;
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    rx.drawImage(rBase, 0, 0);
    FIELDS.forEach((F, i) => { const k = kk[i]; if (k <= 0.001) return;
      x.save(); fieldPath(x, F, R[i], k, i); x.fillStyle = F.col; x.fill(); x.clip();
      // brush streaks along the stroke direction (dezente Pinselspuren)
      const { ux, uy } = R[i], ang = Math.atan2(-uy * H, ux * W), r = P.rng(300 + i); x.translate(W / 2, H / 2); x.rotate(ang);
      for (let j = 0; j < 46; j++) { x.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)"; x.fillRect(-W, -W + r() * 2 * W, 2 * W, 0.8 + r() * 2.2); }
      x.restore();
      if (ex && ex.ages) {   // V7: paint dries per fragment - roughness 0.25 -> 0.55 over ~0.8 s since it was laid, then the satin plate value
        const A = ex.ages, rv = (a) => Math.round(255 * (0.25 + 0.3 * Math.min(1, a / 24) ** 1.2));
        rx.save(); fieldPath(rx, F, R[i], k, i); rx.fillStyle = `rgb(${rv(0)},${rv(0)},${rv(0)})`; rx.fill(); rx.restore();
        A.forEach(({ a, k: kb }, j) => { const kj = Math.min(k, kb[i]); if (kj <= 0.001) return; rx.save(); fieldPath(rx, F, R[i], kj, i);
          if (j === A.length - 1) rx.drawImage(rBase, 0, 0); else { const v = rv(a); rx.fillStyle = `rgb(${v},${v},${v})`; rx.fill(); } rx.restore(); });
        if (wet && wet[i] > 0.01) { rx.save(); fieldPath(rx, F, R[i], Math.min(k, A[0].k[i]) > 0.001 ? Math.min(k, A[0].k[i]) : k, i); rx.globalAlpha = 0.35 * wet[i]; rx.fillStyle = "rgb(60,60,60)"; rx.fill(); rx.restore(); } }
      else if (ex && ex.prev) {   // V6: only the fresh rim (painted in the last ~0.3 s) is wet-glossy, the rest is satin
        const kp = Math.min(k, ex.prev[i]); if (k - kp > 0.002) { rx.save(); fieldPath(rx, F, R[i], k, i); rx.fillStyle = "rgb(12,12,12)"; rx.fill(); rx.restore();
          if (kp > 0.001) { rx.save(); fieldPath(rx, F, R[i], kp, i); rx.drawImage(rBase, 0, 0); rx.restore(); } }
        if (wet && wet[i] > 0.01) { rx.save(); fieldPath(rx, F, R[i], kp > 0.001 ? kp : k, i); rx.globalAlpha = 0.35 * wet[i]; rx.fillStyle = "rgb(60,60,60)"; rx.fill(); rx.restore(); } }
      else if (wet && wet[i] > 0.01) { rx.save(); fieldPath(rx, F, R[i], k, i); rx.globalAlpha = wet[i]; rx.fillStyle = "rgb(40,40,40)"; rx.fill(); rx.restore(); } });
    if (ex && ex.drips) for (const [u, v, len, dk, col] of ex.drips) { if (dk <= 0.001) continue;   // V6: two thick drips run down from the fresh paint and stay
      const [px, py] = uvPx(W, H, [u, v]), py2 = py + len * dk * H, wd = 9;
      x.fillStyle = col || "#1b2233"; x.beginPath(); x.moveTo(px - wd * 0.7, py); x.lineTo(px + wd * 0.7, py); x.lineTo(px + wd * 0.45, py2); x.arc(px, py2, wd * 0.62, 0, TAU); x.lineTo(px - wd * 0.45, py2); x.closePath(); x.fill();
      x.fillStyle = "rgba(255,255,255,0.18)"; x.fillRect(px - wd * 0.25, py + 2, 1.5, Math.max(0, py2 - py - 4));
      rx.fillStyle = dk < 1 ? "rgb(15,15,15)" : "rgb(70,70,70)"; rx.beginPath(); rx.arc(px, py2, wd * 0.7, 0, TAU); rx.rect(px - wd * 0.5, py, wd, py2 - py); rx.fill(); }
    if (ex && ex.clean && ex.clean[4] > 0.001) {   // V6 rag gag: the officer scrubs a spot clean (smeared, streaky), the Malerin repaints it with one stroke
      const [u, v, rw, rh, kc, kr, krp] = ex.clean, [px, py] = uvPx(W, H, [u, v]), d = x.getImageData(px | 0, py | 0, 1, 1).data, col = `rgb(${d[0]},${d[1]},${d[2]})`, ew = rw * W, eh = rh * H;
      x.save(); x.beginPath(); x.ellipse(px, py, ew, eh, -0.35, 0, TAU); x.clip();
      x.globalAlpha = 0.9 * kc; x.fillStyle = base; x.fillRect(px - ew, py - eh, 2 * ew, 2 * eh);
      x.globalAlpha = 0.35 * kc; x.fillStyle = col; const r = P.rng(77); for (let j = 0; j < 9; j++) x.fillRect(px - ew, py - eh + r() * 2 * eh, 2 * ew, 1 + r() * 3);   // leftover smears
      x.restore();
      if (kr > 0.001) { const band = (k) => { const c = new Path2D(); const y0 = py - eh * 1.4, y1 = y0 + 2.8 * eh * k; c.moveTo(px - ew * 1.3 - 0.35 * (y0 - py), y0); c.lineTo(px + ew * 1.3 - 0.35 * (y0 - py), y0); c.lineTo(px + ew * 1.3 - 0.35 * (y1 - py), y1); c.lineTo(px - ew * 1.3 - 0.35 * (y1 - py), y1); c.closePath(); return c; };
        x.save(); x.beginPath(); x.ellipse(px, py, ew * 1.08, eh * 1.08, -0.35, 0, TAU); x.clip(); x.fillStyle = col; x.fill(band(kr)); x.restore();
        if (kr - krp > 0.002) { rx.save(); rx.beginPath(); rx.ellipse(px, py, ew * 1.08, eh * 1.08, -0.35, 0, TAU); rx.clip(); rx.fillStyle = "rgb(12,12,12)"; rx.fill(band(kr)); rx.restore(); } } }
    rtex.needsUpdate = true;
    x.globalAlpha = 1; x.drawImage(grain, 0, 0); tex.needsUpdate = true; return true; };
  /** brush tip (u, v) of field i at progress k: centre of the field on the current front line */
  const front = (i, k) => { const F = FIELDS[i], { ux, uy, a, b } = R[i], lim = a + (b - a) * cl(k);
    let su = 0, sv = 0, n = 0; for (let j = 0; j < F.pts.length; j++) { const p = F.pts[j], q = F.pts[(j + 1) % F.pts.length], pa = p[0] * ux + p[1] * uy, pb = q[0] * ux + q[1] * uy;
      if ((pa - lim) * (pb - lim) <= 0 && pa !== pb) { const t = (lim - pa) / (pb - pa); su += p[0] + (q[0] - p[0]) * t; sv += p[1] + (q[1] - p[1]) * t; n++; } }
    if (!n) { for (const p of F.pts) { su += p[0]; sv += p[1]; } n = F.pts.length; } return [su / n, sv / n]; };
  draw(ks || FIELDS.map(() => 0));
  return { tex, draw, front, rtex, bump };
}

// =====================================================================================================================
// SHIP (bow +x, local y 0 = waterline). Hull side UV: u 0 stern .. 1 bow, v 0 waterline .. 1 deck edge.
const hbAt = (u, B) => { const st = u < 0.1 ? Math.sqrt(1 - ((0.1 - u) / 0.1) ** 2) * 0.9 + 0.1 : 1, bw = u > 0.68 ? 1 - Math.pow((u - 0.68) / 0.32, 1.7) : 1; return (B / 2) * Math.max(0.02, st * bw); };
const hAt = (u, FB) => FB + 0.55 * Math.pow(Math.max(0, (u - 0.5) / 0.5), 2) + 0.15 * Math.pow(Math.max(0, (0.15 - u) / 0.15), 2);
export function makeShip({ L = SHIP.L, B = SHIP.B, FB = SHIP.FB, draft = 1.2, mask, env, detail = 1 }) {
  const g = new THREE.Group(); g.name = "ship";
  const n = 64, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * L, hb = hbAt(u, B), h = hAt(u, FB), kb = Math.max(0.02, hb * 0.82);
    const ring = [[x, h, -hb, u, 1], [x, 0, -hb, u, 0], [x, -draft, -kb, u, -draft / h], [x, -draft - 0.15, 0, u, -0.5], [x, -draft, kb, u, -draft / h], [x, 0, hb, u, 0], [x, h, hb, u, 1]];
    for (const [px, py, pz, uu, vv] of ring) { pos.push(px, py, pz); uv.push(pz < 0 ? 1 - uu : uu, vv); }
    if (i < n) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();
  const hullM = new THREE.MeshStandardMaterial({ map: mask.tex, roughness: 1, roughnessMap: mask.rtex, bumpMap: mask.bump, bumpScale: 0.7, side: THREE.DoubleSide });   // V3: plates, rivets, dents; fresh paint glossy
  const hull = new THREE.Mesh(hg, hullM); hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  // deck (strip between the deck edges) + bulwark rail
  { const dp = [], di = []; for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * L, hb = hbAt(u, B) - 0.03, h = hAt(u, FB) - 0.04; dp.push(x, h, -hb, x, h, hb); if (i < n) { const a = i * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3)); dg.setIndex(di); dg.computeVertexNormals();
    const deck = new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ map: woodTile(21, "#b89068", "60,36,16", 512, 256, [L / 4, 1], 90), roughness: 0.8, side: THREE.DoubleSide })); deck.receiveShadow = true; g.add(deck); }
  const Bg = new Bag(bagMats());
  for (const s of [-1, 1]) for (let i = 0; i < 60; i++) { const u = 0.04 + 0.92 * i / 59, x = (u - 0.5) * L, hb = hbAt(u, B) - 0.05, h = hAt(u, FB);
    if (i % 2 === 0) Bg.rod("metal", [x, h, s * hb], [x, h + 0.42, s * hb], 0.025, "#d8d4cc", 5); }
  { const rail = (s) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = 0.04 + 0.92 * i / 40; pts.push(V((u - 0.5) * L, hAt(u, FB) + 0.42, s * (hbAt(u, B) - 0.05))); } return pts; };
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3(rail(s)); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.035, 5), new THREE.MeshStandardMaterial({ color: "#e4e0d8", roughness: 0.5 })); m.castShadow = true; g.add(m); } }
  // superstructure (painted light grey, a little dazzle on the funnels), bridge, funnels, masts, two turrets
  const sup = "#9aa1a6", dark = "#2a2f36";
  const hM = (u) => hAt(u, FB);
  Bg.box("paint", L * 0.26, 1.3, B * 0.55, L * 0.02, hM(0.5) + 0.62, 0, sup, 0, 0, 0, 0.08);
  Bg.box("paint", L * 0.12, 1.1, B * 0.62, L * 0.12, hM(0.62) + 1.85, 0, sup, 0, 0, 0, 0.08);              // bridge block
  Bg.box("gloss", L * 0.125, 0.28, B * 0.66, L * 0.12, hM(0.62) + 2.42, 0, "#e9e4d8", 0, 0, 0, 0.04);
  for (let i = 0; i < 6; i++) Bg.box("glass", 0.36, 0.26, 0.05, L * 0.07 + i * 0.5, hM(0.62) + 2.0, B * 0.31 + 0.01, "#223040");
  for (const [u, hh] of [[0.47, 2.6], [0.36, 2.4]]) { const x = (u - 0.5) * L;
    Bg.cyl("paint", 0.62, 0.7, hh, 14, x, hM(u) + 1.2 + hh / 2, 0, NAVY); Bg.cyl("paint", 0.64, 0.64, 0.4, 14, x, hM(u) + 1.25 + hh * 0.55, 0, WHITE); Bg.cyl("matte", 0.6, 0.6, 0.12, 14, x, hM(u) + 1.22 + hh, 0, "#151515"); }
  for (const [u, hh] of [[0.72, 7.5], [0.2, 6.2]]) { const x = (u - 0.5) * L; Bg.rod("metal", [x, hM(u), 0], [x, hM(u) + hh, 0], 0.09, "#4a4f55", 6); Bg.rod("metal", [x, hM(u) + hh * 0.75, -1.1], [x, hM(u) + hh * 0.75, 1.1], 0.05, "#4a4f55", 5); }
  for (const [u, dir] of [[0.82, 1], [0.13, -1]]) { const x = (u - 0.5) * L; Bg.cyl("paint", 0.95, 1.05, 0.62, 18, x, hM(u) + 0.31, 0, sup);
    for (const dz of [-0.22, 0.22]) Bg.rod("metal", [x + dir * 0.6, hM(u) + 0.38, dz], [x + dir * 2.4, hM(u) + 0.5, dz], 0.08, "#3a3f45", 6); }
  for (let i = 0; i < 3; i++) Bg.cyl("paint", 0.28, 0.28, 0.5, 10, L * (-0.1 + 0.1 * i), hM(0.5) + 1.5, -B * 0.22, "#cfcabf");   // vents / boats
  Bg.box("paint", 1.8, 0.4, 0.62, -L * 0.05, hM(0.45) + 1.4, B * 0.32, "#e9e4d8", 0, 0, 0, 0.18);   // lifeboat
  Bg.box("paint", 1.8, 0.4, 0.62, -L * 0.05, hM(0.45) + 1.4, -B * 0.32, "#e9e4d8", 0, 0, 0, 0.18);
  Bg.cyl("matte", 0.04, 0.04, 0.05, 6, L / 2 - 0.2, hM(1) + 0.5, 0, "#333");
  const parts = Bg.build(g);
  for (const k of ["metal", "brass"]) if (parts[k] && env) { parts[k].material.envMap = env; }
  // ensign at the stern (wavy flag)
  const flagT = canvasTex(128, 64, (x, W, H) => { x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, W, H); x.fillStyle = "#c8282e"; x.fillRect(W * 0.45, 0, W * 0.1, H); x.fillRect(0, H * 0.4, W, H * 0.2); x.fillStyle = "#1f3a7a"; x.fillRect(0, 0, W * 0.42, H * 0.36); });
  const fg = new THREE.PlaneGeometry(1.4, 0.7, 8, 1); fg.translate(0.7, 0, 0);
  const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: 0.7 })); flag.position.set(-L / 2 + 0.2, hAt(0, FB) + 1.9, 0); flag.rotation.y = PI; g.add(flag);
  Bg.rod("metal", [-L / 2 + 0.2, hAt(0, FB), 0], [-L / 2 + 0.2, hAt(0, FB) + 2.3, 0], 0.035, "#4a4f55", 5); Bg.build(g);
  const fp = fg.attributes.position, f0 = Float32Array.from(fp.array);
  // smoke puffs from both funnels
  const smokeT = canvasTex(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(90,90,96,0.6)"); gr.addColorStop(1, "rgba(90,90,96,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
  const puffs = [];
  if (detail) for (const [u, hh] of [[0.47, 2.6], [0.36, 2.4]]) for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, opacity: 0 })); s.userData.o = [(u - 0.5) * L, hM(u) + 1.3 + hh, i / 5]; g.add(s); puffs.push(s); }
  P.shadowAll(g); flag.castShadow = false; puffs.forEach((s) => (s.castShadow = false));
  const _w = V();
  const api = { group: g, hull, mask, L, B, FB,
    /** world point on the +z (camera) hull side at (u, v) */
    sidePoint(u, v, out = V(), off = 0) { const x = (u - 0.5) * L, hb = hbAt(u, B) + off, h = hAt(u, FB); g.updateMatrixWorld(true); return out.set(x, v * h, hb).applyMatrix4(g.matrixWorld); },
    edge(u) { return { x: (u - 0.5) * L, h: hAt(u, FB), hb: hbAt(u, B) }; },
    toWorld(x, y, z, out = V()) { g.updateMatrixWorld(true); return out.set(x, y, z).applyMatrix4(g.matrixWorld); },
    deckY(u) { g.updateMatrixWorld(true); return _w.set((u - 0.5) * L, hAt(u, FB), 0).applyMatrix4(g.matrixWorld).y; },
    update(t, wind = 1) { for (let i = 0; i < fp.count; i++) { const xx = f0[i * 3]; fp.setZ(i, 0.12 * Math.sin(xx * 3.2 - t * 6) * xx / 1.4); } fp.needsUpdate = true;
      for (const s of puffs) { const [x0, y0, ph] = s.userData.o, a = (t * 0.32 + ph) % 1; s.position.set(x0 - a * 3.2 * wind, y0 + a * 2.4, 0.3 * Math.sin(a * 5 + ph * 9)); s.scale.setScalar(0.7 + a * 2.2); s.material.opacity = 0.5 * Math.sin(PI * a); } } };
  return api;
}

// =====================================================================================================================
// ZEBRA V3 (ChatGPT V2 review: "gestreifte Kapsel, Stabbeine"): hand-carved toy with chest + rump volumes, two-part legs with
// knees/hocks, standing striped mane, mobile ears + tufted tail, mostly vertical organic stripes computed per vertex (attribute zs)
// so they stick to the moving parts; rotary gallop with 4 footfall phases, body bob + pitch, soft blob shadow under the body.
const ZCREAM = new THREE.Color("#f3eee2"), ZINK = new THREE.Color("#141212");
function zebraMat() {
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.52 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float zs; attribute float zw; varying float vZs; varying float vZw;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvZs = zs; vZw = zw;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZs; varying float vZw;")
      .replace("#include <map_fragment>", `{ float v = fract(vZs), w = clamp(vZw, 0.0, 1.0), e = max(fwidth(vZs) * 1.2, 0.015);
        float d = abs(v - 0.5) * 2.0, blk = smoothstep(1.0 - w - e, 1.0 - w + e, d);
        diffuseColor.rgb = mix(${lin("#f3eee2")}, ${lin("#141212")}, blk); }`);
  };
  m.customProgramCacheKey = () => "dzZebra3";
  return m;
}
/** add zs/zw per vertex: fn(p: local Vector3 in the part's REST frame given by mtx) -> [stripeCoord, width] */
function zStripe(geo, mtx, fn) {
  const p = geo.attributes.position, zs = new Float32Array(p.count), zw = new Float32Array(p.count), v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mtx); const [a, b] = fn(v); zs[i] = a; zw[i] = b; }
  geo.setAttribute("zs", new THREE.BufferAttribute(zs, 1)); geo.setAttribute("zw", new THREE.BufferAttribute(zw, 1)); return geo;
}
const ell = (rx, ry, rz, seg = 22) => { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)); g.scale(rx, ry, rz); return g; };
const taper = (r0, r1, h, seg = 12) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 4); g.translate(0, -h / 2, 0); return g; };   // hangs down from y 0
function makeZebra(tex, bent) {
  const g = new THREE.Group(), zm = zebraMat(), dk = new THREE.MeshStandardMaterial({ color: "#151313", roughness: 0.55 });
  const bod = new THREE.Group(); bod.position.y = 1.1; g.add(bod);
  const I = new THREE.Matrix4();
  // body stripe field: vertical bands that curve with the barrel, bend to diagonal/horizontal over the rump, thin out under the belly
  const bodyS = (p) => { const rump = cl((-p.x - 0.28) / 0.35), s = (p.x * 6.2 + 0.55 * Math.sin(p.y * 4.5 + p.x * 1.7) + 0.12 * Math.sin(p.z * 9)) * (1 - rump) + (-p.y * 7.5 + p.x * 2.4 + 0.3 * Math.sin(p.z * 8)) * rump;
    return [s, 0.36 + 0.14 * Math.sin(s * 0.9 + 0.7) - 0.16 * cl((-p.y - 0.18) / 0.2)]; };
  const part = (geo, x, y, z, rx = 0, ry = 0, rz = 0, par = bod, fn = bodyS, mat = zm) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); par.add(m);
    m.updateMatrix(); if (fn) zStripe(geo, m.matrix, fn); m.castShadow = true; m.receiveShadow = true; return m; };
  part(ell(0.6, 0.33, 0.3), 0, 0, 0);                       // barrel
  part(ell(0.34, 0.37, 0.29), 0.4, 0.04, 0);                 // chest
  part(ell(0.37, 0.38, 0.31), -0.43, 0.07, 0);               // rump
  // neck + head (look-around group)
  const neck = new THREE.Group(); neck.position.set(0.55, 0.2, 0); bod.add(neck);
  const nA = 0.95, nL = 0.62, al = Math.PI / 2 - nA;   // neck leans forward-up (elevation nA)
  const neckS = (p) => { const ax = p.x * Math.sin(al) + p.y * Math.cos(al); return [ax * 7.5 + 0.15 * Math.sin(p.z * 10), 0.4]; };
  { const ng = new THREE.CylinderGeometry(0.13, 0.21, nL, 14, 4); ng.translate(0, nL / 2, 0); part(ng, 0, 0, 0, 0, 0, -al, neck, neckS); }
  const top = [Math.sin(al) * nL, Math.cos(al) * nL, 0];
  const head = new THREE.Group(); head.position.set(top[0], top[1], 0); neck.add(head);
  const headS = (p) => [(p.x * 0.35 - p.y) * 11 + 0.1 * Math.sin(p.z * 14), 0.38];
  const hg = taper(0.15, 0.085, 0.5, 14); hg.rotateZ(0.93); part(hg, 0, 0, 0, 0, 0, 0, head, headS);   // skull -> muzzle, pointing forward-down
  const mz = new THREE.Mesh(ell(0.1, 0.085, 0.09, 12), dk); mz.position.set(0.41, -0.29, 0); head.add(mz); mz.castShadow = true;
  for (const s of [-1, 1]) { const ey = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), dk); ey.position.set(0.1, 0.02, s * 0.12); head.add(ey); }
  const ears = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(-0.04, 0.12, s * 0.08); head.add(e);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 7), new THREE.MeshStandardMaterial({ color: "#f3eee2", roughness: 0.55 })); c.position.y = 0.1; e.add(c);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 7), dk); tip.position.y = 0.19; e.add(tip);
    e.rotation.set(s * 0.35, 0, -0.25); if (bent && s > 0) { e.rotation.set(0.9, 0, -1.35); e.scale.setScalar(1.15); } ears.push(e); }
  // standing mane: short striped blocks along the top of the neck
  for (let i = 0; i < 9; i++) { const u = i / 8, x = Math.sin(al) * nL * u - 0.1, y = Math.cos(al) * nL * u + 0.1;
    const b = new THREE.Mesh(P.rbox(0.07, 0.13 - 0.03 * u, 0.045, 0.015), i % 2 ? dk : new THREE.MeshStandardMaterial({ color: "#efe9dc", roughness: 0.6 })); b.position.set(x, y, 0); b.rotation.z = -al; neck.add(b); b.castShadow = true; }
  // legs: [shoulder/hip x, y, z, front?]
  const legS = (p) => [p.y * 10 + 0.2 * Math.sin(p.x * 12), 0.42];
  const legs = [[0.42, -0.16, 0.15, 1], [0.42, -0.16, -0.15, 1], [-0.46, -0.12, 0.16, 0], [-0.46, -0.12, -0.16, 0]].map(([x, y, z, fr]) => {
    const up = new THREE.Group(); up.position.set(x, y, z); bod.add(up);
    const L1 = fr ? 0.46 : 0.42, L2 = fr ? 0.46 : 0.5;
    part(taper(fr ? 0.1 : 0.13, 0.065, L1), 0, 0, 0, 0, 0, 0, up, legS);
    const lo = new THREE.Group(); lo.position.y = -L1; up.add(lo);
    part(taper(0.055, 0.045, L2), 0, 0, 0, 0, 0, 0, lo, legS);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.08, 10), dk); hoof.position.y = -L2 - 0.03; lo.add(hoof); hoof.castShadow = true;
    return { up, lo, fr }; });
  // tail: two segments + black tuft
  const tail = new THREE.Group(); tail.position.set(-0.78, 0.2, 0); bod.add(tail);
  part(taper(0.035, 0.025, 0.32, 6), 0, 0, 0, 0, 0, 0, tail, legS);
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 7), dk); tuft.position.y = -0.38; tuft.rotation.z = Math.PI; tail.add(tuft);
  // soft blob shadow on the grass (separate from the sun shadow: reads at phone size, follows the bob)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.95), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.5, map: canvasTex(64, 32, (x, W, H) => { const r = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    r.addColorStop(0, "rgba(20,30,10,0.75)"); r.addColorStop(1, "rgba(20,30,10,0)"); x.setTransform(1, 0, 0, H / W, 0, 0); x.fillStyle = r; x.fillRect(0, 0, W, W); }) }));
  blob.rotation.x = -PI / 2; blob.position.y = 0.012; blob.renderOrder = 2; g.add(blob);
  const OFF = [0.38, 0.5, 0.0, 0.12];   // rotary gallop footfalls: fore L/R, hind L/R (fraction of the stride)
  return { g, neck, head, ears,
    /** gallop: t seconds, ph phase offset, k amplitude 0..1, hz strides per second */
    gallop(t, ph = 0, k = 1, hz = 2.2) { const p = t * hz + ph / (2 * PI);
      legs.forEach((l, i) => { const c = 2 * PI * (p - OFF[i]), lift = Math.max(0, Math.sin(c + 1.1));
        if (l.fr) { l.up.rotation.z = k * 0.62 * Math.sin(c); l.lo.rotation.z = -k * 1.25 * lift; }
        else { l.up.rotation.z = 0.18 + k * 0.55 * Math.sin(c); l.lo.rotation.z = -0.32 - k * 0.75 * lift; } });
      bod.position.y = 1.1 + k * 0.09 * Math.sin(4 * PI * p + 0.6); bod.rotation.z = k * 0.07 * Math.sin(2 * PI * p + 1.2);
      neck.rotation.z = -k * 0.14 * Math.sin(2 * PI * p + 0.4); tail.rotation.z = 0.55 + k * 0.5 + 0.18 * Math.sin(t * 7 + ph);
      ears.forEach((e, j) => { if (bent && j === 1) return; e.rotation.z = -0.25 - k * 0.35 + 0.08 * Math.sin(t * 3 + j); });
      blob.scale.set(1 - 0.08 * k * Math.sin(4 * PI * p + 0.6), 1, 1); } };
}

// =====================================================================================================================
// THE WORLD
export function buildDazzleWorld(scene, look, { renderer } = {}) {
  const t0 = performance.now();
  const world = new THREE.Group(); world.name = "dazzleWorld"; scene.add(world);
  const B = new Bag(bagMats()), R = P.rng(1917);
  const env = renderer ? studioEnv(renderer) : null;
  const goldM = new THREE.MeshPhysicalMaterial({ color: "#d6a84c", metalness: 0.85, roughness: 0.3, clearcoat: 0.4, emissive: new THREE.Color("#3a2406"), emissiveIntensity: 0.35 });
  const brassM = new THREE.MeshPhysicalMaterial({ color: "#d9a948", metalness: 0.88, roughness: 0.26, clearcoat: 0.3 });
  for (const m of [goldM, brassM]) if (env) { m.envMap = env; m.envMapIntensity = 1.2; }

  // ------------------------------------------------ land blocks (top y 0) + sea bed + water
  const grassM = new THREE.MeshStandardMaterial({ map: noiseTile(5, 256, "#7aa04c", [[260, "60,100,40", 3, 14, 0.1, 0.3], [180, "170,200,90", 2, 8, 0.1, 0.3]], [6, 4]), roughness: 0.95 });
  const cobM = new THREE.MeshStandardMaterial({ map: noiseTile(8, 256, "#9a948a", [[500, "60,58,55", 2, 6, 0.15, 0.35], [300, "200,195,185", 2, 7, 0.1, 0.3]], [10, 3]), roughness: 0.9 });
  const plankM = new THREE.MeshStandardMaterial({ map: woodTile(31, "#a8774a", "60,34,14", 512, 512, [3, 2], 120), roughness: 0.7 });
  const stoneM = new THREE.MeshStandardMaterial({ map: noiseTile(9, 256, "#b9b09e", [[200, "90,84,74", 4, 18, 0.1, 0.25]], [8, 1]), roughness: 0.85 });
  const slab = (x0, x1, z0, z1, top) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, -SEA.bed, z1 - z0), [stoneM, stoneM, top, stoneM, stoneM, stoneM]);
    m.position.set((x0 + x1) / 2, SEA.bed / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; world.add(m); return m; };
  slab(BOARD.x0, BOARD.x1, BOARD.z0, SEA.z0, cobM);
  slab(BOARD.x0, SEA.inlet[0], SEA.z1, BOARD.z1, grassM);
  slab(SEA.inlet[1], BOARD.x1, SEA.z1, BOARD.z1, plankM);
  { const g = new THREE.PlaneGeometry(BOARD.x1 - BOARD.x0, BOARD.z1 - SEA.z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#24443f", roughness: 0.95 }));
    m.position.set(0, SEA.bed + 0.01, (SEA.z0 + BOARD.z1) / 2); world.add(m); }
  const water = buildWater(); world.add(water);

  // ------------------------------------------------ back quay: bollards, crates, two sheds, crane, lamp posts
  const quayG = new THREE.Group(); quayG.name = "quay"; world.add(quayG);
  for (let x = -40; x <= 40; x += 6.5) { B.cyl("metal", 0.32, 0.36, 0.7, 10, x, 0.35, SEA.z0 - 0.8, "#2c2c30"); B.cyl("metal", 0.42, 0.42, 0.12, 10, x, 0.72, SEA.z0 - 0.8, "#2c2c30"); }
  for (let i = 0; i < 14; i++) { const x = -38 + R() * 76, z = -16 - R() * 7; if (Math.abs(x) < 8) continue; const s = 0.7 + R() * 0.6; B.box("matte", s, s, s, x, s / 2, z, ["#b3814b", "#8b5a32", "#7a6a50"][i % 3], 0, R() * 0.6, 0, 0.05); }
  for (const [x, w, d, col] of [[-28, 14, 8, "#9c4a3a"], [26, 16, 9, "#6f6a5c"]]) { const z = -27, h = 6.5;
    B.box("paint", w, h, d, x, h / 2, z, col, 0, 0, 0, 0.08);
    for (let i = 0; i < 4; i++) B.box("glass", 1.2, 1.4, 0.06, x - w / 2 + 2 + i * (w - 4) / 3, 4.2, z + d / 2 + 0.02, "#2a3440");
    B.box("matte", 3.2, 4, 0.1, x, 2, z + d / 2 + 0.03, "#5a3a24");
    const roof = new THREE.Mesh(triPrism(d + 1, 3, w + 0.6), new THREE.MeshStandardMaterial({ color: "#5e5a58", roughness: 0.8 })); roof.rotation.y = PI / 2; roof.position.set(x, h, z); roof.castShadow = true; quayG.add(roof); }
  const crane = new THREE.Group(); crane.position.set(14, 0, -18); quayG.add(crane);
  { const Bc = new Bag(bagMats()); Bc.box("paint", 1.6, 1.2, 1.6, 0, 0.6, 0, "#7a2e22"); Bc.rod("metal", [0, 1.2, 0], [0, 9, 0], 0.22, "#3a3d44", 8);
    Bc.rod("metal", [0, 9, 0], [-7, 9.6, 0], 0.16, "#3a3d44", 6); Bc.rod("metal", [0, 9, 0], [2.5, 8.8, 0], 0.16, "#3a3d44", 6); Bc.box("matte", 1, 1, 1, 2.5, 8.4, 0, "#3a3d44");
    Bc.rod("metal", [-6.8, 9.5, 0], [-6.8, 5.5, 0], 0.02, "#202020", 4); Bc.box("matte", 1.2, 0.8, 0.8, -6.8, 5.1, 0, "#b3814b"); Bc.build(crane); }
  for (const x of [-12, 4, 38]) { const l = lampStandard({ h: 4.2, color: "#2e3a34", n: 1 }); l.scale.setScalar(0.6); l.position.set(x, 0, SEA.z0 - 2.2); quayG.add(l); }
  // quay edge stone wall facing the sea
  B.box("stone", BOARD.x1 - BOARD.x0, 0.25, 0.6, 0, 0.12, SEA.z0 - 0.3, "#d9d0bd", 0, 0, 0, 0.04);

  // ------------------------------------------------ the ship + paint raft
  const mask = paintMask({});
  const ship = makeShip({ mask, env }); world.add(ship.group);
  const raft = new THREE.Group(); raft.name = "raft"; world.add(raft);
  { const Br = new Bag(bagMats()), w = RAFT.x1 - RAFT.x0, d = RAFT.z1 - RAFT.z0;
    for (let i = 0; i < 9; i++) Br.box("matte", w, 0.16, d / 9 - 0.04, 0, 0, -d / 2 + (i + 0.5) * d / 9, i % 2 ? "#a77a4e" : "#b88b5c", 0, 0, 0, 0.03);
    for (const x of [-w / 2 + 0.6, w / 2 - 0.6]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) Br.cyl("matte", 0.32, 0.32, 0.5, 10, x, -0.3, z, "#6b4a33");
    for (const [x, c] of [[-4.6, NAVY], [-4.0, WHITE], [4.3, PETROL], [4.9, NAVY]]) { Br.cyl("metal", 0.22, 0.2, 0.42, 12, x, 0.29, 0.75, "#8a8f96"); Br.cyl("paint", 0.2, 0.2, 0.02, 12, x, 0.5, 0.75, c); }
    Br.build(raft); raft.position.set((RAFT.x0 + RAFT.x1) / 2, RAFT.y, (RAFT.z0 + RAFT.z1) / 2); P.shadowAll(raft); }

  // ------------------------------------------------ eight grey merchant models (sinking shot) + enemy periscope
  const fleet = []; const fleetG = new THREE.Group(); fleetG.name = "fleet"; world.add(fleetG);
  // V5: small jetty for the officer who keeps the loss ledger (part of fleetG -> only in the sinking shot)
  { const Bj = new Bag(bagMats()), top = RAFT.y; for (let i = 0; i < 6; i++) Bj.box("matte", JETTY.w, 0.07, JETTY.d / 6 - 0.02, JETTY.x, top, JETTY.z - JETTY.d / 2 + (i + 0.5) * JETTY.d / 6, i % 2 ? "#a0703f" : "#b07c48");
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Bj.cyl("matte", 0.07, 0.07, 1.4, 8, JETTY.x + dx * (JETTY.w / 2 - 0.1), top - 0.7, JETTY.z + dz * (JETTY.d / 2 - 0.1), "#5e4128");
    const jg = new THREE.Group(); Bj.build(jg); P.shadowAll(jg); fleetG.add(jg); }
  for (let i = 0; i < 8; i++) { const g = new THREE.Group(), Bf = new Bag(bagMats());
    Bf.box("paint", 3.6, 0.9, 1.0, 0, 0.2, 0, "#8a9096", 0, 0, 0, 0.2); Bf.box("paint", 1.0, 0.6, 0.7, -0.3, 0.9, 0, "#a3a8ad"); Bf.cyl("paint", 0.16, 0.18, 0.8, 8, 0.4, 1.1, 0, "#3a3f45");
    Bf.geo("paint", triPrism(1.0, 0.7, 0.9), 1.95, 0.2, 0, "#8a9096", 0, 0, -PI / 2); Bf.build(g); P.shadowAll(g);
    g.position.set((i % 2 ? 2.6 : -2.6) + (i % 4 < 2 ? 0 : 0.8), SEA.y, 8.5 + Math.floor(i / 2) * 3.4); g.rotation.y = (i % 3 - 1) * 0.12; g.userData.ry = g.rotation.y; fleetG.add(g); fleet.push(g); }
  const peri = (() => { const g = new THREE.Group(); const Bp = new Bag(bagMats()); Bp.rod("metal", [0, -1.5, 0], [0, 1.1, 0], 0.09, "#3a3f45", 8); Bp.box("metal", 0.22, 0.26, 0.3, 0, 1.15, 0.06, "#3a3f45"); Bp.box("glass", 0.16, 0.14, 0.02, 0, 1.17, 0.22, "#9cc3d8"); Bp.build(g);
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 32, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0.85)"); x.fillStyle = gr; x.beginPath(); x.ellipse(W * 0.6, H / 2, W * 0.4, H * 0.4, 0, 0, TAU); x.fill(); }), transparent: true, depthWrite: false }));
    wake.rotation.x = -PI / 2; wake.position.set(-1.1, 0.02, 0); g.add(wake); g.userData.wake = wake; world.add(g); return g; })();

  // ------------------------------------------------ STUDIO (open dollhouse room on the front-right land)
  const studio = new THREE.Group(); studio.name = "studio"; world.add(studio);
  const Bs = new Bag(bagMats());
  { const { x0, x1, z0, z1, wallH } = STUDIO;
    const plaster = (x, W, H) => { x.fillStyle = "#c9d1b9";   /* V7: sage studio wall (was #e7dcc6) */ x.fillRect(0, 0, W, H); const r = P.rng(4);   // V3: mottled lime plaster, hairline cracks, wear above the skirting
      for (let i = 0; i < 260; i++) { const cx = r() * W, cy = r() * H, rr = 8 + r() * 40, g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(${r() < 0.5 ? "150,125,90" : "250,244,230"},${0.05 + r() * 0.07})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,100,70,${0.03 + r() * 0.05})`; x.fillRect(r() * W, r() * H, 1 + r() * 6, 1 + r() * 3); }
      x.strokeStyle = "rgba(110,90,60,0.35)"; x.lineWidth = 0.8; for (let i = 0; i < 6; i++) { let px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 7; j++) { px += (r() - 0.5) * 30; py += 6 + r() * 14; x.lineTo(px, py); } x.stroke(); }
      const g = x.createLinearGradient(0, H - 80, 0, H - 22); g.addColorStop(0, "rgba(120,95,60,0)"); g.addColorStop(1, "rgba(120,95,60,0.25)"); x.fillStyle = g; x.fillRect(0, H - 80, W, 58);
      x.fillStyle = "#8a6a48"; x.fillRect(0, H - 22, W, 22); x.fillStyle = "rgba(255,230,190,0.25)"; x.fillRect(0, H - 22, W, 3); };
    const wallM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, plaster, { rep: [4, 1] }), bumpMap: canvasTex(512, 512, plaster, { rep: [4, 1], srgb: false }), bumpScale: 0.8, roughness: 0.92 });
    // pinned sketches of dazzle ships on the back wall (life detail behind the table)
    const sketch = (seed) => canvasTex(160, 120, (x, W, H) => { const r = P.rng(seed); x.fillStyle = "#f3ecdb"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(60,50,40,0.85)"; x.lineWidth = 2;
      x.beginPath(); x.moveTo(14, 78); x.lineTo(146, 78); x.lineTo(136, 96); x.lineTo(26, 96); x.closePath(); x.stroke(); x.strokeRect(62, 58, 30, 20); x.strokeRect(70, 44, 8, 14);
      x.save(); x.beginPath(); x.moveTo(14, 78); x.lineTo(146, 78); x.lineTo(136, 96); x.lineTo(26, 96); x.closePath(); x.clip(); x.fillStyle = "rgba(27,34,51,0.85)";
      for (let i = 0; i < 4; i++) { const a = 20 + i * 34 + r() * 8; x.beginPath(); x.moveTo(a, 78); x.lineTo(a + 18, 78); x.lineTo(a + 4 + r() * 14, 96); x.lineTo(a - 14, 96); x.fill(); } x.restore();
      x.fillStyle = "rgba(60,50,40,0.6)"; x.font = "11px serif"; x.fillText("No. " + (seed % 40), 10, 20); x.fillStyle = "#c8282e"; x.beginPath(); x.arc(W / 2, 7, 4, 0, TAU); x.fill(); });
    [[26.4, 3.9, -0.08], [29.0, 4.3, 0.05], [31.7, 3.8, -0.03], [33.9, 4.4, 0.07]].forEach(([sx, sy, rz], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.12), new THREE.MeshStandardMaterial({ map: sketch(11 + i * 7), roughness: 0.9 }));
      m.position.set(sx, sy, z0 + 0.42); m.rotation.z = rz; m.receiveShadow = true; studio.add(m); });
    const bw = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, wallH, 0.4), wallM); bw.position.set((x0 + x1) / 2, wallH / 2, z0 + 0.2); studio.add(bw);
    const lw = new THREE.Mesh(new THREE.BoxGeometry(0.4, wallH, z1 - z0), wallM); lw.position.set(x0 + 0.2, wallH / 2, (z0 + z1) / 2); studio.add(lw);
    Bs.box("matte", x1 - x0, 0.5, 0.5, (x0 + x1) / 2, wallH + 0.25, z0 + 0.2, "#6b4a33"); Bs.box("matte", 0.5, 0.5, z1 - z0, x0 + 0.2, wallH + 0.25, (z0 + z1) / 2, "#6b4a33");
    // high basement windows (light falls in) + a shelf with finished models
    for (let i = 0; i < 3; i++) { Bs.box("glass", 3.2, 1.4, 0.06, x0 + 5 + i * 8, wallH - 1.4, z0 + 0.43, "#bcd8ea"); Bs.box("matte", 3.5, 0.18, 0.3, x0 + 5 + i * 8, wallH - 2.2, z0 + 0.55, "#6b4a33"); }
    Bs.box("matte", 9, 0.16, 0.9, x0 + 9, 3.6, z0 + 0.85, "#7a5232"); Bs.box("matte", 9, 0.16, 0.9, x0 + 9, 2.2, z0 + 0.85, "#7a5232");
    // table
    { const top = new THREE.Mesh(P.rbox(7.4, 0.2, 4.0, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.55, map: canvasTex(1024, 512, (x, W, H) => {   // V3: fine grain, scratches, paint drips
        const r = P.rng(41); x.fillStyle = "#8b5a32"; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "60,30,12" : "190,130,80"},0.12)`; x.fillRect(0, i * H / 9, W, H / 9 - 2); x.fillStyle = "rgba(40,20,8,0.5)"; x.fillRect(0, i * H / 9 - 1, W, 1.5); }
        for (let k = 0; k < 420; k++) { x.strokeStyle = `rgba(50,26,10,${0.05 + r() * 0.14})`; x.lineWidth = 0.5 + r() * 1.4; x.beginPath(); const yy = r() * H, a = r() * 5; x.moveTo(0, yy); x.bezierCurveTo(W * 0.33, yy + a, W * 0.66, yy - a, W, yy + r() * 3 - 1.5); x.stroke(); }
        for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(230,200,160,${0.15 + r() * 0.2})`; x.lineWidth = 0.7; x.beginPath(); const px = r() * W, py = r() * H; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 60, py + (r() - 0.5) * 12); x.stroke(); }
        for (const c of ["#1b2233", "#ece6d6", "#3f6b70", "#1b2233", "#ece6d6"]) { x.fillStyle = c; x.globalAlpha = 0.8; x.beginPath(); x.ellipse(r() * W * 0.5, r() * H, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, TAU); x.fill(); } x.globalAlpha = 1; }) }));
      top.position.set(TT.x - 0.6, TT.y - 0.22 - 0.1, TT.z - 0.4); top.castShadow = true; top.receiveShadow = true; studio.add(top); }
    for (const dx of [-3.4, 2.2]) for (const dz of [-1.7, 0.9]) Bs.box("matte", 0.2, TT.y - 0.3, 0.2, TT.x - 0.6 + dx, (TT.y - 0.3) / 2, TT.z - 0.4 + dz, "#6b4a33");
    // paint pots + brush jar on the table
    for (const [dx, dz, c] of [[-3.6, -1.3, NAVY], [-3.0, -1.5, WHITE], [-2.4, -1.3, PETROL]]) { Bs.cyl("metal", 0.2, 0.18, 0.28, 10, TT.x + dx, TT.y - 0.2 + 0.14, TT.z + dz, "#9aa0a6"); Bs.cyl("paint", 0.18, 0.18, 0.02, 10, TT.x + dx, TT.y - 0.2 + 0.29, TT.z + dz, c); }
    // lamp on a stand (warm)
    Bs.rod("metal", [x0 + 2, 0, TT.z - 2], [x0 + 2, 6.2, TT.z - 2], 0.06, "#2a2a2e"); Bs.rod("metal", [x0 + 2, 6.2, TT.z - 2], [TT.x - 1, 5.6, TT.z - 0.6], 0.05, "#2a2a2e");
    Bs.geo("lit", new THREE.ConeGeometry(0.5, 0.5, 14, 1, true), TT.x - 1, 5.4, TT.z - 0.6, "#f4d89a");
  }
  // horizon card: light sky/sea left, dark storm right (Wilkinson's failed hiding test)
  // V4 (ChatGPT V3): backdrop = grey sea under a grey sky (the grey model "hides" in front of it) + two ROLLER BLINDS on a brass bar
  // (light sky, dark storm) that the Malerin pulls down by a cord: the model pops out against both (Wilkinson's failed hiding test)
  const card = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 0.08), new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTex(512, 256, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#b3b9bd"); g.addColorStop(0.55, "#abb1b5"); g.addColorStop(0.56, "#a1a8ac"); g.addColorStop(1, "#9aa1a5"); x.fillStyle = g; x.fillRect(0, 0, W, H);   // V5: model-grey; the white blind glows (emissive) for contrast
    const r = P.rng(14); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "70,76,80" : "170,176,180"},0.12)`; x.fillRect(r() * W, H * 0.56 + r() * H * 0.44, 10 + r() * 40, 1.5); } }) }));
  const blinds = new THREE.Group(); blinds.position.set(TT.x + 0.2, TT.y + 1.66, TT.z - 1.5); studio.add(blinds);
  { const Bb = new Bag(bagMats()); Bb.cyl("brass", 0.06, 0.06, 3.7, 12, 0, 0.04, 0, "#d9a948", 0, 0, Math.PI / 2); Bb.cyl("brass", 0.06, 0.06, 3.7, 12, 0, 0.04, -0.14, "#d9a948", 0, 0, Math.PI / 2);
    for (const sx of [-1.9, 1.9]) Bb.box("matte", 0.08, 1.95, 0.08, sx, -0.9, -0.07, "#6b4a33"); Bb.build(blinds);
    const mk = (cols, z) => { const pv = new THREE.Group(); pv.position.z = z; blinds.add(pv);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.75), new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, map: canvasTex(256, 128, (x, W, H) => {
        const g = x.createLinearGradient(0, 0, 0, H); cols.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(0, H - 6, W, 6); }) }));
      m.position.y = -0.875; m.castShadow = true; pv.add(m); const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.5, 8), new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.6 })); rod.rotation.z = Math.PI / 2; rod.position.y = -1.75; pv.add(rod);
      pv.scale.y = 1e-3; pv.visible = false; return pv; };
    blinds.userData.light = mk([[0, "#ffffff"], [0.55, "#f7fbfc"], [0.56, "#eef5f7"], [1, "#e6eff2"]], -0.14);
    { const lm = blinds.userData.light.children[0].material; lm.emissive = new THREE.Color("#ffffff"); lm.emissiveMap = lm.map; lm.emissiveIntensity = 0.55; }   // V5: paper-white even in the studio shade
    blinds.userData.dark = mk([[0, "#1d2530"], [0.55, "#28313c"], [0.56, "#151d25"], [1, "#0e151b"]], 0);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshStandardMaterial({ color: "#efe6cf", roughness: 0.8 })); cord.geometry.translate(0, 0.5, 0); studio.add(cord); blinds.userData.cord = cord;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: "#d9a948", roughness: 0.3, metalness: 0.8 })); studio.add(knob); blinds.userData.knob = knob;
    blinds.userData.top = [TT.x + 0.2 + 1.85, TT.y + 1.7, TT.z - 1.5];
    // V6 fix (brief 0 s "thin bright vertical from the pole toward the raft"): cord + knob hung at the WORLD ORIGIN (= paint raft) outside the studio
    { const tp = blinds.userData.top; cord.position.set(tp[0], tp[1] - 0.6, tp[2]); cord.scale.set(1, 0.6, 1); knob.position.set(tp[0], tp[1] - 0.62, tp[2]); } }
  card.position.set(TT.x + 0.2, TT.y + 0.75, TT.z - 1.7); card.castShadow = true; studio.add(card);
  // turntable (brass ring, wood disc) + the model ship on it
  const tt = new THREE.Group(); tt.position.set(TT.x, TT.y, TT.z); studio.add(tt);
  const ttBase = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.22, 24), new THREE.MeshStandardMaterial({ color: "#5e3c24", roughness: 0.5 })); ttBase.position.y = -0.17; tt.add(ttBase);
  const disc = new THREE.Group(); tt.add(disc);
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(TT.r, TT.r, 0.1, 64), new THREE.MeshStandardMaterial({ map: woodTile(12, "#b9875a", "60,34,14", 256, 256, [1, 1], 60), roughness: 0.55 })); d.position.y = -0.05; disc.add(d);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(TT.r, 0.06, 10, 72), brassM); ring.rotation.x = PI / 2; ring.position.y = -0.02; disc.add(ring);
    { // V6 brief 16.5-18.5 s: a polished stud on the gold rim -> a bright point that runs round with the spin (sprite = small glint, bloom does the rest)
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshPhysicalMaterial({ color: "#ffe2a0", metalness: 1, roughness: 0.08, emissive: "#6a4a10", emissiveIntensity: 0.6 }));
      stud.position.set(TT.r + 0.03, 0.03, 0); disc.add(stud);
      const gc = document.createElement("canvas"); gc.width = gc.height = 64; const gx = gc.getContext("2d"), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,250,230,1)"); gr.addColorStop(0.18, "rgba(255,226,160,0.85)"); gr.addColorStop(1, "rgba(255,200,120,0)"); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
      gx.fillStyle = "rgba(255,250,235,0.9)"; gx.fillRect(4, 31, 56, 2); gx.fillRect(31, 4, 2, 56);
      const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
      const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 })); glint.scale.setScalar(0.22); glint.position.copy(stud.position).y += 0.02; disc.add(glint); disc.userData.glint = glint; }
    for (let i = 0; i < 24; i++) { const tk = new THREE.Mesh(P.rbox(0.03, 0.02, 0.14, 0.005), brassM); const a = i / 24 * TAU; tk.position.set(Math.cos(a) * (TT.r - 0.12), 0.005, Math.sin(a) * (TT.r - 0.12)); tk.rotation.y = -a; disc.add(tk); } }
  const mmask = paintMask({ W: 512, H: 128 });
  const model = makeShip({ mask: mmask, env, draft: 0.02, detail: 0 }); model.group.scale.setScalar(MODEL_K); disc.add(model.group);
  // studio periscope: brass tube on a tripod foot; eyepiece on top facing +z, objective box low facing -z (toward the model)
  const scope = new THREE.Group(); scope.position.set(SCOPE.x, 0, SCOPE.z); studio.add(scope);
  { const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, SCOPE.eyeY + 0.05, 14), brassM); tube.position.y = (SCOPE.eyeY + 0.05) / 2; scope.add(tube);
    const eye = new THREE.Mesh(P.rbox(0.26, 0.24, 0.36, 0.05), brassM); eye.position.set(0, SCOPE.eyeY, 0.12); scope.add(eye);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 14), new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.6 })); cup.rotation.x = PI / 2; cup.position.set(0, SCOPE.eyeY, 0.34); scope.add(cup);
    const obj = new THREE.Mesh(P.rbox(0.26, 0.24, 0.32, 0.05), brassM); obj.position.set(0, SCOPE.objY, -0.1); scope.add(obj);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshStandardMaterial({ color: "#2b4c6a", roughness: 0.1, metalness: 0.3 })); lens.rotation.y = PI; lens.position.set(0, SCOPE.objY, -0.27); scope.add(lens);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), new THREE.MeshStandardMaterial({ color: "#3a2a1c" })); l.position.set(Math.cos(a) * 0.3, 0.38, Math.sin(a) * 0.3); l.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); scope.add(l); } }
  // notebook (textless): little ship sketch + one empty box; pencil is a cast prop
  const note = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.8), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(256, 192, (x, W, H) => { x.fillStyle = "#f3eedf"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(60,60,90,0.25)"; for (let y = 24; y < H; y += 18) { x.beginPath(); x.moveTo(10, y); x.lineTo(W - 10, y); x.stroke(); }
    x.strokeStyle = "#333"; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 90); x.lineTo(150, 90); x.lineTo(170, 70); x.lineTo(20, 70); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(80, 70); x.lineTo(80, 52); x.lineTo(100, 52); x.lineTo(100, 70); x.stroke();
    x.lineWidth = 2; for (const [a, b] of [[40, 70], [70, 90], [110, 70], [140, 90]]) { x.beginPath(); x.moveTo(a, 70); x.lineTo(b, 90); x.stroke(); }
    x.lineWidth = 4; x.strokeRect(190, 120, 36, 36); }) }));
  note.position.set(TT.x - 2.2, TT.y - 0.2 + 0.015, TT.z + 0.9); note.rotation.y = 0.12; studio.add(note);
  // finished models on the shelf (life detail): small dazzle ships with all fields painted
  { const sm2 = paintMask({ W: 256, H: 64 }); sm2.draw(FIELDS.map(() => 1));
    for (let i = 0; i < 3; i++) { const s = makeShip({ mask: sm2, env, draft: 0.02, detail: 0 }); s.group.scale.setScalar(MODEL_K * 0.8); s.group.position.set(STUDIO.x0 + 6 + i * 3, 3.68, STUDIO.z0 + 0.9); studio.add(s.group); } }
  Bs.build(studio); P.shadowAll(studio);

  // ------------------------------------------------ ZEBRAS on the meadow (one with a bent ear)
  const zt = null; const zebras = [];
  for (let i = 0; i < 6; i++) { const z = makeZebra(zt, i === 2); z.g.visible = false; world.add(z.g); zebras.push(z); }
  // V3 (ChatGPT V2 review: "Gras flächig"): instanced grass tufts with varied blade lengths + scattered flowers on the meadow
  { const blade = (h, a, r0) => { const g = new THREE.ConeGeometry(0.018, h, 3, 1); g.translate(0, h / 2, 0); g.rotateZ(a); g.translate(Math.sin(r0) * 0.05, 0, Math.cos(r0) * 0.05); return g; };
    const parts = []; for (let i = 0; i < 7; i++) parts.push(blade(0.07 + 0.07 * hash(i, 3), (hash(i, 5) - 0.5) * 0.8, i * 0.9));
    const tg = (() => { const m = new THREE.BufferGeometry(), pos = [], nor = [], col = [], c0 = new THREE.Color("#3f6a2a"), c1 = new THREE.Color("#a9c860");
      for (const g of parts) { const p = g.attributes.position, n = g.attributes.normal, idx = g.index ? g.index.array : null, L = idx ? idx.length : p.count;
        for (let j = 0; j < L; j++) { const k = idx ? idx[j] : j; pos.push(p.getX(k), p.getY(k), p.getZ(k)); nor.push(n.getX(k), n.getY(k), n.getZ(k)); const c = c0.clone().lerp(c1, cl(p.getY(k) / 0.14)); col.push(c.r, c.g, c.b); } }
      m.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); m.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return m; })();
    const N = 9000, tufts = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    // V4 (ChatGPT V3: end meadow too busy, tufts large vs. zebras): clumpy distribution (noise), smaller tufts, and a mown
    // patch in front of the end camera so the figures stand on a calm ground
    let placed = 0;
    for (let i = 0; i < N * 3 && placed < N; i++) { const x = MEADOW.x0 + 0.6 + R() * (MEADOW.x1 - MEADOW.x0 - 1.2), z = MEADOW.z0 + 0.4 + R() * (MEADOW.z1 - MEADOW.z0 - 0.8);
      const clump = 0.5 * (Math.sin(x * 0.9 + 1.3) * Math.sin(z * 1.1 - 0.4)) + 0.5 * hash(Math.floor(x * 1.6), Math.floor(z * 1.6)), dc = Math.hypot(x - ENDCAM[0], z - ENDCAM[2]), near = cl((dc - 1.0) / 4.0);
      if (R() > (0.25 + 0.75 * clump) * (0.15 + 0.85 * near)) continue; const sc = (0.55 + R() * 0.7) * (0.6 + 0.4 * near); const i0 = placed++;
      q.setFromEuler(_e.set((R() - 0.5) * 0.2, R() * TAU, (R() - 0.5) * 0.2)); m4.compose(_p.set(x, 0, z), q, _s.set(sc, sc * (0.7 + R() * 0.6), sc)); tufts.setMatrixAt(i0, m4); tufts.setColorAt(i0, c.setHSL(0.24 + R() * 0.05, 0.45, 0.42 + R() * 0.18)); }
    tufts.count = placed; tufts.receiveShadow = true; tufts.castShadow = false; world.add(tufts);
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 420), FC = ["#f4f1e6", "#f2d14a", "#e88aa0", "#b9a6e8"];
    for (let i = 0; i < 420; i++) { const x = MEADOW.x0 + 0.6 + R() * (MEADOW.x1 - MEADOW.x0 - 1.2), z = MEADOW.z0 + 0.4 + R() * (MEADOW.z1 - MEADOW.z0 - 0.8);
      m4.compose(_p.set(x, 0.09 + R() * 0.06, z), q.identity(), _s.set(1, 0.6, 1)); fl.setMatrixAt(i, m4); fl.setColorAt(i, c.set(FC[i % 4])); }
    world.add(fl); }

  // ------------------------------------------------ U-BOAT CABIN inside the plinth under the inlet + front flap
  const cab = new THREE.Group(); cab.name = "cabin"; world.add(cab);
  { const { x0, x1, y0, y1, z0, z1 } = CABIN, Bk = new Bag(bagMats());
    const ironT = (srgb) => canvasTex(512, 512, (x, W, H) => { const r = P.rng(55); x.fillStyle = srgb ? "#5d6a66" : "#808080"; x.fillRect(0, 0, W, H);   // V3: riveted plates, grime
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = srgb ? `rgba(${r() < 0.5 ? "20,25,25" : "200,210,205"},${0.04 + r() * 0.06})` : `rgba(${r() < 0.5 ? "100,100,100" : "150,150,150"},0.5)`; x.fillStyle = v; x.fillRect(i * W / 4 + 3, j * H / 4 + 3, W / 4 - 6, H / 4 - 6); }
      x.fillStyle = srgb ? "rgba(20,22,22,0.5)" : "rgb(50,50,50)"; for (let i = 0; i <= 4; i++) { x.fillRect(i * W / 4 - 2, 0, 4, H); x.fillRect(0, i * H / 4 - 2, W, 4); }
      x.fillStyle = srgb ? "rgba(190,200,195,0.6)" : "rgb(220,220,220)"; for (let i = 0; i <= 4; i++) for (let k = 0; k < 16; k++) { x.beginPath(); x.arc(i * W / 4 + 8, k * H / 16 + 8, 2.4, 0, TAU); x.fill(); x.beginPath(); x.arc(k * W / 16 + 8, i * H / 4 + 8, 2.4, 0, TAU); x.fill(); }
      if (srgb) for (let i = 0; i < 40; i++) { const px = r() * W, g = x.createLinearGradient(0, r() * H * 0.5, 0, H); g.addColorStop(0, "rgba(90,60,30,0)"); g.addColorStop(1, "rgba(90,60,30,0.18)"); x.fillStyle = g; x.fillRect(px, 0, 2 + r() * 5, H); } }, { rep: [3, 1], srgb });
    const ironM = new THREE.MeshStandardMaterial({ map: ironT(true), bumpMap: ironT(false), bumpScale: 1.2, roughness: 0.55, metalness: 0.4, side: THREE.BackSide });
    const room = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), ironM); room.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); cab.add(room);
    for (let i = 0; i < 7; i++) Bk.rod("metal", [x0 + 0.3, y0 + 0.8 + i * 0.45, z0 + 0.25], [x1 - 0.3, y0 + 0.8 + i * 0.45, z0 + 0.25], 0.05, i % 3 ? "#6e5a3e" : "#7a2e22", 6);   // pipes on the back wall
    for (let i = 0; i < 5; i++) { const x = x0 + 1.3 + i * 2.8; Bk.cyl("brass", 0.42, 0.42, 0.08, 18, x, y1 - 1.1, z0 + 0.32, "#d9a948", PI / 2); Bk.cyl("paint", 0.34, 0.34, 0.02, 18, x, y1 - 1.1, z0 + 0.37, "#f2ecd8", PI / 2); }
    for (let i = 0; i < 9; i++) Bk.rod("metal", [x0 + 0.6 + i * 1.6, y0, z0 + 0.1], [x0 + 0.6 + i * 1.6, y1, z0 + 0.1], 0.08, "#4a524e", 6);   // ribs
    Bk.box("matte", 3.2, 0.9, 1.4, x0 + 2.2, y0 + 0.45, z0 + 1.6, "#5a4a38");                                      // chart table
    Bk.box("lit", 0.5, 0.3, 0.3, 4.6, y1 - 0.4, 33.5, "#ffc46a");                                                  // lamp
    // periscope tube through the ceiling, up through the water to the head above the inlet
    Bk.rod("metal", [UBOAT.x, y0 + 1.2, UBOAT.z], [UBOAT.x, UBOAT.headY, UBOAT.z], 0.16, "#3a3f45", 12);
    Bk.box("metal", 0.5, 0.42, 0.5, UBOAT.x + 0.28, y0 + 1.66, UBOAT.z, "#3a3f45"); Bk.box("matte", 0.14, 0.2, 0.26, UBOAT.x + 0.58, y0 + 1.68, UBOAT.z, "#151515");   // eyepiece toward the captain (+x)
    for (const s of [-1, 1]) Bk.rod("metal", [UBOAT.x + 0.28, y0 + 1.38, UBOAT.z + s * 0.25], [UBOAT.x + 0.28, y0 + 1.38, UBOAT.z + s * 0.72], 0.06, "#2a2a2e", 6);   // handles
    Bk.box("metal", 0.36, 0.3, 0.4, UBOAT.x, UBOAT.headY + 0.1, UBOAT.z, "#3a3f45"); Bk.box("glass", 0.24, 0.16, 0.02, UBOAT.x, UBOAT.headY + 0.12, UBOAT.z - 0.21, "#9cc3d8");
    Bk.cyl("metal", 0.12, 0.16, 1.0, 10, UBOAT.x + 1.25, y0 + 0.5, UBOAT.z + 0.85, "#3a3f45"); Bk.cyl("paint", 0.11, 0.11, 0.1, 14, UBOAT.x + 1.25, y0 + 1.05, UBOAT.z + 0.85, "#c8282e");   // fire button
    Bk.build(cab);
    { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d"), g = x.createRadialGradient(128, 150, 10, 128, 140, 150);   // V7: ceiling darkened locally (slate blue cabin, amber light only low)
      x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256); g.addColorStop(0, "rgb(225,225,225)"); g.addColorStop(0.6, "rgb(185,185,185)"); g.addColorStop(1, "rgb(70,70,70)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);   /* alphaMap reads the grey value */
      const t = new THREE.CanvasTexture(cv), sh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.1, z1 - z0 - 0.1), new THREE.MeshBasicMaterial({ color: "#0a0e14", alphaMap: t, transparent: true, depthWrite: false, fog: false }));
      sh.rotation.x = Math.PI / 2; sh.position.set((x0 + x1) / 2, y1 - 0.03, (z0 + z1) / 2); sh.renderOrder = 1; cab.add(sh); }
    const lampL = new THREE.PointLight("#ffc46a", 6, 12, 2); lampL.position.set(3.5, y1 - 0.8, 34); cab.add(lampL); cab.userData.lamp = lampL;
    const sideL = new THREE.PointLight("#ffb060", 3.2, 4.5, 2); sideL.position.set(UBOAT.x - 0.9, y0 + 2.1, UBOAT.z + 1.6); cab.add(sideL);   // V3: warm side light on the captain's face
    // cross-section edge: dark wood frame around the opening + resin water slab above the cabin ceiling
    const resin = new THREE.Mesh(new THREE.BoxGeometry(SEA.inlet[1] - SEA.inlet[0], SEA.y - SEA.bed, 0.06), new THREE.MeshPhysicalMaterial({ color: "#2f7d96", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.78 }));
    resin.position.set(0, (SEA.y + SEA.bed) / 2, BOARD.z1 + 0.03); world.add(resin); }
  // plinth front (z = BOARD.z1) with the flap opening; flap hinged at the bottom edge
  const strM = new THREE.MeshStandardMaterial({ map: strataTex([3, 1]), roughness: 0.9 });
  { const Z = BOARD.z1 + 0.05, ty = BOARD.tableY, yb = SEA.bed;
    const face = (x0, x1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.1), strM); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, Z); m.receiveShadow = true; world.add(m); };
    face(BOARD.x0, FLAP.x0, ty, yb); face(FLAP.x1, BOARD.x1, ty, yb); face(FLAP.x0, FLAP.x1, ty, FLAP.y0); face(FLAP.x0, FLAP.x1, FLAP.y1, yb);
    for (const [x0, x1] of [[BOARD.x0, SEA.inlet[0]], [SEA.inlet[1], BOARD.x1]]) face(x0, x1, yb, 0); }
  const flap = new THREE.Group(); flap.position.set(0, FLAP.y0, FLAP.z); world.add(flap);
  { const w = FLAP.x1 - FLAP.x0, h = FLAP.y1 - FLAP.y0, Bf = new Bag(bagMats());
    const pnl = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), strM); pnl.position.set(0, h / 2, 0.11); flap.add(pnl);
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) Bf.box("brass", 0.5, 0.12, 0.16, x, 0.06, 0.23, "#d9a948");
    Bf.box("brass", 0.8, 0.16, 0.12, 0, h - 0.35, 0.26, "#d9a948"); Bf.build(flap); P.shadowAll(flap); }

  // ------------------------------------------------ torpedo wake (white foam streak) + gulls
  // V4: broken foam trail (two bubble lines that spread behind the nose, see-through middle) instead of a solid white band
  const wakeM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(1024, 128, (x, W, H) => { const r = P.rng(3);
    for (let i = 0; i < 1400; i++) { const u = Math.pow(r(), 0.6), px = u * W, sp = (0.12 + 0.36 * (1 - u)) * H, side = r() < 0.5 ? -1 : 1, edge = r() < 0.75;
      const py = H / 2 + side * (edge ? sp * (0.75 + 0.35 * r()) : sp * r() * 0.8); const a = (0.1 + 0.5 * u) * (edge ? 1 : 0.45) * (0.4 + 0.6 * r());
      x.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.beginPath(); x.ellipse(px, py, 2 + r() * (4 + 10 * u), 1 + r() * (2 + 3 * u), 0, 0, TAU); x.fill(); } }) });
  const tWake = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.1), wakeM); tWake.rotation.x = -PI / 2; tWake.visible = false; world.add(tWake);
  // V3 slow motion: a visible torpedo (half surfaced, readable at phone size) + spray drops that hang in the sun (scene time)
  const torp = new THREE.Group(); torp.visible = false; world.add(torp);
  { const tm = new THREE.MeshStandardMaterial({ color: "#3b4148", roughness: 0.35, metalness: 0.6 }); if (env) { tm.envMap = env; tm.envMapIntensity = 0.9; }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.0, 16), tm); body.rotation.x = PI / 2; torp.add(body);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, TAU, 0, PI / 2), tm); nose.rotation.x = -PI / 2; nose.position.z = -1.0; torp.add(nose);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.12, 16), new THREE.MeshStandardMaterial({ color: "#c8282e", roughness: 0.5 })); band.rotation.x = PI / 2; band.position.z = -0.55; torp.add(band);
    const prop = new THREE.Group(); prop.position.z = 1.08; torp.add(prop); torp.userData.prop = prop;
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(P.rbox(0.05, 0.3, 0.02, 0.01), new THREE.MeshStandardMaterial({ color: "#b08a3a", roughness: 0.3, metalness: 0.8 })); b.rotation.z = i * PI / 2; b.position.set(Math.sin(i * PI / 2) * 0.12, Math.cos(i * PI / 2) * 0.12, 0); prop.add(b); }
    const bow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 160, (x, W, H) => { const r = P.rng(8); x.fillStyle = "rgba(255,255,255,0.9)";
      for (let i = 0; i < 140; i++) { const v = r(), sx = (r() - 0.5) * W * v * 0.95; x.globalAlpha = 0.35 + 0.6 * (1 - v); x.beginPath(); x.ellipse(W / 2 + sx, v * H, 3 + r() * 6, 2 + r() * 4, 0, 0, TAU); x.fill(); } }) }));
    bow.rotation.x = -PI / 2; bow.position.set(0, 0.16, -0.55); torp.add(bow); P.shadowAll(torp); bow.castShadow = false; }
  const NDROP = 110, dropM = new THREE.MeshPhysicalMaterial({ color: "#cfe9f3", roughness: 0.02, metalness: 0.0, transmission: 0.0, clearcoat: 1, emissive: "#5aa6c8", emissiveIntensity: 0.12, transparent: true, opacity: 0.45, depthWrite: false });   // V4: glassy, catch the sun
  if (env) { dropM.envMap = env; dropM.envMapIntensity = 1.6; }
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dropM, NDROP); drops.visible = false; drops.frustumCulled = false; world.add(drops);
  const DR = (() => { const r = P.rng(1001); return Array.from({ length: NDROP }, () => ({ u: r(), side: r() < 0.5 ? -1 : 1, vy: 0.6 + r() * r() * 4.8, vs: 0.2 + r() * 2.2, vz: (r() - 0.6) * 2.4, y0: r() * 0.2, sz: 0.006 + r() * r() * r() * 0.034 })); })();
  const gulls = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#f4f2ee", roughness: 0.7, side: THREE.DoubleSide });
    const wg = new THREE.PlaneGeometry(0.7, 0.18); wg.translate(0.35, 0, 0); for (const s of [-1, 1]) { const w = new THREE.Mesh(wg, m); w.scale.x = s; g.add(w); g.userData[s] = w; } world.add(g); gulls.push(g); }

  B.build(world);
  // ------------------------------------------------ the miniature: tabletop skirts (front skirt replaced by our plinth front) + outdoor garden
  const resin = [{ axis: "x", at: BOARD.x0, from: SEA.z0, to: SEA.z1, y0: SEA.bed, y1: SEA.y }, { axis: "x", at: BOARD.x1, from: SEA.z0, to: SEA.z1, y0: SEA.bed, y1: SEA.y }];
  const TTop = buildTabletop(scene, { clipRoot: null, heightAt, bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin, outdoor: true, pencil: null, pots: [] });
  TTop.group.traverse((o) => { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb.min.z > BOARD.z1 - 0.2 && bb.max.z < BOARD.z1 + 0.2 && bb.max.x - bb.min.x > 10) o.visible = false; });
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });
  // golden rim on top of the board edge (bridges the inlet at the front)
  { const rimG = new THREE.Group(); world.add(rimG); const y = 0.21, t = 0.55, h = 0.42;
    for (const [w, d, x, z] of [[BOARD.x1 - BOARD.x0 + t, t, 0, BOARD.z1], [BOARD.x1 - BOARD.x0 + t, t, 0, BOARD.z0], [t, BOARD.z1 - BOARD.z0, BOARD.x0, (BOARD.z0 + BOARD.z1) / 2], [t, BOARD.z1 - BOARD.z0, BOARD.x1, (BOARD.z0 + BOARD.z1) / 2]]) {
      const m = new THREE.Mesh(P.rbox(w, h, d, 0.12), goldM); m.position.set(x, y, z); m.castShadow = true; rimG.add(m); } }

  // V6 hook: two thick drips leave the fresh zig paint where the brush is at the tug (f 26) and at the jerk (f 31); they run and stay
  const ZI = FIELDS.findIndex((F) => F.id === "zig");
  const DRIPS = [[0.545, 0.6, 0.13, 26, 50], [0.59, 0.355, 0.17, 31, 60]].map((d) => [...d, FIELDS[ZI].col]);   // V6: under two tooth tips -> dark runs over the white field (shaken loose by the tug at 0.9 / 1.0 s), they stay
  // =====================================================================================================================
  // UPDATE (pure function of the story frame f)
  const _v = V();
  const update = (f, t = f / 30) => {
    water.userData.U.uT.value = t; water.userData.U.uBrk.value = 1.8 * ramp(f, 816, 826) * (1 - ramp(f, 828, 829));   // V6: the reflection breaks up just before the cut to the zebras
    const sp = shipPose(f); ship.group.position.set(sp.x, SEA.y + 0.02 * Math.sin(t * 1.1), sp.z); ship.group.rotation.set(0.006 * Math.sin(t * 0.9), sp.yaw, 0.008 * Math.sin(t * 0.7));
    water.userData.U.uShip.value.set(sp.x - SHIP.L * 0.5, sp.z, sp.sail, 0); water.userData.U.uHull.value.set(sp.x, sp.z, SHIP.L * 0.5 - 0.4, SHIP.B * 0.5 - 0.15); water.userData.U.uTorp.value.z = 0;
    ship.update(t, 1);
    mask.draw(FIELDS.map((F) => fieldK(F, f)), FIELDS.map((F) => fieldK(F, f) > 0 ? 1 - ramp(f, F.win[1] + 40, F.win[1] + 160) : 0),
      { ages: [5, 10, 15, 20, 26].map((a) => ({ a, k: FIELDS.map((F) => fieldK(F, f - a)) })), drips: DRIPS.map(([u, v, len, f0, f1, col]) => [u, v, len, f < f0 ? 0 : 1 - Math.pow(1 - cl((f - f0) / (f1 - f0)), 2.2), col]),
        clean: f >= RAG.rub0 && f < RAG.rub0 + 400 ? [0.575, 0.37, 0.011, 0.08, ramp(f, RAG.rub0 + 3, RAG.rub1), ramp(f, RAG.stroke - 1, RAG.stroke + 5), ramp(f - 9, RAG.stroke - 1, RAG.stroke + 5)] : null });
    mmask.draw(MODEL_WIN.map(([a, b]) => ramp(f, a, b)), null, { ages: [5, 10, 15, 20, 26].map((a) => ({ a, k: MODEL_WIN.map(([a0, b0]) => ramp(f - a, a0, b0)) })) });   /* V7: same drying bands in miniature (15 s) */   /* V6 Review: the fresh diagonal rim is wet-glossy (catches the sun), dry once she checks */
    disc.rotation.y = -spinAngle(f);
    { const g = disc.userData.glint, w = spinAngle(f + 1) - spinAngle(f - 1); g.material.opacity = cl(0.35 + 2.2 * Math.abs(w), 0, 1); g.scale.setScalar(0.16 + 0.5 * Math.min(0.12, Math.abs(w))); }   // brighter + bigger while it runs
    scope.visible = f >= K.then + 1 && f < K.imagine + 10;   // V6: hidden in the spin shot (it stood in the foreground at 18 s)
    { const pu = ramp(f, K.then + 14, K.then + 22); scope.position.z = SCOPE.z + 0.06 * pu; scope.rotation.y = 0.05 * pu; }   // V6: the Malerin pushes the eyepiece the last bit toward Wilkinson
    crane.rotation.y = 0.5 * Math.sin(t * 0.15);
    raft.visible = f < RINGCUT;
    // fleet: visible only in the sinking shot; ship i tips + sinks, the eighth only tilts
    fleetG.visible = f >= K.german - 6 && f < K.norman + 2;
    fleet.forEach((g, i) => { const s = SINK[i], k = i < 7 ? ramp(f, s, s + 16) : 0.35 * ramp(f, s, s + 20); g.position.y = SEA.y - 1.8 * (i < 7 ? ramp(f, s + 4, s + 18) : 0) + 0.03 * Math.sin(t * 1.4 + i);
      g.rotation.set(0.25 * k, g.userData.ry, (i % 2 ? 1 : -1) * 0.9 * k); });
    // enemy periscope: vorbote (passes in front of the raft) + rises in front of the fleet
    { let on = false; if (f >= K.never - 2 && f < K.german) { const u = ramp(f, K.never - 2, K.german); peri.position.set(-12 + 22 * u, SEA.y - 0.2, 6.2); peri.rotation.y = 0; on = true; }
      else if (f >= K.german && f < K.norman) { const u = ramp(f, K.german - 2, K.german + 16); peri.position.set(4.6, SEA.y - 1.6 + 1.6 * u, 20.5); peri.rotation.y = PI / 2 + 0.4 * Math.sin(t * 1.2); on = true; }
      peri.visible = on; peri.userData.wake.visible = f < K.german; }
    // zebras: V3 choreography (zebAt): bent-ear zebra gallops past the lens, the herd overtakes, a flank fills the frame (match cut)
    { const on = f >= ZEB.a && f < ZEB.b + 2;
      zebras.forEach((z, i) => { const q = zebAt(i, f); z.g.visible = on; if (!on) return; z.g.position.set(q.x, 0, q.z); z.g.rotation.y = q.dir > 0 ? 0.05 * Math.sin(t * 0.9 + i) : PI; z.gallop(t, i * 1.7, q.k, q.hz); }); }
    // cabin + flap
    flap.rotation.x = 1.62 * FLAPK(f); cab.visible = FLAPK(f) > 0.001 || (f >= K.imagine && f < END);
    // V4 torpedo + wake + spray (f = scene frame): track from the layout (torpZ), just aft of the stern, passes under the crew
    { const f0 = sceneF(SLOW.ship - 1), on = f >= f0 && f < sceneF(SLOW.end - 1) + 0.01, sp = shipPose(f), tx = sp.x - SHIP.L / 2 + TORP.dx, hz = torpZ(f);
      torp.visible = on && hz > LANE_Z - 18; tWake.visible = on; drops.visible = on; if (torp.visible) water.userData.U.uTorp.value.set(tx, hz - 0.15, 1, 0);
      if (on) { torp.position.set(tx, SEA.y - 0.05 + 0.03 * Math.sin(f * 0.9), hz); torp.userData.prop.rotation.z = f * 1.7;
        tWake.position.set(tx, SEA.y + 0.05, hz + 8); tWake.rotation.z = PI / 2; tWake.material.opacity = 1;
        const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
        DR.forEach((d, i) => { const zb = TORP.zc + 7 - d.u * 13, fb = TORP.tc + (TORP.zc - zb) / TORP.v, a = (f - fb) / 30;   // born where the nose cuts the water
          let y = SEA.y + 0.06 + d.y0 + d.vy * a - 4.9 * a * a; const sc = a > 0 && y > SEA.y ? d.sz * (1 - cl((a - 0.7) / 0.4)) : 0;
          if (sc <= 0) y = -50; const vy = d.vy - 9.8 * a, st = 1 + 0.6 * cl(Math.abs(vy) / 4);   // stretched along the flight
          m4.compose(_v.set(tx + d.side * (0.16 + d.vs * a), y, zb + d.vz * a), q, new THREE.Vector3(sc / Math.sqrt(st), sc * st, sc / Math.sqrt(st))); drops.setMatrixAt(i, m4); });
        drops.instanceMatrix.needsUpdate = true; } }
    gulls.forEach((g, i) => { const a = t * (0.35 + i * 0.05) + i * 1.7, r = 9 + i * 3; g.position.set(-6 + i * 5 + Math.cos(a) * r, 11 + i * 1.2 + Math.sin(t * 0.8 + i), -14 + Math.sin(a) * r * 0.5); g.rotation.y = -a;
      const fl = 0.5 * Math.sin(t * 7 + i * 2); g.userData[1].rotation.z = fl; g.userData[-1].rotation.z = -fl; });
  };
  update(0, 0);
  console.log("[dazzleworld] build ms", Math.round(performance.now() - t0));
  return { world, water, heightAt, od: OD, tt: TTop, ship, model, mask, mmask, raft, studio, disc, scope, note, card, blinds, zebras, cab, flap, tWake, torp, drops, peri, fleet, update };
}
