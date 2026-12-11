// ===== vfx.js: deterministic stylized VFX for engine3d (pure functions of time t) =====
// Style target (measured on the 5 reference shorts): cartoon FX = flat 2-tone fills + dark ink outline
// (smoke puffs, fireballs, steam, sweat, splash crowns, emphasis marks); "energy" FX = additive glow
// with no outline (sparks, flashes, glints, embers, crack glow). Typical lifetimes @30fps:
// flash 2-4 frames, sparks 0.25-0.5 s, dust puffs 0.6-0.9 s, emphasis lines 0.4-0.5 s,
// head steam loops while the emotion lasts (~2 s), smoke columns linger 2-3 s.
//
// Usage (world.js):
//   import * as VFX from '../../engine3d/vfx.js';
//   VFX.init(scene, cam);                             // once, after core import (cam: billboards face it)
//   const hit = VFX.impactBurst(tHit, V(0,1.1,-3), { group: 'hook' });
//   ... in every shot fn (after reset + camera):  VFX.update(t, 'hook');   // or VFX.update(t) for all groups
//   const s = VFX.screenShake(t, [tHit]); const z = VFX.zoomPunch(t, tHit); VFX.applyCam(cam, s, z);
// Every effect object also has .update(t) / .hide(); effects hide themselves outside their time window.
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

// ---------------- utils ----------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, d) => clamp((t - a) / d);
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeOutBack = (k, s = 1.9) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rnd = (seed) => { let i = 0; return () => hash(seed * 7.13 + (i++) * 1.618); };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = c => (c && c.isColor) ? c.clone() : new THREE.Color(c);
let SCENE = null, CAM = null; let SEED = 1;
const REG = [];
const RES = new THREE.Vector2(1080, 1920);
export function init(scene, cam = null, { width = 1080, height = 1920 } = {}) { SCENE = scene; CAM = cam; RES.set(width, height); OVERLAY = null; }
function root() { if (!SCENE) throw new Error('VFX.init(scene) first'); return SCENE; }
const noOutline = o => { o.userData.outline = false; o.userData.noOutline = true; o.frustumCulled = false; return o; };
function register(fx, opts) { fx.group = opts.group || null; fx.clock = opts.clock || (t => t); REG.push(fx); return fx; }
/** update all registered effects (optionally only `group`, others are hidden) */
export function update(t, group) { for (const f of REG) { if (group && f.group && f.group !== group) f.hide(); else f.update(t); } if (OVERLAY) OVERLAY.commit(); }
export function hideAll() { for (const f of REG) f.hide(); if (OVERLAY) { OVERLAY.clear(); OVERLAY.commit(); } }

