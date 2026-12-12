// ===== lookdev.js — opt-in "feature film" look helpers for engine3d (w07+) =====
// Nothing here runs unless an episode imports it; older episodes are unaffected.
//   await loadHDRI(core, url, { background, bgBlur, bgIntensity, envIntensity, rotY, exposure })
//        -> equirect .hdr -> PMREM env map (scene.environment) + optional sky background.
//           Returns { tex, env, sky, horizon, ground, sunDir, sunCol } measured from the HDR (linear colours),
//           so key light / hemi fill / fog can be matched to the plate.
//   pbr(dir, name, { repeat, color, roughK, normalScale, aoK, metal, res }) -> MeshStandardMaterial with
//        diffuse + GL normal + ARM (AO/rough/metal) maps (Poly Haven layout). Cached per name+repeat.
//   worldUV(geometry, metres) rescales a geometry's UVs so 1 texture tile = `metres` (box faces use their real size)
//   toneMap(core, 'agx' | 'aces' | 'neutral')   filmic tone curve on the OutputPass
//   charLook(root, { rim, rimPow, rimCol, envK })  toon character patch: fresnel rim in the env colour + tags the
//        root as a character (userData.char) for the outline pass' world/character split
//   loadGLTF(url) -> THREE.Group (cached, cloned per call); shadows on.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadHDRI(core, url, o = {}) {
  const { renderer, scene } = core;
  const tex = await new RGBELoader().setDataType(THREE.HalfFloatType).loadAsync(url);   // half float: SwiftShader can filter it (float32 renders black)
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromEquirectangular(tex).texture; pm.dispose();
  scene.environment = env; scene.environmentIntensity = o.envIntensity ?? 1;
  const rot = o.rotY || 0;
  if (scene.environmentRotation) scene.environmentRotation.set(0, rot, 0);
  if (o.background) {
    scene.background = o.bgBlur ? env : tex; scene.backgroundBlurriness = o.bgBlur || 0; scene.backgroundIntensity = o.bgIntensity ?? 1;
    if (scene.backgroundRotation) scene.backgroundRotation.set(0, rot, 0);
  }
  // measure the plate: mean colour of sky (elev > 20°), horizon band (0..20°), ground (< 0), brightest region = sun
  const { data: d16, width: W, height: H } = tex.image, ch = d16.length / (W * H), hf = THREE.DataUtils.fromHalfFloat;
  const data = d16 instanceof Uint16Array ? Float32Array.from(d16, hf) : d16;
  const acc = { sky: [0, 0, 0, 0], horizon: [0, 0, 0, 0], ground: [0, 0, 0, 0] }; let best = -1, bx = 0, by = 0;
  for (let y = 0; y < H; y += 2) {
    const el = (0.5 - (y + .5) / H) * Math.PI, w = Math.cos(el), band = el > .35 ? acc.sky : el > 0 ? acc.horizon : acc.ground;
    for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * ch, r = data[i], g = data[i + 1], b = data[i + 2];
      band[0] += r * w; band[1] += g * w; band[2] += b * w; band[3] += w;
      const L = .2126 * r + .7152 * g + .0722 * b; if (L > best) { best = L; bx = x; by = y; }
    }
  }
  const col = a => new THREE.Color(a[0] / a[3], a[1] / a[3], a[2] / a[3]);
  const phi = ((bx + .5) / W) * Math.PI * 2, el = (0.5 - (by + .5) / H) * Math.PI;
  // three's equirect: u=0.5 looks down -Z; direction = (-sin? ) use the same convention as equirectUv(): u = atan(dir.z, dir.x)/(2PI) + .5
  const ang = (phi / (Math.PI * 2) - .5) * Math.PI * 2, c = Math.cos(el);
  const sunDir = new THREE.Vector3(Math.cos(ang) * c, Math.sin(el), Math.sin(ang) * c).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
  // sun colour: average of a small window around the peak
  const sa = [0, 0, 0, 0]; for (let y = Math.max(0, by - 3); y <= Math.min(H - 1, by + 3); y++) for (let x = Math.max(0, bx - 3); x <= Math.min(W - 1, bx + 3); x++) {
    const i = (y * W + x) * ch; sa[0] += data[i]; sa[1] += data[i + 1]; sa[2] += data[i + 2]; sa[3]++; }
  return { tex, env, sky: col(acc.sky), horizon: col(acc.horizon), ground: col(acc.ground), sunDir, sunCol: col(sa), sunPeak: best };
}

