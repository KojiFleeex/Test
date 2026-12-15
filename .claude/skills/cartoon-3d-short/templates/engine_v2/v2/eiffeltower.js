// eiffeltower.js - the 42-cm DIORAMA Eiffel tower for "Why The Eiffel Tower Grows In Summer" (contract: stories/eiffel_layout.js).
// Hand-built wrought-iron lattice: every lattice member is an instance of a few thin bevelled prisms between two SHARED NODES.
// Deformation (bend = tip offset, grow = extra tip height) moves the nodes first (pure shear: x += bx*(y/H)^2, z += bz*(y/H)^2,
// y += grow*(y/H)^2), then every member matrix is re-derived from its two deformed end nodes -> members never separate.
// Platforms / railings / lantern are rigid groups translated with the deformed node at their height (shear keeps them level,
// so the engineer's deck stays flat), the antenna is a node chain like the lattice.
//
//   import { buildEiffelTower } from "./eiffeltower.js";
//   const T = buildEiffelTower(scene, { look });
//   per frame: T.set({ bend: bendAt(f), grow: growAt(f), heat: heatK(f), sun: sunSideK(f), shade: shadeSideK(f), strut: strutK(f), time: f / 30 });
//   T.tip() -> world Vector3 of the deformed antenna tip;  T.deckY() -> top deck height (incl. grow);  T.edge(-1|+1) -> 32 world points
//   along the deformed outer edge of the FRONT (+z) face, ground -> top platform (chalk lines).  T.deckCenter() -> world deck centre.
//
// HEAT LAYER: one shader patch on all tower materials (chained BEFORE snowify): left of the (deformed) tower axis ochre #E2A64B +
// soft emissive + slow shimmer, right slate #4F6F8F with diagonal world hatch. heat 0 and strut 0 = the untouched material.
// STRUT MODEL: strut darkens + desaturates the lattice (opaque) and draws two glowing edge struts (TubeGeometry along T.edge,
// drawn on bottom -> top while strut rises): left ochre, right slate. Both lie exactly on the deformed edge line; the left (sunny)
// one runs up to the deck, the right (shady) one ends short by edgeStretch*(bend[0]/1.3) of its height (didactic exaggeration:
// the real length difference from the bend is ~1 %), so with bend[0] > 0 the left strut is visibly longer.
import * as THREE from "three";
import { TOWER, towerHalfW } from "./stories/eiffel_layout.js";
import { snowify } from "./snow.js";
import { rng, rbox, Pool } from "./props.js";

const H = TOWER.H, P1 = TOWER.p1, P2 = TOWER.p2, P3 = TOWER.p3, R3 = TOWER.p3R, ARCH = TOWER.arch, LEG = TOWER.base / 2;
const hwO = towerHalfW;                                     // outer half width at y (contract)
const legW = (y) => 1.55 - 0.55 * Math.min(1, y / P2);     // leg half width (cross-section) 1.55 at the ground .. 1.0 at P2
const legD = (y) => hwO(y) - legW(y);                       // leg centre distance from the axis (per axis) = 7.95 at y 0
const DECK_BOT = P3 - 0.22;                                 // underside of the top deck slab
const lerp = (a, b, t) => a + (b - a) * t;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ geometry: unit members (along +Y, -0.5..0.5)
function chamferPrism(ch = 0.2) {         // 1x1 cross-section with chamfered long edges (8 bevel faces catch light), flat caps
  const c = 0.5 - ch, pts = [[0.5, -c], [0.5, c], [c, 0.5], [-c, 0.5], [-0.5, c], [-0.5, -c], [-c, -0.5], [c, -0.5]];
  const pos = [], nrm = [];
  const push = (p, n) => { pos.push(...p); nrm.push(...n); };
  for (let i = 0; i < 8; i++) {
    const a = pts[i], b = pts[(i + 1) % 8], nx = (b[1] - a[1]), nz = (a[0] - b[0]), l = Math.hypot(nx, nz);
    // side quad (x, z = cross-section; outward normal); winding CCW from outside
    const n = [nx / l, 0, nz / l];
    const A0 = [a[0], -0.5, a[1]], B0 = [b[0], -0.5, b[1]], A1 = [a[0], 0.5, a[1]], B1 = [b[0], 0.5, b[1]];
    push(A0, n); push(A1, n); push(B1, n); push(A0, n); push(B1, n); push(B0, n);
  }
  for (const [y, s] of [[0.5, 1], [-0.5, -1]]) for (let i = 1; i < 7; i++) {
    const a = pts[0], b = pts[i], c2 = pts[i + 1];
    if (s > 0) { push([a[0], y, a[1]], [0, 1, 0]); push([c2[0], y, c2[1]], [0, 1, 0]); push([b[0], y, b[1]], [0, 1, 0]); }
    else { push([a[0], y, a[1]], [0, -1, 0]); push([b[0], y, b[1]], [0, -1, 0]); push([c2[0], y, c2[1]], [0, -1, 0]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  // fix winding of side quads if inverted (keep normals authoritative)
  return g;
}
function lAngle() {                        // L-angle iron (two flanges) for the diagonals: reads as real angle iron up close
  const a = new THREE.BoxGeometry(1, 1, 0.34).translate(0, 0, 0.33), b = new THREE.BoxGeometry(0.34, 1, 1).translate(0.33, 0, 0);
  const g = mergeSimple([a, b]); return g;
}
function mergeSimple(gs) {
  const pos = [], nrm = [];
  for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nrm.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3)); return g;
}

// ------------------------------------------------------------------ the shader patch (heat + strut)
function heatPatch(mat, U) {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vHeatW;\nvoid main() {")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 hw4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n hw4 = instanceMatrix * hw4;\n#endif\n vHeatW = (modelMatrix * hw4).xyz; }");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", `uniform float uHeat, uSun, uShade, uStrut, uTime; uniform vec2 uBend; uniform vec4 uTw; varying vec3 vHeatW;
void main() {
  float hY = clamp((vHeatW.y - uTw.w) / uTw.z, 0.0, 1.3);
  float hSide = vHeatW.x - (uTw.x + uBend.x * hY * hY);
  float hL = 1.0 - smoothstep(-1.4, 1.4, hSide);
  float hWarm = uHeat * uSun * hL, hCool = uHeat * uShade * (1.0 - hL);
  float hSh = sin(uTime * 1.9 + vHeatW.y * 1.3 - vHeatW.x * 0.7) * sin(uTime * 1.1 - vHeatW.y * 0.45 + 1.7);
  float hHatch = smoothstep(0.12, 0.2, abs(fract((vHeatW.x + vHeatW.y) * 1.25) - 0.5));
  const vec3 hOchre = vec3(0.761, 0.381, 0.069), hSlate = vec3(0.078, 0.159, 0.275), hGB = vec3(0.034, 0.027, 0.023);`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  diffuseColor.rgb = mix(diffuseColor.rgb, hOchre * (1.0 + 0.06 * hSh), hWarm * 0.94);
  diffuseColor.rgb = mix(diffuseColor.rgb, hSlate * mix(0.22, 1.2, hHatch), hCool * 0.95);
  { float g = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(g), hGB, 0.8), uStrut * 0.9); }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  totalEmissiveRadiance += hOchre * hWarm * (0.34 + 0.07 * hSh) + hSlate * hCool * 0.16 * hHatch;
  totalEmissiveRadiance *= 1.0 - 0.85 * uStrut;`);
  };
  mat.customProgramCacheKey = () => prevKey() + "|eiffelHeat";
  mat.needsUpdate = true;
  return mat;
}

