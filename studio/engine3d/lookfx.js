// ===== lookfx.js — cheap "cinematic painted 3D" post FX for SwiftShader =====
// Measured on the reference shorts: lifted blacks (p5 luma .15), moderate saturation (.44), soft depth haze,
// strong DoF on foreground occluders / mild on far backgrounds, faint grain, mild softness, light vignette.
//
//   const fx = installLookFX({ renderer, composer, scene, cam }, opts)
//     -> inserts LookPass (height fog + depth of field, HDR, before bloom) after the ink-outline pass
//        (re-uses its depth texture — no extra scene render) and FinishPass (CA + sharpen + grain) at the end.
//   fx.set({ fog:{...}, dof:{...}, grain:{...}, ca:{...}, sharpen:{...} })   partial updates, any time
//   fx.preset('interiorWarm' | 'exteriorDay' | 'night' | 'off')
//   fx.focusOn(vec3 | distanceMetres)   sets dof.focus from the current camera
//   fx.setTime(t)                       deterministic grain / shaft drift
//   makeShaft({ from, dir, length, w0, w1, color, intensity, ... })  volumetric light-shaft billboard mesh
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COMMON = /* glsl */`
uniform sampler2D tDepth; uniform float cNear, cFar; uniform mat4 projInv, camWorld; uniform vec3 camPos;
uniform float fogOn, fogDensity, fogFalloff, fogBase, fogStart, fogMax, skyDist, skyFog, sunPow;
uniform vec3 fogColor, sunColor, sunDir;
uniform float focus, farK, nearK, dofOn;
float viewZ(float d){ return (cNear * cFar) / ((cFar - cNear) * d - cFar); }   // negative
vec3 rayDir(vec2 uv){ vec4 r = projInv * vec4(uv * 2.0 - 1.0, 1.0, 1.0); return r.xyz / r.w; }
// returns rgb = fog colour, a = fog amount; dist = eye distance (m)
vec4 fogAt(vec2 uv, float d, out float dist){
  vec3 rv = rayDir(uv); bool sky = d >= 0.999999;
  float vz = viewZ(min(d, 0.999999));
  vec3 vp = rv * (vz / rv.z);
  dist = sky ? skyDist : length(vp);
  vec3 dirW = normalize((camWorld * vec4(rv, 0.0)).xyz);
  if (fogOn < 0.5) return vec4(0.0);
  float fd = max(dist - fogStart, 0.0);
  float dy = dirW.y * dist; float k = fogFalloff;
  float h = exp(-k * (camPos.y - fogBase));
  float kd = k * dy; float integ = abs(kd) > 1e-3 ? (1.0 - exp(-kd)) / kd : 1.0;
  float f = 1.0 - exp(-fogDensity * h * integ * fd);
  f = min(f, fogMax) * (sky ? skyFog : 1.0);
  vec3 col = fogColor + sunColor * pow(max(dot(dirW, sunDir), 0.0), sunPow);
  return vec4(col, f);
}
float cocOf(float dist){ // signed: + far, - near, magnitude 0..1
  if (dofOn < 0.5) return 0.0;
  float fr = clamp((1.0 - focus / dist) * farK, 0.0, 1.0);
  float nr = clamp((focus / dist - 1.0) * nearK, 0.0, 1.0);
  return fr - nr;
}`;
// half-res: fogged colour (4-tap) + signed CoC in alpha
const DOWN_FS = COMMON + `
uniform sampler2D tDiffuse; uniform vec2 texel; varying vec2 vUv;
void main(){
  vec3 c = (texture2D(tDiffuse, vUv + texel * vec2(-.5,-.5)).rgb + texture2D(tDiffuse, vUv + texel * vec2(.5,-.5)).rgb
          + texture2D(tDiffuse, vUv + texel * vec2(-.5,.5)).rgb + texture2D(tDiffuse, vUv + texel * vec2(.5,.5)).rgb) * .25;
  float d = texture2D(tDepth, vUv).r; float dist; vec4 fg = fogAt(vUv, d, dist);
  c = mix(c, fg.rgb, fg.a);
  gl_FragColor = vec4(c, cocOf(dist));
}`;
// separable scatter-as-gather blur, fixed 13 taps spaced maxR/6; far samples cannot spill onto nearer pixels
const BLUR_FS = `
uniform sampler2D tDiffuse; uniform vec2 dir; uniform float maxR; varying vec2 vUv;
void main(){
  vec4 c0 = texture2D(tDiffuse, vUv); float ca = c0.a; float cr = abs(ca) * maxR;
  vec3 acc = vec3(0.0); float ws = 0.0; float nearCov = 0.0; float step = maxR / 6.0;
  for (int i = -6; i <= 6; i++) {
    float dd = abs(float(i)) * step;
    vec4 s = texture2D(tDiffuse, vUv + dir * float(i) * step);
    float sr = abs(s.a) * maxR;
    if (s.a > ca) sr = min(sr, cr);                       // farther sample: limited by our own blur
    float w = clamp(sr - dd + 1.0, 0.0, 1.0) / max(sr, 1.0);
    if (i == 0) w = max(w, 1.0 / max(cr, 1.0));
    acc += s.rgb * w; ws += w;
    if (s.a < 0.0 && sr > dd) nearCov = max(nearCov, -s.a * clamp((sr - dd) / max(step, 1.0), 0.0, 1.0));
  }
  float a = nearCov > abs(ca) ? -nearCov : ca;
  gl_FragColor = vec4(acc / max(ws, 1e-4), a);
}`;
// full-res composite: fog at full res + mix with blurred half-res by CoC
const COMP_FS = COMMON + `
uniform sampler2D tDiffuse, tBlur; uniform float blurMix; varying vec2 vUv;
void main(){
  vec4 base = texture2D(tDiffuse, vUv);
  float d = texture2D(tDepth, vUv).r; float dist; vec4 fg = fogAt(vUv, d, dist);
  vec3 c = mix(base.rgb, fg.rgb, fg.a);
  if (dofOn > 0.5) {
    vec4 b = texture2D(tBlur, vUv);
    float coc = abs(cocOf(dist)); float nb = b.a < 0.0 ? -b.a : 0.0;
    float k = smoothstep(0.03, 0.3, max(coc, nb)) * blurMix;
    c = mix(c, b.rgb, k);
  }
  gl_FragColor = vec4(c, base.a);
}`;
const FIN_FS = `
uniform sampler2D tDiffuse; uniform vec2 texel; uniform float ca, sharpen, grain, grainSize, seed, vig; uniform float aspect; varying vec2 vUv;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 d = vUv - 0.5; vec2 off = d * dot(d, d) * ca * 4.0;
  vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
  if (sharpen > 0.0) {
    vec3 n = texture2D(tDiffuse, vUv + vec2(texel.x, 0.)).rgb + texture2D(tDiffuse, vUv - vec2(texel.x, 0.)).rgb
           + texture2D(tDiffuse, vUv + vec2(0., texel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0., texel.y)).rgb;
    c += (c - n * 0.25) * sharpen;
  }
  if (grain > 0.0) {
    vec2 g = floor(gl_FragCoord.xy / grainSize);
    float n = (h21(g + seed * 17.13) + h21(g * 1.37 + seed * 3.7) - 1.0);
    float l = dot(c, vec3(.2126, .7152, .0722));
    c += n * grain * (0.35 + 0.65 * 4.0 * l * (1.0 - l));
  }
  if (vig > 0.0) { vec2 v = d * vec2(1.0, 1.0 / aspect) * 2.0; c *= 1.0 - vig * smoothstep(0.35, 1.25, length(d * 2.0)); }
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export const DEFAULTS = {
  fog: { enabled: true, color: '#8C8FA8', density: .02, falloff: .12, base: 0, start: 4, max: .55, skyDist: 80, skyFog: 1, sunColor: '#000000', sunDir: [1, .3, 0], sunPow: 8 },
  dof: { enabled: true, focus: 6, farK: .6, nearK: 1.2, maxBlur: 18, mix: 1 },   // maxBlur in full-res px
  ca: { enabled: true, amount: .0025 },
  sharpen: { enabled: true, amount: .55 },   // v5b: was .4
  grain: { enabled: true, amount: .012, size: 1.5 },   // v5b: was .03; heavy grain turned to mush after YouTube/x264
  vignette: { enabled: false, amount: .2 },
};
export const PRESETS = {
  // castle hall / warm interior: warm-grey haze, sun inscatter toward the windows, moderate DoF
  interiorWarm: { fog: { color: '#857A8E', density: .035, falloff: .08, start: 5, max: .4, sunColor: '#3A2A14', sunPow: 6 }, dof: { farK: .32, nearK: 1.4, maxBlur: 14 } },
  // bright exterior: pale blue aerial perspective, little near blur, long range
  exteriorDay: { fog: { color: '#B9C8DA', density: .012, falloff: .05, start: 10, max: .6, skyFog: .2, sunColor: '#40382A', sunPow: 10 }, dof: { farK: .35, nearK: 1.2, maxBlur: 12 } },
  // moonlit exterior / night: blue-violet haze, stronger
  night: { fog: { color: '#2C3360', density: .03, falloff: .06, start: 4, max: .55, skyFog: .3, sunColor: '#000000' }, dof: { farK: .5, nearK: 1.4, maxBlur: 16 } },
  off: { fog: { enabled: false }, dof: { enabled: false }, ca: { enabled: false }, sharpen: { enabled: false }, grain: { enabled: false } },
};
const deepMerge = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = deepMerge(a[k] || {}, b[k]); else a[k] = b[k]; } return a; };

export class LookPass extends Pass {
  constructor(cam, w, h, depthTexture, P) {
    super(); this.cam = cam; this.P = P; this.depth = depthTexture;
    const hw = Math.round(w / 2), hh = Math.round(h / 2);
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rtA = new THREE.WebGLRenderTarget(hw, hh, o); this.rtB = new THREE.WebGLRenderTarget(hw, hh, o);
    const common = () => ({ tDepth: { value: depthTexture }, cNear: { value: .1 }, cFar: { value: 100 }, projInv: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() }, camPos: { value: new THREE.Vector3() },
      fogOn: { value: 1 }, fogDensity: { value: 0 }, fogFalloff: { value: 0 }, fogBase: { value: 0 }, fogStart: { value: 0 }, fogMax: { value: 1 }, skyDist: { value: 80 }, skyFog: { value: 1 }, sunPow: { value: 8 },
      fogColor: { value: new THREE.Color() }, sunColor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(1, 0, 0) },
      focus: { value: 5 }, farK: { value: 1 }, nearK: { value: 1 }, dofOn: { value: 1 } });
    const sm = (fs, extra) => new THREE.ShaderMaterial({ uniforms: { ...common(), ...extra }, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.mDown = sm(DOWN_FS, { tDiffuse: { value: null }, texel: { value: new THREE.Vector2(1 / w, 1 / h) } });
    this.mBlur = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2() }, maxR: { value: 8 } }, vertexShader: VS, fragmentShader: BLUR_FS, depthTest: false, depthWrite: false });
    this.mComp = sm(COMP_FS, { tDiffuse: { value: null }, tBlur: { value: this.rtA.texture }, blurMix: { value: 1 } });
    this.q = new FullScreenQuad(null); this.hw = hw; this.hh = hh;
  }
  _uni(m) {
    const u = m.uniforms, P = this.P, c = this.cam, f = P.fog, d = P.dof;
    u.cNear.value = c.near; u.cFar.value = c.far; u.projInv.value.copy(c.projectionMatrixInverse); u.camWorld.value.copy(c.matrixWorld); c.getWorldPosition(u.camPos.value);
    u.fogOn.value = f.enabled ? 1 : 0; u.fogDensity.value = f.density; u.fogFalloff.value = f.falloff; u.fogBase.value = f.base; u.fogStart.value = f.start; u.fogMax.value = f.max;
    u.skyDist.value = f.skyDist; u.skyFog.value = f.skyFog; u.sunPow.value = f.sunPow; u.fogColor.value.set(f.color); u.sunColor.value.set(f.sunColor); u.sunDir.value.set(...f.sunDir).normalize();
    u.focus.value = d.focus; u.farK.value = d.farK; u.nearK.value = d.nearK; u.dofOn.value = d.enabled ? 1 : 0;
  }
  render(renderer, writeBuffer, readBuffer) {
    const P = this.P; if (!P.fog.enabled && !P.dof.enabled) { // passthrough copy
      this.mComp.uniforms.tDiffuse.value = readBuffer.texture; this._uni(this.mComp); this.q.material = this.mComp; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.q.render(renderer); return; }
    this.cam.updateMatrixWorld();
    if (P.dof.enabled) {
      this._uni(this.mDown); this.mDown.uniforms.tDiffuse.value = readBuffer.texture;
      this.q.material = this.mDown; renderer.setRenderTarget(this.rtA); this.q.render(renderer);
      const mb = this.mBlur.uniforms; mb.maxR.value = P.dof.maxBlur / 2; this.q.material = this.mBlur;
      mb.tDiffuse.value = this.rtA.texture; mb.dir.value.set(1 / this.hw, 0); renderer.setRenderTarget(this.rtB); this.q.render(renderer);
      mb.tDiffuse.value = this.rtB.texture; mb.dir.value.set(0, 1 / this.hh); renderer.setRenderTarget(this.rtA); this.q.render(renderer);
    }
    this._uni(this.mComp); this.mComp.uniforms.tDiffuse.value = readBuffer.texture; this.mComp.uniforms.blurMix.value = P.dof.mix;
    this.q.material = this.mComp; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.q.render(renderer);
  }
  setSize() {}
}
export class FinishPass extends Pass {
  constructor(w, h, P) {
    super(); this.P = P;
    this.m = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, texel: { value: new THREE.Vector2(1 / w, 1 / h) }, ca: { value: 0 }, sharpen: { value: 0 }, grain: { value: 0 }, grainSize: { value: 1.5 }, seed: { value: 0 }, vig: { value: 0 }, aspect: { value: w / h } },
      vertexShader: VS, fragmentShader: FIN_FS, depthTest: false, depthWrite: false });
    this.q = new FullScreenQuad(this.m);
  }
  render(renderer, writeBuffer, readBuffer) {
    const u = this.m.uniforms, P = this.P; u.tDiffuse.value = readBuffer.texture;
    u.ca.value = P.ca.enabled ? P.ca.amount : 0; u.sharpen.value = P.sharpen.enabled ? P.sharpen.amount : 0; u.grain.value = P.grain.enabled ? P.grain.amount : 0; u.grainSize.value = P.grain.size;
    u.vig.value = P.vignette.enabled ? P.vignette.amount : 0;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.q.render(renderer);
  }
}

// own depth prepass (only if no outline pass exists): renders scene depth at half res, alpha-cut cards respected
class DepthPrePass extends Pass {
  constructor(scene, cam, w, h) {
    super(); this.scene = scene; this.cam = cam; this.needsSwap = false;
    this.rt = new THREE.WebGLRenderTarget(Math.round(w / 2), Math.round(h / 2), { depthBuffer: true });
    this.rt.depthTexture = new THREE.DepthTexture(this.rt.width, this.rt.height, THREE.UnsignedIntType);
    this.mat = new THREE.MeshDepthMaterial(); this.cards = new Map();
  }
  render(renderer) {
    const s = this.scene, bg = s.background, fog = s.fog, ov = s.overrideMaterial, au = renderer.shadowMap.autoUpdate;
    s.background = null; s.fog = null; s.overrideMaterial = this.mat; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(s, this.cam);
    s.background = bg; s.fog = fog; s.overrideMaterial = ov; renderer.shadowMap.autoUpdate = au;
  }
}

const rc = new THREE.Raycaster();
const visibleChain = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
export function installLookFX({ renderer, composer, scene, cam }, opts = {}) {
  const P = deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), opts);
  const w = composer.renderTarget1.width, h = composer.renderTarget1.height;
  let outline = composer.passes.find(p => p.rt && p.rt.depthTexture), idx;
  let depthTex;
  if (outline) { depthTex = outline.rt.depthTexture; idx = composer.passes.indexOf(outline) + 1; }
  else { const dp = new DepthPrePass(scene, cam, w, h); composer.insertPass(dp, 1); depthTex = dp.rt.depthTexture; idx = 2; }
  const look = new LookPass(cam, w, h, depthTex, P); composer.insertPass(look, idx);
  const finish = new FinishPass(w, h, P); composer.addPass(finish);
  const fx = {
    P, look, finish,
    set(o) { deepMerge(P, o); return fx; },
    preset(name, extra = {}) { const base = JSON.parse(JSON.stringify(DEFAULTS)); for (const k in base) P[k] = base[k]; deepMerge(P, JSON.parse(JSON.stringify(PRESETS[name] || {}))); deepMerge(P, extra); return fx; },
    focusOn(target) { P.dof.focus = typeof target === 'number' ? target : Math.max(.05, cam.position.distanceTo(target)); return fx; },
    setTime(t) { finish.m.uniforms.seed.value = (Math.floor(t * 30) % 997) + .5; shafts.forEach(s => s.material.uniforms.time.value = t); return fx; },
    // raycast a few probes around the frame centre; prefer character cards (meshes with .setLook) / userData.focus,
    // else the nearest solid hit. Deterministic, CPU only (~1-3 ms). Returns the chosen distance.
    autoFocus(root = scene, { probes = [[0, .12], [0, -.08], [-.25, 0], [.25, 0], [0, .3]], min = .3, max = 60, bias = 1, minFrac = .15 } = {}) {
      cam.updateMatrixWorld(); const best = { card: Infinity, any: Infinity };
      // 1) the biggest visible character card on screen (>= minFrac of frame height) is the subject
      let bigH = 0, bigD = 0; const v = new THREE.Vector3(), top = new THREE.Vector3();
      root.traverse(o => {
        if (!(o.isMesh && (o.setLook || o.userData.focus)) || !visibleChain(o)) return;
        if (o.material && o.material.map === null && o.setLook) return;
        const bs = (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere));
        v.copy(bs.center).applyMatrix4(o.matrixWorld); const r = bs.radius * o.matrixWorld.getMaxScaleOnAxis();
        const dist = v.distanceTo(cam.position); const pc = v.clone().project(cam);
        if (pc.z > 1 || Math.abs(pc.x) > 1.1 || Math.abs(pc.y) > 1.2) return;
        const hFrac = (2 * r) / (2 * dist * Math.tan(cam.fov * Math.PI / 360));
        const centre = 1 - .35 * Math.min(1, Math.abs(pc.x));            // mild preference for central cards
        if (hFrac * centre > bigH) { bigH = hFrac * centre; bigD = dist; }
      });
      if (bigH >= minFrac) { P.dof.focus = Math.min(max, Math.max(min, bigD * bias)); return P.dof.focus; }
      for (const [x, y] of probes) {
        rc.setFromCamera(new THREE.Vector2(x, y), cam);
        for (const h of rc.intersectObject(root, true)) {
          const o = h.object, m = o.material; if (!o.isMesh || Array.isArray(m) || !visibleChain(o)) continue;
          if (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < .3) || m.visible === false) continue;
          if (o.setLook || o.userData.focus) best.card = Math.min(best.card, h.distance); else best.any = Math.min(best.any, h.distance);
          break;
        }
      }
      const d = best.card < Infinity ? best.card : best.any < Infinity ? best.any : P.dof.focus;
      P.dof.focus = Math.min(max, Math.max(min, d * bias)); return P.dof.focus;
    },
    snapshot() { return JSON.parse(JSON.stringify(P)); },
  };
  return fx;
}

// ---------- light shaft billboards ----------
const shafts = new Set();
const SHAFT_VS = `uniform float w0, w1; varying vec2 vUv; varying float vDist;
void main(){ vUv = uv; vec3 p = position; p.x *= mix(w1, w0, uv.y);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
const SHAFT_FS = `uniform vec3 color; uniform float intensity, soft, time, noiseK, nearFade, stripes, seed; varying vec2 vUv; varying float vDist;
float h(float n){ return fract(sin(n) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i + seed), h(i + 1. + seed), f); }
void main(){
  float u = vUv.x, v = 1.0 - vUv.y;                       // v: 0 at source -> 1 at end
  float across = pow(max(sin(3.14159 * u), 0.0), soft);
  float along = smoothstep(0.0, 0.12, v) * pow(1.0 - v, 1.4);
  float st = mix(1.0, 0.55 + 0.9 * n1(u * stripes + time * 0.15) * n1(u * stripes * 0.37 - time * 0.07 + 3.0), noiseK);
  float a = intensity * across * along * st * smoothstep(0.0, nearFade, vDist);
  gl_FragColor = vec4(color * a, 1.0);
}`;
// from: source point (e.g. window centre); dir: direction of light travel; length; w0/w1: width at source/end
export function makeShaft({ from = [0, 5, 0], dir = [-1, -1, 0], length = 10, w0 = 1.2, w1 = 2.6, color = '#FFD98A', intensity = .35, soft = 1.6, noiseK = .7, stripes = 7, nearFade = 1.5, seed = 1 } = {}) {
  const geo = new THREE.PlaneGeometry(1, length, 1, 1); geo.translate(0, -length / 2, 0);
  const mat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color(color) }, intensity: { value: intensity }, soft: { value: soft }, time: { value: 0 }, noiseK: { value: noiseK }, nearFade: { value: nearFade }, stripes: { value: stripes }, seed: { value: seed * 7.13 }, w0: { value: w0 }, w1: { value: w1 } },
    vertexShader: SHAFT_VS, fragmentShader: SHAFT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = false; mesh.userData.outline = false; mesh.renderOrder = 5;
  const holder = new THREE.Group(); holder.add(mesh); holder.position.set(...from);
  const d = new THREE.Vector3(...dir).normalize(); holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
  const tmp = new THREE.Vector3();
  mesh.onBeforeRender = (r, s, camera) => { // spin around the shaft axis to face the camera
    tmp.copy(camera.position); holder.worldToLocal(tmp); mesh.rotation.y = Math.atan2(tmp.x, tmp.z);
  };
  shafts.add(mesh); holder.shaft = mesh; holder.uniforms = mat.uniforms;
  return holder;
}
