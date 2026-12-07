// ===== props.js — stylized prop / set-dressing library =====
// Chunky, slightly rounded, saturated "animated-film" props built from primitives + procedural canvas textures.
// Self-contained: imports three directly (same importmap as core.js), no core.js side effects, no downloads.
//
// Conventions (all factories):  fn(opts = {}) -> THREE.Group
//   * floor props: pivot at floor center (y = 0 is the ground), "front" faces +z
//   * wall props:  back sits on the z = 0 plane, front faces +z (rotate the group to face into the room);
//                  y = 0 is the prop's natural anchor (documented per factory)
//   * every opts has sensible defaults; `seed` makes procedural variation deterministic
//   * flames / lights flicker via updateProps(root, t) (calls each group's userData.update(t))
//   * point lights are OFF by default on small props (SwiftShader cost scales with light count); pass light:true
//   * repeats use InstancedMesh (books, stones, logs, studs, chain links ...)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------- palette
export const PAL = {
  red: '#B3242C', crimson: '#8E1A22', gold: '#E8B53A', brass: '#C99A3A', navy: '#23376E', blue: '#2F5FB3', teal: '#2B9C9C',
  green: '#2F7A4F', leaf: '#5FA33A', purple: '#6E4AA8', cream: '#F2E6C8', parchment: '#E9D6A6', wood: '#8A5A33', darkWood: '#5A3A22',
  iron: '#3E434B', steel: '#AEB7C2', stone: '#B8A88E', terracotta: '#C8643A', skin: '#F3E7D3',
};
const BOOK_COLS = ['#B3242C', '#2F5FB3', '#E8B53A', '#2F7A4F', '#6E4AA8', '#C8302E', '#2B9C9C', '#7A4E2D', '#23376E', '#D9792B', '#8E1A22', '#4E7F2E'];

// ---------------------------------------------------------------- rng / color utils
export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0 || 1;
  const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.pick = arr => arr[Math.floor(f() * arr.length) % arr.length];
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  return f;
}
const shade = (hex, dl = 0, ds = 0, dh = 0) => '#' + new THREE.Color(hex).offsetHSL(dh, ds, dl).getHexString();
const PI = Math.PI, TAU = Math.PI * 2;

// ---------------------------------------------------------------- material / geometry caches
const _mats = new Map();
/** Cached MeshStandardMaterial. o may include map etc. */
export function mat(color, o = {}) {
  const key = color + '|' + Object.keys(o).sort().map(k => k + ':' + (o[k] && o[k].uuid ? o[k].uuid : o[k])).join(',');
  if (!_mats.has(key)) _mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: .7, ...o }));
  return _mats.get(key);
}
const metal = (c = PAL.steel, r = .32) => mat(c, { metalness: .85, roughness: r });
const goldM = () => mat(PAL.gold, { metalness: .75, roughness: .28 });
const ironM = () => mat(PAL.iron, { metalness: .7, roughness: .45 });
const _geo = new Map();
const cached = (key, fn) => { if (!_geo.has(key)) _geo.set(key, fn()); return _geo.get(key); };
const r3 = v => +(+v).toFixed(3);
function rbGeo(w, h, d, r = .03, seg = 1) {
  r = Math.max(.001, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
  return cached(`rb${r3(w)},${r3(h)},${r3(d)},${r3(r)},${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, r));
}
const cylGeo = (rt, rb, h, seg = 12, open = false) => cached(`cy${r3(rt)},${r3(rb)},${r3(h)},${seg},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
const sphGeo = (r, ws = 12, hs = 8) => cached(`sp${r3(r)},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs));
const icoGeo = (r, d = 1) => cached(`ic${r3(r)},${d}`, () => new THREE.IcosahedronGeometry(r, d));

function mk(g, geo, m, x = 0, y = 0, z = 0, sh = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; }
const B = (g, w, h, d, m, x, y, z, r = .03, seg = 1) => mk(g, rbGeo(w, h, d, r, seg), m, x, y, z);
const Cy = (g, rt, rb, h, m, x, y, z, seg = 12, open = false) => mk(g, cylGeo(rt, rb, h, seg, open), m, x, y, z);
const Sp = (g, r, m, x, y, z, ws = 12, hs = 8) => mk(g, sphGeo(r, ws, hs), m, x, y, z);
const To = (g, R, r, m, x, y, z, rs = 6, ts = 20, arc = TAU) => mk(g, cached(`to${r3(R)},${r3(r)},${rs},${ts},${r3(arc)}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc)), m, x, y, z);
const La = (g, pts, m, x, y, z, seg = 14) => mk(g, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m, x, y, z);
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };

/** InstancedMesh helper: items = [{p:[x,y,z], r:[x,y,z], s:[x,y,z], c:'#hex'}] */
function inst(g, geo, m, items, sh = true) {
  const im = new THREE.InstancedMesh(geo, m, Math.max(1, items.length)); const d = new THREE.Object3D(); const col = new THREE.Color();
  items.forEach((it, i) => {
    d.position.set(...(it.p || [0, 0, 0])); d.rotation.set(...(it.r || [0, 0, 0])); const s = it.s ?? 1; Array.isArray(s) ? d.scale.set(...s) : d.scale.setScalar(s);
    d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (it.c) im.setColorAt(i, col.set(it.c));
  });
  im.count = items.length; im.castShadow = im.receiveShadow = sh; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  g.add(im); return im;
}

