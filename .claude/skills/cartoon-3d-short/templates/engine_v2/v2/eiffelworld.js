// eiffelworld.js - the WORLD / SET of "Why The Eiffel Tower Grows In Summer": Paris in miniature as an outdoor diorama on a
// wooden garden table (golden rim, sand drawer in the plinth front, measuring mast + lupe, demo frame, jar + kettle on the
// table). Obeys stories/eiffel_layout.js (BOARD, SEINE, QUAY, BRIDGE, LAWN, HOUSES, TOWER footprint, MAST, LUPE, NOTCH_Y,
// SPOT, DRAWER, JAR + the timelines). The TOWER itself is NOT built here (eiffeltower.js) - its footprint stays free.
//   const W = buildEiffelWorld(scene, look, { renderer, w, h });   // once, in story.build
//   W.update(f, t, camera)       // every frame, f = VOICE frame: drives drawer/lever/plotter, demo bar, lupe dial, jar lid,
//                                //   kettle, boat, smoke, tree sway, water. Pure function of f (no history).
//   W.od.update(f, cam, lookDist, nearMax) / W.od.fitShadow(look, radius)   (story, like copper_world.js)
//   W.water  (mesh at SEINE.y - story attaches PlanarReflection),  W.heightAt(x, z)  walkable surface height
//   W.lupe.set({x, y[, trail]}), W.lupe.group, W.lupe.center()      W.drawer.set(open, u), .center(), .lever()
//   W.demo.set(k), .rivet()      W.jar.set({lidAngle, hop, glint, heat, grow}), .lidPos()      W.kettle.set({tilt, water, steam}), .crank() (= hand-crank grip next to the lid), .crankHub(), .spoutTip();  export LID_TOP
// Snow: snowifyTree(world) is applied (water + lupe dial excluded); the story drives SNOW.value (snow.js).
import * as THREE from "three";
import * as P from "./props.js";
import { lampStandard } from "./city.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { studioEnv } from "./reflect.js";
import { snowifyTree } from "./snow.js";
import { BOARD, SEINE, QUAY, BRIDGE, LAWN, HOUSES, TOWER, towerHalfW, MAST, LUPE, NOTCH_Y, SPOT, DRAWER, JAR, K,
  pathN, drawerOpen, drawU, gustK, waterK, lidTurn, rivetK, tipN, PLOP, GLINT, ramp } from "./stories/eiffel_layout.js";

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

// ------------------------------------------------------------------ layout derived here (world-internal, not contract)
const TRAY = { pad: 1.7, top: -3.6, front: BOARD.z1 + 1.7 };          // wooden plinth tray: face 1.7 outside the board
const RIM = { y0: -0.55, y1: 0.42, inner: 0.8, outer: 0.45 };         // golden rim: from 0.8 inside the board edge to 0.45 out
const BED_Y = -2.4;                                                    // Seine bed
const RAMP = { a0: 19.4, a1: 22.4, b0: 32.6, b1: 35.6 };               // bridge ramps (lawn side / quay side)
const ROWX = [[-44.6, -25.2], [-22.8, -3.0], [3.0, 22.8], [25.2, 44.6]];  // house row spans (gap x -3..3, cross streets at |x|~24)
const DR = { hTop: DRAWER.y, hBot: -9.4, inX: 7.5, back: -12.6, front: -0.5, sandY: -5.4, S: 7.0 };   // drawer (local, front face z = 0)
DR.zc = -DRAWER.openZ / 2 - 0.25;                                     // centre of the visible sand when fully open
const KET = { yp: 13.8, crankRatio: 5, handRatio: 15 };
// jar lid = a walkable flat disc (the helper stands on it 543-675); hand crank post on the helper side of the jar
const LID_FLAT = 0.08;                                                // flat lid top sits LID_FLAT above the skirt top
export const LID_TOP = BOARD.tableY + 0.5 + (JAR.H - 1.55 + 0.62) + JAR.lidH + LID_FLAT;   // world y of the flat lid top
const CORK_R = 5.4, CORK_TOP = BOARD.tableY + 0.5;                              // kettle pivot height above the table; crank turns 5x the tilt

/** walkable surface height (board ground 0, quay 0, bridge deck + ramps, Seine water, garden table outside the board) */
export function heightAt(x, z) {
  if (x < BOARD.x0 || x > BOARD.x1 || z < BOARD.z0 || z > BOARD.z1) {
    const r = Math.hypot(x - SPOT.coaster[0], z - SPOT.coaster[1]);
    return r <= JAR.lidR ? LID_TOP : r <= CORK_R ? CORK_TOP : BOARD.tableY;
  }
  if (x >= BRIDGE.x0 && x <= BRIDGE.x1) {
    if (z >= RAMP.a0 && z < RAMP.a1) return BRIDGE.deckY * (z - RAMP.a0) / (RAMP.a1 - RAMP.a0);
    if (z >= RAMP.a1 && z <= RAMP.b0) return BRIDGE.deckY;
    if (z > RAMP.b0 && z <= RAMP.b1) return BRIDGE.deckY * (RAMP.b1 - z) / (RAMP.b1 - RAMP.b0);
  }
  if (z > SEINE.z0 && z < SEINE.z1) return SEINE.y;
  return 0;
}

// =====================================================================================================================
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
function ashlarTex(rep) {   // 2 x 1 units of cream limestone courses (blocks 0.5 x 0.25)
  return canvasTex(512, 256, (x, W, H) => { const r = P.rng(41); x.fillStyle = "#d9cfb9"; x.fillRect(0, 0, W, H);
    const bw = 64, bh = 32; for (let row = 0; row < H / bh; row++) { const off = (row % 2) * bw / 2; for (let c = -1; c < W / bw + 1; c++) { const k = 0.9 + r() * 0.16, cc = Math.round(217 * k), cg = Math.round(207 * k), cb = Math.round(185 * k);
      x.fillStyle = `rgb(${cc},${cg},${cb})`; x.fillRect(c * bw + off + 2, row * bh + 2, bw - 4, bh - 4); } }
    x.fillStyle = "rgba(90,80,60,0.25)"; for (let i = 0; i < 900; i++) x.fillRect(r() * W, r() * H, 1 + r() * 2, 1);
  }, { rep });
}
function strataTex(rep) {
  return canvasTex(64, 256, (x, W, H) => { const bands = [["#c9a95a", 0.1], ["#8a6a48", 0.16], ["#b49270", 0.12], ["#6e5038", 0.2], ["#c8b08a", 0.14], ["#5c4632", 0.28]];
    let y = 0; for (const [c, h] of bands) { x.fillStyle = c; x.fillRect(0, y, W, h * H + 1); y += h * H; }
    const r = P.rng(9); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "30,20,10" : "230,210,180"},${0.15 + r() * 0.2})`; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); } }, { rep });
}
function signTex(text, w, h, { bg = "#d8b058", fg = "#3a2410", font = "bold 60px Georgia, serif" } = {}) {
  return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(60,36,10,0.7)"; x.lineWidth = 6; x.strokeRect(8, 8, W - 16, H - 16);
    x.font = font; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "rgba(255,240,200,0.55)"; x.fillText(text, W / 2 + 1.5, H / 2 + 2.5); x.fillStyle = fg; x.fillText(text, W / 2, H / 2); });
}

// =====================================================================================================================
// GROUND (shader zones: crisp edges, no big vertex grid)
const GROUND_GLSL = `
varying vec3 vGW;
float gH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float gN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gH(i), gH(i+vec2(1,0)), f.x), mix(gH(i+vec2(0,1)), gH(i+vec2(1,1)), f.x), f.y); }
float rrect(vec2 p, vec2 c, vec2 h, float r){ vec2 d = abs(p - c) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
vec3 slabs(vec2 p, vec2 sz, vec3 base, float jw){ vec2 q = p / sz; float row = floor(q.y); q.x += gH(vec2(row, 1.)) * 0.7 + row * 0.5;
  vec2 f = fract(q), id = floor(q); vec2 dd = min(f, 1. - f) * sz; float jd = min(dd.x, dd.y); float joint = 1. - smoothstep(jw * 0.4, jw, jd);
  return base * (0.9 + 0.16 * gH(id)) * (1. - 0.38 * joint); }
vec3 gravel(vec2 p, vec3 base){ float s = gH(floor(p * 28.)) ; float s2 = gH(floor(p * 61.) + 3.); return base * (0.86 + 0.18 * s) * (s2 > 0.93 ? 0.78 : 1.) * (s2 < 0.05 ? 1.12 : 1.); }
vec3 groundCol(vec2 p){
  float n = gN(p * 1.7) * 0.5 + gN(p * 6.0) * 0.3 + gN(p * 0.45) * 0.2;
  float ax = abs(p.x);
  // lawn (Champ-de-Mars parterres): mowing stripes + fine blade noise
  vec3 c = mix(${lin("#5f9a3c")}, ${lin("#7cae4c")}, n);
  c *= mod(floor((p.x + 0.9) / 1.8), 2.0) < 0.5 ? 1.0 : 0.92;
  c *= 0.9 + 0.2 * gH(floor(p * vec2(40., 14.)));
  if (p.y > 32.0) c = slabs(p, vec2(1.15, 0.72), ${lin("#d5ccb8")}, 0.03);                                     // quay promenade
  else if (p.y > 21.3) c = slabs(p, vec2(0.8, 0.55), ${lin("#cfc6b1")}, 0.025);                                // quai on the tower side
  else if (p.y < -11.25) {                                                                                     // city blocks
    float z = p.y; bool gapX = ax < 3.0 || abs(ax - 24.0) < 1.2;
    bool walk = (z > -12.9) || (z > -17.9 && z < -17.0) || (z > -22.0 && z < -21.1) || (z > -28.9 && z < -28.0) || (gapX && (ax < 3.0 ? ax > 2.1 : abs(ax - 24.0) > 0.4));
    if (z < -30.6 && !(ax < 3.0)) c = mix(${lin("#5f9a3c")}, ${lin("#7cae4c")}, n) * (0.9 + 0.2 * gH(floor(p * vec2(40., 14.))));   // little park at the back
    else if (walk) c = slabs(p, vec2(0.6, 0.45), ${lin("#c9c2b2")}, 0.02);
    else c = slabs(p, vec2(0.26, 0.2), ${lin("#8d8a83")}, 0.025);                                             // setts
  }
  else if (ax < BX && p.y > 8.0) c = gravel(p, ${lin("#d9c9a0")});                                             // central avenue
  else if (p.y > 12.0 && p.y < 19.0) c = gravel(p, ${lin("#d6c59c")});                                         // the allee (walkers)
  else if (rrect(p, vec2(0., -1.5), vec2(13.2, 10.0), 3.0) < 0.) {                                             // sandy esplanade around the tower
    c = mix(${lin("#e3cf9c")}, ${lin("#d4bd88")}, gN(p * 0.9)) * (0.92 + 0.12 * gH(floor(p * 34.)));
    float rr = rrect(p, vec2(0., -1.5), vec2(13.2, 10.0), 3.0); c *= 1.0 - 0.12 * smoothstep(-0.35, 0.0, rr);   // darker kerb line
  }
  return c;
}`.replace(/BX/g, (BRIDGE.x1).toFixed(2));
function groundMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, color: "#ffffff" });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + GROUND_GLSL).replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= groundCol(vGW.xz);");
  };
  m.customProgramCacheKey = () => "efGround"; return m;
}

// =====================================================================================================================
// WATER (Seine): opaque, gentle vertex waves (copper pattern); the story adds the planar reflection to W.water.material
function buildWater() {
  const L = BOARD.x1 - BOARD.x0, D = SEINE.z1 - SEINE.z0, nx = 180, nz = 24;
  const g = new THREE.PlaneGeometry(L, D, nx, nz); g.rotateX(-PI / 2); g.translate((BOARD.x0 + BOARD.x1) / 2, 0, (SEINE.z0 + SEINE.z1) / 2);
  const p = g.attributes.position, col = [], cM = new THREE.Color("#3f7a78"), cE = new THREE.Color("#2c5a5c"), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), e = 1 - cl(Math.min(z - SEINE.z0, SEINE.z1 - z) / 1.6); t.copy(cM).lerp(cE, e * 0.8); t.multiplyScalar(0.94 + 0.1 * hash(Math.floor(p.getX(i) * 0.3), Math.floor(z))); col.push(t.r, t.g, t.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const U = { uT: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.05, envMapIntensity: 1.0 });
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    const W = `uniform float uT; float wv(vec2 p){ return 0.022*sin(p.x*1.1 + uT*1.3) + 0.016*sin(p.y*1.7 - uT*1.6 + p.x*0.5) + 0.01*sin((p.x + p.y)*2.9 + uT*2.4) + 0.006*sin(p.x*5.1 - p.y*3.7 - uT*3.1); }`;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + W)
      .replace("#include <beginnormal_vertex>", `vec2 wp0 = position.xz; float h0 = wv(wp0); vec3 objectNormal = normalize(vec3(-(wv(wp0 + vec2(0.1, 0.0)) - h0) / 0.1, 1.0, -(wv(wp0 + vec2(0.0, 0.1)) - h0) / 0.1));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1.0, 0.0, 0.0);
      #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, position.y + wv(position.xz), position.z);");
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.1;"); };
  mat.customProgramCacheKey = () => "efWater";
  const m = new THREE.Mesh(g, mat); m.position.y = SEINE.y; m.receiveShadow = true; m.castShadow = false; m.name = "water"; m.userData.noSnow = true;
  m.userData.update = (t) => { U.uT.value = t; }; m.userData.U = U;
  return m;
}

