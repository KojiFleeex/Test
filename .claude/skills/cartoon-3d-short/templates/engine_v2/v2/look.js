// v2 LOOK: soft "game-engine" lighting (measured from the Segment-Zero-style references, 2026-12-11).
// Replaces the v1 two-tone toon shader + world ink. Everything here is plain three.js (r170), framework-free:
// use it inside Remotion/R3F with <primitive object={look.root}/> and call look.update(camera) every frame.
//
// What makes the reference look "expensive" (and what v1 lacked):
//  1. Image-based ambient light: a PMREM env map made FROM OUR OWN SKY, so shade is sky-blue and bounce is warm.
//  2. One warm sun with SOFT shadows (VSM, large blur) fitted around the camera's focus every frame.
//  3. Ambient occlusion in contact areas (N8AO in post.js) - grounds every prop and character.
//  4. Aerial perspective: exp fog that turns distant terrain blue/lavender, never grey.
//  5. Filmic tone map (AgX) + gentle split-tone grade (warm highlights, cool shadows) + bloom on the sun/lamps.
import * as THREE from "three";

const D2R = Math.PI / 180;
const lin = (hex) => new THREE.Color(hex);

/** Presets. sunAz/sunEl in degrees, WORLD space (0 = +Z, 90 = +X). Colours are sRGB hex.
 *  Measured reference medians (top 60 % of frame, 0-255): YAVG 116-122, YLOW 57, YHIGH 181-187, SATAVG 17-22.
 *  => bright but NOT over-saturated: the contrast comes from light and shadow, not from paint. */