// ---------------------------------------------------------------- canvas textures
const _tex = new Map();
/** Cached procedural canvas texture (sRGB, repeat-wrapped). */
export function ptex(key, w, h, draw, rep = [1, 1], srgb = true) {
  let t = _tex.get(key);
  if (!t) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; _tex.set(key, t);
  }
  if (rep[0] !== 1 || rep[1] !== 1) { const k2 = key + '@' + rep; if (!_tex.has(k2)) { const c = t.clone(); c.repeat.set(...rep); c.needsUpdate = true; _tex.set(k2, c); } return _tex.get(k2); }
  return t;
}
export function woodTex(base = PAL.wood, { planks = 4, vertical = false, seed = 3 } = {}) {
  return ptex(`wood${base}${planks}${vertical}${seed}`, 256, 256, (g, w, h) => {
    const R = rng(seed); if (vertical) { g.translate(w, 0); g.rotate(PI / 2); }
    const ph = h / planks;
    for (let i = 0; i < planks; i++) {
      g.fillStyle = shade(base, R.range(-.06, .06), 0, R.range(-.01, .01)); g.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 16; k++) {
        g.strokeStyle = `rgba(40,18,5,${R.range(.08, .25)})`; g.lineWidth = R.range(.6, 2); const y = i * ph + R() * ph;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R.range(-5, 5), w * .7, y + R.range(-5, 5), w, y); g.stroke();
      }
      if (R() < .5) { g.strokeStyle = 'rgba(50,25,8,.45)'; g.lineWidth = 2; g.beginPath(); g.ellipse(R() * w, i * ph + ph / 2, 7, 3.5, 0, 0, TAU); g.stroke(); }
      g.fillStyle = 'rgba(255,230,190,.12)'; g.fillRect(0, i * ph + 2, w, 2);
      g.fillStyle = 'rgba(30,12,4,.75)'; g.fillRect(0, i * ph, w, 2);
    }
  });
}
export function stoneTex(base = PAL.stone, { rows = 6, cols = 3, seed = 5 } = {}) {
  return ptex(`stone${base}${rows}${cols}${seed}`, 256, 256, (g, w, h) => {
    const R = rng(seed); g.fillStyle = shade(base, -.25); g.fillRect(0, 0, w, h);
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
      const x = c * cw + (r % 2 ? cw / 2 : 0); g.fillStyle = shade(base, R.range(-.08, .06), 0, R.range(-.015, .015));
      g.beginPath(); g.roundRect(x + 3, r * rh + 3, cw - 6, rh - 6, 6); g.fill();
      g.fillStyle = 'rgba(255,245,220,.12)'; g.fillRect(x + 6, r * rh + 5, cw - 12, 3);
      for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(60,40,25,${R() * .15})`; g.beginPath(); g.arc(x + R() * cw, r * rh + R() * rh, R.range(2, 7), 0, TAU); g.fill(); }
    }
  });
}
// heraldic emblems (canvas 2D), centered at (0,0), size s
function emblemPath(g, kind, s) {
  g.beginPath();
  if (kind === 'crown') {
    g.moveTo(-s, s * .45); g.lineTo(-s, -s * .45); g.lineTo(-s * .5, s * .05); g.lineTo(0, -s * .75); g.lineTo(s * .5, s * .05); g.lineTo(s, -s * .45); g.lineTo(s, s * .45); g.closePath();
    g.rect(-s, s * .55, 2 * s, s * .28);
    for (const [x, y] of [[-s, -s * .45], [0, -s * .75], [s, -s * .45]]) { g.moveTo(x + s * .14, y); g.arc(x, y, s * .14, 0, TAU); }
  } else if (kind === 'fleur') {
    g.moveTo(0, -s); g.bezierCurveTo(s * .42, -s * .55, s * .32, -s * .05, 0, s * .3); g.bezierCurveTo(-s * .32, -s * .05, -s * .42, -s * .55, 0, -s);
    for (const sd of [-1, 1]) { g.moveTo(sd * s * .12, s * .25); g.bezierCurveTo(sd * s * .2, -s * .45, sd * s * 1.05, -s * .55, sd * s * .9, s * .02); g.bezierCurveTo(sd * s * .8, s * .25, sd * s * .55, s * .1, sd * s * .5, -s * .05); g.bezierCurveTo(sd * s * .45, s * .2, sd * s * .3, s * .3, sd * s * .12, s * .25); }
    g.rect(-s * .5, s * .22, s, s * .17);
    g.moveTo(-s * .18, s * .39); g.lineTo(s * .18, s * .39); g.lineTo(0, s * .95); g.closePath();
  } else if (kind === 'sun') {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = a + TAU / 24, c = a - TAU / 24; g.moveTo(Math.cos(c) * s * .5, Math.sin(c) * s * .5); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(b) * s * .5, Math.sin(b) * s * .5); }
    g.moveTo(s * .55, 0); g.arc(0, 0, s * .55, 0, TAU);
  } else if (kind === 'cross') {
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; const p = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
      const q = [p(-s * .12, -s * .12), p(-s * .4, -s), p(s * .4, -s), p(s * .12, -s * .12)]; g.moveTo(...q[0]); q.slice(1).forEach(v => g.lineTo(...v)); g.closePath(); }
    g.rect(-s * .14, -s * .14, s * .28, s * .28);
  } else if (kind === 'tower') {
    g.rect(-s * .55, -s * .45, s * 1.1, s * 1.35);
    for (let i = 0; i < 4; i++) g.rect(-s * .65 + i * s * .38, -s * .8, s * .24, s * .4);
    g.rect(-s * .65, -s * .5, s * 1.3, s * .12);
  } else if (kind === 'drop') {
    g.moveTo(0, -s); g.bezierCurveTo(s * .25, -s * .4, s * .7, 0, s * .6, s * .4); g.arc(0, s * .4, s * .6, 0, PI); g.bezierCurveTo(-s * .7, 0, -s * .25, -s * .4, 0, -s);
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? s * .42 : s; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
  } else { // 'key' / fallback: circle
    g.arc(0, 0, s * .8, 0, TAU);
  }
}
export function drawEmblem(g, kind, cx, cy, s, fill = PAL.gold, stroke = 'rgba(40,20,5,.7)') {
  g.save(); g.translate(cx, cy); emblemPath(g, kind, s); g.fillStyle = fill; g.fill('nonzero');
  g.lineWidth = Math.max(2, s * .06); g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke();
  if (kind === 'tower') { g.beginPath(); g.moveTo(-s * .2, s * .9); g.lineTo(-s * .2, s * .45); g.arc(0, s * .45, s * .2, PI, 0); g.lineTo(s * .2, s * .9); g.fillStyle = stroke; g.fill(); }
  if (kind === 'drop') { g.beginPath(); g.ellipse(-s * .2, s * .25, s * .12, s * .22, -.4, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); }
  g.restore();
}
// vertical fold shading stripes for cloth
function foldShade(g, w, h, folds = 6, k = .18) {
  for (let x = 0; x < w; x += 2) { const v = Math.sin(x / w * TAU * folds); g.fillStyle = v > 0 ? `rgba(255,240,220,${v * k * .5})` : `rgba(0,0,0,${-v * k})`; g.fillRect(x, 0, 2, h); }
}

// ---------------------------------------------------------------- flames / glow
let _flameGeo, _glowTex;
function flameGeo() {
  if (!_flameGeo) { const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push(new THREE.Vector2(Math.sin(PI * Math.pow(t, .7)) * .32 * (1 - t * .35), t)); } _flameGeo = new THREE.LatheGeometry(p, 8); }
  return _flameGeo;
}
function glowTex() {
  return _glowTex || (_glowTex = ptex('glow', 64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
}
const _fm = {};
const flameMat = (k) => _fm[k] || (_fm[k] = new THREE.MeshBasicMaterial({ color: k === 'core' ? new THREE.Color(4, 3.3, 2) : new THREE.Color(3.2, 1.6, .45), toneMapped: false, transparent: k !== 'core', opacity: .92 }));
const _gm = new Map();
function glowMat(color = '#FFB04A', op = .55) { const k = color + op; if (!_gm.has(k)) _gm.set(k, new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); return _gm.get(k); }
/** Adds a flame (height in meters) at (x,y,z) = flame base; registered for flicker. */
export function addFlame(g, x, y, z, height = .07, { glow = 1, color = '#FFB04A' } = {}) {
  const f = new THREE.Mesh(flameGeo(), flameMat('outer')); f.position.set(x, y, z); f.scale.set(height * .9, height, height * .9);
  const c = new THREE.Mesh(flameGeo(), flameMat('core')); c.scale.set(.55, .5, .55); c.position.y = .02; f.add(c); g.add(f);
  if (glow) { const s = new THREE.Sprite(glowMat(color, .5 * glow)); s.position.set(x, y + height * .45, z); s.scale.setScalar(height * 4.5 * glow); g.add(s); f.userData.glow = s; }
  f.userData.h = height; (g.userData.flames || (g.userData.flames = [])).push(f);
  return f;
}
function addLight(g, x, y, z, { color = '#FFB45A', intensity = 3, distance = 6, decay = 1.6, shadow = false } = {}) {
  const l = new THREE.PointLight(color, intensity, distance, decay); l.position.set(x, y, z); l.castShadow = shadow; l.userData.base = intensity; g.add(l);
  (g.userData.lights || (g.userData.lights = [])).push(l); return l;
}
function animate(g, seed = 1) {
  g.userData.update = (t) => {
    (g.userData.flames || []).forEach((f, i) => {
      const h = f.userData.h, k = 1 + .1 * Math.sin(t * 17 + i * 2.1 + seed) + .07 * Math.sin(t * 29 + i * 5.3);
      f.scale.set(h * .9 * (2 - k) ** .5, h * k, h * .9 * (2 - k) ** .5); f.rotation.z = .08 * Math.sin(t * 11 + i * 3.7);
      if (f.userData.glow) f.userData.glow.material.opacity; // shared material, keep
    });
    (g.userData.lights || []).forEach((l, i) => { l.intensity = l.userData.base * (1 + .08 * Math.sin(t * 13 + i * 1.3 + seed) + .05 * Math.sin(t * 31 + i)); });
  };
  return g;
}
/** Call every frame: updates all flickering flames/lights/motes under root. */
export function updateProps(root, t) { root.traverse(o => { if (o.userData && o.userData.update) o.userData.update(t); }); }
/** Triangle count of a group (instancing counted per instance). */
export function triCount(root) {
  let n = 0; root.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; const tri = (g.index ? g.index.count : g.attributes.position.count) / 3; n += tri * (o.isInstancedMesh ? o.count : 1); } }); return Math.round(n);
}
const G = (name) => { const g = new THREE.Group(); g.name = name; return g; };

// =====================================================================================================
// LIGHTING PROPS
// =====================================================================================================
/** candle (cream wax + drip + flame). y=0 at candle base. */
export function candle({ h = .22, r = .03, color = PAL.cream, flame = true, seed = 1 } = {}) {
  const g = G('candle'); const wax = mat(color, { roughness: .5 });
  Cy(g, r, r * 1.04, h, wax, 0, h / 2, 0, 10);
  scl(Sp(g, r * .55, wax, r * .6, h - r * .4, 0, 6, 4), .6, 1.6, .6);
  Cy(g, .003, .003, .02, mat('#222'), 0, h + .01, 0, 4);
  if (flame) addFlame(g, 0, h + .012, 0, r * 2.4);
  return animate(g, seed);
}
/** Cluster of candles of varied height on a pewter plate / melted wax. y=0 at floor or table top. */
export function candleCluster({ count = 7, radius = .22, minH = .1, maxH = .45, plate = true, light = false, seed = 2 } = {}) {
  const g = G('candleCluster'); const R = rng(seed);
  if (plate) { Cy(g, radius * 1.15, radius * 1.2, .03, metal('#8E8A80', .4), 0, .015, 0, 20); }
  const wax = mat(PAL.cream, { roughness: .5 }); const base = plate ? .03 : 0;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + R() * .4, d = radius * Math.sqrt((i + .5) / count) * .85, x = Math.cos(a) * d, z = Math.sin(a) * d;
    const h = R.range(minH, maxH) * (1 - d / radius * .4), r = R.range(.022, .038);
    Cy(g, r, r * 1.08, h, wax, x, base + h / 2, z, 10);
    scl(Sp(g, r * .5, wax, x + r * .7, base + h - r * .5, z, 6, 4), .6, 2, .6);
    scl(Sp(g, r * 1.6, wax, x, base, z, 8, 4), 1, .25, 1);
    addFlame(g, x, base + h + .006, z, r * 2.3, { glow: .8 });
  }
  if (light) addLight(g, 0, maxH + .2, 0, { intensity: 2.5, distance: 4 });
  return animate(g, seed);
}
/** Wrought-iron ring chandelier. y=0 is the CEILING attach point; hangs down by `drop`. */
export function chandelier({ radius = 1.0, arms = 8, tiers = 2, drop = 2.2, color = PAL.iron, gold = true, light = true, lightIntensity = 14, lightDistance = 14, seed = 3 } = {}) {
  const g = G('chandelier'); const iron = mat(color, { metalness: .6, roughness: .45 }); const trim = gold ? goldM() : iron; const wax = mat(PAL.cream, { roughness: .5 });
  // chain
  const links = []; const L = drop - .35;
  for (let i = 0, y = -.05; y > -L; i++, y -= .075) links.push({ p: [0, y, 0], r: [0, i % 2 ? PI / 2 : 0, 0] });
  inst(g, cached('chainlink', () => new THREE.TorusGeometry(.035, .01, 4, 8)), iron, links);
  const hub = -drop; Sp(g, .09, trim, 0, hub + .25, 0, 10, 8);
  scl(Sp(g, .13, iron, 0, hub, 0, 10, 8), 1, 1.3, 1); scl(Sp(g, .05, trim, 0, hub - .17, 0, 8, 6), 1, 1.4, 1);
  for (let t = 0; t < tiers; t++) {
    const R = radius * (1 - t * .42), y = hub + t * .42, n = Math.max(4, Math.round(arms * (1 - t * .35)));
    rot(To(g, R, .028, iron, 0, y, 0, 6, 32), PI / 2); rot(To(g, R * .96, .012, trim, 0, y - .05, 0, 4, 32), PI / 2);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + t * .3, x = Math.cos(a) * R, z = Math.sin(a) * R;
      const spoke = B(g, R, .025, .025, iron, x / 2, y + .05 * (1 - t), z / 2, .008); spoke.rotation.y = -a; spoke.rotation.z = .05;
      Cy(g, .05, .03, .04, trim, x, y + .03, z, 8); Sp(g, .02, trim, x, y - .04, z, 6, 4);
      const h = .16 + (i % 2) * .03; Cy(g, .022, .022, h, wax, x, y + .05 + h / 2, z, 8);
      addFlame(g, x, y + .05 + h + .005, z, .07, { glow: 1 });
    }
    // drop finials
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU + t * .3; scl(Sp(g, .03, trim, Math.cos(a) * R, y - .1, Math.sin(a) * R, 6, 4), 1, 1.8, 1); }
  }
  if (light) addLight(g, 0, hub + .1, 0, { intensity: lightIntensity, distance: lightDistance, decay: 1.6 });
  return animate(g, seed);
}
/** Wall sconce: back plate + curved arm(s) + candles. Wall at z=0, y=0 at back-plate center. */
export function wallSconce({ arms = 2, color = PAL.brass, plate = 'shield', light = false, lightIntensity = 3, seed = 4 } = {}) {
  const g = G('wallSconce'); const m = mat(color, { metalness: .75, roughness: .3 }); const wax = mat(PAL.cream, { roughness: .5 });
  if (plate === 'shield') { const p = B(g, .2, .34, .04, m, 0, 0, .02, .03); scl(Sp(g, .1, m, 0, -.17, .02, 8, 6), 1, 1.2, .3); }
  else B(g, .18, .26, .04, m, 0, 0, .02, .05);
  Sp(g, .045, mat(PAL.red, { roughness: .3, metalness: .2 }), 0, .02, .05, 8, 6);
  const offs = arms === 1 ? [0] : arms === 2 ? [-1, 1] : [-1, 0, 1];
  offs.forEach((o, i) => {
    const arm = To(g, .12, .014, m, o * .1, -.02, .12, 5, 10, PI / 2); arm.rotation.set(0, PI / 2 + o * .5, PI);
    const x = o * .17, z = .26 - Math.abs(o) * .04, y = -.02 - .12;
    Cy(g, .045, .025, .04, m, x, y + .14, z, 10); Cy(g, .055, .055, .01, m, x, y + .16, z, 12);
    const h = .18 + (o === 0 ? .04 : 0); Cy(g, .022, .022, h, wax, x, y + .165 + h / 2, z, 8);
    addFlame(g, x, y + .17 + h, z, .07);
  });
  if (light) addLight(g, 0, .25, .4, { intensity: lightIntensity, distance: 5 });
  return animate(g, seed);
}
/** Wall torch in iron bracket. Wall at z=0, y=0 at the bracket. */
export function torch({ length = .55, flameH = .28, light = false, lightIntensity = 5, seed = 5 } = {}) {
  const g = G('torch'); const iron = ironM(); const wood = mat('#6B4226', { map: woodTex('#6B4226', { planks: 2, vertical: true, seed }) });
  B(g, .12, .22, .03, iron, 0, 0, .015, .02); B(g, .03, .03, .2, iron, 0, 0, .1, .01);
  rot(To(g, .05, .012, iron, 0, 0, .2, 5, 14), PI / 2);
  const t = new THREE.Group(); t.position.set(0, .0, .22); t.rotation.x = .28; g.add(t);
  Cy(t, .035, .025, length, wood, 0, length * .3, 0, 8);
  for (const y of [.05, .2]) To(t, .037, .008, iron, 0, y, 0, 4, 10).rotation.x = PI / 2;
  // iron cup + cloth wrap
  Cy(t, .075, .04, .12, iron, 0, length * .3 + length / 2 + .02, 0, 8, true);
  scl(Sp(t, .06, mat('#3B2A1C', { roughness: 1 }), 0, length * .8 + .04, 0, 8, 6), 1, .8, 1);
  addFlame(t, 0, length * .8 + .06, 0, flameH, { glow: 1.1, color: '#FF9A3A' });
  addFlame(t, .03, length * .8 + .05, .02, flameH * .6, { glow: 0 }); addFlame(t, -.03, length * .8 + .05, -.01, flameH * .55, { glow: 0 });
  if (light) addLight(g, 0, length * .9, .45, { intensity: lightIntensity, distance: 7, color: '#FF9A40' });
  animate(t, seed); return animate(g, seed);
}

// =====================================================================================================
// TEXTILES
// =====================================================================================================
function bannerShape(g, w, h, bottom) {
  g.beginPath();
  if (bottom === 'point') { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .8); g.lineTo(w / 2, h); g.lineTo(0, h * .8); }
  else if (bottom === 'swallow') { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h * .82); g.lineTo(0, h); }
  else if (bottom === 'fringe') { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .94); const n = 24; for (let i = n; i >= 0; i--) g.lineTo(i / n * w, h * (i % 2 ? 1 : .94)); }
  else if (bottom === 'scallop') { g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .9); const n = 4; for (let i = n; i > 0; i--) g.arc((i - .5) / n * w, h * .9, w / n / 2, 0, PI); }
  else g.rect(0, 0, w, h);
  g.closePath();
}
/** Texture for banners/tapestries (alpha-cut bottom). */
export function bannerTex({ color = PAL.red, trim = PAL.gold, emblem = 'crown', emblemColor = PAL.gold, bottom = 'point', pattern = 'plain', field2 = null, seed = 1, aspect = 2 } = {}) {
  const W = 256, Hh = Math.round(256 * Math.min(4, Math.max(.5, aspect)));
  return ptex(`ban${color}${trim}${emblem}${emblemColor}${bottom}${pattern}${field2}${seed}${Hh}`, W, Hh, (g, w, h) => {
    const R = rng(seed); bannerShape(g, w, h, bottom); g.save(); g.clip();
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const c2 = field2 || shade(color, -.08);
    if (pattern === 'tapestry') {
      g.fillStyle = c2; const s = 32;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.beginPath(); g.moveTo(x + s / 2, y + 4); g.lineTo(x + s - 4, y + s / 2); g.lineTo(x + s / 2, y + s - 4); g.lineTo(x + 4, y + s / 2); g.fill(); }
      g.fillStyle = shade(trim, -.1); for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
      // trees / vines
      for (let i = 0; i < 6; i++) { const x = R.range(30, w - 30), y = R.range(h * .55, h * .85); g.fillStyle = shade(PAL.green, R.range(-.05, .05)); g.beginPath(); g.arc(x, y - 18, 16, 0, TAU); g.fill(); g.fillStyle = '#4a2e18'; g.fillRect(x - 3, y - 6, 6, 20); }
    } else if (pattern === 'quartered') {
      g.fillStyle = c2; g.fillRect(w / 2, 0, w / 2, h / 2); g.fillRect(0, h / 2, w / 2, h / 2);
    } else if (pattern === 'chevron') {
      g.fillStyle = c2; for (let y = h * .55; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y - 30); g.lineTo(w, y); g.lineTo(w, y + 18); g.lineTo(w / 2, y - 12); g.lineTo(0, y + 18); g.fill(); }
    } else if (pattern === 'stripes') {
      g.fillStyle = c2; for (let x = 0; x < w; x += 64) g.fillRect(x + 32, 0, 32, h);
    }
    foldShade(g, w, h, 5, .16);
    // trim
    bannerShape(g, w, h, bottom); g.strokeStyle = trim; g.lineWidth = 26; g.lineJoin = 'round'; g.stroke();
    bannerShape(g, w, h, bottom); g.strokeStyle = 'rgba(60,30,5,.6)'; g.lineWidth = 34; g.globalCompositeOperation = 'source-atop'; g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]); g.globalCompositeOperation = 'source-over';
    g.fillStyle = shade(trim, -.15); g.fillRect(0, 0, w, 22);
    if (emblem) {
      const ey = pattern === 'tapestry' ? h * .3 : h * .36;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(w / 2, ey, w * .33, 0, TAU); g.fill();
      g.strokeStyle = trim; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, ey, w * .33, 0, TAU); g.stroke();
      drawEmblem(g, emblem, w / 2, ey, w * .22, emblemColor);
    }
    g.restore();
  });
}
function waveGeo(w, h, segX, segY, amp, waves, phase) {
  const geo = new THREE.PlaneGeometry(w, h, segX, segY); geo.translate(0, -h / 2, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5, v = -p.getY(i) / h; p.setZ(i, amp * Math.sin(u * TAU * waves + phase) * (.35 + .65 * v) + amp * .8); }
  geo.computeVertexNormals(); return geo;
}
function clothMesh(g, geo, map, x, y, z) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, roughness: .85 });
  const o = mk(g, geo, m, x, y, z); o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .5 }); return o;
}
/** Hanging banner on a rod with emblem. Wall at z=0, y=0 at the rod (banner hangs down by h). */
export function banner({ w = 1.4, h = 3.4, color = PAL.red, trim = PAL.gold, emblem = 'crown', emblemColor = PAL.gold, bottom = 'point', pattern = 'plain', field2 = null, rod = true, wave = .04, seed = 6 } = {}) {
  const g = G('banner');
  const map = bannerTex({ color, trim, emblem, emblemColor, bottom, pattern, field2, seed, aspect: h / w });
  clothMesh(g, waveGeo(w, h, 8, 12, wave, 2, seed), map, 0, -.02, .02);
  if (rod) {
    const wd = mat(PAL.darkWood); const gm = goldM();
    rot(Cy(g, .035, .035, w + .3, wd, 0, 0, .09, 10), 0, 0, PI / 2);
    for (const s of [-1, 1]) { scl(Sp(g, .06, gm, s * (w / 2 + .18), 0, .09, 10, 8), 1, 1.2, 1); B(g, .04, .1, .1, ironM(), s * (w / 2 - .05), .04, .05, .01); }
    // tassel cords
    for (const s of [-1, 1]) { const c = Cy(g, .008, .008, .5, gm, s * (w / 2 + .1), -.25, .1, 4); scl(mk(g, cylGeo(.0, .04, .12, 8), gm, s * (w / 2 + .1), -.55, .1), 1); }
  }
  return g;
}
/** Wide patterned tapestry with fringe. Same anchoring as banner. */
export function tapestry({ w = 3, h = 2.2, color = PAL.navy, field2 = '#2D4A8A', trim = PAL.gold, emblem = 'sun', emblemColor = PAL.gold, seed = 7 } = {}) {
  return Object.assign(banner({ w, h, color, field2, trim, emblem, emblemColor, bottom: 'fringe', pattern: 'tapestry', wave: .025, seed }), { name: 'tapestry' });
}
function curtainTex(color, trim, valance = false) {
  return ptex(`curt${color}${trim}${valance}`, 256, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); foldShade(g, w, h, valance ? 8 : 3, .12);
    g.fillStyle = trim; g.fillRect(0, h - 22, w, 14); g.fillStyle = shade(trim, -.2); for (let x = 0; x < w; x += 6) g.fillRect(x, h - 8, 3, 8);
    if (!valance) { g.fillStyle = trim; g.fillRect(w - 16, 0, 12, h); }
    else { g.fillStyle = trim; g.fillRect(0, 0, w, 6); for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, h * .45, 5, 0, TAU); g.fill(); } }
  });
}
function drapeGeo(w, h, folds, gatherV, gatherK, amp) {
  const geo = new THREE.PlaneGeometry(1, 1, folds * 6, 18), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + .5, v = p.getY(i) + .5;
    const gd = Math.exp(-Math.pow((v - gatherV) / .2, 2)); let frac = 1 - (1 - gatherK) * gd; if (v < gatherV) frac = Math.max(frac, gatherK + (1 - gatherK) * .55 * Math.min(1, (gatherV - v) / .35));
    const a = amp * (1 + 1.6 * (1 - frac));
    p.setXYZ(i, u * w * frac, v * h - h, a * Math.sin(u * folds * TAU) + a + .02 + (1 - frac) * .08);
  }
  geo.computeVertexNormals(); return geo;
}
/** Pair of tied-back drapes + scalloped valance for a window of width w. Wall at z=0, y=0 at the top rod. */
export function curtains({ w = 2.2, h = 4.4, color = PAL.crimson, trim = PAL.gold, folds = 5, gather = .38, gatherK = .3, tie = true, valance = true, seed = 8 } = {}) {
  const g = G('curtains'); const map = curtainTex(color, trim); const pw = w * .62;
  for (const s of [-1, 1]) {
    const geo = drapeGeo(pw, h, folds, tie ? gather : .5, tie ? gatherK : .85, .05);
    const m = mk(g, geo, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .8 }), s * (w / 2 + .12), -.05, 0);
    if (s > 0) m.scale.x = -1;
    if (tie) { const tx = s * (w / 2 + .12 - pw * gatherK * .55), ty = -.05 - h * (1 - gather); const tr = rot(To(g, .1, .03, goldM(), tx, ty, .2, 6, 14), PI / 2.4, 0, 0); scl(tr, 1.3, 1, .8);
      scl(mk(g, cylGeo(0, .05, .18, 8), goldM(), tx + s * .05, ty - .17, .25), 1); }
  }
  const gm = goldM(); rot(Cy(g, .035, .035, w + .8, gm, 0, 0, .14, 10), 0, 0, PI / 2);
  for (const s of [-1, 1]) Sp(g, .07, gm, s * (w / 2 + .42), 0, .14, 10, 8);
  if (valance) {
    const W2 = w + .6, hv = .55, sw = 3, geo = new THREE.PlaneGeometry(1, 1, sw * 10, 4), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, t = .5 - p.getY(i); const dep = hv * .55 + hv * .45 * Math.sin(PI * ((u * sw) % 1)); p.setXYZ(i, (u - .5) * W2, -t * dep, .16 + .05 * Math.sin(u * sw * 8 * PI) * t + t * .06); }
    geo.computeVertexNormals(); mk(g, geo, new THREE.MeshStandardMaterial({ map: curtainTex(color, trim, true), side: THREE.DoubleSide, roughness: .8 }), 0, .05, 0);
  }
  return g;
}
function rugTex(pattern, cols, seed, aspect) {
  const W = 512, H = Math.round(Math.min(1024, Math.max(256, 512 * aspect)));
  return ptex(`rug${pattern}${cols}${seed}${H}`, W, pattern === 'round' ? W : H, (g, w, h) => {
    const [field, border, accent, light] = cols; const R = rng(seed);
    if (pattern === 'round') {
      const cx = w / 2, cy = h / 2; const rings = [border, light, accent, field, border, light, accent];
      rings.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, w / 2 * (1 - i * .13), 0, TAU); g.fill(); });
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.fillStyle = i % 2 ? accent : light; g.save(); g.translate(cx + Math.cos(a) * w * .43, cy + Math.sin(a) * w * .43); g.rotate(a); g.fillRect(-8, -8, 16, 16); g.restore(); }
      drawEmblem(g, 'star', cx, cy, w * .1, light, 'rgba(0,0,0,.3)');
      return;
    }
    g.fillStyle = border; g.fillRect(0, 0, w, h);
    const b1 = w * .05, b2 = w * .1;
    g.fillStyle = light; g.fillRect(b1 * .5, b1 * .5, w - b1, h - b1);
    g.fillStyle = border; g.fillRect(b1 * .7, b1 * .7, w - b1 * 1.4, h - b1 * 1.4);
    // motif band
    g.fillStyle = accent;
    for (let x = b1; x < w - b1; x += 22) for (const y of [b1 * 1.4, h - b1 * 1.4]) { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); }
    for (let y = b1; y < h - b1; y += 22) for (const x of [b1 * 1.4, w - b1 * 1.4]) { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); }
    g.fillStyle = light; g.fillRect(b2, b2, w - 2 * b2, h - 2 * b2);
    g.fillStyle = field; g.fillRect(b2 + 6, b2 + 6, w - 2 * b2 - 12, h - 2 * b2 - 12);
    if (pattern === 'stripes') {
      for (let y = b2 + 20, i = 0; y < h - b2 - 20; y += 36, i++) { g.fillStyle = [accent, light, border][i % 3]; for (let x = b2 + 10; x < w - b2 - 10; x += 28) { g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 14, y - 6); g.lineTo(x + 28, y + 10); g.lineTo(x + 28, y + 16); g.lineTo(x + 14, y); g.lineTo(x, y + 16); g.fill(); } }
      return;
    }
    // scattered small motifs
    g.strokeStyle = shade(field, .12); g.lineWidth = 3;
    for (let y = b2 + 30; y < h - b2 - 20; y += 46) for (let x = b2 + 30 + ((y / 46) % 2) * 23; x < w - b2 - 20; x += 46) { g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.closePath(); g.stroke(); }
    // central medallion
    const cx = w / 2, cy = h / 2, mr = Math.min(w, h) * .26;
    [[border, 1], [light, .82], [accent, .66], [field, .45], [light, .25]].forEach(([c, k]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = mr * k * (i % 2 ? .78 : 1); g.lineTo(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * (h > w * 1.2 ? 1.4 : 1)); } g.fill(); });
    // corners
    for (const [x, y] of [[b2, b2], [w - b2, b2], [b2, h - b2], [w - b2, h - b2]]) { g.fillStyle = accent; g.beginPath(); g.arc(x, y, mr * .45, 0, TAU); g.fill(); g.fillStyle = light; g.beginPath(); g.arc(x, y, mr * .25, 0, TAU); g.fill(); }
    // wear
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${R() * .04})`; g.fillRect(R() * w, R() * h, R.range(2, 10), 2); }
  });
}
/** Patterned rug lying on the floor (y=0). pattern: 'medallion'|'stripes'|'round'. */
export function rug({ w = 3, d = 4.5, pattern = 'medallion', colors = ['#9E1F2A', '#1F2F5C', '#E3A93A', '#F0DDB0'], tassels = true, seed = 9 } = {}) {
  const g = G('rug'); const map = rugTex(pattern, colors, seed, d / w); const m = mat('#fff', { map, roughness: .95 });
  if (pattern === 'round') { mk(g, cylGeo(w / 2, w / 2, .025, 48), m, 0, .0125, 0).castShadow = false; return g; }
  mk(g, rbGeo(w, .025, d, .012, 1), m, 0, .0125, 0).castShadow = false;
  if (tassels) { const it = []; for (const s of [-1, 1]) for (let x = -w / 2 + .05; x <= w / 2 - .04; x += .07) it.push({ p: [x, .008, s * (d / 2 + .05)], s: [.02, .012, .1] }); inst(g, cached('ub', () => new THREE.BoxGeometry(1, 1, 1)), mat(colors[3], { roughness: 1 }), it, false); }
  return g;
}