// ---------------- canvas textures (cached) ----------------
const TEX = {};
function ctex(key, w, h, draw) {
  if (TEX[key]) return TEX[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (TEX[key] = t);
}
const PUFF_LAYOUTS = [
  [[0, .08, .30], [-.2, .12, .22], [.2, .1, .23], [-.08, -.14, .24], [.14, -.15, .2], [-.28, -.02, .16], [.29, -.04, .15]],
  [[0, 0, .33], [-.24, .1, .2], [.22, .14, .2], [.05, -.22, .2], [-.18, -.18, .17], [.28, -.1, .15]],
  [[-.05, .05, .29], [.18, .06, .26], [-.25, .14, .19], [0, -.2, .22], [.24, -.18, .15], [-.27, -.12, .14]],
];
/** cartoon puff: union of circles, ink outline, 2-tone shade + highlight */
export function puffTex({ fill = '#FFFFFF', shade = '#B9C2D6', ink = '#2A2433', hi = null, inkW = .035, variant = 0 } = {}) {
  return ctex(`puff|${fill}|${shade}|${ink}|${hi}|${inkW}|${variant}`, 256, 256, (g, w) => {
    const L = PUFF_LAYOUTS[variant % PUFF_LAYOUTS.length]; const S = w * .92;
    const circ = (x, y, r) => { g.beginPath(); g.arc(w / 2 + x * S, w / 2 + y * S, Math.max(1, r * S), 0, Math.PI * 2); g.fill(); };
    if (ink) { g.fillStyle = ink; for (const [x, y, r] of L) circ(x, y, r + inkW); }
    g.fillStyle = shade; for (const [x, y, r] of L) circ(x, y, r);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = fill; for (const [x, y, r] of L) circ(x - r * .22, y - r * .3, r * .86);
    if (hi) { g.fillStyle = hi; for (const [x, y, r] of L.slice(0, 3)) circ(x - r * .35, y - r * .42, r * .38); }
    g.globalCompositeOperation = 'source-over';
  });
}
const flashTex = () => ctex('flash', 256, 256, (g, w) => {
  const c = w / 2;
  const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,250,220,.95)'); gr.addColorStop(.45, 'rgba(255,220,140,.35)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.fillStyle = 'rgba(255,255,240,0.95)';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, L = (i % 2 ? .62 : .98) * c, b = .07; g.beginPath(); g.moveTo(c + Math.cos(a) * L, c + Math.sin(a) * L); g.lineTo(c + Math.cos(a + b) * c * .16, c + Math.sin(a + b) * c * .16); g.lineTo(c + Math.cos(a - b) * c * .16, c + Math.sin(a - b) * c * .16); g.fill(); }
});
const glowTex = () => ctex('glow', 128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
const ringTex = () => ctex('ring', 256, 256, (g, w) => {
  const c = w / 2; const gr = g.createRadialGradient(c, c, c * .62, c, c, c);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.45, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
/** radial "shock" lines around a centre (white strokes with ink outline), several jitter variants */
const shockTex = (v, ink = '#1A1A22') => ctex(`shock|${v}|${ink}`, 512, 512, (g, w) => {
  const c = w / 2, R = rnd(40 + v * 13); g.lineCap = 'round';
  const lines = []; for (let i = 0; i < 14; i++) { const a = (i + R() * .6) / 14 * Math.PI * 2; if (R() < .18) continue; const r0 = c * (.56 + R() * .12), r1 = c * (.8 + R() * .16); lines.push([a, r0, r1, 7 + R() * 7]); }
  for (const pass of [0, 1]) for (const [a, r0, r1, lw] of lines) {
    g.strokeStyle = pass ? '#FFFFFF' : ink; g.lineWidth = pass ? lw : lw + 9;
    g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
  }
});
function inkText(g, w, h, txt, fill, ink, size) {
  g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = size * .16; g.strokeText(txt, w / 2, h / 2 + size * .05);
  g.fillStyle = fill; g.fillText(txt, w / 2, h / 2 + size * .05);
}
const ICON = {
  sweat: (g, w) => { // blue drop, point up
    g.lineJoin = 'round'; const P = () => { g.beginPath(); g.moveTo(w * .5, w * .1); g.bezierCurveTo(w * .62, w * .34, w * .8, w * .5, w * .8, w * .66); g.arc(w * .5, w * .66, w * .3, 0, Math.PI); g.bezierCurveTo(w * .2, w * .5, w * .38, w * .34, w * .5, w * .1); g.closePath(); };
    P(); g.fillStyle = '#7FD0FF'; g.fill(); g.lineWidth = w * .05; g.strokeStyle = '#1C2A44'; g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(w * .4, w * .64, w * .06, w * .11, .3, 0, Math.PI * 2); g.fill();
  },
  exclaim: (g, w, h) => inkText(g, w, h, '!', '#FFD23A', '#1A1A22', w * .9),
  question: (g, w, h) => inkText(g, w, h, '?', '#FFFFFF', '#1A1A22', w * .8),
  anger: (g, w) => { // 4 red curved brackets (vein mark)
    g.lineCap = 'round'; const c = w / 2;
    for (const pass of [0, 1]) for (let i = 0; i < 4; i++) {
      g.save(); g.translate(c, c); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.arc(w * .3, 0, w * .16, Math.PI * .6, Math.PI * 1.4); g.restore();
      g.strokeStyle = pass ? '#F0303A' : '#2A0A0A'; g.lineWidth = pass ? w * .07 : w * .12; g.stroke();
    }
  },
  star: (g, w) => {
    const c = w / 2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .2 : .44) * w; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath();
    g.lineJoin = 'round'; g.fillStyle = '#FFE14A'; g.fill(); g.lineWidth = w * .05; g.strokeStyle = '#3A2A00'; g.stroke();
  },
  wisp: (g, w, h) => { // steam wisp from a mug: S-curve, grey ink + white core
    g.lineCap = 'round'; const P = () => { g.beginPath(); g.moveTo(w * .5, h * .95); g.bezierCurveTo(w * .1, h * .7, w * .9, h * .5, w * .5, h * .3); g.bezierCurveTo(w * .25, h * .18, w * .55, h * .08, w * .6, h * .04); };
    P(); g.strokeStyle = 'rgba(70,80,95,.85)'; g.lineWidth = w * .2; g.stroke(); P(); g.strokeStyle = '#FFFFFF'; g.lineWidth = w * .13; g.stroke();
  },
  crown: (g, w, h) => { // cartoon splash crown: rounded tongues leaning outward + flying droplets, inked
    const sh = [[.5, .8, .42, .13, 0]]; // [x, y, rx, ry, rot] ellipses (base pool)
    const tongues = [[-.34, .5, -.5], [-.18, .36, -.22], [0, .3, 0], [.18, .36, .22], [.34, .5, .5]];
    for (const [dx, top, rot] of tongues) sh.push([.5 + dx, (top + .8) / 2, .055, (.8 - top) / 2 + .03, rot]);
    const drops = tongues.map(([dx, top, rot], i) => [.5 + dx * 1.25 + Math.sin(rot) * .05, top - .1 - (i % 2) * .05, .028 + (i % 2) * .01]);
    const E = (x, y, rx, ry, r, grow) => { g.beginPath(); g.ellipse(x * w, y * h, rx * w + grow, ry * h + grow, r, 0, Math.PI * 2); g.fill(); };
    g.fillStyle = '#1B3A6B'; for (const e of sh) E(...e, w * .022); for (const [x, y, r] of drops) E(x, y, r, r * 1.25, 0, w * .022);
    g.fillStyle = '#8CC9F2'; for (const e of sh) E(...e, 0); for (const [x, y, r] of drops) E(x, y, r, r * 1.25, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#EAF8FF';
    for (const [x, y, rx, ry, r] of sh) E(x - .015, y - .02, rx * .7, ry * .8, r, 0); for (const [x, y, r] of drops) E(x - .006, y - .008, r * .6, r * .7, 0, 0);
    g.globalCompositeOperation = 'source-over';
  },
};
const iconTex = (k) => ctex('icon|' + k, 256, 256, ICON[k]);

// ---------------- sprite pool ----------------
// additive glows -> THREE.Sprite. Opaque inked cut-outs -> camera-facing planes with alphaTest, so the ink-outline
// pass (stylize.js) treats them like character cards: they occlude geometry edges behind them and get no 2nd outline.
const _PLANE = new THREE.PlaneGeometry(1, 1);
function spritePool(n, tex, { additive = false, depthTest = true, order = 0 } = {}) {
  const grp = new THREE.Group(); root().add(grp); grp.renderOrder = order;
  const arr = [];
  for (let i = 0; i < n; i++) {
    const map = Array.isArray(tex) ? tex[i % tex.length] : tex;
    let s;
    if (additive) {
      s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      noOutline(s);
    } else {
      s = new THREE.Mesh(_PLANE, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .5, depthTest, depthWrite: true, fog: false, toneMapped: false, side: THREE.DoubleSide }));
      s.frustumCulled = false; s.userData.noOutline = true;
    }
    s.visible = false; s.renderOrder = order; grp.add(s); arr.push(s);
  }
  return {
    grp, arr,
    set(i, p, sx, sy, rot = 0, op = 1, color = null) {
      const s = arr[i]; s.visible = op > .003 && sx > 1e-4; if (!s.visible) return; s.position.copy(p);
      s.scale.set(sx, sy ?? sx, 1); s.material.opacity = op; if (color) s.material.color.copy(color);
      if (s.isSprite) s.material.rotation = rot; else { if (CAM) s.quaternion.copy(CAM.quaternion); s.rotateZ(rot); }
    },
    hide() { for (const s of arr) s.visible = false; },
  };
}

// ---------------- GPU streak / particle system (instanced quads, pure fn of uTime) ----------------
const STREAK_VS = /* glsl */`
attribute vec3 aP0; attribute vec3 aV; attribute vec4 aT; attribute vec4 aC;
uniform float uTime, uDrag, uMinLen, uSway, uSizeScale; uniform vec3 uGrav, uBoxMin, uBoxSize;
varying vec2 vUv; varying float vAge; varying vec3 vCol; varying float vSeed;
void main(){
  float dt = uTime - aT.x;
  if (dt < 0.0 || dt > aT.y) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float k = uDrag > 0.0 ? (1.0 - exp(-uDrag * dt)) / uDrag : dt;
  vec3 p = aP0 + aV * k + 0.5 * uGrav * dt * dt;
  vec3 v = aV * exp(-uDrag * dt) + uGrav * dt;
  p.x += sin(uTime * 1.3 + aC.w * 40.0) * uSway; p.z += cos(uTime * 1.1 + aC.w * 23.0) * uSway;
  if (uBoxSize.x > 0.0) p = uBoxMin + mod(p - uBoxMin, uBoxSize);
  vec4 P = modelViewMatrix * vec4(p, 1.0);
  vec3 Vv = (modelViewMatrix * vec4(v, 0.0)).xyz;
  vec2 d = Vv.xy - P.xy * (Vv.z / min(P.z, -1e-3));
  float L = length(d); vec2 dir = L > 1e-6 ? d / L : vec2(0.0, 1.0); vec2 perp = vec2(-dir.y, dir.x);
  float age = dt / aT.y;
  float w = aT.z * uSizeScale;
  float len = max(length(Vv) * aT.w, w * uMinLen);
  vec3 Q = P.xyz; Q.xy += dir * (position.x - 0.5) * len + perp * position.y * w;
  gl_Position = projectionMatrix * vec4(Q, 1.0);
  vUv = position.xy; vAge = age; vCol = aC.rgb; vSeed = aC.w;
}`;
const STREAK_FS = /* glsl */`
uniform float uShape, uInk, uOpacity, uTime, uTwinkle, uFadeIn; uniform vec3 uInkCol, uHot;
varying vec2 vUv; varying float vAge; varying vec3 vCol; varying float vSeed;
void main(){
  float x = vUv.x, y = vUv.y; float a; vec3 c = vCol;
  if (uShape < 0.5) {            // streak: tapered tail, hot head
    float wdt = mix(0.25, 1.0, x);
    a = smoothstep(wdt, wdt * 0.55, abs(y)) * smoothstep(0.0, 0.35, x) * smoothstep(1.0, 0.92, x);
    c = mix(vCol, uHot, smoothstep(0.55, 1.0, x) * (1.0 - vAge));
  } else if (uShape < 1.5) {     // round blob (optionally inked)
    float r = length(vec2((x - 0.5) * 2.0, y));
    a = smoothstep(1.0, 0.86, r);
    if (uInk > 0.0) c = mix(c, uInkCol, smoothstep(1.0 - uInk - 0.06, 1.0 - uInk, r));
  } else if (uShape < 2.5) {     // soft puff (powder / mist)
    float r = length(vec2((x - 0.5) * 2.0, y)); a = pow(max(0.0, 1.0 - r), 1.6);
  } else {                       // 4-point glint
    vec2 q = vec2((x - 0.5) * 2.0, y); float r = length(q);
    float star = max(0.0, 1.0 - abs(q.x) * 9.0 - abs(q.y) * 0.9) + max(0.0, 1.0 - abs(q.y) * 9.0 - abs(q.x) * 0.9);
    a = clamp(star + pow(max(0.0, 1.0 - r * 2.2), 2.0), 0.0, 1.0);
  }
  float fade = 1.0 - smoothstep(0.55, 1.0, vAge);
  fade *= uFadeIn > 0.0 ? smoothstep(0.0, uFadeIn, vAge) : 1.0;
  if (uTwinkle > 0.0) fade *= mix(1.0, pow(abs(sin(uTime * 17.0 + vSeed * 61.0)), 3.0), uTwinkle);
  a *= fade * uOpacity; if (a < 0.004) discard;
  gl_FragColor = vec4(c, a);
}`;
/** particles: array of {p:Vector3, v:Vector3, t0, life, w, stretch, color:Color} */
function streakSystem(parts, { additive = true, shape = 0, drag = 0, grav = V3(0, -9.8, 0), minLen = 2, ink = 0, inkCol = '#14202E', hot = '#FFFFFF', twinkle = 0, sway = 0, box = null, fadeIn = 0, opacity = 1, order = 2 } = {}) {
  const n = parts.length;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const P0 = new Float32Array(n * 3), VV = new Float32Array(n * 3), T = new Float32Array(n * 4), C = new Float32Array(n * 4);
  parts.forEach((q, i) => { P0.set([q.p.x, q.p.y, q.p.z], i * 3); VV.set([q.v.x, q.v.y, q.v.z], i * 3); T.set([q.t0, q.life, q.w, q.stretch ?? 0], i * 4); const c = q.color; C.set([c.r, c.g, c.b, hash(i * 3.7 + 1)], i * 4); });
  g.setAttribute('aP0', new THREE.InstancedBufferAttribute(P0, 3)); g.setAttribute('aV', new THREE.InstancedBufferAttribute(VV, 3));
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(T, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 4));
  g.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDrag: { value: drag }, uMinLen: { value: minLen }, uGrav: { value: grav.clone() }, uSway: { value: sway }, uSizeScale: { value: 1 },
      uBoxMin: { value: box ? box.min.clone() : V3() }, uBoxSize: { value: box ? box.getSize(V3()) : V3() },
      uShape: { value: shape }, uInk: { value: ink }, uInkCol: { value: col(inkCol) }, uHot: { value: col(hot) }, uOpacity: { value: opacity }, uTwinkle: { value: twinkle }, uFadeIn: { value: fadeIn } },
    vertexShader: STREAK_VS, fragmentShader: STREAK_FS, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const m = noOutline(new THREE.Mesh(g, mat)); m.renderOrder = order; m.visible = false; root().add(m);
  m.at = (t) => { mat.uniforms.uTime.value = t; m.visible = true; };
  return m;
}
const randDir = (R, up = null, cone = 1) => { // random unit vector; with `up`, restricted to a cone (cone=1 -> hemisphere)
  const u = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); const d = V3(s * Math.cos(a), u, s * Math.sin(a));
  if (!up) return d; const z = up.clone().normalize(); const c = 1 - R() * cone; const sn = Math.sqrt(1 - c * c);
  const tx = Math.abs(z.y) < .9 ? V3(0, 1, 0).cross(z).normalize() : V3(1, 0, 0).cross(z).normalize(); const ty = z.clone().cross(tx);
  return z.multiplyScalar(c).addScaledVector(tx, Math.cos(a) * sn).addScaledVector(ty, Math.sin(a) * sn);
};

