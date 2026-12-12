// ===== stylize: cheap "stylized animated" look for engine3d =====
// 1) addOutlinePass(composer, scene, camera, opts): ink outlines from a depth + view-normal + object-id
//    buffer (one extra cheap scene render with flat override materials + one fullscreen composite pass).
//    2D character cards (MeshBasicMaterial with map + alphaTest, or mesh.userData.noOutline) write a
//    "no outline" mask so they never get double outlines, while still occluding lines behind them.
// 2) toonify(material) / toonifyScene(scene): onBeforeCompile patch that quantizes direct diffuse
//    lighting (incl. shadows) into 3 soft bands and softens speculars.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const NORMAL_VS = /* glsl */`
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec3 vN;
void main() {
  #include <uv_vertex>
  #include <batching_vertex>
  #include <beginnormal_vertex>
  #include <morphinstance_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  vN = normalize(transformedNormal);
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #include <clipping_planes_vertex>
}`;
const NORMAL_FS = /* glsl */`
#include <clipping_planes_pars_fragment>
uniform float objId, mask, alphaTest, useMap;
uniform sampler2D map; uniform mat3 uvT;
varying vec3 vN;
varying vec2 vUv;
void main() {
  #include <clipping_planes_fragment>
  if (useMap > 0.5) { if (texture2D(map, (uvT * vec3(vUv, 1.0)).xy).a < alphaTest) discard; }
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  gl_FragColor = vec4(n.xy * 0.5 + 0.5, objId, mask);
}`;

const COMPOSITE_FS = /* glsl */`
uniform sampler2D tDiffuse, tNormal, tDepth;
uniform vec2 texel; uniform float near, far, thickness, depthK, normalK, idK, fadeNear, fadeFar, minAlpha, strength, colorMix, thinFar, lumaK, lumaAmt;
uniform float worldK, worldThick, aoAmt, aoRadius, aoBias, aoCharK; uniform vec2 tanHalf;
uniform vec3 lineColor;
varying vec2 vUv;
float linZ(float d) { return (near * far) / (far - d * (far - near)); }
vec3 nrm(vec4 s) { vec2 xy = s.xy * 2.0 - 1.0; return vec3(xy, sqrt(max(0.0, 1.0 - dot(xy, xy)))); }
vec3 vpos(vec2 uv, float z) { return vec3((uv * 2.0 - 1.0) * tanHalf * z, -z); }
// lookdev: cheap SSAO (alchemy-style, 12 taps, 2 rings) from the outline buffer's depth + view normals; 1 = unoccluded
float ssao(vec2 uv, float zc, vec3 n) {
  vec3 pc = vpos(uv, zc); vec2 rUv = aoRadius / (2.0 * tanHalf * zc);
  float occ = 0.0; float rot = fract(sin(dot(floor(gl_FragCoord.xy * 0.5), vec2(12.9898, 78.233))) * 43758.5453) * 0.6;
  for (int i = 0; i < 12; i++) {
    float fi = float(i); float a = fi * 2.39996 + rot; float r = (fi + 0.5) / 12.0; r = 0.15 + 0.85 * r * r;
    vec2 suv = uv + vec2(cos(a), sin(a)) * rUv * r;
    float zs = linZ(texture2D(tDepth, suv).r);
    vec3 v = vpos(suv, zs) - pc; float L = length(v);
    occ += max(0.0, dot(n, v / max(L, 1e-4)) - aoBias) * (1.0 - smoothstep(aoRadius * 0.5, aoRadius * 1.6, L));
  }
  return 1.0 - occ / 12.0;
}
void main() {
  vec4 col = texture2D(tDiffuse, vUv);
  vec4 sc = texture2D(tNormal, vUv);
  float zc = linZ(texture2D(tDepth, vUv).r);
  // distance fade + thinning
  float fade = 1.0 - smoothstep(fadeNear, fadeFar, zc);
  bool isWorld = sc.a > 0.25 && sc.a < 0.75;   // lookdev: mask .5 = world (only with opts.splitWorld); 1 = character/default; 0 = card
  vec2 o = texel * thickness * mix(thinFar, 1.0, fade) * (isWorld ? worldThick : 1.0);
  if (aoAmt > 0.0 && texture2D(tDepth, vUv).r < 0.99999) col.rgb *= mix(1.0, ssao(vUv, zc, nrm(sc)), aoAmt * (isWorld ? 1.0 : aoCharK));
  vec2 offs[4]; offs[0] = vec2(o.x, 0.0); offs[1] = vec2(-o.x, 0.0); offs[2] = vec2(0.0, o.y); offs[3] = vec2(0.0, -o.y);
  vec3 nc = nrm(sc);
  float iz = 1.0 / zc, lap = -4.0 * iz, nE = 0.0, idE = 0.0, m = sc.a, zmin = zc;
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + offs[i];
    vec4 s = texture2D(tNormal, uv);
    float z = linZ(texture2D(tDepth, uv).r);
    lap += 1.0 / z; zmin = min(zmin, z);
    nE = max(nE, 1.0 - dot(nc, nrm(s)));
    idE = max(idE, step(0.002, abs(s.b - sc.b)));
    m = min(m, max(s.a, step(zc * 0.98, z))); // a card only suppresses lines where it is in front
  }
  // Laplacian of 1/z is ~0 on planes (any slant), large across silhouettes/creases
  float dE = smoothstep(depthK, depthK * 2.5, abs(lap) / iz);
  float e = max(dE, max(smoothstep(normalK, normalK * 2.0, nE), idE * idK));
  float f = 1.0 - smoothstep(fadeNear, fadeFar, zmin);
  // painted-ink term: luma edges of the world's textures (panel frames, carpet bands, planks) get a thin ink line
  if (lumaAmt > 0.0) {
    vec2 q = texel * 1.25; vec3 W = vec3(.299, .587, .114);
    float gx = dot(texture2D(tDiffuse, vUv + vec2(q.x, 0.)).rgb - texture2D(tDiffuse, vUv - vec2(q.x, 0.)).rgb, W);
    float gy = dot(texture2D(tDiffuse, vUv + vec2(0., q.y)).rgb - texture2D(tDiffuse, vUv - vec2(0., q.y)).rgb, W);
    float lE = smoothstep(lumaK, lumaK * 2.2, length(vec2(gx, gy))) * lumaAmt * step(0.25, sc.a) * fade;
    e = max(e, lE);
  }
  float mm = m < 0.25 ? 0.0 : (m < 0.75 ? worldK : 1.0);
  e *= mm * mix(minAlpha, 1.0, f) * strength;
  vec3 lc = mix(lineColor, col.rgb * 0.18, colorMix);
  gl_FragColor = vec4(mix(col.rgb, lc, clamp(e, 0.0, 1.0)), col.a);
}`;

export class OutlinePass extends Pass {
  constructor(scene, camera, w, h, opts = {}) {
    super();
    this.scene = scene; this.camera = camera;
    this.o = Object.assign({
      color: '#2a1a10',      // dark warm brown ink
      thickness: 2.0,        // sample offset in px at full res (≈2-3px line at 1080 wide near camera)
      scale: 1.0,            // buffer resolution scale (0.5 = half-res buffer, ~cheaper, softer lines)
      depthK: 0.04, normalK: 0.25, idK: 1.0,
      fadeNear: 6, fadeFar: 30, minAlpha: 0.15, thinFar: 0.6,
      strength: 1.0, colorMix: 0.25, // 0 = pure brown, 1 = darkened local color
      lumaK: 0.16, lumaAmt: 0.0,      // >0: also ink strong texture-luma edges (painted look)
      skipOpacityBelow: 0.4,
      // lookdev (all no-ops by default): splitWorld tags non-character meshes (no ancestor with userData.char) so worldK /
      // worldThick soften + thin their ink; aoAmt > 0 adds screen-space AO (aoRadius m, aoCharK = AO share on characters)
      splitWorld: false, worldK: 1.0, worldThick: 1.0, aoAmt: 0.0, aoRadius: 0.6, aoBias: 0.15, aoCharK: 0.35,
    }, opts);
    const s = this.o.scale;
    this.rt = new THREE.WebGLRenderTarget(Math.round(w * s), Math.round(h * s), { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    this.rt.depthTexture = new THREE.DepthTexture(this.rt.width, this.rt.height, THREE.UnsignedIntType);
    this.cache = new WeakMap();
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null }, tNormal: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture },
        texel: { value: new THREE.Vector2(1 / w, 1 / h) }, near: { value: .1 }, far: { value: 100 },
        lineColor: { value: new THREE.Color(this.o.color) }, // Color() converts sRGB hex -> linear working space
        thickness: { value: this.o.thickness }, depthK: { value: this.o.depthK }, normalK: { value: this.o.normalK }, idK: { value: this.o.idK },
        fadeNear: { value: this.o.fadeNear }, fadeFar: { value: this.o.fadeFar }, minAlpha: { value: this.o.minAlpha }, thinFar: { value: this.o.thinFar },
        strength: { value: this.o.strength }, colorMix: { value: this.o.colorMix }, lumaK: { value: this.o.lumaK }, lumaAmt: { value: this.o.lumaAmt },
        worldK: { value: this.o.worldK }, worldThick: { value: this.o.worldThick }, aoAmt: { value: this.o.aoAmt }, aoRadius: { value: this.o.aoRadius }, aoBias: { value: this.o.aoBias },
        aoCharK: { value: this.o.aoCharK }, tanHalf: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: COMPOSITE_FS, depthTest: false, depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.mat);
    this.enabled = true;
  }
  set(k, v) { this.o[k] = v; if (this.mat.uniforms[k]) { const u = this.mat.uniforms[k]; if (u.value && u.value.isColor) u.value.set(v); else u.value = v; } }
  setSize(w, h) { const s = this.o.scale; this.rt.setSize(Math.round(w * s), Math.round(h * s)); this.mat.uniforms.texel.value.set(1 / w, 1 / h); }
  _skip(m, mesh) {
    if (mesh.userData.outline === false) return true;
    if (mesh.userData.outline === true || m.userData.outline === true) return false;
    if (m.userData.outline === false || !m.visible) return true;
    if (m.blending === THREE.AdditiveBlending || m.blending === THREE.CustomBlending) return true; // glows, rays, contact-shadow decals
    if (m.transparent) {
      const cutout = m.map && m.alphaTest > 0;
      if (m.opacity < this.o.skipOpacityBelow && !cutout) return true;          // faint ghosts / thin shells
      if (m.map && !cutout) return true;                                        // soft textured sprites/decals
      if (m.depthWrite === false && !(m.isGlass || m.isMeshStandardMaterial)) return true; // effect quads (Basic/Shader, no depth)
    }
    return false;
  }
  _isChar(mesh) { if (mesh.userData._isChar === undefined) { let c = false; for (let q = mesh; q; q = q.parent) if (q.userData.char) { c = true; break; } mesh.userData._isChar = c; } return mesh.userData._isChar; }
  _over(mesh, m) {
    let c = this.cache.get(m); if (!c) { c = new Map(); this.cache.set(m, c); }
    let ov = c.get(mesh.id);
    if (!ov) {
      ov = new THREE.ShaderMaterial({
        uniforms: { objId: { value: ((mesh.id * 0.618034) % 1) * 0.9 + 0.05 }, mask: { value: 1 }, alphaTest: { value: 0 }, useMap: { value: 0 }, map: { value: null }, uvT: { value: new THREE.Matrix3() } },
        vertexShader: NORMAL_VS, fragmentShader: NORMAL_FS, defines: { USE_UV: '' }, clipping: true,
      });
      c.set(mesh.id, ov);
    }
    const u = ov.uniforms;
    const card = mesh.userData.noOutline === true || (m.isMeshBasicMaterial && m.map && m.alphaTest > 0);
    u.mask.value = card ? 0 : (this.o.splitWorld && !this._isChar(mesh) ? 0.5 : 1);
    const useMap = !!(m.map && m.alphaTest > 0);
    u.useMap.value = useMap ? 1 : 0; u.alphaTest.value = m.alphaTest;
    if (useMap) { u.map.value = m.map; if (m.map.matrixAutoUpdate) m.map.updateMatrix(); u.uvT.value.copy(m.map.matrix); }
    ov.side = m.side; ov.clippingPlanes = m.clippingPlanes; ov.clipIntersection = m.clipIntersection;
    return ov;
  }
  render(renderer, writeBuffer, readBuffer) {
    const scene = this.scene, saved = [];
    scene.traverseVisible(o => {
      if (!(o.isMesh)) { if (o.isPoints || o.isLine || o.isSprite) { saved.push([o, null]); o.visible = false; } return; }
      const mats = o.material;
      if (Array.isArray(mats)) { saved.push([o, mats]); o.material = mats.map(m => this._skip(m, o) ? Object.assign(this._over(o, m), { visible: false }) : Object.assign(this._over(o, m), { visible: true })); return; }
      if (this._skip(mats, o)) { saved.push([o, null]); o.visible = false; return; }
      saved.push([o, mats]); o.material = this._over(o, mats);
    });
    const bg = scene.background, fog = scene.fog, au = renderer.shadowMap.autoUpdate, oldClear = renderer.getClearColor(new THREE.Color()), oldA = renderer.getClearAlpha();
    scene.background = null; scene.fog = null; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0x8080ff, 1); renderer.clear(); // empty bg: mask=1, id=1, depth=far
    renderer.render(scene, this.camera);
    renderer.setClearColor(oldClear, oldA);
    scene.background = bg; scene.fog = fog; renderer.shadowMap.autoUpdate = au;
    for (const [o, m] of saved) { if (m === null) o.visible = true; else o.material = m; }
    const u = this.mat.uniforms; u.tDiffuse.value = readBuffer.texture; u.near.value = this.camera.near; u.far.value = this.camera.far;
    { const ty = Math.tan(this.camera.fov * Math.PI / 360) / (this.camera.zoom || 1); u.tanHalf.value.set(ty * this.camera.aspect, ty); }
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
  dispose() { this.rt.dispose(); this.mat.dispose(); this.quad.dispose(); }
}

// Insert after the RenderPass (index 1) so lines go through bloom + tone mapping + grade.
export function addOutlinePass(composer, scene, camera, opts = {}) {
  const w = composer.renderTarget1.width, h = composer.renderTarget1.height;
  const p = new OutlinePass(scene, camera, w, h, opts);
  composer.insertPass(p, opts.index ?? 1);
  return p;
}

// ---------- toon shading ----------
// 3 soft bands on direct diffuse light (shadow included); spec softened. Works on Standard/Physical/Lambert/Phong.
export function toonify(material, { bands = [0.18, 0.55], levels = [0.35, 0.75, 1.0], soft = 0.06, spec = 0.5 } = {}) {
  if (material.userData.toon) return material;
  material.userData.toon = true;
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    prev && prev.call(material, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    {
      float albL = max(dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)) * RECIPROCAL_PI, 1e-4);
      float L = dot(reflectedLight.directDiffuse, vec3(.2126,.7152,.0722)) / albL;   // irradiance luminance
      float q = mix(${levels[0].toFixed(3)}, ${levels[1].toFixed(3)}, smoothstep(${(bands[0] - soft).toFixed(3)}, ${(bands[0] + soft).toFixed(3)}, L));
      q = mix(q, ${levels[2].toFixed(3)}, smoothstep(${(bands[1] - soft).toFixed(3)}, ${(bands[1] + soft).toFixed(3)}, L));
      float Lc = max(L, 1e-3);
      // keep light colour, replace magnitude by band level scaled to the light's overall strength
      reflectedLight.directDiffuse *= mix(q * max(1.0, L) / Lc, 1.0, 0.25);
      reflectedLight.directSpecular *= ${spec.toFixed(3)};
    }`);
  };
  const key = material.customProgramCacheKey ? material.customProgramCacheKey.bind(material) : () => '';
  material.customProgramCacheKey = () => key() + '|toon' + bands.join(',') + levels.join(',') + soft + spec;
  material.needsUpdate = true;
  return material;
}
export function toonifyScene(scene, opts = {}) {
  const seen = new Set();
  scene.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) continue;
      if (m.transparent && m.opacity < 0.9) continue;
      seen.add(m); toonify(m, opts);
    }
  });
  return seen.size;
}