// =====================================================================================================
// FURNITURE
// =====================================================================================================
const unitBox = () => cached('ub', () => new THREE.BoxGeometry(1, 1, 1));
/** Bookshelf filled with varied books (instanced), stacks, and a few trinkets. Floor pivot, front +z. */
export function bookshelf({ w = 1.6, h = 2.3, d = .42, shelves = 5, wood = '#6B4226', seed = 10, fill = .92 } = {}) {
  const g = G('bookshelf'); const R = rng(seed); const wm = mat('#fff', { map: woodTex(wood, { planks: 3, seed }) }); const dark = mat(shade(wood, -.15));
  for (const s of [-1, 1]) B(g, .08, h, d, wm, s * (w / 2 - .04), h / 2, 0, .02);
  B(g, w + .12, .1, d + .08, wm, 0, h + .02, .01, .03); B(g, w + .04, .05, d + .04, wm, 0, h - .05, .01, .015);
  B(g, w, .12, d, dark, 0, .06, 0, .02);
  B(g, w - .1, h - .1, .03, dark, 0, h / 2, -d / 2 + .02, .01);
  const sh = (h - .2) / shelves, books = [], bands = [];
  for (let s = 0; s < shelves; s++) {
    const y0 = .12 + s * sh; B(g, w - .12, .035, d - .03, wm, 0, y0, .01, .01);
    let x = -w / 2 + .1; const xe = w / 2 - .1; const top = y0 + .0175;
    while (x < xe - .04) {
      const r = R();
      if (r > fill) { // trinket
        const kind = R.int(0, 2), cx = x + .08;
        if (kind === 0) { scl(Sp(g, .06, mat(R.pick(['#3F8FC4', '#2F7A4F', '#B3242C']), { roughness: .2, metalness: .1 }), cx, top + .06, 0, 10, 8), 1, 1.1, 1); Cy(g, .02, .025, .04, mat(PAL.cream), cx, top + .14, 0, 8); }
        else if (kind === 1) { Cy(g, .05, .04, .1, mat(PAL.brass, { metalness: .7, roughness: .3 }), cx, top + .05, 0, 10); }
        else { Sp(g, .055, mat('#EFE6D2', { roughness: .6 }), cx, top + .055, 0, 10, 8); }
        x += .17; continue;
      }
      if (r < .14 && xe - x > .3) { // horizontal stack
        const n = R.int(2, 5); let y = top; const bw = R.range(.2, .26);
        for (let k = 0; k < n; k++) { const bh = R.range(.035, .055); books.push({ p: [x + bw / 2 + R.range(-.01, .01), y + bh / 2, R.range(-.02, .02)], r: [0, R.range(-.15, .15), 0], s: [bw, bh, d * R.range(.6, .75)], c: R.pick(BOOK_COLS) }); y += bh; }
        x += bw + .02; continue;
      }
      const bw = R.range(.035, .075), bh = sh * R.range(.55, .85), bd = d * R.range(.62, .82);
      let rz = 0, xx = x + bw / 2;
      if (R() < .07 && xe - x > .2) { rz = -R.range(.2, .35); xx += Math.sin(-rz) * bh / 2; }
      const c = R.pick(BOOK_COLS);
      books.push({ p: [xx, top + bh / 2 * Math.cos(rz), .03 - (d * .8 - bd) / 2], r: [0, 0, rz], s: [bw, bh, bd], c });
      if (R() < .55) for (const fy of [.2, .78]) bands.push({ p: [xx - Math.sin(rz) * bh * (fy - .5), top + bh * fy * Math.cos(rz), .03 - (d * .8 - bd) / 2 + bd / 2 + .002], r: [0, 0, rz], s: [bw * .9, .012, .006] });
      x += bw * (rz ? 2.2 : 1) + .002;
    }
  }
  inst(g, unitBox(), mat('#fff', { roughness: .65 }), books);
  inst(g, unitBox(), goldM(), bands, false);
  return g;
}
/** Pile of rolled scrolls ('pile') or a basket of upright scrolls ('basket'). Floor/table pivot. */
export function scrollPile({ count = 9, mode = 'pile', seed = 11 } = {}) {
  const g = G('scrollPile'); const R = rng(seed); const pm = mat('#fff', { roughness: .85 });
  const rolls = [], rods = [], knobs = [], ribbons = [];
  const add = (p, r, len, rad, up = false) => {
    rolls.push({ p, r, s: [rad, len, rad], c: shade(PAL.parchment, R.range(-.06, .04)) });
    const ax = up ? [0, 1, 0] : (r[2] ? [1, 0, 0] : [0, 0, 1]);
    rods.push({ p, r, s: [rad * .35, len + .06, rad * .35] });
    for (const s of [-1, 1]) knobs.push({ p: [p[0] + ax[0] * s * (len / 2 + .035), p[1] + ax[1] * s * (len / 2 + .035), p[2] + ax[2] * s * (len / 2 + .035)], s: rad * .5 });
    if (R() < .6) ribbons.push({ p, r: up ? [PI / 2, 0, 0] : (r[2] ? [0, PI / 2, 0] : [0, 0, 0]), s: rad * 1.05, c: R.pick([PAL.red, PAL.blue, PAL.gold, PAL.green]) });
  };
  if (mode === 'basket') {
    const br = .22; Cy(g, br, br * .85, .34, mat('#B88A4A', { map: woodTex('#B88A4A', { planks: 8, vertical: true, seed }), side: THREE.DoubleSide }), 0, .17, 0, 16, true);
    rot(To(g, br, .02, mat('#8A6232'), 0, .34, 0, 5, 20), PI / 2); Cy(g, br * .85, br * .85, .02, mat('#5A3A22'), 0, .01, 0, 16);
    for (let i = 0; i < count; i++) { const a = i * 2.4, d = br * .55 * Math.sqrt((i + .5) / count), len = R.range(.4, .6), rad = R.range(.028, .04); const tx = R.range(-.2, .2), tz = R.range(-.2, .2); add([Math.cos(a) * d, len / 2 + .02, Math.sin(a) * d], [tx, 0, tz], len, rad, true); }
  } else {
    let row = Math.ceil((Math.sqrt(8 * count + 1) - 1) / 2), y = 0, n = 0;
    while (n < count && row > 0) {
      const rad = .04; for (let i = 0; i < row && n < count; i++, n++) { const len = R.range(.38, .55); add([(i - (row - 1) / 2) * rad * 2.05 + R.range(-.01, .01), y + rad, R.range(-.06, .06)], [PI / 2, R.range(-.2, .2), 0], len, R.range(.034, .042)); }
      y += rad * 1.75; row--;
    }
  }
  inst(g, cylGeo(1, 1, 1, 10), pm, rolls);
  inst(g, cylGeo(1, 1, 1, 6), mat('#4A2E18'), rods);
  inst(g, sphGeo(1, 6, 4), goldM(), knobs);
  inst(g, cached('ribbon', () => new THREE.TorusGeometry(1, .12, 4, 12)), mat('#fff', { roughness: .6 }), ribbons, false);
  return g;
}
function globeTex(seed) {
  return ptex('globe' + seed, 512, 256, (g, w, h) => {
    const R = rng(seed); g.fillStyle = '#2E7DBA'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.arc(x, y, 6, PI * 1.1, PI * 1.9); g.stroke(); }
    for (let k = 0; k < 9; k++) {
      const cx = R() * w, cy = R.range(.18, .82) * h, rr = R.range(25, 60); const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; pts.push([cx + Math.cos(a) * rr * R.range(.55, 1.2) * 1.4, cy + Math.sin(a) * rr * R.range(.55, 1.2)]); }
      g.fillStyle = '#DCC07A'; g.strokeStyle = '#6E5326'; g.lineWidth = 3; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#6FAE4A'; g.beginPath(); pts.forEach(p => g.lineTo(cx + (p[0] - cx) * .65, cy + (p[1] - cy) * .65)); g.closePath(); g.fill();
    }
    g.strokeStyle = 'rgba(40,30,20,.35)'; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); } for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); }
    g.fillStyle = 'rgba(255,220,150,.12)'; g.fillRect(0, 0, w, h);
  });
}
/** Floor-standing (or table, small:true) globe with brass meridian. */
export function globe({ r = .32, standH = .8, small = false, seed = 12 } = {}) {
  const g = G('globe'); const wm = mat('#6B4226', { roughness: .55 }); const br = mat(PAL.brass, { metalness: .8, roughness: .28 });
  const cy = small ? r + .12 : standH + r * .45;
  if (small) { Cy(g, r * .5, r * .6, .04, wm, 0, .02, 0, 14); Cy(g, .02, .03, .1, br, 0, .09, 0, 8); }
  else {
    rot(To(g, r * 1.12, .035, wm, 0, cy, 0, 6, 32), PI / 2);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const leg = B(g, .06, cy + .05, .06, wm, Math.cos(a) * r * .8, (cy) / 2, Math.sin(a) * r * .8, .02); leg.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); Sp(g, .05, wm, Math.cos(a) * r * 1.05, .04, Math.sin(a) * r * 1.05, 8, 6); }
    rot(To(g, r * .5, .02, wm, 0, .3, 0, 4, 20), PI / 2);
  }
  const piv = new THREE.Group(); piv.position.set(0, cy, 0); piv.rotation.z = .4; g.add(piv);
  rot(mk(piv, sphGeo(r, 28, 18), mat('#fff', { map: globeTex(seed), roughness: .4 }), 0, 0, 0), 0, seed, 0);
  mk(piv, cached(`mer${r3(r)}`, () => new THREE.TorusGeometry(r * 1.06, .012, 4, 40, PI * 1.6)), br, 0, 0, 0).rotation.z = -PI * .3;
  Cy(piv, .008, .008, r * 2.25, br, 0, 0, 0, 6);
  return g;
}
const leafM = (c) => mat(c, { roughness: .6 });
/** Potted plant. kind: 'bush'|'topiary'|'fern'|'cypress'. Floor pivot. */
export function pottedPlant({ kind = 'bush', size = 1, pot = PAL.terracotta, leaf = PAL.leaf, seed = 13 } = {}) {
  const g = G('pottedPlant'); const R = rng(seed); const s = size;
  const pr = .2 * s, ph = .32 * s;
  La(g, [[0, 0], [pr * .75, 0], [pr * .8, ph * .1], [pr, ph * .85], [pr * 1.12, ph * .88], [pr * 1.14, ph], [pr * .95, ph], [pr * .9, ph * .92]], mat(pot, { roughness: .8 }), 0, 0, 0, 16);
  rot(To(g, pr * .93, .012 * s, mat(shade(pot, -.12)), 0, ph * .5, 0, 4, 20), PI / 2);
  Cy(g, pr * .9, pr * .9, .02, mat('#4A2E18', { roughness: 1 }), 0, ph * .9, 0, 14);
  const top = ph * .9;
  if (kind === 'topiary' || kind === 'cypress') {
    Cy(g, .02 * s, .025 * s, .5 * s, mat('#6B4226'), 0, top + .25 * s, 0, 6);
    if (kind === 'topiary') { mk(g, icoGeo(.26 * s, 2), leafM(leaf), 0, top + .62 * s, 0); mk(g, icoGeo(.16 * s, 1), leafM(shade(leaf, .05)), 0, top + .98 * s, 0); }
    else { scl(mk(g, icoGeo(.25 * s, 2), leafM(shade(leaf, -.08)), 0, top + .85 * s, 0), 1, 2.4, 1); }
  } else if (kind === 'fern') {
    const geo = cached('leafblade', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.09, .3, 0, 1); sh.quadraticCurveTo(-.09, .3, 0, 0); const gg = new THREE.ShapeGeometry(sh, 6); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * .6); } gg.computeVertexNormals(); return gg; });
    const lm = new THREE.MeshStandardMaterial({ color: leaf, roughness: .6, side: THREE.DoubleSide });
    for (let i = 0; i < 14; i++) { const a = i * 2.4 + R() * .3; const L = R.range(.55, .8) * s; const m = mk(g, geo, lm, 0, top, 0); m.scale.set(L * 1.6, L, L); m.rotation.set(0, a, 0, 'YXZ'); m.rotation.x = -R.range(.3, .8); }
  } else {
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = R.range(.05, .2) * s; const rr = R.range(.12, .2) * s; mk(g, icoGeo(rr, 1), leafM(shade(leaf, R.range(-.08, .06))), Math.cos(a) * d, top + rr * .6 + R.range(.05, .35) * s, Math.sin(a) * d); }
    for (let i = 0; i < 4; i++) { const a = R() * TAU; Sp(g, .03 * s, mat(R.pick(['#E8453A', '#F2C94C', '#F28AB2'])), Math.cos(a) * .2 * s, top + R.range(.2, .45) * s, Math.sin(a) * .2 * s, 6, 4); }
  }
  return g;
}
/** Wooden barrel with iron hoops. Floor pivot. lying:true rotates it onto its side. */
export function barrel({ h = .9, r = .32, wood = '#8A5A33', hoop = PAL.iron, lid = true, lying = false, seed = 14 } = {}) {
  const g = G('barrel'); const inner = new THREE.Group(); g.add(inner);
  const prof = []; for (let i = 0; i <= 8; i++) { const t = i / 8; prof.push([r * (.84 + .16 * Math.sin(PI * t)), t * h]); }
  const wm = mat('#fff', { map: woodTex(wood, { planks: 10, vertical: true, seed }, ), roughness: .7 });
  La(inner, [[0, .0], ...prof, [0, h]].map((p, i, a) => p), wm, 0, 0, 0, 18);
  if (lid) { const lt = mat('#fff', { map: woodTex(shade(wood, .05), { planks: 4, seed: seed + 1 }) }); Cy(inner, r * .8, r * .8, .02, lt, 0, h - .005, 0, 18); }
  const hm = mat(hoop, { metalness: .7, roughness: .4 });
  for (const t of [.08, .3, .7, .92]) { const rr = r * (.84 + .16 * Math.sin(PI * t)) + .008; rot(To(inner, rr, .014, hm, 0, t * h, 0, 4, 20), PI / 2); }
  if (lying) { inner.rotation.z = PI / 2; inner.position.set(h / 2, r * .98, 0); }
  return g;
}
/** Plank crate with frame battens and diagonal braces. Floor pivot. */
export function crate({ size = .7, w = null, h = null, d = null, wood = '#B0814A', seed = 15 } = {}) {
  const g = G('crate'); w = w || size; h = h || size; d = d || size;
  const map = woodTex(wood, { planks: 4, seed }); B(g, w * .96, h * .96, d * .96, mat('#fff', { map }), 0, h / 2, 0, .02);
  const fm = mat(shade(wood, -.12), { map: woodTex(shade(wood, -.12), { planks: 1, seed: seed + 3 }) }); const t = Math.min(w, h, d) * .12;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, t, h, t, fm, sx * (w / 2 - t / 2), h / 2, sz * (d / 2 - t / 2), .01);
  for (const sy of [0, 1]) for (const sz of [-1, 1]) { B(g, w, t, t, fm, 0, sy ? h - t / 2 : t / 2, sz * (d / 2 - t / 2), .01); B(g, t, t, d, fm, sz * (w / 2 - t / 2), sy ? h - t / 2 : t / 2, 0, .01); }
  const diag = Math.hypot(w - 2 * t, h - 2 * t), ang = Math.atan2(h - 2 * t, w - 2 * t);
  for (const sz of [-1, 1]) rot(B(g, diag, t * .9, t * .5, fm, 0, h / 2, sz * (d / 2 - t * .1), .01), 0, 0, sz * ang);
  const diag2 = Math.hypot(d - 2 * t, h - 2 * t), ang2 = Math.atan2(h - 2 * t, d - 2 * t);
  for (const sx of [-1, 1]) rot(B(g, t * .5, t * .9, diag2, fm, sx * (w / 2 - t * .1), h / 2, 0, .01), sx * ang2, 0, 0);
  return g;
}
function turnedLeg(h, r) { return cached(`leg${r3(h)}${r3(r)}`, () => new THREE.LatheGeometry([[.5, 0], [.65, .04], [.45, .09], [.35, .2], [.6, .32], [.35, .44], [.28, .72], [.45, .84], [.55, .9], [.7, .95], [.7, 1]].map(([x, y]) => new THREE.Vector2(x * r * 2, y * h)), 8)); }
function skirtGeo(w, d, drop, { flare = .06, folds = 40, amp = .025, rc = .06 } = {}) {
  const sh = new THREE.Shape(); const x0 = -w / 2, z0 = -d / 2;
  sh.moveTo(x0 + rc, z0); sh.lineTo(-x0 - rc, z0); sh.quadraticCurveTo(-x0, z0, -x0, z0 + rc); sh.lineTo(-x0, -z0 - rc); sh.quadraticCurveTo(-x0, -z0, -x0 - rc, -z0); sh.lineTo(x0 + rc, -z0); sh.quadraticCurveTo(x0, -z0, x0, -z0 - rc); sh.lineTo(x0, z0 + rc); sh.quadraticCurveTo(x0, z0, x0 + rc, z0);
  const N = 160, pts = sh.getSpacedPoints(N), rows = 5; const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) { const t = j / rows, e = Math.pow(t, 1.6);
    for (let i = 0; i <= N; i++) { const p = pts[i % N], q = pts[(i + 1) % N], o = pts[(i + N - 1) % N]; let nx = q.y - o.y, nz = -(q.x - o.x); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      const off = e * (flare + amp * (1 + Math.sin(i / N * TAU * folds))); pos.push(p.x + nx * off, -t * drop, p.y + nz * off); uv.push(i / N * 8, 1 - t); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
/** Table (turned legs) optionally with draped cloth, runner and table dressing. Floor pivot. */
export function table({ w = 2, d = 1, h = .82, wood = '#7A4E2D', cloth = true, clothColor = '#F2E6C8', runner = PAL.red, items = true, light = false, seed = 16 } = {}) {
  const g = G('table'); const R = rng(seed); const wm = mat('#fff', { map: woodTex(wood, { planks: 4, seed }) });
  B(g, w, .07, d, wm, 0, h - .035, 0, .02, 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(g, turnedLeg(h - .07, .045), mat(shade(wood, -.05)), sx * (w / 2 - .1), 0, sz * (d / 2 - .1));
  for (const sz of [-1, 1]) B(g, w - .2, .1, .03, wm, 0, h - .12, sz * (d / 2 - .1), .01);
  for (const sx of [-1, 1]) B(g, .03, .1, d - .2, wm, sx * (w / 2 - .1), h - .12, 0, .01);
  let top = h;
  if (cloth) {
    const cm = new THREE.MeshStandardMaterial({ color: clothColor, roughness: .9, side: THREE.DoubleSide });
    B(g, w + .06, .014, d + .06, cm, 0, h + .007, 0, .007);
    mk(g, skirtGeo(w + .06, d + .06, h * .5), cm, 0, h + .012, 0);
    top = h + .014;
    if (runner) { const rm = mat(runner, { roughness: .85 }); B(g, w + .1, .006, d * .35, rm, 0, top + .003, 0, .003); for (const s of [-1, 1]) B(g, .012, .3, d * .35, rm, s * (w / 2 + .055), top - .15, 0, .004); for (const s of [-1, 1]) B(g, w + .1, .008, .02, goldM(), 0, top + .004, s * d * .16, .003); }
  }
  if (items) {
    const tg = new THREE.Group(); tg.position.y = top; g.add(tg); dressTable(tg, w, d, R, light); g.userData.flames = tg.userData.flames;
  }
  return animate(g, seed);
}
function dressTable(g, w, d, R, light) {
  const gm = goldM(), pew = metal('#A9A49A', .35), plate = mat('#F4F1EA', { roughness: .35 });
  // candelabra center
  La(g, [[0, 0], [.09, 0], [.09, .02], [.03, .05], [.02, .25], [.04, .27], [.02, .3], [0, .3]], gm, 0, 0, 0, 12);
  for (const s of [-1, 0, 1]) { const x = s * .13; if (s) { B(g, .26, .02, .02, gm, s * .065, .28, 0, .008); } Cy(g, .03, .02, .03, gm, x, .31, 0, 8); Cy(g, .018, .018, .18, mat(PAL.cream, { roughness: .5 }), x, .41, 0, 8); addFlame(g, x, .5, 0, .065); }
  if (light) addLight(g, 0, .7, 0, { intensity: 3, distance: 5 });
  const n = Math.max(2, Math.floor(w / .5));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + .5) * w / n; if (Math.abs(x) < .25) continue;
    for (const s of [-1, 1]) {
      const z = s * d * .3; Cy(g, .11, .09, .015, plate, x, .008, z, 16);
      const k = R.int(0, 3);
      if (k === 0) { scl(Sp(g, .07, mat('#D49A4A', { roughness: .6 }), x, .05, z, 10, 8), 1.3, .6, 1); }
      else if (k === 1) { for (let a = 0; a < 3; a++) Sp(g, .035, mat(R.pick(['#C8302E', '#7BB342', '#F2B33D'])), x + Math.cos(a * 2.1) * .04, .045, z + Math.sin(a * 2.1) * .04, 8, 6); }
      else if (k === 2) { scl(Sp(g, .06, mat('#C47A3A', { roughness: .5 }), x, .05, z, 10, 8), 1.4, .7, 1); scl(Sp(g, .02, mat('#F4F1EA'), x + .08, .06, z, 6, 4), 1, 2.5, 1); }
      // goblet
      La(g, [[0, 0], [.04, 0], [.04, .01], [.008, .03], [.008, .08], [.045, .1], [.05, .16], [.045, .16], [.04, .11], [0, .1]], gm, x + .14, 0, z - s * .07, 8);
    }
  }
  // jug
  La(g, [[0, 0], [.07, 0], [.09, .08], [.085, .16], [.05, .22], [.055, .26], [.05, .26], [0, .24]], pew, -w * .3, 0, 0, 12);
  To(g, .05, .012, pew, -w * .3 + .09, .15, 0, 4, 10, PI).rotation.z = -PI / 2;
}
/** Chair / stool / bench. style: 'chair'|'stool'|'bench'. Floor pivot, sits facing +z. */
export function chair({ style = 'chair', wood = '#6B4226', cushion = PAL.red, seed = 17, len = 1.6 } = {}) {
  const g = G(style); const wm = mat('#fff', { map: woodTex(wood, { planks: 2, seed }) }); const dk = mat(shade(wood, -.06));
  if (style === 'stool') {
    Cy(g, .2, .19, .06, wm, 0, .5, 0, 16);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = Cy(g, .025, .03, .52, dk, Math.cos(a) * .12, .25, Math.sin(a) * .12, 6); l.rotation.set(Math.sin(a) * .18, 0, -Math.cos(a) * .18); }
    rot(To(g, .14, .012, dk, 0, .18, 0, 4, 16), PI / 2);
    if (cushion) scl(Sp(g, .17, mat(cushion, { roughness: .9 }), 0, .53, 0, 12, 6), 1, .25, 1);
    return g;
  }
  if (style === 'bench') {
    B(g, len, .07, .38, wm, 0, .45, 0, .02);
    for (const s of [-1, 1]) { B(g, .07, .42, .32, dk, s * (len / 2 - .15), .21, 0, .02); }
    B(g, len - .3, .05, .04, dk, 0, .15, 0, .01);
    return g;
  }
  const sw = .5, sd = .46, sh = .48;
  B(g, sw, .07, sd, wm, 0, sh, 0, .02);
  for (const sx of [-1, 1]) { B(g, .055, sh, .055, dk, sx * (sw / 2 - .04), sh / 2, sd / 2 - .04, .015); const p = B(g, .06, 1.15, .06, dk, sx * (sw / 2 - .04), .575, -sd / 2 + .04, .015); Sp(g, .045, goldM(), sx * (sw / 2 - .04), 1.18, -sd / 2 + .04, 8, 6); }
  for (const z of [-1, 1]) B(g, sw - .08, .04, .03, dk, 0, .15, z * (sd / 2 - .04), .01);
  if (cushion) {
    const cm = mat(cushion, { roughness: .9 }); B(g, sw - .04, .07, sd - .04, cm, 0, sh + .06, .01, .03, 2);
    B(g, sw - .1, .5, .06, cm, 0, sh + .42, -sd / 2 + .05, .03, 2);
    const st = []; for (let i = 0; i < 5; i++) for (const y of [sh + .18, sh + .66]) st.push({ p: [-.18 + i * .09, y, -sd / 2 + .085], s: .012 }); inst(g, sphGeo(1, 6, 4), goldM(), st, false);
  } else for (let i = 0; i < 3; i++) B(g, sw - .1, .06, .03, wm, 0, sh + .25 + i * .2, -sd / 2 + .04, .01);
  B(g, sw, .08, .07, wm, 0, 1.12, -sd / 2 + .04, .02);
  return g;
}

