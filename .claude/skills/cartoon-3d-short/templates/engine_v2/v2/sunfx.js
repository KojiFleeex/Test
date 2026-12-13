// sunfx.js - VISIBLE SUN + lens glare + rim light (2026-12-13, refs green_08/12, shot_2/7: the sun or its white glow
// sits at a frame edge in many wide shots, with a soft halo, a faint starburst, light shafts and a veil that lifts the
// shadows on that side of the frame). Opt-in, story side:
//
//   import { SunFlareEffect, sunPath, RimLight } from "../sunfx.js";
//   build:      const RIM = new RimLight(scene);
//   API.post  = (post, ctx) => { FL = addSunFlare(post, ctx.camera); }      (engine.js calls story.post once, opt-in)
//   update(f) : sunPath(look, f, keys)          (BEFORE look.update: moves the sun without an env re-bake)
//   afterLook : FL.track(camera, look); RIM.update(camera, look, focus)
import * as THREE from "three";
import { Effect, EffectAttribute, EffectPass } from "postprocessing";

// ---------------------------------------------------------------- screen-space sun glare (HDR, before bloom/tone map)
const FLARE_FS = /* glsl */ `
uniform vec2 uSun; uniform float uAsp, uI, uFront, uRays, uGhost, uVeil; uniform vec3 uCol;
float skyAt(vec2 p) { p = clamp(p, vec2(0.001), vec2(0.999)); return step(0.99995, readDepth(p)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (uI * uFront <= 0.0) { outputColor = inputColor; return; }
  // visibility of the disc: fraction of sky pixels on two rings around the sun (on screen only; off screen = 1)
  float vis = 1.0;
  if (uSun.x > -0.02 && uSun.x < 1.02 && uSun.y > -0.02 && uSun.y < 1.02) {
    vis = skyAt(uSun) * 2.0;
    for (int i = 0; i < 10; i++) { float a = float(i) * 0.6283; vec2 o = vec2(cos(a) / uAsp, sin(a));
      vis += skyAt(uSun + o * 0.012) + skyAt(uSun + o * 0.03); }
    vis /= 22.0;
  }
  vec2 d = (uv - uSun) * vec2(uAsp, 1.0); float r = length(d);
  float k = uI * uFront * mix(0.25, 1.0, vis);                       // occluded sun still lights the haze a little
  float glow = 0.7 * exp(-r * 18.0) + 0.1 * exp(-r * 6.0);
  float a = atan(d.y, d.x);
  float star = (pow(abs(cos(a * 3.0 + 0.3)), 90.0) + 0.6 * pow(abs(cos(a * 4.0 + 1.1)), 140.0)) * exp(-r * 6.0) * uRays * vis;
  vec3 c = inputColor.rgb;
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 add = uCol * k * (glow + star);
  add += uCol * k * uVeil * exp(-r * 3.0) / (1.0 + 6.0 * L);         // veiling glare: lifts darks near the sun, not the whites
  // ghosts on the line sun -> centre (only when the disc is on/near the screen)
  vec2 ax = vec2(0.5) - uSun; float on = (1.0 - smoothstep(0.55, 1.0, length(ax))) * vis * uGhost;
  if (on > 0.001) {
    for (int i = 0; i < 5; i++) { float fi = float(i);
      float t = 0.55 + fi * 0.33 + 0.07 * fi * fi; float sz = 0.018 + 0.03 * fract(fi * 0.618 + 0.2);
      vec2 p = uSun + ax * t; float dd = length((uv - p) * vec2(uAsp, 1.0));
      vec3 tint = fi == 1.0 ? vec3(0.55, 0.75, 1.0) : fi == 3.0 ? vec3(1.0, 0.7, 0.45) : vec3(0.8, 1.0, 0.75);
      add += tint * uCol * on * uI * 0.05 * smoothstep(sz, sz * 0.55, dd); }
  }
  outputColor = vec4(c + add, inputColor.a);
}`;

