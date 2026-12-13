// STREET LIFE 1919 - ground detail, period props and a living miniature board for the Boston North End diorama
// (molasses flood). Everything is a pure function of the frame (deterministic, scrub-safe).
//
//   import { applyGround, buildStreetLife } from "../streetlife1919.js";
//   applyGround(ter);                                   // granite-sett roads, brick sidewalks, cobbled/earth yards (call BEFORE buildTabletop)
//   const LIFE = buildStreetLife(world, { ter, floodH, burst: 766, houses, scene });   // also BEFORE buildTabletop (clip planes)
//   ... in update(f, cm):  LIFE.update(f, T, cm, look.sunDir());                       // T = flood seconds (<= 0 = calm)
//
// Draw-call budget: static props are merged into a handful of vertex-coloured meshes; repeated movable props
// (barrels, crates, sacks, birds, smoke) are InstancedMeshes; flags/laundry/bunting wave in one vertex shader.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Puppet } from "./cast3d.js";

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rng(seed = 1) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// =================================================================================================== GLSL helpers
const GLSL = /* glsl */`
float slH(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float slN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(slH(i), slH(i+vec2(1.0,0.0)), f.x), mix(slH(i+vec2(0.0,1.0)), slH(i+vec2(1.0,1.0)), f.x), f.y); }
float slF(vec2 p){ return 0.55*slN(p) + 0.3*slN(p*2.03 + 7.1) + 0.15*slN(p*4.1 + 3.3); }
// running-bond setts: x = stone hash, y = distance to the nearest joint (m)
vec2 slSett(vec2 p, vec2 sz){ float row = floor(p.y/sz.y);
  vec2 q = vec2(p.x/sz.x + 0.5*mod(row, 2.0) + 0.3*slH(vec2(row, 3.1)), p.y/sz.y);
  vec2 c = floor(q), f = fract(q); vec2 e = min(f, 1.0 - f)*sz;
  float ed = min(e.x, e.y); ed = min(ed, 0.6*length(e) - 0.004);           // rounded corners
  return vec2(slH(c + vec2(0.0, 17.0)), ed); }
// basket-weave bricks (axis-free, reads right along x and z streets)
vec2 slBrick(vec2 p){ float S = 0.6; vec2 c = floor(p/S), f = fract(p/S); float par = mod(c.x + c.y, 2.0);
  vec2 g = par < 0.5 ? f : f.yx; float bi = floor(g.y*2.0); vec2 bf = vec2(g.x, fract(g.y*2.0));
  vec2 e = min(bf, 1.0 - bf)*vec2(S, S*0.5); return vec2(slH(c*2.0 + vec2(bi, par*5.0)), min(e.x, e.y)); }
vec3 slBump(vec3 surf_pos, vec3 surf_norm, float H, float k, float faceDir){
  vec3 sx = dFdx(surf_pos), sy = dFdy(surf_pos); vec2 dH = vec2(dFdx(H), dFdy(H)) * k;
  vec3 R1 = cross(sy, surf_norm), R2 = cross(surf_norm, sx); float det = dot(sx, R1)*faceDir;
  vec3 grad = sign(det)*(dH.x*R1 + dH.y*R2); return normalize(abs(det)*surf_norm - grad); }
`;
const STONE = /* glsl */`
vec3 slStone(float h){ vec3 a = vec3(0.105,0.104,0.108), b = vec3(0.17,0.15,0.13), c = vec3(0.085,0.09,0.105), d = vec3(0.2,0.17,0.15);
  vec3 s = mix(a, b, h); if (fract(h*7.0) > 0.78) s = c; if (fract(h*13.0) > 0.9) s = d; return s; }
`;

/** granite-sett road surface for a terrain road ribbon (uses the ribbon's aRP = (across, along) metres). */
export function cobbleRoadMaterial(hw = 3.5, { rails = false, bump = 1.0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const U = { uHW: { value: hw }, uRails: { value: rails ? 1 : 0 }, uBump: { value: bump } };
  m.userData.uHW = U.uHW;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aRP; varying vec2 vRP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRP = aRP;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vRP; uniform float uHW, uRails, uBump; float gH = 0.0, gR = 0.85;\n" + GLSL + STONE)
      .replace("#include <color_fragment>", /* glsl */`#include <color_fragment>
      { vec2 p = vRP; float a = p.x, ga = abs(a); float fw = length(fwidth(p)); float det = 1.0 - smoothstep(0.07, 0.28, fw);
        vec2 st = slSett(p, vec2(0.58, 0.31));
        float jt = 1.0 - smoothstep(0.02, 0.045 + fw*0.6, st.y);
        vec3 stone = slStone(st.x) * (0.82 + 0.36*slN(p*3.3)*det);
        vec3 joint = vec3(0.045, 0.04, 0.034);
        vec3 c = mix(mix(stone, joint, jt), vec3(0.12, 0.115, 0.11), 1.0 - det);
        float H = det*(smoothstep(0.0, 0.08, st.y)*(0.7 + 0.3*st.x));
        float rough = mix(0.78, 0.95, jt);
        // polished wheel tracks (darker, smoother) + gutters of flat granite slabs
        float lane = uHW > 5.0 ? 4.2 : 1.6;
        float tr = (1.0 - smoothstep(0.25, 0.55, abs(ga - lane))) * (0.6 + 0.4*slN(p*vec2(1.0, 0.07)));
        c *= 1.0 - 0.22*tr; rough -= 0.25*tr;
        float gut = smoothstep(uHW - 0.62, uHW - 0.55, ga);
        vec2 gs = slSett(vec2(p.y, ga*3.0), vec2(1.1, 3.0));
        vec3 slab = vec3(0.19, 0.18, 0.17)*(0.85 + 0.3*gs.x);
        c = mix(c, mix(slab, joint, 1.0 - smoothstep(0.015, 0.03 + fw, gs.y)), gut); H = mix(H, 0.5, gut);
        // dirt, straw and horse droppings, wet gutters
        float dirt = smoothstep(uHW - 2.2, uHW - 0.3, ga)*(0.35 + 0.65*slF(p*0.6)) + 0.35*smoothstep(0.55, 0.85, slF(p*vec2(0.25, 0.08) + 4.0));
        c = mix(c, vec3(0.105, 0.075, 0.045)*(0.8 + 0.4*slN(p*5.0)), cl01(dirt)*0.55);
        float dung = step(0.985, slH(floor(p*vec2(1.6, 1.0)))) * (1.0 - smoothstep(0.12, 0.2, length(fract(p*vec2(1.6, 1.0)) - 0.5)));
        c = mix(c, vec3(0.06, 0.04, 0.02), dung*det*(1.0 - smoothstep(1.5, 2.6, abs(ga - lane))));
        // puddles (mirror-smooth, darker), mostly along the gutters and the ruts
        float pn = slF(p*vec2(0.33, 0.11) + 11.0) + 0.14*smoothstep(uHW - 2.0, uHW - 0.4, ga) + 0.08*tr;
        float pud = smoothstep(0.745, 0.765, pn);
        c = mix(c, c*0.22 + vec3(0.006, 0.008, 0.012), pud); rough = mix(rough, 0.2, pud); H *= 1.0 - pud;
        // streetcar rails (Commercial St): steel heads + dark grooves
        if (uRails > 0.5) { float rl = 1.0 - smoothstep(0.035, 0.035 + fw, abs(ga - 0.72)); float gr = 1.0 - smoothstep(0.03, 0.03 + fw, abs(ga - 0.64));
          c = mix(c, vec3(0.02), gr*0.8); c = mix(c, vec3(0.42, 0.42, 0.44), rl); rough = mix(rough, 0.28, rl); H = mix(H, 0.9, rl); }
        float sh = smoothstep(uHW - 0.02, uHW + 0.05, ga);
        c = mix(c, vec3(0.2, 0.19, 0.18), sh);
        diffuseColor.rgb = c; gH = H; gR = rough; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = gR;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = slBump(-vViewPosition, normal, gH, 0.55*uBump, faceDirection);");
    s.fragmentShader = s.fragmentShader.replace("float gH = 0.0", "float cl01(float x){ return clamp(x, 0.0, 1.0); }\nfloat gH = 0.0");
  };
  m.customProgramCacheKey = () => "sl-cobble-road";
  return m;
}

/** terrain ground: brick basket-weave sidewalks along every road (width from the road's half width), granite edging,
 *  then working yards = packed earth with gravel, patches of old cobbles, mud, puddles and dead winter grass. */
export function groundMaterial({ bump = 1.0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  const U = { uBump: { value: bump } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aPath; varying vec4 vSP; varying vec3 vSW; varying vec3 vSN;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvSW = (modelMatrix*vec4(transformed, 1.0)).xyz; vSN = normalize(mat3(modelMatrix)*objectNormal); vSP = aPath;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vSP; varying vec3 vSW; varying vec3 vSN; uniform float uBump; float gH = 0.0, gR = 0.92;\n" + GLSL + STONE)
      .replace("#include <color_fragment>", /* glsl */`#include <color_fragment>
      { vec2 p = vSW.xz; float fw = length(fwidth(p)); float det = 1.0 - smoothstep(0.06, 0.25, fw);
        float d = vSP.y < 16.0 ? abs(vSP.x) : vSP.y, hw = vSP.z, kind = floor(vSP.w + 0.5);
        float SW = hw > 5.0 ? (vSP.x < 0.0 ? 6.8 : 3.6) : (hw > 3.8 ? 1.7 : 4.4); if (kind != 1.0) SW = -9.0;
        // ---- yard: earth + gravel
        float big = slF(p*0.05);
        vec3 earth = mix(vec3(0.085, 0.066, 0.048), vec3(0.135, 0.108, 0.078), big);
        earth = mix(earth, vec3(0.11, 0.1, 0.09), smoothstep(0.5, 0.8, slF(p*0.13 + 9.0))*0.6);          // grey gravel drifts
        float dS = 1.0 - smoothstep(0.015, 0.06, fw); float sp = slN(p*5.0); earth *= 1.0 + dS*0.22*(sp - 0.5) + det*0.2*(slN(p*1.3) - 0.5);
        float H = dS*0.2*sp; float rough = 0.95;
        // patches of old cobbles (missing stones show earth)
        float cm = smoothstep(0.47, 0.53, slF(p*0.022 + 3.0));
        vec2 st = slSett(p, vec2(0.5, 0.34)); float miss = step(0.9, fract(st.x*5.3)) * (1.0 - smoothstep(0.6, 0.75, cm));
        float jt = 1.0 - smoothstep(0.02, 0.05 + fw*0.6, st.y);
        vec3 cob = mix(slStone(st.x)*(0.85 + 0.3*slN(p*3.0)), earth*0.75, max(jt, miss));
        cob = mix(cob, vec3(0.13, 0.125, 0.12), 1.0 - det);
        vec3 c = mix(earth, cob, cm*(1.0 - miss*0.0)); H = mix(H, det*smoothstep(0.0, 0.08, st.y)*(1.0 - miss), cm);
        // mud, damp, puddles, winter grass
        float mud = smoothstep(0.56, 0.78, slF(p*0.06 + 20.0)); c *= 1.0 - 0.35*mud; rough -= 0.15*mud;
        float pud = smoothstep(0.75, 0.77, slF(p*0.085 + 40.0) + 0.06*mud);
        float gr = smoothstep(0.55, 0.8, slF(p*0.12 + 60.0))*(1.0 - cm)*(1.0 - mud)*smoothstep(hw + SW + 0.5, hw + SW + 5.0, d);
        c = mix(c, vec3(0.1, 0.095, 0.035)*(0.7 + 0.6*slN(p*4.0)), gr*0.85); H += gr*0.3*slN(p*7.0);
        // ---- brick sidewalk + granite edging (both follow the nearest road)
        float swm = 1.0 - smoothstep(hw + SW - 0.02, hw + SW + 0.02 + fw, d);
        if (swm > 0.0) { vec2 b = slBrick(p); float bj = 1.0 - smoothstep(0.012, 0.03 + fw*0.5, b.y);
          vec3 br = mix(vec3(0.15, 0.07, 0.05), vec3(0.21, 0.115, 0.08), b.x)*(0.82 + 0.36*slN(p*3.7)); if (fract(b.x*9.0) > 0.85) br = vec3(0.12, 0.085, 0.07);
          br = mix(br, vec3(0.13, 0.115, 0.1), 0.45*smoothstep(0.45, 0.9, slF(p*0.2 + 5.0)));           // worn / dusty
          br = mix(mix(br, vec3(0.1, 0.09, 0.08), bj), vec3(0.15, 0.09, 0.065), 1.0 - det);
          float edge = 1.0 - smoothstep(0.24, 0.26 + fw, abs(d - (hw + SW - 0.14)));
          vec2 es = slSett(vec2(d*3.0, p.x + p.y), vec2(3.0, 0.9));
          br = mix(br, vec3(0.2, 0.19, 0.18)*(0.85 + 0.3*es.x), edge);
          float bpud = smoothstep(0.79, 0.81, slF(p*0.15 + 70.0));
          c = mix(c, br, swm); H = mix(H, det*smoothstep(0.0, 0.04, b.y)*(1.0 - edge*0.5), swm); rough = mix(rough, 0.86, swm); pud = mix(pud, bpud, swm); }
        c = mix(c, c*0.22 + vec3(0.006, 0.008, 0.012), pud); rough = mix(rough, 0.2, pud); H *= 1.0 - pud;
        // steep banks (harbour edge): rough granite
        float steep = smoothstep(0.86, 0.7, vSN.y);
        c = mix(c, vec3(0.12, 0.115, 0.11)*(0.75 + 0.5*slN(p*1.7 + vSW.y)), steep);
        diffuseColor.rgb = c; gH = H; gR = rough; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = gR;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = slBump(-vViewPosition, normal, gH, 0.5*uBump, faceDirection);");
  };
  m.customProgramCacheKey = () => "sl-ground";
  return m;
}

/** swap the terrain + road materials of a makeTerrain() result. Call BEFORE buildTabletop (it copies clip planes). */
export function applyGround(ter, { bump = 1.0, railsMinHW = 6 } = {}) {
  ter.mesh.material = groundMaterial({ bump });
  let k = 0; const roads = ter.paths.filter((p) => p.kind === "road");
  ter.group.traverse((o) => { if (o.name === "road" && o.isMesh) { const p = roads[k++]; o.material = cobbleRoadMaterial(p?.hw ?? 3.5, { rails: (p?.hw ?? 0) >= railsMinHW, bump }); } });
  return ter;
}

// =================================================================================================== geometry kit
const _o = new THREE.Object3D(), _n3 = new THREE.Matrix3();
function tf(t = []) { const [x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1] = t; _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz, "YXZ"); _o.scale.set(sx, sy, sz); _o.updateMatrix(); return _o.matrix.clone(); }
/** collects primitives with baked vertex colours (+ optional wave attribute) and merges them into one geometry */
class Kit {
  constructor(wave = false) { this.p = []; this.wave = wave; this.stack = [new THREE.Matrix4()]; }
  push(t) { this.stack.push(this.stack[this.stack.length - 1].clone().multiply(Array.isArray(t) ? tf(t) : t)); return this; }
  pop() { this.stack.pop(); return this; }
  add(geo, col, t = [], wv = null) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const n = g.attributes.position.count, M = this.stack[this.stack.length - 1].clone().multiply(Array.isArray(t) ? tf(t) : t);
    let wa = null;
    if (this.wave) { wa = new Float32Array(n * 4); const lp = g.attributes.position; _n3.getNormalMatrix(M);
      for (let i = 0; i < n; i++) { const r = wv ? wv(lp.getX(i), lp.getY(i), lp.getZ(i)) : [0, 0, 0, 0]; const d = V(r[2], 0, r[3]).applyMatrix3(_n3); d.y = 0;
        wa[i * 4] = r[0]; wa[i * 4 + 1] = r[1]; wa[i * 4 + 2] = d.x; wa[i * 4 + 3] = d.z; } }
    g.applyMatrix4(M);
    const c = new THREE.Color(col), arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3)); if (wa) g.setAttribute("aWave", new THREE.BufferAttribute(wa, 4));
    this.p.push(g); return this;
  }
  box(w, h, d, col, t, wv) { return this.add(new THREE.BoxGeometry(w, h, d), col, t, wv); }
  cyl(r0, r1, h, seg, col, t, wv) { return this.add(new THREE.CylinderGeometry(r0, r1, h, seg), col, t, wv); }
  sph(r, col, t, ws = 8, hs = 6) { return this.add(new THREE.SphereGeometry(r, ws, hs), col, t); }
  /** segment between two points (rod) */
  rod(a, b, r, col, seg = 5) { const d = b.clone().sub(a), L = d.length(), m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1)); return this.add(new THREE.CylinderGeometry(r, r, L, seg, 1, true), col, m); }
  geo() { return this.p.length ? mergeGeometries(this.p) : new THREE.BufferGeometry(); }
}
const VMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
const VMET = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.55 });
function waveMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  m.userData.uTime = { value: 0 };
  m.onBeforeCompile = (s) => { s.uniforms.uTime = m.userData.uTime;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aWave; uniform float uTime;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n{ float wv = sin(uTime*2.6 + aWave.y) + 0.35*sin(uTime*4.4 + aWave.y*1.7); transformed += vec3(aWave.z, 0.0, aWave.w)*aWave.x*wv; }"); };
  m.customProgramCacheKey = () => "sl-wave";
  return m;
}
const meshOf = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };

