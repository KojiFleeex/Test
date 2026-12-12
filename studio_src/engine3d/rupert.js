// ===== Prince Rupert's drop: realistic-but-stylized geometry, x-ray, crack front, disintegration, molten drip =====
// Everything is a pure function of the time/params you pass in (deterministic, seeded PRNG, no Math.random),
// and cheap for SwiftShader: 1 ShaderMaterial per effect, particles animated in the vertex shader.
//
// Real proportions (see report): head 5-15 mm diameter (typ. ~10 mm), tail 0.5-3 mm thick at the neck thinning to a
// hair, whole drop ~5-10 cm long. Our scale unit is metres (characters are 1.7 m), so a real drop is r = .005.
//
//   import * as R from '../../engine3d/rupert.js';
//   const geo  = R.rupertGeometry(THREE, .009);                        // bulb r=9 mm (hero-scaled ~1.8x), tail ~9r, curved
//   const drop = R.makeRupertDrop(THREE, .009, { envMap, ground: '#A3202A' }); // glass + frost + powder + shards + puff
//   drop.explode(tc)      // tc = story seconds since the tail snapped (<0 = intact). Crack front tail->head, then powder.
//   const xr   = R.makeStressDrop(THREE, 2);                           // photoelastic "x-ray" (rainbow fringes)
//   xr.set({ stress: 0..1, heat: 0..1, crack: 0..1 })
//   const drip = R.makeMoltenDrip(THREE, { r: .009, fall: .45 });       // glowing gob on a rod -> neck -> snap -> water
//   drip.update(t)        // t = seconds since the shot's drip start; drip.tWater = when it hits the water
// All drop objects: bulb centred at the group origin, tail along +X (same convention as glass.js makeGlassDrop).

// ---------------------------------------------------------------- helpers
export function rng(seed = 1) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = x => Math.max(0, Math.min(1, x));

const GLSL_COMMON = /* glsl */`
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
// glowing-glass colour, k: 0 cold .. 1 fresh from the furnace (~1100 C, orange-yellow). HDR (>1) so bloom catches it.
vec3 blackbody(float k){ k = clamp(k, 0., 1.2);
  vec3 c = vec3(smoothstep(.05, .45, k), smoothstep(.3, 1., k) * .72, smoothstep(.75, 1.15, k) * .38);
  return c * mix(.15, 3.2, k * k); }
`;

// ---------------------------------------------------------------- geometry
/**
 * Profile of a real drop (lathe along +Y, bulb centre at y=0). Returns {pts:[Vector2], yMin, yMax}.
 *  r         bulb radius
 *  tail      tail length in bulb radii (real drops: 6-15; default 9)
 *  tip       radius of the tail tip / r (default .03 -> hair-thin)
 *  neck      neck radius just behind the bulb / r (default .32)
 *  elong     bulb elongation towards the tail (1 = sphere, default 1.18: a slight teardrop)
 */
export function rupertProfile(THREE, r = .009, o = {}) {
  const tail = o.tail ?? 9, tip = o.tip ?? .03, neck = o.neck ?? .32, elong = o.elong ?? 1.18;
  const pts = [];
  for (let a = -90; a <= 40; a += 5) { const t = a * Math.PI / 180; pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r * (a > 0 ? elong : 1))); }
  const x0 = pts[pts.length - 1].x, y0 = pts[pts.length - 1].y;
  // shoulder: bulb -> neck (smooth, short); then long tail thinning ~exponentially to a hair
  const n = 44, L = tail * r, e = Math.exp(-4.5);
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = u * u;                     // denser samples near the neck
    const sh = 1 - sm(0, .09, k);                   // shoulder blend
    const thin = (Math.exp(-4.5 * k) - e) / (1 - e);
    const rad = r * (tip + (neck - tip) * thin) * (1 - sh) + x0 * sh;
    pts.push(new THREE.Vector2(Math.max(r * tip, rad), y0 + k * L));
  }
  pts.push(new THREE.Vector2(0, y0 + L + r * tip));
  return { pts, yMin: -r, yMax: y0 + L + r * tip, y0 };
}

/**
 * LatheGeometry (+Y) with attributes aS (0 at bulb bottom .. 1 at tail tip, linear in y) and aRad (local radius / r),
 * plus a gentle bend/curl of the tail (real tails are rarely straight).
 *  bend   tail tip sideways offset in tail lengths (default .12), curl (default .35: extra hook near the tip)
 */
export function rupertGeometry(THREE, r = .009, o = {}) {
  const { pts, yMin, yMax, y0 } = rupertProfile(THREE, r, o);
  const seg = o.radial ?? 40;
  const g = new THREE.LatheGeometry(pts, seg);
  const np = pts.length, nv = g.attributes.position.count;
  const aS = new Float32Array(nv), aRad = new Float32Array(nv);
  const pos = g.attributes.position.array, nor = g.attributes.normal.array;
  const L = yMax - y0;
  const bend = o.bend ?? .12, curl = o.curl ?? .35;
  const off = y => { const k = Math.max(0, (y - y0) / L); return L * (bend * k * k + curl * .08 * Math.pow(k, 6)); };
  for (let v = 0; v < nv; v++) {
    const j = v % np; aS[v] = (pts[j].y - yMin) / (yMax - yMin); aRad[v] = pts[j].x / r;
    const y = pos[v * 3 + 1];
    if (y > y0 && (bend || curl)) {
      const d = off(y), sl = (off(y + 1e-4) - off(y - 1e-4)) / 2e-4, th = -Math.atan(sl);
      pos[v * 3] += d;
      const nx = nor[v * 3], ny = nor[v * 3 + 1];
      nor[v * 3] = nx * Math.cos(th) - ny * Math.sin(th); nor[v * 3 + 1] = nx * Math.sin(th) + ny * Math.cos(th);
    }
  }
  g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  g.setAttribute('aRad', new THREE.BufferAttribute(aRad, 1));
  g.computeBoundingSphere();
  g.userData = { r, yMin, yMax, pts, offset: off, y0 };
  return g;
}