export class SunFlareEffect extends Effect {
  constructor({ intensity = 1, rays = 1, ghosts = 1, veil = 0.25 } = {}) {
    super("SunFlareEffect", FLARE_FS, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map([["uSun", new THREE.Uniform(new THREE.Vector2(0.5, 1.5))], ["uAsp", new THREE.Uniform(9 / 16)], ["uI", new THREE.Uniform(intensity)],
        ["uFront", new THREE.Uniform(0)], ["uRays", new THREE.Uniform(rays)], ["uGhost", new THREE.Uniform(ghosts)], ["uVeil", new THREE.Uniform(veil)],
        ["uCol", new THREE.Uniform(new THREE.Color(1, 0.95, 0.85))]]),
    });
    this.base = intensity; this._v = new THREE.Vector3(); this._p = new THREE.Vector3(); this._f = new THREE.Vector3();
  }
  /** per frame after look.update: project the sun (far away along look.sunDir()). `gain` = story-side scale (0 = off). */
  track(camera, look, gain = 1) {
    const u = this.uniforms, s = look.sunDir(this._v);
    camera.getWorldDirection(this._f);
    const front = this._f.dot(s);                                       // 1 = looking straight into the sun
    u.get("uFront").value = THREE.MathUtils.smoothstep(front, 0.05, 0.55);
    const p = this._p.copy(camera.position).addScaledVector(s, 1000).project(camera);
    u.get("uSun").value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
    /** 0..1: sun on or near the screen and in front (gate god rays with it: they mirror a sun behind the camera) */
    this.near = u.get("uFront").value * (1 - THREE.MathUtils.smoothstep(Math.hypot(p.x * camera.aspect, p.y), 1.0, 1.8));
    u.get("uAsp").value = camera.aspect;
    u.get("uI").value = this.base * gain * (look.p.sunDisc ?? 1) * Math.min(1.6, look.sun.intensity / 5.6);
    u.get("uCol").value.copy(look.sun.color);
  }
}

/** add the flare as its own pass right BEFORE the final (bloom + tone map) pass, so bloom spreads it and AgX/ACES rolls it off */
export function addSunFlare(post, camera, opts = {}) {
  const fx = new SunFlareEffect(opts), pass = new EffectPass(camera, fx);
  const passes = post.composer.passes; post.composer.addPass(pass, passes.length - 1);
  return fx;
}

// ---------------------------------------------------------------- sun path over the short (no env re-bake per frame)
/** keys = [[frame, sunAz, sunEl, iMul = 1, warm = 0], ...] (smoothstep between keys). Call in story.update(f) - i.e.
 *  BEFORE look.update - so shadows, sky disc, mountains and the light all use the same direction this frame.
 *  Intensity = preset sunI (from lookAt) * iMul, colour = preset sunColor lerped toward `warmCol` by warm. */
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
export function sunPath(look, f, keys, { warmCol = "#ffb46e" } = {}) {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1] || a, t = b === a ? 0 : THREE.MathUtils.smoothstep(f, a[0], b[0]);
  const L = (x = 0, y = 0) => x + (y - x) * t;
  look.p.relAz = undefined;
  look.p.sunAz = L(a[1], b[1]); look.p.sunEl = L(a[2], b[2]);
  look.sun.intensity = look.p.sunI * L(a[3] ?? 1, b[3] ?? 1);
  _c1.set(look.p.sunColor).lerp(_c2.set(warmCol), L(a[4], b[4])); look.sun.color.copy(_c1); look.skyU.uSunCol.value.copy(_c1);
  look.sunDir(look.skyU.uSunDir.value);
}

// ---------------------------------------------------------------- camera-relative rim / kicker light
/** A shadowless cool light from BEHIND the subject (opposite the camera), aimed slightly UPWARD (elev < 0): it outlines
 *  the sides of pieces/buildings against the background but cannot hit (or glint on) flat ground, water or molasses -
 *  a rim from above put a milky specular sheet on every glossy floor. Strongest when the sun is behind the camera. */
export class RimLight {
  constructor(scene, { color = "#cfe0ff", intensity = 2.2, elev = -6 } = {}) {
    this.light = new THREE.DirectionalLight(color, 0); this.light.castShadow = false;
    scene.add(this.light, this.light.target); this.I = intensity; this.elev = elev * Math.PI / 180;
    this._f = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  update(camera, look, focus) {
    const f = camera.getWorldDirection(this._f); f.y = 0; f.normalize();
    const s = look.sunDir(this._s), sh = Math.hypot(s.x, s.z) || 1;
    const back = (f.x * s.x + f.z * s.z) / sh;                          // +1: sun in front of the camera (already rim lit)
    this.light.intensity = this.I * THREE.MathUtils.clamp(0.55 - 0.45 * back, 0.1, 1);
    this.light.target.position.copy(focus);
    this.light.position.copy(focus).addScaledVector(f, 100 * Math.cos(this.elev)).add(new THREE.Vector3(0, 100 * Math.sin(this.elev), 0));
    this.light.target.updateMatrixWorld(); this.light.updateMatrixWorld();
  }
}