// ------------------------------------------------------------------------------------------------- prop geometries
function barrelGeo(k = new Kit(), t = [], wood = "#8b5a32") {
  k.push(t);
  const prof = []; for (let i = 0; i <= 6; i++) { const y = i / 6; prof.push(new THREE.Vector2(0.36 * (0.84 + 0.16 * Math.sin(y * PI)), y)); }
  k.add(new THREE.LatheGeometry(prof, 12), wood);
  k.cyl(0.3, 0.3, 0.02, 12, "#5e3c22", [0, 0.985, 0]); k.cyl(0.3, 0.3, 0.02, 12, "#5e3c22", [0, 0.015, 0]);
  for (const y of [0.1, 0.3, 0.7, 0.9]) k.add(new THREE.TorusGeometry(0.36 * (0.84 + 0.16 * Math.sin(y * PI)) + 0.01, 0.018, 4, 14), "#2c2a28", [0, y, 0, PI / 2]);
  return k.pop();
}
function crateGeo(k = new Kit(), t = [], wood = "#b3814b") {
  k.push(t); const s = 0.8, f = 0.08, dk = "#8a5e34";
  k.box(s - 0.04, s - 0.04, s - 0.04, wood, [0, s / 2, 0]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(s, f, f, dk, [0, s / 2 + a * (s / 2 - f / 2), b * (s / 2 - f / 2)]); k.box(f, s, f, dk, [a * (s / 2 - f / 2), s / 2, b * (s / 2 - f / 2)]); k.box(f, f, s, dk, [a * (s / 2 - f / 2), s / 2 + b * (s / 2 - f / 2), 0]); }
  for (const z of [-1, 1]) k.box(0.95, 0.07, 0.02, dk, [0, s / 2, z * (s / 2 + 0.005), 0, 0, PI / 4]);
  return k.pop();
}
function sackGeo(k = new Kit(), t = [], col = "#b59a6a") {
  k.push(t); k.sph(0.38, col, [0, 0.27, 0, 0, 0, 0, 1, 0.72, 1.45], 9, 6); k.sph(0.12, col, [0, 0.33, 0.56, 0, 0, 0, 1, 0.8, 1], 6, 4); k.cyl(0.05, 0.05, 0.08, 5, "#6a5432", [0, 0.34, 0.47, PI / 2]); return k.pop();
}
function wheelGeo(R = 0.55, spokes = 12, tyre = "#2a2420", wood = "#7a5634", w = 0.09) {   // wheel in the XY plane, axle = Z
  const k = new Kit(); k.add(new THREE.TorusGeometry(R - 0.03, 0.05, 5, 22), tyre);
  k.add(new THREE.TorusGeometry(R - 0.08, 0.03, 4, 22), wood);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 2 * PI; k.box(0.035, R - 0.1, 0.035, wood, [Math.cos(a) * (R - 0.1) / 2, Math.sin(a) * (R - 0.1) / 2, 0, 0, 0, a - PI / 2]); }
  k.cyl(0.09, 0.09, w + 0.08, 8, "#3a3028", [0, 0, 0, PI / 2]); return k.geo();
}
const WHEEL = { big: null, small: null, auto: null };
function wheels() { if (!WHEEL.big) { WHEEL.big = wheelGeo(0.62, 12); WHEEL.small = wheelGeo(0.46, 10); WHEEL.auto = wheelGeo(0.42, 10, "#151515", "#8a6440", 0.12); } return WHEEL; }

/** draft horse facing +X, legs on hip/knee pivots; returns { g, legs, head, tail } */
function horseRig(coat = "#6b3f22", seed = 1) {
  const g = new THREE.Group(), mat = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const m = mat(coat), dk = mat("#1f1612", 0.8), sock = mat("#e8e0d0", 0.85), har = mat("#2a1a12", 0.45), brass = new THREE.MeshStandardMaterial({ color: "#c9a04a", roughness: 0.3, metalness: 1 });
  const add = (geo, mm, x, y, z, par = g, rx = 0, ry = 0, rz = 0) => { const o2 = new THREE.Mesh(geo, mm); o2.position.set(x, y, z); o2.rotation.set(rx, ry, rz); par.add(o2); return o2; };
  const limb = (a, b, r0, r1, mm, par = g, seg = 8) => { const d = b.clone().sub(a), L = d.length(), o2 = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mm);
    o2.position.copy(a).add(b).multiplyScalar(0.5); o2.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); par.add(o2); return o2; };
  add(new THREE.CapsuleGeometry(0.44, 1.1, 6, 14), m, 0, 1.42, 0, g, 0, 0, PI / 2).scale.set(1.08, 1, 0.92);
  add(new THREE.SphereGeometry(0.5, 14, 10), m, 0.62, 1.5, 0).scale.set(0.9, 1.0, 0.86);     // chest
  add(new THREE.SphereGeometry(0.52, 14, 10), m, -0.66, 1.5, 0).scale.set(0.95, 0.98, 0.95); // rump
  // neck + head on a pivot at the withers
  const head = new THREE.Group(); head.position.set(0.75, 1.75, 0); g.add(head);
  limb(V(0, -0.1, 0), V(0.45, 0.62, 0), 0.3, 0.19, m, head, 10);
  add(new THREE.SphereGeometry(0.2, 10, 8), m, 0.47, 0.66, 0, head);
  limb(V(0.48, 0.7, 0), V(0.86, 0.22, 0), 0.17, 0.12, m, head, 10);                     // head
  add(new THREE.SphereGeometry(0.13, 10, 8), m, 0.86, 0.22, 0, head).scale.set(1.1, 0.9, 1);   // muzzle
  add(new THREE.SphereGeometry(0.06, 6, 4), mat("#e8e0d0", 0.8), 0.62, 0.6, 0, head).scale.set(1.6, 1, 0.6); // blaze
  for (const sd of [-1, 1]) { add(new THREE.ConeGeometry(0.055, 0.2, 5), m, 0.42, 0.86, sd * 0.08, head, sd * 0.25, 0, 0.35);
    add(new THREE.BoxGeometry(0.14, 0.12, 0.02), har, 0.62, 0.52, sd * 0.15, head, 0, 0, -0.9); add(new THREE.SphereGeometry(0.022, 6, 4), dk, 0.6, 0.5, sd * 0.13, head); }
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.16, 0.13, 0.07), dk, 0.02 + i * 0.08, 0.12 + i * 0.11, 0, head, 0, 0, -0.9);   // mane tufts
  add(new THREE.TorusGeometry(0.27, 0.07, 6, 14), har, 0.08, 0.08, 0, head, 0, PI / 2, -0.7);          // collar
  for (const sd of [-1, 1]) add(new THREE.TorusGeometry(0.31, 0.022, 4, 12, PI), brass, 0.08, 0.12, sd * 0.05, head, 0, PI / 2, -0.7 + PI / 2); // hames
  add(new THREE.BoxGeometry(0.5, 0.08, 0.92), har, 0.1, 1.86, 0); add(new THREE.BoxGeometry(0.06, 0.06, 0.95), har, -0.05, 1.35, 0, g, 0, 0, 0); // saddle pad + belly band
  limb(V(0.1, 1.86, 0.46), V(0.1, 1.0, 0.45), 0.03, 0.03, har); limb(V(0.1, 1.86, -0.46), V(0.1, 1.0, -0.45), 0.03, 0.03, har);
  const legs = [];
  for (const [x, z, ph, front] of [[0.62, 0.22, 0, 1], [0.62, -0.22, 0.5, 1], [-0.68, 0.22, 0.25, 0], [-0.68, -0.22, 0.75, 0]]) {
    const hip = new THREE.Group(); hip.position.set(x, 1.3, z); g.add(hip);
    limb(V(0, 0.05, 0), V(front ? 0.02 : -0.06, -0.62, 0), front ? 0.17 : 0.2, 0.1, m, hip);
    const knee = new THREE.Group(); knee.position.set(front ? 0.02 : -0.06, -0.62, 0); hip.add(knee);
    limb(V(0, 0, 0), V(0, -0.5, 0), 0.075, 0.07, m, knee);
    limb(V(0, -0.42, 0), V(0, -0.6, 0), 0.1, 0.14, sock, knee);                            // feathered white sock
    add(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 8), dk, 0, -0.64, 0.0, knee);
    legs.push({ hip, knee, ph });
  }
  const tail = new THREE.Group(); tail.position.set(-1.12, 1.72, 0); g.add(tail);
  limb(V(0, 0, 0), V(-0.18, -0.35, 0), 0.08, 0.1, dk, tail); limb(V(-0.18, -0.35, 0), V(-0.16, -0.95, 0), 0.1, 0.05, dk, tail);
  g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return { g, legs, head, tail, seed };
}
function poseHorse(h, t, speed) {   // speed 0 = standing (fidget), 1 = walk
  for (const L of h.legs) { const ph = (t * 1.7 * speed + L.ph) * 2 * PI; L.hip.rotation.z = speed * 0.42 * Math.sin(ph); L.knee.rotation.z = speed * (0.5 * Math.max(0, Math.sin(ph + 1.4))); }
  if (!speed) { h.legs[3].knee.rotation.z = 0.35 * Math.max(0, Math.sin(t * 0.4 + h.seed)); }
  h.head.rotation.z = speed ? 0.07 * Math.sin(t * 1.7 * speed * 4 * PI) : -0.05 - 0.45 * Math.max(0, Math.sin(t * 0.35 + h.seed)) ** 2;
  h.tail.rotation.x = 0.35 * Math.sin(t * 2.2 + h.seed) * (speed ? 0.6 : 1); h.g.position.y = speed ? 0.04 * Math.abs(Math.sin(t * 1.7 * speed * 2 * PI)) : 0;
}