// ================================================================== builder
export function buildEiffelTower(scene, { look, seed = 89, edgeStretch = 0.08 } = {}) {
  const R = rng(seed);
  const group = new THREE.Group(); group.name = "eiffelTower"; group.position.set(TOWER.x, 0, TOWER.z); scene.add(group);
  const U = { uHeat: { value: 0 }, uSun: { value: 0 }, uShade: { value: 0 }, uStrut: { value: 0 }, uTime: { value: 0 },
    uBend: { value: new THREE.Vector2() }, uTw: { value: new THREE.Vector4(TOWER.x, TOWER.z, H, 0) } };
  const std = (color, rough, metal, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough, metalness: metal, ...o });
  const mat = {
    iron: std("#7c583d", 0.62, 0.2),
    joint: std("#56392a", 0.6, 0.3),
    deck: std("#7e654f", 0.82, 0.15),
    frieze: std("#5e412d", 0.62, 0.3),
    relief: std("#87633f", 0.5, 0.4),
    brass: std("#d0a54c", 0.3, 0.9),
    stone: std("#d7cab0", 0.88, 0.0),
    glass: std("#2f4258", 0.12, 0.4, { emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0.12 }),
    lamp: std("#fff0c8", 0.3, 0.0, { emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0.9 }),
  };
  for (const k of ["iron", "joint", "deck", "frieze", "relief", "brass"]) heatPatch(mat[k], U);
  for (const k of ["iron", "joint", "deck", "frieze", "relief", "brass", "stone"]) snowify(mat[k]);
  const flagM = ["#24418f", "#f4f1ea", "#c8312a"].map((c) => std(c, 0.7, 0, { side: THREE.DoubleSide }));

  // ---------------------------------------------------------------- nodes + members
  const NB = [];                                               // base node positions (tower-local)
  const node = (x, y, z) => { NB.push(x, y, z); return NB.length / 3 - 1; };
  const CLS = {};                                              // member classes
  const geoPrism = chamferPrism(0.22), geoAngle = lAngle(), geoBox = new THREE.BoxGeometry(1, 1, 1);
  const cls = (name, geo, m) => (CLS[name] = { name, geo, mat: m, a: [], b: [], sx: [], sz: [], n: [], ext: [], col: [] });
  cls("chord", geoPrism, mat.iron); cls("inset", geoPrism, mat.iron); cls("mid", geoBox, mat.iron); cls("tie", geoBox, mat.iron);
  cls("diag", geoAngle, mat.iron); cls("arch", geoPrism, mat.iron); cls("lace", geoBox, mat.iron); cls("ant", geoPrism, mat.iron);
  cls("belt", geoPrism, mat.joint);
  const memb = (c, a, b, sx, sz, n, ext = 0.5) => {
    const C = CLS[c]; C.a.push(a); C.b.push(b); C.sx.push(sx); C.sz.push(sz ?? sx); C.n.push(n[0], n[1], n[2]); C.ext.push(ext);
    const k = 1 + R.s(0.06); C.col.push(k, k * (1 + R.s(0.02)), k);
  };
  // node attachments (gusset plates, antenna rings): fixed orientation, translated with the deformed node
  const ATT = {};
  const att = (name, geo, m) => (ATT[name] = { geo, mat: m, node: [], off: [], rot: [] });
  att("plate", new THREE.BoxGeometry(1, 1, 1), mat.joint); att("ring", new THREE.CylinderGeometry(0.5, 0.5, 1, 16), mat.iron);
  const plate = (name, nd, off, q, s) => { const A = ATT[name]; A.node.push(nd); A.off.push(off); A.rot.push({ q, s }); };
  // rivets: attached to members (t along, ox/oz in member frame)
  const RIV = { geo: new THREE.SphereGeometry(0.5, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat: mat.joint, cls: [], idx: [], t: [], ox: [], oz: [] };

  const FN = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];                    // face normals (ring faces 0..3)
  const CN = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]].map(([x, y, z]) => [x / Math.SQRT2, 0, z / Math.SQRT2]);
  const CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

  /** a 16-node ring: square half width w around (cx, cz): per face [corner, inset, mid, inset] */
  function ring(cx, y, cz, w, inset) {
    const a = cl(inset / (2 * w), 0.06, 0.3), ids = [];
    for (let f = 0; f < 4; f++) {
      const A = CORNER[f], B = CORNER[(f + 1) % 4];
      for (const t of [0, a, 0.5, 1 - a]) ids.push(node(cx + w * lerp(A[0], B[0], t), y, cz + w * lerp(A[1], B[1], t)));
    }
    return ids;
  }
  /** lattice column through rings: verticals, ties, X / zigzag diagonals, gussets. th = {chord, inset, mid, tie, diag}(y) */
  function column(rings, ys, th, { beltAt = [], rivetAbove = 1e9, plates = true } = {}) {
    for (let k = 0; k < rings.length; k++) {
      const r = rings[k], y = ys[k], T = th(y), belt = beltAt.some((b) => Math.abs(b - y) < 0.01);
      for (let j = 0; j < 16; j++) {
        const f = j >> 2, kk = j & 3, jn = (j + 1) % 16;
        // horizontal tie along the face
        memb(belt ? "belt" : "tie", r[j], r[jn], belt ? T.tie * 2.2 : T.tie, belt ? T.tie * 1.4 : T.tie * 0.8, FN[f], 0.1);
        if (k + 1 < rings.length) {
          const r2 = rings[k + 1];
          if (kk === 0) memb("chord", r[j], r2[j], T.chord, T.chord, CN[f]);
          else if (kk === 2) memb("mid", r[j], r2[j], T.mid, T.mid * 0.7, FN[f]);
          else memb("inset", r[j], r2[j], T.inset, T.inset * 0.8, FN[f]);
          const narrow = kk === 0 || kk === 3;
          if (narrow) { if (k % 2) memb("diag", r[j], r2[jn], T.diag, T.diag, FN[f], 0.05); else memb("diag", r[jn], r2[j], T.diag, T.diag, FN[f], 0.05); }
          else { memb("diag", r[j], r2[jn], T.diag, T.diag, FN[f], 0.05); memb("diag", r[jn], r2[j], T.diag, T.diag, FN[f], 0.05); }
          if (kk === 0 && (y + ys[k + 1]) / 2 > rivetAbove) {           // rivet rows on the corner chords (hook close-up)
            const C = CLS.chord, nR = Math.max(4, Math.round((ys[k + 1] - y) / 0.16));
            for (let i = 0; i < nR; i++) for (const ox of [-0.3, 0.3]) { RIV.cls.push("chord"); RIV.idx.push(C.a.length - 1); RIV.t.push((i + 0.5) / nR); RIV.ox.push(ox); RIV.oz.push(0.5); }
          }
        }
        if (plates && kk === 0) for (const ff of [f, (f + 3) % 4]) plate("plate", r[j], { n: FN[ff], d: T.chord * 0.5 + 0.012 }, ff, [T.chord * 1.25, T.chord * 1.5, 0.03]);
      }
    }
  }

  // ---- four legs (0 .. P2)
  const legYs = []; for (let i = 0; i <= 5; i++) legYs.push((P1 * i) / 5); for (let i = 1; i <= 5; i++) legYs.push(P1 + ((P2 - P1) * i) / 5);
  const legTh = (y) => { const t = y / P2; return { chord: lerp(0.34, 0.26, t), inset: lerp(0.17, 0.13, t), mid: 0.11, tie: 0.085, diag: 0.075 }; };
  const legRings = [];
  for (const [sx, sz] of CORNER) {
    const rings = legYs.map((y) => ring(sx * legD(y), y, sz * legD(y), legW(y), 0.45));
    column(rings, legYs, legTh, { beltAt: [P1, P2] });
    legRings.push(rings);
  }
  // ---- shaft (P2 .. deck underside): single square lattice column, panel height ~ its width
  const shYs = [P2]; { let y = P2; while (y < DECK_BOT - 0.6) { y += cl(hwO(y) * 0.95, 0.95, 2.7); shYs.push(y); } }
  { const s = (DECK_BOT - P2) / (shYs[shYs.length - 1] - P2); for (let i = 1; i < shYs.length; i++) shYs[i] = P2 + (shYs[i] - P2) * s; }
  const shTh = (y) => { const t = (y - P2) / (P3 - P2); return { chord: lerp(0.3, 0.17, t), inset: lerp(0.15, 0.1, t), mid: lerp(0.1, 0.07, t), tie: lerp(0.08, 0.06, t), diag: lerp(0.07, 0.05, t) }; };
  const shRings = shYs.map((y) => ring(0, y, 0, hwO(y), 0.5));
  column(shRings, shYs, shTh, { beltAt: [shYs[3], shYs[6], shYs[shYs.length - 1]].filter(Boolean), rivetAbove: 29 });

  // ---- four first-level arches + spandrels (outer face planes, between the leg pairs)
  {
    const ysp = 1.1, N = 22, dep = 0.55, yG = P1 - 0.95;
    for (let s = 0; s < 4; s++) {
      // side frame: u = along the face (x for front), v = outward axis (z for front)
      const ux = [1, 0, -1, 0][s], uz = [0, -1, 0, 1][s], vx = [0, 1, 0, -1][s], vz = [1, 0, -1, 0][s], nrm = [vx, 0, vz];
      const P = (u, y, inward = 0.2) => { const v = hwO(y) - inward; return node(ux * u + vx * v, y, uz * u + vz * v); };
      const Xs = legD(ysp) - legW(ysp) + 0.25, B = ARCH - ysp;
      const intr = [], extr = [];
      for (let i = 0; i <= N; i++) {
        const th = Math.PI * (1 - i / N), cx = Math.cos(th), sy = Math.sin(th);
        const x = Xs * cx, y = ysp + B * sy;
        let nx = cx / Xs, ny = sy / B; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
        intr.push(P(x, y)); extr.push(P(x + nx * dep, y + ny * dep));
      }
      for (let i = 0; i < N; i++) {
        memb("arch", intr[i], intr[i + 1], 0.3, 0.2, nrm, 0.1); memb("arch", extr[i], extr[i + 1], 0.24, 0.18, nrm, 0.1);
        memb("lace", intr[i], extr[i + 1], 0.06, 0.05, nrm, 0.02); memb("lace", extr[i], intr[i + 1], 0.06, 0.05, nrm, 0.02);
        if (i > 0) memb("lace", intr[i], extr[i], 0.06, 0.05, nrm, 0.02);
      }
      // spandrels: hangers from the extrados to the girder under the frieze + X between hangers
      const top = [], bot = [];
      for (let i = 1; i < N; i += 2) {
        const e = extr[i]; const ex = NB[e * 3] * ux + NB[e * 3 + 2] * uz, ey = NB[e * 3 + 1];
        if (ey > yG - 0.35) continue;
        bot.push(e); top.push(P(ex, yG));
      }
      for (let i = 0; i < top.length; i++) {
        memb("mid", bot[i], top[i], 0.1, 0.08, nrm, 0.05);
        if (i + 1 < top.length) { memb("tie", top[i], top[i + 1], 0.16, 0.12, nrm, 0.05); memb("lace", bot[i], top[i + 1], 0.05, 0.04, nrm, 0.02); memb("lace", top[i], bot[i + 1], 0.05, 0.04, nrm, 0.02); }
      }
      // girder ends into the legs
      const gl = P(-(legD(yG) - legW(yG) + 0.2), yG), gr = P(legD(yG) - legW(yG) + 0.2, yG);
      memb("tie", gl, top[0], 0.16, 0.12, nrm, 0.05); memb("tie", top[top.length - 1], gr, 0.16, 0.12, nrm, 0.05);
    }
  }

  // ---- top deck consoles: ring under the deck edge, braced down to the shaft
  const conRing = [], conY = DECK_BOT - 0.28;
  { const kLow = shYs.findIndex((y) => y > DECK_BOT - 3.2); const low = shRings[Math.max(1, kLow)], topR = shRings[shRings.length - 1];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI * 3 / 4, rr = R3 / Math.cos(Math.PI / 8) - 0.35; conRing.push(node(Math.cos(a) * rr, conY, Math.sin(a) * rr)); }
    // octagon vertex i: angle -135deg + i*45deg -> corners at i even = ring corner (j = 0,4,8,12), odd = mid of a face
    const ringIdx = [0, 2, 4, 6, 8, 10, 12, 14];
    for (let i = 0; i < 8; i++) {
      const j = ringIdx[i], f = j >> 2, n = (j & 3) === 0 ? CN[f] : FN[f];
      memb("chord", low[j], conRing[i], 0.16, 0.13, n, 0.2);          // raking console strut
      memb("tie", topR[j], conRing[i], 0.13, 0.13, n, 0.1);           // joist under the deck
      memb("tie", conRing[i], conRing[(i + 1) % 8], 0.12, 0.16, n, 0.1);
      memb("lace", low[j], conRing[(i + 1) % 8], 0.05, 0.05, n, 0.02);
    }
  }
  // ---- antenna: node chain from the lantern top to H
  const antYs = [36.45, 37.6, 38.7, 39.8, 40.9, H], antN = antYs.map((y) => node(0, y, 0));
  for (let i = 0; i + 1 < antN.length; i++) { const t = i / (antN.length - 2); memb("ant", antN[i], antN[i + 1], lerp(0.22, 0.07, t), lerp(0.22, 0.07, t), [0, 0, 1], 0.06); }
  plate("ring", antN[1], { n: [0, 1, 0], d: 0 }, -1, [0.5, 0.07, 0.5]); plate("ring", antN[3], { n: [0, 1, 0], d: 0 }, -1, [0.34, 0.06, 0.34]);
  { const gy = P3 + 1.12, base = [0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; return node(Math.cos(a) * 0.7, gy, Math.sin(a) * 0.7); });
    for (const b of base) { memb("lace", b, antN[2], 0.035, 0.035, [0, 0, 1], 0.02); memb("lace", b, antN[0], 0.05, 0.05, [0, 0, 1], 0.02); } }   // guy rods
  const tipN = antN[antN.length - 1];

  // ---------------------------------------------------------------- instanced meshes
  const NV = NB.length / 3, ND = new Float32Array(NV * 3);
  const IM = [];
  for (const C of Object.values(CLS)) {
    if (!C.a.length) continue;
    const im = new THREE.InstancedMesh(C.geo, C.mat, C.a.length); im.name = "tw_" + C.name;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const col = new THREE.Color(); for (let i = 0; i < C.a.length; i++) im.setColorAt(i, col.setRGB(C.col[i * 3], C.col[i * 3 + 1], C.col[i * 3 + 2]));
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; group.add(im); C.im = im; IM.push(im);
    C.basis = new Float32Array(C.a.length * 12);                 // x, y, z axes + mid (for rivets)
  }
  for (const [name, A] of Object.entries(ATT)) {
    if (!A.node.length) continue;
    const im = new THREE.InstancedMesh(A.geo, A.mat, A.node.length); im.name = "tw_" + name; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    A.base = A.node.map((nd, i) => { const { q: f, s } = A.rot[i]; const q = new THREE.Quaternion();
      if (f >= 0) { const n = new THREE.Vector3(...FN[f]); q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); }
      return new THREE.Matrix4().compose(new THREE.Vector3(), q, new THREE.Vector3(...s)); });
    group.add(im); A.im = im; IM.push(im);
  }
  const rivIM = new THREE.InstancedMesh(RIV.geo, RIV.mat, Math.max(1, RIV.idx.length)); rivIM.name = "tw_rivets"; rivIM.castShadow = false; rivIM.receiveShadow = true; rivIM.frustumCulled = false; group.add(rivIM);

  // ---------------------------------------------------------------- rigid parts (platforms etc.)
  const rig = [];                                              // [group, yRef]
  const rigid = (y) => { const g = new THREE.Group(); group.add(g); rig.push([g, y]); return g; };
  const mesh = (p, geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const UB = new THREE.BoxGeometry(1, 1, 1), _bs = new THREE.Vector3();
  /** plain unit box scaled per instance (12 tris; one InstancedMesh per material) */
  const box = (pool, d, m, pos, rot, _s, col, frame) => pool.add(UB, m, pos, rot, new THREE.Vector3(d[0], d[1], d[2]), col, frame);
  const GC = new Map(), gc = (k, f) => { let g = GC.get(k); if (!g) { g = f(); GC.set(k, g); } return g; };
  const SPH = (r) => gc("s" + r.toFixed(3), () => new THREE.SphereGeometry(r, 10, 6)), TOR = (r, t) => gc("t" + r.toFixed(3) + t.toFixed(3), () => new THREE.TorusGeometry(r, t, 5, 12, Math.PI));
  const tintC = (k = 0.05) => { const v = 1 + R.s(k); return new THREE.Color(v, v, v); };

  /** railing along a closed polygon (xz, tower-local) at height y0 */
  function railing(pool, poly, y0, h, step, { post = 0.05, brassTop = true, inset = 0 } = {}) {
    for (let i = 0; i < poly.length; i++) {
      const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length], L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az), n = Math.max(2, Math.round(L / step));
      for (let k = 0; k < n; k++) { const t = k / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), corner = k === 0;
        box(pool, [corner ? post * 1.8 : post, h, corner ? post * 1.8 : post], mat.iron, new THREE.Vector3(x, y0 + h / 2, z), null, null, tintC(0.04));
        if (corner && brassTop) pool.add(SPH(post * 1.5), mat.brass, new THREE.Vector3(x, y0 + h + post, z)); }
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, rot = { y: ang };
      box(pool, [post * 1.1, post * 1.1, L], brassTop ? mat.brass : mat.iron, new THREE.Vector3(mx, y0 + h, mz), rot);     // hand rail
      box(pool, [post * 0.6, post * 0.6, L], mat.iron, new THREE.Vector3(mx, y0 + h * 0.55, mz), rot);                    // mid rail
      box(pool, [post * 0.5, h * 0.16, L], mat.iron, new THREE.Vector3(mx, y0 + h * 0.08, mz), rot);                      // kick plate
      // little diagonal lattice between the rails (iron lace)
      const nd = Math.max(2, Math.round(L / (h * 0.55)));
      for (let k = 0; k < nd; k++) { const t0 = k / nd, t1 = (k + 1) / nd, xa = lerp(ax, bx, t0), za = lerp(az, bz, t0), xb = lerp(ax, bx, t1), zb = lerp(az, bz, t1);
        const pa = new THREE.Vector3(xa, y0 + h * 0.16, za), pb = new THREE.Vector3(xb, y0 + h * 0.55, zb);
        for (const [p, q] of [[pa, pb], [new THREE.Vector3(xa, y0 + h * 0.55, za), new THREE.Vector3(xb, y0 + h * 0.16, zb)]]) {
          const d = q.clone().sub(p), Ld = d.length(); const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
          box(pool, [post * 0.35, Ld, post * 0.35], mat.iron, p.clone().add(q).multiplyScalar(0.5), qq); } }
    }
  }
  const square = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, z]) => [x, z]);
  /** frieze band on the 4 faces of a square platform: dark panel + relief arches + pilasters + brass trim */
  function frieze(pool, O, y0, y1, nArch, dep = 0.18) {
    const hgt = y1 - y0;
    for (let s = 0; s < 4; s++) {
      const ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][s], fr = new THREE.Matrix4().makeRotationY(ry);
      box(pool, [2 * O + dep, hgt, dep], mat.frieze, new THREE.Vector3(0, y0 + hgt / 2, O - dep / 2), null, null, undefined, fr);
      box(pool, [2 * O + dep * 1.6, 0.06, dep * 1.5], mat.brass, new THREE.Vector3(0, y1 - 0.03, O - dep / 2 + 0.03), null, null, undefined, fr);  // brass lip
      box(pool, [2 * O + dep * 1.4, 0.07, dep * 1.3], mat.relief, new THREE.Vector3(0, y0 + 0.035, O - dep / 2 + 0.02), null, null, undefined, fr);
      const w = (2 * O) / nArch, rA = w * 0.36, tube = Math.max(0.025, hgt * 0.045);
      const arc = TOR(rA, tube);
      for (let i = 0; i < nArch; i++) {
        const x = -O + w * (i + 0.5);
        pool.add(arc, mat.relief, new THREE.Vector3(x, y0 + hgt * 0.42, O + 0.005), null, null, undefined, fr);
        box(pool, [tube * 2.2, hgt * 0.42, tube * 2], mat.relief, new THREE.Vector3(x - rA, y0 + hgt * 0.21 + 0.04, O + 0.005), null, null, undefined, fr);
        box(pool, [tube * 2.2, hgt * 0.42, tube * 2], mat.relief, new THREE.Vector3(x + rA, y0 + hgt * 0.21 + 0.04, O + 0.005), null, null, undefined, fr);
        box(pool, [w * 0.5, hgt * 0.12, 0.03], mat.joint, new THREE.Vector3(x, y0 + hgt * 0.8, O + 0.005), null, null, undefined, fr);   // name plate
      }
    }
  }
  // ---- stone piers under the legs (ground, rigid at y 0)
  { const g = rigid(0), pool = new Pool();
    for (const [sx, sz] of CORNER) { const d = legD(0), w = legW(0) + 0.35;
      box(pool, [2 * w, 0.42, 2 * w], mat.stone, new THREE.Vector3(sx * d, 0.21, sz * d), null, null, tintC(0.03));
      box(pool, [2 * w + 0.3, 0.12, 2 * w + 0.3], mat.stone, new THREE.Vector3(sx * d, 0.06, sz * d), null, null, tintC(0.03)); }
    pool.build(g); }
  // ---- platform 1: square ring deck, deep frieze, railing, four pavilions
  { const g = rigid(P1), pool = new Pool(), O = hwO(P1) + 0.55, I = 3.1, yD = P1 - 0.3;
    for (let s = 0; s < 4; s++) { const fr = new THREE.Matrix4().makeRotationY(s * Math.PI / 2);
      box(pool, [2 * O, 0.3, O - I], mat.deck, new THREE.Vector3(0, yD + 0.15, (O + I) / 2), null, null, undefined, fr);
      box(pool, [2 * I, 0.55, 0.14], mat.frieze, new THREE.Vector3(0, P1 - 0.3, I), null, null, undefined, fr);          // inner girder
      // pavilion (glazed restaurant hall) on each side
      const pw = 3.0, pd = 0.95, ph = 0.62, pz = I + 0.75;
      box(pool, [pw, ph, pd], mat.frieze, new THREE.Vector3(0, P1 + ph / 2, pz), null, null, undefined, fr);
      box(pool, [pw + 0.2, 0.08, pd + 0.2], mat.relief, new THREE.Vector3(0, P1 + ph + 0.04, pz), null, null, undefined, fr);
      for (let k = 0; k < 7; k++) box(pool, [0.3, ph * 0.55, 0.03], mat.glass, new THREE.Vector3(-pw / 2 + (k + 0.5) * pw / 7, P1 + ph * 0.5, pz + pd / 2 + 0.01), null, null, undefined, fr);
    }
    frieze(pool, O, P1 - 0.98, P1 + 0.02, 13, 0.2);
    railing(pool, square(O - 0.1), P1, 0.46, 0.34, { post: 0.055 });
    pool.build(g); }
  // ---- platform 2
  { const g = rigid(P2), pool = new Pool(), O = hwO(P2) + 0.5;
    box(pool, [2 * O, 0.25, 2 * O], mat.deck, new THREE.Vector3(0, P2 - 0.125, 0));
    frieze(pool, O, P2 - 0.55, P2 + 0.01, 9, 0.16);
    railing(pool, square(O - 0.08), P2, 0.42, 0.3, { post: 0.05 });
    // small kiosks on the deck between the shaft corners
    for (let s = 0; s < 4; s++) { const fr = new THREE.Matrix4().makeRotationY(s * Math.PI / 2);
      box(pool, [1.6, 0.42, 0.32], mat.frieze, new THREE.Vector3(0, P2 + 0.21, O - 0.55), null, null, undefined, fr);
      for (let k = 0; k < 4; k++) box(pool, [0.26, 0.2, 0.02], mat.glass, new THREE.Vector3(-0.6 + k * 0.4, P2 + 0.22, O - 0.38), null, null, undefined, fr); }
    pool.build(g); }
  // ---- top platform: octagonal deck (apothem R3) with plates, fascia + rivets, railing, cabin + lantern, flag at the antenna
  const top = rigid(P3);
  const oct = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, rr = R3 / Math.cos(Math.PI / 8); oct.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  const inOct = (x, z, ap) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; if (x * Math.cos(a) + z * Math.sin(a) > ap) return false; } return true; };
  { const pool = new Pool();
    const shape = new THREE.Shape(oct.map(([x, z]) => new THREE.Vector2(x, -z)));
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    slab.rotateX(-Math.PI / 2); mesh(top, slab, mat.deck, 0, P3 - 0.25, 0);
    // deck plates (top surface exactly at P3)
    const tile = 0.46, gap = 0.035, tg = rbox(tile - gap, 0.04, tile - gap, 0.012);
    for (let i = -7; i <= 7; i++) for (let k = -7; k <= 7; k++) { const x = i * tile, z = k * tile; if (!inOct(x, z, R3 - 0.25)) continue;
      pool.add(tg, mat.deck, new THREE.Vector3(x, P3 - 0.02, z), null, null, tintC(0.07)); }
    // fascia + rivets + brass lip
    for (let i = 0; i < 8; i++) { const [ax, az] = oct[i], [bx, bz] = oct[(i + 1) % 8], L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, nx = mx / R3, nz = mz / R3;
      box(pool, [0.12, 0.42, L + 0.06], mat.frieze, new THREE.Vector3(mx + nx * 0.04, P3 - 0.33, mz + nz * 0.04), { y: ang });
      box(pool, [0.07, 0.05, L + 0.1], mat.brass, new THREE.Vector3(mx + nx * 0.08, P3 - 0.15, mz + nz * 0.08), { y: ang });
      const nr = Math.round(L / 0.16);
      for (let k = 0; k < nr; k++) for (const yy of [P3 - 0.24, P3 - 0.46]) { const t = (k + 0.5) / nr;
        pool.add(RIV.geo, mat.joint, new THREE.Vector3(lerp(ax, bx, t) + nx * 0.105, yy, lerp(az, bz, t) + nz * 0.105), { x: Math.PI / 2, y: Math.atan2(nx, nz), order: "YXZ" }, 0.05); }
      // small console brackets under the fascia
      for (const t of [0.25, 0.75]) { const x = lerp(ax, bx, t) - nx * 0.15, z = lerp(az, bz, t) - nz * 0.15;
        box(pool, [0.08, 0.5, 0.36], mat.iron, new THREE.Vector3(x, P3 - 0.75, z), { y: Math.atan2(nx, nz), x: 0.5, order: "YXZ" }); }
    }
    const railOct = oct.map(([x, z]) => [x * (R3 - 0.08) / R3, z * (R3 - 0.08) / R3]);
    railing(pool, railOct, P3, 0.55, 0.3, { post: 0.05 });
    // cabin (small, centred: radius 0.62, leaves the deck free) + lantern stage + dome
    const cy0 = P3, ch = 0.95, cr = 0.62;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * cr, z = Math.cos(a) * cr, side = 2 * cr * Math.tan(Math.PI / 8);
      box(pool, [side + 0.02, ch, 0.08], i % 2 ? mat.frieze : mat.glass, new THREE.Vector3(x, cy0 + ch / 2, z), { y: a });
      const ca = a - Math.PI / 8; box(pool, [0.07, ch + 0.02, 0.07], mat.iron, new THREE.Vector3(Math.sin(ca) * cr / Math.cos(Math.PI / 8), cy0 + ch / 2, Math.cos(ca) * cr / Math.cos(Math.PI / 8)));
      if (i % 2 === 0) for (const yy of [0.33, 0.66]) box(pool, [side, 0.03, 0.09], mat.iron, new THREE.Vector3(x, cy0 + ch * yy, z), { y: a }); }
    mesh(top, new THREE.CylinderGeometry(0.62, 0.66, 0.06, 8), mat.frieze, 0, cy0 + 0.03, 0, Math.PI / 8);
    mesh(top, new THREE.CylinderGeometry(0.78, 0.7, 0.14, 8), mat.relief, 0, cy0 + ch + 0.07, 0, Math.PI / 8);      // cornice
    mesh(top, new THREE.CylinderGeometry(0.84, 0.84, 0.04, 8), mat.brass, 0, cy0 + ch + 0.15, 0, Math.PI / 8);
    // lantern stage: 6 posts + glowing glass + cap
    const ly = cy0 + ch + 0.17;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; box(pool, [0.06, 0.62, 0.06], mat.iron, new THREE.Vector3(Math.sin(a) * 0.4, ly + 0.31, Math.cos(a) * 0.4)); }
    mesh(top, new THREE.CylinderGeometry(0.34, 0.34, 0.56, 12), mat.lamp, 0, ly + 0.3, 0);
    mesh(top, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12), mat.brass, 0, ly + 0.64, 0);
    mesh(top, new THREE.SphereGeometry(0.42, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat.frieze, 0, ly + 0.66, 0);
    mesh(top, new THREE.CylinderGeometry(0.12, 0.2, 0.3, 10), mat.relief, 0, ly + 1.12, 0);
    // two brass deck lamps on short posts at the railing (accents for the hook)
    for (const a of [Math.PI * 0.25, Math.PI * 1.25]) { const x = Math.cos(a) * (R3 - 0.25), z = Math.sin(a) * (R3 - 0.25);
      box(pool, [0.05, 0.75, 0.05], mat.iron, new THREE.Vector3(x, P3 + 0.375, z)); pool.add(SPH(0.07), mat.lamp, new THREE.Vector3(x, P3 + 0.8, z)); }
    pool.build(top); }
  // ---- flag near the antenna top (rigid, follows its node)
  const flag = rigid(40.95);
  { const w = 0.66, h = 0.42, x0 = 0.06;
    mesh(flag, new THREE.BoxGeometry(0.04, 0.04, 0.04), mat.brass, 0.02, 40.95 + 0.21, 0);
    for (let i = 0; i < 3; i++) {
      const g = new THREE.PlaneGeometry(w / 3, h, 3, 2), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) + x0 + (i + 0.5) * w / 3; p.setXYZ(k, x, p.getY(k), 0.05 * Math.sin(x * 7.5)); }
      g.computeVertexNormals(); const m = mesh(flag, g, flagM[i], 0, 40.95, 0); m.userData.noSnow = true;
    }
  }

  // ---------------------------------------------------------------- strut overlay tubes
  const tubeM = [std("#e2a64b", 0.4, 0.0, { emissive: new THREE.Color("#e2a64b"), emissiveIntensity: 1.25 }), std("#3c6a9e", 0.45, 0.0, { emissive: new THREE.Color("#2f6096"), emissiveIntensity: 1.0 })];
  const tubes = tubeM.map((m) => { const o = new THREE.Mesh(new THREE.BufferGeometry(), m); o.visible = false; o.castShadow = false; o.receiveShadow = false; o.userData.noSnow = true; o.userData.noAO = true; group.add(o); return o; });
  const caps = tubeM.map((m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), m); o.visible = false; group.add(o); return o; });

  // ---------------------------------------------------------------- deformation
  const S = { bx: NaN, bz: NaN, g: NaN, strut: -1, tubeKey: "" };
  const fy = (y) => { const t = Math.max(0, y) / H; return t * t; };
  function deformInto(x, y, z, out) { const f = fy(y); out.x = x + S.bx * f; out.y = y + S.g * f; out.z = z + S.bz * f; return out; }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _n = new THREE.Vector3();
  function rebuild() {
    for (let i = 0; i < NV; i++) { const y = NB[i * 3 + 1], f = fy(y); ND[i * 3] = NB[i * 3] + S.bx * f; ND[i * 3 + 1] = y + S.g * f; ND[i * 3 + 2] = NB[i * 3 + 2] + S.bz * f; }
    for (const C of Object.values(CLS)) {
      if (!C.im) continue;
      const te = C.im.instanceMatrix.array, B = C.basis;
      for (let i = 0; i < C.a.length; i++) {
        const a = C.a[i] * 3, b = C.b[i] * 3;
        let dx = ND[b] - ND[a], dy = ND[b + 1] - ND[a + 1], dz = ND[b + 2] - ND[a + 2]; const L = Math.hypot(dx, dy, dz); dx /= L; dy /= L; dz /= L;
        let nx = C.n[i * 3], ny = C.n[i * 3 + 1], nz = C.n[i * 3 + 2]; const d = nx * dx + ny * dy + nz * dz;
        nx -= d * dx; ny -= d * dy; nz -= d * dz; let nl = Math.hypot(nx, ny, nz);
        if (nl < 1e-4) { nx = 0; ny = 0; nz = 1; const d2 = dz; nx -= d2 * dx; ny -= d2 * dy; nz -= d2 * dz; nl = Math.hypot(nx, ny, nz) || 1; }
        nx /= nl; ny /= nl; nz /= nl;
        const xx = dy * nz - dz * ny, xy = dz * nx - dx * nz, xz = dx * ny - dy * nx;      // x = y cross z
        const sx = C.sx[i], sz = C.sz[i], ly = L + C.ext[i] * Math.min(sx, sz), o = i * 16;
        te[o] = xx * sx; te[o + 1] = xy * sx; te[o + 2] = xz * sx; te[o + 3] = 0;
        te[o + 4] = dx * ly; te[o + 5] = dy * ly; te[o + 6] = dz * ly; te[o + 7] = 0;
        te[o + 8] = nx * sz; te[o + 9] = ny * sz; te[o + 10] = nz * sz; te[o + 11] = 0;
        te[o + 12] = (ND[a] + ND[b]) / 2; te[o + 13] = (ND[a + 1] + ND[b + 1]) / 2; te[o + 14] = (ND[a + 2] + ND[b + 2]) / 2; te[o + 15] = 1;
        const q = i * 12; B[q] = xx; B[q + 1] = xy; B[q + 2] = xz; B[q + 3] = dx; B[q + 4] = dy; B[q + 5] = dz; B[q + 6] = nx; B[q + 7] = ny; B[q + 8] = nz; B[q + 9] = L; B[q + 10] = sx; B[q + 11] = sz;
      }
      C.im.instanceMatrix.needsUpdate = true;
    }
    for (const A of Object.values(ATT)) {
      if (!A.im) continue;
      const te = A.im.instanceMatrix.array;
      for (let i = 0; i < A.node.length; i++) {
        const nd = A.node[i] * 3, off = A.off[i], m = A.base[i].elements, o = i * 16;
        for (let k = 0; k < 12; k++) te[o + k] = m[k];
        te[o + 12] = ND[nd] + off.n[0] * off.d; te[o + 13] = ND[nd + 1] + off.n[1] * off.d; te[o + 14] = ND[nd + 2] + off.n[2] * off.d; te[o + 15] = 1;
      }
      A.im.instanceMatrix.needsUpdate = true;
    }
    { const te = rivIM.instanceMatrix.array, s = 0.06;
      for (let r = 0; r < RIV.idx.length; r++) {
        const C = CLS[RIV.cls[r]], i = RIV.idx[r], q = i * 12, B = C.basis, a = C.a[i] * 3, o = r * 16;
        const L = B[q + 9], t = RIV.t[r], ox = RIV.ox[r] * B[q + 10], oz = RIV.oz[r] * B[q + 11] + 0.005;
        // rivet: dome axis (+Y) along the member face normal (z), X along member x
        te[o] = B[q] * s; te[o + 1] = B[q + 1] * s; te[o + 2] = B[q + 2] * s; te[o + 3] = 0;
        te[o + 4] = B[q + 6] * s; te[o + 5] = B[q + 7] * s; te[o + 6] = B[q + 8] * s; te[o + 7] = 0;
        te[o + 8] = -B[q + 3] * s; te[o + 9] = -B[q + 4] * s; te[o + 10] = -B[q + 5] * s; te[o + 11] = 0;
        te[o + 12] = ND[a] + B[q + 3] * L * t + B[q] * ox + B[q + 6] * oz;
        te[o + 13] = ND[a + 1] + B[q + 4] * L * t + B[q + 1] * ox + B[q + 7] * oz;
        te[o + 14] = ND[a + 2] + B[q + 5] * L * t + B[q + 2] * ox + B[q + 8] * oz; te[o + 15] = 1;
      }
      rivIM.count = RIV.idx.length; rivIM.instanceMatrix.needsUpdate = true; }
    for (const [g, y] of rig) { const f = fy(y); g.position.set(S.bx * f, S.g * f, S.bz * f); }
  }
  // outer edge of the FRONT face (tower-local, deformed): corner chord line at (side*hw, y, +hw)
  const EDGE_N = 32;
  function edgeLocal(side, yMax = DECK_BOT) {
    const pts = [];
    for (let i = 0; i < EDGE_N; i++) { const u = i / (EDGE_N - 1), y = yMax * Math.pow(u, 1.25), w = hwO(y);
      pts.push(deformInto(side * w, y, w, new THREE.Vector3())); }
    return pts;
  }
  // strut model: left (sunny) strut = the full deformed edge up to the deck; right (shady) strut = the SAME edge line but ending
  // short by edgeStretch * (bend / 1.3) of its height (didactic: "the shady side did not grow"). Drawn on bottom -> top with strut.
  function rebuildTubes(strut) {
    const k = cl(strut), short = edgeStretch * cl(S.bx / 1.3, -1, 1);
    for (let s = 0; s < 2; s++) {
      const side = s ? 1 : -1, t = tubes[s];
      if (k < 0.002) { t.visible = false; caps[s].visible = false; continue; }
      const yMax = DECK_BOT * (1 - Math.max(0, side > 0 ? short : -short)) - 0.15;
      const pts = edgeLocal(side, yMax).map((p) => p.add(new THREE.Vector3(side * 0.1, 0, 0.12)));
      const curve = new THREE.CatmullRomCurve3(pts), len = cl(k * 1.15);          // draw-on: grows bottom -> top
      const sub = []; const n = Math.max(2, Math.round(72 * len)); for (let i = 0; i <= n; i++) sub.push(curve.getPoint((i / n) * len));
      t.geometry.dispose(); t.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), n, 0.18, 8, false); t.visible = true;
      caps[s].position.copy(sub[sub.length - 1]); caps[s].visible = true;
    }
  }

  const T = {
    group, uniforms: U, nodesBase: NB, nodes: ND,
    set({ bend = [0, 0], grow = 0, heat = 0, sun = 0, shade = 0, strut = 0, time } = {}) {
      const bx = +bend[0] || 0, bz = +bend[1] || 0, g = +grow || 0;
      const moved = bx !== S.bx || bz !== S.bz || g !== S.g;
      if (moved) { S.bx = bx; S.bz = bz; S.g = g; rebuild(); }
      U.uHeat.value = heat; U.uSun.value = sun; U.uShade.value = shade; U.uStrut.value = strut; U.uBend.value.set(bx, bz);
      U.uTw.value.set(group.position.x, group.position.z, H, group.position.y);
      if (time !== undefined) U.uTime.value = time;
      const key = strut < 0.002 ? "off" : bx.toFixed(4) + "|" + bz.toFixed(4) + "|" + g.toFixed(4) + "|" + strut.toFixed(3);
      if (key !== S.tubeKey) { S.tubeKey = key; rebuildTubes(strut); }
    },
    tip() { group.updateWorldMatrix(true, false); return group.localToWorld(new THREE.Vector3(ND[tipN * 3], ND[tipN * 3 + 1], ND[tipN * 3 + 2])); },
    deckY() { return group.position.y + P3 + S.g * fy(P3); },
    deckCenter() { group.updateWorldMatrix(true, false); return group.localToWorld(deformInto(0, P3, 0, new THREE.Vector3())); },
    edge(side = -1) { group.updateWorldMatrix(true, false); return edgeLocal(side < 0 ? -1 : 1).map((p) => group.localToWorld(p)); },
    /** world point of a tower-local undeformed point after deformation (e.g. rivet marks on the legs) */
    deform(x, y, z) { group.updateWorldMatrix(true, false); return group.localToWorld(deformInto(x, y, z, new THREE.Vector3())); },
    triangles() { let n = 0; group.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position) return; const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3; n += t * (o.isInstancedMesh ? o.count : 1); }); return Math.round(n); },
    stats() { return { nodes: NV, members: Object.values(CLS).reduce((a, C) => a + C.a.length, 0), rivets: RIV.idx.length, triangles: T.triangles() }; },
  };
  T.set({ bend: [0, 0], grow: 0 });
  return T;
}