// =====================================================================================================================
// TREES (instanced, low-poly blob crowns, sway in the vertex shader)
function blobGeo(seed) {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, R = P.rng(seed), ph = [R() * 6, R() * 6, R() * 6], v = V(), col = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 1 + 0.14 * Math.sin(n.x * 5 + ph[0]) * Math.sin(n.y * 4 + ph[1]) + 0.09 * Math.sin(n.z * 8 + ph[2]);
    v.multiplyScalar(d); v.y *= 0.88; p.setXYZ(i, v.x, v.y, v.z); const k = 0.6 + 0.4 * cl(n.y * 0.5 + 0.5); col.push(k, k, k); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function buildTrees(parent, list, TU) {
  const protos = [0, 1, 2].map((k) => blobGeo(31 + k * 7));
  const crownM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true });
  crownM.onBeforeCompile = (s) => { s.uniforms.uT = TU.uT; s.uniforms.uSway = TU.uSway;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT; uniform float uSway;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 ip = instanceMatrix[3].xyz;
#else
 vec3 ip = vec3(0.0);
#endif
 float sw = sin(uT * 1.4 + ip.x * 0.37 + ip.z * 0.23) + 0.5 * sin(uT * 2.3 + ip.x * 0.11);
 float hk = max(0.0, position.y + 1.1);
 transformed.x += sw * uSway * 0.045 * hk; transformed.z += cos(uT * 1.1 + ip.z * 0.3) * uSway * 0.022 * hk;`); };
  crownM.customProgramCacheKey = () => "efCrown";
  const trunkM = new THREE.MeshStandardMaterial({ color: "#6b5038", roughness: 0.9 });
  const ims = protos.map((g) => new THREE.InstancedMesh(g, crownM, list.length)), cnt = [0, 0, 0];
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.11, 1, 7), trunkM, list.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), R = P.rng(77), cols = ["#5a9a3e", "#4f8c38", "#6aa648", "#5f9440"];
  list.forEach(([x, z, s, y0 = 0], i) => { const k = i % 3, th = 0.9 * s, cr = 0.85 * s;
    q.setFromEuler(_e.set(0, R() * 6.3, 0)); m4.compose(_p.set(x, y0 + th + cr * 0.55, z), q, _s.set(cr, cr * (0.95 + R() * 0.2), cr)); ims[k].setMatrixAt(cnt[k], m4);
    ims[k].setColorAt(cnt[k], P.tint(cols[Math.floor(R() * cols.length)], R, 0.1)); cnt[k]++;
    m4.compose(_p.set(x, y0 + th * 0.62, z), _q.identity(), _s.set(s, th * 1.25, s)); trunk.setMatrixAt(i, m4); });
  ims.forEach((im, k) => { im.count = cnt[k]; im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; parent.add(im); });
  trunk.castShadow = true; trunk.receiveShadow = true; parent.add(trunk);
  return { ims, trunk };
}

// =====================================================================================================================
// HAUSSMANN ROWS
function facadeTex() {   // ONE bay (1 window column), full facade height: rusticated shop floor, 4 floors, balconies on 2 + 4, cornice
  return canvasTex(128, 512, (x, W, H) => {
    const r = P.rng(5), Y = (v) => H - v * H;   // v from the bottom
    x.fillStyle = "#f1e6cc"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "120,100,70" : "255,250,235"},${0.05 + r() * 0.08})`; x.fillRect(r() * W, r() * H, 2 + r() * 8, 1 + r() * 2); }
    x.strokeStyle = "rgba(150,130,100,0.25)"; x.lineWidth = 1; for (let v = 0.22; v < 0.92; v += 0.03) { x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke(); }
    // ground floor: rustication + shop front with arch
    x.fillStyle = "#e4d7ba"; x.fillRect(0, Y(0.21), W, 0.21 * H);
    x.strokeStyle = "rgba(110,95,70,0.55)"; x.lineWidth = 2; for (let v = 0.035; v < 0.21; v += 0.035) { x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(W, Y(v)); x.stroke(); }
    x.fillStyle = "#2a3438"; x.beginPath(); x.moveTo(16, Y(0.0)); x.lineTo(16, Y(0.13)); x.quadraticCurveTo(W / 2, Y(0.2), W - 16, Y(0.13)); x.lineTo(W - 16, Y(0)); x.fill();
    x.fillStyle = "#56656a"; x.fillRect(22, Y(0.12), W - 44, 0.06 * H);
    x.fillStyle = "#6b2a22"; x.fillRect(12, Y(0.145), W - 24, 0.012 * H);                       // shop fascia
    x.fillStyle = "#f6eedb"; x.fillRect(0, Y(0.225), W, 0.016 * H);                              // string course
    // floors
    const fl = [[0.24, 0.17, true], [0.41, 0.17, false], [0.58, 0.16, true], [0.74, 0.15, false]];
    for (const [v0, h, balc] of fl) {
      const wx0 = 36, wx1 = W - 36, wy0 = v0 + 0.025, wy1 = v0 + h - 0.03;
      x.fillStyle = "#f8f1e0"; x.fillRect(wx0 - 7, Y(wy1 + 0.012), wx1 - wx0 + 14, (wy1 - wy0 + 0.024) * H);   // stone surround
      const gr = x.createLinearGradient(0, Y(wy1), 0, Y(wy0)); gr.addColorStop(0, "#5d6f80"); gr.addColorStop(0.5, "#34404c"); gr.addColorStop(1, "#28313a");
      x.fillStyle = gr; x.fillRect(wx0, Y(wy1), wx1 - wx0, (wy1 - wy0) * H);
      x.fillStyle = "#f4efe4"; x.fillRect(W / 2 - 2, Y(wy1), 4, (wy1 - wy0) * H); x.fillRect(wx0, Y(wy0 + (wy1 - wy0) * 0.7), wx1 - wx0, 4);
      x.strokeStyle = "#f4efe4"; x.lineWidth = 3; x.strokeRect(wx0, Y(wy1), wx1 - wx0, (wy1 - wy0) * H);
      if (balc) { x.fillStyle = "#cbbd9d"; x.fillRect(0, Y(v0 + 0.012), W, 0.012 * H); x.strokeStyle = "#1d1f22"; x.lineWidth = 2.5;      // wrought iron railing
        const b0 = Y(v0 + 0.012), b1 = Y(v0 + 0.05); x.beginPath(); x.moveTo(0, b1); x.lineTo(W, b1); x.moveTo(0, b0); x.lineTo(W, b0); x.stroke();
        x.lineWidth = 1.6; for (let k = 6; k < W; k += 12) { x.beginPath(); x.moveTo(k, b0); x.lineTo(k, b1); x.stroke(); x.beginPath(); x.arc(k + 6, (b0 + b1) / 2, 3.5, 0, TAU); x.stroke(); } }
      else { x.fillStyle = "#e6d8b8"; x.beginPath(); x.moveTo(wx0 - 10, Y(wy1 + 0.014)); x.lineTo(W / 2, Y(wy1 + 0.032)); x.lineTo(wx1 + 10, Y(wy1 + 0.014)); x.fill(); }   // pediment
    }
    x.fillStyle = "#f8f0dc"; x.fillRect(0, Y(1), W, 0.06 * H); x.fillStyle = "rgba(120,100,70,0.5)"; for (let k = 4; k < W; k += 10) x.fillRect(k, Y(0.955), 5, 0.012 * H);   // cornice + dentils
  }, { rep: [1, 1] });
}
function buildHouses(world, B, R) {
  const pos = [], nor = [], uv = [], col = [], rpos = [], rnor = [], rcol = [], chims = [];
  const quad = (A, Bv, Cv, Dv, n, u0, u1, v0, v1, c, P0 = pos, N0 = nor, U0 = uv, C0 = col) => {
    for (const [p, u, v] of [[A, u0, v0], [Bv, u1, v0], [Cv, u1, v1], [A, u0, v0], [Cv, u1, v1], [Dv, u0, v1]]) { P0.push(p[0], p[1], p[2]); N0.push(n[0], n[1], n[2]); if (U0) U0.push(u, v); C0.push(c.r, c.g, c.b); } };
  const rquad = (A, Bv, Cv, Dv, c) => { const a = V(...A), b = V(...Bv), d = V(...Dv), n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); quad(A, Bv, Cv, Dv, [n.x, n.y, n.z], 0, 1, 0, 1, c, rpos, rnor, null, rcol); };
  const slate = new THREE.Color("#6d7a88"), zinc = new THREE.Color("#9aa4ad"), stoneC = "#efe2c6";
  const rows = [[HOUSES.rowA[0], HOUSES.rowA[1]], [HOUSES.rowB[0], HOUSES.rowB[1]]];
  rows.forEach(([zF, zB], ri) => {
    for (const [sx0, sx1] of ROWX) {
      let x = sx0;
      while (x < sx1 - 0.5) {
        let w = 3.4 + R() * 2.8; if (sx1 - (x + w) < 2.6) w = sx1 - x;
        const x0 = x, x1 = x + w, Hf = 4.1 + R() * 0.7 + (ri ? 0.25 : 0), mh = 1.25 + R() * 0.35, ins = 0.6, d = zF - zB, c = P.tint(stoneC, R, 0.05, 0.03);
        const nb = Math.max(2, Math.round(w / 0.92)), nd = Math.max(2, Math.round(d / 0.92));
        quad([x0, 0, zF], [x1, 0, zF], [x1, Hf, zF], [x0, Hf, zF], [0, 0, 1], 0, nb, 0, 1, c);
        quad([x1, 0, zB], [x0, 0, zB], [x0, Hf, zB], [x1, Hf, zB], [0, 0, -1], 0, nb, 0, 1, c);
        quad([x0, 0, zB], [x0, 0, zF], [x0, Hf, zF], [x0, Hf, zB], [-1, 0, 0], 0, nd, 0, 1, c);
        quad([x1, 0, zF], [x1, 0, zB], [x1, Hf, zB], [x1, Hf, zF], [1, 0, 0], 0, nd, 0, 1, c);
        // cornice + balcony slabs (shadow lines) on the long faces
        B.box("stone", w + 0.22, 0.16, d + 0.22, (x0 + x1) / 2, Hf + 0.02, (zF + zB) / 2, "#f3ead6", 0, 0, 0, 0.04);
        for (const [z, s] of [[zF, 1], [zB, -1]]) for (const [fy, rail] of [[0.58, true], [0.24, true]]) {
          B.box("stone", w - 0.1, 0.05, 0.16, (x0 + x1) / 2, Hf * fy - 0.01, z + s * 0.07, "#e9dfc8", 0, 0, 0, 0.015);
          if (rail) B.box("metal", w - 0.12, 0.1, 0.02, (x0 + x1) / 2, Hf * fy + 0.06, z + s * 0.145, "#1c1e22", 0, 0, 0, 0.005); }
        // mansard: steep slate slopes, zinc flat top
        const y0 = Hf + 0.1, y1 = Hf + mh, o = 0.06, X0 = x0 - o, X1 = x1 + o, ZF = zF + o, ZB = zB - o;
        rquad([X0, y0, ZF], [X1, y0, ZF], [X1 - ins, y1, ZF - ins], [X0 + ins, y1, ZF - ins], slate);
        rquad([X1, y0, ZB], [X0, y0, ZB], [X0 + ins, y1, ZB + ins], [X1 - ins, y1, ZB + ins], slate);
        rquad([X0, y0, ZB], [X0, y0, ZF], [X0 + ins, y1, ZF - ins], [X0 + ins, y1, ZB + ins], slate);
        rquad([X1, y0, ZF], [X1, y0, ZB], [X1 - ins, y1, ZB + ins], [X1 - ins, y1, ZF - ins], slate);
        rquad([X0 + ins, y1, ZF - ins], [X1 - ins, y1, ZF - ins], [X1 - ins, y1, ZB + ins], [X0 + ins, y1, ZB + ins], zinc);
        // dormers on both long slopes (one per bay, skipping the ends)
        for (const [z, s] of [[ZF, 1], [ZB, -1]]) for (let i = 1; i < nb - 1 + (nb <= 3 ? 1 : 0); i++) {
          const xc = x0 + (i + 0.5) * (w / nb); if (xc < x0 + 0.5 || xc > x1 - 0.5) continue;
          const t = 0.18, yd = y0 + t * (y1 - y0), zs = z - s * ins * t;
          B.box("stone", 0.34, 0.5, 0.5, xc, yd + 0.25, zs - s * 0.15, "#ece0c4", 0, 0, 0, 0.03);
          B.box("glass", 0.2, 0.3, 0.03, xc, yd + 0.24, zs + s * 0.105, "#2c3742", 0, 0, 0, 0.01);
          B.geo("slate", triPrism(0.46, 0.2, 0.6), xc, yd + 0.5, zs - s * 0.15, "#5f6b78");
        }
        // party-wall chimney stack at the left wall of every house (+ pots)
        const cz = (zF + zB) / 2 + (R() - 0.5) * 0.6, cd = d * 0.42;
        B.box("stone", 0.26, 0.85, cd, x0 + 0.13, y1 + 0.3, cz, P.tint("#e2d4b6", R, 0.05), 0, 0, 0, 0.04);
        for (let k = 0; k < 3; k++) B.cyl("matte", 0.055, 0.065, 0.22, 7, x0 + 0.13, y1 + 0.83, cz - cd / 2 + (k + 0.5) * cd / 3, "#b8603c");
        chims.push([x0 + 0.13, y1 + 0.95, cz]);
        x = x1;
      }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const facade = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: facadeTex(), vertexColors: true, roughness: 0.78 })); facade.name = "facades"; world.add(facade);
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rpos, 3)); rg.setAttribute("normal", new THREE.Float32BufferAttribute(rnor, 3)); rg.setAttribute("color", new THREE.Float32BufferAttribute(rcol, 3));
  const roofs = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25 })); roofs.name = "mansards"; world.add(roofs);
  return { facade, roofs, chims };
}

