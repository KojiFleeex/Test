// ===== 3D core: "2D characters in 3D worlds" =====
// three.js renderer + bloom, procedural textures, 2D character cards (SVG -> texture, cast shadows),
// shot system with camera moves + 6-frame crossfades, one-word captions at 70% height.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export { THREE };
export const W = 1080, H = 1920;

export const glCanvas = document.getElementById('gl');
export const out = document.getElementById('out').getContext('2d');
export const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;

export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(40, W / H, .01, 400);
const pmrem = new THREE.PMREMGenerator(renderer);
export const envMap = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environment = envMap;
scene.environmentIntensity = 0.25;

const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
export const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, cam));
export const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .55, .55, .82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// display-referred grade: lift/gamma/gain, S-curve contrast, saturation, warm/cool tint, vignette
export const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, contrast: { value: 1.0 }, sat: { value: 1.0 }, gamma: { value: 1.0 }, gain: { value: 1.0 }, lift: { value: 0.0 },
    tint: { value: new THREE.Vector3(1, 1, 1) }, vignette: { value: 0.0 }, aspect: { value: W / H } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float contrast, sat, gamma, gain, lift, vignette, aspect; uniform vec3 tint; varying vec2 vUv;
  void main(){
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    c = c * gain * tint + lift * (1.0 - c);
    c = pow(max(c, 0.0), vec3(gamma));
    vec3 s = c * c * (3.0 - 2.0 * c);            // smoothstep S-curve
    c = mix(c, s, clamp(contrast - 1.0, 0.0, 1.0));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, sat);
    vec2 d = (vUv - 0.5) * vec2(1.0, 1.0 / aspect) * vec2(1.0, aspect * 0.75);
    c *= 1.0 - vignette * smoothstep(0.2, 0.8, length((vUv - 0.5) * vec2(1.0, 1.0)) * 1.25);
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }`,
});
composer.addPass(grade);

// ---------- helpers ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);
export const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const easeOut = k => 1 - Math.pow(1 - k, 3);
export const easeIn = k => k * k * k;
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 16;
  return t;
}
export const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
export function add(mesh, parent = scene, shadow = true) { mesh.castShadow = mesh.receiveShadow = shadow; parent.add(mesh); return mesh; }
export function box(w, h, d, mat, x, y, z, r = .02, parent = scene) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), mat);
  m.position.set(x, y, z); return add(m, parent);
}
export function cyl(rt, rb, h, mat, x, y, z, seg = 24, parent = scene) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); return add(m, parent);
}
export function sphere(r, mat, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), mat); m.position.set(x, y, z); return add(m, parent);
}

// glow sprite texture (for particles / light blobs)
export const glowTex = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// particle system: deterministic (pure function of time)
export function makeParticles(n, { color = '#ffffff', size = .05, additive = true, opacity = 1 } = {}) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
  const p = new THREE.Points(geo, mat); p.frustumCulled = false; scene.add(p);
  p.n = n; p.visible = false;
  // update(fn(i) -> [x,y,z] or null)
  p.update = (fn) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < n; i++) { const v = fn(i); if (v) { a[i * 3] = v[0]; a[i * 3 + 1] = v[1]; a[i * 3 + 2] = v[2]; } else { a[i * 3] = 0; a[i * 3 + 1] = -999; a[i * 3 + 2] = 0; } }
    geo.attributes.position.needsUpdate = true;
  };
  return p;
}

// ---------- 2D character cards ----------
const cardTexCache = {}, cardImg = {};
export const missingCards = new Set();
// S07: decode every look up front, but build the canvas/texture lazily on first use (1000+ looks per episode with
// gait cycles, pose tweens and crowd pumps; eager canvases cost ~2 MB each per render worker)
// LRU: looks unused for ~25k setLook calls (a few seconds of video) are disposed and rebuilt from the decoded image if needed
const texUse = new Map(); let lookTick = 0;
function evictLooks() {
  for (const [k, u] of texUse) if (lookTick - u > 25000) { cardTexCache[k].dispose(); delete cardTexCache[k]; texUse.delete(k); }
}
function texOf(key) {
  if ((++lookTick & 4095) === 0) evictLooks();
  let t = cardTexCache[key]; if (t) { texUse.set(key, lookTick); return t; }
  const img = cardImg[key]; if (!img) return null;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  c.getContext('2d').drawImage(img, 0, 0);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  texUse.set(key, lookTick); return (cardTexCache[key] = t);
}
export async function preloadCards(list, drawFn) {
  // list of [key, svgString]
  await Promise.all(list.map(([key, svg]) => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { cardImg[key] = img; res(); };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  })));
}
// S08 "premium" card light: the 2D cards get a soft lit side / shadow side gradient and a warm rim on the silhouette
// edge that faces the sun (shared uniforms; the episode sets cardLight.dir (screen side of the sun, -1..1) per frame).
export const cardLight = { dir: { value: 1 }, rim: { value: .0 }, shade: { value: .0 }, rimCol: { value: new THREE.Color('#FFE6B0') } };
function cardShader(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { cDir: cardLight.dir, cRim: cardLight.rim, cShade: cardLight.shade, cRimCol: cardLight.rimCol });
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float cDir, cRim, cShade; uniform vec3 cRimCol;\nvoid main() {')
      .replace('#include <map_fragment>', `#include <map_fragment>
      #ifdef USE_MAP
      { float side = (vMapUv.x - .5) * cDir;                       // +: towards the sun
        diffuseColor.rgb *= 1. - cShade * smoothstep(.05, -.45, side);
        float a2 = texture2D(map, vMapUv + vec2(.035 * cDir, .012)).a;
        float rim = diffuseColor.a * (1. - a2) * smoothstep(-.1, .3, side + .25);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb + cRimCol * .55, cRim * rim); }
      #endif`);
  };
}
export function card(height = 1.7, aspect = .5) {
  const geo = new THREE.PlaneGeometry(height * aspect, height); geo.translate(0, height / 2, 0);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .05, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color(1.04, 1.04, 1.04) });
  cardShader(mat);
  const m = new THREE.Mesh(geo, mat);
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: .5 });
  m.castShadow = true; m.receiveShadow = false;
  m.setLook = (key) => { const t = texOf(key); if (!t) { missingCards.add(key); return; } if (mat.map !== t) { mat.map = t; m.customDepthMaterial.map = t; mat.needsUpdate = true; m.customDepthMaterial.needsUpdate = true; } };
  m.tint = (k) => mat.color.setScalar(1.04 * k);
  scene.add(m);
  return m;
}
export function billboard(m) {
  m.lookAt(cam.position.x, m.position.y, cam.position.z);
}