// =====================================================================================================
// ARMORY / HERALDRY
// =====================================================================================================
/** Stylized suit of armor on a plinth, holding a halberd. Floor pivot, faces +z. ~1.9 m tall (scale with `size`). */
export function suitOfArmor({ size = 1, steel = PAL.steel, trim = PAL.gold, tabard = PAL.red, emblem = PAL.gold, plume = PAL.red, weapon = 'halberd', seed = 18 } = {}) {
  const g = G('suitOfArmor'); const a = new THREE.Group(); a.scale.setScalar(size); g.add(a);
  const st = metal(steel, .28), dk = metal(shade(steel, -.35), .4), gm = mat(trim, { metalness: .75, roughness: .3 });
  B(a, .7, .16, .55, mat('#fff', { map: stoneTex('#9C8E78', { rows: 2, cols: 2, seed }) }), 0, .08, 0, .03);
  const by = .16;
  for (const s of [-1, 1]) {
    const x = s * .11;
    B(a, .13, .09, .25, st, x, by + .05, .04, .04); // sabaton
    Cy(a, .065, .055, .36, st, x, by + .28, 0, 10); // greave
    scl(Sp(a, .07, st, x, by + .5, .02, 10, 8), 1, .9, 1.1); // knee
    Sp(a, .03, gm, x, by + .5, .085, 6, 4);
    Cy(a, .08, .07, .3, st, x, by + .68, 0, 10); // cuisse
  }
  La(a, [[.13, 0], [.2, .02], [.22, .2], [.19, .22], [.17, .22]], st, 0, by + .76, 0, 12); // fauld/skirt
  La(a, [[.17, 0], [.21, .08], [.235, .26], [.22, .38], [.15, .46], [.09, .48]], st, 0, by + .96, 0, 14).scale.z = .8; // breastplate
  rot(To(a, .19, .022, gm, 0, by + .98, 0, 5, 20), PI / 2).scale.y = .8;
  // tabard with emblem
  const tm = mat('#fff', { map: bannerTex({ color: tabard, trim, emblem: 'cross', emblemColor: emblem, bottom: 'point', seed, aspect: 2.2 }), side: THREE.DoubleSide, alphaTest: .5 });
  mk(a, new THREE.PlaneGeometry(.26, .62), tm, 0, by + .9, .19).rotation.x = -.08;
  Cy(a, .09, .12, .08, st, 0, by + 1.46, 0, 10); // gorget
  for (const s of [-1, 1]) {
    const x = s * .27;
    const pa = Sp(a, .12, st, x, by + 1.38, 0, 12, 8); pa.scale.set(1.1, .8, 1); rot(To(a, .11, .015, gm, x, by + 1.33, 0, 4, 14), PI / 2);
    Cy(a, .055, .05, .26, st, x + s * .02, by + 1.16, 0, 8);
    Sp(a, .06, dk, x + s * .02, by + 1.02, .01, 8, 6);
    const fa = Cy(a, .05, .045, .24, st, x + s * .02, by + .88, .04, 8); fa.rotation.x = s > 0 ? -.4 : 0;
    B(a, .08, .1, .07, dk, x + s * .02, by + .72 + (s > 0 ? .06 : 0), s > 0 ? .12 : .06, .03);
  }
  // helmet
  const hy = by + 1.5;
  La(a, [[0, .36], [.1, .34], [.15, .27], [.16, .12], [.15, .02], [.12, 0], [0, 0]], st, 0, hy, 0, 14);
  B(a, .22, .03, .04, mat('#111'), 0, hy + .19, .135, .01); B(a, .02, .3, .03, gm, 0, hy + .18, .155, .008);
  for (let i = 0; i < 4; i++) B(a, .015, .05, .02, mat('#111'), -.05 + i * .033, hy + .09, .148, .005);
  const plm = mat(plume, { roughness: .8 });
  for (let i = 0; i < 5; i++) { const t = i / 4; scl(Sp(a, .07 - t * .025, plm, 0, hy + .4 + Math.sin(t * 2) * .12, -.05 - t * .22, 8, 6), .8, 1, 1.4); }
  if (weapon === 'halberd') {
    const wx = .33, wz = .15; Cy(a, .02, .02, 2.3, mat('#5A3A22'), wx, 1.2, wz, 6);
    const hb = new THREE.Shape(); hb.moveTo(0, 0); hb.lineTo(.22, -.05); hb.quadraticCurveTo(.28, .12, .2, .28); hb.lineTo(0, .2); hb.closePath();
    const ax = mk(a, new THREE.ExtrudeGeometry(hb, { depth: .015, bevelEnabled: false, curveSegments: 6 }), dk, wx + .02, 2.0, wz - .008); ax.rotation.y = -PI / 2 + .0;
    scl(mk(a, cylGeo(0, .035, .3, 4), st, wx, 2.48, wz), 1, 1, .3);
    B(a, .12, .04, .04, gm, wx, 2.04, wz, .01);
  } else if (weapon === 'sword') {
    B(a, .06, 1, .015, st, 0, by + .65, .3, .005); B(a, .26, .035, .04, gm, 0, by + 1.17, .3, .01); Cy(a, .018, .018, .14, mat('#3B2A1C'), 0, by + 1.26, .3, 6); Sp(a, .03, gm, 0, by + 1.34, .3, 8, 6);
  }
  return g;
}
function heaterShape(w, h) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.lineTo(w / 2, h * .05); s.quadraticCurveTo(w / 2, -h * .32, 0, -h / 2); s.quadraticCurveTo(-w / 2, -h * .32, -w / 2, h * .05); s.closePath(); return s;
}
function shieldTex(c1, c2, emblem, ec, seed) {
  return ptex(`shield${c1}${c2}${emblem}${ec}${seed}`, 256, 256, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    const v = seed % 3; g.fillStyle = c2;
    if (v === 0) { g.fillRect(w / 2, 0, w / 2, h / 2); g.fillRect(0, h / 2, w / 2, h / 2); }
    else if (v === 1) { g.beginPath(); g.moveTo(0, h * .2); g.lineTo(w / 2, h * .7); g.lineTo(w, h * .2); g.lineTo(w, h * .45); g.lineTo(w / 2, h * .95); g.lineTo(0, h * .45); g.fill(); }
    else { for (let x = 0; x < w; x += 64) g.fillRect(x + 32, 0, 32, h); }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, w / 2, h);
    drawEmblem(g, emblem, w / 2, h * .45, w * .22, ec);
  });
}
/** Heater shield; with swords:true adds crossed swords behind. Wall at z=0, y=0 at shield center. */
export function shieldDecor({ w = .8, h = 1.0, c1 = PAL.blue, c2 = PAL.red, emblem = 'fleur', emblemColor = PAL.gold, rim = PAL.gold, swords = true, seed = 19 } = {}) {
  const g = G('shieldDecor'); const shp = heaterShape(w, h);
  const body = mk(g, new THREE.ExtrudeGeometry(shp, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .035, bevelSegments: 2, curveSegments: 10 }), mat(rim, { metalness: .7, roughness: .3 }), 0, 0, .06);
  const inner = heaterShape(w * .86, h * .88); const fg = new THREE.ShapeGeometry(inner, 12);
  const uv = fg.attributes.uv, p = fg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (w * .86) + .5, p.getY(i) / (h * .88) + .5);
  mk(g, fg, mat('#fff', { map: shieldTex(c1, c2, emblem, emblemColor, seed), roughness: .45, metalness: .1 }), 0, -.01, .132);
  const st = []; for (const [x, y] of [[-w * .38, h * .4], [w * .38, h * .4], [0, -h * .44], [-w * .38, 0], [w * .38, 0]]) st.push({ p: [x, y, .135], s: .022 }); inst(g, sphGeo(1, 6, 4), metal('#D9D2C2', .3), st, false);
  if (swords) for (const s of [-1, 1]) {
    const sw = new THREE.Group(); sw.rotation.z = s * .75; sw.position.z = .02; g.add(sw);
    const L = h * 1.5; B(sw, .07, L, .015, metal('#D5DCE4', .22), 0, -L * .1, 0, .006);
    scl(mk(sw, cylGeo(0, .035, .12, 4), metal('#D5DCE4', .22), 0, -L * .6 - .06, 0), 1, 1, .25).rotation.x = PI;
    B(sw, .3, .04, .05, goldM(), 0, L * .4, 0, .012); Cy(sw, .02, .02, .18, mat('#3B2A1C'), 0, L * .4 + .11, 0, 6); Sp(sw, .035, goldM(), 0, L * .4 + .22, 0, 8, 6);
  }
  return g;
}

