// ===== Stylized cheap glass (no transmission pass, no screen-space refraction) =====
// Built for SwiftShader: one ShaderMaterial, a handful of ALU ops per fragment.
// Look: clear centre (background shows through, slightly cyan), fake refraction of a procedural
// "room" (warm sky / horizon, ground colour = what the object rests on, flipped as real lenses do),
// dark refraction band just inside the silhouette (animated-film glass outline), a thin bright fresnel rim,
// crisp HDR window highlights (with mullion cross) that reach the bloom threshold, and a caustic crescent.
//
//   import { makeGlassMaterial, makeGlassDrop, dropGeometry } from '../../engine3d/glass.js';
//   const m = makeGlassMaterial(THREE, { tint: '#BFF4FF', ground: '#A3202A', envMap });
//   const drop = makeGlassDrop(THREE, .045, { ground: '#A3202A', envMap });   // Group; tail points +X
//
// Everything is plain uniforms -> animate with m.uniforms.tint.value.set(...), m.uniforms.opacity.value = ...

const GLSL_VERT = /* glsl */`
#include <common>
#include <fog_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec3 vWP;
varying vec3 vWN;
varying vec3 vObj;
void main() {
  vObj = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  vWN = normalize(mat3(modelMatrix) * normal);
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
  #include <fog_vertex>
}`;

