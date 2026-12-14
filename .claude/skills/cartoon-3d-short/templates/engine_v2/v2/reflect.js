// reflect.js - REAL reflections for the diorama (2026-12-13): planar mirror renders for flat-ish surfaces (harbour,
// molasses flood, wet cobbles/puddles) + one CubeCamera capture of the actual board/garden for metals and glass
// (brass balance, gilded frame, window panes, paint pots, steel). Opt-in, all plain three.js r170.
//
//   const RF = new PlanarReflection(renderer, scene, { y: -3.6, w, h, res: 0.5 });   // one per water level
//   planarMaterial(harbor.material, RF, { strength: 1, f0: 0.06, distort: 0.06 });   // patches a Standard/Physical mat
//   wetGround(groundMat, RF, { wet: U })                                              // puddles + darker, glossy cobbles
//   afterLook:  reflectFrame(renderer, [RF, RF2], camera)                            // renders the mirrors (if visible)
//   once:       sceneEnv(renderer, scene, look, { at, hide }) -> PMREM texture; envToMetals(root, tex)
//
// Layer 2 = NOREFL: objects only on layer 2 are drawn by the main camera but never in mirrors / the env capture
// (labels, the reflective surfaces themselves). The main camera must enable layer 2: camera.layers.enable(NOREFL).
// Shadows: a mirror render recomputes the shadow map for THIS frame, the main render then reuses it (no stale shadows
// when Remotion renders frames out of order, no double cost).
import * as THREE from "three";

export const NOREFL = 2;
const DUMMY = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); DUMMY.needsUpdate = true;
export function noReflect(o) { o.traverse((c) => c.layers.set(NOREFL)); return o; }

// ---------------------------------------------------------------- planar mirror
export class PlanarReflection {
  constructor(renderer, scene, { y = 0, w = 540, h = 960, res = 0.5, clipBias = 0.02, visible = null } = {}) {
    this.renderer = renderer; this.scene = scene; this.y = y; this.clipBias = clipBias; this.visibleFn = visible;
    this.rt = new THREE.WebGLRenderTarget(Math.round(w * res), Math.round(h * res), { type: THREE.HalfFloatType, samples: 0 });
    this.rt.texture.generateMipmaps = false;
    this.cam = new THREE.PerspectiveCamera(); this.cam.layers.set(0);
    this.texM = new THREE.Matrix4();
    this.uniforms = { uRefTex: { value: this.rt.texture }, uRefTM: { value: this.texM }, uRefOn: { value: 0 } };
    this._n = new THREE.Vector3(0, 1, 0); this._p = new THREE.Vector3(); this._c = new THREE.Vector3(); this._t = new THREE.Vector3(); this._tg = new THREE.Vector3();
    this._l = new THREE.Vector3(); this._r = new THREE.Matrix4(); this._pl = new THREE.Plane(); this._q = new THREE.Vector4(); this._cp = new THREE.Vector4();
  }
  /** mirror `camera` about y = this.y and render. Returns false (and disables sampling) when skipped. */
  render(camera) {
    const on = (!this.visibleFn || this.visibleFn(camera)) && camera.position.y > this.y + 0.05;
    this.uniforms.uRefOn.value = on ? 1 : 0; if (!on) return false;
    const n = this._n, P = this._p.set(camera.position.x, this.y, camera.position.z), C = this._c.setFromMatrixPosition(camera.matrixWorld), vc = this.cam;
    const view = this._t.subVectors(P, C).reflect(n).negate().add(P);
    this._r.extractRotation(camera.matrixWorld);
    const look = this._l.set(0, 0, -1).applyMatrix4(this._r).add(C);
    const target = this._tg.subVectors(P, look).reflect(n).negate().add(P);   // same as three's Reflector
    vc.position.copy(view); vc.up.set(0, 1, 0).applyMatrix4(this._r).reflect(n); vc.lookAt(target);
    vc.far = camera.far; vc.near = camera.near; vc.updateMatrixWorld(); vc.projectionMatrix.copy(camera.projectionMatrix);
    this.texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    // oblique near plane = the mirror plane (Lengyel): nothing below the water ends up in the reflection
    this._pl.setFromNormalAndCoplanarPoint(n, P).applyMatrix4(vc.matrixWorldInverse);
    const cp = this._cp.set(this._pl.normal.x, this._pl.normal.y, this._pl.normal.z, this._pl.constant), pm = vc.projectionMatrix, q = this._q;
    q.set((Math.sign(cp.x) + pm.elements[8]) / pm.elements[0], (Math.sign(cp.y) + pm.elements[9]) / pm.elements[5], -1, (1 + pm.elements[10]) / pm.elements[14]);
    cp.multiplyScalar(2 / cp.dot(q));
    pm.elements[2] = cp.x; pm.elements[6] = cp.y; pm.elements[10] = cp.z + 1 - this.clipBias; pm.elements[14] = cp.w;
    const r = this.renderer, prev = r.getRenderTarget();
    const U = this.uniforms; U.uRefTex.value = DUMMY; U.uRefOn.value = 0;         // surfaces seen IN the mirror must not sample it (feedback loop)
    r.setRenderTarget(this.rt); r.state.buffers.depth.setMask(true); r.clear(); r.render(this.scene, vc); r.setRenderTarget(prev);
    U.uRefTex.value = this.rt.texture; U.uRefOn.value = 1;
    return true;
  }
}

