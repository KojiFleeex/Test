// icefx.js - HERO EFFECTS for "How He Got Rich Selling Ice" (Frederic Tudor). three r170, plain ES module.
// Everything is a PURE function of the voice frame f (frames render out of order): no state is carried between calls,
// every random value comes from a seeded rng. Units = model metres (a stick piece is ~1.8 tall).
//
//   const FX = makeIceFX(scene, overlay, { renderer });
//   FX.heroBlock                  Group, origin = bottom centre (default at SPOT.heroBlock, y 0 - lead sets .position.y)
//     .userData.setMelt(k)        0 = full block, 1 = gone (shrink + round + puddle + drips; time-lapse)
//     .userData.setWet(k)         wet surface (warmAir shot), .userData.glint(f) sun glints (called by FX.update)
//   FX.drop.userData.set(f)       water drop on the +X top edge, period-continuous over LOOPLEN (= END + 1 frames)
//   FX.crate (Group, at SPOT.crate) + FX.crateAt(fx)   cooler -> crate -> 6 blocks -> sawdust -> heat (HERO timeline);
//                                  fx may be a time-remapped frame (slow-mo is the lead's remap)
//   FX.shavingAt(f) -> Vector3    flying shaving (HERO.shaving .. +22) toward SPOT.sawPile; FX.shaving mesh follows
//   FX.heat.set(f, f0, f1)        bare-ice heat arrows on the hero block (warmAir 883-945)
//   props: newspaper, coinPurse, coinStack, tag, crown, fruit, qmark, snowSign, calendar  (each .userData.set(...))
//   FX.sign(text, opts) -> Group  wooden painted sign on posts, .userData.set(f, f0) pops it up
//   FX.scarfWipe(f, camera)       yellow cloth across the lens (overlay scene), LOOP.scarfWipe .. frame ~10 of next loop
//   FX.update(f, camera)          convenience: drop + glints + scarf (pure)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as P from "./props.js";
import { SPOT, HERO, LOOP, END } from "./stories/ice_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (a, b, x) => cl((x - a) / (b - a));
const eo = (t) => 1 - Math.pow(1 - cl(t), 3);
/** damped spring 0 -> 1 with overshoot, t in frames */
const spr = (t, w = 0.42, d = 0.16) => (t <= 0 ? 0 : 1 - Math.exp(-t * d) * Math.cos(t * w));
const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const LOOPLEN = END;              // (lead fix) frame END duplicates frame 0: period = END frames (render 0..END-1)

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; };

