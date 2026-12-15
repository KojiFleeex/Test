// v2 POST: AO -> lens DOF -> camera motion blur -> god rays + bloom -> AgX tone map -> split-tone grade -> vignette.
// No world ink pass any more (the references have none: their edges come from AO, bevels and soft shadows).
// Character cards keep their own ink (rig2d.js draws it).
import * as THREE from "three";
import {
  EffectComposer, RenderPass, EffectPass, Effect, EffectAttribute, BlendFunction,
  BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, DepthOfFieldEffect, GodRaysEffect, SMAAEffect,
} from "postprocessing";
import { N8AOPostPass } from "n8ao";

// ---------------------------------------------------------------- grade (display-referred, after tone mapping)
const GRADE_FS = /* glsl */ `
uniform float uSat, uContrast, uWarmHi, uCoolLo;
uniform vec3 uLift, uGain, uCoolCol;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat);                                     // saturation around luma
  c = (c - 0.5) * uContrast + 0.5;                               // contrast around mid grey
  c = max(c, inputColor.rgb * 0.45);                             // soft toe: dark browns keep their hue (no clip to pure red -> lift turned molasses mauve)
  c = c * uGain + uLift * (1.0 - c);                             // lift (shadows) / gain (highlights)
  float hi = smoothstep(0.45, 0.95, l), lo = 1.0 - smoothstep(0.05, 0.5, l);
  c += uWarmHi * hi * vec3(0.10, 0.03, -0.08);                   // warm highlights
  c += uCoolLo * lo * uCoolCol;                                  // cool shadows (default lavender (-0.05,0,0.10), never brown; V7: per-place tint)
  outputColor = vec4(clamp(c, 0.0, 1.0), inputColor.a);
}`;
export class GradeEffect extends Effect {
  constructor(g) {
    super("GradeEffect", GRADE_FS, {
      uniforms: new Map([
        ["uSat", new THREE.Uniform(1)], ["uContrast", new THREE.Uniform(1)], ["uWarmHi", new THREE.Uniform(0)], ["uCoolLo", new THREE.Uniform(0)],
        ["uLift", new THREE.Uniform(new THREE.Vector3())], ["uGain", new THREE.Uniform(new THREE.Vector3(1, 1, 1))], ["uCoolCol", new THREE.Uniform(new THREE.Vector3(-0.05, 0, 0.1))],
      ]),
    });
    this.set(g);
  }
  set(g) {
    const u = this.uniforms;
    u.get("uSat").value = g.sat; u.get("uContrast").value = g.contrast; u.get("uWarmHi").value = g.warmHi; u.get("uCoolLo").value = g.coolLo;
    u.get("uLift").value.set(...g.lift); u.get("uGain").value.set(...g.gain); u.get("uCoolCol").value.set(...(g.coolCol || [-0.05, 0, 0.1]));
  }
}

// ---------------------------------------------------------------- camera motion blur (depth reprojection)
// Fast camera moves in the reference (fly-throughs, whip pans) are smeared along the motion: that is what makes
// them feel like a real camera. Strength 1 = 180 deg shutter. Set prevViewProj every frame via MotionBlur.track().
const MB_FS = /* glsl */ `
uniform mat4 uInvViewProj, uPrevViewProj;
uniform float uStrength, uMaxPx;
uniform vec2 uRes;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 wp = uInvViewProj * ndc; wp /= wp.w;
  vec4 pp = uPrevViewProj * wp; pp /= pp.w;
  vec2 vel = (uv - (pp.xy * 0.5 + 0.5)) * uStrength;
  float px = length(vel * uRes);
  if (px > uMaxPx) vel *= uMaxPx / px;
  if (px < 0.5) { outputColor = inputColor; return; }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 16; i++) {
    float t = float(i) / 15.0 - 0.5;
    acc += texture2D(inputBuffer, uv - vel * t);
  }
  outputColor = acc / 16.0;
}`;
export class MotionBlurEffect extends Effect {
  constructor({ strength = 0.5, maxPx = 60 } = {}) {
    super("MotionBlurEffect", MB_FS, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map([
        ["uInvViewProj", new THREE.Uniform(new THREE.Matrix4())], ["uPrevViewProj", new THREE.Uniform(new THREE.Matrix4())],
        ["uStrength", new THREE.Uniform(strength)], ["uMaxPx", new THREE.Uniform(maxPx)], ["uRes", new THREE.Uniform(new THREE.Vector2(1, 1))],
      ]),
    });
  }
  setSize(w, h) { this.uniforms.get("uRes").value.set(w, h); }
  /** call once per frame with the camera at the CURRENT frame and its matrices at the PREVIOUS frame
   *  (Remotion renders frames out of order: compute prev from your camera function at f-1, never from history). */
  track(camera, prevViewProj) {
    camera.updateMatrixWorld();
    const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.uniforms.get("uInvViewProj").value.copy(vp).invert();
    this.uniforms.get("uPrevViewProj").value.copy(prevViewProj ?? vp);
  }
}
export const viewProjOf = (camera) => { camera.updateMatrixWorld(); return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); };