export const LOOKS = {
  day: {        // noon-ish, puffy clouds, green hills
    sunAz: 140, relAz: 35, sunEl: 42, sunColor: "#fff1dc", sunI: 3.4,
    skyTop: "#2f6fd6", skyMid: "#6ea6ec", skyHor: "#d4e6f7", ground: "#6f7f5a",
    clouds: 0.55, cloudScale: 1.0, cloudLit: "#ffffff", cloudShade: "#9fb0cc",
    envI: 1.0, hemiI: 0.0, fog: "#c3d8ee", fogDensity: 0.0022,
    exposure: 1.0, shadowSoft: 7, ao: { radius: 2.2, intensity: 3.2 },
    grade: { sat: 1.12, contrast: 1.06, lift: [0.0, 0.004, 0.02], gain: [1.03, 1.0, 0.96], warmHi: 0.06, coolLo: 0.08 },
    bloom: { threshold: 1.1, intensity: 0.45 }, godrays: 0.0, sunDisc: 0.0,
  },
  golden: {     // late afternoon, low warm sun, long shadows, light shafts
    sunAz: 250, relAz: 140, sunEl: 12, sunColor: "#ffbe7a", sunI: 4.2,
    skyTop: "#5a86cc", skyMid: "#b9b4c4", skyHor: "#ffd6a0", ground: "#6a5a4c",
    clouds: 0.4, cloudScale: 1.0, cloudLit: "#ffe1bd", cloudShade: "#8c7fa6",
    envI: 0.85, hemiI: 0.0, fog: "#f1c9a2", fogDensity: 0.003,
    exposure: 1.05, shadowSoft: 9, ao: { radius: 2.0, intensity: 3.0 },
    grade: { sat: 1.1, contrast: 1.08, lift: [0.01, 0.0, 0.03], gain: [1.06, 0.99, 0.92], warmHi: 0.12, coolLo: 0.12 },
    bloom: { threshold: 0.85, intensity: 0.7 }, godrays: 0.55, sunDisc: 1.0,
  },
  snow: {       // cold blue ambient, warm lamps, lavender shadows on snow
    sunAz: 210, relAz: 55, sunEl: 18, sunColor: "#ffcf9a", sunI: 5.0,
    skyTop: "#3a5ea8", skyMid: "#7d9bd2", skyHor: "#dfe7f5", ground: "#cfd8ea",
    clouds: 0.25, cloudScale: 1.3, cloudLit: "#f6f4ff", cloudShade: "#8d9ac4",
    envI: 0.9, hemiI: 0.0, fog: "#c9d5ee", fogDensity: 0.0035,
    exposure: 1.12, shadowSoft: 10, ao: { radius: 2.5, intensity: 3.8 },
    grade: { sat: 1.32, contrast: 1.13, lift: [0.01, 0.02, 0.06], gain: [1.07, 1.01, 0.95], warmHi: 0.3, coolLo: 0.11 },
    bloom: { threshold: 0.8, intensity: 0.8 }, godrays: 0.25, sunDisc: 0.0,
  },
  overcast: {
    sunAz: 160, relAz: 30, sunEl: 55, sunColor: "#f2f0ea", sunI: 1.1,
    skyTop: "#7c8ea8", skyMid: "#a9b6c8", skyHor: "#d3d8df", ground: "#6b6e66",
    clouds: 0.95, cloudScale: 0.8, cloudLit: "#e8ebf0", cloudShade: "#8a93a3",
    envI: 1.5, hemiI: 0.0, fog: "#c2c9d3", fogDensity: 0.004,
    exposure: 1.0, shadowSoft: 14, ao: { radius: 2.8, intensity: 4.0 },
    grade: { sat: 1.0, contrast: 1.05, lift: [0.0, 0.0, 0.02], gain: [1.0, 1.0, 1.0], warmHi: 0.02, coolLo: 0.06 },
    bloom: { threshold: 1.0, intensity: 0.3 }, godrays: 0.0, sunDisc: 0.0,
  },
  night: {      // moonlit blue + warm practical lamps (add them with look.addLamp())
    sunAz: 200, relAz: 45, sunEl: 35, sunColor: "#9fb6ff", sunI: 0.55,
    skyTop: "#0b1430", skyMid: "#1d2f5e", skyHor: "#3e5288", ground: "#1b2230",
    clouds: 0.3, cloudScale: 1.2, cloudLit: "#5d6fa0", cloudShade: "#1a2342",
    envI: 0.6, hemiI: 0.0, fog: "#2a3a66", fogDensity: 0.01,
    exposure: 1.25, shadowSoft: 8, ao: { radius: 2.0, intensity: 3.0 },
    grade: { sat: 1.08, contrast: 1.1, lift: [0.0, 0.01, 0.05], gain: [1.0, 1.0, 1.05], warmHi: 0.15, coolLo: 0.2 },
    bloom: { threshold: 0.6, intensity: 1.1 }, godrays: 0.0, sunDisc: 0.0,
  },
  interior: {   // room: big soft window light, bright bounce
    sunAz: 120, relAz: 40, sunEl: 30, sunColor: "#fff0d8", sunI: 3.0,
    skyTop: "#8fb3e0", skyMid: "#c4d8ef", skyHor: "#f2f2ee", ground: "#c9b79c",
    clouds: 0.0, cloudScale: 1.0, cloudLit: "#ffffff", cloudShade: "#cccccc",
    envI: 1.6, hemiI: 0.25, fog: "#f0ece4", fogDensity: 0.0,
    exposure: 1.05, shadowSoft: 12, ao: { radius: 0.9, intensity: 3.0 },
    grade: { sat: 1.08, contrast: 1.04, lift: [0.01, 0.01, 0.02], gain: [1.03, 1.01, 0.97], warmHi: 0.06, coolLo: 0.06 },
    bloom: { threshold: 1.05, intensity: 0.5 }, godrays: 0.0, sunDisc: 0.0,
  },
};