// ---------------- instanced debris chunks (CPU, few) ----------------
function debrisSystem(n, { color = '#5A4632', size = .03, seed = 1, outline = true } = {}) {
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: .9, flatShading: true });
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; if (!outline) noOutline(m); root().add(m);
  m.castShadow = true;
  return m;
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

// ============================================================================================
// 1) impactBurst: flash star sprite (2-4 frames) + additive spark streaks + inked dust-puff ring + optional debris
// ============================================================================================
export function impactBurst(t0, pos, opts = {}) {
  const o = { scale: 1, normal: V3(0, 1, 0), sparks: 36, sparkColor: '#FFC24A', sparkSpeed: 3.2, puffs: 9, puffColor: '#EDE3D2', puffShade: '#B5A58C', ink: '#2B2118',
    debris: 0, debrisColor: '#5C4A36', flash: true, flashColor: '#FFF6D8', ground: null, seed: ++SEED, ...opts };
  const S = o.scale, R = rnd(o.seed), N = o.normal.clone().normalize(), P = pos.clone();
  const sparks = o.sparks ? streakSystem([...Array(o.sparks)].map(() => ({ p: P, v: randDir(R, N, .95).multiplyScalar(o.sparkSpeed * S * (.35 + R())), t0: R() * .03, life: .22 + R() * .3, w: .012 * S * (.6 + R() * .8), stretch: .05, color: col(o.sparkColor) })),
    { additive: true, shape: 0, drag: 5, grav: V3(0, -6 * S, 0), hot: '#FFFFFF' }) : null;
  const flash = spritePool(2, [flashTex(), glowTex()], { additive: true, order: 5 });
  const puffT = [0, 1, 2].map(v => puffTex({ fill: o.puffColor, shade: o.puffShade, ink: o.ink, variant: v }));
  const puffs = spritePool(o.puffs, puffT, { order: 3 });
  const pd = [...Array(o.puffs)].map((_, i) => { const a = (i + R() * .5) / o.puffs * Math.PI * 2; return { a, sp: (.5 + R() * .5) * S, sz: (.12 + R() * .08) * S, life: .55 + R() * .35, d: R() * .04, rot: R() * 6 }; });
  const tx = Math.abs(N.y) < .9 ? V3(0, 1, 0).cross(N).normalize() : V3(1, 0, 0).cross(N).normalize(), ty = N.clone().cross(tx);
  const deb = o.debris ? debrisSystem(o.debris, { color: o.debrisColor }) : null;
  const dd = [...Array(o.debris)].map(() => ({ v: randDir(R, N, .7).multiplyScalar((1.2 + R() * 2) * S), s: (.012 + R() * .025) * S, r: V3(R(), R(), R()).multiplyScalar(20) }));
  const fx = {
    update(tt) {
      const t = this.clock(tt), d = t - t0;
      if (d < -0.001 || d > 1.6) return this.hide();
      if (sparks) sparks.at(d);
      // flash: full for 2 frames then gone by ~4 frames
      if (o.flash && d < .14) { const k = d < .067 ? 1 : 1 - (d - .067) / .073; const fc = col(o.flashColor); flash.set(0, P, .55 * S * (1 + d * 4), null, o.seed, k, fc); flash.set(1, P, 1.1 * S, null, 0, .6 * k, fc); } else flash.hide();
      pd.forEach((q, i) => {
        const dt = d - q.d; if (dt < 0 || dt > q.life) { puffs.arr[i].visible = false; return; }
        const k = dt / q.life, r = q.sp * (1 - Math.exp(-dt * 5)) * .45;
        const p = P.clone().addScaledVector(tx, Math.cos(q.a) * r).addScaledVector(ty, Math.sin(q.a) * r).addScaledVector(N, .03 * S + dt * .12 * S);
        const s = q.sz * easeOutBack(clamp(dt / .18)) * (k > .6 ? 1 - easeOut((k - .6) / .4) * .9 : 1) * (1 + k * .5);
        puffs.set(i, p, s, s, q.rot + dt * .8, k > .8 ? 1 - (k - .8) / .2 : 1);
      });
      if (deb) {
        deb.visible = true; const gy = o.ground ?? (P.y - 0.0);
        dd.forEach((q, i) => {
          let tt2 = Math.min(d, 1.2); _p.copy(P).addScaledVector(q.v, tt2); _p.y -= 4.9 * tt2 * tt2;
          if (_p.y < gy) _p.y = gy + q.s * .6;
          _e.set(q.r.x * tt2, q.r.y * tt2, q.r.z * tt2); _q.setFromEuler(_e); _s.setScalar(q.s); _m4.compose(_p, _q, _s); deb.setMatrixAt(i, _m4);
        }); deb.instanceMatrix.needsUpdate = true;
      }
    },
    hide() { if (sparks) sparks.visible = false; flash.hide(); puffs.hide(); if (deb) deb.visible = false; },
  };
  return register(fx, o);
}

// ============================================================================================
// 2) cartoonSmoke: inked 2-tone puffs that pop in, rise/drift, grow, then shrink away (cartoon exit)
// ============================================================================================
export function cartoonSmoke(t0, pos, opts = {}) {
  const o = { n: 12, dur: .9 /*emission window*/, life: 1.6, size: .35, grow: 1.8, rise: .6, spread: .25, wind: V3(.08, 0, 0),
    fill: '#F4F1F8', shade: '#A9A3C4', ink: '#2A2433', hi: null, exit: 'shrink', seed: ++SEED, column: 0, ...opts };
  const R = rnd(o.seed), P = pos.clone();
  const tex = [0, 1, 2].map(v => puffTex({ fill: o.fill, shade: o.shade, ink: o.ink, hi: o.hi, variant: v }));
  const pool = spritePool(o.n, tex, { order: 3 });
  const pd = [...Array(o.n)].map((_, i) => ({ tb: o.n > 1 ? (i / (o.n - 1)) * o.dur * (.8 + R() * .4) : 0, off: V3((R() - .5) * 2, R() * .5, (R() - .5) * 2).multiplyScalar(o.spread),
    rs: .6 + R() * .8, s: o.size * (.7 + R() * .6), life: o.life * (.75 + R() * .5), rot: R() * 6, h: o.column ? (i / o.n) * o.column : 0 }));
  const fx = {
    update(tt) {
      const d = this.clock(tt) - t0;
      if (d < 0 || d > o.dur + o.life * 1.3) return this.hide();
      pd.forEach((q, i) => {
        const dt = d - q.tb; if (dt < 0 || dt > q.life) { pool.arr[i].visible = false; return; }
        const k = dt / q.life;
        const p = P.clone().add(q.off).addScaledVector(o.wind, dt); p.y += q.h + o.rise * q.rs * (1 - Math.exp(-dt * 1.5)) / 1.5 * 1.5;
        let s = q.s * easeOutBack(clamp(dt / .2), 1.4) * (1 + (o.grow - 1) * easeOut(k));
        let op = 1;
        if (o.exit === 'shrink') { if (k > .65) s *= 1 - easeOut((k - .65) / .35); } else op = k > .5 ? 1 - (k - .5) / .5 : 1;
        pool.set(i, p, s, s, q.rot + dt * .3 * (i % 2 ? 1 : -1), op);
      });
    },
    hide() { pool.hide(); },
  };
  return register(fx, o);
}