const GLSL_FRAG = /* glsl */`
#include <common>
#include <fog_pars_fragment>
#include <clipping_planes_pars_fragment>
#ifdef USE_GLASS_ENV
  uniform sampler2D envMap;
  #include <cube_uv_reflection_fragment>
#endif
uniform vec3 tint, sky, horizon, ground, edgeColor, rimColor, causticColor;
uniform vec3 keyDir, keyColor, kickDir, kickColor;   // view-space (camera relative) unless GLASS_WORLD_LIGHTS
uniform float ior, opacity, alphaCenter, edgeDark, rimIntensity, specIntensity, windowSize, causticIntensity, envMix, reflectivity, absorb;
varying vec3 vWP;
varying vec3 vWN;
varying vec3 vObj;

vec3 toWorld(vec3 d) {
#ifdef GLASS_WORLD_LIGHTS
  return normalize(d);
#else
  return normalize((vec4(d, 0.0) * viewMatrix).xyz);   // transpose(view) * d  == view -> world
#endif
}

// a softbox / window: rectangle around direction L, with a mullion cross; AA'd with fwidth-free fixed softness
float windowMask(vec3 dir, vec3 L, float size) {
  float c = dot(dir, L);
  if (c <= 0.0) return 0.0;
  vec3 X = normalize(cross(L, abs(L.y) > .95 ? vec3(1., 0., 0.) : vec3(0., 1., 0.)));
  vec3 Y = cross(X, L);
  vec2 uv = vec2(dot(dir, X), dot(dir, Y)) / c / size;   // tangent-plane coords, 1 == edge
  float soft = .12;
  float box = (1.0 - smoothstep(.55 - soft, .55, abs(uv.x))) * (1.0 - smoothstep(1.0 - soft, 1.0, abs(uv.y)));
  float bars = smoothstep(.035, .075, abs(uv.x)) * smoothstep(.035, .075, abs(uv.y + .15));
  float core = 1.0 - smoothstep(0.0, .5, length(uv * vec2(1.4, 1.0)));     // hot centre
  return box * mix(bars, 1.0, .25) + core * .6;
}

vec3 room(vec3 d, vec3 Lk, vec3 Lb) {
  float y = d.y;
  vec3 c = mix(horizon, sky, smoothstep(.0, .7, y));
  c = mix(c, ground, smoothstep(-.02, -.3, y));
#ifdef USE_GLASS_ENV
  vec3 e = textureCubeUV(envMap, d, .15).rgb;
  c = mix(c, c * .5 + e * .6, envMix);
#endif
  return c;
}

void main() {
  #include <clipping_planes_fragment>
  vec3 N = normalize(vWN);
  vec3 V = normalize(cameraPosition - vWP);
  if (dot(N, V) < 0.0) N = -N;   // works for Front/Back/Double side (three flips winding for BackSide)
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float f = 1.0 - ndv;
  vec3 Lk = toWorld(keyDir), Lb = toWorld(kickDir);

  // ---- fake refraction: bend view ray in, then "exit" bent again (double the bend), sample the room
  vec3 Ti = refract(-V, N, 1.0 / ior);
  vec3 Tr = normalize(-V + (Ti + V) * 2.6);
  vec3 refr = room(Tr, Lk, Lb) * tint;
  // refracted windows appear inverted & small inside the body (caustic-like glints)
  refr += keyColor * windowMask(Tr, -reflect(Lk, vec3(0., 1., 0.)), windowSize * 1.6) * .35 * tint;

  // ---- reflection
  vec3 R = reflect(-V, N);
  float fres = reflectivity + (1.0 - reflectivity) * pow(f, 4.0);
  vec3 refl = room(R, Lk, Lb);

  vec3 col = refr * (1.0 - absorb * f);
  // dark refraction band inside the silhouette (total internal reflection look / ink line)
  float band = smoothstep(.22, .62, f) * (1.0 - smoothstep(.9, .985, f)) * mix(.7, 1.0, smoothstep(.4, -.6, N.y));
  col = mix(col, edgeColor, band * edgeDark);
  col += refl * fres * .45 * (1.0 - band * edgeDark * .8);

  // ---- crisp highlights (HDR so bloom picks them up)
  float spec = windowMask(R, Lk, windowSize) * specIntensity;
  float spec2 = windowMask(R, Lb, windowSize * .7) * specIntensity * .6;
  vec3 hl = keyColor * spec + kickColor * spec2;
  // ---- thin bright rim right on the silhouette
  float rim = smoothstep(.9, .985, f) * (.55 + .45 * clamp(dot(N, Lb) * .5 + .5 + dot(N, Lk) * .5, 0.0, 1.0));
  hl += rimColor * rim * rimIntensity;
  // ---- caustic crescent: light focused onto the far inner wall (side facing away from key light)
  float x = dot(N, -Lk);
  float cres = smoothstep(.5, .62, x) * (1.0 - smoothstep(.62, .74, x)) * smoothstep(.25, .6, ndv);
  hl += causticColor * cres * causticIntensity;
  col += hl;

  float a = mix(alphaCenter, 1.0, smoothstep(.12, .8, f));
  a = max(a, clamp(dot(hl, vec3(.3333)), 0.0, 1.0));
  gl_FragColor = vec4(col, a * opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const col = (THREE, c) => new THREE.Color(c);

/**
 * makeGlassMaterial(THREE, opts) -> THREE.ShaderMaterial
 * opts (all optional):
 *  tint         '#BDF1FF'  colour multiplied into everything seen through the glass (slight cyan)
 *  sky/horizon  warm room colours reflected/refracted (defaults suit the warm stone hall)
 *  ground       colour below the object (cushion red, bench wood...) -> appears refracted in the body
 *  edgeColor    '#0E2A33'  colour of the dark inner outline band;   edgeDark 0..1 (.85)
 *  rimColor     '#EFFFFF'  thin silhouette rim;   rimIntensity (1.6)
 *  keyDir       [-.55,.75,.6] key light direction (towards the light). View/camera space by default, so
 *               highlights are always visible; pass worldLights:true to use world space.
 *  keyColor     '#FFF4E0' * specIntensity (3.0) — highlights go >1 so bloom catches them a bit
 *  kickDir/kickColor  second, smaller highlight (back-right)
 *  windowSize   .34  size of the reflected window highlight (bigger = larger highlight)
 *  caustic      '#FFF0C8', causticIntensity 1.4
 *  alphaCenter  .16  how much the face-on centre hides the background (lower = clearer)
 *  opacity      1    global fade
 *  ior 1.5, reflectivity .06, absorb .35 (darkening towards edges of the body colour)
 *  envMap       optional PMREM texture (scene env); envMix .12 blends it into the procedural room
 *  side         THREE.FrontSide
 */
export function makeGlassMaterial(THREE, o = {}) {
  const v3 = (a, d) => new THREE.Vector3(...(a || d)).normalize();
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    tint: { value: col(THREE, o.tint ?? '#BDF1FF') },
    sky: { value: col(THREE, o.sky ?? '#FFF1DA') },
    horizon: { value: col(THREE, o.horizon ?? '#B98A5A') },
    ground: { value: col(THREE, o.ground ?? '#5A3A26') },
    edgeColor: { value: col(THREE, o.edgeColor ?? '#08222B') },
    rimColor: { value: col(THREE, o.rimColor ?? '#EFFFFF') },
    causticColor: { value: col(THREE, o.caustic ?? '#FFF0C8') },
    keyDir: { value: v3(o.keyDir, [-.55, .75, .6]) },
    keyColor: { value: col(THREE, o.keyColor ?? '#FFF4E0') },
    kickDir: { value: v3(o.kickDir, [.85, .35, -.15]) },
    kickColor: { value: col(THREE, o.kickColor ?? '#DDF6FF') },
    ior: { value: o.ior ?? 1.5 },
    opacity: { value: o.opacity ?? 1 },
    alphaCenter: { value: o.alphaCenter ?? .16 },
    edgeDark: { value: o.edgeDark ?? .85 },
    rimIntensity: { value: o.rimIntensity ?? 1.6 },
    specIntensity: { value: o.specIntensity ?? 3.0 },
    windowSize: { value: o.windowSize ?? .34 },
    causticIntensity: { value: o.causticIntensity ?? 1.4 },
    envMix: { value: o.envMix ?? .12 },
    reflectivity: { value: o.reflectivity ?? .06 },
    absorb: { value: o.absorb ?? .35 },
    envMap: { value: null },
  }]);
  const defines = {};
  if (o.worldLights) defines.GLASS_WORLD_LIGHTS = '';
  if (o.envMap && o.envMap.image && o.envMap.image.height) {
    // same numbers WebGLPrograms derives for a PMREM (cube-uv) texture
    const h = o.envMap.image.height, maxMip = Math.log2(h) - 2;
    Object.assign(defines, { USE_GLASS_ENV: '', ENVMAP_TYPE_CUBE_UV: '', CUBEUV_TEXEL_WIDTH: (1 / (3 * Math.max(Math.pow(2, maxMip), 7 * 16))).toFixed(8),
      CUBEUV_TEXEL_HEIGHT: (1 / h).toFixed(8), CUBEUV_MAX_MIP: maxMip.toFixed(1) });
    uniforms.envMap.value = o.envMap;
  }
  const m = new THREE.ShaderMaterial({
    uniforms, defines, vertexShader: GLSL_VERT, fragmentShader: GLSL_FRAG,
    transparent: true, depthWrite: false, fog: o.fog ?? true, side: o.side ?? THREE.FrontSide, clipping: true,
  });
  m.isGlass = true;
  // convenience aliases so code written for MeshPhysicalMaterial (m.color.set / m.opacity = x) keeps working
  Object.defineProperty(m, 'color', { get: () => m.uniforms.tint.value });
  delete m.opacity; Object.defineProperty(m, 'opacity', { get: () => m.uniforms.opacity.value, set: v => { m.uniforms.opacity.value = v; }, configurable: true });
  return m;
}

/** Same profile as world.js dropGeo: bulb radius r, tail ~4.2r long along +Y (lathe). */
export function dropGeometry(THREE, r = 1, radial = 48) {
  const pts = [], L = (a, b, k) => a + (b - a) * k;
  for (let a = -90; a <= 55; a += 5) { const t = a * Math.PI / 180; pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r)); }
  const x0 = Math.cos(55 * Math.PI / 180) * r, y0 = Math.sin(55 * Math.PI / 180) * r;
  for (let i = 1; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector2(L(x0, r * .025, Math.pow(k, .45)), y0 + k * r * 4.2)); }
  pts.push(new THREE.Vector2(0, y0 + r * 4.25));
  return new THREE.LatheGeometry(pts, radial);
}

// soft contact shadow + focused caustic spot on the surface below (premultiplied blend: one quad)
function makeContact(THREE, r, o) {
  const m = new THREE.ShaderMaterial({
    uniforms: { lightDir: { value: new THREE.Vector3(...(o.contactLight || [.6, 1, .5])).normalize() }, r: { value: r },
      shadow: { value: o.shadowStrength ?? .45 }, caustic: { value: o.causticSpot ?? 2.2 }, ccol: { value: col(THREE, o.causticSpotColor ?? '#FFF2C2') }, opacity: { value: 1 } },
    vertexShader: 'varying vec3 vWP; varying vec3 vC; void main(){ vec4 w = modelMatrix*vec4(position,1.); vWP=w.xyz; vC=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 lightDir, ccol; uniform float r, shadow, caustic, opacity; varying vec3 vWP; varying vec3 vC;
      void main(){
        vec2 L = normalize(lightDir.xz + 1e-4) * (length(lightDir.xz) / max(lightDir.y, .2));
        vec2 p = (vWP.xz - vC.xz) / r;
        vec2 sc = -L * .55;                                   // shadow falls away from light
        float sh = exp(-dot(p - sc, p - sc) * 1.1) * shadow;  // soft dark pool
        vec2 cc = -L * .75;                                   // caustic focus sits inside the shadow, far side
        float cs = exp(-dot(p - cc, p - cc) * 9.0) * caustic + exp(-dot(p - cc, p - cc) * 2.5) * caustic * .25;
        gl_FragColor = vec4(ccol * cs * opacity, sh * opacity);
      }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: true,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(r * 7, r * 7), m);
  q.rotation.x = -Math.PI / 2; q.position.y = -r + r * .01; q.renderOrder = 1;
  return q;
}

/**
 * makeGlassDrop(THREE, r, opts) -> THREE.Group  (bulb centred at origin, tail along +X — same as world.js makeDrop)
 *  .body      front-face glass mesh (renderOrder 3)
 *  .inner     back-face glass mesh (inner wall, dimmer; renderOrder 2) — gives depth & second rim
 *  .contact   shadow/caustic quad under the bulb (only meaningful when resting upright; hide when flying)
 *  .material / .innerMaterial  the ShaderMaterials (uniforms are live)
 *  .setOpacity(k)  fade everything
 * opts: everything makeGlassMaterial takes, plus
 *   contact (true), contactLight [x,y,z] world dir to the light for shadow/caustic offset,
 *   shadowStrength .45, causticSpot 2.2, inner (true), geometry (custom geometry, lathe along +Y)
 */
export function makeGlassDrop(THREE, r = .045, o = {}) {
  const g = new THREE.Group();
  const geo = o.geometry || dropGeometry(THREE, r);
  const mat = makeGlassMaterial(THREE, o);
  const body = new THREE.Mesh(geo, mat); body.rotation.z = -Math.PI / 2; body.renderOrder = 3;
  g.add(body); g.body = body; g.material = mat;
  if (o.inner !== false) {
    const im = makeGlassMaterial(THREE, { ...o, side: THREE.BackSide, alphaCenter: (o.alphaCenter ?? .16) * .25, edgeDark: .5, envMix: 0, reflectivity: 0,
      rimIntensity: (o.rimIntensity ?? 1.6) * .35, specIntensity: (o.specIntensity ?? 3) * .45, causticIntensity: (o.causticIntensity ?? .9) * 1.2 });
    const inner = new THREE.Mesh(geo, im); inner.rotation.z = -Math.PI / 2; inner.renderOrder = 2;
    g.add(inner); g.inner = inner; g.innerMaterial = im;
  }
  body.castShadow = false; body.receiveShadow = false;
  if (o.contact !== false) { g.contact = makeContact(THREE, r, o); g.add(g.contact); }
  g.setOpacity = k => { mat.uniforms.opacity.value = k; if (g.innerMaterial) g.innerMaterial.uniforms.opacity.value = k; if (g.contact) g.contact.material.uniforms.opacity.value = k; };
  return g;
}