/** horse-drawn freight wagon facing +X (horse ahead). cargo: "barrels" | "sacks" | "crates" | "mixed" */
function wagon({ coat = "#6a4a30", body = "#6f4e32", cargo = "barrels", seed = 1, driver = false } = {}) {
  const g = new THREE.Group(), k = new Kit(), W = wheels();
  const wd = body, dk = "#3c2a1c";
  k.box(3.4, 0.12, 1.6, wd, [-1.6, 1.0, 0]); for (const s of [-1, 1]) { k.box(3.4, 0.35, 0.06, wd, [-1.6, 1.2, s * 0.8]); for (let i = 0; i < 6; i++) k.box(0.07, 0.45, 0.08, dk, [-3.2 + i * 0.64, 1.18, s * 0.82]); }
  k.box(0.06, 0.4, 1.6, wd, [-3.3, 1.2, 0]);
  k.box(0.55, 0.5, 1.5, dk, [0.0, 1.38, 0]); k.box(0.55, 0.08, 1.5, "#5a2a22", [0.0, 1.65, 0]);   // driver box + cushion
  k.box(3.6, 0.12, 0.12, dk, [-1.6, 0.8, 0]);
  for (const s of [-1, 1]) k.box(2.6, 0.07, 0.07, dk, [1.2, 1.05, s * 0.42, 0, 0, 0.05]);           // shafts
  const R = rng(seed);
  if (cargo === "barrels" || cargo === "mixed") for (let i = 0; i < (cargo === "mixed" ? 3 : 6); i++) barrelGeo(k, [-2.8 + (i % 3) * 0.8, 1.06, (i < 3 ? -0.38 : 0.38)], R() < 0.3 ? "#7a4e2c" : "#8b5a32");
  if (cargo === "sacks" || cargo === "mixed") for (let i = 0; i < 6; i++) sackGeo(k, [-1.0 - (i % 3) * 0.75 - (cargo === "mixed" ? -0.2 : 0), 1.06 + (i > 2 ? 0.32 : 0), (i % 2 ? -0.3 : 0.3), 0, PI / 2 + R() * 0.3, 0, 0.9, 0.9, 0.9], R() < 0.5 ? "#b59a6a" : "#a88d5e");
  if (cargo === "crates") for (let i = 0; i < 5; i++) crateGeo(k, [-0.7 - (i % 3) * 0.9, 1.06 + (i > 2 ? 0.8 : 0), (i > 2 ? 0 : 0), 0, R() * 0.2], "#b3814b");
  const bodyM = meshOf(k.geo(), VMAT); g.add(bodyM);
  const wl = [];
  for (const [x, r, geo] of [[-0.4, 0.46, W.small], [-2.8, 0.62, W.big]]) for (const s of [-1, 1]) { const w = new THREE.Mesh(geo, VMAT); w.castShadow = true; w.position.set(x, r, s * 0.92); w.rotation.y = 0; g.add(w); wl.push({ w, r }); }
  const h = horseRig(coat, seed); h.g.position.x = 2.7; g.add(h.g);
  return { g, wl, horse: h };
}

/** 1919 one-ton truck (Model TT style) facing +X */
function truck({ paint = "#2f4a3a", cargo = "crates", seed = 1 } = {}) {
  const g = new THREE.Group(), k = new Kit(), W = wheels(), blk = "#1b1b1d", wd = "#8a6a44", brass = "#c9a04a";
  k.box(4.6, 0.14, 0.16, blk, [0, 0.62, 0.42]); k.box(4.6, 0.14, 0.16, blk, [0, 0.62, -0.42]);
  k.box(1.0, 0.62, 0.86, paint, [1.75, 1.05, 0]); k.box(1.02, 0.08, 0.9, blk, [1.75, 1.38, 0]);       // bonnet
  k.box(0.12, 0.82, 0.8, blk, [2.28, 1.05, 0]); k.box(0.04, 0.66, 0.64, brass, [2.35, 1.07, 0]);     // radiator
  for (const s of [-1, 1]) { k.cyl(0.11, 0.09, 0.16, 10, brass, [2.3, 1.3, s * 0.55, 0, 0, PI / 2]); k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 10, 1, true, 0, PI), blk, [1.7, 0.6, s * 0.72, PI / 2, 0, 0]);
    k.box(1.4, 0.05, 0.3, blk, [0.55, 0.72, s * 0.72]); }
  k.box(0.12, 1.5, 1.3, paint, [1.2, 1.3, 0]);                                     // dash / cowl
  k.box(0.8, 0.5, 1.2, "#3a2a22", [0.75, 1.0, 0]); k.box(0.12, 0.65, 1.2, "#3a2a22", [0.35, 1.35, 0]); // seat
  k.add(new THREE.TorusGeometry(0.17, 0.02, 4, 12), blk, [1.0, 1.55, 0.28, 0, PI / 2 + 0.6]); k.rod(V(1.15, 1.2, 0.28), V(1.0, 1.55, 0.28), 0.02, blk);
  for (const [x, z] of [[1.22, 0.6], [1.22, -0.6], [0.28, 0.6], [0.28, -0.6]]) k.box(0.06, 1.05, 0.06, blk, [x, 2.0, z]);
  k.box(1.15, 0.07, 1.45, blk, [0.75, 2.55, 0]);                                   // cab roof
  k.box(2.7, 0.12, 1.7, wd, [-1.05, 1.0, 0]);                                       // stake bed
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) k.box(0.07, 0.6, 0.07, "#5e4630", [-2.3 + i * 0.5, 1.35, s * 0.83]); k.box(2.7, 0.07, 0.05, "#5e4630", [-1.05, 1.6, s * 0.83]); k.box(2.7, 0.07, 0.05, "#5e4630", [-1.05, 1.32, s * 0.83]); }
  const R = rng(seed);
  if (cargo === "crates") for (let i = 0; i < 4; i++) crateGeo(k, [-0.4 - (i % 2) * 0.9, 1.06 + (i > 1 ? 0.8 : 0), (i > 1 ? 0.1 : (i % 2 ? -0.4 : 0.4)), 0, R() * 0.3, 0, 0.95, 0.95, 0.95]);
  if (cargo === "barrels") for (let i = 0; i < 6; i++) barrelGeo(k, [-0.4 - (i % 3) * 0.75, 1.06, i < 3 ? -0.38 : 0.38]);
  if (cargo === "ice") { k.box(2.3, 0.6, 1.4, "#cfe3ea", [-1.05, 1.36, 0]); k.box(2.3, 0.1, 1.45, "#6b5a4a", [-1.05, 1.72, 0]); }
  g.add(meshOf(k.geo(), VMAT));
  const wl = []; for (const x of [1.75, -1.6]) for (const s of [-1, 1]) { const w = new THREE.Mesh(W.auto, VMAT); w.castShadow = true; w.position.set(x, 0.42, s * 0.8); g.add(w); wl.push({ w, r: 0.42 }); }
  return { g, wl };
}

/** two-wheel push cart facing +X; kind "fruit" (umbrella + fruit) or "hand" (crates) */
function pushCart(k, t, kind = "fruit", seed = 1) {
  k.push(t); const wd = "#7a5634", R = rng(seed);
  k.box(1.9, 0.1, 1.0, wd, [0, 0.82, 0]); for (const s of [-1, 1]) k.box(1.9, 0.22, 0.05, kind === "fruit" ? "#3f6a3a" : wd, [0, 0.95, s * 0.5]);
  for (const s of [-1, 1]) { k.rod(V(0.9, 0.85, s * 0.4), V(1.75, 0.95, s * 0.42), 0.035, "#5a3e26"); k.rod(V(-0.8, 0.8, s * 0.42), V(-0.8, 0.0, s * 0.42), 0.035, "#5a3e26"); }
  for (const s of [-1, 1]) { k.add(new THREE.TorusGeometry(0.45, 0.04, 4, 16), "#2a2420", [0.15, 0.45, s * 0.6]); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.box(0.03, 0.42, 0.03, wd, [0.15 + Math.sin(a) * 0.21, 0.45 + Math.cos(a) * 0.21, s * 0.6, 0, 0, -a]); } }
  k.cyl(0.04, 0.04, 1.3, 5, "#2a2a2a", [0.15, 0.45, 0, PI / 2]);
  if (kind === "fruit") {
    const fr = ["#e8742a", "#c8302a", "#e8c84a", "#6aa83a", "#9a3a5a"];
    for (let i = 0; i < 4; i++) { k.box(0.42, 0.18, 0.9, "#a87a4a", [-0.7 + i * 0.47, 0.96, 0, 0.25 * 0]);
      for (let j = 0; j < 9; j++) k.sph(0.075, fr[(i + (j % 2)) % fr.length], [-0.82 + i * 0.47 + (j % 3) * 0.12, 1.1 + 0.04 * (j % 2), -0.3 + Math.floor(j / 3) * 0.3], 6, 4); }
    k.cyl(0.025, 0.025, 1.8, 5, "#5a3e26", [0, 1.75, 0]);
    for (let i = 0; i < 8; i++) { const a0 = i * PI / 4; k.add(new THREE.ConeGeometry(1.25, 0.55, 2, 1, true, a0, PI / 4), i % 2 ? "#f2efe6" : "#c0392b", [0, 2.75, 0]); }
    k.add(new THREE.ConeGeometry(1.25, 0.55, 8, 1, true), "#7a2a20", [0, 2.75, 0, PI, 0, 0, 0.99, 0.2, 0.99]);
  } else for (let i = 0; i < 3; i++) crateGeo(k, [-0.5 + i * 0.55, 0.87, 0, 0, R() * 0.3, 0, 0.62, 0.62, 0.62]);
  return k.pop();
}
function benchGeo(k, t) { k.push(t); const wd = "#7a5232", ir = "#2a2c2a";
  for (const x of [-0.8, 0.8]) { k.box(0.06, 0.45, 0.45, ir, [x, 0.22, 0]); k.box(0.06, 0.5, 0.06, ir, [x, 0.7, -0.22, -0.15]); }
  for (let i = 0; i < 3; i++) k.box(1.8, 0.04, 0.12, wd, [0, 0.46, -0.15 + i * 0.15]);
  for (let i = 0; i < 2; i++) k.box(1.8, 0.1, 0.03, wd, [0, 0.72 + i * 0.16, -0.24 - i * 0.02, -0.15]); return k.pop(); }
function hydrantGeo(k, t) { k.push(t); const r = "#b8281e";
  k.cyl(0.2, 0.22, 0.08, 10, r, [0, 0.04, 0]); k.cyl(0.14, 0.15, 0.62, 10, r, [0, 0.38, 0]); k.cyl(0.18, 0.18, 0.06, 10, r, [0, 0.66, 0]);
  k.sph(0.14, r, [0, 0.7, 0]); k.cyl(0.04, 0.05, 0.08, 6, "#d8c070", [0, 0.86, 0]);
  for (const s of [-1, 1]) k.cyl(0.06, 0.06, 0.14, 8, r, [s * 0.16, 0.45, 0, 0, 0, PI / 2]); k.cyl(0.08, 0.08, 0.12, 8, r, [0, 0.42, 0.16, PI / 2]); return k.pop(); }
function postGeo(k, t) { k.push(t); const ir = "#24282a"; k.cyl(0.07, 0.09, 1.1, 8, ir, [0, 0.55, 0]); k.sph(0.11, ir, [0, 1.15, 0]); k.add(new THREE.TorusGeometry(0.09, 0.02, 4, 10), "#8a7a4a", [0, 0.95, 0.1]); return k.pop(); }
function bollardGeo(k, t) { k.push(t); const ir = "#1f2224"; k.cyl(0.22, 0.26, 0.55, 10, ir, [0, 0.27, 0]); k.sph(0.25, ir, [0, 0.58, 0, 0, 0, 0, 1, 0.55, 1]); return k.pop(); }
function poleGeo(k, t, arms = 2) { k.push(t); const wd = "#5a4632";
  k.cyl(0.11, 0.17, 10, 6, wd, [0, 5, 0]);
  for (let i = 0; i < arms; i++) { const y = 9.4 - i * 0.75; k.box(2.4, 0.12, 0.12, "#4e3c2a", [0, y, 0]);
    for (const x of [-1.05, -0.55, 0.55, 1.05]) { k.cyl(0.02, 0.02, 0.16, 4, "#3a3a3a", [x, y + 0.12, 0]); k.cyl(0.06, 0.07, 0.12, 6, "#5f9a8a", [x, y + 0.22, 0]); } }
  return k.pop(); }
function kioskGeo(k, t) { k.push(t); const gr = "#2f4f3a", wd = "#6b4a2e";
  k.box(1.8, 1.0, 1.2, gr, [0, 0.5, 0]); k.box(2.0, 0.06, 1.4, wd, [0, 1.03, 0.05]);
  for (let i = 0; i < 6; i++) k.box(0.32, 0.05 + 0.02 * (i % 3), 0.42, i % 2 ? "#e8e2d0" : "#d8d2c0", [-0.75 + i * 0.3, 1.08, 0.35, 0, 0.1 * (i % 3 - 1)]);
  for (const x of [-0.9, 0.9]) k.box(0.07, 1.4, 0.07, wd, [x, 1.75, -0.45]);
  k.box(2.0, 1.4, 0.06, gr, [0, 1.75, -0.55]); for (let i = 0; i < 5; i++) k.box(0.34, 0.46, 0.02, ["#e8d8a8", "#f2efe6", "#d8b890", "#e8e2d0", "#c8d8e0"][i], [-0.72 + i * 0.36, 1.9, -0.51]);
  k.box(2.2, 0.08, 1.5, "#7a2a22", [0, 2.5, -0.1, -0.12]); return k.pop(); }
function awningGeo(k, x0, z0, w, colA, depth = 1.6) {   // street-facing (+Z) striped awning on a wall at z0
  const n = Math.round(w / 0.4), sw = w / n, a = Math.atan2(0.5, depth);
  for (let i = 0; i < n; i++) k.box(sw, 0.03, Math.hypot(depth, 0.5), i % 2 ? "#f0ebdc" : colA, [x0 - w / 2 + (i + 0.5) * sw, 2.78, z0 + depth / 2, a]);
  for (const s of [-1, 1]) k.rod(V(x0 + s * (w / 2 - 0.05), 2.5, z0 + depth), V(x0 + s * (w / 2 - 0.05), 3.05, z0), 0.02, "#2a2a2a");
}
function valanceGeo(kw, x0, z0, w, colA, depth = 1.6) {
  const n = Math.round(w / 0.4), sw = w / n;
  for (let i = 0; i < n; i++) kw.box(sw, 0.24, 0.02, i % 2 ? "#f0ebdc" : colA, [x0 - w / 2 + (i + 0.5) * sw, 2.42, z0 + depth + 0.01], (x, y) => [cl(-y / 0.24 + 0.5) * 0.05, x0 * 0.3 + i * 0.4, 0, 1]);
}