// sample a point inside the drop volume (lathe space). weightHead: fraction of samples in the bulb.
function sampleVolume(gd, rand, weightHead = .7) {
  const { r, yMin, yMax, pts, offset } = gd;
  let y;
  if (rand() < weightHead) y = yMin + rand() * r * 2.1; else y = r + rand() * (yMax - r - yMin * 0) * .98;
  y = Math.min(y, yMax - 1e-5);
  // radius at y (linear search, profile is monotone in y)
  let R = 0; for (let j = 1; j < pts.length; j++) if (pts[j].y >= y) { const a = pts[j - 1], b = pts[j]; R = a.x + (b.x - a.x) * ((y - a.y) / Math.max(1e-9, b.y - a.y)); break; }
  const rho = R * Math.sqrt(rand()), ph = rand() * Math.PI * 2;
  return { x: Math.cos(ph) * rho + (y > gd.y0 ? offset(y) : 0), y, z: Math.sin(ph) * rho, s: (y - yMin) / (yMax - yMin), ph };
}

// ---------------------------------------------------------------- crack / frost material
const FROST_VERT = /* glsl */`
#include <common>
#include <clipping_planes_pars_vertex>
attribute float aS; attribute float aRad;
uniform float inflate;
varying float vS; varying vec3 vL; varying vec3 vWN; varying vec3 vWP;
void main(){
  vS = aS; vL = position;
  vec3 p = position + normal * inflate * (0.4 + aRad);
  vec4 wp = modelMatrix * vec4(p, 1.); vWP = wp.xyz; vWN = normalize(mat3(modelMatrix) * normal);
  vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
// front: crack-front position in aS units (1 = tail tip, 0 = bulb bottom). dissolve: aS above which the frosted body has
// crumbled into powder (fragments fade out with a noisy edge). Bright HDR band at the front for bloom.
const FROST_FRAG = /* glsl */`
#include <common>
#include <clipping_planes_pars_fragment>
${GLSL_COMMON}
uniform float front, dissolve, opacity, frontGlow, rScale;
uniform vec3 frostColor, frontColor;
varying float vS; varying vec3 vL; varying vec3 vWN; varying vec3 vWP;
void main(){
  #include <clipping_planes_fragment>
  float w = .018;
  if (vS < front - w) discard;                      // ahead of the crack: still clear glass (drawn by glass mesh)
  float ph = atan(vL.z, vL.x);
  // fibrous radial crack texture: streaks along the axis, branching
  float n1 = vnoise(vec2(ph * 5.0, vS * 70.0)), n2 = vnoise(vec2(ph * 13.0 + 7., vS * 190.0));
  float n = n1 * .65 + n2 * .35;
  float dz = smoothstep(dissolve - .05, dissolve + .05, vS + (n - .5) * .12); // 1 = already crumbled
  if (dz > .5) discard;
  vec3 N = normalize(vWN), V = normalize(cameraPosition - vWP);
  if (dot(N, V) < 0.) N = -N;
  float ndv = clamp(dot(N, V), 0., 1.);
  float lit = .4 + .6 * clamp(dot(N, normalize(vec3(-.4, .8, .5))) * .5 + .5, 0., 1.);
  vec3 c = frostColor * lit * mix(.78, 1.08, n);
  c *= mix(1., .4, smoothstep(.35, .95, 1. - ndv));      // soft dark contour so the white shape still reads
  float lines = smoothstep(.47, .5, n2) * (1. - smoothstep(.5, .53, n2));
  c = mix(c, c * .55, lines * .7);                        // crack lines
  float band = 1. - smoothstep(0., w * 1.6, abs(vS - front));
  c += frontColor * band * frontGlow;                      // racing bright front
  float a = smoothstep(front - w, front + w * .3, vS);
  gl_FragColor = vec4(c, a * opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function makeFrostMaterial(THREE, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { front: { value: 2 }, dissolve: { value: 2 }, opacity: { value: 1 }, frontGlow: { value: o.frontGlow ?? 1.8 }, inflate: { value: o.inflate ?? 0 }, rScale: { value: 1 },
      frostColor: { value: new THREE.Color(o.frostColor ?? '#D3DEE4') }, frontColor: { value: new THREE.Color(o.frontColor ?? '#CFF2FF') } },
    vertexShader: FROST_VERT, fragmentShader: FROST_FRAG, transparent: true, depthWrite: true, clipping: true,
  });
}