// =====================================================================================================
// WINDOWS / ART
// =====================================================================================================
/** Stained/leaded glass texture. style: 'diamond'|'mosaic'|'rose'. */
export function stainedGlassTex({ style = 'mosaic', palette = ['#C62828', '#1E5BB8', '#F2B632', '#2E8B57', '#7B3FA0', '#EADBA8'], emblem = 'fleur', seed = 20 } = {}) {
  return ptex(`sg${style}${palette}${emblem}${seed}`, 256, 512, (g, w, h) => {
    const R = rng(seed); const lead = '#1B1410';
    g.fillStyle = lead; g.fillRect(0, 0, w, h);
    const cell = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; const gr = g.createRadialGradient(cx - 6, cy - 6, 1, cx, cy, 40); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fill(); g.strokeStyle = lead; g.lineWidth = 4; g.stroke(); };
    if (style === 'diamond') {
      const s = 36; for (let y = -s; y < h + s; y += s) for (let x = -s; x < w + s; x += s) { const ox = (Math.round(y / s) % 2) * s / 2; const cx = x + ox, cy = y; cell([[cx, cy - s / 2 - 8], [cx + s / 2, cy], [cx, cy + s / 2 + 8], [cx - s / 2, cy]], R() < .12 ? R.pick(palette) : shade('#E9C97A', R.range(-.06, .06))); }
    } else if (style === 'rose') {
      const cx = w / 2, cy = h / 2, rings = 5, Rm = w * .48;
      for (let r = rings; r > 0; r--) { const n = r === 1 ? 1 : 6 * r; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, r0 = (r - 1) / rings * Rm, r1 = r / rings * Rm; const pts = []; for (let k = 0; k <= 3; k++) { const a = a0 + (a1 - a0) * k / 3; pts.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); } for (let k = 3; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 3; pts.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); } cell(pts, palette[(r + i) % palette.length]); } }
      for (let y = 0; y < h; y += 40) if (Math.abs(y - cy) > Rm) for (let x = 0; x < w; x += 40) cell([[x, y], [x + 40, y], [x + 40, y + 40], [x, y + 40]], palette[(x / 40 + y / 40) % palette.length]);
    } else {
      const cols = 5, rows = 10, cw = w / cols, rh = h / rows; const J = (x, y) => [x * cw + (x > 0 && x < cols ? (rng(seed + x * 31 + y * 7)() - .5) * cw * .5 : 0), y * rh + (y > 0 && y < rows ? (rng(seed + x * 13 + y * 57)() - .5) * rh * .5 : 0)];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const p = [J(x, y), J(x + 1, y), J(x + 1, y + 1), J(x, y + 1)]; const edge = x === 0 || x === cols - 1; cell(p, edge ? palette[(y % 2) ? 0 : 1] : R.pick(palette)); }
      // central medallion with emblem
      const cx = w / 2, cy = h * .42, mr = w * .32; g.fillStyle = lead; g.beginPath(); g.arc(cx, cy, mr + 6, 0, TAU); g.fill();
      g.fillStyle = '#F6E7B8'; g.beginPath(); g.arc(cx, cy, mr, 0, TAU); g.fill();
      drawEmblem(g, emblem, cx, cy, mr * .7, palette[0], lead);
    }
  });
}
function archShape(w, h, inset = 0) {
  const s = new THREE.Shape(), r = w / 2 - inset, hh = h - w / 2; s.moveTo(-r, inset); s.lineTo(r, inset); s.lineTo(r, hh); s.absarc(0, hh, r, 0, PI, false); s.lineTo(-r, inset); return s;
}
/** Arched leaded/stained window with stone surround. Wall at z=0; y=0 at the sill (bottom of glass). */
export function leadedWindow({ w = 1.8, h = 4.6, style = 'mosaic', palette, emblem = 'fleur', glow = 1.5, frame = '#C9B99A', bars = true, seed = 21 } = {}) {
  const g = G('leadedWindow'); const map = stainedGlassTex({ style, palette, emblem, seed });
  const gg = new THREE.ShapeGeometry(archShape(w, h), 16); const uv = gg.attributes.uv, p = gg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h);
  const gm = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(glow, glow, glow), toneMapped: false }); mk(g, gg, gm, 0, 0, .03, false);
  const fs = archShape(w + .5, h + .25, 0); fs.holes.push(archShape(w, h, .0));
  const fr = mk(g, new THREE.ExtrudeGeometry(fs, { depth: .16, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 16 }), mat('#fff', { map: stoneTex(frame, { rows: 4, cols: 2, seed }) }), 0, -.0, 0);
  B(g, w + .8, .14, .32, mat(frame), 0, -.07, .12, .03);
  if (bars) { const im = ironM(); B(g, .04, h - w / 2, .04, im, 0, (h - w / 2) / 2, .06, .01); for (const y of [h * .3, h * .55]) B(g, w, .035, .035, im, 0, y, .06, .01); }
  return g;
}
function portraitTex(seed, subject) {
  return ptex(`port${seed}${subject}`, 256, 320, (g, w, h) => {
    const R = rng(seed);
    if (subject === 'landscape') {
      const sk = g.createLinearGradient(0, 0, 0, h * .6); sk.addColorStop(0, '#5D8FC9'); sk.addColorStop(1, '#F5D28A'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { g.fillStyle = ['#7FA35A', '#5E8A45', '#4C7238', '#3B5A2C'][i]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.5 + i * .1) - Math.sin(x / w * PI * (1 + i) + seed + i) * 20); g.lineTo(w, h); g.fill(); }
      g.fillStyle = '#C9B99A'; g.fillRect(w * .6, h * .38, 40, 40); for (let i = 0; i < 4; i++) g.fillRect(w * .6 + i * 11, h * .35, 7, 8); g.fillRect(w * .6 + 28, h * .28, 16, 50); g.fillStyle = '#B3242C'; g.beginPath(); g.moveTo(w * .6 + 26, h * .28); g.lineTo(w * .6 + 36, h * .2); g.lineTo(w * .6 + 46, h * .28); g.fill();
    } else {
      const bg = R.pick([['#1E4A3A', '#0C1F18'], ['#2A2F5E', '#0F1128'], ['#5E1E22', '#22090B'], ['#4A3A1E', '#1A140A']]);
      const gr = g.createRadialGradient(w * .5, h * .35, 10, w * .5, h * .4, h * .7); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#7A1C22'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .45, 0); g.quadraticCurveTo(w * .2, h * .2, 0, h * .55); g.fill();
      const coat = R.pick(['#23376E', '#2F5F3A', '#5A2A6E', '#7A1C22', '#1C1C1C']);
      g.fillStyle = coat; g.beginPath(); g.ellipse(w * .5, h * 1.02, w * .46, h * .36, 0, 0, TAU); g.fill();
      g.fillStyle = PAL.gold; g.beginPath(); g.ellipse(w * .5, h * .8, w * .16, h * .05, 0, 0, PI); g.lineWidth = 6; g.strokeStyle = PAL.gold; g.stroke();
      for (let i = 0; i < 9; i++) { g.fillStyle = '#F6F1E4'; g.beginPath(); g.arc(w * .34 + i * w * .04, h * .69 + Math.sin(i) * 3, 12, 0, TAU); g.fill(); }
      g.fillStyle = '#F3E7D3'; g.beginPath(); g.ellipse(w * .5, h * .45, w * .2, h * .2, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#1a1210'; g.beginPath(); g.arc(w * .43, h * .44, 5, 0, TAU); g.arc(w * .57, h * .44, 5, 0, TAU); g.fill();
      g.strokeStyle = '#1a1210'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .45, h * .53); g.quadraticCurveTo(w * .5, h * (R() < .5 ? .56 : .52), w * .55, h * .53); g.stroke();
      g.fillStyle = 'rgba(230,120,110,.35)'; g.beginPath(); g.arc(w * .38, h * .5, 10, 0, TAU); g.arc(w * .62, h * .5, 10, 0, TAU); g.fill();
      const hat = R.int(0, 2); g.fillStyle = R.pick(['#1C1C1C', '#7A1C22', '#23376E']);
      if (hat === 0) { g.beginPath(); g.ellipse(w * .5, h * .27, w * .26, h * .06, -.1, 0, TAU); g.fill(); g.fillRect(w * .36, h * .14, w * .28, h * .12); }
      else if (hat === 1) { g.fillStyle = PAL.gold; g.save(); g.translate(w * .5, h * .25); emblemPath(g, 'crown', w * .14); g.fill(); g.restore(); }
      else { g.fillStyle = '#5A3A22'; g.beginPath(); g.ellipse(w * .5, h * .3, w * .22, h * .1, 0, PI, TAU); g.fill(); }
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `hsla(${R() * 60 + 10},50%,${R() * 60 + 20}%,${R() * .06})`; g.save(); g.translate(R() * w, R() * h); g.rotate(R() * PI); g.fillRect(-8, -1.5, 16, 3); g.restore(); }
    g.fillStyle = 'rgba(255,200,110,.12)'; g.fillRect(0, 0, w, h);
    const vg = g.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  });
}
/** Gilded frame with an oil "portrait" (cartoon-style) or 'landscape'. Wall at z=0, y=0 at center. */
export function paintingFrame({ w = 1.0, h = 1.25, subject = 'portrait', frame = PAL.gold, seed = 22 } = {}) {
  const g = G('paintingFrame'); const fm = mat(frame, { metalness: .7, roughness: .32 }); const fw = .11;
  mk(g, new THREE.PlaneGeometry(w, h), mat('#fff', { map: portraitTex(seed, subject), roughness: .55 }), 0, 0, .035);
  for (const s of [-1, 1]) { B(g, w + 2 * fw, fw, .08, fm, 0, s * (h / 2 + fw / 2), .04, .03); B(g, fw, h, .08, fm, s * (w / 2 + fw / 2), 0, .04, .03); }
  for (const s of [-1, 1]) { B(g, w + .02, .025, .03, mat('#6E1A1A'), 0, s * (h / 2 - .005), .045, .01); B(g, .025, h, .03, mat('#6E1A1A'), s * (w / 2 - .005), 0, .045, .01); }
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) scl(Sp(g, .075, fm, x * (w / 2 + fw / 2), y * (h / 2 + fw / 2), .09, 10, 6), 1, 1, .5);
  scl(Sp(g, .12, fm, 0, h / 2 + fw * .9, .08, 12, 6), 1.5, .8, .4); scl(Sp(g, .05, mat(PAL.red, { roughness: .25 }), 0, h / 2 + fw * .9, .13, 8, 6), 1, 1, .6);
  return g;
}