/** render all mirrors of this frame; the first one refreshes the shadow map, the main render reuses it */
export function reflectFrame(renderer, list, camera) {
  const sm = renderer.shadowMap; sm.autoUpdate = true; let any = false;
  for (const R of list) { if (R.render(camera)) { if (!any) { any = true; sm.autoUpdate = false; sm.needsUpdate = false; } } }
  if (!any) sm.autoUpdate = true;
  return any;
}

// ---------------------------------------------------------------- material patches
const RF_COMMON = /* glsl */ `
uniform sampler2D uRefTex; uniform mat4 uRefTM; uniform float uRefOn, uRefStr, uRefF0, uRefDist, uRefMax; uniform vec3 uRefTint;
varying vec3 vRW;
vec3 rfSample(vec3 nW, out float ok) {
  vec4 c = uRefTM * vec4(vRW, 1.0); vec2 uv = c.xy / c.w + nW.xz * uRefDist;
  ok = uRefOn * (1.0 - smoothstep(0.0, 0.03, -uv.y)) * (1.0 - smoothstep(0.97, 1.0, uv.y)) * smoothstep(0.0, 0.02, uv.x) * (1.0 - smoothstep(0.98, 1.0, uv.x));
  return texture2D(uRefTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
}
float rfFres(vec3 nW) { vec3 V = normalize(cameraPosition - vRW); return min(uRefMax, uRefF0 + (1.0 - uRefF0) * pow(1.0 - clamp(dot(nW, V), 0.0, 1.0), 5.0)); }
`;
const RF_VS = (s) => s.replace("#include <common>", "#include <common>\nvarying vec3 vRW;")
  .replace("#include <project_vertex>", `#include <project_vertex>
  #ifdef USE_INSTANCING
    vRW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
  #else
    vRW = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #endif`);

/** add a planar reflection (Fresnel-weighted, normal-distorted, ADDED like a dielectric specular layer) to a
 *  MeshStandard/Physical material. strength scales it, f0 = reflectance at normal incidence, tint colours it.
 *  fmax caps the Fresnel term (dark liquids: keeps the grazing view from turning into a milky mirror). Returns the uniforms. */