// =====================================================================================================================
// LIFE: chimney smoke (copper pattern)
function smokeSystem(parent, srcs) {
  const N = 8, geo = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color: "#eceef2", roughness: 1, transparent: true, opacity: 0.5, depthWrite: false, emissive: new THREE.Color("#50545e"), emissiveIntensity: 0.3 });
  const im = new THREE.InstancedMesh(geo, mat, srcs.length * N); im.castShadow = false; im.frustumCulled = false; im.userData.noSnow = true; parent.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V();
  return (t) => { let k = 0; srcs.forEach(([x, y, z], si) => { for (let i = 0; i < N; i++) { const a = ((t * 0.16 * (0.9 + 0.2 * hash(si)) + i / N + hash(si, 3)) % 1);
      p.set(x + a * a * 2.2 + 0.08 * Math.sin(t * 2 + i), y + a * 3.2, z + a * 0.6); const r = (0.12 + a * 0.5) * (1 - cl((a - 0.78) / 0.22));
      s.setScalar(Math.max(0.001, r)); q.setFromEuler(_e.set(i, a * 2, 0)); m4.compose(p, q, s); im.setMatrixAt(k++, m4); } });
    im.instanceMatrix.needsUpdate = true; };
}

// =====================================================================================================================
// LUPE dial canvas (bright, readable, never shadowed)
function makeLupeDial() {
  const S = 1024, C = S / 2, Rp = S / 2;
  const bg = document.createElement("canvas"); bg.width = bg.height = S; const b = bg.getContext("2d");
  { const gr = b.createRadialGradient(C, C, 0, C, C, Rp); gr.addColorStop(0, "#fbf5e6"); gr.addColorStop(0.82, "#f4ead2"); gr.addColorStop(1, "#d9c9a4");
    b.fillStyle = gr; b.fillRect(0, 0, S, S);
    b.save(); b.beginPath(); b.arc(C, C, Rp, 0, TAU); b.clip();
    for (let i = -10; i <= 10; i++) { const v = C + i * Rp / 10, major = i % 5 === 0;
      b.strokeStyle = major ? "rgba(60,80,110,0.45)" : "rgba(80,100,130,0.26)"; b.lineWidth = major ? 3 : 1.6;
      b.beginPath(); b.moveTo(v, 0); b.lineTo(v, S); b.moveTo(0, v); b.lineTo(S, v); b.stroke(); }
    // dashed vertical neutral line
    b.strokeStyle = "rgba(30,38,50,0.85)"; b.lineWidth = 7; b.setLineDash([26, 18]); b.beginPath(); b.moveTo(C, 30); b.lineTo(C, S - 30); b.stroke(); b.setLineDash([]);
    // bold black winter-notch line
    const ny = C - NOTCH_Y * Rp; b.fillStyle = "#0a0a0a"; b.fillRect(0, ny - 13, S, 26);
    b.restore();
    // engraved rim shadow (depth)
    const vg = b.createRadialGradient(C, C, Rp * 0.86, C, C, Rp); vg.addColorStop(0, "rgba(60,40,20,0)"); vg.addColorStop(1, "rgba(60,40,20,0.28)"); b.fillStyle = vg; b.fillRect(0, 0, S, S); }
  const cv = document.createElement("canvas"); cv.width = cv.height = S; const x = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const px = (nx, ny) => [C + nx * Rp, C - ny * Rp];
  let lastKey = "";
  const draw = (pts) => {   // pts: oldest .. newest ([x, y] normalised)
    const key = pts.map((p) => p[0].toFixed(4) + "," + p[1].toFixed(4)).join(";"); if (key === lastKey) return false; lastKey = key;
    x.drawImage(bg, 0, 0);
    const n = pts.length;
    x.lineCap = "round"; x.lineJoin = "round";
    for (let i = 1; i < n; i++) { const a = px(...pts[i - 1]), c = px(...pts[i]), k = i / (n - 1);
      x.strokeStyle = `rgba(214,38,28,${0.05 + 0.55 * k * k})`; x.lineWidth = 6 + 10 * k; x.beginPath(); x.moveTo(...a); x.lineTo(...c); x.stroke(); }
    const [cx, cy] = px(...pts[n - 1]);
    x.fillStyle = "rgba(60,20,10,0.25)"; x.beginPath(); x.arc(cx + 5, cy + 7, 27, 0, TAU); x.fill();
    const gr = x.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, 26); gr.addColorStop(0, "#ff7a62"); gr.addColorStop(0.55, "#e0281c"); gr.addColorStop(1, "#9a120c");
    x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 25, 0, TAU); x.fill(); x.strokeStyle = "#5e0a06"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "rgba(255,255,255,0.85)"; x.beginPath(); x.arc(cx - 8, cy - 9, 6, 0, TAU); x.fill();
    tex.needsUpdate = true; return true;
  };
  return { tex, draw };
}
function ringFaceTex(Ri, Ro) {   // planar texture for RingGeometry(Ri, Ro): honey wood + engraved "MOTION MAGNIFIED" on the lower arc
  return canvasTex(1024, 1024, (x, S) => {
    const C = S / 2, k = C / Ro, r = P.rng(13);
    x.fillStyle = "#b8864e"; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(${r() < 0.6 ? "80,45,18" : "235,190,130"},${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; const y = r() * S, a = r() * 20;
      x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(S * 0.3, y + a, S * 0.7, y - a, S, y + r() * 6 - 3); x.stroke(); }
    // inner + outer engraved circles, degree ticks at the inner edge
    x.strokeStyle = "rgba(50,26,8,0.6)"; for (const [rr, lw] of [[Ri + 0.05, 3], [Ro - 0.05, 3]]) { x.lineWidth = lw; x.beginPath(); x.arc(C, C, rr * k, 0, TAU); x.stroke(); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 6 === 0 ? 0.13 : 0.07; x.lineWidth = i % 6 === 0 ? 3 : 1.6;
      x.beginPath(); x.moveTo(C + Math.cos(a) * (Ri + 0.07) * k, C + Math.sin(a) * (Ri + 0.07) * k); x.lineTo(C + Math.cos(a) * (Ri + 0.07 + l) * k, C + Math.sin(a) * (Ri + 0.07 + l) * k); x.stroke(); }
    // text along the lower arc, letters upright (tops toward the centre), reading left to right
    const text = "MOTION  MAGNIFIED", rr = ((Ri + Ro) / 2 + 0.03) * k;
    x.font = "bold 66px Georgia, 'Times New Roman', serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const ws = [...text].map((ch) => x.measureText(ch).width * 1.06), tot = ws.reduce((a, b) => a + b, 0);
    let a = PI / 2 + tot / rr / 2;
    for (let i = 0; i < text.length; i++) { const am = a - ws[i] / rr / 2;
      for (const [dx, dy, c] of [[2, 3, "rgba(255,225,170,0.5)"], [0, 0, "#2a1406"]]) { x.save(); x.translate(C + Math.cos(am) * rr + dx, C + Math.sin(am) * rr + dy); x.rotate(am - PI / 2); x.fillStyle = c; x.fillText(text[i], 0, 0); x.restore(); }
      a -= ws[i] / rr; }
  });
}

// =====================================================================================================================
// THE WORLD
export function buildEiffelWorld(scene, look, { renderer, w = 540, h = 960 } = {}) {
  const t0 = performance.now();
  const world = new THREE.Group(); world.name = "eiffelWorld"; scene.add(world);
  const R = P.rng(1889), B = new Bag(bagMats());
  const env = renderer ? studioEnv(renderer) : null;
  const brassM = new THREE.MeshPhysicalMaterial({ color: "#d9a948", metalness: 0.88, roughness: 0.26, clearcoat: 0.3 });
  const goldM = new THREE.MeshPhysicalMaterial({ color: "#d6a84c", metalness: 0.85, roughness: 0.3, clearcoat: 0.4, emissive: new THREE.Color("#3a2406"), emissiveIntensity: 0.35 });
  const ironM = new THREE.MeshStandardMaterial({ color: "#2f3034", metalness: 0.7, roughness: 0.45 });
  for (const m of [brassM, goldM]) if (env) { m.envMap = env; m.envMapIntensity = 1.2; }

  // ------------------------------------------------ ground (two slabs: city+lawn behind the Seine, quay in front) + Seine
  const gM = groundMat();
  for (const [z0, z1] of [[BOARD.z0, SEINE.z0], [SEINE.z1, BOARD.z1]]) { const g = new THREE.PlaneGeometry(BOARD.x1 - BOARD.x0, z1 - z0, 1, 1); g.rotateX(-PI / 2); g.translate(0, 0, (z0 + z1) / 2);
    const m = new THREE.Mesh(g, gM); m.receiveShadow = true; m.name = "ground"; world.add(m); }
  { const g = new THREE.PlaneGeometry(BOARD.x1 - BOARD.x0, SEINE.z1 - SEINE.z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#2e4a40", roughness: 0.95 }));
    m.position.set(0, BED_Y, (SEINE.z0 + SEINE.z1) / 2); m.userData.noSnow = true; world.add(m); }
  const water = buildWater(); world.add(water);
  // embankment walls (ashlar faces) + parapets with pillars, gap at the bridge
  { const L = BOARD.x1 - BOARD.x0, Hh = -BED_Y, wallM = new THREE.MeshStandardMaterial({ map: ashlarTex([L / 2, Hh]), roughness: 0.85, color: "#e8e0cc" });
    for (const [z, s] of [[SEINE.z0, 1], [SEINE.z1, -1]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, Hh, 0.5), wallM); m.position.set(0, BED_Y / 2, z - s * 0.25); world.add(m);
      for (let x = BOARD.x0 + 1.8; x < BOARD.x1 - 1; x += 4.5) B.box("matte", 0.05, 0.6, 1.6, x, SEINE.y + 0.05, z + s * 0.02, "#3f5a34", 0, PI / 2, 0, 0.02);   // weed line
      for (const [xa, xb] of [[BOARD.x0 + 0.85, BRIDGE.x0 - 0.05], [BRIDGE.x1 + 0.05, BOARD.x1 - 0.85]]) {
        const zp = z - s * 0.22; B.box("stone", xb - xa, 0.42, 0.36, (xa + xb) / 2, 0.21, zp, "#ded5c0", 0, 0, 0, 0.05);
        B.box("stone", xb - xa + 0.06, 0.09, 0.46, (xa + xb) / 2, 0.46, zp, "#ebe3d0", 0, 0, 0, 0.03);
        for (let x = xa + 0.2; x < xb; x += 3.0) B.box("stone", 0.44, 0.62, 0.48, x, 0.31, zp, "#e4dccb", 0, 0, 0, 0.05);
      }
      // a mooring ring + ladder on the walls (life detail)
      for (const x of [-30.5, 17.5, 36]) { B.rod("metal", [x - 0.25, -0.15, z + s * 0.03], [x - 0.25, SEINE.y - 0.3, z + s * 0.03], 0.025, "#2a2a2e"); B.rod("metal", [x + 0.25, -0.15, z + s * 0.03], [x + 0.25, SEINE.y - 0.3, z + s * 0.03], 0.025, "#2a2a2e"); }
    }
  }

  // ------------------------------------------------ Pont d'Iena: three stone arches, cutwaters, balustrade, pedestals, lamps
  const bridgeG = new THREE.Group(); bridgeG.name = "pontIena"; world.add(bridgeG);
  { const zA = RAMP.a1, zB = RAMP.b0, dY = BRIDGE.deckY, Wb = BRIDGE.x1 - BRIDGE.x0, piers = [25.95, 29.05], pw = 0.8, spring = -0.12, crown = dY - 0.32;
    const s = new THREE.Shape(); s.moveTo(zA, BED_Y); s.lineTo(zA, dY); s.lineTo(zB, dY); s.lineTo(zB, BED_Y);
    const opens = [[SEINE.z0, piers[0] - pw / 2], [piers[0] + pw / 2, piers[1] - pw / 2], [piers[1] + pw / 2, SEINE.z1]].reverse();
    for (const [a, b] of opens) { s.lineTo(b, BED_Y); s.lineTo(b, spring); for (let i = 1; i < 24; i++) { const t = i / 24, z = lerp(b, a, t); s.lineTo(z, spring + (crown - spring) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))); } s.lineTo(a, spring); s.lineTo(a, BED_Y); }
    s.lineTo(zA, BED_Y);
    const eg = new THREE.ExtrudeGeometry(s, { depth: Wb, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 1, curveSegments: 4 });
    eg.rotateY(-PI / 2); eg.translate(BRIDGE.x1, 0, 0);
    const stoneM = new THREE.MeshStandardMaterial({ map: ashlarTex([0.5, 1]), roughness: 0.82, color: "#efe7d4" });
    const body = new THREE.Mesh(eg, stoneM); body.name = "bridgeBody"; bridgeG.add(body);
    // ramps (wedges) on both banks with the same stone
    for (const [za, zb] of [[RAMP.a0, RAMP.a1], [RAMP.b1, RAMP.b0]]) { const r = new THREE.Shape(); r.moveTo(za, 0); r.lineTo(zb, dY); r.lineTo(zb, -0.01); r.lineTo(za, -0.01);
      const rg = new THREE.ExtrudeGeometry(r, { depth: Wb, bevelEnabled: false }); rg.rotateY(-PI / 2); rg.translate(BRIDGE.x1, 0, 0); bridgeG.add(new THREE.Mesh(rg, stoneM)); }
    // road + pavements along deck and ramps
    const seg = (k, wdt, x, col, ya, yb, za, zb, th = 0.04) => { const L = Math.hypot(zb - za, yb - ya); B.box(k, wdt, th, L, x, (ya + yb) / 2 + th / 2, (za + zb) / 2, col, Math.atan2(ya - yb, zb - za), 0, 0, 0.01); };
    for (const [za, zb, ya, yb] of [[RAMP.a0, RAMP.a1, 0, dY], [RAMP.a1, RAMP.b0, dY, dY], [RAMP.b0, RAMP.b1, dY, 0]]) {
      seg("matte", Wb - 1.5, 0, "#8a857c", ya, yb, za, zb);
      for (const sd of [-1, 1]) { seg("stone", 0.62, sd * (Wb / 2 - 0.45), "#cfc6b2", ya, yb, za, zb, 0.09); }
      // balustrade: plinth rail, balusters, coping
      for (const sd of [-1, 1]) { const xb = sd * (Wb / 2 - 0.08);
        seg("stone", 0.2, xb, "#e6dece", ya + 0.08, yb + 0.08, za, zb, 0.1); seg("stone", 0.26, xb, "#efe8d8", ya + 0.62, yb + 0.62, za, zb, 0.1);
        const n = Math.round(Math.abs(zb - za) / 0.24); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; B.cyl("stone", 0.05, 0.07, 0.42, 8, xb, lerp(ya, yb, t) + 0.4, lerp(za, zb, t), "#e9e1d0"); } } }
    // cutwaters + statue-less pier caps on both faces, eagle-ish finials
    for (const z of piers) for (const sd of [-1, 1]) { B.box("stone", 0.62, crown - BED_Y + 0.1, 0.62, sd * (Wb / 2 + 0.05), (crown + BED_Y) / 2, z, "#e3dac6", 0, PI / 4, 0, 0.04);
      B.cyl("stone", 0.02, 0.46, 0.4, 4, sd * (Wb / 2 + 0.05), crown + 0.25, z, "#e3dac6", 0, PI / 4, 0); }
    // four end pedestals with dark bronze rider-ish statues
    for (const z of [RAMP.a1 - 0.2, RAMP.b0 + 0.2]) for (const sd of [-1, 1]) { const x = sd * (Wb / 2 + 0.25);
      B.box("stone", 0.95, 1.5, 1.3, x, dY + 0.65, z, "#e8e0cc", 0, 0, 0, 0.06); B.box("stone", 1.1, 0.14, 1.45, x, dY + 1.42, z, "#f0e9d8", 0, 0, 0, 0.04);
      B.geo("stone", GC("urn", () => new THREE.LatheGeometry([[0.001, 0], [0.26, 0], [0.26, 0.08], [0.12, 0.16], [0.14, 0.26], [0.32, 0.42], [0.36, 0.6], [0.3, 0.74], [0.36, 0.8], [0.34, 0.86], [0.001, 0.86]].map(([r, y]) => new THREE.Vector2(r, y)), 16)), x, dY + 1.49, z, "#efe7d6"); }
    // lamp standards on the parapets
    for (const z of [23.6, 27.5, 31.4]) for (const sd of [-1, 1]) { const l = lampStandard({ h: 4.2, color: "#2e3a34", n: 1 }); l.scale.setScalar(0.4); l.position.set(sd * (Wb / 2 - 0.08), dY + 0.66, z); bridgeG.add(l); }
  }

  // ------------------------------------------------ the quay promenade: benches + lamps (keep the lever/tourist spot free)
  const quayG = new THREE.Group(); quayG.name = "quay"; world.add(quayG);
  for (const x of [-38, -26, -14, 12.5, 24, 36]) { const b = P.bench({ length: 1.8, seed: Math.round(x) + 50 }); b.position.set(x, 0, 33.3); b.rotation.y = PI; quayG.add(b); }
  for (const x of [-42, -32, -20, -8, 8, 18, 30, 42]) { const l = lampStandard({ h: 4.2, color: "#2e3a34", n: 1 }); l.scale.setScalar(0.55); l.position.set(x, 0, 33.0); quayG.add(l); }
  for (const x of [-36, -18, 18, 36]) { const l = lampStandard({ h: 4.2, color: "#2e3a34", n: 1 }); l.scale.setScalar(0.55); l.position.set(x, 0, 22.0); quayG.add(l); }
  // kiosk + planters on the quay (life)
  B.box("paint", 1.3, 1.3, 1.0, -31.5, 0.65, 37.2, "#2f5a44", 0, 0, 0, 0.08); B.box("paint", 1.6, 0.12, 1.3, -31.5, 1.38, 37.2, "#2f5a44", 0, 0, 0, 0.04); B.cyl("paint", 0.1, 0.5, 0.35, 8, -31.5, 1.6, 37.2, "#2f5a44");
  B.box("lit", 0.9, 0.4, 0.02, -31.5, 1.0, 37.71, "#f6e7c0", 0, 0, 0, 0.01);
  for (const x of [-21, 21]) { B.box("stone", 1.0, 0.5, 1.0, x, 0.25, 37.6, "#d8cfbc", 0, 0, 0, 0.06); B.geo("leaf", GC("shrub", () => new THREE.IcosahedronGeometry(0.55, 1)), x, 0.82, 37.6, "#4f8a3a"); }

  // ------------------------------------------------ lawns: hedges along the parterres, trees (allee rows, bosquets, quai, back park)
  { const hedge = (xa, xb, z) => { if (xb - xa > 0.4) B.box("leaf", xb - xa, 0.34, 0.36, (xa + xb) / 2, 0.17, z, "#3f7432", 0, 0, 0, 0.12); };
    for (const sd of [-1, 1]) { const ax = (a) => sd * a;
      for (const z of [8.3, 11.75, 19.25, 21.1]) { const xa = 3.2, xb = 44.4;
        if (z < 9 && sd < 0) { hedge(...[ax(xb), ax(13.6)].sort((a, b) => a - b), z); continue; }   // leave the push foot area open
        if (z < 9) { hedge(...[ax(13.6), ax(xb)].sort((a, b) => a - b), z); continue; }
        if (Math.abs(z - 11.75) < 0.1 && sd < 0) { hedge(-44.4, -15.6, z); hedge(-8.2, -3.2, z); continue; }   // queue gap
        if (Math.abs(z - 11.75) < 0.1 && sd > 0) { hedge(3.2, 12.0, z); hedge(17.2, 44.4, z); continue; }      // demo frame gap
        hedge(...[ax(xa), ax(xb)].sort((a, b) => a - b), z); } } }
  const trees = [];
  const free = (x, z, r = 1.6) => [[SPOT.frame[0], SPOT.frame[1], 3.2], [SPOT.touristPush[0], SPOT.touristPush[1], 2.6], [-12.6, 13.2, 2.6], [MAST.x, MAST.z, 2.5],
    [SPOT.walkers[0][0], SPOT.walkers[0][1], 1], [SPOT.walkers[1][0], SPOT.walkers[1][1], 1]].every(([a, b, rr]) => Math.hypot(x - a, z - b) > rr + r * 0.3)
    && !(Math.abs(x) < towerHalfW(0) + 2.5 && z > TOWER.z - towerHalfW(0) - 2 && z < TOWER.z + towerHalfW(0) + 2);
  for (const z of [11.0, 20.0]) for (let x = -43; x <= 43; x += 3.4) if (Math.abs(x) > 4.4 && free(x, z)) trees.push([x, z, 0.95 + R() * 0.15]);
  for (const sd of [-1, 1]) for (let i = 0; i < 26; i++) { const x = sd * (16 + R() * 27.5), z = -10.2 + R() * 17.5; if (free(x, z) && trees.every((t) => Math.hypot(t[0] - x, t[1] - z) > 2.2)) trees.push([x, z, 0.9 + R() * 0.35]); }
  for (let x = -42; x <= 42; x += 4.2) if (Math.abs(x) > 5) trees.push([x + (R() - 0.5), 22.15 - 0.05, 0.85 + R() * 0.15]);   // quai planes
  for (let x = -43; x <= 43; x += 2.9) if (Math.abs(x) > 4) trees.push([x + (R() - 0.5) * 0.8, -32.8 - R() * 1.8, 1.0 + R() * 0.3]);   // back park
  const TU = { uT: { value: 0 }, uSway: { value: 1 } };
  const treeSet = buildTrees(world, trees, TU);

  // ------------------------------------------------ Haussmann rows
  const houses = buildHouses(world, B, P.rng(75));
  const smokeSrc = [houses.chims.reduce((b, c) => (Math.abs(c[0] + 14) + Math.abs(c[2] + 14.5) < Math.abs(b[0] + 14) + Math.abs(b[2] + 14.5) ? c : b)),
    houses.chims.reduce((b, c) => (Math.abs(c[0] - 19) + Math.abs(c[2] + 25) < Math.abs(b[0] - 19) + Math.abs(b[2] + 25) ? c : b))];
  const smoke = smokeSystem(world, smokeSrc);
  // street furniture behind: kiosks / trees in the gap street, parked cars hint
  for (const z of [-19.5]) for (const x of [-38, -13, 9, 33]) { B.box("paint", 1.3, 0.5, 0.62, x, 0.4, z + 1.2, P.pick ? "#a83a2e" : "#a83a2e", 0, 0, 0, 0.12); B.box("glass", 0.8, 0.28, 0.58, x - 0.05, 0.75, z + 1.2, "#2f3d48", 0, 0, 0, 0.08);
    for (const dx of [-0.42, 0.42]) for (const dz of [-0.3, 0.3]) B.cyl("matte", 0.13, 0.13, 0.08, 10, x + dx, 0.13, z + 1.2 + dz * 1.05, "#1e1e1e", PI / 2); }

  // ------------------------------------------------ the boat (bateau-mouche) - drifts right
  const boat = new THREE.Group(); boat.name = "boat"; world.add(boat);
  { const Bb = new Bag(bagMats());
    const hs = new THREE.Shape(); hs.moveTo(-3, -0.7); hs.lineTo(2.2, -0.7); hs.quadraticCurveTo(3.2, -0.55, 3.35, 0); hs.quadraticCurveTo(3.2, 0.55, 2.2, 0.7); hs.lineTo(-3, 0.7); hs.quadraticCurveTo(-3.2, 0, -3, -0.7);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 }); hg.rotateX(-PI / 2); hg.translate(0, -0.25, 0);
    const hull = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: "#f2f0ea", roughness: 0.45 })); boat.add(hull);
    const band = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: "#1f3a6a", roughness: 0.5 })); band.scale.set(1.01, 0.35, 1.02); band.position.y = -0.08; boat.add(band);
    Bb.box("glass", 4.4, 0.5, 1.2, -0.45, 0.62, 0, "#4a6070", 0, 0, 0, 0.08);
    Bb.box("paint", 4.6, 0.08, 1.32, -0.45, 0.9, 0, "#f4f2ec", 0, 0, 0, 0.03);
    for (let i = 0; i < 9; i++) Bb.box("paint", 0.05, 0.5, 1.24, -2.6 + i * 0.54, 0.62, 0, "#f4f2ec", 0, 0, 0, 0.01);
    Bb.box("paint", 0.9, 0.42, 0.9, 2.3, 0.55, 0, "#f4f2ec", 0, 0, 0, 0.08); Bb.box("glass", 0.2, 0.22, 0.8, 2.72, 0.6, 0, "#3c4c58", 0, 0, 0, 0.03);
    Bb.rod("metal", [-2.95, 0.3, 0], [-2.95, 1.3, 0], 0.02, "#d8d8d8");
    Bb.build(boat);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshStandardMaterial({ map: canvasTex(48, 32, (x) => { x.fillStyle = "#1f3f9a"; x.fillRect(0, 0, 16, 32); x.fillStyle = "#fff"; x.fillRect(16, 0, 16, 32); x.fillStyle = "#d22a2a"; x.fillRect(32, 0, 16, 32); }), side: THREE.DoubleSide, roughness: 0.8 }));
    flag.position.set(-3.16, 1.15, 0); boat.add(flag); boat.userData.flag = flag;
    P.shadowAll(boat); }

  // ------------------------------------------------ MEASURING MAST + brass arm + LUPE
  const mastG = new THREE.Group(); mastG.name = "mast"; world.add(mastG);
  { const bands = canvasTex(32, 256, (x, W, H) => { x.fillStyle = "#f3f0e8"; x.fillRect(0, 0, W, H); x.fillStyle = "#c8281e"; x.fillRect(0, 0, W, H / 2);
      x.fillStyle = "rgba(0,0,0,0.12)"; x.fillRect(0, H / 2 - 2, W, 4); x.fillRect(0, 0, W, 2); }, { rep: [1, MAST.top / 4] });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, MAST.top, 14), new THREE.MeshStandardMaterial({ map: bands, roughness: 0.55 }));
    pole.position.set(MAST.x, MAST.top / 2, MAST.z); mastG.add(pole);
    B.box("metal", 2.3, 0.22, 2.3, MAST.x, 0.11, MAST.z, "#5c6066", 0, 0, 0, 0.06); B.cyl("metal", 0.55, 0.62, 0.5, 14, MAST.x, 0.45, MAST.z, "#5c6066");
    for (const dx of [-0.85, 0.85]) for (const dz of [-0.85, 0.85]) B.cyl("metal", 0.09, 0.09, 0.1, 8, MAST.x + dx, 0.27, MAST.z + dz, "#2f3236");
    // three guy wires to stakes (survey pole look; thin)
    for (let i = 0; i < 3; i++) { const a = 0.6 + i * TAU / 3, gx = MAST.x + Math.cos(a) * 4.2, gz = MAST.z + Math.sin(a) * 4.2; if (Math.abs(gx) < towerHalfW(0) && gz > TOWER.z - 10 && gz < TOWER.z + 10) continue;
      B.rod("metal", [MAST.x, 16, MAST.z], [gx, 0.1, gz], 0.018, "#3a3c40", 4); B.cyl("metal", 0.06, 0.04, 0.3, 6, gx, 0.12, gz, "#3a3c40"); }
    const brassParts = new THREE.Group(); mastG.add(brassParts);
    const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); brassParts.add(o); return o; };
    add(new THREE.CylinderGeometry(0.46, 0.46, 0.6, 18), brassM, MAST.x, LUPE.armY, MAST.z);                                   // collar
    add(new THREE.CylinderGeometry(0.46, 0.38, 0.4, 18), brassM, MAST.x, MAST.top + 0.2, MAST.z); add(new THREE.SphereGeometry(0.3, 16, 12), brassM, MAST.x, MAST.top + 0.55, MAST.z);
    const pen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshStandardMaterial({ color: "#c8281e", roughness: 0.7, side: THREE.DoubleSide })); pen.position.set(MAST.x + 0.6, MAST.top - 0.4, MAST.z); mastG.add(pen); mastG.userData.pennant = pen;
    const L = LUPE.pos, ringOut = LUPE.R + 0.62;
    const armEnd = [L[0] + ringOut - 0.05, LUPE.armY, L[2] - 0.12], armStart = [MAST.x, LUPE.armY, MAST.z];
    const rod = (a, b, r) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(); const o = add(new THREE.CylinderGeometry(r, r, len, 12), brassM, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
    rod(armStart, armEnd, 0.11);
    const mid = [lerp(armStart[0], armEnd[0], 0.5), LUPE.armY, lerp(armStart[2], armEnd[2], 0.5)];
    rod([MAST.x, LUPE.armY - 3.4, MAST.z], mid, 0.075); add(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 18), brassM, MAST.x, LUPE.armY - 3.4, MAST.z);
    add(new THREE.SphereGeometry(0.16, 12, 10), brassM, ...mid);
    add(P.rbox(0.5, 0.42, 0.5, 0.08), brassM, ...armEnd);                                                                         // clamp at the ring
  }
  const lupeG = new THREE.Group(); lupeG.name = "lupe"; lupeG.position.set(...LUPE.pos); world.add(lupeG);
  const dial = makeLupeDial();
  { const Rr = LUPE.R, Ro = Rr + 0.62, Rf = [Rr + 0.08, Ro - 0.08];
    const sh = new THREE.Shape(); sh.absarc(0, 0, Ro - 0.07, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, Rr + 0.07, 0, TAU, true); sh.holes.push(hole);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3, curveSegments: 72 }); rg.translate(0, 0, -0.22);
    const woodM = new THREE.MeshStandardMaterial({ map: woodTile(23, "#b07e48", "70,38,14", 512, 512, [0.6, 0.6]), roughness: 0.5 });
    const ring = new THREE.Mesh(rg, woodM); lupeG.add(ring);
    const face = new THREE.Mesh(new THREE.RingGeometry(Rf[0], Rf[1], 160, 1), new THREE.MeshStandardMaterial({ map: ringFaceTex(Rf[0], Rf[1]), roughness: 0.5 })); face.position.z = 0.19 + 0.004; lupeG.add(face);
    const back = new THREE.Mesh(new THREE.CircleGeometry(Rr + 0.1, 64), new THREE.MeshStandardMaterial({ color: "#5a3a20", roughness: 0.7 })); back.position.z = -0.2; back.rotation.y = PI; lupeG.add(back);
    const dm = new THREE.MeshStandardMaterial({ map: dial.tex, emissiveMap: dial.tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.42, roughness: 0.62 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(Rr + 0.01, 128), dm); disc.position.z = -0.02; disc.receiveShadow = false; disc.castShadow = false; disc.userData.noSnow = true; disc.name = "lupeDial"; lupeG.add(disc);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(Rr + 0.03, 0.075, 12, 128), brassM); bezel.position.z = 0.02; lupeG.add(bezel);
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, sc = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), brassM); sc.scale.z = 0.5; sc.position.set(Math.cos(a) * (Ro - 0.16), Math.sin(a) * (Ro - 0.16), 0.2); lupeG.add(sc); }
    // black notch wedges on the ring at the winter-notch height (both sides), pointing at the dial
    const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0.3, 0.13); tri.lineTo(0.3, -0.13); tri.lineTo(0, 0);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 });
    const blackM = new THREE.MeshStandardMaterial({ color: "#101010", roughness: 0.35, metalness: 0.2 });
    const yN = NOTCH_Y * Rr; for (const sd of [-1, 1]) { const xN = sd * Math.sqrt(Math.max(0, (Rr + 0.08) ** 2 - yN * yN)); const m = new THREE.Mesh(tg, blackM); m.position.set(xN, yN, 0.19); if (sd < 0) m.rotation.y = PI, m.position.z = 0.24; lupeG.add(m); }
    P.shadowAll(lupeG); disc.receiveShadow = false; disc.castShadow = false; face.receiveShadow = true;
  }
  const lupeHist = [];
  const lupe = {
    group: lupeG,
    /** world centre of the dial */
    center: () => lupeG.localToWorld(V(0, 0, 0)),
    /** dial point (normalised, radius 1). Keeps the last ~20 calls as the trail unless `trail` ([[x,y]...] oldest..newest) is given. */
    set({ x = 0, y = NOTCH_Y, trail = null } = {}) {
      let pts; if (trail) pts = [...trail, [x, y]];
      else { const l = lupeHist[lupeHist.length - 1]; if (!l || Math.abs(l[0] - x) + Math.abs(l[1] - y) > 1e-5) lupeHist.push([x, y]); if (lupeHist.length > 20) lupeHist.shift(); pts = lupeHist.length > 1 ? lupeHist : [[x, y], [x, y]]; }
      dial.draw(pts.length > 1 ? pts : [pts[0], pts[0]]);
    },
    tex: dial.tex,
  };

  // ------------------------------------------------ DEMONSTRATION FRAME (macro quality)
  const demoG = new THREE.Group(); demoG.name = "demoFrame"; demoG.position.set(SPOT.frame[0], 0, SPOT.frame[1]); world.add(demoG);
  const demo = {};
  { const wood = woodTile(57, "#a4703e", "60,32,12", 512, 512, [1.5, 1.5], 220), woodB = noiseTile(58, 256, "#808080", [[900, "0,0,0", 1, 3, 0.1, 0.3], [600, "255,255,255", 1, 3, 0.1, 0.3]], [3, 3], false);
    const woodM = new THREE.MeshStandardMaterial({ map: wood, bumpMap: woodB, bumpScale: 0.6, roughness: 0.62 });
    const ironTex = noiseTile(61, 512, "#585a5e", [[500, "20,20,24", 2, 9, 0.1, 0.35], [400, "140,140,146", 1, 5, 0.05, 0.25], [120, "110,70,40", 3, 10, 0.08, 0.2]], [2, 1]);
    const ironB = noiseTile(62, 512, "#808080", [[1800, "0,0,0", 1, 4, 0.1, 0.4], [1200, "255,255,255", 1, 3, 0.1, 0.35]], [2, 1], false);
    const barTex = ironTex.clone(), barB = ironB.clone(); for (const t of [barTex, barB]) { t.repeat.set(16, 1); t.needsUpdate = true; }
    ironTex.repeat.set(1, 1); ironB.repeat.set(1, 1);
    const barM = new THREE.MeshStandardMaterial({ map: barTex, bumpMap: barB, bumpScale: 1.6, roughness: 0.55, metalness: 0.6 });
    const rivM = new THREE.MeshStandardMaterial({ map: ironTex, bumpMap: ironB, bumpScale: 0.8, roughness: 0.42, metalness: 0.75 });
    const railM = new THREE.MeshStandardMaterial({ map: woodTile(59, "#a4703e", "60,32,12", 1024, 256, [2.2, 0.35], 160), bumpMap: woodB, bumpScale: 0.5, roughness: 0.6 });
    if (env) for (const m of [barM, rivM]) { m.envMap = env; m.envMapIntensity = 0.8; }
    const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, p = demoG) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
    const Wf = 4.5, Hf = 2.5, post = 0.24;
    add(P.rbox(Wf + 0.5, 0.2, 0.9, 0.05), railM, 0, 0.1, 0);                                       // sill / foot plank
    for (const sd of [-1, 1]) { add(P.rbox(post, Hf, post, 0.04), woodM, sd * (Wf / 2 - post / 2), Hf / 2 + 0.2, 0);
      add(P.rbox(0.18, 0.5, 0.55, 0.04), woodM, sd * (Wf / 2 - post / 2), 0.42, 0, 0.5 * 0, 0, 0); }   // foot braces
    add(P.rbox(Wf, 0.22, 0.3, 0.05), railM, 0, Hf + 0.2 + 0.05, 0);                                  // top rail
    add(P.rbox(Wf - 2 * post, 0.16, 0.22, 0.04), railM, 0, 1.02, -0.04);                              // middle rail (carries the scale plate)
    // the bar: clamped at the left post (bracket plate + 2 big rivets), free right end with a domed rivet
    const barY = 1.38, xL = -Wf / 2 + post, L0 = 3.35, bh = 0.2, bt = 0.08;
    const bg = new THREE.BoxGeometry(L0, bh, bt, 24, 2, 1); bg.translate(L0 / 2, 0, 0);
    { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const ax = p.getX(i), ay = p.getY(i); const e = Math.max(0, 1 - Math.min(Math.abs(ay) - bh / 2 + 0.016, 1)); p.setZ(i, p.getZ(i) * (Math.abs(ay) > bh / 2 - 0.001 ? 0.92 : 1)); }   // softened edge
      bg.computeVertexNormals(); }
    const bar = add(bg, barM, xL, barY, 0.08);
    add(P.rbox(0.55, 0.44, 0.05, 0.015), rivM, xL + 0.3, barY, 0.025);                                // bracket plate
    const dome = (r) => GC("dome" + r, () => { const g = new THREE.SphereGeometry(r, 28, 14, 0, TAU, 0, PI / 2); g.rotateX(PI / 2); return g; });
    for (const dx of [0.14, 0.42]) { const d = add(dome(0.085), rivM, xL + dx, barY, 0.08 + bt / 2); d.scale.z = 0.62; }
    for (const dx of [0.14, 0.42]) for (const dy of [-0.16, 0.16]) { const d = add(dome(0.035), rivM, xL + dx, barY + dy, 0.05); d.scale.z = 0.6; }
    const rivet = add(dome(0.07), rivM, 0, barY, 0.08 + bt / 2); rivet.scale.z = 0.66;
    const ring = add(new THREE.TorusGeometry(0.072, 0.008, 6, 28), rivM, 0, barY, 0.08 + bt / 2 + 0.003);
    // brass scale plate behind the free end with the engraved black notch
    const pw = 1.25, ph = 0.62, notchX = xL + L0 - 0.12 + 0.1;                                       // notch 0.10 right of the rivet at k = 0
    const plate = canvasTex(2048, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#d9b25a"); gr.addColorStop(0.5, "#e8c878"); gr.addColorStop(1, "#c89a44");
      x.fillStyle = gr; x.fillRect(0, 0, W, H); const r = P.rng(71); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "120,80,20" : "255,240,200"},${0.04 + r() * 0.08})`; x.fillRect(r() * W, r() * H, 6 + r() * 40, 1); }
      const ux = W / pw, cx = (notchX - (notchX - pw * 0.42)) * ux;    // plate spans notchX - 0.42*pw .. +0.58*pw
      x.strokeStyle = "rgba(40,24,6,0.75)"; for (let i = -40; i <= 60; i++) { const xx = cx + i * 0.025 * ux; if (xx < 20 || xx > W - 20) continue; const big = i % 10 === 0, mid = i % 5 === 0;
        x.lineWidth = big ? 5 : 3; x.beginPath(); x.moveTo(xx, 40); x.lineTo(xx, 40 + (big ? 150 : mid ? 110 : 70)); x.moveTo(xx, H - 40); x.lineTo(xx, H - 40 - (big ? 150 : mid ? 110 : 70)); x.stroke(); }
      x.fillStyle = "#0c0b0a"; x.fillRect(cx - 9, 30, 18, H - 60);                                     // bold engraved notch line
      x.beginPath(); x.moveTo(cx - 42, 0); x.lineTo(cx + 42, 0); x.lineTo(cx, 70); x.fill(); x.beginPath(); x.moveTo(cx - 42, H); x.lineTo(cx + 42, H); x.lineTo(cx, H - 70); x.fill();
      x.fillStyle = "rgba(255,240,190,0.35)"; x.fillRect(cx + 9, 30, 4, H - 60);
      x.strokeStyle = "rgba(60,36,8,0.5)"; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8); });
    const plM = new THREE.MeshPhysicalMaterial({ map: plate, metalness: 0.75, roughness: 0.32, clearcoat: 0.3 }); if (env) { plM.envMap = env; plM.envMapIntensity = 0.9; }
    const plateM = add(P.rbox(pw, ph, 0.03, 0.01), [woodM], 0, 0, 0); demoG.remove(plateM);
    const pg = new THREE.PlaneGeometry(pw, ph); const pm = add(pg, plM, notchX - pw * 0.42 + pw / 2, barY, -0.005);
    add(P.rbox(pw + 0.06, ph + 0.06, 0.04, 0.012), rivM, notchX - pw * 0.42 + pw / 2, barY, -0.03);
    for (const dx of [0.06, pw - 0.06]) for (const dy of [-ph / 2 + 0.06, ph / 2 - 0.06]) { const d = add(dome(0.022), brassM, notchX - pw * 0.42 + dx, barY + dy, -0.003); d.scale.z = 0.6; }
    // a little "+ HEAT" plaque on the top rail (sign) and the frame's own shadow-casting
    // grass tufts around the foot (macro)
    { const n = 700, tuft = new THREE.ConeGeometry(0.012, 0.16, 3); tuft.translate(0, 0.08, 0);
      const im = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: "#5f9a3c", roughness: 0.85 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Rg = P.rng(88);
      for (let i = 0; i < n; i++) { const a = Rg() * TAU, r = 0.2 + Math.sqrt(Rg()) * 3.2, x = Math.cos(a) * r * 1.3, z = Math.sin(a) * r * 0.7 + 0.4; q.setFromEuler(_e.set((Rg() - 0.5) * 0.6, Rg() * 6, (Rg() - 0.5) * 0.6));
        m4.compose(_p.set(x, 0, z), q, _s.set(1, 0.6 + Rg() * 0.9, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, P.tint("#5f9a3c", Rg, 0.18)); }
      im.castShadow = false; im.receiveShadow = true; demoG.add(im); }
    P.shadowAll(demoG);
    const set = (k) => { const L = L0 + 0.25 * cl(k); bar.scale.x = L / L0; rivet.position.x = xL + L - 0.12; ring.position.x = rivet.position.x; };
    set(0);
    Object.assign(demo, { group: demoG, set, rivet: () => rivet.getWorldPosition(V()), notch: () => demoG.localToWorld(V(notchX, barY, 0.0)) });
  }

  // ------------------------------------------------ golden rim (top edge of the board) + lever slot
  const rimG = new THREE.Group(); rimG.name = "goldRim"; world.add(rimG);
  { const { x0, x1, z0, z1 } = BOARD, wR = RIM.inner + RIM.outer, hR = RIM.y1 - RIM.y0, yc = (RIM.y0 + RIM.y1) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const Wl = x1 - x0 + 2 * RIM.outer, Dl = z1 - z0 + 2 * RIM.outer, oc = (RIM.outer - RIM.inner) / 2;
    const strip = (w, d, x, z) => { const m = new THREE.Mesh(P.rbox(w, hR, d, 0.12), goldM); m.position.set(x, yc, z); rimG.add(m); };
    strip(Wl, wR, cx, z1 + oc); strip(Wl, wR, cx, z0 - oc); strip(wR, Dl - 2 * wR, x1 + oc, cz); strip(wR, Dl - 2 * wR, x0 - oc, cz);
    // half-round bead on top + corner bosses
    for (const [L, x, z, ry] of [[Wl, cx, z1 + RIM.outer - 0.25, 0], [Wl, cx, z0 - RIM.outer + 0.25, 0], [Dl, x1 + RIM.outer - 0.25, cz, PI / 2], [Dl, x0 - RIM.outer + 0.25, cz, PI / 2]]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, L, 12), goldM); b.rotation.set(0, ry, PI / 2); b.position.set(x, RIM.y1, z); rimG.add(b); }
    for (const x of [x0 - oc, x1 + oc]) for (const z of [z0 - oc, z1 + oc]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), goldM); k.position.set(x, RIM.y1 + 0.1, z); k.scale.y = 0.7; rimG.add(k); }
    // lever slot plate in the front rim
    const sl = new THREE.Mesh(P.rbox(0.62, 0.06, 1.0, 0.02), new THREE.MeshStandardMaterial({ color: "#1a1410", roughness: 0.6 })); sl.position.set(SPOT.knob[0], RIM.y1 + 0.01, SPOT.knob[1]); rimG.add(sl);
    P.shadowAll(rimG); }
  const leverG = new THREE.Group(); leverG.name = "lever"; leverG.position.set(SPOT.knob[0], 0, SPOT.knob[1]); world.add(leverG);
  const leverKnob = new THREE.Object3D();
  { const piv = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.78, 18), brassM); piv.rotation.z = PI / 2; piv.position.y = RIM.y1 + 0.02; leverG.add(piv);
    const arm = new THREE.Group(); arm.position.y = RIM.y1 + 0.02; leverG.add(arm); leverG.userData.arm = arm;
    const rodM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.9, 14), brassM); rodM.position.y = 1.45; arm.add(rodM);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 16), new THREE.MeshPhysicalMaterial({ color: "#5a1a12", roughness: 0.25, clearcoat: 0.8 })); ball.position.y = 3.05; arm.add(ball);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 14), brassM); col.position.y = 2.82; arm.add(col);
    leverKnob.position.y = 3.05; arm.add(leverKnob); P.shadowAll(leverG); }

  // ------------------------------------------------ build the static bag + shadows
  const bagMeshes = B.build(world);
  if (env && bagMeshes.brass) { bagMeshes.brass.material.envMap = env; }
  P.shadowAll(world); water.castShadow = false;
  treeSet.ims.forEach((im) => { im.castShadow = true; });

  // =====================================================================================================================
  // PLINTH (wooden tray with the drawer opening) - NOT under `world` (no snow); tabletop skirts + outdoor garden
  const plinth = new THREE.Group(); plinth.name = "plinth"; scene.add(plinth);
  { const { x0, x1, z0, z1, tableY } = BOARD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Wb = x1 - x0, Db = z1 - z0;
    const grain = canvasTex(512, 64, (x, W, H) => { const r = P.rng(5); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(90,55,25,${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const y = r() * H; x.moveTo(0, y); x.bezierCurveTo(170, y + r() * 8 - 4, 340, y + r() * 8 - 4, W, y + r() * 6 - 3); x.stroke(); } }, { rep: [6, 1] });
    const wm = (c) => new THREE.MeshStandardMaterial({ color: c, map: grain, roughness: 0.55 });
    const base = wm("#c9a274"), band = wm("#5e3a24"), main = wm("#d9b98a");
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); plinth.add(o); return o; };
    add(P.rbox(Wb + 4.4, 3.0, Db + 4.4, 1.0), base, cx, tableY + 1.5, cz);
    add(P.rbox(Wb + 4.0, 0.8, Db + 4.0, 0.3), band, cx, -10.6, cz);
    const p = TRAY.pad, X0 = x0 - p, X1 = x1 + p, Z0 = z0 - p, ZF = TRAY.front, yb = -10.2, yt = TRAY.top, zc = ZF - DRAWER.depth - 0.6, ox = DRAWER.x1 + 0.15;
    const oy0 = DR.hBot - 0.2, oy1 = DRAWER.y + 0.12;
    const blk = (xa, xb, ya, yb2, za, zb, m = main) => add(new THREE.BoxGeometry(xb - xa, yb2 - ya, zb - za), m, (xa + xb) / 2, (ya + yb2) / 2, (za + zb) / 2);
    blk(X0, X1, yb, yt, Z0, zc); blk(X0, -ox, yb, yt, zc, ZF); blk(ox, X1, yb, yt, zc, ZF); blk(-ox, ox, oy1, yt, zc, ZF); blk(-ox, ox, yb, oy0, zc, ZF);
    const cav = add(new THREE.BoxGeometry(2 * ox, oy1 - oy0, ZF - zc), new THREE.MeshStandardMaterial({ color: "#1c140e", roughness: 1, side: THREE.BackSide }), 0, (oy0 + oy1) / 2, (zc + ZF) / 2 - 0.01);
    cav.castShadow = false;
    // brass trim band + corner posts (as copper's plinthBase), moulding around the drawer opening
    for (const [w2, d2, x, z] of [[Wb + 3.6, 0.35, cx, ZF], [Wb + 3.6, 0.35, cx, Z0], [0.35, Db + 3.6, X1, cz], [0.35, Db + 3.6, X0, cz]]) add(P.rbox(w2, 0.5, d2, 0.12), brassM, x, yt, z);
    for (const x of [X0, X1]) for (const z of [Z0, ZF]) { add(P.rbox(2.4, 6.4, 2.4, 0.5), brassM, x, -6.9, z); add(new THREE.SphereGeometry(0.55, 14, 10), brassM, x, -3.4, z); }
    for (const [w2, h2, x, y] of [[2 * ox + 0.5, 0.22, 0, oy1 + 0.1], [2 * ox + 0.5, 0.22, 0, oy0 - 0.1], [0.22, oy1 - oy0 + 0.4, -ox - 0.1, (oy0 + oy1) / 2], [0.22, oy1 - oy0 + 0.4, ox + 0.1, (oy0 + oy1) / 2]])
      add(P.rbox(w2, h2, 0.14, 0.05), brassM, x, y, ZF + 0.05);
    // front strata band between the tray top and the golden rim (the tabletop front skirt is hidden: drawer)
    const st = add(new THREE.PlaneGeometry(Wb, -RIM.y0 + yt * -1 + RIM.y0 * 0 - 0.0001 + (-yt + RIM.y0)), new THREE.MeshStandardMaterial({ map: strataTex([Wb / 40, 1]), roughness: 0.9 }), cx, (yt + RIM.y0) / 2, z1 + 0.005);
    st.geometry.dispose(); st.geometry = new THREE.PlaneGeometry(Wb, RIM.y0 - yt); st.position.y = (yt + RIM.y0) / 2;
    // nameplate
    const np = add(new THREE.PlaneGeometry(14, 1.6), new THREE.MeshPhysicalMaterial({ map: signTex("LA TOUR EIFFEL  ·  PARIS  ·  1889", 1400, 160, { font: "bold 78px Georgia, serif" }), metalness: 0.6, roughness: 0.35 }), -27, -6.9, ZF + 0.03);
    np.castShadow = false;
    P.shadowAll(plinth); cav.castShadow = false; cav.receiveShadow = false;
  }

  // ------------------------------------------------ SAND DRAWER (slides out of the tray front) + pantograph plotter
  const drawerG = new THREE.Group(); drawerG.name = "drawer"; scene.add(drawerG);
  const drawer = {};
  { const wood = new THREE.MeshStandardMaterial({ map: woodTile(91, "#c89c68", "70,40,16", 512, 512, [2, 1]), roughness: 0.55 });
    const add = (geo, m, x, y, z, p = drawerG) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
    const { hTop, hBot, inX, back, front, sandY } = DR, D = DRAWER.depth;
    add(P.rbox(2 * DRAWER.x1 + 0.3, hTop - hBot + 0.55, 0.5, 0.1), wood, 0, (hTop + hBot) / 2, -0.25);          // front panel
    add(P.rbox(2 * inX + 0.8, 0.4, D, 0.05), wood, 0, hBot + 0.2, -D / 2);                                        // bottom
    for (const sd of [-1, 1]) add(P.rbox(0.4, hTop - hBot, D, 0.06), wood, sd * (inX + 0.2), (hTop + hBot) / 2, -D / 2);
    add(P.rbox(2 * inX + 0.8, hTop - hBot, 0.4, 0.06), wood, 0, (hTop + hBot) / 2, -D + 0.2);
    // brass label plate on the drawer front
    const lab = add(new THREE.PlaneGeometry(4.2, 0.75), new THREE.MeshPhysicalMaterial({ map: signTex("ONE DAY · TIP PATH", 840, 150, { font: "bold 70px Georgia, serif" }), metalness: 0.6, roughness: 0.35 }), 0, (hTop + hBot) / 2 - 0.6, 0.012);
    // sand: fine pale grain + soft undulation
    const sx = 2 * inX, sz = front - back, sg = new THREE.PlaneGeometry(sx, sz, 120, 96); sg.rotateX(-PI / 2); sg.translate(0, 0, (front + back) / 2);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.03 * Math.sin(x * 1.3 + z * 0.4) + 0.02 * Math.sin(z * 2.1 - x * 0.7) + 0.015 * (hash(Math.floor(x * 6), Math.floor(z * 6)) - 0.5)); } sg.computeVertexNormals(); }
    const sandMap = noiseTile(95, 512, "#efe2c4", [[5000, "150,120,80", 0.6, 1.6, 0.15, 0.4], [3000, "255,250,235", 0.6, 1.5, 0.2, 0.5], [200, "190,160,120", 2, 5, 0.08, 0.18]], [6, 5]);
    const sandBump = noiseTile(96, 512, "#808080", [[6000, "0,0,0", 0.6, 1.6, 0.15, 0.45], [5000, "255,255,255", 0.6, 1.6, 0.15, 0.45]], [6, 5], false);
    const sandM = new THREE.MeshStandardMaterial({ map: sandMap, bumpMap: sandBump, bumpScale: 1.2, roughness: 0.95 });
    const sand = add(sg, sandM, 0, sandY, 0); sand.name = "sand";
    // groove ribbon (dark furrow with two pale ridges), drawn up to u via drawRange
    const N = 360, S = DR.S, zc = DR.zc, pts = [];
    for (let i = 0; i <= N; i++) { const n = pathN(i / N); pts.push([n[0] * S, zc + (n[1] + 0.3) * S]); }
    const prof = [[-0.3, 0.0, 0], [-0.17, 0.05, 1], [-0.08, -0.005, 2], [0.08, -0.005, 2], [0.17, 0.05, 1], [0.3, 0.0, 0]];
    const cS = new THREE.Color("#efe2c4"), cR = new THREE.Color("#fff6e0"), cG = new THREE.Color("#7a6646"), cols = [cS, cR, cG];
    const pos = [], col = [], idx = [], M6 = prof.length;
    for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const nx = -tz, nz = tx;
      for (const [o, y, c] of prof) { pos.push(pts[i][0] + nx * o, sandY + 0.03 + y, pts[i][1] + nz * o); col.push(cols[c].r, cols[c].g, cols[c].b); }
      if (i < N) for (let k = 0; k < M6 - 1; k++) { const q = i * M6 + k; idx.push(q, q + M6, q + 1, q + 1, q + M6, q + M6 + 1); } }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); gg.setIndex(idx); gg.computeVertexNormals();
    const groove = add(gg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0, 0); groove.name = "groove";
    gg.setDrawRange(0, 0);
    // pantograph: x-rail (moves in z), z-rail (moves in x), carriage + stylus at the crossing
    const railY1 = hTop - 0.16, railY2 = hTop - 0.34;
    const xRail = new THREE.Group(), zRail = new THREE.Group(); drawerG.add(xRail, zRail);
    add(P.rbox(2 * inX + 0.5, 0.12, 0.2, 0.03), brassM, 0, railY1, 0, xRail);
    for (const sd of [-1, 1]) add(P.rbox(0.5, 0.22, 0.42, 0.05), brassM, sd * (inX + 0.15), railY1 + 0.02, 0, xRail);
    add(P.rbox(0.2, 0.12, -back + front + 0.35, 0.03), brassM, 0, railY2, (back + front) / 2, zRail);
    for (const z of [back - 0.05, front + 0.05]) add(P.rbox(0.42, 0.2, 0.4, 0.05), brassM, 0, railY2 + 0.02, z, zRail);
    const car = new THREE.Group(); drawerG.add(car);
    add(P.rbox(0.42, 0.5, 0.42, 0.06), new THREE.MeshPhysicalMaterial({ color: "#b98a3a", metalness: 0.85, roughness: 0.32, envMap: env || null }), 0, (railY1 + railY2) / 2, 0, car);
    add(new THREE.CylinderGeometry(0.035, 0.035, railY2 - sandY, 10), ironM, 0, (railY2 + sandY) / 2, 0, car);
    const tipC = add(new THREE.ConeGeometry(0.06, 0.18, 10), ironM, 0, sandY + 0.02, 0, car); tipC.rotation.x = PI;
    add(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshPhysicalMaterial({ color: "#5a1a12", roughness: 0.25, clearcoat: 0.8 }), 0, railY1 + 0.25, 0, car);
    P.shadowAll(drawerG); sand.castShadow = false; groove.castShadow = false;
    const set = (open, u) => {
      open = cl(open); u = cl(u);
      drawerG.position.set(0, 0, TRAY.front + open * DRAWER.openZ);
      leverG.userData.arm.rotation.x = open * DRAWER.leverTilt;
      const fi = u * N, i0 = Math.floor(fi); gg.setDrawRange(0, Math.min(N, i0) * (M6 - 1) * 6);
      const n = pathN(u), px = n[0] * S, pz = zc + (n[1] + 0.3) * S;
      xRail.position.z = pz; zRail.position.x = px; car.position.set(px, 0, pz);
    };
    set(0, 0);
    Object.assign(drawer, { group: drawerG, set, center: () => drawerG.localToWorld(V(0, sandY, zc)), lever: () => leverKnob.getWorldPosition(V()), stylus: () => car.localToWorld(V(0, sandY, 0)) });
  }

  // =====================================================================================================================
  // GARDEN TABLE PROPS: cork coaster + jam jar, copper kettle on a tilting stand (NOT under `world`: summer garden, no snow)
  const tableG = new THREE.Group(); tableG.name = "tableProps"; scene.add(tableG);
  const TY = BOARD.tableY, jar = {}, kettle = {};
  { const [jx, jz] = SPOT.coaster;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 0.5, 64), new THREE.MeshStandardMaterial({ map: noiseTile(101, 512, "#b98a58", [[4000, "120,80,40", 0.8, 2.5, 0.2, 0.5], [2500, "230,190,140", 0.8, 2, 0.2, 0.5]], [1, 1]), roughness: 0.95 }));
    cork.position.set(jx, TY + 0.25, jz); tableG.add(cork);
    const jg = new THREE.Group(); jg.position.set(jx, TY + 0.5, jz); tableG.add(jg);
    const Rj = JAR.R, Hj = JAR.H, neckR = Rj - 0.32, shoulder = Hj - 1.55;
    // glass: thin clear shell (low opacity) + Fresnel/specular-driven alpha = crisp rim highlights, no milky veil
    const glassM = new THREE.MeshStandardMaterial({ color: "#f2fbff", roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.8 });
    glassM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
      { vec3 vv = normalize(vViewPosition); float ndv = abs(dot(normalize(normal), vv)); float fr = pow(1.0 - ndv, 4.0);
        vec3 spec = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float sl = dot(spec, vec3(0.3333));
        outgoingLight += vec3(0.9, 0.96, 1.0) * fr * 0.7;
        diffuseColor.a = clamp(diffuseColor.a + fr * 0.6 + sl * 0.55, 0.0, 0.9); }
      #include <opaque_fragment>`); };
    glassM.customProgramCacheKey = () => "efGlass";
    const prof = [[0.001, 0.0], [Rj - 0.35, 0.0], [Rj - 0.08, 0.06], [Rj, 0.4], [Rj, shoulder - 0.4], [Rj - 0.06, shoulder - 0.05], [neckR + 0.25, shoulder + 0.35], [neckR, shoulder + 0.55], [neckR, Hj - 0.05], [neckR - 0.06, Hj]].map(([r, y]) => new THREE.Vector2(r, y));
    const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), glassM); glass.renderOrder = 2; glass.castShadow = false; jg.add(glass);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(Rj - 0.12, Rj - 0.3, 0.45, 64), glassM); bottom.position.y = 0.23; bottom.renderOrder = 2; bottom.castShadow = false; jg.add(bottom);
    for (const y of [shoulder + 0.85, shoulder + 1.15]) { const th = new THREE.Mesh(new THREE.TorusGeometry(neckR + 0.02, 0.05, 6, 64), glassM); th.rotation.x = PI / 2; th.position.y = y; th.renderOrder = 2; jg.add(th); }
    // jam: deep red-orange, glossy, slightly self-lit so it reads through the glass
    const jamTex = noiseTile(111, 512, "#a81e0a", [[900, "90,6,4", 3, 14, 0.25, 0.55], [260, "220,80,20", 2, 6, 0.15, 0.35], [220, "60,4,3", 2, 7, 0.35, 0.65]], [2, 1]);
    const jamM = new THREE.MeshPhysicalMaterial({ map: jamTex, roughness: 0.18, clearcoat: 0.6, emissive: new THREE.Color("#8a2404"), emissiveIntensity: 0.75 });
    const jamH = shoulder - 1.0, jam = new THREE.Mesh(new THREE.CylinderGeometry(Rj - 0.14, Rj - 0.18, jamH, 64), jamM); jam.position.y = 0.45 + jamH / 2; jg.add(jam);
    const jamTop = new THREE.Mesh(new THREE.SphereGeometry(Rj - 0.14, 48, 8, 0, TAU, 0, 0.22), jamM); jamTop.scale.y = 0.6; jamTop.position.y = 0.45 + jamH - (Rj - 0.14) * 0.6 * Math.cos(0.22); jg.add(jamTop);
    // white mark on the glass shoulder (stays) + white tick on the lid rim (turns)
    const markA = -0.42, whiteM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.25 });
    const gm = new THREE.Mesh(P.rbox(0.18, 0.55, 0.05, 0.02), whiteM); gm.position.set(Math.sin(markA) * (Rj - 0.02), shoulder - 0.05, Math.cos(markA) * (Rj - 0.02)); gm.rotation.set(0, markA, 0); jg.add(gm);
    // lid: red ribbed skirt + domed top + embossed ring, tick mark, glint sprite
    const lidG = new THREE.Group(); const lidY0 = shoulder + 0.62; lidG.position.y = lidY0; jg.add(lidG);
    const lr = JAR.lidR, lh = JAR.lidH, skirt = new THREE.CylinderGeometry(lr, lr, lh, 540, 3, true);
    { const p = skirt.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), rib = 1 + 0.016 * (Math.pow(Math.abs(Math.cos(a * 45)), 0.35) - 0.5); p.setX(i, x * rib); p.setZ(i, z * rib); } skirt.computeVertexNormals(); }
    const redM = new THREE.MeshPhysicalMaterial({ color: "#c8261c", roughness: 0.28, metalness: 0.25, clearcoat: 0.7, emissive: new THREE.Color("#fff2e0"), emissiveIntensity: 0 });
    const sk = new THREE.Mesh(skirt, redM); sk.position.y = lh / 2; lidG.add(sk);
    const topP = [[0.001, lh + LID_FLAT], [lr - 0.16, lh + LID_FLAT], [lr - 0.05, lh + 0.04], [lr, lh - 0.02]].map(([r, y]) => new THREE.Vector2(r, y));
    lidG.add(new THREE.Mesh(new THREE.LatheGeometry(topP.reverse(), 96), redM));
    // rim material separate: the two lid edges glow in the tower's sun ochre while the lid is heated (ChatGPT review Nr. 5)
    const rimM = redM.clone(); rimM.emissive = new THREE.Color("#e2a64b"); rimM.emissiveIntensity = 0;
    const bead = new THREE.Mesh(new THREE.TorusGeometry(lr - 0.04, 0.09, 10, 120), rimM); bead.rotation.x = PI / 2; bead.position.y = lh - 0.02; lidG.add(bead);
    const emb = new THREE.Mesh(new THREE.RingGeometry(lr * 0.7, lr * 0.73, 96), new THREE.MeshStandardMaterial({ color: "#9e1a12", roughness: 0.5 })); emb.rotation.x = -PI / 2; emb.position.y = lh + LID_FLAT + 0.004; lidG.add(emb);   // flat printed ring, walkable
    const bot = new THREE.Mesh(new THREE.TorusGeometry(lr - 0.02, 0.07, 8, 120), rimM); bot.rotation.x = PI / 2; bot.position.y = 0.03; lidG.add(bot);
    const tick = new THREE.Mesh(P.rbox(0.18, lh * 0.8, 0.06, 0.02), whiteM); tick.position.set(Math.sin(markA) * (lr + 0.035), lh * 0.5, Math.cos(markA) * (lr + 0.035)); tick.rotation.y = markA; lidG.add(tick);
    const glintTex = canvasTex(128, 128, (x, W) => { const C = W / 2, g = x.createRadialGradient(C, C, 0, C, C, C); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.15, "rgba(255,245,220,0.8)"); g.addColorStop(1, "rgba(255,230,180,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, W); x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 3; x.beginPath(); x.moveTo(C, 4); x.lineTo(C, W - 4); x.moveTo(4, C); x.lineTo(W - 4, C); x.stroke(); });
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(3, 2.8, 2.5) }));
    glint.scale.setScalar(3.2); glint.position.set(-lr * 0.55, lh + 0.25, lr * 0.3); glint.visible = false; lidG.add(glint);
    P.shadowAll(jg); glass.castShadow = false; bottom.castShadow = false; glint.castShadow = false;
    // heat 0..1: rim ochre + lid widens a little (metal stretches more than glass), exaggerated for readability
    const set = ({ lidAngle = 0, hop = 0, glint: gk = 0, heat = 0, grow = 0 } = {}) => { lidG.rotation.y = lidAngle; lidG.position.y = lidY0 + hop; const sc = 1 + 0.045 * cl(grow); lidG.scale.set(sc, 1, sc);
      glint.visible = gk > 0.001; glint.material.opacity = cl(gk); redM.emissiveIntensity = 0.12 * cl(gk); rimM.emissiveIntensity = 1.6 * cl(heat); rimM.color.set(heat > 0.01 ? "#d0602a" : "#c8261c"); };
    Object.assign(jar, { group: jg, lid: lidG, set, lidPos: () => lidG.localToWorld(V(0, lh + LID_FLAT, 0)), glassMat: glassM, jamMat: jamM, top: () => LID_TOP });
  }
  { // copper kettle on a tilting stand with a hand crank; local +x points at the jar
    const [kx, kz] = SPOT.kettle, dx = SPOT.coaster[0] - kx, dz = SPOT.coaster[1] - kz, yaw = Math.atan2(-dz, dx);
    const kg = new THREE.Group(); kg.position.set(kx, TY, kz); kg.rotation.y = yaw; tableG.add(kg);
    const cuM = new THREE.MeshPhysicalMaterial({ color: "#d07a46", metalness: 0.9, roughness: 0.3, clearcoat: 0.3 }); if (env) { cuM.envMap = env; cuM.envMapIntensity = 1.2; }
    const stM = new THREE.MeshStandardMaterial({ color: "#2b2b2f", metalness: 0.6, roughness: 0.45 });
    const woodK = new THREE.MeshStandardMaterial({ map: woodTile(121, "#7a4e2c", "40,20,8", 256, 256, [1, 1]), roughness: 0.5 });
    const add = (geo, m, x, y, z, p = kg, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
    const yp = KET.yp, zU = 4.4;
    add(P.rbox(7.5, 0.6, 10.5, 0.2), woodK, -0.8, 0.3, 0);
    const rodK = (a, b, r, p = kg, m = stM) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); const o = add(new THREE.CylinderGeometry(r, r, L, 10), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, p); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
    for (const sd of [-1, 1]) { const z = sd * zU; rodK([-2.6, 0.6, z], [0, yp, z], 0.2); rodK([2.0, 0.6, z], [0, yp, z], 0.2); rodK([-1.6, 4.5, z], [1.25, 4.5, z], 0.12);
      add(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 18), cuM, 0, yp, z, kg, PI / 2); }
    const tiltG = new THREE.Group(); tiltG.position.set(0, yp, 0); kg.add(tiltG);
    const bp = [[0.001, -3.0], [2.4, -3.0], [3.1, -2.6], [3.4, -1.4], [3.35, 0.2], [3.0, 1.4], [2.2, 2.25], [1.7, 2.5]].map(([r, y]) => new THREE.Vector2(r, y));
    add(new THREE.LatheGeometry(bp, 64), cuM, 0, 0, 0, tiltG);
    add(new THREE.SphereGeometry(1.8, 40, 12, 0, TAU, 0, PI / 2), cuM, 0, 2.45, 0, tiltG).scale.y = 0.45;
    add(new THREE.SphereGeometry(0.45, 18, 12), woodK, 0, 3.4, 0, tiltG);
    add(new THREE.TorusGeometry(3.38, 0.09, 8, 64), cuM, 0, -1.4, 0, tiltG, PI / 2);
    for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 14), stM, 0, 0, sd * 3.5, tiltG, PI / 2);
    const handle = new THREE.TorusGeometry(1.6, 0.18, 10, 32, PI * 1.1); add(handle, woodK, -3.35, 0.6, 0, tiltG, 0, 0, PI / 2 - 0.15);
    const sp = new THREE.CatmullRomCurve3([[2.9, -1.4, 0], [4.6, -0.8, 0], [6.3, 0.4, 0], [7.7, 1.7, 0], [8.6, 2.55, 0]].map((a) => V(...a)));
    add(new THREE.TubeGeometry(sp, 40, 0.3, 14, false), cuM, 0, 0, 0, tiltG);
    add(new THREE.TorusGeometry(0.3, 0.06, 8, 20), cuM, 8.6, 2.55, 0, tiltG, 0, PI / 2 - 0.7, 0);
    const tip = new THREE.Object3D(); tip.position.set(8.75, 2.6, 0); tiltG.add(tip);
    // tilt gear on the front (-z local) side, driven by a vertical brass rod from a bevel box on the base
    const brM = new THREE.MeshStandardMaterial({ color: "#c9a24a", metalness: 0.9, roughness: 0.28 }); if (env) { brM.envMap = env; brM.envMapIntensity = 1.3; }
    const crankG = new THREE.Group(); crankG.position.set(0, yp, -zU - 0.5); kg.add(crankG);
    add(new THREE.CylinderGeometry(1.2, 1.2, 0.22, 32), cuM, 0, 0, 0, crankG, PI / 2);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; add(P.rbox(0.18, 0.3, 0.2, 0.03), cuM, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, crankG, 0, 0, a); }
    add(P.rbox(0.5, 0.18, 0.18, 0.05), brM, 0, 0, -0.18, crankG);                         // spoke = visible rotation cue
    const zR = -zU - 1.15;
    rodK([0, 0.35, zR], [0, yp - 1.25, zR], 0.11, kg, brM);
    add(P.rbox(0.7, 0.6, 0.7, 0.1), brM, 0, 0.35, zR); add(P.rbox(0.5, 0.5, 0.6, 0.08), brM, 0, yp - 1.25, zR + 0.15);
    rodK([0, yp - 1.25, zR + 0.15], [0, yp - 1.25, -zU - 0.4], 0.08, kg, brM);
    // HAND CRANK on the helper's side of the jar: brass post outside the cork, hub ~0.9 above the flat lid top,
    // wheel facing the jar, grip handle ~0.5 outside the lid rim (reachable from the lid). A drive shaft runs low around
    // the coaster (+z side, with knuckle joints) to the bevel box on the kettle stand.
    const [jx, jz] = SPOT.coaster, ux0 = SPOT.helper[0] - jx, uz0 = SPOT.helper[1] - jz, uL = Math.hypot(ux0, uz0), ux = ux0 / uL, uz = uz0 / uL;
    const postR = 5.7, hubR = 5.42, hubY = LID_TOP + 0.9, armL = 0.25;
    const postG = new THREE.Group(); postG.position.set(jx + ux * postR, TY, jz + uz * postR); postG.rotation.y = Math.atan2(-ux, -uz); tableG.add(postG);   // local +z -> jar
    const padd = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => add(geo, m, x, y, z, postG, rx, ry, rz);
    padd(new THREE.CylinderGeometry(0.55, 0.62, 0.22, 24), brM, 0, 0.11, 0);
    padd(new THREE.CylinderGeometry(0.15, 0.17, hubY - TY, 14), brM, 0, (hubY - TY) / 2, 0);
    for (const k of [0.33, 0.66]) padd(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16), brM, 0, (hubY - TY) * k, 0);
    padd(P.rbox(0.55, 0.6, 0.6, 0.1), brM, 0, 0.3, 0);                                      // bevel box at the foot
    padd(P.rbox(0.42, 0.5, postR - hubR + 0.3, 0.08), brM, 0, hubY - TY, (postR - hubR) / 2 - 0.05);   // hub bracket
    const wheel = new THREE.Group(); wheel.position.set(0, hubY - TY, postR - hubR + 0.12); postG.add(wheel);
    add(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 28), brM, 0, 0, 0, wheel, PI / 2);
    add(new THREE.TorusGeometry(0.34, 0.035, 8, 28), brM, 0, 0, 0.0, wheel);
    add(P.rbox(0.09, armL + 0.08, 0.06, 0.025), brM, 0, armL / 2, 0.06, wheel);
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 10), woodK, 0, armL, 0.25, wheel, PI / 2);
    const grip = new THREE.Object3D(); grip.position.set(0, armL, 0.3); wheel.add(grip);
    // drive shaft: post foot -> around the coaster at r 6.45 (+z side) -> kettle bevel box
    kg.updateMatrixWorld(true); tableG.updateMatrixWorld(true);
    const kl = (x, y, z) => tableG.worldToLocal(kg.localToWorld(V(x, y, z)));
    const aH = Math.atan2(uz, ux), aK = Math.atan2(SPOT.kettle[1] - jz, SPOT.kettle[0] - jx);   // helper / kettle angle around the jar
    let dA = aK - aH; while (dA > PI) dA -= TAU; while (dA < -PI) dA += TAU;                  // short way round (= +z side here)
    const pts = [V(jx + ux * postR, TY + 0.3, jz + uz * postR)];
    for (let i = 1; i <= 3; i++) { const a = aH + dA * (i / 4); pts.push(V(jx + Math.cos(a) * 6.45, TY + 0.3, jz + Math.sin(a) * 6.45)); }
    pts.push(kl(3.6, 0.3, zR - 0.4), kl(0, 0.35, zR));
    for (let i = 0; i < pts.length - 1; i++) { rodK(pts[i].toArray(), pts[i + 1].toArray(), 0.085, tableG, brM); if (i > 0) add(new THREE.SphereGeometry(0.17, 12, 8), brM, pts[i].x, pts[i].y, pts[i].z, tableG); }
    // water stream + droplets + steam
    const waterM = new THREE.MeshStandardMaterial({ color: "#d8f0ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, emissive: new THREE.Color("#7ab8d8"), emissiveIntensity: 0.35, depthWrite: false });
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.85, 1, 12, 1, true), waterM); stream.visible = false; tableG.add(stream);
    const drops = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), waterM); m.visible = false; tableG.add(m); return m; });
    const steamTex = canvasTex(128, 128, (x, W) => { const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, W, W); });
    const steam = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; tableG.add(s); return s; });
    P.shadowAll(kg); P.shadowAll(postG); stream.castShadow = false;
    const tw = V(), up = V(0, 1, 0);
    let tNow = 0;
    const set = ({ tilt = 0, water = 0, steam: steamK = 0 } = {}) => {
      tiltG.rotation.z = -tilt; crankG.rotation.z = -tilt * KET.crankRatio; wheel.rotation.z = PI / 2 - tilt * KET.handRatio;
      kg.updateMatrixWorld(true); tip.getWorldPosition(tw);
      const lidTop = jar.top(), wk = cl(water);
      stream.visible = wk > 0.01;
      if (stream.visible) { const r = 0.16 * Math.sqrt(wk), fall = tw.y - lidTop; stream.position.set(tw.x - 0.05, (tw.y + lidTop) / 2, tw.z + 0.03); stream.scale.set(r, Math.max(0.01, fall), r); stream.quaternion.identity(); }
      drops.forEach((d, i) => { d.visible = wk > 0.2; if (!d.visible) return; const ph = ((tNow * 1.6 + i / drops.length) % 1), a = i * 2.4; d.position.set(tw.x + Math.cos(a) * ph * 1.3, lidTop + 0.1 + 1.1 * ph * (1 - ph) * 3, tw.z + Math.sin(a) * ph * 1.3); d.scale.setScalar(1 - ph * 0.6); });
      const sk = Math.max(wk, cl(steamK));
      steam.forEach((s, i) => { const ph = ((tNow * 0.35 + i / steam.length) % 1); s.visible = sk > 0.02; s.material.opacity = 0.32 * sk * Math.sin(PI * ph); const c = jar.lidPos();
        s.position.set(c.x + Math.sin(i * 2.1 + tNow * 0.6) * 1.2 + ph * 0.8, c.y + 0.6 + ph * 5.5, c.z + Math.cos(i * 1.7) * 1.0); s.scale.setScalar(1.2 + ph * 3.2); });
    };
    Object.assign(kettle, { group: kg, tiltGroup: tiltG, set, crank: () => { postG.updateMatrixWorld(true); return grip.getWorldPosition(V()); }, crankHub: () => wheel.getWorldPosition(V()), spoutTip: () => tip.getWorldPosition(V()), _t: (t) => { tNow = t; } });
  }

  // =====================================================================================================================
  // THE MINIATURE: tabletop (side/back strata skirts + resin cut of the Seine) + outdoor garden
  const resin = [{ axis: "x", at: BOARD.x0, from: SEINE.z0, to: SEINE.z1, y0: BED_Y, y1: SEINE.y }, { axis: "x", at: BOARD.x1, from: SEINE.z0, to: SEINE.z1, y0: BED_Y, y1: SEINE.y }];
  const TT = buildTabletop(scene, { clipRoot: null, heightAt, bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin, outdoor: true, pencil: null, pots: [] });
  TT.group.traverse((o) => { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (bb.min.z > BOARD.z1 - 0.2 && bb.max.z < BOARD.z1 + 0.2 && bb.max.x - bb.min.x > 10) o.visible = false; });   // front skirt: the drawer lives there
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });

  // ------------------------------------------------ snow (board only; water + lupe dial excluded)
  snowifyTree(world);

  // =====================================================================================================================
  // UPDATE (pure function of the voice frame)
  const tipTrail = (f) => { const pts = []; for (let i = 19; i >= 0; i--) { const n = tipN(Math.max(0, f - i)); pts.push([n[0], n[1]]); } return pts; };
  const kettleTilt = (f) => 0.42 * Math.max(waterK(f), ramp(f, K.hot2 - 14, K.hot2 - 2) * (1 - ramp(f, K.stretches - 2, K.stretches + 14)));
  const update = (f, t = f / 30, camera) => {
    water.userData.update(t);
    TU.uT.value = t; TU.uSway.value = 1 + 3.5 * gustK(f);
    smoke(t);
    const bx = SPOT.boat[0] + 0.019 * f;
    boat.position.set(bx, SEINE.y + 0.05 + 0.03 * Math.sin(t * 1.3), SPOT.boat[1]); boat.rotation.set(0.01 * Math.sin(t * 1.1), 0, 0.015 * Math.sin(t * 0.9));
    boat.userData.flag.rotation.y = 0.25 * Math.sin(t * 3.1); mastG.userData.pennant.rotation.y = 0.3 * Math.sin(t * 2.3) + 0.4 * gustK(f) * Math.sin(t * 7);
    drawer.set(drawerOpen(f), drawU(f));
    demo.set(rivetK(f));
    { const pts = tipTrail(f); dial.draw(pts); }
    const hop = f >= PLOP && f < PLOP + 9 ? 0.35 * Math.sin(PI * (f - PLOP) / 9) : 0;
    jar.set({ lidAngle: lidTurn(f), hop, glint: ramp(f, GLINT - 4, GLINT + 3) * (1 - ramp(f, GLINT + 18, GLINT + 34)) });
    kettle._t(t); kettle.set({ tilt: kettleTilt(f), water: waterK(f) });
  };
  update(0, 0);
  console.log("[eiffelworld] build ms", Math.round(performance.now() - t0));
  return { world, water, heightAt, od: OD, tt: TT, plinth, rim: rimG, lever: leverG, mast: mastG, bridge: bridgeG, boat, houses, trees: treeSet,
    lupe, drawer, demo, jar, kettle, table: tableG, update, tipTrail };
}