// ============================================================================================
// 3) steamPuffs: anger steam from a head (alternating L/R puffs, looping) or 'wisp' steam from a mug
// ============================================================================================
export function steamPuffs(t0, t1, pos, opts = {}) {
  const o = { mode: 'head', width: .28, size: .12, period: .32, life: .75, fill: '#FFFFFF', shade: '#C9CFDB', ink: '#2A2433', seed: ++SEED, ...opts };
  const n = Math.ceil(o.life / o.period) + 2, R = rnd(o.seed);
  const tex = o.mode === 'wisp' ? iconTex('wisp') : [0, 1, 2].map(v => puffTex({ fill: o.fill, shade: o.shade, ink: o.ink, variant: v }));
  const pool = spritePool(n, tex, { order: 4 });
  const fx = {
    update(tt) {
      const t = this.clock(tt);
      if (t < t0 || t > t1 + o.life) return this.hide();
      pool.hide();
      const iNow = Math.floor((t - t0) / o.period);
      for (let j = 0; j < n; j++) {
        const i = iNow - j; if (i < 0) continue; const tb = t0 + i * o.period; if (tb > t1) continue;
        const dt = t - tb; if (dt > o.life) continue; const k = dt / o.life;
        if (o.mode === 'wisp') {
          const p = pos.clone().add(V3((hash(i + o.seed) - .5) * o.width * .5 + Math.sin(dt * 3 + i) * .02, dt * .25, 0));
          const s = o.size * (.6 + k * .8);
          pool.set(j, p, s * .5, s, Math.sin(dt * 2 + i) * .25, Math.sin(Math.PI * k) * .9);
        } else {
          const side = i % 2 ? 1 : -1, j2 = hash(i * 3.1 + o.seed);
          const p = pos.clone().add(V3(side * (o.width * .5 + dt * .12), dt * .22 + j2 * .03, 0));
          let s = o.size * (.8 + j2 * .4) * easeOutBack(clamp(dt / .12), 2.2) * (k > .6 ? 1 - easeOut((k - .6) / .4) : 1);
          pool.set(j, p, s, s, j2 * 6, 1);
        }
      }
    },
    hide() { pool.hide(); },
  };
  return register(fx, o);
}

// ============================================================================================
// 4) emphasis: 2D inked sprites popping next to a character card
//    kind: 'shock' (radial jitter lines), 'sweat', 'exclaim', 'question', 'anger', 'stars' (dizzy orbit)
// ============================================================================================
export function emphasis(t0, pos, kind = 'shock', opts = {}) {
  const o = { dur: .5, size: .5, seed: ++SEED, jitterFps: 15, ...opts };
  const n = kind === 'stars' ? 3 : 1;
  const tex = kind === 'shock' ? [0, 1, 2, 3].map(v => shockTex(v)) : iconTex(kind === 'stars' ? 'star' : kind);
  const pool = spritePool(n, kind === 'shock' ? tex[0] : tex, { order: 6 });
  const fx = {
    update(tt) {
      const d = this.clock(tt) - t0;
      if (d < 0 || d > o.dur) return this.hide();
      const pop = easeOutBack(clamp(d / .12), 2.4), out = d > o.dur - .1 ? 1 - (d - (o.dur - .1)) / .1 : 1;
      if (kind === 'shock') {
        const f = Math.floor(d * o.jitterFps); pool.arr[0].material.map = tex[f % 4];
        const s = o.size * (.85 + .15 * pop) * (1 + (f % 2) * .04);
        pool.set(0, pos, s, s, 0, out);
      } else if (kind === 'stars') {
        for (let i = 0; i < 3; i++) { const a = d * 5 + i * Math.PI * 2 / 3; const p = pos.clone().add(V3(Math.cos(a) * o.size * .9, Math.sin(a * 2) * .03, Math.sin(a) * o.size * .9)); const s = o.size * .35 * pop; pool.set(i, p, s, s, a, out); }
      } else {
        const p = pos.clone(); let rot = Math.sin(d * 14) * .08 * (1 - clamp(d / .4));
        if (kind === 'sweat') p.y -= easeOut(clamp(d / o.dur)) * o.size * .35;
        if (kind === 'anger') { const b = 1 + Math.abs(Math.sin(d * 18)) * .12; pool.set(0, p, o.size * pop * b, null, 0, out); return; }
        pool.set(0, p, o.size * pop, null, rot, out);
      }
    },
    hide() { pool.hide(); },
  };
  return register(fx, o);
}
export const shockLines = (t0, pos, opts = {}) => emphasis(t0, pos, 'shock', { size: 1.2, ...opts });

// ============================================================================================
// 5) screen-space overlay: speed/focus lines, colour flash, vignette pulse (one full-screen quad)
// ============================================================================================
const OV_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const OV_FS = /* glsl */`
uniform float uAspect, uRad, uRadFrame, uRadInner, uRadN, uLin, uLinFrame, uLinAngle, uLinPhase, uFlash, uVig;
uniform vec2 uCenter; uniform vec3 uFlashCol, uVigCol, uLineCol, uLinCol; varying vec2 vUv;
float h1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
void main(){
  vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); vec2 c = (uCenter - 0.5) * vec2(uAspect, 1.0);
  vec3 col = vec3(0.0); float a = 0.0;
  if (uRad > 0.0) {                         // anime focus lines converging on uCenter
    vec2 d = q - c; float r = length(d); float ang = atan(d.y, d.x) / 6.2831853 + 0.5;
    float bin = floor(ang * uRadN); float f = fract(ang * uRadN) - 0.5;
    float s = h1(bin * 1.37 + uRadFrame * 17.3);
    float on = step(0.35, s);
    float r0 = uRadInner + h1(bin * 3.1 + uRadFrame * 5.7) * 0.25;
    float wdt = (0.06 + 0.12 * h1(bin * 7.7 + uRadFrame)) * smoothstep(r0, r0 + 0.5, r);
    float line = on * smoothstep(wdt, wdt * 0.4, abs(f)) * smoothstep(r0, r0 + 0.08, r);
    a = max(a, line * uRad * 0.85); col = mix(col, uLineCol, line);
  }
  if (uLin > 0.0) {                         // directional streaks (bullet / dash)
    float ca = cos(uLinAngle), sa = sin(uLinAngle); vec2 p = vec2(ca * q.x + sa * q.y, -sa * q.x + ca * q.y);
    float rowH = 0.022; float row = floor(p.y / rowH); float fy = fract(p.y / rowH) - 0.5;
    float s = h1(row * 2.3 + floor(uLinFrame / 2.0) * 0.0);
    float on = step(0.55, s);
    float L = 0.15 + 0.35 * h1(row * 5.1); float sp = 2.0 + 3.0 * h1(row * 9.3);
    float x = fract((p.x + uLinPhase * sp + h1(row * 3.3) * 4.0) / 1.6) * 1.6;
    float seg = smoothstep(0.0, 0.05, x) * smoothstep(L, L * 0.6, x);
    float th = 0.08 + 0.18 * h1(row * 7.1);
    float clear = smoothstep(0.12, 0.42, abs(p.y));   // keep the subject (centre band) clean
    float line = on * seg * smoothstep(th, th * 0.3, abs(fy)) * clear;
    a = max(a, line * uLin * 0.8); col = mix(col, uLinCol, line);
  }
  if (uVig > 0.0) { float v = smoothstep(0.35, 0.95, length((vUv - 0.5) * vec2(1.0, 0.8)) * 1.6) * uVig; col = mix(col, uVigCol, v / max(a + v, 1e-4)); a = a + v * (1.0 - a); }
  if (uFlash > 0.0) { col = mix(col, uFlashCol, uFlash); a = a + uFlash * (1.0 - a); }
  if (a < 0.002) discard;
  gl_FragColor = vec4(col, a);
}`;
let OVERLAY = null;
function overlay() {
  if (OVERLAY) return OVERLAY;
  const u = { uAspect: { value: RES.x / RES.y }, uRad: { value: 0 }, uRadFrame: { value: 0 }, uRadInner: { value: .25 }, uRadN: { value: 70 }, uCenter: { value: new THREE.Vector2(.5, .55) },
    uLin: { value: 0 }, uLinFrame: { value: 0 }, uLinAngle: { value: 0 }, uLinPhase: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0 },
    uFlashCol: { value: col('#FFFFFF') }, uVigCol: { value: col('#000000') }, uLineCol: { value: col('#FFFFFF') }, uLinCol: { value: col('#FFFFFF') } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: OV_VS, fragmentShader: OV_FS, transparent: true, depthTest: false, depthWrite: false });
  const m = noOutline(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); m.renderOrder = 9999; m.visible = false; root().add(m);
  OVERLAY = { m, u, clear() { u.uRad.value = u.uLin.value = u.uFlash.value = u.uVig.value = 0; }, commit() { m.visible = u.uRad.value + u.uLin.value + u.uFlash.value + u.uVig.value > 0; } };
  return OVERLAY;
}
/** speedLines(t0, t1, {mode:'radial'|'linear', center:[x,y] (0..1, y up), angle (rad, linear), fadeIn, fadeOut, fps (jitter)}) */
export function speedLines(t0, t1, opts = {}) {
  const o = { mode: 'radial', center: [.5, .55], inner: .22, count: 70, angle: 0, speed: 1.5, fadeIn: .05, fadeOut: .12, strength: 1, color: '#FFFFFF', fps: 15, ...opts };
  const ov = overlay();
  const fx = {
    update(tt) {
      const t = this.clock(tt); if (t < t0 || t > t1) return this.hide();
      const k = Math.min(prog(t, t0, o.fadeIn || 1e-3), 1 - prog(t, t1 - o.fadeOut, o.fadeOut || 1e-3)) * o.strength;
      const u = ov.u, f = Math.floor((t - t0) * o.fps);
      if (o.mode === 'radial') { u.uRad.value = k; u.uRadFrame.value = f; u.uRadInner.value = o.inner; u.uRadN.value = o.count; u.uCenter.value.set(...o.center); u.uLineCol.value.set(o.color); }
      else { u.uLin.value = k; u.uLinFrame.value = f; u.uLinAngle.value = o.angle; u.uLinPhase.value = (t - t0) * o.speed; u.uLinCol.value.set(o.color); }
      this._on = true;
    },
    hide() { if (this._on && OVERLAY) { if (o.mode === 'radial') OVERLAY.u.uRad.value = 0; else OVERLAY.u.uLin.value = 0; } this._on = false; },
  };
  return register(fx, o);
}
/** screenFlash(t0, {color, hold (s at full), dur (fade)}) — refs: white blow-out 2-5 frames on explosions/whip transitions */
export function screenFlash(t0, opts = {}) {
  const o = { color: '#FFFFFF', hold: .067, dur: .2, peak: 1, ...opts }; const ov = overlay();
  const fx = { update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.hold + o.dur) return this.hide(); const k = d < o.hold ? 1 : 1 - easeOut((d - o.hold) / o.dur); ov.u.uFlash.value = k * o.peak; ov.u.uFlashCol.value.set(o.color); this._on = true; },
    hide() { if (this._on && OVERLAY) OVERLAY.u.uFlash.value = 0; this._on = false; } };
  return register(fx, o);
}
/** vignettePulse(t0, {amount, dur, color}) — dark (or red) edge pulse on a hit */
export function vignettePulse(t0, opts = {}) {
  const o = { amount: .55, attack: .05, dur: .5, color: '#000000', ...opts }; const ov = overlay();
  const fx = { update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.attack + o.dur) return this.hide(); const k = d < o.attack ? d / o.attack : 1 - easeOut((d - o.attack) / o.dur); ov.u.uVig.value = k * o.amount; ov.u.uVigCol.value.set(o.color); this._on = true; },
    hide() { if (this._on && OVERLAY) OVERLAY.u.uVig.value = 0; this._on = false; } };
  return register(fx, o);
}