const texLoader = new THREE.TextureLoader(), texCache = new Map(), matCache = new Map();
function tx(url, srgb, rep) {
  const k = url + rep.join(','); if (texCache.has(k)) return texCache.get(k);
  const t = texLoader.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; texCache.set(k, t); return t;
}
export function pbr(dir, name, o = {}) {
  const rep = o.repeat || [1, 1], res = o.res || '1k', key = name + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const b = `${dir}/${name}/${name}_`;
  const arm = tx(`${b}arm_${res}.jpg`, false, rep);
  const m = new THREE.MeshStandardMaterial({
    map: tx(`${b}diff_${res}.jpg`, true, rep), normalMap: tx(`${b}nor_gl_${res}.jpg`, false, rep), normalScale: new THREE.Vector2(...(o.normalScale || [1, 1])),
    aoMap: arm, aoMapIntensity: o.aoK ?? 1, roughnessMap: arm, roughness: o.roughK ?? 1, metalnessMap: o.metal ? arm : null, metalness: o.metal ? 1 : 0,
    color: o.color || '#ffffff', envMapIntensity: o.envK ?? 1,
  });
  matCache.set(key, m); return m;
}
// world-scale UVs: for each triangle pick the dominant normal axis and project positions (box-mapping), 1 tile = `metres`
export function worldUV(geo, metres = 1, offset = [0, 0, 0]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; if (!uv || !n) return geo;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + offset[0], y = p.getY(i) + offset[1], z = p.getZ(i) + offset[2], ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, x / metres, z / metres); else if (ax >= az) uv.setXY(i, z / metres, y / metres); else uv.setXY(i, x / metres, y / metres);
  }
  uv.needsUpdate = true; return geo;
}
export function toneMap(core, kind = 'agx') {
  core.renderer.toneMapping = { agx: THREE.AgXToneMapping, aces: THREE.ACESFilmicToneMapping, neutral: THREE.NeutralToneMapping }[kind] ?? THREE.ACESFilmicToneMapping;
}
// toon characters: fresnel rim (colour = uRimCol, shared, set per shot from the HDRI) + env ambient tint; head-safe:
// materials whose program already overrides outgoingLight wholesale (Zed's skull/tuft celFlat) are skipped by `skip`.
export const rimUniforms = { uRimCol: { value: new THREE.Color(1, 1, 1) }, uRimK: { value: .5 }, uEnvAmb: { value: new THREE.Color(0, 0, 0) },
  uSkyCol: { value: new THREE.Color(0, 0, 0) }, uUpV: { value: new THREE.Vector3(0, 1, 0) },
  uKeyV: { value: new THREE.Vector3(0, 0, 0) }, uKeyW: { value: new THREE.Vector3(0, 0, 0) } };   // key dir: world (set per shot) -> view (per frame); zero = old uniform rim
// call once per frame (after the camera is placed): world up in view space for the sky-fill term
export function charLookFrame(camera) { rimUniforms.uUpV.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
  const w = rimUniforms.uKeyW.value; if (w.lengthSq() > 0) rimUniforms.uKeyV.value.copy(w).transformDirection(camera.matrixWorldInverse); else rimUniforms.uKeyV.value.set(0, 0, 0); }
export function charLook(root, { rimPow = 3.0, skip = m => false } = {}) {
  root.userData.char = true; const seen = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (seen.has(m) || m.userData.charLook || skip(m) || !(m.isMeshToonMaterial || m.isMeshStandardMaterial)) continue;
      seen.add(m); m.userData.charLook = true;
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
      m.onBeforeCompile = (sh, r) => {
        prev && prev.call(m, sh, r);
        Object.assign(sh.uniforms, rimUniforms);
        sh.fragmentShader = 'uniform vec3 uRimCol; uniform float uRimK; uniform vec3 uEnvAmb; uniform vec3 uSkyCol; uniform vec3 uUpV; uniform vec3 uKeyV;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
          `{ vec3 _V = normalize(vViewPosition); float _f = pow(1.0 - clamp(abs(dot(normalize(normal), -_V)), 0.0, 1.0), ${rimPow.toFixed(2)});
             float _up = dot(normalize(normal), uUpV);   // sky fill from above (cool), bounce from below (uEnvAmb)
             outgoingLight += diffuseColor.rgb * (uSkyCol * (0.35 + 0.65 * smoothstep(-0.4, 0.9, _up)) + uEnvAmb * (1.0 - smoothstep(-0.6, 0.3, _up)))
               + uRimCol * (uRimK * smoothstep(0.25, 0.75, _f) * mix(0.4, 1.6, clamp(dot(normalize(normal), uKeyV) * 0.5 + 0.5, 0.0, 1.0))); }   // motivated rim: strongest on the side the key comes from (uKeyV = 0 -> x1)
           #include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => key() + '|charLook';
      m.needsUpdate = true;
    }
  });
  return seen.size;
}
const gltfCache = new Map();
export async function loadGLTF(url) {
  if (!gltfCache.has(url)) gltfCache.set(url, new GLTFLoader().loadAsync(url));
  const g = (await gltfCache.get(url)).scene.clone(true);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  return g;
}