// ---------------------------------------------------------------- powder (GPU particles)
const POWDER_VERT = /* glsl */`
${GLSL_COMMON}
attribute vec4 aSeed; attribute float aS0; attribute vec3 aDir;
uniform float tc, crackDur, hold, travel, drag, gravity, size, pxScale, fade, rUnit, glintRate;
uniform vec3 down;
varying float vA; varying float vGlint; varying float vTint;
void main(){
  float tStart = crackDur * (1. - aS0) + hold * (.4 + aSeed.w);
  float dt = tc - tStart;
  vec3 p = position;
  vA = step(0., dt) * fade;
  dt = max(dt, 0.);
  float sp = travel * rUnit * (.25 + 2.2 * aSeed.y * aSeed.y * aSeed.y);
  p += aDir * sp * (1. - exp(-dt * drag));
  p += down * gravity * rUnit * dt * dt * (.4 + .6 * aSeed.x);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float px = size * rUnit * (.35 + 1.3 * aSeed.z) * projectionMatrix[1][1] * pxScale / -mv.z;
  vA *= clamp(px / 1.6, .15, 1.);
  gl_PointSize = max(px, 1.6);
  float fr = floor(tc * glintRate);
  vGlint = step(.86, h11(aSeed.x * 431. + fr * 7.13)) * exp(-dt * .6);
  vTint = aSeed.w;
}`;
const POWDER_FRAG = /* glsl */`
uniform vec3 color, tint2; uniform float opacity;
varying float vA; varying float vGlint; varying float vTint;
void main(){
  vec2 d = gl_PointCoord - .5; float r2 = dot(d, d);
  if (r2 > .25) discard;
  float a = smoothstep(.25, .05, r2) * vA * opacity;
  vec3 c = mix(color, tint2, vTint) * (1. + vGlint * 2.5);
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function makePowder(THREE, gd, o, seed) {
  const n = o.count ?? 3500, rand = rng(seed);
  const P = new Float32Array(n * 3), D = new Float32Array(n * 3), S = new Float32Array(n * 4), S0 = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const q = sampleVolume(gd, rand, o.headWeight ?? .72);
    P.set([q.x, q.y, q.z], i * 3); S0[i] = q.s;
    // mostly radial from the drop axis (fragments are ejected sideways), a bit axial + random
    let dx = Math.cos(q.ph), dz = Math.sin(q.ph), dy = (rand() - .5) * .8;
    if (q.y < gd.r * .9) { const l = Math.hypot(q.x, q.y, q.z) || 1; dx = dx * .5 + q.x / l * .7; dy = dy * .5 + q.y / l * .7; dz = dz * .5 + q.z / l * .7; }
    dx += (rand() - .5) * .6; dz += (rand() - .5) * .6; const l = Math.hypot(dx, dy, dz) || 1;
    D.set([dx / l, dy / l, dz / l], i * 3); S.set([rand(), rand(), rand(), rand()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(S, 4)); geo.setAttribute('aS0', new THREE.BufferAttribute(S0, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { tc: { value: -1 }, crackDur: { value: .3 }, hold: { value: .1 }, travel: { value: o.travel ?? 2.6 }, drag: { value: o.drag ?? 3.2 }, gravity: { value: o.gravity ?? 2.5 },
      size: { value: o.size ?? .055 }, pxScale: { value: (o.height ?? 1920) / 2 }, fade: { value: 1 }, rUnit: { value: gd.r }, glintRate: { value: 24 }, opacity: { value: 1 },
      down: { value: new THREE.Vector3(0, -1, 0) }, color: { value: new THREE.Color(o.color ?? '#F2FAFF') }, tint2: { value: new THREE.Color(o.tint2 ?? '#BFE6FF') } },
    vertexShader: POWDER_VERT, fragmentShader: POWDER_FRAG, transparent: true, depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5;
  return pts;
}

// soft "puff" of glass dust: a few big soft sprites
const PUFF_VERT = /* glsl */`
attribute vec4 aSeed; uniform float t0, tc, rUnit, pxScale, grow; uniform vec3 up;
varying float vA;
void main(){
  float dt = max(tc - t0 - aSeed.w * .05, 0.);
  vec3 p = position + (aSeed.xyz - .5) * rUnit * 3. * (1. - exp(-dt * 3.)) + up * rUnit * dt * .8;
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float s = rUnit * (1.4 + grow * (1. - exp(-dt * 2.2))) * (.6 + .8 * aSeed.y);
  gl_PointSize = s * projectionMatrix[1][1] * pxScale / -mv.z;
  vA = step(t0, tc) * smoothstep(0., .06, dt) * exp(-dt * 1.6);
}`;
const PUFF_FRAG = /* glsl */`
uniform vec3 color; uniform float opacity; varying float vA;
void main(){ vec2 d = gl_PointCoord - .5; float a = exp(-dot(d, d) * 14.) * vA * opacity; gl_FragColor = vec4(color, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function makePuff(THREE, gd, o, seed) {
  const n = 22, rand = rng(seed), P = new Float32Array(n * 3), S = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { P.set([(rand() - .5) * gd.r, (rand() - .3) * gd.r * 1.4, (rand() - .5) * gd.r], i * 3); S.set([rand(), rand(), rand(), rand()], i * 4); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(S, 4));
  const mat = new THREE.ShaderMaterial({ uniforms: { t0: { value: 0 }, tc: { value: -1 }, rUnit: { value: gd.r }, pxScale: { value: (o.height ?? 1920) / 2 }, grow: { value: o.puffGrow ?? 4 },
    up: { value: new THREE.Vector3(0, 1, 0) }, color: { value: new THREE.Color(o.puffColor ?? '#E8F2F6') }, opacity: { value: o.puff ?? .12 } },
    vertexShader: PUFF_VERT, fragmentShader: PUFF_FRAG, transparent: true, depthWrite: false });
  const p = new THREE.Points(geo, mat); p.frustumCulled = false; p.renderOrder = 6; return p;
}

// a few larger glassy chips (mostly from the tail/neck), CPU-instanced
const SHARD_VERT = `varying vec3 vN; varying vec3 vV; void main(){ vec4 wp = modelMatrix * instanceMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vV = cameraPosition - wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const SHARD_FRAG = `uniform vec3 color; uniform float opacity; varying vec3 vN; varying vec3 vV;
void main(){ vec3 N = normalize(vN), V = normalize(vV); float f = 1. - abs(dot(N, V));
  float sp = pow(max(dot(reflect(-V, N), normalize(vec3(-.4,.8,.5))), 0.), 24.) * 3.;
  gl_FragColor = vec4(color * (.55 + .7 * f) + sp, (.55 + .45 * f) * opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function makeShards(THREE, gd, o, seed) {
  const n = o.shards ?? 36, rand = rng(seed);
  const geo = new THREE.TetrahedronGeometry(1); geo.scale(1, .45, .7);
  const mat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color('#DDF3FF') }, opacity: { value: 1 } }, vertexShader: SHARD_VERT, fragmentShader: SHARD_FRAG, transparent: true, depthWrite: false });
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.renderOrder = 5;
  m.data = [...Array(n)].map(() => { const q = sampleVolume(gd, rand, .35); const a = rand() * Math.PI * 2, b = (rand() - .4) * 1.4;
    return { p: new THREE.Vector3(q.x, q.y, q.z), s: q.s, d: new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)), v: 4 + rand() * 9, sz: gd.r * (.06 + .16 * rand() * rand()), spin: new THREE.Vector3(rand(), rand(), rand()).multiplyScalar(14), k: rand() }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), SC = new THREE.Vector3(), P = new THREE.Vector3();
  m.updateAt = (tc, crackDur, down, r) => {
    m.data.forEach((d, i) => {
      const dt = tc - crackDur * (1 - d.s) - .03;
      if (dt < 0) { SC.setScalar(0); M4.compose(d.p, Q.identity(), SC); m.setMatrixAt(i, M4); return; }
      P.copy(d.p).addScaledVector(d.d, d.v * r * (1 - Math.exp(-dt * 2.2))).addScaledVector(down, 6 * r * dt * dt);
      E.set(d.spin.x * dt, d.spin.y * dt, d.spin.z * dt); Q.setFromEuler(E); SC.setScalar(d.sz);
      M4.compose(P, Q, SC); m.setMatrixAt(i, M4);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// ---------------------------------------------------------------- the drop (glass + crack + burst)
/**
 * makeRupertDrop(THREE, r, opts, makeGlassDrop?) -> Group (bulb at origin, tail +X)
 *  opts: anything glass.js makeGlassDrop takes (envMap, ground, contactLight...) + rupertGeometry opts (tail, bend, curl...)
 *        crackDur (.3 story s for the front tail->head), hold (.08 s the white "ghost" holds its shape),
 *        powder: { count 3500, travel 2.6 (in r), drag 3.2, gravity 2.5 (r/s^2), size .055 (r) }, shards 36, puff .12
 *  Pass glass.js' makeGlassDrop as 4th arg to get the glass body (else the drop is frost/powder only).
 *  .explode(tc)  tc = story seconds since the snap; <0 resets to intact. Returns {front, dissolve, headHit}.
 *  .glass (glass group or null), .frost, .powder, .shards, .puff, .geometry, .tTotal (time when the head is reached)
 *  .tailTip() world pos of the tail tip, .tailTipLocal(), .length (bulb centre -> tip), .setDustOpacity(k)
 */
export function makeRupertDrop(THREE, r = .009, o = {}, makeGlassDrop = null) {
  const geo = o.geometry || rupertGeometry(THREE, r, o);
  const gd = geo.userData;
  const g = new THREE.Group(); g.geometry = geo;
  const inner = new THREE.Group(); inner.rotation.z = -Math.PI / 2; g.add(inner);   // lathe +Y -> +X
  const clip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e3);
  if (makeGlassDrop) {
    g.glass = makeGlassDrop(THREE, r, { ...o, geometry: geo });
    g.add(g.glass);
    for (const m of [g.glass.material, g.glass.innerMaterial]) if (m) m.clippingPlanes = [clip];
  }
  g.frost = new THREE.Mesh(geo, makeFrostMaterial(THREE, { inflate: r * .012, ...o })); g.frost.renderOrder = 4; g.frost.visible = false; g.frost.userData.outline = false; inner.add(g.frost); // (ink-outline pass would ignore the shader's discard)
  g.powder = makePowder(THREE, gd, { ...(o.powder || {}), height: o.height }, o.seed ?? 7); g.powder.visible = false; inner.add(g.powder);
  g.puff = makePuff(THREE, gd, o, (o.seed ?? 7) + 1); g.puff.visible = false; inner.add(g.puff);
  g.shards = makeShards(THREE, gd, o, (o.seed ?? 7) + 2); g.shards.visible = false; inner.add(g.shards);
  const crackDur = o.crackDur ?? .3, hold = o.hold ?? .08;
  g.crackDur = crackDur; g.tTotal = crackDur;
  const down = new THREE.Vector3(), q = new THREE.Quaternion(), A = new THREE.Vector3(), Pw = new THREE.Vector3();
  g.explode = (tc) => {
    const on = tc >= 0;
    g.frost.visible = g.powder.visible = g.puff.visible = g.shards.visible = on;
    if (!on) { clip.constant = 1e3; clip.normal.set(1, 0, 0); if (g.glass) g.glass.visible = true; return null; }
    g.updateMatrixWorld(true);
    inner.getWorldQuaternion(q); down.set(0, -1, 0).applyQuaternion(q.invert());
    const front = 1 - tc / crackDur;                                   // aS units
    const dissolve = 1 - Math.max(0, tc - hold) / crackDur - .02;      // crumbles a little behind the front
    const fu = g.frost.material.uniforms; fu.front.value = front; fu.dissolve.value = dissolve;
    fu.frontGlow.value = (o.frontGlow ?? 1.8) * (front > -.02 ? 1 : 0);
    const pu = g.powder.material.uniforms; pu.tc.value = tc; pu.crackDur.value = crackDur; pu.hold.value = hold; pu.down.value.copy(down);
    const fu2 = g.puff.material.uniforms; fu2.tc.value = tc; fu2.t0.value = crackDur * .9; fu2.up.value.copy(down).negate();
    g.shards.updateAt(tc, crackDur, down, r);
    // glass: clip everything that has crumbled (keep head side of the dissolve point)
    const yCut = gd.yMin + Math.max(-.05, dissolve) * (gd.yMax - gd.yMin);
    A.set(0, 1, 0).applyQuaternion(inner.getWorldQuaternion(q)).normalize();   // world tail direction
    Pw.set(0, yCut, 0); inner.localToWorld(Pw);
    clip.setFromNormalAndCoplanarPoint(A.clone().negate(), Pw);
    if (g.glass) g.glass.visible = dissolve > -.04;
    g.frost.visible = dissolve > -.08;              // (outline/override passes ignore discard)
    return { front, dissolve, headHit: tc >= crackDur };
  };
  /** fade powder / puff (e.g. when the dust has settled) */
  g.setDustOpacity = k => { g.powder.material.uniforms.fade.value = k; g.puff.material.uniforms.opacity.value = (o.puff ?? .12) * k; g.shards.material.uniforms.opacity.value = k; };
  /** tail tip in group-local (x along the tail; the tail droops towards -Y by the bend) / world coordinates */
  g.tailTipLocal = () => new THREE.Vector3(gd.yMax, -gd.offset(gd.yMax), 0);
  g.tailTip = () => g.localToWorld(g.tailTipLocal());
  g.length = gd.yMax;                                   // bulb centre -> tail tip along +X
  g.explode(-1);
  return g;
}

// ---------------------------------------------------------------- photoelastic "x-ray"
const STRESS_VERT = /* glsl */`
attribute float aS; attribute float aRad;
varying float vS; varying float vRad; varying vec3 vWN; varying vec3 vWP; varying vec3 vL;
void main(){ vS = aS; vRad = aRad; vL = position;
  vec4 wp = modelMatrix * vec4(position, 1.); vWP = wp.xyz; vWN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
// Integrated photoelasticity of an axisymmetric body: a ray at lateral offset u (0 axis .. 1 silhouette) crosses a chord
// c = sqrt(1-u^2). For the classic parabolic residual stress (compression at the skin, tension in the core) the integrated
// retardation is  ~ (2/3) c (4u^2 - 1): a zero ring at u=.5, max near u~.8, and it scales with the local thickness.
// Colour = crossed-polariser interference (Michel-Levy) over 7 wavelengths -> black, grey, white, yellow, red, purple,
// blue, green, ... pastel at high order. stress=0 -> black body (unstressed glass looks dark between crossed polarisers).
const STRESS_FRAG = /* glsl */`
${GLSL_COMMON}
uniform float stress, heat, fringes, tailBoost, opacity, crack, rimI, glassI, sat;
uniform vec3 rimColor, bodyColor;
varying float vS; varying float vRad; varying vec3 vWN; varying vec3 vWP; varying vec3 vL;
vec3 michelLevy(float N){
  // N in fringe orders at 550 nm
  vec3 c = vec3(0.);
  const float W[7] = float[7](420., 460., 500., 540., 580., 620., 660.);
  // crude CIE-ish weights (r,g,b) for each sample
  const vec3 K[7] = vec3[7](vec3(.32,.0,.9), vec3(.05,.12,1.), vec3(0.,.55,.55), vec3(.15,1.,.05), vec3(.85,.75,0.), vec3(1.,.25,0.), vec3(.55,.05,0.));
  for (int i = 0; i < 7; i++){ float s = sin(3.14159 * N * 550. / W[i]); c += K[i] * s * s; }
  c /= vec3(2.92, 2.72, 2.5);
  float l = dot(c, vec3(.3, .5, .2));
  return max(mix(vec3(l), c, sat), 0.) * 1.15;
}
void main(){
  vec3 N = normalize(vWN), V = normalize(cameraPosition - vWP);
  if (dot(N, V) < 0.) N = -N;
  float ndv = clamp(dot(N, V), 0., 1.);
  float u = sqrt(1. - ndv * ndv);               // lateral offset fraction (side-on view of an axisymmetric body)
  float ch = sqrt(max(0., 1. - u * u));
  float prof = (2. / 3.) * ch * (4. * u * u - 1.);
  float thick = mix(.35, 1., smoothstep(.0, .9, vRad));      // thinner tail -> thinner path ...
  float tailF = 1. + tailBoost * smoothstep(.22, .5, vS);    // ... but quenched harder -> higher stress
  float neck = smoothstep(.18, .3, vS) * (1. - smoothstep(.32, .6, vS));
  float Nf = stress * fringes * (abs(prof) * thick * tailF + neck * .9 * (1. - u * .5) + .04);
  vec3 col = michelLevy(Nf) * smoothstep(0., .05, stress);
  // heat view: interior still glowing while the skin has frozen (heat 1 = all molten, 0 = cold)
  float shell = 1. - heat;                                   // frozen skin thickness grows inward as heat falls
  float core = smoothstep(1. - shell * .9 - .05, 1. - shell * .9 - .35, u) * heat;
  col += blackbody(.3 + .5 * heat) * core * ch * .8;
  col += blackbody(.75) * (1. - smoothstep(0., .25, shell)) * .35;   // fully molten: whole body glows
  // glass silhouette so the drop always reads (thin rim + faint dark-blue body)
  float f = 1. - ndv;
  col += rimColor * smoothstep(.75, .98, f) * rimI;
  col += bodyColor * glassI * (.4 + .6 * f);
  // crack: behind the front the stress is released and the glass is white powder
  float fr = 1. - crack;                                      // front in aS units
  if (crack > 0.){
    float ph = atan(vL.z, vL.x);
    float n = vnoise(vec2(ph * 5., vS * 70.)) * .65 + vnoise(vec2(ph * 13., vS * 190.)) * .35;
    float behind = smoothstep(fr - .01, fr + .01, vS);
    vec3 fro = vec3(.9, .95, 1.) * (.65 + .35 * n) * (.6 + .4 * ndv);
    col = mix(col, fro, behind);
    col += vec3(.8, .95, 1.) * 2.5 * (1. - smoothstep(0., .03, abs(vS - fr)));
  }
  float a = clamp(max(max(col.r, col.g), col.b) * 1.5 + .55, 0., 1.) * opacity;
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/**
 * makeStressDrop(THREE, r, opts) -> Mesh group (tail +X) showing the drop between crossed polarisers.
 *  .set({ stress 0..1 (fringes appear as it cools), heat 0..1 (glowing core / frozen skin), crack 0..1 (front tail->head),
 *         opacity })
 *  opts: fringes (max fringe order, default 3.2), saturation (2.2), tailBoost (1.4), rim '#9FD8FF', body '#0B1A2A', geometry opts
 * Use on a near-black backdrop (crossed polarisers are dark): e.g. scene background '#05080D' + faint blue vignette.
 */
export function makeStressDrop(THREE, r = 2, o = {}) {
  const geo = o.geometry || rupertGeometry(THREE, r, { radial: 64, ...o });
  const mat = new THREE.ShaderMaterial({
    uniforms: { stress: { value: 0 }, heat: { value: 0 }, crack: { value: 0 }, fringes: { value: o.fringes ?? 3.2 }, sat: { value: o.saturation ?? 2.2 }, tailBoost: { value: o.tailBoost ?? 1.4 }, opacity: { value: 1 },
      rimI: { value: o.rimIntensity ?? 1.3 }, glassI: { value: o.glassIntensity ?? .5 }, rimColor: { value: new THREE.Color(o.rim ?? '#9FD8FF') }, bodyColor: { value: new THREE.Color(o.body ?? '#0B1A2A') } },
    vertexShader: STRESS_VERT, fragmentShader: STRESS_FRAG, transparent: true, depthWrite: true, toneMapped: false,
  });
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.rotation.z = -Math.PI / 2; g.add(m);
  g.mesh = m; g.material = mat; g.geometry = geo;
  g.set = (s = {}) => { const u = mat.uniforms; for (const k of ['stress', 'heat', 'crack', 'opacity']) if (s[k] !== undefined) u[k].value = s[k]; };
  return g;
}

// ---------------------------------------------------------------- molten drip into water
const GLOW_VERT = /* glsl */`
attribute float aRad; attribute float aS;
varying float vRad; varying float vS; varying vec3 vWN; varying vec3 vWP;
void main(){ vRad = aRad; vS = aS; vec4 wp = modelMatrix * vec4(position, 1.); vWP = wp.xyz; vWN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
const GLOW_FRAG = /* glsl */`
${GLSL_COMMON}
uniform float temp, cool, opacity, rodTop;
varying float vRad; varying float vS; varying vec3 vWN; varying vec3 vWP;
void main(){
  vec3 N = normalize(vWN), V = normalize(cameraPosition - vWP);
  float ndv = clamp(abs(dot(N, V)), 0., 1.);
  // thin parts (the thread) cool faster -> redder; after quenching the skin goes dark first (edges), core last
  float k = temp * mix(.62, 1., smoothstep(.05, .6, vRad));
  k *= mix(1., smoothstep(.05, .9, ndv), cool);
  k -= cool * .45;
  vec3 c = blackbody(k) * (.75 + .45 * ndv);
  c += vec3(1., .85, .6) * pow(1. - ndv, 3.) * .25 * temp * (1. - cool);   // hot glassy rim
  float a = opacity * clamp(.35 + k * 1.6, 0., 1.);
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const STEAM_VERT = /* glsl */`
attribute vec4 aSeed; uniform float tc, scale, pxScale; varying float vA; varying float vB;
void main(){
  float dt = tc - aSeed.w * .35;
  vA = step(0., dt); dt = max(dt, 0.);
  float rise = (.6 + aSeed.y) * scale * (dt * 1.4 + .4 * (1. - exp(-dt * 6.)));
  vec3 p = position + vec3((aSeed.x - .5) * scale * 1.2 * (1. - exp(-dt * 2.)), rise, (aSeed.z - .5) * scale * 1.2 * (1. - exp(-dt * 2.)));
  p.x += sin(dt * 3. + aSeed.x * 6.) * scale * .1 * dt;
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = scale * (.25 + dt * 1.1) * (.6 + aSeed.z) * projectionMatrix[1][1] * pxScale / -mv.z;
  vA *= smoothstep(0., .08, dt) * exp(-dt * 1.3); vB = aSeed.y;
}`;
const STEAM_FRAG = `uniform vec3 color; uniform float opacity; varying float vA; varying float vB;
void main(){ vec2 d = gl_PointCoord - .5; float a = exp(-dot(d, d) * 12.) * vA * opacity * (.6 + .4 * vB); gl_FragColor = vec4(color, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const BUB_VERT = /* glsl */`
attribute vec4 aSeed; uniform float tc, depth, scale, pxScale; uniform vec3 src; varying float vA;
void main(){
  float t0 = aSeed.w * 1.2; float dt = tc - t0; vA = step(0., dt) * (1. - smoothstep(1.4, 2.2, tc)); dt = max(dt, 0.);
  float y = min(src.y + dt * scale * (2. + 3. * aSeed.y), 0.);           // rise to the surface (y=0)
  vA *= 1. - step(-.0005, y);                                             // pop at the surface
  vec3 p = vec3(src.x + (aSeed.x - .5) * scale * .8 + sin(dt * 9. + aSeed.z * 6.) * scale * .06, y, src.z + (aSeed.z - .5) * scale * .8);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.5, scale * (.04 + .1 * aSeed.y) * projectionMatrix[1][1] * pxScale / -mv.z);
}`;
const BUB_FRAG = `varying float vA; uniform float opacity; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (r > .5) discard;
  float ring = smoothstep(.3, .45, r) * (1. - smoothstep(.45, .5, r)) + smoothstep(.2, 0., length(d - vec2(-.15, .15))) * .8;
  gl_FragColor = vec4(vec3(.92, .98, 1.), ring * vA * opacity); }`;
const RIPPLE_FRAG = `uniform float tc, scale, opacity; varying vec2 vUv;
void main(){ vec2 p = (vUv - .5) * 2.; float d = length(p); float a = 0.;
  for (int i = 0; i < 3; i++){ float t = tc - float(i) * .18; if (t < 0.) continue; float R = .12 + t * .55; a += (1. - smoothstep(0., .035, abs(d - R))) * exp(-t * 1.8); }
  a *= 1. - smoothstep(.85, 1., d);
  gl_FragColor = vec4(vec3(1.), a * opacity * .7); }`;

/**
 * makeMoltenDrip(THREE, opts) -> Group. Origin = tip of the glassmaker's rod; water surface at y = -fall.
 *  opts: r (.009 bulb radius), fall (.45 m tip->water), rodR (r*.6), rodLen (.5), rodTilt (.5 rad),
 *        tSag (1.0 s gob sags & the neck stretches), tSnap (+.05: thread snaps), g (9.8 m/s^2 fall),
 *        tail (final tail length in r, default 9), steam (.035 m puff scale), light (true: adds a PointLight)
 *  .update(t)  t = seconds since this effect started. Returns { phase: 'sag'|'fall'|'water', y, cool }.
 *  .tWater     time the drop hits the water;  .drop (glow mesh)  .rod  .steam  .bubbles  .ripple  .light
 *  After hitting the water the drop sinks ~2 r, the skin darkens first and the glow dies over ~1.6 s (cool 0->1).
 *  The water surface itself is the caller's: make it transparent (opacity ~.5) with depthWrite:false so the glowing
 *  drop and bubbles show through it.  temp (.8) = start temperature (1 = white-hot, .8 = orange-yellow like real gobs).
 */
export function makeMoltenDrip(THREE, o = {}) {
  const r = o.r ?? .009, fall = o.fall ?? .45, tSag = o.tSag ?? 1.0, tSnap = tSag + (o.snapDelay ?? .05), G = o.g ?? 9.8;
  const tailF = o.tail ?? 9, sc = o.steam ?? Math.max(.04, r * 7);
  const g = new THREE.Group();
  // rod (glass rod / pontil end with a glowing gather)
  const rodLen = o.rodLen ?? .5, rodR = o.rodR ?? r * .6;
  const rodGeo = new THREE.CylinderGeometry(rodR, rodR, rodLen, 16, 8); rodGeo.translate(0, rodLen / 2, 0);
  const rodMat = new THREE.ShaderMaterial({ uniforms: { len: { value: rodLen } }, vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vW; void main(){ vY = position.y; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${GLSL_COMMON} uniform float len; varying float vY; varying vec3 vN; varying vec3 vW; void main(){ float k = exp(-vY / (len * .08)); float l = .35 + .65 * clamp(dot(normalize(vN), normalize(vec3(-.4,.8,.5))) * .5 + .5, 0., 1.);
      vec3 c = mix(vec3(.18, .2, .22) * l, blackbody(.8 * k), smoothstep(.05, .5, k)); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const rod = new THREE.Mesh(rodGeo, rodMat); rod.rotation.z = o.rodTilt ?? .5; g.add(rod); g.rod = rod;
  // molten body (geometry rebuilt per frame: ~45 x 24 verts, trivial)
  const glowMat = new THREE.ShaderMaterial({ uniforms: { temp: { value: o.temp ?? .8 }, cool: { value: 0 }, opacity: { value: 1 }, rodTop: { value: 0 } }, vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true });
  const body = new THREE.Mesh(new THREE.BufferGeometry(), glowMat); body.renderOrder = 3; g.add(body); g.drop = body;
  function build(neckLen, attached, elong, sway) {
    // lathe along -Y: bulb centre at (0,0); neck goes UP to +neckLen
    const pts = [];
    const tipR = attached ? rodR * .9 : r * .03;
    for (let a = -90; a <= 40; a += 6) { const t = a * Math.PI / 180; pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r * (a > 0 ? elong : 1))); }
    const x0 = pts[pts.length - 1].x, y0 = pts[pts.length - 1].y, n = 36, e = Math.exp(-4.5);
    for (let i = 1; i <= n; i++) {
      const u = i / n, k = u * u, thin = (Math.exp(-4.5 * k) - e) / (1 - e);
      let rad = r * (.03 + (.34 - .03) * thin);
      const sh = 1 - sm(0, .1, k); rad = rad * (1 - sh) + x0 * sh;
      if (attached) rad = Math.max(rad, tipR * sm(.82, 1, u));              // flares back into the gather on the rod
      pts.push(new THREE.Vector2(Math.max(r * .03, rad), y0 + k * neckLen));
    }
    pts.push(new THREE.Vector2(attached ? tipR : 0, y0 + neckLen + (attached ? 0 : r * .03)));
    const geo = new THREE.LatheGeometry(pts, 24);
    const np = pts.length, nv = geo.attributes.position.count, aR = new Float32Array(nv), aS = new Float32Array(nv), P = geo.attributes.position.array;
    for (let v = 0; v < nv; v++) { const j = v % np; aR[v] = pts[j].x / r; aS[v] = j / (np - 1);
      const y = P[v * 3 + 1]; if (y > y0) { const kk = (y - y0) / Math.max(1e-6, neckLen); P[v * 3] += sway * neckLen * kk * kk; } }
    geo.setAttribute('aRad', new THREE.BufferAttribute(aR, 1)); geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
    body.geometry.dispose(); body.geometry = geo;
  }
  // steam, bubbles, ripple
  const mkSeeds = (n, seed) => { const rand = rng(seed), S = new Float32Array(n * 4); for (let i = 0; i < S.length; i++) S[i] = rand(); return S; };
  const ns = 40, sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ns * 3), 3)); sGeo.setAttribute('aSeed', new THREE.BufferAttribute(mkSeeds(ns, 11), 4));
  const steam = new THREE.Points(sGeo, new THREE.ShaderMaterial({ uniforms: { tc: { value: -1 }, scale: { value: sc }, pxScale: { value: (o.height ?? 1920) / 2 }, color: { value: new THREE.Color('#F4F7F8') }, opacity: { value: o.steamOpacity ?? .5 } },
    vertexShader: STEAM_VERT, fragmentShader: STEAM_FRAG, transparent: true, depthWrite: false }));
  steam.frustumCulled = false; steam.renderOrder = 7; steam.position.y = -fall; g.add(steam); g.steam = steam;
  const nb = 70, bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nb * 3), 3)); bGeo.setAttribute('aSeed', new THREE.BufferAttribute(mkSeeds(nb, 12), 4));
  const bubbles = new THREE.Points(bGeo, new THREE.ShaderMaterial({ uniforms: { tc: { value: -1 }, depth: { value: 0 }, scale: { value: r * 3 }, pxScale: { value: (o.height ?? 1920) / 2 }, src: { value: new THREE.Vector3() }, opacity: { value: .9 } },
    vertexShader: BUB_VERT, fragmentShader: BUB_FRAG, transparent: true, depthWrite: false }));
  bubbles.frustumCulled = false; bubbles.renderOrder = 6; bubbles.position.y = -fall; g.add(bubbles); g.bubbles = bubbles;
  const ripple = new THREE.Mesh(new THREE.PlaneGeometry(sc * 5, sc * 5), new THREE.ShaderMaterial({ uniforms: { tc: { value: -1 }, scale: { value: 1 }, opacity: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RIPPLE_FRAG, transparent: true, depthWrite: false }));
  ripple.rotation.x = -Math.PI / 2; ripple.position.y = -fall + .0015; ripple.renderOrder = 5; g.add(ripple); g.ripple = ripple;
  if (o.light !== false) { g.light = new THREE.PointLight('#FF9A3A', 0, o.lightDist ?? 1.5, 2); g.add(g.light); }
  const L0 = r * 1.2, Lsnap = r * tailF;            // neck length at start / when it snaps
  const y0 = -r * 1.6;                              // bulb centre below the rod tip at start
  const ySnap = -(r * 1.6 + Lsnap * .95);           // bulb centre when the thread snaps (gob sank while stretching)
  const tFall = Math.sqrt(2 * Math.max(0, (fall + ySnap) + r) / G); // until the bulb bottom touches the water
  g.tWater = tSnap + tFall;
  g.update = (t) => {
    const T0 = o.temp ?? .8; let phase, y, neck, attached = true, elong = 1, cool = 0, temp = T0, sway = 0;
    if (t < tSnap) {           // sag: slow at first, then the neck runs away (viscous thinning)
      const k = sm(0, 1, t / tSnap), k2 = Math.pow(Math.min(1, t / tSnap), 2.2);
      neck = L0 + (Lsnap - L0) * k2; y = y0 + (ySnap - y0) * k2; elong = 1 + .25 * k; phase = 'sag';
      sway = .04 * Math.sin(t * 5);
    } else if (t < g.tWater) { // free fall, thread trailing; tail end curls a bit
      const d = t - tSnap; y = ySnap - .5 * G * d * d; neck = Lsnap * .95; attached = false; elong = 1.2 - .1 * sm(0, .15, d); phase = 'fall'; sway = .08 * sm(0, .2, d);
    } else {                   // in water: sinks slowly, glow dies (skin first)
      const d = t - g.tWater; y = -fall - r - r * 2.5 * (1 - Math.exp(-d * 2)); neck = Lsnap * .95; attached = false; elong = 1.1; phase = 'water';
      cool = sm(0, 1.6, d); temp = T0 * (1 - .3 * sm(0, .4, d)); sway = .1;
    }
    build(neck, attached, elong, sway);
    body.position.set(0, y, 0); body.visible = cool < .999;
    glowMat.uniforms.temp.value = temp; glowMat.uniforms.cool.value = cool; glowMat.uniforms.opacity.value = 1 - sm(.75, 1, cool);
    // after the snap the stub of thread left on the rod: hidden (it is tiny)
    const tw = t - g.tWater;
    steam.material.uniforms.tc.value = tw; steam.visible = tw >= 0;
    bubbles.material.uniforms.tc.value = tw; bubbles.material.uniforms.src.value.set(0, -r * 2.5, 0); bubbles.visible = tw >= 0;
    ripple.material.uniforms.tc.value = tw; ripple.visible = tw >= 0;
    if (g.light) { g.light.position.set(0, y, 0); g.light.intensity = (o.lightIntensity ?? 1.2) * (1 - cool) * (phase === 'water' ? .5 : 1); }
    return { phase, y, cool, neck };
  };
  g.update(0);
  return g;
}