// ============================================================================================
// 6) glassShatter: crack front (glowing jagged line running tail->bulb) + flash + shards + glitter + powder cloud
// ============================================================================================
export function glassShatter(t0, pos, opts = {}) {
  const o = { radius: .045, shards: 260, glitter: 220, powder: 160, speed: 1.0, crackFrom: null, crackTo: null, crackPath: null, crackDur: .3, crackColor: '#BFF2FF',
    crackWidth: 5, shardColor: '#EAF7FF', flash: true, seed: ++SEED, ...opts };
  const R = rnd(o.seed), P = pos.clone(), sc = o.radius / .045;
  // crack front
  let line = null, lineGeo = null, nSeg = 0, head = null, pts = [];
  if (o.crackPath || (o.crackFrom && o.crackTo)) {
    const base = o.crackPath || [o.crackFrom, o.crackTo];
    const N = 48; for (let i = 0; i <= N; i++) { const k = i / N; const seg = Math.min(base.length - 2, Math.floor(k * (base.length - 1))); const kk = k * (base.length - 1) - seg; const p = base[seg].clone().lerp(base[seg + 1], kk); if (i > 0 && i < N) p.add(V3(R() - .5, R() - .5, R() - .5).multiplyScalar(.006 * sc)); pts.push(p); }
    lineGeo = new LineGeometry(); lineGeo.setPositions(pts.flatMap(p => [p.x, p.y, p.z])); nSeg = pts.length - 1;
    const lm = new LineMaterial({ color: 0xffffff, linewidth: o.crackWidth, transparent: true, depthTest: false, resolution: RES.clone() });
    lm.color.set(o.crackColor).multiplyScalar(2.5); lm.toneMapped = false;
    line = noOutline(new Line2(lineGeo, lm)); line.visible = false; line.renderOrder = 7; root().add(line);
    head = spritePool(1, glowTex(), { additive: true, order: 8, depthTest: false });
  }
  const flash = spritePool(2, [flashTex(), glowTex()], { additive: true, order: 8 });
  // shards
  const sg = new THREE.TetrahedronGeometry(1, 0); sg.scale(1, .22, .6);
  const sm = new THREE.MeshStandardMaterial({ color: o.shardColor, metalness: .1, roughness: .06, envMapIntensity: 3, transparent: true, opacity: .92, emissive: '#A8DCFF', emissiveIntensity: .25 });
  const shards = noOutline(new THREE.InstancedMesh(sg, sm, o.shards)); shards.visible = false; root().add(shards);
  const sd = [...Array(o.shards)].map(() => ({ v: randDir(R).multiplyScalar((.25 + Math.pow(R(), 1.5) * 1.1) * o.speed * sc), s: (.002 + Math.pow(R(), 2.5) * .008) * sc, r: V3(R() - .5, R() - .5, R() - .5).multiplyScalar(40), o: V3(R() - .5, R() - .5, R() - .5).multiplyScalar(o.radius * 1.5) }));
  const glit = streakSystem([...Array(o.glitter)].map(() => ({ p: P.clone().add(V3(R() - .5, R() - .5, R() - .5).multiplyScalar(o.radius)), v: randDir(R).multiplyScalar((.2 + R() * .9) * o.speed * sc), t0: R() * .05, life: .8 + R() * 1.6, w: (.0025 + R() * .004) * sc, stretch: 0, color: col('#FFFFFF') })),
    { additive: true, shape: 3, drag: 2.2, grav: V3(0, -.35 * sc, 0), minLen: 2, twinkle: .85 });
  const powder = streakSystem([...Array(o.powder)].map(() => ({ p: P.clone().add(V3(R() - .5, R() - .5, R() - .5).multiplyScalar(o.radius * .8)), v: randDir(R).multiplyScalar((.15 + R() * .5) * o.speed * sc), t0: R() * .1, life: 1.6 + R() * 1.6, w: (.006 + R() * .012) * sc, stretch: 0, color: col('#E3F1FF') })),
    { additive: false, shape: 2, drag: 3.5, grav: V3(0, .02, 0), minLen: 2, opacity: .22, fadeIn: .06 });
  const fx = {
    update(tt) {
      const t = this.clock(tt), d = t - t0;
      if (d < -o.crackDur - .01 || d > 4) return this.hide();
      if (line) {
        if (d < .06) { const k = clamp((d + o.crackDur) / o.crackDur); const ns = Math.max(1, Math.round(k * nSeg)); lineGeo.instanceCount = ns; line.visible = true; line.material.opacity = d > 0 ? 1 - d / .06 : 1;
          head.set(0, pts[Math.min(ns, nSeg)], .05 * sc * (1 + .3 * Math.sin(t * 90)), null, 0, d > 0 ? 0 : 1, col(o.crackColor)); }
        else { line.visible = false; head.hide(); }
      }
      if (d < 0) { shards.visible = false; glit.visible = powder.visible = false; flash.hide(); return; }
      if (o.flash && d < .15) { const k = d < .067 ? 1 : 1 - (d - .067) / .083; const fc = col('#E8F6FF'); flash.set(0, P, .16 * sc * (1 + d * 6), null, 1, k, fc); flash.set(1, P, .3 * sc, null, 0, .7 * k, fc); } else flash.hide();
      shards.visible = true;
      sd.forEach((q, i) => {
        const dd = Math.min(d, 3), drag = 1.2, k = (1 - Math.exp(-drag * dd)) / drag;
        _p.copy(P).add(q.o).addScaledVector(q.v, k); _p.y -= 1.2 * sc * dd * dd * .5;
        _e.set(q.r.x * dd, q.r.y * dd, q.r.z * dd); _q.setFromEuler(_e); _s.setScalar(q.s * (d > 2.2 ? 1 - (d - 2.2) / .8 : 1)); _m4.compose(_p, _q, _s); shards.setMatrixAt(i, _m4);
      });
      shards.instanceMatrix.needsUpdate = true;
      glit.at(d); powder.at(d);
    },
    hide() { if (line) { line.visible = false; head.hide(); } flash.hide(); shards.visible = false; glit.visible = powder.visible = false; },
  };
  return register(fx, o);
}