export function planarMaterial(mat, R, { strength = 1, f0 = 0.04, fmax = 1, distort = 0.04, tint = "#ffffff", key = "rf" } = {}) {
  const U = { ...R.uniforms, uRefStr: { value: strength }, uRefMax: { value: fmax }, uRefF0: { value: f0 }, uRefDist: { value: distort }, uRefTint: { value: new THREE.Color(tint) } };
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey?.bind(mat);
  mat.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    Object.assign(s.uniforms, U);
    s.vertexShader = RF_VS(s.vertexShader);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + RF_COMMON)
      .replace("#include <opaque_fragment>", `{ vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix)); float ok;
        vec3 rc = rfSample(nW, ok); outgoingLight += rc * uRefTint * rfFres(nW) * uRefStr * ok; }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey() : "") + "|" + key;
  mat.needsUpdate = true; mat.userData.refl = U;
  return U;
}

/** WET GROUND for the streetlife1919 ground / cobble materials (they set roughnessFactor = gR): darker stones, glossy
 *  film, puddles in a world-space noise mask, puddles mirror the street via R. U.uWet (0..1) animates it. */
export function wetGround(mat, R, { wet = 0, wetU = null, puddles = 0.55, scale = 0.16, key = "wet" } = {}) {
  const U = { ...R.uniforms, uRefStr: { value: 1 }, uRefMax: { value: 1 }, uRefF0: { value: 0.05 }, uRefDist: { value: 0.015 }, uRefTint: { value: new THREE.Color("#ffffff") },
    uWet: wetU || { value: wet }, uPud: { value: puddles }, uPudS: { value: scale } };
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey?.bind(mat);
  mat.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    Object.assign(s.uniforms, U);
    s.vertexShader = RF_VS(s.vertexShader);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
${RF_COMMON}
uniform float uWet, uPud, uPudS; float rfPud = 0.0;
float rfH(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float rfV(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rfH(i), rfH(i + vec2(1, 0)), f.x), mix(rfH(i + vec2(0, 1)), rfH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace("roughnessFactor = gR;", `roughnessFactor = gR;
      if (uWet > 0.0) { vec2 wp = vRW.xz * uPudS; float n = rfV(wp) * 0.6 + rfV(wp * 2.7 + 3.1) * 0.3 + rfV(wp * 7.0) * 0.1;
        rfPud = uWet * smoothstep(1.0 - uPud, 1.0 - uPud + 0.08, n) * smoothstep(0.92, 0.99, normalize(inverseTransformDirection(vNormal, viewMatrix)).y);
        float damp = uWet * (0.55 + 0.45 * smoothstep(0.25, 0.6, n));
        diffuseColor.rgb *= mix(1.0, 0.62, damp) * mix(1.0, 0.75, rfPud);
        roughnessFactor = mix(roughnessFactor, 0.32, damp * 0.8); roughnessFactor = mix(roughnessFactor, 0.04, rfPud); }`)
      .replace("#include <opaque_fragment>", `if (rfPud > 0.001) { vec3 nW = normalize(mix(normalize(inverseTransformDirection(normal, viewMatrix)), vec3(0.0, 1.0, 0.0), rfPud)); float ok;
        vec3 rc = rfSample(nW, ok); outgoingLight = mix(outgoingLight, outgoingLight * 0.35, rfPud * ok) + rc * rfFres(nW) * rfPud * ok * 1.6; }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey() : "") + "|" + key;
  mat.needsUpdate = true; mat.userData.wet = U;
  return U;
}

// ---------------------------------------------------------------- env map captured from the actual scene
/** CubeCamera capture of the real board + garden + sky from `at` (world), prefiltered with PMREM. Deterministic:
 *  hides `hide` objects, puts the sky dome + sun shadow frustum at the capture point for the capture only. */
export function sceneEnv(renderer, scene, look, { at = new THREE.Vector3(), size = 256, hide = [], near = 1, far = 9000, shadowR = 300 } = {}) {
  const crt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cc = new THREE.CubeCamera(near, far, crt);
  cc.position.copy(at); scene.add(cc); cc.updateMatrixWorld(true);
  const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false));
  const skyP = look.sky.position.clone(); look.sky.position.copy(at);
  const sp = look.sun.position.clone(), st = look.sun.target.position.clone(), d = look.sunDir(), sc = look.sun.shadow.camera;
  const sv = [sc.left, sc.right, sc.top, sc.bottom, sc.far];
  look.sun.target.position.copy(at).setY(0); look.sun.position.copy(look.sun.target.position).addScaledVector(d, shadowR * 4);
  sc.left = -shadowR; sc.right = shadowR; sc.top = shadowR; sc.bottom = -shadowR; sc.far = shadowR * 8; sc.updateProjectionMatrix();
  look.sun.target.updateMatrixWorld(); look.sun.updateMatrixWorld();
  const env = scene.environment, sm = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = true;
  cc.update(renderer, scene);
  renderer.shadowMap.autoUpdate = sm; renderer.shadowMap.needsUpdate = true;
  hide.forEach((o, i) => (o.visible = vis[i])); look.sky.position.copy(skyP);
  look.sun.position.copy(sp); look.sun.target.position.copy(st); [sc.left, sc.right, sc.top, sc.bottom, sc.far] = sv; sc.updateProjectionMatrix();
  look.sun.target.updateMatrixWorld(); look.sun.updateMatrixWorld();
  scene.environment = env; scene.remove(cc);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromCubemap(crt.texture).texture; pm.dispose(); crt.dispose();
  return tex;
}