// ================================================================== ICE MATERIAL
/** per-face frost texture: roughness map (G) low in the middle, frosty at the edges; colour map whiter at edges */
function frostMaps(seed = 3) {
  const N = 256, r = P.rng(seed);
  const edge = (x, y) => { const d = Math.min(x, y, N - x, N - y) / N; return 1 - sm(0.0, 0.16, d); };
  const rough = canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = edge(x, y); const n = 0.5 + 0.5 * Math.sin(x * 0.07 + Math.sin(y * 0.05) * 3) * Math.cos(y * 0.06);
      const v = 255 * cl(0.1 + 0.12 * n + 0.6 * e); const i = (y * N + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    g.strokeStyle = "rgba(150,150,150,0.5)"; for (let i = 0; i < 26; i++) { g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); let x = r() * N, y = r() * N; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += r.s(40); y += r.s(40); g.lineTo(x, y); } g.stroke(); }
  }, false);
  const col = canvasTex(N, N, (g) => {
    g.fillStyle = "#e4f5ff"; g.fillRect(0, 0, N, N);
    const gr = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, "rgba(255,255,255,0.95)"); q.addColorStop(1, "rgba(255,255,255,0)"); return q; };
    g.fillStyle = gr(0, 0, 0, 30); g.fillRect(0, 0, N, 30); g.fillStyle = gr(0, N, 0, N - 30); g.fillRect(0, N - 30, N, 30);
    g.fillStyle = gr(0, 0, 30, 0); g.fillRect(0, 0, 30, N); g.fillStyle = gr(N, 0, N - 30, 0); g.fillRect(N - 30, 0, 30, N);
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.35})`; const e = r() < 0.5; const x = e ? (r() < 0.5 ? r() * 22 : N - r() * 22) : r() * N, y = e ? r() * N : (r() < 0.5 ? r() * 22 : N - r() * 22);
      g.beginPath(); g.arc(x, y, 0.6 + r() * 2.2, 0, 7); g.fill(); }
  });
  // melt-pitted surface: height field of soft dents + ripples -> normal map (wobbly refraction = ice, not acrylic)
  const hgt = new Float32Array(N * N); const pits = Array.from({ length: 34 }, () => [r() * N, r() * N, 8 + r() * 30, 0.4 + r() * 0.8]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0.25 * Math.sin(x * 0.045 + Math.sin(y * 0.03) * 2.2) + 0.2 * Math.sin(y * 0.06 + x * 0.013);
    for (const [px, py, pr, pa] of pits) { let dx = Math.abs(x - px), dy = Math.abs(y - py); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); h -= pa * Math.exp(-(dx * dx + dy * dy) / (pr * pr)); }
    hgt[y * N + x] = h; }
  const nrm = canvasTex(N, N, (g) => { const img = g.createImageData(N, N); const H = (x, y) => hgt[((y + N) % N) * N + ((x + N) % N)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * 2.2, dy = (H(x, y + 1) - H(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1); const i = (y * N + x) * 4;
      img.data[i] = 128 + 127 * (-dx / l); img.data[i + 1] = 128 + 127 * (dy / l); img.data[i + 2] = 255 / l; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, false);
  // frost shell: white at the edges + speckles, transparent in the middle (drawn over the transmission pass)
  const shell = canvasTex(N, N, (g) => { const img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = edge(x, y), n = cl(0.5 + 0.5 * Math.sin(x * 0.05 + Math.sin(y * 0.07) * 3) * Math.cos(y * 0.043 + Math.sin(x * 0.031) * 2) - 0.6 * (hgt[y * N + x] < -0.3 ? 1 : 0)); const i = (y * N + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * cl(0.75 * Math.pow(e, 1.6) * (0.55 + 0.45 * n) + 0.05 * n); img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); for (let k = 0; k < 500; k++) { const x = r() * N, y = r() * N, e = edge(x, y); g.fillStyle = `rgba(255,255,255,${(0.1 + 0.5 * e) * r()})`; g.beginPath(); g.arc(x, y, 0.5 + r() * 1.6, 0, 7); g.fill(); } });
  return { rough, col, nrm, shell };
}
/** frost shell over a block mesh (transparent: renders after the transmission pass) */
const _frostM = new Map();
export function frostShell(geo, seed = 3, op = 0.85) { let m = _frostM.get(seed); if (!m) { const F = frostMaps(seed); m = new THREE.MeshStandardMaterial({ color: "#ffffff", alphaMap: F.shell, transparent: true, opacity: op, roughness: 0.55, depthWrite: false, emissive: "#dff2ff", emissiveIntensity: 0.12 }); _frostM.set(seed, m); }
  const s = new THREE.Mesh(geo, m); s.scale.setScalar(1.004); s.castShadow = false; s.renderOrder = 2; return s; }
export function makeIceMaterial({ seed = 3, tint = "#86d0ec", dist = 2.4, thickness = 1.6, glow = "#2f8fb0", glowI = 0.16 } = {}) {
  const F = frostMaps(seed);
  return new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: F.col, roughness: 1.0, roughnessMap: F.rough, metalness: 0,
    normalMap: F.nrm, normalScale: new THREE.Vector2(0.45, 0.45), transmission: 1, thickness, ior: 1.31, attenuationColor: new THREE.Color(tint), attenuationDistance: dist, dispersion: 0.25,
    specularIntensity: 1, specularColor: new THREE.Color("#ffffff"), clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 1.25, emissive: new THREE.Color(glow), emissiveIntensity: glowI });
}
const waterMat = () => new THREE.MeshPhysicalMaterial({ color: "#f2fbff", roughness: 0.02, transmission: 1, thickness: 0.25, ior: 1.33, specularIntensity: 1, envMapIntensity: 1.4, clearcoat: 1 });

// glint star texture (4-point) for sun sparkles
let _star;
const starTex = () => _star || (_star = canvasTex(128, 128, (g) => {
  const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.12, "rgba(255,250,235,0.8)"); q.addColorStop(0.4, "rgba(255,240,210,0.08)"); q.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,0.9)";
  for (const a of [0, PI / 2, PI / 4, -PI / 4]) { const L = a % (PI / 2) ? 34 : 62; g.save(); g.translate(64, 64); g.rotate(a); g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -1.6); g.lineTo(L, 0); g.lineTo(0, 1.6); g.fill(); g.restore(); }
}));
function glintSprite(size = 0.5) {
  const m = new THREE.SpriteMaterial({ map: starTex(), color: new THREE.Color(3.2, 3.0, 2.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.userData.noAO = true; return s;
}

/** inner bubbles + cracks of a block (opaque, so they show refracted through the transmission pass) */
function innards(parent, w, h, d, seed, nB = 120, nC = 5) {
  const r = P.rng(seed);
  const bm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.15, emissive: "#e6f6ff", emissiveIntensity: 0.55 });
  const ib = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), bm, nB); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < nB; i++) { const k = r(); let cx, cy, cz, s, st = 1;
    if (k < 0.7) { const a = r() * PI * 2, rr = Math.sqrt(r()) * 0.22; cx = Math.cos(a) * rr * w; cz = Math.sin(a) * rr * d * 0.6; cy = h * (0.42 + (r() + r() - 1) * 0.2); s = 0.0035 + r() * 0.006; }   // cloudy core
    else if (k < 0.96) { cx = r.s(0.4) * w; cy = h * (0.08 + r() * 0.84); cz = r.s(0.4) * d; s = 0.005 + r() * 0.008; }                                           // scattered
    else { const col = Math.floor(r() * 6); cx = (hsh(col) - 0.5) * 0.6 * w; cz = (hsh(col + 9) - 0.5) * 0.6 * d; cy = h * (0.15 + r() * 0.7); s = 0.006 + r() * 0.006; st = 2.2; }   // vertical trails
    s *= Math.max(w, 0.8); m4.compose(V(cx, cy, cz), q, V(s, s * st, s)); ib.setMatrixAt(i, m4); }
  ib.castShadow = false; parent.add(ib);
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.2, side: THREE.DoubleSide, emissive: "#eaf7ff", emissiveIntensity: 0.6, transparent: false });
  for (let i = 0; i < nC; i++) { const sh = new THREE.Shape(); const R = (0.08 + r() * 0.14) * w; const n = 9;
    for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2, rr = R * (0.35 + r() * 0.75); k ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.18) : sh.moveTo(rr, 0); }
    const c = mesh(parent, new THREE.ShapeGeometry(sh), cm, r.s(0.28) * w, h * (0.25 + r() * 0.5), r.s(0.3) * d, r.s(1.4), r.s(PI), r.s(0.8)); c.castShadow = false; c.scale.z = 0.01; }
  return ib;
}

/** a single ice block (Group, origin bottom centre). own material clone if `own` (needed for setWet) */
export function iceBlock(w, h, d, { mat, seed = 5, inner = true, bevel } = {}) {
  const g = new THREE.Group();
  const geo = new RoundedBoxGeometry(w, h, d, 3, bevel ?? Math.min(w, h, d) * 0.08);
  const b = mesh(g, geo, mat, 0, h / 2, 0); b.castShadow = true; b.add(frostShell(geo, 9, 0.7));
  if (inner) { const ig = new THREE.Group(); ig.position.y = 0; innards(ig, w * 0.82, h * 0.86, d * 0.82, seed, Math.round(120 + w * 120), 1 + Math.round(w)); ig.position.y = h * 0.07; g.add(ig); }
  g.userData.body = b; return g;
}

// ================================================================== MAIN
export function makeIceFX(scene, overlay, { renderer } = {}) {
  const FX = {};
  const iceMat = makeIceMaterial({});
  const iceMatSmall = makeIceMaterial({ seed: 9, tint: "#7ccbec", dist: 0.9, thickness: 0.4, glow: "#3a9cc4", glowI: 0.3 });
  FX.iceMat = iceMat; FX.iceMatSmall = iceMatSmall;
  FX.iceBlock = (s = 0.8, o = {}) => iceBlock(s, s * 0.9, s, { mat: iceMatSmall, seed: Math.round(s * 100), ...o });
  const wMat = waterMat();

  // ---------------------------------------------------------------- 1. HERO BLOCK
  const HW = 3.2, HH = 2.8, HD = 2.6;
  const hero = new THREE.Group(); hero.name = "heroBlock"; hero.position.set(SPOT.heroBlock[0], 0, SPOT.heroBlock[1]); scene.add(hero);
  const heroMat = iceMat;                                       // wet state = a second material swapped in
  const heroWet = makeIceMaterial({ seed: 3 }); heroWet.roughnessMap = null; heroWet.roughness = 0.03; heroWet.clearcoat = 1; heroWet.clearcoatRoughness = 0.02;
  const body = new THREE.Group(); hero.add(body);
  const RADS = [0.14, 0.38, 0.62, 0.9, 1.15];
  const geos = RADS.map((rr) => new RoundedBoxGeometry(HW, HH, HD, 4, rr));
  const heroMesh = mesh(body, geos[0], heroMat, 0, HH / 2, 0); const heroFrost = frostShell(geos[0], 3, 0.9); heroMesh.add(heroFrost);
  const inner = new THREE.Group(); body.add(inner); innards(inner, HW * 0.8, HH * 0.82, HD * 0.8, 17, 900, 6); inner.position.y = HH * 0.08;
  // wet droplets on the surface (setWet)
  const wetIM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), wMat, 70); wetIM.castShadow = false; body.add(wetIM);
  const wetPts = []; { const r = P.rng(41); for (let i = 0; i < 70; i++) { const face = r(); let p, n;
    if (face < 0.4) { p = V(r.s(HW / 2 - 0.2), HH, r.s(HD / 2 - 0.2)); n = V(0, 1, 0); } else if (face < 0.75) { p = V(r.s(HW / 2 - 0.15), 0.2 + r() * (HH - 0.4), HD / 2); n = V(0, 0, 1); } else { p = V(HW / 2, 0.2 + r() * (HH - 0.4), r.s(HD / 2 - 0.15)); n = V(1, 0, 0); }
    wetPts.push({ p, n, s: 0.025 + r() * 0.05, t: r() }); } }
  // puddle (unscaled, on the dock)
  const pudShape = new THREE.Shape(); { const r = P.rng(8); const n = 24; for (let k = 0; k <= n; k++) { const a = (k / n) * PI * 2, rr = 1 + 0.18 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5) + r.s(0.05); k ? pudShape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : pudShape.moveTo(rr, 0); } }
  const puddle = new THREE.Mesh(new THREE.ShapeGeometry(pudShape, 6), new THREE.MeshPhysicalMaterial({ color: "#d8eef4", roughness: 0.02, metalness: 0.35, clearcoat: 1, transparent: true, opacity: 0.42, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }));
  puddle.rotation.x = -PI / 2; puddle.position.y = 0.012; puddle.receiveShadow = true; puddle.visible = false; hero.add(puddle);
  const wetRing = new THREE.Mesh(puddle.geometry, new THREE.MeshStandardMaterial({ color: "#2a1608", roughness: 0.3, transparent: true, opacity: 0.2, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
  wetRing.position.y = -0.001; wetRing.scale.set(1.18, 1.22, 1); puddle.add(wetRing);
  // melt drips running down the sides
  const drips = []; for (let i = 0; i < 8; i++) { const m = mesh(hero, new THREE.SphereGeometry(1, 12, 8), wMat); m.castShadow = false; m.visible = false; drips.push(m); }
  // sun glints on the top edges
  const glints = [[-1.35, 2.78, 1.2], [1.5, 2.6, 1.25], [1.58, 1.4, 1.2], [0.3, 2.8, 1.28], [-1.58, 1.9, 1.24]].map(([x, y, z], i) => { const s = glintSprite(0.55 + 0.15 * (i % 2)); s.position.set(x, y, z); body.add(s); return s; });
  hero.userData.glint = (f) => glints.forEach((s, i) => { const ph = (f * 0.045 + i * 0.37) % 1; const k = Math.pow(Math.max(0, Math.sin(ph * PI)), 6); s.material.opacity = 0.15 + 0.85 * k; s.scale.setScalar((0.35 + 0.55 * k) * (0.8 + 0.2 * (i % 2))); s.material.rotation = f * 0.01 + i; });
  hero.userData.setWet = (k) => { heroMesh.material = k > 0.02 ? heroWet : heroMat; wetIM.count = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (const w of wetPts) { const s = w.s * cl((k - w.t * 0.6) * 3); if (s <= 0.002) continue; const sc = V(s, s, s); sc.setComponent(w.n.x ? 0 : w.n.y ? 1 : 2, s * 0.45); m4.compose(w.p, q, sc); wetIM.setMatrixAt(wetIM.count++, m4); }
    wetIM.instanceMatrix.needsUpdate = true; wetIM.visible = wetIM.count > 0; };
  hero.userData.setMelt = (k) => { k = cl(k); body.visible = k < 0.995;
    const sx = lerp(1, 0.18, Math.pow(k, 0.9)), sy = lerp(1, 0.08, Math.pow(k, 0.8)), idx = Math.min(RADS.length - 1, Math.floor(k * RADS.length * 0.999));
    heroMesh.geometry = geos[idx]; heroFrost.geometry = geos[idx]; body.scale.set(sx, sy, sx * lerp(1, 1.05, k));
    glints.forEach((s) => (s.visible = k < 0.55)); inner.visible = k < 0.8;
    puddle.visible = k > 0.02; const pr = lerp(0.2, 2.7, Math.sqrt(k)); puddle.scale.set(pr * 1.15, pr * 0.95, 1); puddle.material.opacity = 0.42 * (1 - 0.3 * sm(0.85, 1, k));
    drips.forEach((m, i) => { const r = hsh(i + 3); const u = (k * (9 + i * 1.3) + r) % 1; const on = k > 0.04 && k < 0.95;
      m.visible = on; if (!on) return; const side = i % 4, hx = (HW / 2) * sx, hz = (HD / 2) * sx * 1.03, top = HH * sy; const t = hsh(i * 7) * 1.6 - 0.8;
      const yy = lerp(top - 0.05, 0.06, u * u); const p = side === 0 ? V(hx + 0.03, yy, t * hz) : side === 1 ? V(-hx - 0.03, yy, t * hz) : side === 2 ? V(t * hx, yy, hz + 0.03) : V(t * hx, yy, -hz - 0.03);
      m.position.copy(p); const s = 0.05 + 0.03 * r; m.scale.set(s, s * (1.3 + 0.8 * u), s); }); };
  hero.userData.setMelt(0); hero.userData.setWet(0);
  FX.heroBlock = hero;

  // ---------------------------------------------------------------- 2. THE DROP (period-continuous across the loop)
  const DROP = { cycles: 23, u0: 0.3, fallG: 0.012 };       // 23 cycles over LOOPLEN -> ~82.9 frames; u(0)=.3 growing, u(LOOP.dropSpot)~.7 big
  const drop = new THREE.Group(); hero.add(drop); const dropM = mesh(drop, new THREE.SphereGeometry(1, 24, 16), wMat); dropM.castShadow = false;
  const dGlint = glintSprite(0.18); drop.add(dGlint);
  const splash = new THREE.Group(); hero.add(splash);
  const ring = mesh(splash, new THREE.TorusGeometry(1, 0.22, 6, 24), wMat, 0, 0, 0, PI / 2); ring.castShadow = false;
  const spl = [0, 1, 2, 3, 4].map(() => { const m = mesh(splash, new THREE.SphereGeometry(1, 8, 6), wMat); m.castShadow = false; return m; });
  const dropAnchor = V(HW / 2 + 0.02, HH - 0.12, HD * 0.18);
  drop.userData.set = (f) => {
    const T = LOOPLEN / DROP.cycles; const raw = ((f % LOOPLEN) + LOOPLEN) % LOOPLEN; const u = (((raw / T + DROP.u0) % 1) + 1) % 1;
    const uFall = 0.7, fallLen = Math.sqrt((2 * (dropAnchor.y - 0.05)) / DROP.fallG) / T, uLand = uFall + fallLen;
    let r, x = dropAnchor.x, y = dropAnchor.y, sy = 1, sx = 1;
    if (u < uFall) { const g = eo(u / 0.62); r = lerp(0.025, 0.12, g); const w = sm(0.6, 0.66, u) * Math.exp(-(u - 0.6) * T / 6) * Math.sin((u - 0.6) * T * 1.1);
      y -= r * 0.55 + 0.1 * sm(0.4, uFall, u); sy = 1.15 + 0.2 * sm(0.5, uFall, u) + 0.12 * w; sx = 1 - 0.06 * w; x += r * 0.75; }
    else if (u < uLand) { const t = (u - uFall) * T; r = 0.12; x += r * 0.75; y = dropAnchor.y - r * 0.55 - 0.1 - 0.5 * DROP.fallG * t * t; sy = 1.35; sx = 0.85; }
    else { r = 0; }
    drop.visible = r > 0; if (r > 0) { drop.position.set(x, Math.max(0.05, y), dropAnchor.z); dropM.scale.set(r * sx, r * sy, r * sx); dGlint.position.set(-r * 0.3, r * 0.5, r * 0.6); dGlint.scale.setScalar(r * 2.2); }
    // splash: frames since landing (may come from the previous cycle)
    let ts = (u - uLand) * T; if (ts < 0) ts += T; const on = ts < 11; splash.visible = on;
    if (on) { const k = ts / 11; splash.position.set(dropAnchor.x + 0.09, 0.02, dropAnchor.z); ring.scale.set(0.05 + 0.25 * eo(k), 0.05 + 0.25 * eo(k), 0.05 * (1 - k) + 0.01);
      spl.forEach((m, i) => { const a = i * 1.3 + 0.4, v = 0.035 + 0.01 * i; m.position.set(Math.cos(a) * v * ts, Math.max(0, 0.09 * ts - 0.012 * ts * ts), Math.sin(a) * v * ts); m.scale.setScalar(0.022 * (1 - k)); }); }
  };
  drop.userData.cfg = DROP; FX.drop = drop;

  // ---------------------------------------------------------------- 3. HEAT ARROWS (tubes + flowing dashes + particles)
  const dashTex = canvasTex(128, 8, (g) => { g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 128, 8); for (let i = 0; i < 4; i++) { const q = g.createLinearGradient(i * 32, 0, i * 32 + 24, 0); q.addColorStop(0, "rgba(255,255,255,0.2)"); q.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = q; g.fillRect(i * 32, 0, 24, 8); } });
  dashTex.wrapS = dashTex.wrapT = THREE.RepeatWrapping;
  function heatSet({ curves, inner = [], hot = "#ff7a1a", target = 0.95 }) {
    const g = new THREE.Group(); g.visible = false;
    const mk = (col, op) => { const t = dashTex.clone(); t.needsUpdate = true; t.repeat.set(6, 1); return new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), map: t, transparent: true, opacity: op, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); };
    const mO = mk(hot, 0.95), mI = mk("#ff4a12", 0.6);
    const headM = new THREE.MeshBasicMaterial({ color: new THREE.Color(hot).multiplyScalar(2.4), toneMapped: false, transparent: true });
    const headI = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff5a1a").multiplyScalar(1.8), toneMapped: false, transparent: true });
    const build = (pts, mat, rad, hm) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); const tg = new THREE.TubeGeometry(c, 48, rad, 6, false); const m = new THREE.Mesh(tg, mat); m.userData.noAO = true; g.add(m);
      const head = new THREE.Mesh(new THREE.ConeGeometry(rad * 2.6, rad * 6, 10), hm); g.add(head); return { c, m, head, n: tg.index.count, rad }; };
    const O = curves.map((p) => build(p, mO, 0.035, headM)), I = inner.map((p) => build(p, mI, 0.018, headI));
    const pm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb060").multiplyScalar(3), toneMapped: false }), 200); pm.frustumCulled = false; g.add(pm);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), tmp = V();
    /** f0..f1 window; inside = 0..1 strength of the inner (damped) legs */
    g.userData.set = (f, f0, f1, { inside = 1, speed = 1 } = {}) => {
      const t = f - f0, on = f >= f0 - 1 && f <= f1 + 8; g.visible = on; if (!on) return;
      const grow = eo(t / 12), fade = 1 - lin(f1, f1 + 8, f);
      mO.opacity = 0.95 * fade; mO.map.offset.x = -f * 0.09 * speed; mI.opacity = 0.55 * fade * inside; mI.map.offset.x = -f * 0.025 * speed; headM.opacity = fade; headI.opacity = fade * inside;
      pm.count = 0;
      const place = (L, prog, slow, i0) => { L.m.geometry.setDrawRange(0, Math.floor(L.n * prog / 36) * 36); const pe = L.c.getPointAt(cl(prog)), tn = L.c.getTangentAt(cl(prog));
        L.head.position.copy(pe); L.head.quaternion.setFromUnitVectors(up, tn); L.head.visible = prog > 0.05;
        const np = slow ? 3 : 6; for (let k = 0; k < np; k++) { const u = ((t * (slow ? 0.012 : 0.045) * speed + k / np + hsh(i0) ) % 1) * prog; if (u <= 0.01) continue; L.c.getPointAt(u, tmp);
          const s = L.rad * (slow ? 1.6 : 1.5) * Math.sin(PI * u / Math.max(prog, 0.01)) * fade; m4.compose(tmp, q, V(s, s, s)); if (pm.count < 200) pm.setMatrixAt(pm.count++, m4); } };
      O.forEach((L, i) => place(L, grow * (1 - 0.15 * hsh(i)), false, i));
      const gi = eo((t - 10) / 22) * inside; I.forEach((L, i) => { L.m.visible = L.head.visible = gi > 0.02; if (gi > 0.02) place(L, gi, true, i + 20); });
      pm.instanceMatrix.needsUpdate = true;
    };
    return g;
  }
  // bare heat on the hero block (local to the block, ends on its surface)
  {
    const ends = [[1.6, 2.2, 0.9], [1.6, 1.1, 1.0], [0.6, 2.8, 1.0], [-0.7, 2.8, 0.7], [1.0, 0.6, 1.3], [-1.6, 1.6, 1.0]];
    const curves = ends.map(([x, y, z], i) => { const d = V(x, y - 1.4, z).normalize(); const s = V(x, y, z).addScaledVector(d, 2.4); s.y += 0.5; const m = V(x, y, z).addScaledVector(d, 1.2); m.x += (i % 2 ? 0.35 : -0.35); m.y += 0.4; return [s.toArray(), m.toArray(), [x + d.x * 0.08, y + d.y * 0.08, z + d.z * 0.08]]; });
    FX.heat = heatSet({ curves }); hero.add(FX.heat);
    const set0 = FX.heat.userData.set; FX.heat.set = (f, f0 = 883, f1 = 945) => set0(f, f0, f1, { inside: 0 });
  }

  // ---------------------------------------------------------------- 4. HERO CROSS-SECTION CRATE
  const crate = new THREE.Group(); crate.name = "crate"; crate.position.set(SPOT.crate[0], 0, SPOT.crate[1]); scene.add(crate);
  const CW = 2.4, CH = 1.9, CD = 1.0, WT = 0.08;
  const BS = 0.56, BH = 0.52;
  const SLOTS = []; for (const [row, y] of [[0, 0.22 + BH / 2 - 0.0], [1, 0.22 + BH + 0.12 + BH / 2]]) for (const x of [-0.7, 0, 0.7]) SLOTS.push(V(x, y - BH / 2, 0.14));
  // order: bottom L, bottom R, bottom M, top L, top M, top R (last = top right, lands at HERO.lastBlock)
  const ORDER = [0, 2, 1, 3, 4, 5];
  const woodTex = canvasTex(256, 64, (g) => { const r = P.rng(4); g.fillStyle = "#b98652"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "90,52,24" : "220,180,130"},${0.12 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 1.5; g.beginPath(); const y = r() * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + r.s(6), 170, y + r.s(6), 256, y + r.s(4)); g.stroke(); }
    g.fillStyle = "rgba(60,30,10,0.55)"; g.beginPath(); g.ellipse(70 + r() * 120, 20 + r() * 24, 6, 3, 0, 0, 7); g.fill(); });
  const plankM = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({ map: woodTex, color: ["#ffffff", "#e8d2b8", "#f3dcc0"][i], roughness: 0.78 }));
  const darkM = P.M("#5a3a22", 0.8), nailM = P.M("#3a3a3e", 0.4, 0.8);
  const box = new THREE.Group(); crate.add(box);
  const planks = (parent, w, h, d, n, x, y, z, vertical = false) => { for (let i = 0; i < n; i++) { const ph = (vertical ? w : h) / n;
    const m = vertical ? mesh(parent, P.rbox(ph - 0.012, h, d, 0.012), plankM[i % 3], x - w / 2 + ph * (i + 0.5), y, z) : mesh(parent, P.rbox(w, ph - 0.012, d, 0.012), plankM[i % 3], x, y - h / 2 + ph * (i + 0.5), z);
    for (const s of [-1, 1]) { const nx = vertical ? m.position.x : x + s * (w / 2 - 0.06), ny = vertical ? y + s * (h / 2 - 0.06) : m.position.y; mesh(parent, new THREE.SphereGeometry(0.012, 6, 4), nailM, nx, ny, z + d / 2 + 0.002); } } };
  planks(box, CW, CH, WT, 4, 0, CH / 2, -CD / 2 + WT / 2);                                     // back
  planks(box, CW, WT, CD, 3, 0, WT / 2, 0, true);                                              // floor (vertical split)
  for (const s of [-1, 1]) { const side = new THREE.Group(); side.position.set(s * (CW / 2 - WT / 2), 0, 0); side.rotation.y = s * PI / 2; box.add(side); planks(side, CD, CH, WT, 4, 0, CH / 2, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(box, P.rbox(0.1, CH + 0.02, 0.1, 0.02), darkM, sx * (CW / 2 - 0.02), CH / 2, sz * (CD / 2 - 0.02));
  for (const sx of [-1, 1]) mesh(box, P.rbox(0.1, 0.1, CD, 0.02), darkM, sx * (CW / 2 - 0.02), CH - 0.02, 0);
  mesh(box, P.rbox(CW, 0.1, 0.1, 0.02), darkM, 0, CH - 0.02, -CD / 2 + 0.02);
  // front wall: hinged at the bottom front edge, folds down toward +Z; TUDOR ICE stencil
  const front = new THREE.Group(); front.position.set(0, 0, CD / 2); box.add(front);
  planks(front, CW, CH, WT, 4, 0, CH / 2, -WT / 2);
  const stencil = canvasTex(512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = "rgba(40,22,10,0.82)"; g.font = "900 92px 'Segoe UI Black', Impact, sans-serif"; g.textAlign = "center"; g.fillText("TUDOR", 256, 112); g.font = "900 64px 'Segoe UI Black', Impact, sans-serif"; g.fillText("ICE  ·  BOSTON", 256, 200); });
  const sten = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: stencil, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); sten.position.set(0, CH / 2, 0.003); front.add(sten);
  mesh(front, P.rbox(CW, 0.1, 0.1, 0.02), darkM, 0, CH - 0.05, 0); mesh(front, P.rbox(CW, 0.1, 0.1, 0.02), darkM, 0, 0.05, 0);
  // (lead r3) diagonal brace removed: it crossed the TUDOR ICE stencil
  // cooler (mini picnic cooler: blue body, white lid, handle)
  const cooler = new THREE.Group(); crate.add(cooler);
  const coolBody = mesh(cooler, P.rbox(1.1, 0.62, 0.66, 0.08), P.M("#2f7fd0", 0.35), 0, 0.31, 0);
  mesh(cooler, P.rbox(1.12, 0.08, 0.68, 0.03), P.M("#f4f4f0", 0.4), 0, 0.08, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.62, -0.33); cooler.add(lid);
  mesh(lid, P.rbox(1.14, 0.14, 0.7, 0.06), P.M("#f4f4f0", 0.35), 0, 0.07, 0.33); mesh(lid, P.rbox(0.5, 0.06, 0.1, 0.03), P.M("#d8d8d4", 0.4), 0, 0.16, 0.33);
  for (const s of [-1, 1]) mesh(cooler, P.rbox(0.08, 0.22, 0.14, 0.03), P.M("#f4f4f0", 0.4), s * 0.58, 0.42, 0);
  const coolIce = FX.iceBlock(0.32); coolIce.position.set(-0.15, 0.4, 0.02); cooler.add(coolIce);
  const coolIce2 = FX.iceBlock(0.26); coolIce2.position.set(0.2, 0.4, -0.05); coolIce2.rotation.y = 0.5; cooler.add(coolIce2);
  // 6 ice blocks
  const blocks = SLOTS.map((p, i) => { const b = iceBlock(BS, BH, BS, { mat: iceMatSmall, seed: 30 + i }); crate.add(b); return b; });
  // sawdust fill volume (gap slabs rising with the level) - textured, sits just behind the particle surface
  const sawTex = canvasTex(256, 256, (g) => { const r = P.rng(12); g.fillStyle = "#d9a64a"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) { const c = r(); g.strokeStyle = c < 0.3 ? "rgba(150,96,36,0.7)" : c < 0.7 ? "rgba(240,196,110,0.75)" : "rgba(255,226,160,0.7)"; g.lineWidth = 1 + r() * 2.2; g.beginPath(); const x = r() * 256, y = r() * 256, a = r() * 7, L = 3 + r() * 9; g.arc(x, y, L, a, a + 1.2 + r() * 2); g.stroke(); } });
  sawTex.wrapS = sawTex.wrapT = THREE.RepeatWrapping; sawTex.repeat.set(1.5, 1.5);
  const sawM = new THREE.MeshStandardMaterial({ map: sawTex, bumpMap: sawTex, bumpScale: 3, color: "#e9d2a6", roughness: 0.92 });
  const IX = CW / 2 - WT, IZ0 = -CD / 2 + WT, IZ1 = CD / 2 - 0.035, TOP = 1.80;
  const gx = [-1.05, -0.35, 0.35, 1.05];
  const SLABS = [ // [x0,x1,y0,y1,z0,z1]
    [-IX, IX, WT, 0.22, IZ0, IZ1], [-IX, IX, 0.22 + BH, 0.22 + BH + 0.12, IZ0, IZ1], [-IX, IX, 0.22 + 2 * BH + 0.12, TOP, IZ0, IZ1],
    ...gx.map((x) => [x - 0.07, x + 0.07, WT, TOP, IZ0, IZ1]), [-IX, IX, WT, TOP, IZ0, -0.14] ];
  const unitBox = new THREE.BoxGeometry(1, 1, 1); unitBox.translate(0, 0.5, 0);
  const slabs = SLABS.map(([x0, x1, y0, y1, z0, z1]) => { const m = mesh(crate, unitBox, sawM, (x0 + x1) / 2, y0, (z0 + z1) / 2); m.userData.s = [x1 - x0, y1 - y0, z1 - z0, y0, y1]; return m; });
  // shavings (InstancedMesh of curled ribbons)
  const shavGeo = (() => { const gg = new THREE.PlaneGeometry(1, 0.2, 18, 1); const p = gg.attributes.position;   // (lead r2) tighter curls (spiral), narrower ribbon
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) * 1.8, a = (x + 0.5) * 3.6, R = 0.2 - 0.08 * (x + 0.5); p.setXYZ(i, R * Math.sin(a) - 0.05, R * (1 - Math.cos(a)) - 0.1, y + x * 0.12); }   // (r4) flat flake, half a curl
    gg.computeVertexNormals(); return gg; })();
  const NS = 13000;   // (r3) denser curl layer over the fill volume
  const shavM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.05, side: THREE.DoubleSide });
  const shav = new THREE.InstancedMesh(shavGeo, shavM, NS); shav.castShadow = true; shav.receiveShadow = true; shav.frustumCulled = false; crate.add(shav);
  const SH = []; { const r = P.rng(77); const cols = ["#e8b85a", "#d9a142", "#f2cf86", "#c98d3a", "#f7deaa", "#b97d34", "#e3aa4e"];
    // gap regions on the front cut face (z ~ IZ1) for the visible particles
    const FR = [[-IX, IX, WT, 0.22], [-IX, IX, 0.22 + BH, 0.34 + BH], [-IX, IX, 0.34 + 2 * BH, TOP], ...gx.map((x) => [x - 0.08, x + 0.08, WT, 0.34 + 2 * BH])];
    for (let i = 0; i < NS; i++) { const c = new THREE.Color(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.3); shav.setColorAt(i, c);
      let tp, kind = r();
      if (kind < 0.66) { const a = FR[Math.floor(r() * FR.length)]; tp = V(lerp(a[0], a[1], r()), lerp(a[2], a[3], r()), IZ1 + 0.03 - r() * 0.13); }
      else if (kind < 0.92) { tp = V(r.s(IX - 0.02), TOP - 0.02 + r() * 0.09 + 0.06 * Math.exp(-((r() - 0.5) ** 2) * 6), lerp(IZ0, IZ1 + 0.01, r())); }
      else { tp = V(lerp(-IX, IX, r()), lerp(WT, TOP, r()), IZ1 - r() * 0.05); tp.x = gx[Math.floor(r() * 4)] + r.s(0.07); }
      const s = (kind < 0.66 ? 0.026 : 0.02) + Math.pow(r(), 2.4) * 0.035; SH.push({ tp, s, rot: new THREE.Euler(r.s(PI), r.s(PI), r.s(PI)), spin: V(r.s(0.5), r.s(0.5), r.s(0.5)), rank: 0, mx: r.s(0.25), mz: r.s(0.18), jitter: r() }); }
    const order = SH.map((s, i) => i).sort((a, b) => SH[a].tp.y - SH[b].tp.y); order.forEach((idx, k) => (SH[idx].rank = k / NS)); shav.instanceColor.needsUpdate = true; }
  // shovel pouring from above
  const shovel = new THREE.Group(); crate.add(shovel);
  mesh(shovel, new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), P.M("#8a5a30", 0.75), 0.75, 0, 0, 0, 0, -PI / 2);
  const blade = mesh(shovel, P.rbox(0.42, 0.04, 0.38, 0.015), P.M("#9aa0a6", 0.35, 0.9), 0, -0.02, 0);
  const shovHeap = mesh(shovel, new THREE.SphereGeometry(0.17, 12, 8), sawM, 0, 0.04, 0); shovHeap.scale.y = 0.45;
  // chips (last block landing)
  const chipGeo = new THREE.TetrahedronGeometry(1, 0);
  const chips = new THREE.InstancedMesh(chipGeo, new THREE.MeshStandardMaterial({ color: "#e8f7ff", roughness: 0.05, metalness: 0.15, emissive: "#bfe6ff", emissiveIntensity: 0.6, envMapIntensity: 2 }), 22); chips.frustumCulled = false; crate.add(chips);
  const chipGl = [0, 1, 2, 3].map(() => { const s = glintSprite(0.3); crate.add(s); return s; });
  // heat in the crate: outer legs end on the box surface, inner damped legs through the sawdust to the ice
  const cHeat = heatSet({
    curves: [[[2.9, 3.4, 0.5], [2.0, 2.9, 0.55], [0.75, CH + 0.04, 0.5]], [[-2.4, 3.6, 0.5], [-1.4, 2.8, 0.5], [-0.7, CH + 0.04, 0.5]], [[3.4, 1.7, 0.5], [2.3, 1.5, 0.55], [CW / 2 + 0.03, 1.1, 0.5]],
      [[3.3, 0.2, 0.6], [2.2, 0.4, 0.55], [CW / 2 + 0.03, 0.45, 0.5]], [[-3.3, 1.0, 0.5], [-2.2, 1.2, 0.55], [-CW / 2 - 0.03, 1.15, 0.5]], [[0.2, 3.9, 0.5], [0.1, 2.9, 0.5], [0.05, CH + 0.04, 0.5]]],
    inner: [[[0.75, CH, 0.5], [0.72, 1.66, 0.5], [0.7, 1.52, 0.5]], [[-0.7, CH, 0.5], [-0.68, 1.64, 0.5], [-0.7, 1.52, 0.5]], [[CW / 2 - 0.02, 1.1, 0.5], [1.12, 1.1, 0.5], [1.0, 1.08, 0.5]],
      [[CW / 2 - 0.02, 0.45, 0.5], [1.12, 0.45, 0.5], [1.0, 0.46, 0.5]], [[-CW / 2 + 0.02, 1.15, 0.5], [-1.12, 1.15, 0.5], [-1.0, 1.12, 0.5]], [[0.05, CH, 0.5], [0.04, 1.66, 0.5], [0.03, 1.52, 0.5]]] });
  crate.add(cHeat);
  const levelAt = (f) => lerp(WT, TOP, sm(HERO.pour0 + 4, HERO.close, f));
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), tv = V(), sv = V();
  const mouthAt = (f) => V(lerp(-0.8, 0.8, 0.5 + 0.5 * Math.sin((f - HERO.pour0) * 0.11)), 3.0, 0.15);
  /** the whole cross-section at (possibly time-remapped) frame f */
  const crateAt = (f) => {
    const H = HERO;
    // cooler: visible from (cooler - 30) until the swap; lid closes at H.cooler with a bounce
    const swap = H.crate - 4; const coolOn = f < swap + 2 && f >= H.cooler - 40; cooler.visible = coolOn;
    if (coolOn) { const lt = f - (H.cooler - 6); lid.rotation.x = -1.7 * (1 - spr(lt, 0.55, 0.22)) * (lt < 0 ? 1 : 1);
      const mk = sm(swap - 8, swap + 2, f); cooler.scale.set(lerp(1, CW / 1.1, mk), lerp(1, CH / 0.74, mk) * (1 - 0.15 * Math.sin(PI * mk)), lerp(1, CD / 0.66, mk)); }
    const crOn = f >= swap; box.visible = crOn; const ck = spr(f - swap, 0.5, 0.2); box.scale.set(lerp(0.9, 1, ck), lerp(0.8, 1, ck), lerp(0.9, 1, ck));
    front.rotation.x = crOn ? lerp(0, PI / 2 - 0.02, (() => { const t = f - (H.crate + 2); if (t <= 0) return 0; const k = cl(t / 12); return k < 1 ? k * k : 1 - 0.06 * Math.exp(-(t - 12) * 0.3) * Math.abs(Math.sin((t - 12) * 0.9)); })()) : 0;
    // blocks
    blocks.forEach((b, j) => { const i = ORDER.indexOf(j); const arr = H.slide0 + 6 + i * ((H.lastBlock - H.slide0 - 6) / 5), st = arr - (i === 5 ? 7 : 9);
      const P0 = SLOTS[j], top = j >= 3; b.visible = crOn && f >= H.slide0 - 6;
      if (!b.visible) return; let pos;
      if (f < st) pos = top ? P0.clone().add(V(0, 2.4 + i * 0.2, 0)) : P0.clone().add(V((j - 1) * 1.1 + (j === 0 ? -1 : j === 2 ? 1 : 0) * 0.5, 0, 1.7));
      else if (f < arr) { const u = (f - st) / (arr - st); pos = top ? P0.clone().add(V(0, 2.4 * (1 - u * u) + i * 0.2 * (1 - u), 0)) : P0.clone().add(V(((j - 1) * 1.1 + (j === 0 ? -1 : j === 2 ? 1 : 0) * 0.5) * (1 - eo(u)), 0, 1.7 * (1 - eo(u)))); }
      else { const t = f - arr; const bounce = Math.exp(-t * 0.28) * Math.sin(t * 0.9); pos = P0.clone(); if (top) pos.y += Math.abs(bounce) * 0.06; else pos.z += -bounce * 0.03; }
      b.position.copy(pos); const sq = f >= arr ? 1 - 0.1 * Math.exp(-(f - arr) * 0.35) * Math.cos((f - arr) * 0.9) : 1; b.scale.set(2 - sq, sq, 2 - sq);
      b.rotation.y = f < arr ? (1 - (f - st) / (arr - st)) * 0.25 * (j % 2 ? 1 : -1) * cl((f - st) / 2 + 1) : 0; });
    if (f < H.slide0 - 6) blocks.forEach((b) => (b.visible = false));
    // chips at the last block
    const ct = f - H.lastBlock; chips.visible = ct >= 0 && ct < 26; chipGl.forEach((s) => (s.visible = false));
    if (chips.visible) { const r = P.rng(5); const o = SLOTS[5].clone().add(V(0, BH, 0.1)); for (let i = 0; i < 22; i++) { const a = r() * PI * 2, v = 0.03 + r() * 0.05, vy = 0.05 + r() * 0.07, g = 0.006;
        const y = Math.max(0, vy * ct - 0.5 * g * ct * ct); tv.set(o.x + Math.cos(a) * v * ct, o.y + y - (y <= 0 ? 0 : 0), o.z + Math.abs(Math.sin(a)) * v * ct * 0.8 + 0.05);
        ee.set(ct * r.s(0.4), ct * r.s(0.4), 0); qq.setFromEuler(ee); const s = (0.02 + r() * 0.03) * (1 - sm(18, 26, ct)); m4.compose(tv, qq, sv.set(s, s * 1.4, s)); chips.setMatrixAt(i, m4); }
      chips.instanceMatrix.needsUpdate = true; chipGl.forEach((s, i) => { s.visible = ct < 12; s.position.copy(o).add(V((i - 1.5) * 0.18, 0.05 + 0.04 * i, 0.1)); s.scale.setScalar(0.5 * Math.sin(PI * cl(ct / 12)) * (0.6 + 0.4 * (i % 2))); }); }
    // sawdust
    const L = levelAt(f); slabs.forEach((m) => { const [w, h, d, y0, y1] = m.userData.s; const hh = cl(L - y0, 0, h); m.visible = crOn && hh > 0.004; m.scale.set(w, Math.max(hh, 0.001), d); });
    const pourOn = f >= H.pour0 - 8 && f < H.close + 10; shovel.visible = crOn && pourOn;
    if (shovel.visible) { const mo = mouthAt(f); shovel.position.set(mo.x + 0.15, mo.y + 0.05, mo.z); shovel.rotation.set(0, 0, -0.15 - 0.55 * sm(H.pour0 - 6, H.pour0, f) + 0.6 * sm(H.close, H.close + 8, f)); shovHeap.visible = f < H.close; }
    let n = 0; const span = H.close - H.pour0 - 6, FALL = 11;
    if (crOn && f >= H.pour0 - 2) for (let i = 0; i < NS; i++) { const s = SH[i]; const tl = H.pour0 + 6 + s.rank * span + s.jitter * 3; const t = f - tl;
      if (t < -FALL) continue;
      if (t < 0) { const u = 1 + t / FALL; const mo = mouthAt(tl - FALL); tv.set(lerp(mo.x + s.mx, s.tp.x, u), lerp(mo.y, s.tp.y, u * u), lerp(mo.z + s.mz, s.tp.z, u)); ee.set(s.rot.x + t * s.spin.x, s.rot.y + t * s.spin.y, s.rot.z + t * s.spin.z); }
      else { const b = Math.exp(-t * 0.5) * 0.03 * Math.abs(Math.sin(t * 0.8)); tv.copy(s.tp); tv.y += b; ee.copy(s.rot); }
      qq.setFromEuler(ee); m4.compose(tv, qq, sv.setScalar(s.s)); shav.setMatrixAt(n++, m4); }
    shav.count = n; shav.instanceMatrix.needsUpdate = true; shav.visible = n > 0;
    // heat: weaker + slower inside the sawdust layer (some heat still reaches the ice)
    cHeat.userData.set(f, H.heat[0], H.heat[1], { inside: 1, speed: 1 });
  };
  FX.crate = crate; FX.crateAt = crateAt; FX.crateHeat = cHeat; FX.crateFront = front; FX.crateShovel = shovel;   // (lead) front/shovel handles for re-staging
  crateAt(0);

  // flying shaving (camera follows it toward SPOT.sawPile)
  const flyShav = new THREE.Mesh(shavGeo, new THREE.MeshStandardMaterial({ color: "#eab85c", roughness: 0.6, side: THREE.DoubleSide })); flyShav.castShadow = true; flyShav.scale.setScalar(0.22); flyShav.visible = false; scene.add(flyShav);
  const shavingAt = (f, { f0 = HERO.shaving, dur = 22, to = V(SPOT.sawPile[0], 1.6, SPOT.sawPile[1]) } = {}) => {
    crate.updateMatrixWorld(true); const a = crate.localToWorld(V(0.3, TOP + 0.08, 0.2)); const u = cl((f - f0) / dur); const k = sm(0, 1, u);
    const p = a.clone().lerp(to, k); p.y += Math.sin(PI * k) * 6 + (1 - u) * 0 + 0.4 * sm(0, 0.1, u); p.x += Math.sin(u * 9) * 0.3 * Math.sin(PI * u); return p; };
  flyShav.userData.set = (f, o = {}) => { const f0 = o.f0 ?? HERO.shaving, on = f >= f0 - 1 && f <= f0 + (o.dur ?? 22) + 8;   // (lead fix) honours o.f0
    flyShav.visible = on; if (!on) return; flyShav.position.copy(shavingAt(f, o)); flyShav.rotation.set(f * 0.31, f * 0.17, f * 0.23); };
  FX.shaving = flyShav; FX.shavingAt = shavingAt;

  // ================================================================== 5. SMALL STORY PROPS
  // ---- wooden sign helper
  const SIGNPAINT = { cream: "#f5ead2", dark: "#2a1a0e", red: "#c0392b", gold: "#f2c14e", ice: "#bfe9ff" };
  FX.sign = (text, { w, h = 0.62, posts = 2, postH = 1.1, wood = "#9a6a3e", paint = SIGNPAINT.cream, font = "900 120px 'Segoe UI Black', Impact, sans-serif", hang = false, stencil = false } = {}) => {
    const lines = String(text).split("\n"); const W0 = w ?? Math.max(1.1, 0.36 * Math.max(...lines.map((l) => l.length)) * h * 1.3 + 0.3);
    const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner);
    const tex = canvasTex(1024, Math.round(1024 * h / W0), (x, cw, chh) => { const r = P.rng(text.length * 7 + 3); x.fillStyle = wood; x.fillRect(0, 0, cw, chh);
      for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? "60,34,14" : "210,170,120"},${0.1 + r() * 0.18})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const y = r() * chh; x.moveTo(0, y); x.bezierCurveTo(cw * 0.3, y + r.s(8), cw * 0.7, y + r.s(8), cw, y + r.s(5)); x.stroke(); }
      const n = lines.length; let fs = Math.min(chh * 0.78 / n, 160); x.font = font.replace(/\d+px/, fs + "px"); while (Math.max(...lines.map((l) => x.measureText(l).width)) > cw * 0.88 && fs > 20) { fs -= 4; x.font = font.replace(/\d+px/, fs + "px"); }
      x.textAlign = "center"; x.textBaseline = "middle"; lines.forEach((l, i) => { const yy = chh / 2 + (i - (n - 1) / 2) * fs * 1.05;
        x.fillStyle = "rgba(0,0,0,0.25)"; x.fillText(l, cw / 2 + 4, yy + 5); x.fillStyle = paint; x.fillText(l, cw / 2, yy); });
      x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; x.fillRect(r() * cw, r() * chh, 2 + r() * 6, 1 + r() * 3); } x.globalCompositeOperation = "source-over";
      x.strokeStyle = "rgba(40,20,8,0.7)"; x.lineWidth = 10; x.strokeRect(5, 5, cw - 10, chh - 10); });
    const faceM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), sideM = new THREE.MeshStandardMaterial({ color: new THREE.Color(wood).multiplyScalar(0.7), roughness: 0.85 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(W0, h, 0.07), [sideM, sideM, sideM, sideM, faceM, faceM]); board.position.y = postH + h / 2; board.castShadow = board.receiveShadow = true; inner.add(board);
    const postM = P.M("#6a4428", 0.85);
    const px = posts === 1 ? [0] : [-W0 / 2 + 0.12, W0 / 2 - 0.12];
    if (!hang) for (const x of px) mesh(inner, P.rbox(0.09, postH + h + 0.08, 0.09, 0.02), postM, x, (postH + h + 0.08) / 2, -0.07);
    else { for (const x of [-W0 / 2 + 0.15, W0 / 2 - 0.15]) mesh(inner, new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4), P.M("#3a3a3a", 0.5), x, postH + h + 0.2, 0); }
    for (const x of [-W0 / 2 + 0.08, W0 / 2 - 0.08]) mesh(inner, new THREE.SphereGeometry(0.018, 6, 4), nailM, x, postH + h / 2, 0.04);
    g.userData.set = (f, f0 = -1e9) => { const t = f - f0; g.visible = t >= 0; const k = spr(t, 0.5, 0.18); inner.scale.set(lerp(0.6, 1, k), Math.max(0.001, k), lerp(0.6, 1, k));   /* (lead r2) k=0 -> degenerate matrix -> white frame */ inner.rotation.z = 0.05 * Math.exp(-t * 0.12) * Math.sin(t * 0.6); };
    g.userData.board = board; P.shadowAll(inner); return g;
  };

  // ---- newspaper (big, folds open, "NO JOKE." + "SLIPPERY SPECULATION", flies at the lens)
  {
    const tex = canvasTex(1024, 720, (x, w, h) => { const r = P.rng(21); x.fillStyle = "#efe6cf"; x.fillRect(0, 0, w, h);
      const page = (ox) => { x.fillStyle = "#1e1a16"; x.font = "bold 46px 'Old English Text MT', 'Times New Roman', serif"; x.textAlign = "center"; x.fillText(ox ? "" : "The Boston Gazette", ox + 256, 62);
        x.fillRect(ox + 24, 78, 464, 4); x.font = "italic 20px 'Times New Roman', serif"; x.fillText(ox ? "" : "Thursday, February 10, 1806", ox + 256, 104); x.fillRect(ox + 24, 114, 464, 2); };
      page(0); page(512);
      x.fillStyle = "#14110e"; x.textAlign = "center"; x.font = "900 112px 'Times New Roman', serif"; x.fillText("NO JOKE.", 256, 258);
      x.font = "bold 26px 'Times New Roman', serif"; x.fillText("A cargo of ICE is shipped to Martinique", 256, 312);
      x.font = "900 60px 'Times New Roman', serif"; x.fillText("SLIPPERY", 768, 196); x.font = "900 54px 'Times New Roman', serif"; x.fillText("SPECULATION", 768, 258);
      x.font = "italic 26px 'Times New Roman', serif"; x.fillText("“We hope this will not prove one.”", 768, 304);
      for (const ox of [0, 512]) for (let c = 0; c < 3; c++) for (let l = 0; l < 22; l++) { x.fillStyle = `rgba(30,26,22,${0.5 + r() * 0.3})`; const lw = 130 - (l % 7 === 6 ? 60 : r() * 14); x.fillRect(ox + 34 + c * 152, 346 + l * 15, lw, 5); }
      x.fillStyle = "rgba(120,96,60,0.25)"; x.fillRect(508, 0, 8, h);
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(150,120,70,${r() * 0.08})`; x.beginPath(); x.arc(r() * w, r() * h, 10 + r() * 40, 0, 7); x.fill(); } });
    const W = 1.5, Hh = 1.05;
    const paper = new THREE.Group(); paper.visible = false; scene.add(paper);
    const mkHalf = (u0) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(0.5, 1); t.offset.set(u0, 0); const geo = new THREE.PlaneGeometry(W / 2, Hh, 8, 1);
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin((p.getX(i) / (W / 2) + 0.5) * PI)); geo.computeVertexNormals();
      return new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide })][0]); };
    const L = new THREE.Group(), R = new THREE.Group(); paper.add(L, R);
    const lm = mkHalf(0); lm.position.x = -W / 4; L.add(lm); const rm = mkHalf(0.5); rm.position.x = W / 4; R.add(rm);
    [lm, rm].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
    /** o: { open: frame it snaps open, fly: frame it flies at the lens, camera, home: rest position (Vector3, needed for fly) } */
    paper.userData.set = (f, { open = 340, fly = 1e9, camera = null, home = null } = {}) => { paper.visible = true; const t = f - open;
      const k = spr(t, 0.6, 0.25); L.rotation.y = lerp(PI - 0.08, 0, cl(k, 0, 1.1)); R.rotation.y = 0;
      paper.userData.k = k;
      if (camera && home && f >= fly) { const u = eo((f - fly) / 14); const tgt = camera.position.clone().add(camera.getWorldDirection(V()).multiplyScalar(0.3));
        paper.position.copy(home).lerp(tgt, u); paper.rotation.z = u * 1.2; paper.rotation.x = -u * 0.6; } else if (home) { paper.position.copy(home); paper.rotation.x = paper.rotation.z = 0; } };
    FX.newspaper = paper;
  }

  // ---- coins, purse, stack
  const goldM = new THREE.MeshStandardMaterial({ color: "#f0c04c", roughness: 0.25, metalness: 1, envMapIntensity: 1.4 });
  const coinGeo = (() => { const g = new THREE.CylinderGeometry(0.12, 0.12, 0.026, 28); return g; })();
  FX.coin = () => { const g = new THREE.Group(); mesh(g, coinGeo, goldM); const rim = mesh(g, new THREE.TorusGeometry(0.105, 0.008, 6, 28), P.M("#c9962e", 0.3, 1), 0, 0.014, 0, PI / 2); const rim2 = rim.clone(); rim2.position.y = -0.014; g.add(rim2); return g; };
  {
    const purse = new THREE.Group(); purse.visible = false; scene.add(purse);
    const pouch = new THREE.Group(); purse.add(pouch);
    const leather = P.M("#7a4a26", 0.75);
    mesh(pouch, new THREE.LatheGeometry([[0, 0], [0.18, 0.02], [0.27, 0.14], [0.28, 0.3], [0.2, 0.5], [0.1, 0.5], [0.12, 0.58], [0.15, 0.62]].map(([a, b]) => new THREE.Vector2(a, b)), 20), new THREE.MeshStandardMaterial({ color: "#7a4a26", roughness: 0.75, side: THREE.DoubleSide }));
    mesh(pouch, new THREE.TorusGeometry(0.105, 0.015, 6, 20), P.M("#d8b26a", 0.6), 0, 0.5, 0, PI / 2);
    const NC = 18; const rain = new THREE.InstancedMesh(coinGeo, goldM, NC); rain.castShadow = true; rain.frustumCulled = false; purse.add(rain);
    /** f0 = purse tips over and coins pour out (melt shot 'Tudor loses $4,500'), local ground y = 0 */
    purse.userData.set = (f, f0 = 590) => { purse.visible = true; const t = f - f0; const tip = sm(0, 8, t); pouch.rotation.z = -tip * 1.9; pouch.position.set(tip * 0.25, tip * 0.28, 0);
      const r = P.rng(9); let n = 0; const mouth = V(0.25 + 0.55, 0.3, 0);
      for (let i = 0; i < NC; i++) { const st = 4 + i * 1.6 + r() * 1.5, ct = t - st; const vx = 0.03 + r() * 0.05, vz = r.s(0.04), vy = 0.02 + r() * 0.04, g = 0.008; const dir = r() * 7;
        if (ct < 0) continue; let y = mouth.y + vy * ct - 0.5 * g * ct * ct; let x = mouth.x + vx * ct, z = vz * ct; let tilt = ct * 0.4;
        const tg = (vy + Math.sqrt(vy * vy + 2 * g * mouth.y)) / g; if (ct > tg) { const b = ct - tg; const bh = Math.max(0, 0.06 * Math.sin(Math.min(PI, b * 0.5)) * (b < 6.3 ? 1 : 0)); x = mouth.x + vx * tg + vx * 0.3 * Math.min(b, 8); z = vz * tg + vz * 0.3 * Math.min(b, 8); y = 0.013 + bh; tilt = (PI / 2) * (1 - Math.exp(-b * 0.25)) * 0 + 0.3 * Math.exp(-b * 0.3) * Math.sin(b); }
        ee.set(ct > tg ? tilt : tilt, dir, ct > tg ? 0 : ct * 0.3); qq.setFromEuler(ee); m4.compose(tv.set(x, Math.max(0.013, y), z), qq, sv.set(1, 1, 1)); rain.setMatrixAt(n++, m4); }
      rain.count = n; rain.instanceMatrix.needsUpdate = true; };
    FX.coinPurse = purse;
    const stack = new THREE.Group(); stack.visible = false; scene.add(stack); const NSK = 24; const sk = new THREE.InstancedMesh(coinGeo, goldM, NSK); sk.castShadow = true; sk.frustumCulled = false; stack.add(sk);
    /** k 0..1 -> 0..24 coins; the fractional top coin drops in from above */
    stack.userData.set = (k) => { stack.visible = k > 0; const c = k * NSK; const full = Math.floor(c), fr = c - full; let n = 0;
      for (let i = 0; i < Math.min(NSK, full + (fr > 0 ? 1 : 0)); i++) { const drop = i === full ? (1 - eo(fr)) * 0.9 : 0; const j = hsh(i * 3.1);
        ee.set(0.02 * (j - 0.5), j * 6, 0.02 * (hsh(i) - 0.5)); qq.setFromEuler(ee); m4.compose(tv.set((j - 0.5) * 0.02, 0.013 + i * 0.027 + drop, (hsh(i * 5) - 0.5) * 0.02), qq, sv.set(1, 1, 1)); sk.setMatrixAt(n++, m4); }
      sk.count = n; sk.instanceMatrix.needsUpdate = true; };
    FX.coinStack = stack;
  }

  // ---- red price tag "-$4,500"
  {
    const tag = new THREE.Group(); tag.visible = false; scene.add(tag); const inner = new THREE.Group(); tag.add(inner);
    const sh = new THREE.Shape(); const w = 1.0, h = 0.46; sh.moveTo(-w / 2 + 0.16, h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(-w / 2 + 0.16, -h / 2); sh.lineTo(-w / 2, 0); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(-w / 2 + 0.12, 0, 0.035, 0, PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.008, bevelSegments: 2 });
    const tx = canvasTex(512, 236, (x, cw, chh) => { x.fillStyle = "#c62a20"; x.fillRect(0, 0, cw, chh); x.fillStyle = "#fff6ea"; x.font = "900 132px 'Segoe UI Black', Impact, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("-$4,500", cw * 0.56, chh * 0.54); });
    const uv = geo.attributes.uv, pp = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + w / 2) / w, (pp.getY(i) + h / 2) / h);
    const tm = mesh(inner, geo, [new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 }), P.M("#9a1c16", 0.6)]); tm.position.set(w / 2 - 0.0, 0, -0.012);
    mesh(inner, new THREE.CylinderGeometry(0.005, 0.005, 0.5, 4), P.M("#e8dcc0", 0.9), 0.12, 0.25, 0, 0, 0, 0.6);
    /** pops in at f0, swings */
    tag.userData.set = (f, f0 = 610) => { const t = f - f0; tag.visible = t >= 0; const k = spr(t, 0.55, 0.2); inner.scale.setScalar(Math.max(0.001, k)); inner.rotation.z = 0.35 * Math.exp(-t * 0.06) * Math.sin(t * 0.32); };
    FX.tag = tag;
  }

  // ---- crown (lands on Tudor's hat with a bounce)
  {
    const crown = new THREE.Group(); crown.visible = false; scene.add(crown); const c = new THREE.Group(); crown.add(c);
    const cg = new THREE.MeshStandardMaterial({ color: "#f4c542", roughness: 0.22, metalness: 1, envMapIntensity: 1.5, side: THREE.DoubleSide });
    mesh(c, new THREE.CylinderGeometry(0.2, 0.19, 0.12, 32, 1, true), cg, 0, 0.06, 0);
    mesh(c, new THREE.TorusGeometry(0.195, 0.018, 8, 32), cg, 0, 0.005, 0, PI / 2); mesh(c, new THREE.TorusGeometry(0.2, 0.012, 8, 32), cg, 0, 0.12, 0, PI / 2);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; const s = mesh(c, new THREE.ConeGeometry(0.05, 0.16, 4), cg, Math.sin(a) * 0.2, 0.19, Math.cos(a) * 0.2); s.rotation.set(Math.cos(a) * 0.15, a, -Math.sin(a) * 0.15);
      mesh(c, new THREE.SphereGeometry(0.022, 10, 8), cg, Math.sin(a) * 0.205, 0.28, Math.cos(a) * 0.205);
      mesh(c, new THREE.SphereGeometry(0.026, 12, 8), new THREE.MeshPhysicalMaterial({ color: i % 2 ? "#d0263c" : "#2a5ad8", roughness: 0.05, clearcoat: 1, emissive: i % 2 ? "#40060c" : "#081840" }), Math.sin(a + 0.45) * 0.205, 0.065, Math.cos(a + 0.45) * 0.205); }
    const cGl = glintSprite(0.4); cGl.position.set(0.1, 0.25, 0.2); c.add(cGl);
    /** lands at f0 (falls from 2.6 above), 2 bounces + squash; local y 0 = hat top */
    crown.userData.set = (f, f0 = 1735) => { const t = f - f0; crown.visible = t >= -14; if (!crown.visible) return; let y = 0, sq = 1;
      if (t < 0) { const u = 1 + t / 14; y = 2.6 * (1 - u * u); c.rotation.y = t * 0.2; } else { const B = [[0, 8, 0.22], [8, 6, 0.07]]; for (const [s, len, hh] of B) if (t >= s && t < s + len) { const u = (t - s) / len; y = hh * 4 * u * (1 - u); }
        sq = 1 - 0.22 * Math.exp(-t * 0.35) * Math.cos(t * 1.1); c.rotation.y = 0; c.rotation.z = 0.12 * Math.exp(-t * 0.15) * Math.sin(t * 0.7); }
      c.position.y = y; c.scale.set(2 - sq, sq, 2 - sq); cGl.material.opacity = 0.4 + 0.6 * Math.max(0, Math.sin(f * 0.13)); };
    FX.crown = crown;
  }

  // ---- fruit crate that rots + fly
  {
    const fruit = new THREE.Group(); fruit.visible = false; scene.add(fruit);
    const fcr = new THREE.Group(); fruit.add(fcr); const FW = 1.1, FH = 0.42, FD = 0.72;
    for (const sz of [-1, 1]) for (let i = 0; i < 2; i++) mesh(fcr, P.rbox(FW, 0.12, 0.04, 0.01), plankM[i], 0, 0.08 + i * 0.2, sz * (FD / 2));
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) mesh(fcr, P.rbox(0.04, 0.12, FD, 0.01), plankM[i + 1], sx * (FW / 2), 0.08 + i * 0.2, 0);
    mesh(fcr, P.rbox(FW, 0.03, FD, 0.01), plankM[2], 0, 0.02, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(fcr, P.rbox(0.06, FH, 0.06, 0.01), darkM, sx * FW / 2, FH / 2, sz * FD / 2);
    const items = []; const r = P.rng(31);
    const add = (geo, col, rot, x, y, z, s, ry = 0) => { const m = mesh(fruit, geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }), x, y, z, 0, ry, 0); m.scale.setScalar(s); items.push({ m, c0: new THREE.Color(col), c1: new THREE.Color(rot), s, y }); return m; };
    const orangeG = new THREE.SphereGeometry(1, 20, 14), limeG = new THREE.SphereGeometry(1, 16, 12); limeG.scale(1, 0.85, 0.85);
    const banG = (() => { const c = new THREE.QuadraticBezierCurve3(V(-0.2, 0, 0), V(0, -0.09, 0), V(0.2, 0.04, 0)); const g = new THREE.TubeGeometry(c, 16, 0.045, 8); return g; })();
    for (let i = 0; i < 6; i++) add(orangeG, "#f28a1a", "#6a4a22", -0.35 + (i % 3) * 0.3 + r.s(0.03), 0.34 + Math.floor(i / 3) * 0.02, -0.16 + Math.floor(i / 3) * 0.3, 0.11);
    for (let i = 0; i < 4; i++) add(limeG, "#7cc43a", "#5a4a26", 0.36 + r.s(0.05), 0.33 + i * 0.01, -0.24 + i * 0.16, 0.085, r() * 3);
    for (let b = 0; b < 2; b++) for (let i = 0; i < 3; i++) { const m = add(banG, "#f6d43a", "#3a2614", -0.15 + b * 0.32, 0.47 + i * 0.03, 0.06 + i * 0.07 - b * 0.25, 1, 0.3 + b); m.rotation.z = 0.2 * i; }
    // (r4) mould: grey-green fuzzy patches grow on the rotting fruit
    { const mm = new THREE.MeshStandardMaterial({ color: "#c9d6b0", roughness: 1 }), mg = new THREE.IcosahedronGeometry(1, 1); const rm = P.rng(41);
      items.forEach((it) => { if (it.m.geometry === banG) return; it.mould = [0, 1, 2].map(() => { const a = rm() * PI * 2, e = 0.3 + rm() * 0.9; const d = new THREE.Mesh(mg, mm);
        d.position.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); d.userData.s = 0.28 + rm() * 0.22; d.scale.y = 0.5; d.visible = false; it.m.add(d); return d; }); }); }
    // fly
    const fly = new THREE.Group(); fruit.add(fly); mesh(fly, new THREE.SphereGeometry(0.03, 10, 8), P.M("#141414", 0.35), 0, 0, 0).scale.set(1.4, 1, 1);
    mesh(fly, new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: "#7a1a10", roughness: 0.2 }), 0.04, 0.005, 0);
    const wingM = new THREE.MeshStandardMaterial({ color: "#d8e8f0", roughness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(-0.005, 0.02, s * 0.012); fly.add(w); const m = mesh(w, new THREE.CircleGeometry(0.05, 12), wingM, -0.035, 0, s * 0.02, PI / 2); m.scale.set(1, 0.45, 1); m.castShadow = false; return { w, s }; });
    const LAND = V(-0.05, 0.47 + 0.11, 0.02);
    /** rot0..rot1 rot window; fly buzzes from fly0 and lands on the top fruit at land */
    fruit.userData.set = (f, { rot0 = 741, rot1 = 758, fly0 = 742, land = 756 } = {}) => { fruit.visible = true; const k = sm(rot0, rot1, f);
      items.forEach((it, i) => { const kk = cl(k * 1.2 - hsh(i) * 0.2); it.m.material.color.copy(it.c0).lerp(it.c1, kk); it.m.material.roughness = 0.45 + 0.45 * kk;
        it.m.scale.set(it.s * (1 + 0.15 * kk), it.s * (1 - 0.4 * kk), it.s * (1 + 0.15 * kk)); it.m.position.y = it.y - it.s * 0.35 * kk;
        if (it.mould) it.mould.forEach((d, j) => { const s = cl(kk * 1.6 - 0.3 - j * 0.12) * d.userData.s; d.visible = s > 0.01; d.scale.setScalar(Math.max(s, 0.001)); }); });
      fly.visible = f >= fly0; if (!fly.visible) return; const t = f - fly0;
      const bz = V(0.55 * Math.sin(t * 0.37) + 0.15 * Math.sin(t * 1.3), 0.95 + 0.22 * Math.sin(t * 0.53) + 0.06 * Math.sin(t * 2.1), 0.35 * Math.cos(t * 0.29));
      const u = sm(land - 6, land, f); fly.position.copy(bz.lerp(LAND, u));
      fly.rotation.y = u > 0.99 ? 0.6 : Math.atan2(-Math.cos(t * 0.37), 0.3 * Math.sin(t * 0.29)); const flap = u > 0.99 ? (Math.sin(f * 0.4) > 0.9 ? 1 : 0) : 1;
      wings.forEach(({ w, s }) => (w.rotation.x = s * (0.3 + flap * 0.8 * Math.sin(f * 2.7)))); };
    FX.fruit = fruit;
  }

  // ---- question-mark game piece
  {
    const qm = new THREE.Group(); qm.visible = false; scene.add(qm); const q = new THREE.Group(); qm.add(q);
    const pts = []; for (let i = 0; i <= 20; i++) { const a = PI * 1.05 - (i / 20) * PI * 1.55; pts.push(V(Math.cos(a) * 0.26, 1.08 + Math.sin(a) * 0.26, 0)); }
    pts.push(V(0.02, 0.72, 0), V(0, 0.58, 0)); const qc = new THREE.CatmullRomCurve3(pts);
    const plast = new THREE.MeshPhysicalMaterial({ color: "#f2a22a", roughness: 0.25, clearcoat: 0.8 });
    mesh(q, new THREE.TubeGeometry(qc, 60, 0.075, 12), plast); mesh(q, new THREE.SphereGeometry(0.095, 16, 12), plast, 0, 0.36, 0);
    for (const e of [0, 1]) mesh(q, new THREE.SphereGeometry(0.075, 12, 8), plast, ...(e ? [0, 0.58, 0] : [qc.getPoint(0).x, qc.getPoint(0).y, 0]));
    mesh(q, new THREE.CylinderGeometry(0.36, 0.4, 0.1, 32), new THREE.MeshPhysicalMaterial({ color: "#2a8a8a", roughness: 0.3, clearcoat: 0.6 }), 0, 0.05, 0);
    mesh(q, new THREE.CylinderGeometry(0.07, 0.09, 0.22, 12), plast, 0, 0.18, 0);
    qm.userData.set = (f, f0 = 790) => { const t = f - f0; qm.visible = t >= 0; const k = spr(t, 0.5, 0.17); q.scale.set(lerp(0.5, 1, k), Math.max(0.001, k), lerp(0.5, 1, k)); q.rotation.y = 0.4 * Math.sin(t * 0.05); q.rotation.z = 0.08 * Math.exp(-t * 0.08) * Math.sin(t * 0.5); };
    FX.qmark = qm;
  }

  // ---- blue snowflake sign that flips away
  {
    const sn = new THREE.Group(); sn.visible = false; scene.add(sn); const piv = new THREE.Group(); piv.position.y = 1.15; sn.add(piv);
    const disc = new THREE.Group(); piv.add(disc);
    mesh(disc, new THREE.CylinderGeometry(0.42, 0.42, 0.05, 40), new THREE.MeshPhysicalMaterial({ color: "#2f7fe0", roughness: 0.3, clearcoat: 0.6 }), 0, 0, 0, PI / 2);
    mesh(disc, new THREE.TorusGeometry(0.42, 0.025, 8, 40), P.M("#f4f8ff", 0.4), 0, 0, 0);
    const wm = P.M("#f4f8ff", 0.35);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const arm = new THREE.Group(); arm.rotation.z = a; arm.position.z = 0.03; disc.add(arm); mesh(arm, P.rbox(0.045, 0.32, 0.02, 0.008), wm, 0, 0.16, 0);
      for (const s of [-1, 1]) mesh(arm, P.rbox(0.03, 0.1, 0.02, 0.006), wm, s * 0.04, 0.22, 0, 0, 0, -s * 0.8); }
    mesh(sn, P.rbox(0.07, 1.15, 0.07, 0.015), P.M("#9aa0a6", 0.4, 0.8), 0, 0.575, -0.05);
    mesh(sn, new THREE.CylinderGeometry(0.2, 0.22, 0.06, 24), P.M("#6a6f75", 0.5, 0.6), 0, 0.03, -0.05);
    /** flips away at f0 (spins + flies up/back + shrinks) */
    sn.userData.set = (f, f0 = 862) => { sn.visible = true; const t = f - f0; const u = eo(cl(t / 16)); disc.visible = u < 0.995;
      piv.rotation.x = -u * PI * 2.5; piv.position.set(0, 1.15 + Math.sin(u * PI) * 0.8, -u * 1.6); disc.scale.setScalar(1 - 0.85 * u * u); };
    FX.snowSign = sn;
  }

  // ---- calendar with flipping pages (1833: MAY -> SEP = 4 months)
  {
    const cal = new THREE.Group(); cal.visible = false; scene.add(cal);
    const MON = ["MAY", "JUNE", "JULY", "AUG", "SEPT"]; const PW = 0.8, PH = 0.62;
    mesh(cal, P.rbox(PW + 0.1, PH + 0.12, 0.06, 0.02), P.M("#3a2a20", 0.8), 0, PH / 2 + 0.06, -0.05);
    mesh(cal, P.rbox(PW + 0.2, 0.06, 0.4, 0.02), P.M("#3a2a20", 0.8), 0, 0.03, 0.08);
    const top = PH + 0.08; for (let i = 0; i < 5; i++) mesh(cal, new THREE.TorusGeometry(0.03, 0.007, 6, 12), P.M("#bfc4c8", 0.3, 1), -0.3 + i * 0.15, top, 0, 0, PI / 2);
    const pages = MON.map((m, i) => { const tx = canvasTex(256, 200, (x, w, h) => { x.fillStyle = "#f6f1e4"; x.fillRect(0, 0, w, h); x.fillStyle = "#b8281e"; x.fillRect(0, 0, w, 54);
        x.fillStyle = "#fff"; x.font = "900 40px 'Segoe UI Black', Impact, sans-serif"; x.textAlign = "center"; x.fillText(m, w / 2, 42); x.fillStyle = "#2a2018"; x.font = "900 74px 'Times New Roman', serif"; x.fillText("1833", w / 2, 132);
        x.fillStyle = "rgba(40,30,20,0.35)"; for (let k = 0; k < 14; k++) x.fillRect(22 + (k % 7) * 31, 150 + Math.floor(k / 7) * 20, 18, 10); });
      const pv = new THREE.Group(); pv.position.set(0, top, 0.01 + (MON.length - i) * 0.004); cal.add(pv);
      const pm = mesh(pv, new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide }), 0, -PH / 2 - 0.02, 0); pm.castShadow = false; return pv; });
    /** pages flip f0..f1 (first page -> last) */
    cal.userData.set = (f, f0 = 1530, f1 = 1570) => { cal.visible = true; const n = MON.length - 1, d = (f1 - f0) / n;
      pages.forEach((pv, i) => { if (i === n) { pv.rotation.x = 0; return; } const u = cl((f - f0 - i * d) / (d * 0.9)); const e = u * u * (3 - 2 * u); pv.rotation.x = -e * PI * 0.92; pv.visible = u < 1; }); };
    FX.calendar = cal;
  }

  // ================================================================== 6. SCARF WIPE (overlay, camera-attached)
  {
    const tex = canvasTex(1024, 512, (x, w, h) => { const r = P.rng(55); x.clearRect(0, 0, w, h); x.fillStyle = "#e9b52a"; x.fillRect(40, 0, w - 80, h);   // (r4) OPAQUE wool knit (V stitches), no dashes
      const sw = 16, sh = 12;
      for (let yy = 0; yy < h + sh; yy += sh) for (let xx = 40; xx < w - 40; xx += sw) { const v = r();
        for (const s of [0, 1]) { const g = x.createLinearGradient(xx + s * sw / 2, yy, xx + s * sw / 2 + sw / 2, yy + sh); g.addColorStop(0, `rgb(${250 - v * 12},${214 - v * 14},${92 - v * 20})`); g.addColorStop(1, `rgb(${204 - v * 10},${148 - v * 10},${28})`);
          x.fillStyle = g; x.beginPath(); const cx = xx + s * sw / 2; x.ellipse(cx + sw / 4, yy + sh / 2, sw / 4.2, sh * 0.62, s ? -0.45 : 0.45, 0, PI * 2); x.fill(); } }
      x.fillStyle = "rgba(160,40,24,0.92)"; for (const y0 of [0.18, 0.78]) { for (let yy = Math.floor(h * y0); yy < h * y0 + 2 * sh; yy += sh) for (let xx = 40; xx < w - 40; xx += sw) { x.beginPath(); x.ellipse(xx + sw / 4, yy + sh / 2, sw / 4.2, sh * 0.6, 0.45, 0, PI * 2); x.ellipse(xx + 3 * sw / 4, yy + sh / 2, sw / 4.2, sh * 0.6, -0.45, 0, PI * 2); x.fill(); } }
      for (const s of [0, 1]) for (let y = 2; y < h; y += 6) { x.strokeStyle = r() < 0.5 ? "#e0a826" : "#c99220"; x.lineWidth = 3; x.beginPath(); const x0 = s ? w - 40 : 40, d = (s ? 1 : -1) * (26 + r() * 12); x.moveTo(x0, y); x.quadraticCurveTo(x0 + d * 0.5, y + 3 * r(), x0 + d, y + 4 * (r() - 0.5)); x.stroke(); } });
    const geo = new THREE.PlaneGeometry(1, 1, 40, 24); const base = geo.attributes.position.array.slice();
    const col = new Float32Array(geo.attributes.position.count * 3).fill(1); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    m.renderOrder = 9999; m.frustumCulled = false; const rig = new THREE.Group(); rig.add(m); rig.visible = false; overlay.add(rig);
    const nrm = V(), L = V(0.4, 0.6, 0.7).normalize();
    /** enters at `start` (LOOP.scarfWipe), fully covers the lens at `mid` (swap under it: LOOP.reset), gone at `end`.
     *  end may be > END (wraps into frames 0..end-LOOPLEN of the next loop); default: just clear at END -> frame 0 is clean. */
    FX.scarfWipe = (f, camera, { start = LOOP.scarfWipe, mid = LOOP.reset - 2, end = END } = {}) => {
      let g = f - start; if (g < 0) g += LOOPLEN; const G1 = mid - start, G2 = end - start; const on = g >= 0 && g <= G2; rig.visible = on && !!camera; if (!rig.visible) return;
      const u = g / G2; const d = 0.5; const vh = 2 * d * Math.tan((camera.fov * PI) / 360), vw = vh * camera.aspect;
      rig.position.copy(camera.position); rig.quaternion.copy(camera.quaternion);
      const W = vw * 1.6, H = vh * 1.35, Rx = (vw / 2 + W / 2) * 1.02;   // (lead r2) narrower: fully covering <= 6 f
      const cx = g <= G1 ? Rx * (1 - ((k) => k * k * (3 - 2 * k))(cl(g / G1))) : -Rx * cl((g - G1) / (G2 - G1));   // (lead r2) short full cover
      m.position.set(cx, vh * 0.04 * Math.sin(u * 5), -d); m.rotation.set(0, 0, -0.22 + 0.12 * u); m.scale.set(W, H, 1);
      const p = geo.attributes.position; const T = g * 0.35;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1];
        const z = 0.06 * Math.sin(x * 9 + T * 2.2 + y * 2) + 0.04 * Math.sin(y * 11 - T * 1.7) + 0.12 * x * x; const yy = y + 0.04 * Math.sin(x * 6 + T);
        p.setXYZ(i, x + 0.03 * Math.sin(y * 7 + T), yy, z * 0.45 / Math.max(W, 0.01)); }
      p.needsUpdate = true; geo.computeVertexNormals(); const N = geo.attributes.normal;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; const slope = Math.cos(x * 9 + T * 2.2 + y * 2) * 0.54 + 0.24 * x; nrm.set(-slope, 0.3 * Math.cos(y * 11 - T * 1.7), 1).normalize();
        const s = 0.55 + 0.55 * Math.max(0, nrm.dot(L)); col[i * 3] = s; col[i * 3 + 1] = s * 0.97; col[i * 3 + 2] = s * 0.9; }
      geo.attributes.color.needsUpdate = true; };
  }

  FX.update = (f, camera) => { drop.userData.set(f); hero.userData.glint(f); FX.scarfWipe(f, camera); };
  return FX;
}