// ============================================================================================
// 7) splash: inked droplets + cartoon crown sprite + expanding surface ring
// ============================================================================================
export function splash(t0, pos, opts = {}) {
  const o = { scale: 1, drops: 40, color: '#CDEBFF', ink: '#1B3A6B', seed: ++SEED, ...opts };
  const S = o.scale, R = rnd(o.seed), P = pos.clone();
  const drops = streakSystem([...Array(o.drops)].map(() => ({ p: P.clone().add(V3(R() - .5, 0, R() - .5).multiplyScalar(.1 * S)), v: randDir(R, V3(0, 1, 0), .5).multiplyScalar((1.2 + R() * 1.8) * S), t0: R() * .06, life: .45 + R() * .35, w: (.012 + R() * .014) * S, stretch: .035, color: col(o.color) })),
    { additive: false, shape: 1, drag: .5, grav: V3(0, -9.8 * S, 0), minLen: 2, ink: .28, inkCol: o.ink });
  const crown = spritePool(1, iconTex('crown'), { order: 4 });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, color: '#FFFFFF', toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; noOutline(ring); ring.visible = false; root().add(ring);
  const fx = {
    update(tt) {
      const d = this.clock(tt) - t0; if (d < 0 || d > 1.2) return this.hide();
      drops.at(d);
      const ck = clamp(d / .5); const h = .55 * S * Math.sin(Math.PI * Math.min(1, ck * 1.1)) ;
      crown.set(0, P.clone().add(V3(0, h * .45, 0)), .36 * S * (1 + ck * .4), h * .8, 0, ck < 1 ? 1 : 0);
      ring.visible = true; ring.position.copy(P).add(V3(0, .005, 0)); const rs = .2 * S + d * 1.1 * S; ring.scale.set(rs, rs, 1); ring.material.opacity = 1 - d / 1.2;
    },
    hide() { drops.visible = false; crown.hide(); ring.visible = false; },
  };
  return register(fx, o);
}

// ============================================================================================
// 8) ambient particles: 'embers' | 'motes' | 'snow' | 'rain' looping inside a box (pure fn of t)
// ============================================================================================
export function ambient(kind, box, opts = {}) {
  const presets = {
    embers: { n: 80, additive: true, shape: 1, color: '#FF9A3A', w: .012, v: V3(0, .5, 0), vr: .25, sway: .06, twinkle: .6, stretch: 0 },
    motes: { n: 160, additive: true, shape: 2, color: '#FFE9B8', w: .012, v: V3(.02, .03, 0), vr: .03, sway: .05, twinkle: .3, stretch: 0, opacity: .55 },
    snow: { n: 400, additive: false, shape: 1, color: '#FFFFFF', w: .014, v: V3(.05, -.6, 0), vr: .15, sway: .08, twinkle: 0, stretch: 0 },
    rain: { n: 600, additive: true, shape: 0, color: '#BFD6FF', w: .004, v: V3(-.8, -9, 0), vr: .5, sway: 0, twinkle: 0, stretch: .012, opacity: .5 },
  };
  const o = { t0: -1e4, t1: 1e4, seed: ++SEED, ...presets[kind], ...opts }; const R = rnd(o.seed);
  const sz = box.getSize(V3());
  const sys = streakSystem([...Array(o.n)].map(() => ({ p: V3(box.min.x + R() * sz.x, box.min.y + R() * sz.y, box.min.z + R() * sz.z), v: o.v.clone().add(V3(R() - .5, R() - .5, R() - .5).multiplyScalar(o.vr * 2)),
    t0: -1e3, life: 1e6, w: o.w * (.6 + R() * .8), stretch: o.stretch, color: col(o.color) })),
    { additive: o.additive, shape: o.shape, drag: 0, grav: V3(), minLen: 2, sway: o.sway, twinkle: o.twinkle, box, opacity: o.opacity ?? 1, order: 1 });
  const fx = { update(tt) { const t = this.clock(tt); if (t < o.t0 || t > o.t1) return this.hide(); sys.at(t + 1e3); }, hide() { sys.visible = false; } };
  return register(fx, o);
}
export const embers = (box, opts) => ambient('embers', box, opts);

// ============================================================================================
// 9) cartoonExplosion: flash + inked fireball puffs (orange/yellow, quick) -> lavender smoke column + debris + sparks
//    (refs: Storm_Oil 63.3-64.6 inked fireball + white puff column; Strangest_Tree 34.1 orange blob -> dark smoke + chunks)
// ============================================================================================
export function cartoonExplosion(t0, pos, opts = {}) {
  const o = { scale: 1, smoke: { fill: '#F2EEF8', shade: '#9C95BD', ink: '#2A2433' }, debris: 14, flashScreen: .0, seed: ++SEED, group: null, clock: null, ...opts };
  const S = o.scale; const pass = { group: o.group, clock: o.clock || undefined };
  const parts = [
    cartoonSmoke(t0, pos, { n: 9, dur: .08, life: .55, size: .45 * S, grow: 1.6, rise: .25 * S, spread: .22 * S, fill: '#FFD43B', shade: '#FF6A1A', ink: '#4A1408', hi: '#FFF7B8', wind: V3(), seed: o.seed, ...pass }),
    cartoonSmoke(t0 + .12, pos.clone().add(V3(0, .1 * S, 0)), { n: 14, dur: .7, life: 2.2, size: .42 * S, grow: 1.7, rise: 1.0 * S, spread: .25 * S, column: 1.2 * S, ...o.smoke, seed: o.seed + 1, ...pass }),
    impactBurst(t0, pos, { scale: S * 1.4, puffs: 0, sparks: 50, debris: o.debris, sparkSpeed: 4, seed: o.seed + 2, ...pass }),
  ];
  if (o.flashScreen > 0) parts.push(screenFlash(t0, { peak: o.flashScreen, ...pass }));
  return { parts, update(t) { parts.forEach(p => p.update(t)); }, hide() { parts.forEach(p => p.hide()); } };
}

// ============================================================================================
// 10) camera FX — pure functions returning offsets; applyCam() applies them after camAt()
// ============================================================================================
/** screenShake(t, hits): hits = [t0 | {t, amp=1, decay=14, freq=13, dur=.45}]. Returns {yaw,pitch,roll} radians.
 *  Ref measure: hit jolt ~20 px of 854 (~1 deg) alternating every 1-2 frames, gone after ~7-8 frames. */
export function screenShake(t, hits, { amp = .018 } = {}) {
  let yaw = 0, pitch = 0, roll = 0;
  for (const h0 of hits) {
    const h = typeof h0 === 'number' ? { t: h0 } : h0; const d = t - h.t; const dur = h.dur ?? .45;
    if (d < 0 || d > dur) continue;
    const A = amp * (h.amp ?? 1) * Math.exp(-d * (h.decay ?? 14)) * (1 - d / dur), f = (h.freq ?? 13) * Math.PI * 2;
    pitch += A * Math.cos(f * d); yaw += A * .7 * Math.sin(f * 1.17 * d + 1.1); roll += A * .35 * Math.sin(f * .83 * d + 2.3);
  }
  return { yaw, pitch, roll };
}
/** zoomPunch(t, t0, {amount=.3, attack=.12, hold=.6, release=.5, overshoot=1.6}) -> {fovMul}
 *  Ref (Ancient_Jar 4.70-4.90 "run."): framing scales ~1.5x in 6 frames, eased-out with slight overshoot, then holds. */
export function zoomPunch(t, t0, { amount = .3, attack = .12, hold = .6, release = .5, overshoot = 1.6 } = {}) {
  const d = t - t0; if (d < 0) return { fovMul: 1 };
  let k = d < attack ? easeOutBack(d / attack, overshoot) : 1;
  if (d > attack + hold) k *= 1 - easeOut(clamp((d - attack - hold) / release));
  return { fovMul: 1 / (1 + amount * k) };
}
/** applyCam(cam, ...fx): apply any {yaw,pitch,roll,fovMul,dolly} objects (call after camAt / go()) */
export function applyCam(cam, ...fxs) {
  let fov = 1;
  for (const f of fxs) { if (!f) continue; if (f.yaw) cam.rotateY(f.yaw); if (f.pitch) cam.rotateX(f.pitch); if (f.roll) cam.rotateZ(f.roll); if (f.dolly) cam.translateZ(-f.dolly); if (f.fovMul) fov *= f.fovMul; }
  if (fov !== 1) { cam.fov *= fov; cam.updateProjectionMatrix(); }
}
// time remaps: use as opts.clock for an effect, or to drive world animation
/** slowmo(t0, rate, t1=Infinity): t' = t before t0, t0 + (t-t0)*rate inside, continues at 1x after t1 */
export const slowmo = (t0, rate = .25, t1 = Infinity) => t => t < t0 ? t : t < t1 ? t0 + (t - t0) * rate : t0 + (t1 - t0) * rate + (t - t1);
/** freeze(t0, dur): holds time at t0 for dur seconds, then continues (shifted) */
export const freeze = (t0, dur) => t => t < t0 ? t : t < t0 + dur ? t0 : t - dur;