/** give every opaque metallic (or near-mirror) material under root the captured env. Transparent ones are skipped on
 *  purpose (LEARNINGS: a full-strength env veil turned a glass jar into milk). */
export function envToMetals(root, tex, { minMetal = 0.5, maxRough = 0.5, intensity = 1.0, skip = () => false } = {}) {
  const seen = new Set(); let n = 0;
  root.traverse((o) => { if (!o.isMesh || skip(o)) return;
    for (const m of [].concat(o.material)) { if (!m || seen.has(m) || !m.isMeshStandardMaterial || m.transparent) continue; seen.add(m);
      if ((m.metalness ?? 0) >= minMetal || (m.roughness ?? 1) <= 0.15 && (m.metalness ?? 0) > 0.2) { m.envMap = tex; m.envMapIntensity = intensity * (m.envMapIntensity ?? 1); m.needsUpdate = true; n++; } } });
  return n;
}

// ---------------------------------------------------------------- studio env for metals (Standard ab Copper V2)
/** Painted equirect env for warm metals (copper sheathing, brass, coins): sky gradient -> BROAD bright horizon band ->
 *  DARK ground + silhouettes. The real scene capture (sceneEnv) mirrors pale paving and makes metal look flat; this one
 *  gives a soft gloss band + readable metal. Before/after: shorts/copper/qa/v2/01+02 (brick look gone). Defaults = Copper V2.
 *  Apply per mesh: m.envMap = studioEnv(renderer); m.needsUpdate = true (keep the scene env for everything else). */
export function studioEnv(renderer, { stops = [[0, "#8fbdf0"], [0.3, "#d4e8fb"], [0.47, "#fff8ea"], [0.565, "#fff0d8"], [0.6, "#8a7462"], [0.7, "#5e5046"], [1, "#3c342e"]],
  clouds = [[60, 70], [230, 110], [400, 60]], silhouettes = 9, silColor = "#4a4038" } = {}) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = "rgba(255,255,255,0.55)"; for (const [x, w] of clouds) { g.beginPath(); g.ellipse(x, 70, w, 16, 0, 0, 7); g.fill(); }
  g.fillStyle = silColor; for (let i = 0; i < silhouettes; i++) g.fillRect(i * 58 + 8, 136, 26 + (i % 3) * 10, 10 + (i % 2) * 6);
  const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer), e = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return e;
}

/** Broad soft gloss band that sweeps over a (curved) metal surface - driven per frame, no sprite. Chains onBeforeCompile.
 *  const gb = glossBand(mat);  each frame: gb.set(dir[3], offset, point[3], strength)  (strength 0 = off)
 *  The band is the plane dot(worldPos - point, dir) = offset; width ~0.17 world units; tinted by the base colour
 *  (white burns out on copper). Same math as the Copper V2 plate shader (copperworld plateMat). */
export function glossBand(mat, { width2 = 0.03, warm = [0.3, 0.2, 0.1], gain = 2.2, key = "gb" } = {}) {
  const U = { uGbA: { value: new THREE.Vector4() }, uGbP: { value: new THREE.Vector4() } }, prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => { prev && prev.call(mat, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGbW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGbW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uGbA, uGbP; varying vec3 vGbW;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\nif (uGbP.w > 0.0) { float gd = dot(vGbW - uGbP.xyz, uGbA.xyz) - uGbA.w; totalEmissiveRadiance += (diffuseColor.rgb * ${gain.toFixed(3)} + vec3(${warm.map((v) => v.toFixed(3)).join(", ")})) * uGbP.w * exp(-gd * gd / ${width2.toFixed(4)}); }`); };
  const pk = mat.customProgramCacheKey?.bind(mat); mat.customProgramCacheKey = () => (pk ? pk() : "") + key;
  mat.needsUpdate = true;
  return { uniforms: U, set(dir, offset, point, strength) { const l = Math.hypot(dir[0], dir[1], dir[2]) || 1; U.uGbA.value.set(dir[0] / l, dir[1] / l, dir[2] / l, offset); U.uGbP.value.set(point[0], point[1], point[2], strength); } };
}