// ---------- project to screen ----------
export function project(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

// ---------- camera helper ----------
export function camAt(pos, look, fov = 40, roll = 0) {
  cam.position.copy(pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look);
}

// ---------- captions (style bible: 1 word, white, thin outline, 70% height, small) ----------
export function buildCaptionChunks(TL) {
  const chunks = [];
  TL.segments.forEach(seg => {
    let cur = [];
    const flush = () => { if (cur.length) chunks.push({ text: cur.map(x => x.w.trim()).join(' '), start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
    seg.words.forEach((w, i) => {
      cur.push(w);
      const core = w.w.replace(/[^A-Za-z0-9']/g, '');
      const next = seg.words[i + 1];
      const len = cur.map(x => x.w.trim()).join(' ').length + (next ? 1 + next.w.trim().length : 0);
      const shortMerge = core.length <= 3 && next && !/[.,?!:;]$/.test(w.w.trim()) && cur.length < 3 && len <= 12;
      if (!shortMerge) flush();
    });
    flush();
  });
  // min display 0.30 s: merge a too-short chunk into the next one if the pair stays short, else start the next one later is not allowed -> pull this one earlier
  for (let i = 0; i < chunks.length - 1; i++) {
    const c = chunks[i], n = chunks[i + 1];
    if (n.start - c.start < .3) {
      const txt = c.text + ' ' + n.text;
      if (txt.length <= 11 && txt.split(' ').length <= 2 && !/[.?!]$/.test(c.text)) { chunks.splice(i, 2, { text: txt, start: c.start, end: n.end }); i--; continue; }
      const prev = chunks[i - 1], pull = Math.min(.32, .3 - (n.start - c.start), prev ? c.start - prev.start - .22 : .32);
      if (pull > 0) c.start -= pull;
    }
  }
  chunks.forEach(c => { c.start = Math.max(0, c.start - .05); });   // lead captions slightly (refs appear on the syllable onset)
  // hold each chunk until the next one starts (refs never blank mid-sentence); cap long pauses
  chunks.forEach((c, i) => { const n = chunks[i + 1]; c.hide = n ? Math.min(n.start, c.end + 1.0) : Math.min(c.end + 0.6, TL.duration ?? 1e9); });
  return chunks;
}
const CAP_DEFS = `<defs><filter id="capShadow" x="-20%" y="-50%" width="140%" height="200%"><feDropShadow dx="3" dy="5" stdDeviation="1" flood-color="#000" flood-opacity="0.85"/></filter></defs>`;
export function captionSVG(chunks, t) {
  const c = chunks.find(c => t >= c.start && t < c.hide);
  if (!c) return '';
  const txt = c.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `${CAP_DEFS}<text x="540" y="${Math.round(H * .717)}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="72" letter-spacing="-2.2" word-spacing="3" fill="#fff" stroke="#000" stroke-width="12" stroke-linejoin="round" paint-order="stroke" filter="url(#capShadow)">${txt}</text>`;
}

// ---------- frame compositor with dissolve ----------
// shots: [{start, fn(T, t), cut}] sorted; fn sets world state + camera for time t.
// Dissolve = refs' measured curve: smootherstep over 13 frames (camrig.dissolveAlpha); 50 % point 0.217 s after start.
export const DISSOLVE_FRAMES = 13;
export const dissolveAlpha = T => { const x = Math.min(1, Math.max(0, T * 30 / DISSOLVE_FRAMES)); return x * x * x * (x * (x * 6 - 15) + 10); };
export let onShot = null;                    // optional hook (page.html): (shot, T, t) => void, called before render
export function setOnShot(f) { onShot = f; }
export function renderShot(shot, t) { shot.fn(t - shot.start, t); composer.render(); }
// Travel transition (shot option travel: seconds): instead of a dissolve the CAMERA flies continuously from the
// outgoing shot's live framing to the incoming one's (smootherstep, small arc); the world state switches in the
// fastest middle third with a short same-camera blend, so props/actors never pop on a still frame.
export let camHook = null;                   // world runCam() calls it after setting the camera (travel override)
const _q = new THREE.Quaternion();
function poseOf(shot, t) { camHook = null; shot.fn(t - shot.start, t); return { p: cam.position.clone(), q: cam.quaternion.clone(), f: cam.fov, up: cam.up.clone() }; }
export function composite(shots, t, overlaySVG, fade = DISSOLVE_FRAMES / 30) {
  let i = shots.findIndex((s, k) => t >= s.start && (k === shots.length - 1 || t < shots[k + 1].start));
  if (i < 0) i = 0;
  let A = null, B = null;
  if (shots[i + 1]?.travel && t >= shots[i + 1].start - shots[i + 1].travel / 2) { A = shots[i]; B = shots[i + 1]; }
  else if (i > 0 && shots[i].travel && t < shots[i].start + shots[i].travel / 2) { A = shots[i - 1]; B = shots[i]; }
  if (A && B._trOK == null) {   // decide once per boundary: travel only if both views look roughly the same way
    const a = poseOf(A, B.start), b = poseOf(B, B.start + .01);
    const fa = new THREE.Vector3(0, 0, -1).applyQuaternion(a.q), fb = new THREE.Vector3(0, 0, -1).applyQuaternion(b.q);
    B._trOK = fa.dot(fb) > .25; B._back = fa.add(fb).normalize().multiplyScalar(-1);
  }
  if (A && !B._trOK) { A = null; }
  if (A) {
    const d = B.travel, u = Math.min(1, Math.max(0, (t - (B.start - d / 2)) / d)), k = u * u * u * (u * (u * 6 - 15) + 10);
    const a = poseOf(A, t), b = poseOf(B, t);
    const arc = (B.travelArc ?? .25) * Math.sin(Math.PI * k) * a.p.distanceTo(b.p) * .35;
    const P = a.p.clone().lerp(b.p, k).addScaledVector(B._back, (B.travelBack ?? 1) * Math.sin(Math.PI * k) * Math.min(1.6, a.p.distanceTo(b.p) * .3)); P.y += arc;
    const Q = _q.copy(a.q).slerp(b.q, k).clone(), F = a.f + (b.f - a.f) * k + (B.travelBreath ?? 6) * Math.sin(Math.PI * k);
    const hook = c => { c.position.copy(P); c.quaternion.copy(Q); c.fov = F; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
    const ab = Math.min(1, Math.max(0, (k - .38) / .24)), alpha = ab * ab * (3 - 2 * ab);
    if (alpha < 1) { camHook = hook; renderShot(A, t); out.globalAlpha = 1; out.drawImage(glCanvas, 0, 0); }
    if (alpha > 0) { camHook = hook; renderShot(B, t); out.globalAlpha = alpha < 1 ? alpha : 1; out.drawImage(glCanvas, 0, 0); out.globalAlpha = 1; }
    camHook = null;
    document.getElementById('ov').innerHTML = overlaySVG; return;
  }
  const cur = shots[i];
  const T = t - cur.start;
  if (i > 0 && T < fade && !cur.cut && !(cur.travel && cur._trOK)) {
    renderShot(shots[i - 1], t); out.globalAlpha = 1; out.drawImage(glCanvas, 0, 0);
    renderShot(cur, t); out.globalAlpha = dissolveAlpha(T); out.drawImage(glCanvas, 0, 0); out.globalAlpha = 1;
  } else { renderShot(cur, t); out.globalAlpha = 1; out.drawImage(glCanvas, 0, 0); }
  document.getElementById('ov').innerHTML = overlaySVG;
}

// ---------- S07 framing check (render3d --framecheck): after renderAt(t), report every character card that is big
// enough to matter but badly framed: head cut by the frame edge, face in the caption band, or hidden behind geometry.
export function frameReport({ minH = .1, capBand = [.66, .77] } = {}) {
  const out = [], rc = new THREE.Raycaster(); cam.updateMatrixWorld();
  const blockers = []; scene.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && !(o.material && o.material.isMeshBasicMaterial && o.material.map && o.material.alphaTest > 0) && !o.userData.noOutline && !(o.material && o.material.transparent)) blockers.push(o); });
  scene.traverseVisible(o => {
    if (!o.isMesh || !o.setLook) return;
    const H = o.hgt || 1.7, w = o.getWorldPosition(new THREE.Vector3()), top = w.clone(); top.y += H * .98; const head = w.clone(); head.y += H * .74;
    const pf = w.clone().project(cam), pt = top.clone().project(cam), ph = head.clone().project(cam);
    if (pf.z > 1 || ph.z > 1) return;
    const sy = y => (1 - y) / 2, sx = x => (x + 1) / 2, hFrac = sy(pf.y) - sy(pt.y);
    if (hFrac < minH) return;
    const hx = sx(ph.x), hy = sy(ph.y), ty = sy(pt.y), issues = [];
    if (hx < -.02 || hx > 1.02 || hy < 0 || hy > 1) { if (sx(pf.x) > 0 && sx(pf.x) < 1 && hFrac > .2) issues.push('HEAD_OUT'); else return; }
    else { if (ty < -.02) issues.push('HEAD_CUT_TOP'); if (hx < .06 || hx > .94) issues.push('HEAD_AT_EDGE'); if (hy > capBand[0] && hy < capBand[1] && hFrac > .16) issues.push('FACE_IN_CAPTIONS'); }
    const dir = head.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position, dir.normalize()); rc.far = dist - .25;
    const hit = rc.intersectObjects(blockers, false)[0]; if (hit && hFrac > .14) issues.push('HIDDEN_BY:' + (hit.object.name || hit.object.parent?.name || hit.object.geometry.type));
    if (issues.length) out.push({ card: o.name || o.role, h: +hFrac.toFixed(2), head: [+hx.toFixed(2), +hy.toFixed(2)], issues });
  });
  return out;
}