// =====================================================================================================
// ARCHITECTURE
// =====================================================================================================
/** Ceiling beams along x with corbels + knee braces. y=0 = underside of beams (place at ceiling height). */
export function woodenBeams({ span = 20, count = 5, spacing = 4, size = .38, wood = '#5A3A22', braces = true, purlins = true, seed = 23 } = {}) {
  const g = G('woodenBeams'); const wm = mat('#fff', { map: woodTex(wood, { planks: 2, seed }, ), roughness: .8 }); const dk = mat(shade(wood, -.08));
  for (let i = 0; i < count; i++) {
    const z = (i - (count - 1) / 2) * spacing; B(g, span, size, size * .8, wm, 0, size / 2, z, .04);
    for (const s of [-1, 1]) {
      B(g, size * 1.2, size * .9, size * .9, dk, s * (span / 2 - size * .6), -size * .35, z, .04);
      if (braces) { const br = B(g, size * .35, 1.5, size * .5, wm, s * (span / 2 - .6), -.55, z, .03); br.rotation.z = s * .78; }
    }
    const st = []; for (let x = -span / 2 + 1; x < span / 2; x += 1.5) st.push({ p: [x, size / 2, z + size * .4 + .005], s: .03 }); inst(g, sphGeo(1, 6, 4), ironM(), st, false);
  }
  if (purlins) for (const x of [-span / 4, 0, span / 4]) B(g, size * .5, size * .5, spacing * (count - 1) + size, dk, x, size + size * .25, 0, .03);
  return g;
}
/** Timber arch frame (posts + curved arch, optional tie beam/king post; default only when w < 7) spanning w. Floor pivot, arch plane = xy. */
export function timberArch({ w = 6, h = 5, thick = .32, wood = '#6B4226', tie = null, kingPost = null, seed = 24 } = {}) {
  const g = G('timberArch'); const wm = mat('#fff', { map: woodTex(wood, { planks: 2, vertical: true, seed }) });
  const spring = Math.max(h * .55, h - w * .32); if (tie === null) tie = w < 7; if (kingPost === null) kingPost = tie;
  for (const s of [-1, 1]) { B(g, thick, spring, thick, wm, s * (w / 2 - thick / 2), spring / 2, 0, .04); B(g, thick * 1.4, .2, thick * 1.4, mat(PAL.stone), s * (w / 2 - thick / 2), .1, 0, .04); }
  const N = 9, rx = w / 2 - thick / 2, ry = h - spring - thick / 2;
  for (let i = 0; i < N; i++) { const a0 = i / N * PI, a1 = (i + 1) / N * PI, am = (a0 + a1) / 2; const x0 = Math.cos(a0) * rx, y0 = Math.sin(a0) * ry, x1 = Math.cos(a1) * rx, y1 = Math.sin(a1) * ry; const L = Math.hypot(x1 - x0, y1 - y0) + .06; const b = B(g, L, thick, thick * .9, wm, (x0 + x1) / 2, spring + (y0 + y1) / 2, 0, .03); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); }
  if (tie) B(g, w, thick * .8, thick * .8, wm, 0, spring, 0, .03);
  if (kingPost) B(g, thick * .7, h - spring, thick * .7, wm, 0, spring + (h - spring) / 2, 0, .03);
  for (const s of [-1, 1]) { const k = B(g, thick * .6, 1.3, thick * .6, wm, s * (w / 2 - .6), spring - .4, 0, .03); k.rotation.z = s * .7; }
  return g;
}
/** Stone archway (quoined jambs + voussoirs + keystone) with optional studded door. Wall plane z=0; floor pivot at opening center. door: 'closed'|'dark'|'none' */
export function stoneArchway({ w = 2.2, h = 3.4, depth = .6, stone = '#B8A88E', door = 'closed', doorColor = '#7A4E2D', seed = 25 } = {}) {
  const g = G('stoneArchway'); const R = rng(seed); const sp = h - w / 2; const blocks = [];
  const zc = depth / 2 - .1;
  for (const s of [-1, 1]) { let y = 0; let i = 0; while (y < sp - .05) { const bh = Math.min(.36, sp - y), bw = i % 2 ? .45 : .62; blocks.push({ p: [s * (w / 2 + bw / 2), y + bh / 2, zc], s: [bw - .02, bh - .02, depth], c: shade(stone, R.range(-.06, .05)) }); y += bh; i++; } }
  const N = 11, rad = w / 2 + .3;
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * PI, key = i === (N - 1) / 2; const len = key ? .78 : .6;
    blocks.push({ p: [Math.cos(a) * (w / 2 + len / 2), sp + Math.sin(a) * (w / 2 + len / 2), zc + (key ? .06 : 0)], r: [0, 0, a - PI / 2], s: [rad * PI / N * (key ? 1.25 : 1) - .03, len, depth + (key ? .1 : 0)], c: shade(stone, R.range(-.05, .06)) }); }
  inst(g, rbGeo(1, 1, 1, .1, 1), mat('#fff', { roughness: .85 }), blocks);
  B(g, w + 1.6, .2, depth + .1, mat(shade(stone, -.06)), 0, .1, zc, .03);
  if (door !== 'none') {
    if (door === 'dark') mk(g, new THREE.ShapeGeometry(archShape(w, h), 16), new THREE.MeshBasicMaterial({ color: '#0B0805' }), 0, 0, zc - depth / 2 + .05, false);
    else {
      const ds = archShape(w - .04, h - .02); const dg = new THREE.ExtrudeGeometry(ds, { depth: .08, bevelEnabled: false, curveSegments: 16 });
      const uv = dg.attributes.uv, p = dg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h);
      mk(g, dg, mat('#fff', { map: woodTex(doorColor, { planks: 6, vertical: true, seed }) }), 0, 0, zc - depth / 2 + .08);
      const fz = zc - depth / 2 + .17, im = ironM();
      for (const y of [.5, sp - .3]) B(g, w - .1, .1, .03, im, 0, y, fz, .01);
      const st = []; for (const y of [.5, sp - .3]) for (let x = -w / 2 + .15; x < w / 2 - .1; x += .22) st.push({ p: [x, y, fz + .02], s: .025 }); inst(g, sphGeo(1, 6, 4), im, st, false);
      To(g, .1, .018, im, w * .25, sp * .5, fz + .03, 4, 14); Sp(g, .04, im, w * .25, sp * .5 + .1, fz + .02, 6, 4);
    }
  }
  return g;
}
/** Steps rising toward -z. Floor pivot at front-center of bottom step. carpet: color or null. */
export function steps({ count = 4, w = 4, rise = .18, run = .4, stone = '#B8A88E', carpet = PAL.red, carpetW = 1.6, seed = 26 } = {}) {
  const g = G('steps'); const R = rng(seed); const sm = mat('#fff', { map: stoneTex(stone, { rows: 2, cols: 4, seed }), roughness: .8 });
  for (let i = 0; i < count; i++) { const hh = rise * (i + 1); B(g, w, hh, run + .02, sm, 0, hh / 2, -run / 2 - i * run, .03); }
  if (carpet) { const cm = mat(carpet, { roughness: .95 }); const tm = goldM();
    for (let i = 0; i < count; i++) { const hh = rise * (i + 1); B(g, carpetW, .012, run, cm, 0, hh + .006, -run / 2 - i * run, .005); B(g, carpetW, rise, .012, cm, 0, hh - rise / 2, -i * run + .013, .005); for (const s of [-1, 1]) B(g, .04, .016, run, tm, s * carpetW / 2, hh + .008, -run / 2 - i * run, .005); }
    rot(Cy(g, .02, .02, carpetW + .1, tm, 0, .03, .03, 8), 0, 0, PI / 2); }
  return g;
}