// ------------------------------------------------------------------ sky dome (gradient + sun + fbm clouds)
const SKY_VS = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = normalize((modelMatrix*vec4(position,0.0)).xyz); vec4 p = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); gl_Position = p.xyww; }`;
const SKY_FS = /* glsl */ `
uniform vec3 uTop, uMid, uHor, uGround, uSunDir, uSunCol, uCloudLit, uCloudShade;
uniform float uClouds, uCloudScale, uSunDisc, uTime;
varying vec3 vDir;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float e = d.y;
  vec3 col = e > 0.0 ? mix(uHor, uMid, smoothstep(0.0, 0.22, e)) : mix(uHor, uGround, smoothstep(0.0, -0.08, e));
  col = e > 0.0 ? mix(col, uTop, smoothstep(0.18, 0.85, e)) : col;
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSunCol * (pow(sd, 6.0) * 0.18 + pow(sd, 60.0) * 0.35);          // atmospheric glow around the sun
  col += uSunCol * smoothstep(0.9993, 0.9997, sd) * 6.0 * uSunDisc;         // HDR disc (blooms)
  if (e > 0.01 && uClouds > 0.0) {                                           // stylised puffy cumulus layer
    vec2 uv = d.xz / (e + 0.12) * 1.6 * uCloudScale + vec2(uTime*0.004, 0.0);
    float base = fbm(uv);
    float cov = smoothstep(1.0 - uClouds*0.62, 1.0 - uClouds*0.62 + 0.18, base);
    float lit = clamp(fbm(uv + uSunDir.xz*0.08) - base + 0.55, 0.0, 1.0);  // self-shadow toward the sun
    vec3 cc = mix(uCloudShade, uCloudLit, smoothstep(0.25, 0.75, lit + 0.25*pow(sd, 4.0)));
    float fade = smoothstep(0.01, 0.12, e);
    col = mix(col, cc, cov * fade * 0.96);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class Look {
  /** @param {THREE.WebGLRenderer} renderer  @param {keyof LOOKS | object} preset */
  constructor(renderer, preset = "day") {
    this.renderer = renderer;
    this.root = new THREE.Group(); this.root.name = "look";
    this.p = typeof preset === "string" ? structuredClone(LOOKS[preset]) : structuredClone(preset);

    this.skyU = {
      uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() },
      uGround: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
      uCloudLit: { value: new THREE.Color() }, uCloudShade: { value: new THREE.Color() },
      uClouds: { value: 0.5 }, uCloudScale: { value: 1 }, uSunDisc: { value: 0 }, uTime: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({ uniforms: this.skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), skyMat);
    this.sky.frustumCulled = false; this.sky.renderOrder = -1000; this.sky.scale.setScalar(4000);
    this.sky.userData.noAO = true;
    this.root.add(this.sky);

    // sun = the only shadow caster; frustum follows the camera focus (update()).
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.06;
    this.sun.shadow.blurSamples = 16;
    this.root.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0); this.root.add(this.hemi);

    this.fog = new THREE.FogExp2(0xffffff, 0.004);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(this.sky.geometry, skyMat); envSky.scale.setScalar(100);
    this.envScene.add(envSky);
    this.envRT = null;
    this.apply();
  }

  /** Sun direction (towards the sun). If preset.relAz is set (or a camera was given to update()), azimuth is
   *  CAMERA-RELATIVE like the references: relAz 0 = sun behind the camera (flat front light), +35 = classic
   *  front-3/4 key from screen-right, 90 = side light, 180 = backlight. Freeze the camera per SHOT (not per frame)
   *  or the shadows swim: pass shotCam to update(). */
  sunDir(out = new THREE.Vector3()) {
    let az = this.p.sunAz * D2R;
    if (this.p.relAz !== undefined && this._camYaw !== undefined) az = this._camYaw + Math.PI - this.p.relAz * D2R;
    const el = this.p.sunEl * D2R;
    return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
  }

  /** set / override preset values, e.g. look.apply({ sunEl: 8 }). Marks the env map for re-bake. */
  apply(over = {}) {
    Object.assign(this.p, over);
    const p = this.p, u = this.skyU;
    u.uTop.value.copy(lin(p.skyTop)); u.uMid.value.copy(lin(p.skyMid)); u.uHor.value.copy(lin(p.skyHor));
    u.uGround.value.copy(lin(p.ground)); u.uSunCol.value.copy(lin(p.sunColor));
    u.uCloudLit.value.copy(lin(p.cloudLit)); u.uCloudShade.value.copy(lin(p.cloudShade));
    u.uClouds.value = p.clouds; u.uCloudScale.value = p.cloudScale; u.uSunDisc.value = p.sunDisc;
    this.sunDir(u.uSunDir.value);
    this.sun.color.copy(lin(p.sunColor)); this.sun.intensity = p.sunI;
    this.sun.shadow.radius = p.shadowSoft;
    this.hemi.color.copy(lin(p.skyMid)); this.hemi.groundColor.copy(lin(p.ground)); this.hemi.intensity = p.hemiI;
    this.fog.color.copy(lin(p.fog)); this.fog.density = p.fogDensity;
    this.renderer.toneMappingExposure = p.exposure;
    this.envDirty = true;
    return this;
  }

  bakeEnv() {
    if (this.envRT) this.envRT.dispose();
    const clouds = this.skyU.uClouds.value; this.skyU.uClouds.value = clouds * 0.5; // env: softer, less cloud noise
    this.envRT = this.pmrem.fromScene(this.envScene, 0.04, 0.1, 1000);
    this.skyU.uClouds.value = clouds;
    this.envDirty = false;
    return this.envRT.texture;
  }

  attach(scene) {
    scene.add(this.root);
    scene.fog = this.fog;
    this.scene = scene;
    return this;
  }

  /** per frame: sky follows the camera, shadow frustum fits the focus area. radius = half-size of the shadowed area (m). */
  update(camera, focus, radius = 40, time = 0, shotCam = camera) {
    const fw = shotCam.getWorldDirection(new THREE.Vector3());
    const yaw = Math.atan2(fw.x, fw.z);
    if (this._camYaw === undefined || Math.abs(yaw - this._camYaw) > 1e-4) {   // sun follows the shot camera:
      this._camYaw = yaw; this.sunDir(this.skyU.uSunDir.value);                // only the direction, NO env re-bake
    }
    if (this.envDirty && this.scene) { this.scene.environment = this.bakeEnv(); this.scene.environmentIntensity = this.p.envI; }
    this.sky.position.copy(camera.position);
    this.skyU.uTime.value = time;
    const f = focus ? focus.clone() : camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(radius * 0.6).add(camera.position);
    const d = this.sunDir();
    this.sun.target.position.copy(f);
    this.sun.position.copy(f).addScaledVector(d, radius * 4);
    const sc = this.sun.shadow.camera;
    sc.left = -radius; sc.right = radius; sc.top = radius; sc.bottom = -radius;
    sc.near = 0.5; sc.far = radius * 8; sc.updateProjectionMatrix();
    this.sun.target.updateMatrixWorld();
  }

  /** warm practical light (lantern, window, headlamp) + HDR bulb so bloom catches it */
  addLamp(parent, pos, color = "#ffb45e", intensity = 30, dist = 12, bulb = 0.12) {
    const l = new THREE.PointLight(color, intensity, dist, 2); l.position.copy(pos);
    const m = new THREE.Mesh(new THREE.SphereGeometry(bulb, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(8), toneMapped: false }));
    m.position.copy(pos);
    parent.add(l, m);
    return l;
  }
}

/** renderer defaults for v2 */
export function makeRenderer(opts = {}) {
  const r = new THREE.WebGLRenderer({ antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true, ...opts });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.VSMShadowMap;     // soft blurred shadows (radius = preset.shadowSoft)
  r.toneMapping = THREE.NoToneMapping;        // tone mapping happens in post.js, after AO/bloom
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

/** all v2 surfaces are MeshStandardMaterial so they receive env light + AO */
export function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: o.rough ?? 0.85, metalness: o.metal ?? 0.0, ...(o.extra || {}) });
}
export function shadows(obj, cast = true, receive = true) {
  obj.traverse((o) => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}