// ============================================================================================
// 9) S06 "word details": small pops that land ON the narrator's words (icons, labels, rings, confetti, dust trails)
//    all pops take { ss: metres } = keep a constant SCREEN size as if seen from `ss` m (readable at any distance)
//    iconPop(t0, pos, kind)   kind: coin bolt heart drop clock bulb check cross fire apple sun medal flag car dog skull note
//    label(t0, pos, text, { count: [from, to], suffix, color })   pop-in 3D text (numbers count up), floats, pops out
//    ringPulse(t0, pos, { color, size })   expanding ring (camera-facing)
//    confetti(t0, pos, { n, spread })      coloured paper burst with gravity + flutter
//    dustTrail(t0, t1, getPos, { rate })   puffs emitted behind a moving thing (getPos(t) -> Vector3), deterministic
// ============================================================================================
const BADGE = {};
function badgeTex(kind) {
  if (BADGE[kind]) return BADGE[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const ink = '#1E1A24';
  g.lineJoin = g.lineCap = 'round';
  const disc = (fill) => { g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.fill(); g.stroke(); };
  const shape = (pts, fill, w = 12) => { g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); };
  const T = (txt, col = ink, sz = 120, y = 170) => { g.fillStyle = col; g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.fillText(txt, 128, y); };
  switch (kind) {
    case 'coin': disc('#F2C230'); g.strokeStyle = '#C8961A'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 76, 0, Math.PI * 2); g.stroke(); T('$', '#8A5A10'); break;
    case 'bolt': shape([[150, 20], [60, 140], [118, 140], [96, 236], [196, 104], [136, 104]], '#FFE14A'); break;
    case 'heart': g.fillStyle = '#F2405A'; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 220); g.bezierCurveTo(20, 140, 30, 40, 128, 84); g.bezierCurveTo(226, 40, 236, 140, 128, 220); g.fill(); g.stroke(); break;
    case 'drop': g.fillStyle = '#5AB8FF'; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 24); g.bezierCurveTo(200, 120, 210, 160, 190, 196); g.arc(128, 170, 66, .4, Math.PI - .4); g.bezierCurveTo(46, 160, 56, 120, 128, 24); g.fill(); g.stroke(); break;
    case 'clock': disc('#FFFFFF'); g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.moveTo(128, 128); g.lineTo(176, 150); g.stroke(); break;
    case 'bulb': disc('#FFE97A'); shape([[100, 196], [156, 196], [150, 226], [106, 226]], '#B8B8C0', 10); g.lineWidth = 8; g.beginPath(); g.moveTo(110, 150); g.lineTo(128, 120); g.lineTo(146, 150); g.stroke(); break;
    case 'check': disc('#3FBF6A'); g.strokeStyle = '#FFFFFF'; g.lineWidth = 30; g.beginPath(); g.moveTo(74, 132); g.lineTo(112, 172); g.lineTo(184, 92); g.stroke(); break;
    case 'cross': disc('#E0283A'); g.strokeStyle = '#FFFFFF'; g.lineWidth = 30; g.beginPath(); g.moveTo(84, 84); g.lineTo(172, 172); g.moveTo(172, 84); g.lineTo(84, 172); g.stroke(); break;
    case 'fire': g.fillStyle = '#FF7A1A'; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 230); g.bezierCurveTo(40, 220, 40, 120, 110, 30); g.bezierCurveTo(120, 100, 160, 90, 150, 60); g.bezierCurveTo(230, 130, 220, 220, 128, 230); g.fill(); g.stroke(); g.fillStyle = '#FFE14A'; g.beginPath(); g.ellipse(128, 180, 34, 44, 0, 0, Math.PI * 2); g.fill(); break;
    case 'apple': g.fillStyle = '#D7263D'; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.arc(98, 140, 70, 0, Math.PI * 2); g.arc(158, 140, 70, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#D7263D'; g.fillRect(90, 100, 76, 90); shape([[128, 72], [138, 28], [146, 30], [136, 74]], '#6A4428', 8); shape([[140, 50], [196, 34], [170, 70]], '#4AAF4A', 8); break;
    case 'sun': for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; shape([[128 + Math.cos(a - .14) * 80, 128 + Math.sin(a - .14) * 80], [128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124], [128 + Math.cos(a + .14) * 80, 128 + Math.sin(a + .14) * 80]], '#FFB020', 8); } disc('#FFD84A'); g.beginPath(); g.arc(128, 128, 70, 0, Math.PI * 2); g.fill(); break;
    case 'medal': shape([[80, 10], [120, 10], [140, 110], [100, 110]], '#2E6FD0', 10); shape([[136, 10], [176, 10], [156, 110], [116, 110]], '#D7263D', 10); g.fillStyle = '#F2C230'; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.arc(128, 166, 72, 0, Math.PI * 2); g.fill(); g.stroke(); T('1', '#8A5A10', 96, 200); break;
    case 'flag': g.fillStyle = ink; g.fillRect(56, 20, 16, 220); shape([[72, 24], [220, 24], [190, 80], [220, 136], [72, 136]], '#FFFFFF', 12); g.fillStyle = '#1E1A24'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) g.fillRect(76 + i * 34, 30 + j * 34, 34, 34); break;
    case 'car': shape([[20, 170], [40, 120], [96, 110], [130, 70], [190, 70], [216, 120], [236, 130], [236, 170]], '#D7263D'); for (const x of [70, 190]) { g.fillStyle = ink; g.beginPath(); g.arc(x, 176, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = '#B8B8C0'; g.beginPath(); g.arc(x, 176, 12, 0, Math.PI * 2); g.fill(); } break;
    case 'dog': shape([[40, 200], [56, 120], [150, 116], [176, 70], [210, 60], [236, 90], [214, 112], [196, 112], [190, 200], [168, 200], [160, 150], [80, 150], [70, 200]], '#8A5A3A'); g.fillStyle = ink; g.beginPath(); g.arc(206, 80, 7, 0, Math.PI * 2); g.fill(); break;
    case 'skull': disc('#F4F1E6'); g.fillStyle = ink; for (const x of [96, 160]) { g.beginPath(); g.arc(x, 118, 24, 0, Math.PI * 2); g.fill(); } shape([[128, 150], [116, 176], [140, 176]], ink, 4); break;
    case 'letter': shape([[30, 60], [226, 60], [226, 196], [30, 196]], '#F4ECD8', 12); g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 60); g.lineTo(128, 140); g.lineTo(226, 60); g.stroke(); g.fillStyle = '#C8302A'; g.beginPath(); g.arc(128, 140, 22, 0, Math.PI * 2); g.fill(); g.stroke(); break;
    case 'fish': shape([[30, 128], [80, 76], [160, 70], [206, 110], [244, 70], [236, 128], [244, 186], [206, 146], [160, 186], [80, 180]], '#5AB8FF', 12); g.fillStyle = ink; g.beginPath(); g.arc(78, 116, 11, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(130, 90); g.quadraticCurveTo(150, 128, 130, 166); g.stroke(); break;
    case 'ship': shape([[24, 160], [232, 160], [200, 214], [56, 214]], '#1E2A4A', 12); shape([[60, 110], [196, 110], [196, 160], [60, 160]], '#F4F1E6', 10); for (const x of [92, 150]) shape([[x, 50], [x + 30, 50], [x + 30, 110], [x, 110]], '#D7263D', 10); g.fillStyle = ink; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(78 + i * 26, 134, 7, 0, Math.PI * 2); g.fill(); } break;
    case 'stamp': disc('#C8302A'); g.fillStyle = '#FFFFFF'; g.font = 'bold 58px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OK', 128, 134); break;
    case 'bars': disc('#9A968C'); g.strokeStyle = ink; g.lineWidth = 14; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(74 + i * 36, 50); g.lineTo(74 + i * 36, 206); g.stroke(); } break;
    case 'money': shape([[24, 70], [232, 70], [232, 186], [24, 186]], '#5A9A4A', 12); g.fillStyle = '#E8F2D8'; g.beginPath(); g.ellipse(128, 128, 40, 40, 0, 0, Math.PI * 2); g.fill(); T('$', '#2E5A2A'); break;
    case 'note': g.fillStyle = ink; g.beginPath(); g.ellipse(90, 190, 42, 32, -.4, 0, Math.PI * 2); g.fill(); g.fillRect(118, 40, 18, 152); shape([[136, 40], [210, 70], [210, 110], [136, 84]], ink, 4); break;
    default: disc('#FFFFFF'); T('?');
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (BADGE[kind] = t);
}
export function iconPop(t0, pos, kind = 'check', opts = {}) {
  const o = { dur: .9, size: .4, rise: .12, spin: 0, seed: ++SEED, ...opts };
  const pool = spritePool(1, badgeTex(kind), { additive: false, depthTest: o.depthTest ?? true, order: 6 });
  return register({ update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.dur) return this.hide();
      const pop = easeOutBack(clamp(d / .16), 2.6), out = d > o.dur - .14 ? Math.max(0, 1 - (d - (o.dur - .14)) / .14) : 1;
      const p = pos.clone(); p.y += o.rise * easeOut(clamp(d / o.dur)) + .02 * Math.sin(d * 9);
      const ss = o.ss && CAM ? CAM.position.distanceTo(p) / o.ss : 1; pool.set(0, p, o.size * ss * pop * (.6 + .4 * out), null, o.spin * d + Math.sin(d * 12) * .06 * (1 - clamp(d / .4)), out); },
    hide() { pool.hide(); } }, o);
}
const LBL = {};
function labelTex(text, color, ink, bubble = false) {
  const k = text + color + ink + bubble; if (LBL[k]) return LBL[k];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  if (bubble) {   // S08: speech bubble (white rounded box + tail at bottom-left, ink text) for dialogue / radio lines
    g.font = '900 96px Arial Black, Arial'; let fs = 96; const tw = g.measureText(text).width; if (tw > 860) { fs = Math.floor(96 * 860 / tw); g.font = `900 ${fs}px Arial Black, Arial`; }
    const w = Math.min(980, g.measureText(text).width + 90), x0 = 512 - w / 2;
    g.fillStyle = '#FFFFFF'; g.strokeStyle = '#1E1A24'; g.lineWidth = 12; g.beginPath(); g.roundRect(x0, 22, w, 160, 60); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x0 + 90, 176); g.lineTo(x0 + 60, 246); g.lineTo(x0 + 160, 178); g.closePath(); g.fill(); g.stroke(); g.fillRect(x0 + 92, 160, 64, 20);
    g.fillStyle = '#1E1A24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (LBL[k] = t);
  }
  let fs = 150; g.font = `900 ${fs}px Arial Black, Arial`; const tw = g.measureText(text).width; if (tw > 930) { fs = Math.floor(fs * 930 / tw); g.font = `900 ${fs}px Arial Black, Arial`; }   // S08: long labels were clipped by the canvas
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 34; g.strokeStyle = ink; g.strokeText(text, 512, 134); g.fillStyle = color; g.fillText(text, 512, 134);
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeText(text, 512, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (LBL[k] = t);
}
export function label(t0, pos, text, opts = {}) {
  const o = { dur: 1.3, size: .5, color: '#FFE14A', ink: '#1E1A24', count: null, countDur: .7, suffix: '', prefix: '', seed: ++SEED, ...opts };
  const steps = o.count ? 12 : 1;
  const texAt = i => labelTex(o.count ? o.prefix + Math.round(o.count[0] + (o.count[1] - o.count[0]) * (i / (steps - 1))).toLocaleString('en-US') + o.suffix : text, o.color, o.ink, !!o.bubble);
  const texs = [...Array(steps)].map((_, i) => texAt(i));
  const pool = spritePool(1, texs[steps - 1], { additive: false, depthTest: false, order: 7 });
  return register({ update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.dur) return this.hide();
      pool.arr[0].material.map = texs[Math.min(steps - 1, Math.floor(easeOut(clamp(d / o.countDur)) * (steps - 1) + .001))];
      const pop = easeOutBack(clamp(d / .18), 2.2), out = d > o.dur - .15 ? Math.max(0, 1 - (d - (o.dur - .15)) / .15) : 1;
      const p = pos.clone(); p.y += .06 * easeOut(clamp(d / o.dur));
      const ss = o.ss && CAM ? CAM.position.distanceTo(p) / o.ss : 1; let sc = o.size * ss * pop;
      if (CAM && o.clamp !== false) {   // S08 review: labels were cut by the frame edge -> keep them inside a 90 % title-safe box
        CAM.updateMatrixWorld(); const q = p.clone().project(CAM);
        if (q.z < 1) { const dist = Math.max(.01, p.clone().applyMatrix4(CAM.matrixWorldInverse).z * -1), th = Math.tan(CAM.fov * Math.PI / 360);
          let hw = sc * 4 * .44 / (dist * th * CAM.aspect), hh = sc * .3 / (dist * th);
          if (o.minH !== 0 && hh < (o.minH ?? .032)) { const k = (o.minH ?? .032) / hh; sc *= k; hw *= k; hh *= k; }   // S08 review: never a phone-unreadable label
          if (hw > .88) { const k = .88 / hw; sc *= k; hw *= k; hh *= k; }
          const mx = o.marginX ?? .92, by = o.band || [-.86, .9]; q.x = clamp(q.x, -mx + hw, mx - hw); q.y = clamp(q.y, by[0] + hh, by[1] - hh); /* S11: o.band = NDC y range, keeps labels out of the caption band */ p.copy(q.unproject(CAM)); } }
      pool.set(0, p, sc * 4, sc, (o.tilt || 0) + Math.sin(d * 10) * .04 * (1 - clamp(d / .4)), out); },
    hide() { pool.hide(); } }, o);
}
let RING_T = null;
export function ringPulse(t0, pos, opts = {}) {
  const o = { dur: .5, size: 1.2, color: '#FFFFFF', seed: ++SEED, ...opts };
  if (!RING_T) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = '#FFFFFF'; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke(); RING_T = new THREE.CanvasTexture(c); }
  const pool = spritePool(1, RING_T, { additive: true, order: 5 }); const C = col(o.color);
  return register({ update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.dur) return this.hide(); const k = d / o.dur;
      pool.set(0, pos, o.size * (.2 + easeOut(k)), null, 0, (1 - k) * .9, C); }, hide() { pool.hide(); } }, o);
}
let CONF_T = null;
export function confetti(t0, pos, opts = {}) {
  const o = { n: 40, dur: 1.8, spread: 1.6, up: 3.2, size: .07, colors: ['#FFE14A', '#F2405A', '#3FBF6A', '#2E8BFF', '#FF8A1A', '#FFFFFF'], seed: ++SEED, ...opts };
  if (!CONF_T) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 3, 16, 10); CONF_T = new THREE.CanvasTexture(c); }
  const R = rnd(o.seed), pool = spritePool(o.n, CONF_T, { additive: false, order: 4 });
  const P = [...Array(o.n)].map(() => ({ v: V3((R() - .5) * o.spread * 2, o.up * (.6 + R() * .6), (R() - .5) * o.spread * 2), c: col(o.colors[Math.floor(R() * o.colors.length)]), ph: R() * 6, w: R() * .5 + .75 }));
  return register({ update(tt) { const d = this.clock(tt) - t0; if (d < 0 || d > o.dur) return this.hide();
      P.forEach((q, i) => { const dd = Math.min(d, .35), slow = Math.max(0, d - .35); const p = pos.clone().addScaledVector(q.v, dd).add(V3(q.v.x * slow * .25 + Math.sin(d * 6 + q.ph) * .12, q.v.y * .35 - 4.9 * dd * dd - .7 * slow, q.v.z * slow * .25));
        pool.set(i, p, o.size * q.w, o.size * q.w * Math.abs(Math.cos(d * 8 + q.ph)) + .005, d * 5 + q.ph, d > o.dur - .3 ? (o.dur - d) / .3 : 1, q.c); }); },
    hide() { pool.hide(); } }, o);
}
export function dustTrail(t0, t1, getPos, opts = {}) {
  const o = { rate: 8, life: 1.6, size: .9, grow: 2.6, rise: 1.0, fill: '#D2B894', shade: '#9A7A56', ink: '#3A2A1A', seed: ++SEED, ...opts };
  const tex = [0, 1, 2].map(v => puffTex({ fill: o.fill, shade: o.shade, ink: o.ink, variant: v }));
  const n = Math.ceil(o.life * o.rate) + 2, R = rnd(o.seed), pool = spritePool(n, tex, { order: 3 });
  const jit = [...Array(4096)].map(() => [R() - .5, R() - .5, R()]);
  return register({ update(tt) { const t = this.clock(tt); pool.hide(); if (t < t0 || t > t1 + o.life) return;
      const k1 = Math.floor(Math.min(t, t1) * o.rate), k0 = Math.max(Math.ceil(t0 * o.rate), Math.floor((t - o.life) * o.rate) + 1); let slot = 0;
      for (let k = k0; k <= k1 && slot < n; k++) { const te = k / o.rate, age = t - te; if (age < 0 || age > o.life) continue; const j = jit[((k % 4096) + 4096) % 4096];
        const p = getPos(te).clone().add(V3(j[0] * .5, o.rise * easeOut(age / o.life) + .1, j[1] * .5)); const s = o.size * (.5 + o.grow * easeOut(age / o.life)) * (.7 + j[2] * .6);
        pool.set(slot++, p, s, null, j[2] * 6, .85 * (1 - age / o.life)); } },
    hide() { pool.hide(); } }, o);
}