// =====================================================================================================
// WORKSHOP / ALCHEMY
// =====================================================================================================
let _glass;
const glassMat = () => _glass || (_glass = new THREE.MeshPhysicalMaterial({ color: '#DDF2FF', roughness: .06, metalness: 0, transparent: true, opacity: .32, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, side: THREE.DoubleSide }));
const liquidMat = (c) => mat(c, { emissive: c, emissiveIntensity: .55, roughness: .15, transparent: true, opacity: .9 });
function lath(pts, seg = 16) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); }
function flaskProfile(r, neck = .32, neckH = 1.4, fill = .6) {
  const out = [], liq = [];
  for (let a = -90; a <= 64; a += 12) { const t = a * PI / 180; out.push([Math.max(.001, Math.cos(t) * r), r + Math.sin(t) * r]); }
  out.push([r * neck, r * 2], [r * neck, r * (2 + neckH)], [r * neck * 1.3, r * (2.05 + neckH)]);
  const top = -90 + 180 * fill; for (let a = -90; a <= top; a += 10) { const t = a * PI / 180; liq.push([Math.max(.001, Math.cos(t) * r * .9), r + Math.sin(t) * r * .9]); } liq.push([0, liq[liq.length - 1][1]]);
  return [out, liq];
}
/** Alchemy glassware set on a wooden tray: round flask, erlenmeyer, beaker, retort over candle, test-tube rack, bottles, mortar. Table pivot. */
export function alchemySet({ colors = ['#38D07A', '#E8453A', '#3FA9F5', '#F2B632', '#B05CE6'], tray = true, seed = 27 } = {}) {
  const g = G('alchemySet'); const R = rng(seed); const gl = glassMat(); const cork = mat('#B88A4A', { roughness: .9 });
  if (tray) B(g, 1.1, .03, .55, mat('#fff', { map: woodTex('#7A4E2D', { planks: 3, seed }) }), 0, .015, 0, .01);
  const y0 = tray ? .03 : 0;
  const put = (geo, m, x, z) => mk(g, geo, m, x, y0, z, m !== gl);
  // round flask
  let [o, l] = flaskProfile(.1, .28, 1.3, .6); put(lath(o), gl, -.36, -.05); put(lath(l, 12), liquidMat(colors[0]), -.36, -.05); Cy(g, .032, .026, .05, cork, -.36, y0 + .36, -.05, 8);
  // erlenmeyer
  put(lath([[0, 0], [.1, 0], [.105, .01], [.035, .17], [.035, .26], [.045, .27]]), gl, -.1, .12);
  put(lath([[0, .004], [.092, .004], [.06, .08], [0, .08]], 12), liquidMat(colors[1]), -.1, .12);
  // beaker
  put(lath([[0, 0], [.07, 0], [.07, .2], [.08, .21]]), gl, .1, -.12);
  put(lath([[0, .004], [.064, .004], [.064, .12], [0, .12]], 12), liquidMat(colors[2]), .1, -.12);
  // retort on tripod over candle
  const rx = .36, rz = -.05; const im = ironM();
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const leg = Cy(g, .007, .007, .2, im, rx + Math.cos(a) * .07, y0 + .1, rz + Math.sin(a) * .07, 4); leg.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); }
  rot(To(g, .08, .008, im, rx, y0 + .2, rz, 4, 14), PI / 2);
  Cy(g, .022, .022, .06, mat(PAL.cream), rx, y0 + .03, rz, 8); addFlame(g, rx, y0 + .065, rz, .06);
  Sp(g, .085, gl, rx, y0 + .28, rz, 16, 12).castShadow = false; Sp(g, .07, liquidMat(colors[4]), rx, y0 + .27, rz, 12, 8);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(rx, y0 + .35, rz), new THREE.Vector3(rx + .05, y0 + .5, rz), new THREE.Vector3(rx + .3, y0 + .22, rz + .05));
  mk(g, new THREE.TubeGeometry(curve, 12, .014, 6), gl, 0, 0, 0, false);
  // test-tube rack
  const tr = new THREE.Group(); tr.position.set(.1, y0, .16); g.add(tr); const wm = mat('#8A5A33');
  B(tr, .34, .02, .1, wm, 0, .01, 0, .005); B(tr, .34, .02, .1, wm, 0, .12, 0, .005); for (const s of [-1, 1]) B(tr, .02, .14, .1, wm, s * .16, .07, 0, .005);
  for (let i = 0; i < 5; i++) { const x = -.12 + i * .06, c = colors[i % colors.length], lh = R.range(.04, .1); Cy(tr, .016, .016, .18, gl, x, .1, 0, 8, true).castShadow = false; Sp(tr, .016, gl, x, .01, 0, 8, 4).castShadow = false; Cy(tr, .013, .013, lh, liquidMat(c), x, .015 + lh / 2, 0, 8); }
  // small potion bottles
  for (let i = 0; i < 3; i++) { const x = -.45 + i * .1 + .02, z = .17, c = colors[(i + 2) % colors.length];
    mk(g, lath([[0, 0], [.035, 0], [.04, .06], [.015, .09], [.015, .11], [.02, .115]], 10), mat(c, { roughness: .15, transparent: true, opacity: .85, emissive: c, emissiveIntensity: .3 }), x, y0, z); Sp(g, .013, cork, x, y0 + .125, z, 6, 4); }
  // mortar & pestle
  La(g, [[0, 0], [.05, 0], [.07, .04], [.075, .08], [.06, .08], [.05, .05], [0, .04]], mat('#9C9488', { roughness: .8 }), .28, y0, .17, 12);
  rot(Cy(g, .01, .016, .14, mat('#9C9488'), .3, y0 + .1, .17, 6), 0, 0, -.5);
  // bubbles
  for (let i = 0; i < 4; i++) Sp(g, .008 + R() * .006, new THREE.MeshBasicMaterial({ color: '#E8FFF0', toneMapped: false }), -.36 + R.range(-.04, .04), y0 + .1 + R() * .05, -.05 + R.range(-.04, .04), 6, 4);
  return animate(g, seed);
}
/** Blacksmith anvil on a tree stump. Floor pivot, horn points +x. */
export function anvil({ size = 1, stump = true, seed = 28 } = {}) {
  const g = G('anvil'); const a = new THREE.Group(); a.scale.setScalar(size); g.add(a); const m = metal('#4A4F57', .42);
  let y = 0;
  if (stump) { const bark = mat('#5C3B22', { map: woodTex('#5C3B22', { planks: 6, vertical: true, seed }), roughness: .95 }); Cy(a, .27, .31, .5, bark, 0, .25, 0, 12); Cy(a, .265, .265, .012, mat('#C49A62', { roughness: .9 }), 0, .5, 0, 12); y = .5; }
  const sh = new THREE.Shape(); sh.moveTo(-.24, 0); sh.lineTo(.24, 0); sh.lineTo(.18, .06); sh.lineTo(.1, .12); sh.lineTo(.1, .24); sh.quadraticCurveTo(.12, .3, .24, .32); sh.lineTo(.24, .42); sh.lineTo(-.36, .42); sh.lineTo(-.36, .36); sh.quadraticCurveTo(-.14, .34, -.1, .26); sh.lineTo(-.1, .12); sh.lineTo(-.18, .06); sh.closePath();
  const body = mk(a, new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 1, curveSegments: 6 }), m, 0, y, -.09);
  const horn = mk(a, cylGeo(.0, .075, .3, 10), m, .38, y + .365, 0); horn.rotation.z = -PI / 2; horn.scale.z = .9;
  B(a, .035, .01, .035, mat('#111'), -.25, y + .436, 0, .003);
  B(a, .6, .012, .19, metal('#8E949C', .25), -.06, y + .43, 0, .005);
  return g;
}
function hammerTool(g, x, y, z, s = 1, headC = '#5B6068') { Cy(g, .016 * s, .02 * s, .38 * s, mat('#7A4E2D'), x, y - .17 * s, z, 6); B(g, .16 * s, .055 * s, .055 * s, metal(headC, .4), x, y + .03 * s, z, .01); }
function tongs(g, x, y, z, L = .6, sp = .05) {
  const im = ironM();
  for (const s of [-1, 1]) { const arm = B(g, .018, L, .014, im, x + s * sp * .5, y - L / 2, z, .005); arm.rotation.z = s * .07; const jaw = B(g, .018, .1, .014, im, x - s * .012, y - L - .03, z, .005); jaw.rotation.z = -s * .4; }
  Sp(g, .016, im, x, y - L * .82, z + .005, 6, 4);
}
/** Wall tool rack with tongs, pliers, hammers, files, horseshoes. Wall at z=0; y=0 at rack bottom. */
export function toolRack({ w = 1.6, h = .9, wood = '#7A4E2D', seed = 29 } = {}) {
  const g = G('toolRack'); const wm = mat('#fff', { map: woodTex(wood, { planks: 4, seed }) }); const dk = mat(shade(wood, -.12));
  B(g, w, h, .04, wm, 0, h / 2, .02, .015);
  for (const y of [h * .85, h * .3]) B(g, w + .06, .07, .06, dk, 0, y, .06, .015);
  const pegs = []; for (let x = -w / 2 + .15; x < w / 2; x += .22) pegs.push({ p: [x, h * .85, .13], r: [PI / 2, 0, 0], s: [.015, .1, .015] }); inst(g, cylGeo(1, 1, 1, 6), dk, pegs);
  const z = .16; let x = -w / 2 + .15;
  tongs(g, x, h * .85, z, .62, .04); x += .22;
  tongs(g, x, h * .85, z, .45, .06); x += .22;
  hammerTool(g, x, h * .85 + .04, z - .02, 1.2); x += .22;
  hammerTool(g, x, h * .85 + .04, z - .02, .9, '#6C5A48'); x += .22;
  // horseshoes
  const hm = metal('#5A5F68', .45); rot(To(g, .06, .014, hm, x, h * .85 - .07, z - .03, 4, 12, PI * 1.4), 0, 0, -PI * .2 - PI / 2); x += .22;
  rot(To(g, .06, .014, hm, x, h * .85 - .07, z - .03, 4, 12, PI * 1.4), 0, 0, -PI * .2 - PI / 2); x += .22;
  // file + chisel on lower rail
  B(g, .025, .34, .01, metal('#6C7078', .5), -w * .2, h * .3 - .1, .11, .004); Cy(g, .015, .015, .1, mat('#3B2A1C'), -w * .2, h * .3 + .1, .11, 6);
  B(g, .02, .26, .02, metal('#8E949C', .3), w * .05, h * .3 - .05, .11, .004); Cy(g, .02, .02, .08, mat('#B3242C'), w * .05, h * .3 + .1, .11, 6);
  for (const s of [-1, 1]) { const p = B(g, .022, .16, .012, ironM(), w * .3 + s * .015, h * .3 - .05, .11, .004); p.rotation.z = s * .12; }
  return g;
}
/** Pile of firewood logs (instanced). Floor pivot; logs run along z. */
export function firewoodPile({ rows = 4, len = .6, r = .075, seed = 30 } = {}) {
  const g = G('firewoodPile'); const R = rng(seed); const items = [];
  for (let k = 0; k < rows; k++) { const n = rows - k + 1; for (let i = 0; i < n; i++) { const rr = r * R.range(.8, 1.15); items.push({ p: [(i - (n - 1) / 2) * r * 2.05 + R.range(-.01, .01), r + k * r * 1.75, R.range(-.06, .06)], r: [PI / 2, R.range(-.15, .15), R() * TAU], s: [rr, len * R.range(.85, 1.1), rr] }); } }
  for (let i = 0; i < 2; i++) items.push({ p: [(rows / 2 + .8) * r * 2 * (i ? 1 : -1), r * 1.2, R.range(-.1, .1)], r: [PI / 2 + R.range(-.3, .3), 0, R.range(-.5, .5)], s: [r * .9, len * .9, r * .9] });
  const bark = mat('#6A4428', { map: woodTex('#6A4428', { planks: 5, vertical: true, seed: 31 }), roughness: .95 });
  const end = mat('#fff', { map: ptex('endgrain', 64, 64, (c, w, h) => { c.fillStyle = '#D9AE72'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,70,30,.5)'; c.lineWidth = 2; for (let k = 4; k < 32; k += 5) { c.beginPath(); c.arc(32, 32, k, 0, TAU); c.stroke(); } c.strokeStyle = '#5C3B22'; c.lineWidth = 5; c.beginPath(); c.arc(32, 32, 30, 0, TAU); c.stroke(); }) });
  const im = new THREE.InstancedMesh(cylGeo(1, 1, 1, 8), [bark, end, end], items.length); const d = new THREE.Object3D();
  items.forEach((it, i) => { d.position.set(...it.p); d.rotation.set(...it.r); d.scale.set(...it.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.castShadow = im.receiveShadow = true; g.add(im);
  return g;
}
/** Wooden water bucket with hoops, water surface and iron bail handle. Floor pivot. */
export function waterBucket({ r = .3, h = .42, wood = '#8A5A33', water = '#3A7BD5', handle = true, ladle = false, seed = 32 } = {}) {
  const g = G('waterBucket'); const wm = mat('#fff', { map: woodTex(wood, { planks: 10, vertical: true, seed }), roughness: .75, side: THREE.DoubleSide });
  La(g, [[0, 0], [r * .82, 0], [r, h], [r * .93, h], [r * .78, .03], [0, .03]], wm, 0, 0, 0, 18);
  const hm = ironM(); for (const t of [.2, .8]) rot(To(g, r * (.82 + .18 * t) + .006, .012, hm, 0, h * t, 0, 4, 20), PI / 2);
  mk(g, cached('wdisc' + r3(r), () => new THREE.CircleGeometry(r * .94, 24)), mat(water, { roughness: .08, metalness: .2, envMapIntensity: 1.5 }), 0, h * .85, 0).rotation.x = -PI / 2;
  if (handle) { To(g, r * 1.02, .01, hm, 0, h, 0, 4, 16, PI); for (const s of [-1, 1]) B(g, .04, .06, .03, hm, s * r * 1.0, h * .9, 0, .008); }
  if (ladle) { const lm = mat('#B88A4A'); rot(Cy(g, .012, .012, .5, lm, r * .4, h + .12, 0, 6), 0, 0, -.6); Sp(g, .05, lm, r * .2, h * .8, 0, 8, 6); }
  return g;
}

// =====================================================================================================
// ATMOSPHERE
// =====================================================================================================
/** Floating dust motes (THREE.Points). box=[x0,x1,y0,y1,z0,z1]. Call updateProps(root,t) or pts.userData.update(t). */
export function dustMotes({ count = 400, box = [-5, 5, .2, 6, -5, 5], color = '#FFE2A0', size = .035, opacity = .6, drift = .03, seed = 33 } = {}) {
  const R = rng(seed); const base = new Float32Array(count * 4); for (let i = 0; i < count; i++) base.set([R(), R(), R(), R() * TAU], i * 4);
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size, map: glowTex(), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(geo, m); p.frustumCulled = false; p.name = 'dustMotes';
  const [x0, x1, y0, y1, z0, z1] = box;
  p.userData.update = (t) => { for (let i = 0; i < count; i++) { const b = i * 4, ph = base[b + 3]; pos[i * 3] = x0 + (x1 - x0) * ((base[b] + Math.sin(t * .2 + ph) * .01) % 1); pos[i * 3 + 1] = y0 + (y1 - y0) * ((base[b + 1] + t * drift * (.5 + base[b + 2])) % 1); pos[i * 3 + 2] = z0 + (z1 - z0) * ((base[b + 2] + Math.cos(t * .17 + ph) * .01 + 1) % 1); } geo.attributes.position.needsUpdate = true; };
  p.userData.update(0); return p;
}
/** Soft additive light shaft (god ray) from (0,0,0) pointing down along -y, length L. */
export function lightShaft({ r0 = .7, r1 = 2, L = 12, color = '#FFD98A', opacity = .07 } = {}) {
  const g = G('lightShaft'); const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  mk(g, new THREE.CylinderGeometry(r0, r1, L, 16, 1, true), m, 0, -L / 2, 0, false); return g;
}

/** Registry: name -> factory (for tools / showcase). */
export const PROPS = { candle, candleCluster, chandelier, wallSconce, torch, banner, tapestry, curtains, rug, bookshelf, scrollPile, globe, pottedPlant, barrel, crate, table, chair,
  suitOfArmor, shieldDecor, leadedWindow, paintingFrame, woodenBeams, timberArch, stoneArchway, steps, alchemySet, anvil, toolRack, firewoodPile, waterBucket, dustMotes, lightShaft };