// sign atlas (one texture, one material for all hand-painted shop boards)
const SIGNS = ["F. ROSSI & SONS · GROCER", "PASTICCERIA", "SALUMERIA ITALIANA", "BARBER", "DRY GOODS", "MEAT MARKET", "APOTHECARY", "HARDWARE", "TAILOR", "OYSTER HOUSE", "PURITY DISTILLING CO.", "NEWS", "TOBACCO · CIGARS", "FRESH FISH", "BAKERY", "SHIP CHANDLER"];
function signAtlas() {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 1024; const c = cv.getContext("2d"); const bgs = ["#2a3d2c", "#5a1f1a", "#1c2430", "#3a2a1a", "#203a3a", "#4a2a3a"];
  SIGNS.forEach((s, i) => { const x = (i % 2) * 512, y = Math.floor(i / 2) * 128; c.fillStyle = bgs[i % bgs.length]; c.fillRect(x, y, 512, 128);
    c.strokeStyle = "#d9b45a"; c.lineWidth = 6; c.strokeRect(x + 8, y + 8, 496, 112);
    c.fillStyle = "#f2d78a"; let fs = 70; c.font = `bold ${fs}px Georgia, serif`; while (c.measureText(s).width > 460 && fs > 20) { fs -= 2; c.font = `bold ${fs}px Georgia, serif`; }
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x + 256, y + 66); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function signQuad(list, i, w, h, m) {   // plane (+Z facing) with atlas UVs for sign i, transformed by matrix m
  const g = new THREE.PlaneGeometry(w, h); const u0 = (i % 2) * 0.5, v1 = 1 - Math.floor(i / 2) / 8, v0 = v1 - 1 / 8, uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * 0.5, v0 + uv.getY(k) / 8);
  g.applyMatrix4(m); list.push(g);
}

// =================================================================================================== the module
/**
 * @param world THREE.Group of the board (clip root)
 * @param o { ter (makeTerrain result), floodH(x,z,T,t), burst=766, houses=[], scene, freezeUntil=124, calm=(f)=>bool,
 *            seed=1, puppets=true }
 * @returns { group, update(f, T, cam, sunDir), items }
 */
export function buildStreetLife(world, o = {}) {
  const { ter, floodH = () => 0, burst = 766, houses = [], scene = world, freezeUntil = 124, puppets = true, hookEnd = 108, hookT = 3.2 } = o;
  const calmAt = o.calm || ((f) => f >= 1734 && f < 1832);
  const heightAt = o.heightAt || ter?.heightAt || (() => 0);
  const OX = o.tank?.[0] ?? -10, OZ = o.tank?.[1] ?? 70;
  const root = new THREE.Group(); root.name = "streetlife1919"; world.add(root);
  const S = new Kit(), SM = new Kit(), KW = new Kit(true);   // static wood/paint, static metal, waving cloth
  const signGeos = [];
  const R = rng(o.seed || 1919);
  const gy = (x, z) => Math.max(heightAt(x, z), -0.12);

  // flood arrival (seconds after the burst) at a point; Infinity = never
  const arrival = (x, z, thr = 0.25) => { for (let s = 0.05; s < 40; s += s < 4 ? 0.05 : 0.25) if (floodH(x, z, s) > thr) return s; return Infinity; };
  const awayDir = (x, z) => { const dx = x - OX, dz = z - OZ, n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };

  // ---------------------------------------------------------------- roads: granite kerbs, manholes
  const roads = (ter?.paths || []).filter((p) => p.kind === "road").map((p) => ({ x0: p.X[0], z0: p.Z[0], x1: p.X[p.n - 1], z1: p.Z[p.n - 1], hw: p.hw }));
  const BX0 = -118, BX1 = 118, BZ0 = -113, BZ1 = 113;
  for (const r of roads) {
    const alongX = Math.abs(r.z1 - r.z0) < Math.abs(r.x1 - r.x0), c = alongX ? r.z0 : r.x0;
    let a0 = Math.max(alongX ? Math.min(r.x0, r.x1) : Math.min(r.z0, r.z1), alongX ? BX0 : BZ0), a1 = Math.min(alongX ? Math.max(r.x0, r.x1) : Math.max(r.z0, r.z1), alongX ? BX1 : BZ1);
    for (const side of [-1, 1]) {
      // gaps where a perpendicular road meets this side
      const gaps = [];
      for (const q of roads) { if (q === r) continue; const qX = Math.abs(q.z1 - q.z0) < Math.abs(q.x1 - q.x0); if (qX === alongX) continue;
        const qc = qX ? q.z0 : q.x0, lo = qX ? Math.min(q.x0, q.x1) : Math.min(q.z0, q.z1), hi = qX ? Math.max(q.x0, q.x1) : Math.max(q.z0, q.z1), e = c + side * (r.hw + 0.15);
        if (e >= lo - 0.5 && e <= hi + 0.5) gaps.push([qc - q.hw - 0.3, qc + q.hw + 0.3]);
        else if (Math.abs(e - lo) < r.hw + 3 || Math.abs(e - hi) < r.hw + 3) { /* T-junction on the other side */ } }
      // T-junction: the perpendicular road ends at this road on this side
      for (const q of roads) { if (q === r) continue; const qX = Math.abs(q.z1 - q.z0) < Math.abs(q.x1 - q.x0); if (qX === alongX) continue;
        const qc = qX ? q.z0 : q.x0, lo = qX ? Math.min(q.x0, q.x1) : Math.min(q.z0, q.z1), hi = qX ? Math.max(q.x0, q.x1) : Math.max(q.z0, q.z1);
        const endsHere = (Math.abs(lo - c) < 0.5 && side > 0) || (Math.abs(hi - c) < 0.5 && side < 0); if (endsHere) gaps.push([qc - q.hw - 0.3, qc + q.hw + 0.3]); }
      for (let s = a0; s < a1; s += 1.6) {
        const m = s + 0.8; if (gaps.some(([g0, g1]) => m > g0 && m < g1)) continue;
        const L = 1.55, e = c + side * (r.hw + 0.16), x = alongX ? m : e, z = alongX ? e : m, sh = 0.85 + 0.3 * hash(s * 3.1 + side);
        const col = new THREE.Color("#9d9890").multiplyScalar(sh);
        S.box(alongX ? L : 0.32, 0.32, alongX ? 0.32 : L, col, [x, -0.04, z]);
      }
      // manholes + grates every ~34 m
    }
    for (let s = a0 + 17; s < a1; s += 34) { const off = r.hw > 5 ? 0 : 0.8 * Math.sign(hash(s) - 0.5), x = alongX ? s : c + off, z = alongX ? c + off : s;
      if (alongX && Math.abs(c - 30) < 1 && Math.abs(((s + 112) % 14)) < 1.2) continue;
      SM.cyl(0.5, 0.5, 0.05, 14, "#2a2826", [x, 0.08, z]); SM.add(new THREE.TorusGeometry(0.4, 0.025, 4, 14), "#3a3632", [x, 0.11, z, PI / 2]);
      for (let i = -2; i <= 2; i++) SM.box(0.62 - Math.abs(i) * 0.08, 0.02, 0.04, "#3a3632", [x, 0.11, z + i * 0.14]);
      const gx = alongX ? s + 6 : c + r.hw - 0.35, gz = alongX ? c + r.hw - 0.35 : s + 6;     // gutter grate
      SM.box(alongX ? 0.9 : 0.45, 0.04, alongX ? 0.45 : 0.9, "#232120", [gx, 0.08, gz]); }
  }

  // ---------------------------------------------------------------- shop fronts on the Commercial St row (z = 12, front at 16.5)
  const shopCols = ["#c0392b", "#2f6a4a", "#2f4f7a", "#b8862a", "#7a2a4a", "#3a6a6a"];
  const frontsN = []; for (let x = -110; x < 112; x += 11.5) { if (Math.abs(x + 62) < 7 || Math.abs(x - 48) < 7) continue; frontsN.push(x); }
  const signM = new THREE.Matrix4();
  frontsN.forEach((x, i) => {
    const z0 = 16.52, col = shopCols[i % shopCols.length], si = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 14, 9, 13, 15][i % 14];
    if (i % 3 !== 2) { awningGeo(S, x - 2.2, z0, 4.6, col); valanceGeo(KW, x - 2.2, z0, 4.6, col); }
    S.box(4.4, 0.62, 0.06, "#1c1a18", [x - 2.2, 3.42, z0 + 0.02]);
    signQuad(signGeos, si, 4.2, 0.52, signM.makeTranslation(x - 2.2, 3.42, z0 + 0.06));
    // window boxes / crates / barrels at shop fronts
    if (i % 2 === 0) { crateGeo(S, [x + 2.6, gy(x + 2.6, 17.6), 17.6, 0, 0.2, 0, 0.75, 0.75, 0.75], "#a87a4a"); crateGeo(S, [x + 3.3, gy(x + 3.3, 17.5), 17.5, 0, -0.1, 0, 0.75, 0.75, 0.75]);
      for (let j = 0; j < 6; j++) S.sph(0.11, ["#e8742a", "#c8302a", "#6aa83a"][j % 3], [x + 2.45 + (j % 3) * 0.22, gy(x, 17.6) + 0.66, 17.5 + Math.floor(j / 3) * 0.2], 6, 4); }
    else { barrelGeo(S, [x + 2.9, gy(x + 2.9, 17.4), 17.4, 0, 0, 0, 0.85, 0.85, 0.85]); }
    // blade sign / barber pole
    if (i % 4 === 1) { S.box(0.05, 0.05, 1.0, "#1c1a18", [x + 1.2, 4.6, z0 + 0.5]); S.box(0.06, 0.6, 0.85, col, [x + 1.2, 4.22, z0 + 0.62]); }
    if (si === 3) { S.cyl(0.09, 0.09, 1.0, 8, "#f2efe6", [x + 0.9, 2.2, z0 + 0.2]); for (let j = 0; j < 4; j++) S.box(0.19, 0.06, 0.19, j % 2 ? "#c0392b" : "#2f4f7a", [x + 0.9, 1.8 + j * 0.25, z0 + 0.2, 0, j * 0.6, 0.5]); }
  });
  // Purity Distilling Co. sign on the big freight shed (north face) + Engine 31-style poster boards
  signQuad(signGeos, 10, 14, 1.7, new THREE.Matrix4().compose(V(-60, 5.0, 69.88), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), V(1, 1, 1)));
  S.box(14.4, 2.0, 0.1, "#1c1a18", [-60, 5.0, 69.95]);

  // ---------------------------------------------------------------- street furniture (static, merged)
  const hydr = [[-58, 22.6], [-2, 22.7], [44.2, 22.8], [-90, 37.4], [12, 37.4], [62, 37.3], [27, 71.6], [-66.5, 1.2], [52.5, -46], [-2, 99]];
  hydr.forEach(([x, z]) => hydrantGeo(SM, [x, gy(x, z), z, 0, hash(x) * 3]));
  for (const x of [-96, -80, -45, -34, 2, 9, 34, 66, 80, 92]) postGeo(SM, [x, gy(x, 23.1), 23.1]);
  for (const x of [-100, -86, -24, -10, 30, 56, 70, 104]) postGeo(SM, [x, gy(x, 37.0), 37.0]);
  const benches = [[-30, 17.4, 0], [8, 17.5, 0], [60, 17.6, 0], [92, 17.5, 0], [-72, 42.2, PI], [70, 42.6, PI], [86, 56, PI / 2], [-26, -92, 0], [-54, -92, 0]];
  benches.forEach(([x, z, r]) => benchGeo(S, [x, gy(x, z), z, 0, r]));
  for (let x = -100; x <= 100; x += 8) bollardGeo(SM, [x, 0.9, 113.2]);
  kioskGeo(S, [56.2, gy(56.2, 20.0), 20.0, 0, -PI / 2 + 0.3]);
  signQuad(signGeos, 11, 1.4, 0.4, new THREE.Matrix4().compose(V(56.2, 2.75, 20.0).add(V(Math.sin(-PI / 2 + 0.3), 0, Math.cos(-PI / 2 + 0.3)).multiplyScalar(0.62)), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2 + 0.3), V(1, 1, 1)));
  pushCart(S, [21.6, gy(21.6, 41.6), 41.6, 0, 0.25], "fruit", 3);
  // telegraph poles + wires (wharf road, cross streets, back street)
  const poleLines = [[[-110, 107.6], [110, 107.6]], [[53.5, 26], [53.5, -110]], [[-56.5, 26], [-56.5, -110]], [[-110, 5.2], [110, 5.2]], [[-110, 43.8], [-30, 43.8]]];
  const W = new Kit();
  for (const [[ax, az], [bx, bz]] of poleLines) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 26)), dirx = (bx - ax) / L, dirz = (bz - az) / L, ry = Math.atan2(dirx, dirz) + PI / 2;
    const tops = [];
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n + 0.0, z = az + (bz - az) * i / n;
      if (Math.hypot(x - OX, z - OZ) < 17 || (Math.abs(x - 36) < 9 && Math.abs(z - 78) < 8)) { tops.push(null); continue; }
      poleGeo(S, [x, gy(x, z), z, 0, ry]); tops.push(V(x, gy(x, z), z)); }
    for (let i = 0; i < n; i++) { const A = tops[i], B = tops[i + 1]; if (!A || !B) continue;
      for (const [off, dy] of [[-1.05, 9.62], [-0.55, 9.62], [0.55, 9.62], [1.05, 9.62], [-0.8, 8.87], [0.8, 8.87]]) {
        const px = -dirz * off, pz = dirx * off, a = V(A.x + px, A.y + dy, A.z + pz), b = V(B.x + px, B.y + dy, B.z + pz);
        const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(a.clone().lerp(b, u).add(V(0, -0.55 * 4 * u * (1 - u), 0))); }
        for (let k = 0; k < 8; k++) W.rod(pts[k], pts[k + 1], 0.03, "#1a1a1a", 3); } }
  }
  // flags on poles (firehouse yard, courthouse, pier head) + angled house flags
  const flags = [];
  // (flag planes are built centred: shift so the hoist edge sits on the pole)
  const addFlag = (x, z, hgt, ry, w = 2.4, h = 1.5, kind = "us", ph = 0) => {
    S.cyl(0.07, 0.1, hgt, 6, "#e8e4da", [x, gy(x, z) + hgt / 2, z]); S.sph(0.12, "#c9a04a", [x, gy(x, z) + hgt + 0.1, z]);
    const top = gy(x, z) + hgt - h / 2 - 0.1, cx = x + Math.cos(ry) * w / 2, cz = z - Math.sin(ry) * w / 2;
    if (kind === "us") { const wv = (lx) => [cl((lx + w / 2) / w) * 0.45, ph - (lx + w / 2) * 2.4, 0, 1];
      for (let i = 0; i < 7; i++) KW.add(new THREE.PlaneGeometry(w, h / 7, 10, 1), i % 2 ? "#f2efe6" : "#b8281e", [cx, top - h / 2 + (i + 0.5) * h / 7, cz, 0, ry], (lx) => wv(lx));
      for (const s of [-1, 1]) { const cw = w * 0.42; KW.add(new THREE.PlaneGeometry(cw, h * 0.54, 4, 1), "#1f2f6a", [cx - Math.cos(ry) * (w - cw) / 2 + Math.sin(ry) * s * 0.012, top + h * 0.23, cz + Math.sin(ry) * (w - cw) / 2 + Math.cos(ry) * s * 0.012, 0, ry], (lx) => wv(lx - (w - cw) / 2)); } }
    else { const cols = kind === "it" ? ["#2f8a3a", "#f2efe6", "#c0392b"] : ["#7a2a22", "#e8d8a8", "#7a2a22"];
      for (let i = 0; i < 3; i++) { const sw = w / 3; KW.add(new THREE.PlaneGeometry(sw, h, 4, 1), cols[i], [x + Math.cos(ry) * (sw * (i + 0.5)), top, z - Math.sin(ry) * (sw * (i + 0.5)), 0, ry], (lx) => { const u = lx + sw / 2 + i * sw; return [cl(u / w) * 0.45, ph - u * 2.4, 0, 1]; }); } }
    flags.push([x, z]);
  };
  addFlag(44.5, 70.2, 9, 0.4, 2.6, 1.6, "us", 0.3); addFlag(-24, -92, 12, 0.2, 3, 1.9, "us", 1.1); addFlag(76, 157, 7, 0.9, 2.2, 1.4, "us", 2.0);
  addFlag(-4, 108, 8, 0.6, 2.0, 1.3, "us", 2.7);
  // house flags: Italian tricolore and US flags on short angled poles from the 2nd floor (Commercial St row)
  frontsN.forEach((x, i) => { if (i % 3 !== 1) return; const z = 16.55, y = 6.2, L = 2.0, a = 0.75;
    S.rod(V(x + 2.2, y, z), V(x + 2.2, y + Math.cos(a) * L * 0.5, z + Math.sin(a) * L), 0.035, "#e8e4da");
    const tx = x + 2.2, ty = y + Math.cos(a) * L * 0.5 - 0.55, tz = z + Math.sin(a) * L - 0.1, w = 1.2, h = 0.8, cols = i % 2 ? ["#2f8a3a", "#f2efe6", "#c0392b"] : ["#1f2f6a", "#f2efe6", "#b8281e"];
    for (let j = 0; j < 3; j++) KW.add(new THREE.PlaneGeometry(w / 3, h, 3, 1), cols[j], [tx + (j + 0.5) * w / 3 - w / 2 + 0.6, ty, tz, 0, 0], (lx) => { const u = lx + w / 6 + j * w / 3; return [u / w * 0.3, i + u * -2.5, 0, 1]; });
  });
  // bunting under the El girders + across the cross streets (pennants on a sagging cord)
  const bunt = (a, b, sag, cols, n, phase = 0) => { const pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push(a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0))); }
    for (let i = 0; i < n; i++) KW.rod(pts[i], pts[i + 1], 0.02, "#3a3028", 3);
    const d = b.clone().sub(a).setY(0).normalize(), nx = -d.z, nz = d.x;
    for (let i = 0; i < n; i++) { const p = pts[i].clone().lerp(pts[i + 1], 0.5), tri = new THREE.BufferGeometry(), hw = 0.28;
      tri.setAttribute("position", new THREE.Float32BufferAttribute([-hw, 0, 0, hw, 0, 0, 0, -0.6, 0], 3)); tri.computeVertexNormals();
      KW.add(tri, cols[i % cols.length], [p.x, p.y, p.z, 0, Math.atan2(d.x, d.z) - PI / 2], (x, y) => [-y * 0.5, phase + i * 0.7, 0, 1]); } };
  const itc = ["#2f8a3a", "#f2efe6", "#c0392b"], usc = ["#b8281e", "#f2efe6", "#1f3f8a"];
  for (let x0 = -112; x0 < 112; x0 += 14) { if (x0 > -34 && x0 < 14) continue; for (const zz of [27.2, 32.8]) bunt(V(x0, 7.05, zz), V(x0 + 14, 7.05, zz), 1.1, (x0 / 14) % 2 ? itc : usc, 16, x0 * 0.1); }
  bunt(V(44, 9.5, 17), V(52, 9.5, 17), 1.2, itc, 10, 1); bunt(V(-66, 9.5, 17), V(-58, 9.5, 17), 1.2, usc, 10, 2);
  bunt(V(-41, 8.5, -16.6), V(-41, 8.5, -31.4), 1.6, itc, 16, 0.5); bunt(V(16.5, 8.5, -16.6), V(16.5, 8.5, -31.4), 1.6, usc, 16, 1.5);
  // laundry lines between the backs of the houses (across the back street z=0 and the alleys)
  const linen = ["#f2efe6", "#e8e2d0", "#c8d8e8", "#f2e0c8", "#d8c8b8", "#e8e8f2", "#b8c8a8", "#c05a4a", "#3a4a6a"];
  const laundry = (a, b, sag, seed) => { const Rl = rng(seed), pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0))); }
    for (let i = 0; i < 10; i++) KW.rod(pts[i], pts[i + 1], 0.02, "#d8d0c0", 3);
    const d = b.clone().sub(a).setY(0).normalize(), ry = Math.atan2(d.x, d.z) - PI / 2, L = a.distanceTo(b);
    for (let s = 0.08 + Rl() * 0.05; s < 0.92; s += (0.7 + Rl() * 0.6) / L) {
      const p = a.clone().lerp(b, s).add(V(0, -sag * 4 * s * (1 - s), 0)), col = linen[Math.floor(Rl() * linen.length)], kind = Rl(), ph = Rl() * 6;
      const wv = (h) => (x, y) => [cl(-y / h) * 0.35, ph + x * 0.5, 0, 1];
      if (kind < 0.35) { const w = 0.9 + Rl() * 0.4, h = 1.0 + Rl() * 0.4; KW.add(new THREE.PlaneGeometry(w, h, 2, 3).translate(0, -h / 2, 0), col, [p.x, p.y, p.z, 0, ry], wv(h)); s += w / L * 0.6; }
      else if (kind < 0.7) { KW.add(new THREE.PlaneGeometry(0.5, 0.6, 1, 2).translate(0, -0.3, 0), col, [p.x, p.y, p.z, 0, ry], wv(0.6));
        for (const sd of [-1, 1]) KW.add(new THREE.PlaneGeometry(0.2, 0.35, 1, 1).translate(sd * 0.33, -0.18, 0), col, [p.x, p.y, p.z, 0, ry, sd * 0.5], wv(0.6)); }
      else { for (const sd of [-1, 1]) KW.add(new THREE.PlaneGeometry(0.2, 0.75, 1, 2).translate(sd * 0.12, -0.375, 0), Rl() < 0.5 ? "#4a4a5a" : "#6a5a4a", [p.x, p.y, p.z, 0, ry], wv(0.75)); }
    } };
  let ls = 1;
  for (let x = -104; x < 110; x += 11.5) { if (Math.abs(x + 62) < 8 || Math.abs(x - 48) < 8) continue;
    if (hash(x) < 0.7) laundry(V(x, 5.6 + hash(x + 1) * 2.2, 7.45), V(x + (hash(x + 2) - 0.5) * 3, 5.4 + hash(x + 3) * 2.2, -7.45), 0.7, ls++);
    if (hash(x + 9) < 0.6) laundry(V(x, 6.4 + hash(x + 4) * 2, -16.45), V(x + (hash(x + 5) - 0.5) * 3, 6.4 + hash(x + 6) * 2, -31.45), 0.9, ls++);
    if (hash(x + 19) < 0.5) laundry(V(x, 6.4 + hash(x + 7) * 2, -64.45), V(x + (hash(x + 8) - 0.5) * 3, 6.4, -79.45), 0.9, ls++); }

  // trees in leaf (yards, harbour edge, back streets)
  if (o.trees !== false && o.scatterTrees && ter) root.add(o.scatterTrees(ter, { kind: "broadleaf", points: [[86, 64, 0.85], [104, 58, 0.8], [104, 74, 0.9], [92, 88, 0.7], [-104, 40, 0.75], [-104, 66, 0.8], [-100, 92, 0.85], [-30, 92, 0.6], [16, 92, 0.65], [-6, -92, 0.7], [-60, -92, 0.75]], avoidFlat: false, seed: 31 }));
  // derrick on the wharf (static mast + boom; the load swings)
  S.cyl(0.18, 0.24, 12, 6, "#5a4632", [22, 6, 109]); S.rod(V(22, 2, 109), V(28, 10.5, 112), 0.14, "#5a4632");
  for (const [dx, dz] of [[-4, -3], [4, -3], [0, 4]]) S.rod(V(22, 12, 109), V(22 + dx, 0.4, 109 + dz), 0.03, "#2a2420");
  S.rod(V(22, 11.5, 109), V(28, 10.5, 112), 0.03, "#2a2420");

  // ---------------------------------------------------------------- build static meshes
  const staticM = meshOf(S.geo(), VMAT); staticM.name = "sl-static"; root.add(staticM);
  const metalM = meshOf(SM.geo(), VMET); metalM.name = "sl-metal"; root.add(metalM);
  const wireM = meshOf(W.geo(), VMAT, false); wireM.name = "sl-wires"; root.add(wireM);
  const waveMat = waveMaterial(); const waveM = meshOf(KW.geo(), waveMat); waveM.name = "sl-cloth"; root.add(waveM);
  const signM2 = new THREE.Mesh(mergeGeometries(signGeos), (() => { const t = signAtlas(); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 }); })()); signM2.receiveShadow = true; root.add(signM2);

  // ---------------------------------------------------------------- loose cargo: barrels / crates / sacks (instanced, float after the burst)
  const loose = { barrel: [], crate: [], sack: [] };
  const put = (kind, x, z, y = null, rx = 0, ry = R() * 6.28, s = 1, extra = {}) => loose[kind].push({ x, z, y0: y ?? gy(x, z), rx, ry, s, ph: R() * 6.28, carry: 6 + R() * 12, ...extra });
  const barrelStack = (x, z, n = 3, ry = 0) => {   // pyramid of barrels lying on their side
    const c = Math.cos(ry), s = Math.sin(ry); let row = 0;
    for (let lv = n; lv > 0; lv--, row++) for (let i = 0; i < lv; i++) { const u = (i - (lv - 1) / 2) * 0.74; put("barrel", x + u * c, z - u * s, gy(x, z) + 0.36 + row * 0.62, PI / 2, ry + PI / 2, 1, { lying: true }); } };
  const clusterB = (x, z, n) => { for (let i = 0; i < n; i++) put("barrel", x + (i % 3) * 0.8 + R() * 0.1, z + Math.floor(i / 3) * 0.8 + R() * 0.1); };
  const clusterC = (x, z, n) => { for (let i = 0; i < n; i++) put("crate", x + (i % 2) * 0.85, z + Math.floor(i / 4) * 0.85, gy(x, z) + (Math.floor(i / 2) % 2) * 0.8, 0, R() * 0.2); };
  const clusterS = (x, z, n) => { for (let i = 0; i < n; i++) put("sack", x + (i % 3) * 0.7, z + Math.floor(i / 3) * 0.95, gy(x, z) + (i > 5 ? 0.4 : 0), 0, PI / 2 + R() * 0.3); };
  // the wharf + loading yards (replaces the old static barrel field at z 96-108)
  barrelStack(-36, 97, 4, 0); barrelStack(-26, 104, 3, 0.4); clusterB(-31, 108, 7); clusterC(-20, 97, 8); clusterS(-40, 104, 9);
  barrelStack(24, 98, 4, -0.3); clusterB(30, 104, 8); clusterC(36, 97, 6); clusterS(18, 105, 6);
  // Purity yard around the tank and the shed doors
  barrelStack(-34, 54, 3, 0.9); clusterB(-31, 60, 5); clusterB(16, 76, 6); clusterC(18, 66, 4); barrelStack(10, 86, 3, -0.2);
  clusterB(-70, 89, 9); clusterC(-52, 89, 6); clusterS(-63, 90, 6); clusterB(-94, 61, 6); clusterC(-84, 61, 4);
  // pier: crates + sacks waiting for the ship
  for (let z = 118; z < 154; z += 7) { put("crate", 69 + R() * 2, z, 0.8); put("barrel", 75 + R(), z + 2, 0.8); if (R() < 0.6) put("sack", 70.5, z + 3, 0.8, 0, PI / 2); }
  // shop-front sidewalk + yard odds and ends (south side)
  clusterB(-46, 44.5, 3); clusterC(32, 45, 3); clusterS(-82, 45, 3); clusterB(52, 46, 4); clusterC(-6, 46.5, 2);
  clusterB(58, 86, 6); barrelStack(57, 97, 3, 1.2); clusterC(62, 103, 4); clusterS(52, 90, 6); clusterB(16, 48.5, 4); clusterC(26, 50, 3); barrelStack(-20, 45.5, 3, 0); clusterS(4, 79, 6);
  // debris that appears with the wave (planks + shattered staves) - hidden before the burst
  const nDeb = 260, deb = [];
  for (let i = 0; i < nDeb; i++) { const a = hash(i + 401) * 2 * PI; deb.push({ a, r0: 14 + hash(i + 402) * 4, t0: hash(i + 403) * 1.5, v: 0.3 + 0.75 * Math.sqrt(hash(i + 404)), ph: hash(i + 405) * 6, L: 0.6 + 2.0 * hash(i + 406) ** 2 }); }
  const mkInst = (geo, list, mat = VMAT) => { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; im.count = list.length;
    list.forEach((it, i) => im.setColorAt(i, new THREE.Color(1, 1, 1).multiplyScalar(0.8 + 0.35 * hash(i * 7.3 + list.length)))); root.add(im); return im; };
  const IB = mkInst(barrelGeo(new Kit()).geo(), loose.barrel), IC = mkInst(crateGeo(new Kit()).geo(), loose.crate), IS = mkInst(sackGeo(new Kit()).geo(), loose.sack);
  const ID = mkInst(new Kit().box(1, 0.08, 0.26, "#8a6a48").box(0.12, 0.09, 0.27, "#5a4430", [0.3, 0, 0]).geo(), deb);
  for (const k of Object.keys(loose)) for (const it of loose[k]) it.tA = arrival(it.x, it.z);

  // ---------------------------------------------------------------- vehicles (rolling before the burst, swept after)
  const veh = [];
  const addVeh = (obj, path, extra = {}) => { root.add(obj.g); veh.push({ ...obj, path, ...extra }); obj.g.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); };
  // path(fe) -> {x,z,ry,v}; fe = "pre-burst frame" (frozen at the burst, own clock in the calm summer window)
  const lin = (x0, z0, dx, dz, v, f0 = 124) => (fe) => { const s = (fe - f0) / 30 * v; return { x: x0 + dx * s, z: z0 + dz * s, ry: Math.atan2(-dz, dx), v, s }; };
  addVeh(truck({ paint: "#2f4a3a", cargo: "crates", seed: 3 }), lin(-62, 30, 1, 0, 2.6));                // under the El, centre lane
  addVeh(truck({ paint: "#6a2a22", cargo: "ice", seed: 5 }), lin(80, 25.2, -1, 0, 1.7));                 // westbound kerb lane
  addVeh(wagon({ coat: "#3a2a22", cargo: "sacks", seed: 7 }), lin(-80, 35.6, 1, 0, 1.75));               // eastbound behind the story wagons
  addVeh(wagon({ coat: "#8a4a26", cargo: "barrels", seed: 9 }), lin(60, 101.5, -1, 0, 1.3));             // wharf road
  addVeh(wagon({ coat: "#5a3a28", cargo: "crates", seed: 11 }), lin(-95, 1.6, 1, 0, 1.4));               // back street
  addVeh(wagon({ coat: "#6b3f22", cargo: "mixed", seed: 13 }), lin(50.3, -90, 0, 1, 1.4));               // cross street, heading to Commercial
  addVeh(truck({ paint: "#1f2a44", cargo: "barrels", seed: 15 }), lin(-58.7, -40, 0, -1, 1.8));          // cross street, heading north
  // parked: delivery truck at the tank, loading wagon at the freight shed
  addVeh(truck({ paint: "#7a5a2a", cargo: "barrels", seed: 17 }), () => ({ x: -38, z: 63, ry: 0.3, v: 0 }));
  addVeh(wagon({ coat: "#2a1c14", cargo: "barrels", seed: 19 }), () => ({ x: -48, z: 93, ry: PI, v: 0 }));
  addVeh(wagon({ coat: "#9a968e", cargo: "sacks", seed: 21 }), () => ({ x: 64, z: 108.5, ry: PI / 2 + 0.1, v: 0 }));
  for (const v of veh) v.tA = null;

  // ---------------------------------------------------------------- smoke (cotton puffs): chimneys + ship funnel + derrick boiler
  const smokeSrc = []; houses.forEach((h) => h.updateMatrixWorld(true));
  houses.forEach((h, i) => { if (i % 3) return; h.updateMatrixWorld(true); const ridge = h.userData.height || 10; const p = V(10.6 * 0.27, ridge + 1.5, -9 * 0.18).applyMatrix4(h.matrixWorld); smokeSrc.push({ p, s: 1.5, dark: 0.72 + 0.12 * hash(i), n: 11 }); });
  smokeSrc.push({ p: V(95, 7.6, 144), s: 2.2, dark: 0.42, n: 16, ship: true });
  const puffs = []; smokeSrc.forEach((src, si) => { for (let k = 0; k < src.n; k++) for (let c = 0; c < 3; c++) puffs.push({ src, k, si, c, jx: hash(si * 31 + k * 7 + c) - 0.5, jy: hash(si * 13 + k * 3 + c + 0.3) - 0.5, jz: hash(si * 7 + k * 11 + c + 0.7) - 0.5 }); });
  const smokeMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#6a6a70", emissiveIntensity: 0.4, flatShading: false });
  const ISM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 2), smokeMat, puffs.length); ISM.frustumCulled = false; ISM.castShadow = false; root.add(ISM);
  puffs.forEach((p, i) => ISM.setColorAt(i, new THREE.Color(1, 1, 1).multiplyScalar(p.src.dark * (0.9 + 0.15 * p.jx))));

  // ---------------------------------------------------------------- birds: pigeons (ground flocks that flutter up) + gulls (circling)
  const pigG = new Kit(); pigG.sph(0.16, "#8a909a", [0, 0.2, 0, 0, 0, 0, 0.9, 0.85, 1.5], 8, 6); pigG.sph(0.09, "#5a6070", [0, 0.34, 0.2], 8, 6); pigG.sph(0.075, "#5a7a6a", [0, 0.27, 0.13], 6, 4);
  pigG.add(new THREE.ConeGeometry(0.025, 0.07, 4), "#d8a070", [0, 0.33, 0.31, PI / 2]); pigG.box(0.16, 0.03, 0.22, "#4a5060", [0, 0.2, -0.28, -0.25]);
  pigG.cyl(0.012, 0.012, 0.12, 3, "#c86a5a", [0.05, 0.06, 0]); pigG.cyl(0.012, 0.012, 0.12, 3, "#c86a5a", [-0.05, 0.06, 0]);
  const wingTri = (span, chord, col) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, chord * 0.6, 0, 0, -chord * 0.4, span, 0, -chord * 0.1, span * 0.55, 0, chord * 0.35, 0, 0, chord * 0.6, span, 0, -chord * 0.1], 3)); g.computeVertexNormals(); return new Kit().add(g, col).geo(); };
  const pigeonGroups = [[6, 48, 9], [21.5, 44, 6], [-20, 19.5, 7], [60, 95, 8], [-56, 42, 6], [36, 68.5, 5], [70, 130, 6], [-10, -24, 6]].map(([x, z, n], gi) => ({ x, z, n, gi, per: 8 + hash(gi + 3) * 6, off: hash(gi + 9) * 10, tA: arrival(x, z, 0.05) }));
  const pigeons = []; pigeonGroups.forEach((G) => { for (let i = 0; i < G.n; i++) pigeons.push({ G, ox: (hash(G.gi * 31 + i) - 0.5) * 3.2, oz: (hash(G.gi * 17 + i + 0.5) - 0.5) * 3.2, ph: hash(i * 13.7 + G.gi) * 6.28 }); });
  // perched rows on a few roof ridges: they preen and hop, now and then the whole row takes a lap round the block, and all scatter at the burst
  houses.forEach((h, i) => { if (i % 7 !== 3) return; const ridge = (h.userData.height || 10) + 0.32; for (let j = 0; j < 4; j++) { const p = V(-2.4 + j * 0.55 + hash(i + j) * 0.2, ridge, 0).applyMatrix4(h.matrixWorld);
    pigeons.push({ perch: p, ry: h.rotation.y + (j % 2 ? 0.2 : -0.2) + PI / 2, ph: hash(i * 7 + j) * 6, j, hi: i, rper: 17 + hash(i * 3 + 1) * 10, roff: hash(i * 5 + 2) * 40 - j * 0.22, rdir: hash(i + 0.37) > 0.5 ? 1 : -1, rR: 4.5 + hash(i + 0.61) * 2.5,
      dl: 0.35 + Math.hypot(p.x - OX, p.z - OZ) / 70 + j * 0.13 + hash(i * 11 + j) * 0.2, G: { tA: Infinity, x: p.x, z: p.z, per: 1e9, off: 0 } }); } });
  const pigScale = 1.3;
  const IP = new THREE.InstancedMesh(pigG.geo(), VMAT, pigeons.length), IPw = new THREE.InstancedMesh(wingTri(0.42, 0.28, "#7a808a"), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), pigeons.length * 2);
  IP.name = "birdsPigeon";
  const gulls = Array.from({ length: 16 }, (_, i) => { const c = i < 8 ? [60, 150] : i < 12 ? [-30, 130] : [-30, -50]; return { cx: c[0] + (hash(i + 70) - 0.5) * 30, cz: c[1] + (hash(i + 71) - 0.5) * 20, cy: 16 + hash(i + 72) * 16, r: 10 + hash(i + 73) * 16, w: (0.2 + hash(i + 74) * 0.12) * (i % 3 ? 1 : -1), ph: hash(i + 75) * 6.28 }; });
  const gullG = new Kit(); gullG.sph(0.28, "#f2f2ee", [0, 0, 0, 0, 0, 0, 0.8, 0.75, 2.0], 8, 6); gullG.sph(0.17, "#f2f2ee", [0, 0.1, 0.5], 8, 6); gullG.add(new THREE.ConeGeometry(0.05, 0.2, 4), "#e8b030", [0, 0.08, 0.72, PI / 2]); gullG.box(0.3, 0.04, 0.35, "#d8d8d8", [0, 0, -0.6]);
  const IG = new THREE.InstancedMesh(gullG.geo(), VMAT, gulls.length), IGw = new THREE.InstancedMesh(wingTri(1.5, 0.55, "#d8dadc"), IPw.material, gulls.length * 2); IG.name = "birdsGull";
  // sky flocks: small pigeon flocks that wheel over the town, follow-the-leader on a wandering loop (always on the real bird clock)
  const skyF = [{ cx: -10, cz: 66, R: 40, y: 31, w: 0.24, n: 7, ph: 0.4 }, { cx: 52, cz: 118, R: 30, y: 25, w: -0.27, n: 6, ph: 2.6 }, { cx: -48, cz: 8, R: 32, y: 28, w: 0.25, n: 5, ph: 4.4 }];
  const sky = []; skyF.forEach((F, fi) => { for (let k = 0; k < F.n; k++) sky.push({ F, fi, k, lag: k * 0.3 * (0.8 + 0.4 * hash(fi * 9 + k)), lat: (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.9, dy: (hash(fi * 5 + k + 0.3) - 0.5) * 1.6, ph: hash(fi * 13 + k) * 6.28 }); });
  const skyScale = 2.4;
  const IF = new THREE.InstancedMesh(pigG.geo(), VMAT, sky.length), IFw = new THREE.InstancedMesh(wingTri(0.42, 0.28, "#6a707a"), IPw.material, sky.length * 2); IF.name = "birdsSky";
  for (const im of [IP, IPw, IG, IGw, IF, IFw]) { im.frustumCulled = false; im.castShadow = true; root.add(im); }
  // ---------------------------------------------------------------- the dog
  const dog = (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#8a5a30", roughness: 0.8 }), dk = new THREE.MeshStandardMaterial({ color: "#3a2618", roughness: 0.8 }), wt = new THREE.MeshStandardMaterial({ color: "#efe6d6", roughness: 0.8 });
    const add = (geo, mm, x, y, z, par = g, rx = 0, ry = 0, rz = 0) => { const o2 = new THREE.Mesh(geo, mm); o2.position.set(x, y, z); o2.rotation.set(rx, ry, rz); o2.castShadow = true; par.add(o2); return o2; };
    add(new THREE.CapsuleGeometry(0.2, 0.55, 4, 8), m, 0, 0.62, 0, g, 0, 0, PI / 2); add(new THREE.SphereGeometry(0.17, 8, 6), wt, 0.22, 0.55, 0, g).scale.set(1, 1, 1.1);
    const head = new THREE.Group(); head.position.set(0.45, 0.86, 0); g.add(head);
    add(new THREE.SphereGeometry(0.17, 10, 8), m, 0, 0, 0, head); add(new THREE.BoxGeometry(0.2, 0.12, 0.13), wt, 0.17, -0.05, 0, head); add(new THREE.SphereGeometry(0.035, 6, 4), dk, 0.28, -0.02, 0, head);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.06, 0.16, 0.08), dk, -0.04, 0.12, s * 0.12, head, 0, 0, 0.3 + s * 0); add(new THREE.SphereGeometry(0.025, 5, 4), dk, 0.1, 0.05, s * 0.08, head); }
    const legs = []; for (const [x, z, ph] of [[0.3, 0.11, 0], [0.3, -0.11, 0.5], [-0.3, 0.11, 0.5], [-0.3, -0.11, 0]]) { const hp = new THREE.Group(); hp.position.set(x, 0.5, z); g.add(hp); add(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 5), x > 0 ? wt : m, 0, -0.25, 0, hp); legs.push({ hp, ph }); }
    const tail = new THREE.Group(); tail.position.set(-0.45, 0.72, 0); g.add(tail); add(new THREE.CylinderGeometry(0.03, 0.05, 0.38, 5), m, -0.08, 0.15, 0, tail, 0, 0, 0.5);
    g.scale.setScalar(1.25); root.add(g); return { g, head, legs, tail }; })();

  // ---------------------------------------------------------------- background pieces (StickPuppet game pieces)
  const pp = [];
  if (puppets) {
    const cols = ["#8a3a3a", "#2f4f5f", "#6a4a7a", "#3f6a3a", "#9a6a3a", "#2a2a40", "#c05a2a", "#4a6a8a", "#7a7a5a", "#5a2a2a", "#1f2a44", "#1f2a44", "#e8b030"];
    const hats = ["top", "cap", "beanie", null, "cap", "top", null, "beanie", "cap", "top", "cap", "cap", "cap"];
    const spec = [   // [mode, a, b, z or y, speed, extra]
      { mode: "walk", x0: -55, x1: -22, z: 19.4, v: 1.1 }, { mode: "walk", x0: 58, x1: 98, z: 20.4, v: 1.0 }, { mode: "walk", x0: 30, x1: 60, z: 40.6, v: 1.2 },
      { mode: "walk", x0: -104, x1: -72, z: 41.2, v: 1.0 }, { mode: "stand", x: 23.4, z: 42.9, act: "talk", look: [21.6, 41.6] }, { mode: "stand", x: 20.4, z: 43.3, act: "idle", look: [21.6, 41.6] },
      { mode: "stand", x: 55.2, z: 21.6, act: "point", look: [55, 30] }, { mode: "stand", x: 33.6, z: 70.8, act: "idle" }, { mode: "stand", x: 38.6, z: 71.0, act: "talk", look: [33.6, 70.8] },
      { mode: "push", x0: 2, x1: 38, z: 99.2, v: 0.9 }, { mode: "stand", x: -8, z: 19.0, act: "cheer" }, { mode: "sit", x: 60, z: 17.35, act: "sit" }, { mode: "walk", x0: -50, x1: -20, z: 46.5, v: 0.8, kid: true },
    ];
    spec.forEach((s, i) => { const p = new Puppet({ outfit: { color: cols[i % cols.length] }, ...(hats[i] ? { hat: { kind: hats[i] } } : {}), height: s.kid ? 1.15 : 1.6 + 0.08 * hash(i + 40), seed: 140 + i });
      scene.add(p.object); p.object.visible = false; pp.push({ p, s, i, cache: null }); });
  }
  const handCart = new Kit(); pushCart(handCart, [], "hand", 8); const handCartM = meshOf(handCart.geo(), VMAT); root.add(handCartM);
  const crane = new Kit(); crateGeo(crane, [0, -0.8, 0, 0, 0, 0, 1.1, 1.1, 1.1]); crane.rod(V(0, 0.08, 0), V(0, -0.0, 0), 0.03, "#2a2420"); const craneLoad = meshOf(crane.geo(), VMAT); root.add(craneLoad);
  const craneRope = meshOf(new THREE.CylinderGeometry(0.03, 0.03, 1, 4).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: "#2a2420" })); root.add(craneRope);

  // =============================================================== per-frame update
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sc = new THREE.Vector3(), mW = new THREE.Matrix4(), mR = new THREE.Matrix4(), mS = new THREE.Matrix4();
  const setI = (im, i, x, y, z, rx, ry, rz, s, ord = "YXZ") => { e.set(rx, ry, rz, ord); q.setFromEuler(e); pv.set(x, y, z); sc.setScalar(s); m4.compose(pv, q, sc); im.setMatrixAt(i, m4); };

  function update(f, T = -1, cam = null, sunDir = null, bird = null) {   // bird = {f: real frame, add: extra flood seconds} (story time remaps: birds keep flying)
    const calm = !(T > 0) || calmAt(f);
    const TT = calm ? -1 : T;
    const frozen = f < freezeUntil;
    const t = frozen ? 4.0 : f / 30;
    const fe = calmAt(f) ? f - 1000 : frozen ? burst : Math.min(f, burst);   // vehicle clock
    waveMat.userData.uTime.value = t;

    // ---- loose cargo
    const floatIt = (im, list, kind) => { list.forEach((it, i) => {
      if (TT <= it.tA) { setI(im, i, it.x, it.y0, it.z, it.rx, it.ry, 0, it.s); return; }
      const dt = TT - it.tA, [ux, uz] = awayDir(it.x, it.z), cr = it.carry * (1 - Math.exp(-dt * 0.8)), sw = 1.5 * Math.sin(it.ph + dt * 0.3);
      const x = it.x + ux * cr - uz * sw, z = it.z + uz * cr + ux * sw, h = floodH(x, z, TT, t);
      const k = cl(dt * 1.5), sink = kind === "sack" ? 0.8 + 0.4 * k : kind === "barrel" ? 0.5 : 0.45;
      const y = Math.max(it.y0 * (1 - k), (kind === "barrel" ? h - 0.1 : h - sink) + 0.06 * Math.sin(t * 1.7 + it.ph));
      setI(im, i, x, y, z, lerp(it.rx, (kind === "barrel" ? PI / 2 : 0.3) + 0.25 * Math.sin(t * 0.9 + it.ph), k), it.ry + dt * 0.35 * Math.sin(it.ph), 0.2 * Math.sin(t * 1.1 + it.ph * 2) * k, it.s);
    }); im.instanceMatrix.needsUpdate = true; };
    floatIt(IB, loose.barrel, "barrel"); floatIt(IC, loose.crate, "crate"); floatIt(IS, loose.sack, "sack");
    ID.visible = TT > 0; if (ID.visible) { deb.forEach((d, i) => { const u = TT - d.t0; if (u < 0) { setI(ID, i, 0, -50, 0, 0, 0, 0, 0); return; }
      const R0 = d.r0 + (80 * (1 - Math.exp(-u / 4)) + 2) * d.v, x = OX + R0 * Math.cos(d.a), z = OZ + R0 * Math.sin(d.a), h = floodH(x, z, TT, t);
      setI(ID, i, x, Math.max(0, h - 0.05), z, 0.2 * Math.sin(t + d.ph), d.a + d.ph + u * 0.2, 0.15 * Math.sin(t * 1.3 + d.ph), d.L); }); ID.instanceMatrix.needsUpdate = true; }

    // ---- vehicles
    for (const v of veh) {
      const P = v.path(fe); let x = P.x, z = P.z, ry = P.ry, y = 0, rx = 0, rz = 0;
      const moving = P.v > 0 && (calmAt(f) || (!frozen && f < burst && f >= freezeUntil));
      if (TT > 0) { if (v.tA == null || v.tAkey !== `${x.toFixed(2)},${z.toFixed(2)}`) { v.tA = arrival(x, z, 0.3); v.tAkey = `${x.toFixed(2)},${z.toFixed(2)}`; }
        if (TT > v.tA) { const dt = TT - v.tA, k = 1 - Math.exp(-dt * 1.1), [ux, uz] = awayDir(x, z); x += ux * 9 * k; z += uz * 9 * k; ry += 0.7 * k * (hash(x) > 0.5 ? 1 : -1);
          rz = 0.45 * k * Math.sin(ry * 3); rx = 0.25 * k; y = Math.min(0, floodH(x, z, TT, t) - 1.4) * k * 0.6; } }
      v.g.position.set(x, y + gy(x, z), z); v.g.rotation.set(rx, ry, rz, "YXZ");
      const dist = moving ? P.s : 0; for (const w of v.wl) w.w.rotation.z = -dist / w.r;
      if (v.horse) poseHorse(v.horse, t, moving ? 1 : 0);
      v.g.visible = Math.abs(x) < 125 && z > -118 && z < 180;
    }

    // ---- smoke puffs (wind toward +x/-z, slow) - frozen in the hook
    puffs.forEach((pf, i) => { const src = pf.src, per = src.ship ? 4.5 : 6.5, u = ((t / per + pf.k / src.n + hash(pf.si)) % 1), s = src.s;
      const x0 = src.p.x + 1.0 * u * 7 * s + 0.5 * Math.sin(u * 6 + pf.k), y0 = src.p.y + u * 4.5 * s + u * u * 2 * s, z0 = src.p.z - 0.45 * u * 7 * s + 0.4 * Math.cos(u * 5 + pf.k);
      const size = s * (0.45 + 1.6 * u) * Math.min(1, u * 8) * (1 - sm(0.72, 1, u)), sp = size * 0.75;
      setI(ISM, i, x0 + pf.jx * sp, y0 + pf.jy * sp * 0.6, z0 + pf.jz * sp, u * 3 + pf.c, pf.k + pf.c, 0, size * (0.7 + 0.3 * (pf.c === 0 ? 1 : Math.abs(pf.jy) * 2))); }); ISM.instanceMatrix.needsUpdate = true;

    // ---- birds (2026-12-13 bird pass). Bird clock tb = f/30 is NEVER frozen (the hook freezes the flood, not the sky);
    // in the hook the fleeing pigeons get the real seconds added (hookAdd) and ease back with the rewind 108-124.
    const tb = (bird ? bird.f : f) / 30, TTb = TT > 0 ? TT + (bird ? bird.add : 0) : TT, hookAdd = frozen && TTb > 0 ? (f < hookEnd ? f / 30 : (hookEnd / 30) * cl(TTb / hookT)) : 0;
    const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const orient = (fn, u, d = 0.05) => { const A = fn(u - d), B = fn(u), C = fn(u + d), y1 = Math.atan2(B[0] - A[0], B[2] - A[2]), y2 = Math.atan2(C[0] - B[0], C[2] - B[2]);
      const dh = Math.hypot(C[0] - A[0], C[2] - A[2]), sp = Math.hypot(dh, C[1] - A[1]) / (2 * d);
      return { P: B, yaw: dh > 1e-4 ? Math.atan2(C[0] - A[0], C[2] - A[2]) : 0, pitch: -0.7 * Math.atan2(C[1] - A[1], Math.max(dh, 1e-4)), bank: cl(-1.5 * wrapA(y2 - y1) / d, -0.9, 0.9), sp }; };
    // wing: env 1 = flapping (hz, amplitude A), 0 = gliding (slight dihedral); bob lifts the body on the downstroke
    const wingAt = (hz, ph, A, env, glide = 0.14) => { const phi = 2 * PI * hz * tb + ph, sn = Math.sin(phi);
      return { w: lerp(glide + 0.04 * Math.sin(tb * 1.9 + ph), 0.3 + A * sn, env), sp: lerp(1, 0.8 + 0.2 * Math.max(sn, -0.2), env), bob: -env * Math.cos(phi) };
    };
    const pose = (im, imw, i, x, y, z, pitch, yaw, bank, s, wg, wy, fold = false) => {
      setI(im, i, x, y, z, pitch, yaw, bank, s); mW.compose(pv.set(x, y + wy * s, z), q.setFromEuler(e.set(pitch, yaw, bank, "YXZ")), sc.setScalar(s));
      for (const sd of [1, -1]) { mR.makeRotationZ(sd * (fold ? -1.35 : wg.w)); mS.makeScale(sd * (fold ? 0.55 : wg.sp), 1, fold ? 0.8 : 1); m4.multiplyMatrices(mW, mR.multiply(mS)); imw.setMatrixAt(i * 2 + (sd > 0 ? 0 : 1), m4); } };
    const burstEnv = (u, ph, k = 1.6) => sm(-0.15, 0.25, Math.sin(u * k + ph));   // flap bursts between glides
    const dbg = []; root.userData.birds = dbg;
    // ---- pigeons
    pigeons.forEach((b, i) => { const G = b.G, s = pigScale; let fl = null, env = 0, fold = true, x, y, z, yaw, pitch = 0;
      if (b.perch) { const p = b.perch, fx = Math.sin(b.ry), fz = Math.cos(b.ry), nx = fz * b.rdir, nz = -fx * b.rdir;
        const us = TTb > 0 ? (frozen ? Math.min(TTb - b.dl, 0.2 + 0.5 * hash(b.hi + b.j)) : TTb - b.dl) + hookAdd : -1, Ls = 12 + 2 * hash(b.hi), ur = (((tb + b.roff) % b.rper) + b.rper) % b.rper, Lr = 5.5;
        let L = 0, R = 0, H = 0, u = -1;
        if (us > 0 && us < Ls) { u = us; L = Ls; R = b.rR * 2.6; H = 10 + 3 * hash(b.hi + 1); }
        else if (ur < Lr && !(us > -1 && us < Ls + 6)) { u = ur; L = Lr; R = b.rR; H = 3.8; }
        if (u >= 0) { const path = (uu) => { const e3 = cl(uu / L), a = e3 * 2 * PI, h = Math.sin(PI * e3) ** 0.6;
            return [p.x + (fx * Math.sin(a) + nx * (1 - Math.cos(a))) * R + b.j * 0.3 * h, p.y + H * h + 0.5 * h * Math.sin(uu * 2 + b.ph), p.z + (fz * Math.sin(a) + nz * (1 - Math.cos(a))) * R]; };
          fl = orient(path, u); const e3 = u / L; env = Math.max(1 - sm(0.18, 0.32, e3), sm(0.84, 0.92, e3), burstEnv(tb, b.ph)); fold = false;
          if (e3 > 0.9) fl.pitch -= 0.7 * sm(0.9, 1, e3);   // landing flare
          if (e3 < 0.04 || e3 > 0.97) fl.yaw = lerp(b.ry, fl.yaw, sm(0, 0.04, Math.min(e3, 1 - e3))); }
        else { x = p.x; z = p.z; yaw = b.ry + 0.3 * Math.sin(tb * 0.7 + b.ph); pitch = 0.5 * Math.max(0, Math.sin(tb * 1.3 + b.ph)) ** 6;
          const hc = (tb * 0.31 + b.ph) % 1; y = p.y + (hc < 0.05 ? 0.18 * Math.sin(PI * hc / 0.05) : 0);
          if (hc < 0.05) { fold = false; env = 1; } } }
      else { const fb = TTb - (G.tA - 0.4), fleeT = TTb > 0 ? (frozen ? Math.min(fb, 0.3 + 0.6 * hash(b.ph + 7)) : fb) + hookAdd : -1;   // hook: everyone just took off at f=0
        if (fleeT > 0) { const [ux, uz] = awayDir(G.x, G.z), h0 = Math.atan2(ux, uz) + 0.35 * Math.sin(b.ph * 2), Rt = (b.ph > 3 ? 1 : -1) * (26 + 14 * hash(b.ph)), x0 = G.x + b.ox, z0 = G.z + b.oz, y0 = gy(x0, z0);
          const path = (uu) => { uu = Math.max(0, uu); const ss = 8.5 * (uu - 0.45 * (1 - Math.exp(-uu / 0.45))), a2 = h0 + ss / Rt;
            return [x0 + Rt * (Math.cos(h0) - Math.cos(a2)), y0 + 15 * (1 - Math.exp(-uu / 1.3)) + 3 * hash(b.ph + 2) * sm(0.5, 3, uu) + 1.2 * Math.sin(uu * 0.9 + b.ph) * sm(1, 3, uu), z0 + Rt * (Math.sin(a2) - Math.sin(h0))]; };
          fl = orient(path, fleeT); env = Math.max(1 - sm(1.6, 2.2, fleeT), burstEnv(tb, b.ph, 1.9)); fold = false; if (fleeT > 9.5) fl = { ...fl, gone: true }; }
        else { const cyc = (((tb + G.off) % G.per) + G.per) % G.per, Lf = 3.0; const wx = 0.45 * Math.sin(tb * 0.35 + b.ph), wz = 0.45 * Math.cos(tb * 0.29 + b.ph * 1.3);
          x = G.x + b.ox + wx; z = G.z + b.oz + wz; y = gy(x, z); yaw = Math.atan2(Math.cos(tb * 0.35 + b.ph) * 0.35, -Math.sin(tb * 0.29 + b.ph * 1.3) * 0.29) + 0.5 * Math.sin(tb * 2 + b.ph);
          pitch = 0.7 * Math.max(0, Math.sin(tb * 3.1 + b.ph)) ** 4;   // pecking
          const hc = (tb * 0.6 + b.ph * 0.37) % 1; if (hc < 0.07) y += 0.14 * Math.sin(PI * hc / 0.07);   // little hops
          if (cyc < Lf) { const x1 = x, z1 = z, y1 = y, dir = b.ph > 3 ? 1 : -1, a0 = yaw;
            const path = (uu) => { const e2 = cl(uu / Lf), a = e2 * 2 * PI * dir, h = Math.sin(PI * e2) ** 0.7; return [x1 + (Math.sin(a0) * Math.sin(a) + Math.cos(a0) * (1 - Math.cos(a)) * dir) * 2.8, y1 + 3.2 * h, z1 + (Math.cos(a0) * Math.sin(a) - Math.sin(a0) * (1 - Math.cos(a)) * dir) * 2.8]; };
            fl = orient(path, cyc); const e2 = cyc / Lf; env = Math.max(1 - sm(0.3, 0.45, e2), sm(0.78, 0.88, e2)); fold = false; if (e2 > 0.88) fl.pitch -= 0.6 * sm(0.88, 1, e2); } } }
      if (fl) { const wg = wingAt(7.5 + 0.8 * hash(i + 0.5), b.ph * 3, 1.05, env); x = fl.P[0]; y = fl.P[1] + 0.07 * s * wg.bob; z = fl.P[2];
        pose(IP, IPw, i, x, y, z, fl.pitch, fl.yaw, fl.bank, fl.gone ? 0 : s, wg, 0.24); dbg.push(["pig", x, y, z, fl.gone ? 0 : 1]); }
      else { const wg = env > 0 ? wingAt(8, b.ph, 0.6, 1) : null; pose(IP, IPw, i, x, y, z, pitch, yaw, 0, s, wg || { w: 0, sp: 1 }, 0.24, !wg); }
    }); IP.instanceMatrix.needsUpdate = IPw.instanceMatrix.needsUpdate = true;
    // ---- gulls: wandering circles over the harbour, a few strong flaps then long glides, banked into the turn
    gulls.forEach((g, i) => { const path = (u) => { const a = g.ph + u * g.w, r = g.r * (1 + 0.22 * Math.sin(u * 0.23 + g.ph)); return [g.cx + r * Math.cos(a) + 5 * Math.sin(u * 0.11 + g.ph), g.cy + 2 * Math.sin(u * 0.4 + g.ph), g.cz + r * Math.sin(a)]; };
      const fl = orient(path, tb, 0.15), env = sm(0.3, 0.6, Math.sin(tb * 0.85 + g.ph * 3)), wg = wingAt(4.2 + 0.5 * hash(i + 3), g.ph * 5, 0.7, env, 0.2);
      pose(IG, IGw, i, fl.P[0], fl.P[1] + 0.12 * wg.bob, fl.P[2], fl.pitch * 0.5, fl.yaw, fl.bank * 0.8, 1.3, wg, 0); dbg.push(["gull", fl.P[0], fl.P[1], fl.P[2], 1]); });
    IG.instanceMatrix.needsUpdate = IGw.instanceMatrix.needsUpdate = true;
    // ---- sky flocks: follow the leader along a wandering loop, everyone flaps in bursts (slightly out of sync), banks together
    sky.forEach((o, i) => { const F = o.F, lead = (u) => { const a = F.ph + u * F.w, r = F.R * (1 + 0.3 * Math.sin(u * 0.17 + F.ph)); return [F.cx + r * Math.cos(a) + 9 * Math.sin(u * 0.09 + F.ph), F.y + 3 * Math.sin(u * 0.31 + F.ph), F.cz + 0.8 * r * Math.sin(a)]; };
      const u = tb - o.lag, fl = orient(lead, u, 0.08), sx = Math.cos(fl.yaw), sz = -Math.sin(fl.yaw), jit = 0.35 * Math.sin(tb * 0.7 + o.ph);
      const env = Math.max(burstEnv(u, F.ph + o.k * 0.15, 1.3), 0), wg = wingAt(7 + 0.6 * hash(i + 9), o.ph * 4, 1.0, env, 0.16);
      const x = fl.P[0] + sx * (o.lat + jit), y = fl.P[1] + o.dy + 0.4 * Math.sin(tb * 0.9 + o.ph) + 0.1 * skyScale * wg.bob, z = fl.P[2] + sz * (o.lat + jit);
      pose(IF, IFw, i, x, y, z, fl.pitch, fl.yaw, fl.bank, skyScale, wg, 0.24); dbg.push(["sky" + o.fi, x, y, z, 1]); });
    IF.instanceMatrix.needsUpdate = IFw.instanceMatrix.needsUpdate = true;

    // ---- dog: trots along the south sidewalk, sniffs; bolts away from the wave
    { const per = 26, u = ((calm ? t : burst / 30) % per) / per, pp2 = u < 0.5 ? u * 2 : 2 - u * 2, x0 = lerp(36, 64, sm(0, 1, pp2)), dir = u < 0.5 ? 1 : -1;
      let x = x0, z = 38.0 + 0.3 * Math.sin(t * 0.7), ry = dir > 0 ? 0 : PI, run = 1, sp = 3.2;
      const sniff = Math.abs(pp2 - 0.5) < 0.08 || pp2 < 0.05 || pp2 > 0.95;
      if (TT > 0) { const dt = TT; x = x0 + dt * 7; ry = 0; run = 1; sp = 6; }
      else if (sniff) { run = 0.15; }
      dog.g.position.set(x, gy(x, z), z); dog.g.rotation.y = ry; dog.g.visible = x < 116 && (calm || TT < 12);
      for (const L of dog.legs) L.hp.rotation.z = 0.6 * run * Math.sin(t * sp * 2 * PI * 0.5 + L.ph * 2 * PI);
      dog.tail.rotation.z = 0.5 + 0.4 * Math.sin(t * 14); dog.tail.rotation.x = 0.5 * Math.sin(t * 9);
      dog.head.rotation.z = sniff && !(TT > 0) ? -0.5 + 0.1 * Math.sin(t * 8) : 0.1 * Math.sin(t * 3); dog.g.position.y += run > 0.5 ? 0.04 * Math.abs(Math.sin(t * sp * PI)) : 0; }

    // ---- wharf derrick: load swings
    { const sw = frozen ? 0.1 : 0.16 * Math.sin(t * 1.1) + 0.05 * Math.sin(t * 2.3), L = 5.5 + 1.2 * Math.sin(t * 0.25), top = V(28, 10.4, 112);
      const ly = Math.max(1.0, top.y - L * Math.cos(sw)), lx = top.x + L * Math.sin(sw); craneLoad.position.set(lx, ly, top.z); craneLoad.rotation.set(0, t * 0.2, sw);
      craneRope.position.copy(top); craneRope.scale.set(1, top.distanceTo(V(lx, ly, top.z)), 1); craneRope.rotation.set(0, 0, sw);
      if (TT > 0) { const h = floodH(lx, top.z, TT, t); if (h > 0) craneLoad.position.y = Math.max(ly, h - 0.4); } }

    // ---- background pieces
    handCartM.visible = false;
    for (const P of pp) {
      const { p, s, i } = P; let x, z, y = 0, act = s.act || "idle", head, emo = "content", st = 0, look = null, run = false, caught = false, dist = 0;
      const lt = calm ? t : burst / 30;
      if (s.mode === "walk" || s.mode === "push") { const L = s.x1 - s.x0, per = 2 * L / s.v, u = ((lt + i * 7.3) % per) / per, pp3 = u < 0.5 ? u * 2 : 2 - u * 2;
        x = s.x0 + L * pp3; z = s.z; head = u < 0.5 ? PI / 2 : -PI / 2; act = s.mode === "push" ? "push" : "walk"; dist = lt * s.v;
        if (s.mode === "push") { handCartM.visible = true; const dx = u < 0.5 ? 1.5 : -1.5; handCartM.position.set(x + dx, gy(x, z), z); handCartM.rotation.y = u < 0.5 ? 0 : PI; } }
      else { x = s.x; z = s.z; if (s.look) look = V(s.look[0], 1.2, s.look[1]); }
      if (s.mode === "sit") y = 0.46;
      if (!calm) { // flee / get caught
        if (!P.cache || P.cache.T0 !== x) { const [ux, uz] = awayDir(x, z), v = 3.0 + hash(i) * 1.2; let tc = null;
          for (let s2 = 0.2; s2 < 30; s2 += 0.1) { const X = x + ux * v * Math.max(0, s2 - 0.3), Z = z + uz * v * Math.max(0, s2 - 0.3); if (floodH(X, Z, s2) > 0.45) { tc = s2; break; } }
          P.cache = { T0: x, ux, uz, v, tc }; }
        const C = P.cache, tt = C.tc == null ? TT : Math.min(TT, C.tc), dd = C.v * Math.max(0, tt - 0.3); x += C.ux * dd; z += C.uz * dd; head = Math.atan2(C.ux, C.uz);
        caught = C.tc != null && TT >= C.tc; run = !caught && TT > 0.3; y = caught ? Math.max(0, floodH(x, z, TT) - 0.95) : 0;
        act = caught ? (f >= 1375 && f < 1470 ? "push" : "shock") : run ? "run" : "shock"; emo = caught ? "shocked" : "scared"; st = (burst + 8 + i * 3) / 30; if (caught) head += PI;
        if (s.mode === "sit" && !run && !caught) { act = "shock"; y = 0; }
        if (s.mode === "push") handCartM.visible = false;
      } else if (!calmAt(f) && f >= 742 && f < burst) { act = "shock"; emo = "worried"; st = (744 + i * 2) / 30; head = Math.atan2(OX - x, OZ - z); }
      const show = (calm ? true : TT < 60) && !(f >= 1150 && f < 1375) && Math.abs(x) < 116 && z > -112 && z < 170;
      p.object.visible = show && !!cam; if (!p.object.visible) continue;
      p.object.position.set(x, y + Math.max(0, gy(x, z)), z); p.update(cam, sunDir);
      p.pose(frozen ? 40 + i * 0.13 : t, { action: act, emotion: emo, actionStart: frozen ? 39.5 : st, heading: head, lookAtWorld: look || undefined, speed: run ? 1.8 : 1, dist: run ? t * 3 : dist, talk: act === "talk" ? 0.4 * (0.5 + 0.5 * Math.sin(t * 9 + i)) : 0 });
      if (s.mode === "sit" && calm) p.object.rotation.y = PI;
    }
  }

  // apply clip planes later (if the caller builds the tabletop first)
  const applyClip = (planes) => root.traverse((c) => { if (!c.material) return; for (const m of Array.isArray(c.material) ? c.material : [c.material]) { m.clippingPlanes = planes; m.clipShadows = true; } });
  return { group: root, update, applyClip, counts: { barrels: loose.barrel.length, crates: loose.crate.length, sacks: loose.sack.length, puffs: puffs.length, pigeons: pigeons.length, vehicles: veh.length, puppets: pp.length } };
}