/** Build the full v2 chain. look = Look from look.js (its preset drives AO/bloom/grade/godrays). */
export function makePost(renderer, scene, camera, look, w, h, o = {}) {
  const p = look.p;
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: o.msaa ?? 4 });
  composer.addPass(new RenderPass(scene, camera));

  const ao = new N8AOPostPass(scene, camera, w, h);
  ao.configuration.aoRadius = p.ao.radius;
  ao.configuration.distanceFalloff = 1.0;
  ao.configuration.intensity = p.ao.intensity;
  ao.configuration.color = globalThis.__V3 ? new THREE.Color("#1a120c") : new THREE.Color(p.fog).multiplyScalar(0.08);  // v3: dark warm contact shadow, no milky tint  // tinted, never pure black
  ao.configuration.halfRes = o.aoHalf ?? false;
  ao.configuration.aoSamples = 16; ao.configuration.denoiseSamples = 8; ao.configuration.denoiseRadius = 12;
  ao.configuration.gammaCorrection = false;
  composer.addPass(ao);

  const dof = new DepthOfFieldEffect(camera, { worldFocusDistance: 10, worldFocusRange: 6, bokehScale: 0, resolutionScale: 0.5 });
  composer.addPass(new EffectPass(camera, dof));

  const mb = new MotionBlurEffect({ strength: o.mbStrength ?? 0.5 });
  composer.addPass(new EffectPass(camera, mb));

  // god rays need a bright source mesh in the sun direction
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(28, 16, 8), new THREE.MeshBasicMaterial({ color: look.sun.color, transparent: true, fog: false, depthWrite: false }));
  sunMesh.frustumCulled = false; sunMesh.userData.noAO = true;
  scene.add(sunMesh);
  const rays = new GodRaysEffect(camera, sunMesh, { density: 0.96, decay: 0.93, weight: 0.35, exposure: 0.55, samples: 60, clampMax: 1.0, resolutionScale: 0.5, blur: true });
  rays.blendMode.opacity.value = p.godrays;

  const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, mipmapBlur: true, luminanceThreshold: p.bloom.threshold, luminanceSmoothing: 0.25, intensity: p.bloom.intensity, radius: 0.7, levels: 7 });
  const tone = new ToneMappingEffect({ mode: globalThis.__V3 ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.AGX });   // v3: AgX read as grey/pastel vs refs
  const grade = new GradeEffect(p.grade);
  const vig = new VignetteEffect({ offset: 0.4, darkness: globalThis.__V3 ? 0.3 : 0.12 })   // evaluator r4: dark corners read as crushed;
  const fx = [bloom, tone, grade, vig];
  if (p.godrays > 0) fx.unshift(rays);
  if (o.smaa !== false && (o.msaa ?? 4) === 0) fx.push(new SMAAEffect());
  composer.addPass(new EffectPass(camera, ...fx));
  composer.setSize(w, h);
  mb.setSize(w, h);

  return {
    composer, ao, dof, mb, bloom, rays, grade, tone, vig, sunMesh,
    /** per frame. focus: world distance (m) to focus on, cInf: bokeh scale (0 = sharp). prevVP: viewProj at f-1. */
    update({ focus = 10, range = 6, bokeh = 0, prevVP = null, mb: mbs } = {}) {
      dof.cocMaterial.uniforms.cameraNear.value = camera.near; dof.cocMaterial.uniforms.cameraFar.value = camera.far;   // near/far change per frame (story near-plane fit): stale values decoded the depth wrong -> whole frame blurred
      dof.cocMaterial.worldFocusDistance = focus;
      dof.cocMaterial.worldFocusRange = range;
      dof.bokehScale = bokeh;
      dof.blendMode.opacity.value = bokeh > 0 ? 1 : 0;   // bokeh 0 = fully sharp (the effect blurs even at scale 0)
      if (mbs !== undefined) mb.uniforms.get("uStrength").value = mbs;
      mb.track(camera, prevVP);
      sunMesh.position.copy(camera.position).addScaledVector(look.sunDir(), 1800);
      sunMesh.material.color.copy(look.sun.color).multiplyScalar(1.5);
      sunMesh.visible = look.p.godrays > 0;
      grade.set(look.p.grade);
    },
    render() { composer.render(); },
  };
}
