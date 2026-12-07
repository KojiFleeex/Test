// ===== textures.js — hand-painted-look procedural PBR textures (albedo + normal + roughness) =====
// Style target (measured on the reference shorts): "painted 3D" — every stone/plank/tile has a thin dark ink
// outline, per-element tone variation, a painted top-left bevel highlight / bottom-right shade, grime streaks,
// chips & cracks, cool-neutral base colours (warmth comes from the lights, not the albedo). Normal + roughness
// maps are derived from the same height field so the lights reveal relief.
// Deterministic (seeded RNG, no Math.random) so every render worker produces identical pixels.
//
// API (all return a TexSet {map, normalMap, roughnessMap, size, key, mpt}):
//   stoneWall(o)  – irregular ashlar / castle blocks         o: {base, mortar, ink, rows, colsMin, colsMax, seed, ...}
//   brickWall(o)  – regular running-bond bricks
//   marbleFloor(o)– checker or plain marble tiles with veins
//   woodPlanks(o) – planks with grain, knots, nails
//   plaster(o)    – blotchy plaster/stucco with cracks and bottom grime
//   metal(o)      – brushed/hammered metal, scratches, rust, optional rivets & seams
//   fabric(o)     – woven cloth (weave + fuzz + optional stripes)
//   applyTex(material, set, {normalScale, roughness, tint, metalness}) – plug a set into a MeshStandardMaterial
//   worldUV(mesh|geometry, metersPerTile)  – rescale UVs so texture density is in metres (no stretching)
//   retexture(root, rules)  – traverse & swap: rules = [{test:(mesh,mat)=>bool, set, mpt, ...applyTex opts}]
import * as THREE from 'three';

// ---------- seeded helpers ----------
export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0 || 1;
  const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f(); f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f()); f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function hex(c) { const v = new THREE.Color(c); v.convertLinearToSRGB(); return [v.r, v.g, v.b]; } // THREE.Color(hex) stores linear; we paint in sRGB
// tileable value noise, separate x/y periods (lattice cells across the texture), smooth interp
function vnoise(N, px, py, R) {
  const L = new Float32Array(px * py); for (let i = 0; i < L.length; i++) L[i] = R();
  const out = new Float32Array(N * N);
  const xi0 = new Int32Array(N), xi1 = new Int32Array(N), xt = new Float32Array(N);
  for (let x = 0; x < N; x++) { const f = x / N * px, i = Math.floor(f); let t = f - i; t = t * t * (3 - 2 * t); xi0[x] = i % px; xi1[x] = (i + 1) % px; xt[x] = t; }
  for (let y = 0; y < N; y++) {
    const f = y / N * py, j = Math.floor(f); let t = f - j; t = t * t * (3 - 2 * t);
    const r0 = (j % py) * px, r1 = ((j + 1) % py) * px, o = y * N;
    for (let x = 0; x < N; x++) {
      const a = L[r0 + xi0[x]] + (L[r0 + xi1[x]] - L[r0 + xi0[x]]) * xt[x];
      const b = L[r1 + xi0[x]] + (L[r1 + xi1[x]] - L[r1 + xi0[x]]) * xt[x];
      out[o + x] = a + (b - a) * t;
    }
  }
  return out;
}
function fbm(N, p0, oct, R, { sx = 1, sy = 1, gain = .5 } = {}) {
  const out = new Float32Array(N * N); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const p = p0 << o; const n = vnoise(N, Math.max(1, Math.round(p * sx)), Math.max(1, Math.round(p * sy)), R);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp; tot += amp; amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
const wrap = (v, N) => ((v % N) + N) % N;

// ---------- block layout (stones / bricks / tiles / planks) ----------
// rows: array of {h, items:[w,...], off}; fills N x N tileably. Returns id map, inner distance map, block list.
function layout(N, rows, gap) {
  const id = new Int32Array(N * N).fill(-1), dist = new Float32Array(N * N), lx = new Float32Array(N * N), ly = new Float32Array(N * N);
  const blocks = []; let y = 0;
  for (const row of rows) {
    let x = row.off;
    for (const w of row.items) {
      const b = { i: blocks.length, x, y, w, h: row.h }; blocks.push(b);
      const hw = w / 2 - gap / 2, hh = row.h / 2 - gap / 2, rc = Math.min(row.cr ?? gap * 1.2, hw, hh);
      for (let yy = 0; yy < row.h; yy++) for (let xx = 0; xx < w; xx++) {
        // rounded-box SDF (negative inside) -> inner distance d (px from edge, >0 inside)
        const qx = Math.abs(xx + .5 - w / 2) - (hw - rc), qy = Math.abs(yy + .5 - row.h / 2) - (hh - rc);
        const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc;
        const k = wrap(y + yy, N) * N + wrap(x + xx, N);
        if (-outside > dist[k] || id[k] < 0) { id[k] = outside < 0 ? b.i : -2 - b.i; dist[k] = -outside; lx[k] = (xx + .5) / w; ly[k] = (yy + .5) / row.h; }
      }
      x += w;
    }
    y += row.h;
  }
  return { id, dist, lx, ly, blocks };
}
// split total length N into k pieces with jitter, integer sizes summing exactly to N
function splitN(N, k, jit, R) {
  const ws = []; let s = 0; for (let i = 0; i < k; i++) { const w = 1 + (R() - .5) * 2 * jit; ws.push(w); s += w; }
  const out = ws.map(w => Math.round(w / s * N)); out[out.length - 1] += N - out.reduce((a, b) => a + b, 0); return out;
}

// ---------- height -> normal / baked light / output ----------
function finish(N, key, H, alb, rough, { normalStrength = 2, bake = .35, bakeDir = [-.55, .6], cavity = .5, ao = null } = {}) {
  // H: Float32 0..1 height; alb: Float32 RGB (sRGB 0..1); rough: Float32 0..1
  const nimg = new ImageData(N, N), aimg = new ImageData(N, N), rimg = new ImageData(N, N);
  // blurred height for cavity (box blur radius ~N/128)
  const r = Math.max(2, N >> 7); const Hb = boxBlur(H, N, r);
  const [lx, ly] = bakeDir; const lz = .6; const ll = Math.hypot(lx, ly, lz);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = y * N + x;
    const xm = y * N + wrap(x - 1, N), xp = y * N + wrap(x + 1, N), ym = wrap(y - 1, N) * N + x, yp = wrap(y + 1, N) * N + x;
    const dx = (H[xp] - H[xm]) * normalStrength * N / 256, dy = (H[yp] - H[ym]) * normalStrength * N / 256;
    // canvas y goes down, texture v goes up (flipY) -> green = +dy
    let nx = -dx, ny = dy, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    nimg.data[k * 4] = (nx * .5 + .5) * 255; nimg.data[k * 4 + 1] = (ny * .5 + .5) * 255; nimg.data[k * 4 + 2] = (nz * .5 + .5) * 255; nimg.data[k * 4 + 3] = 255;
    // painted light (top-left) + cavity darkening, like the hand-painted refs
    const lam = (nx * lx + (-ny) * ly + nz * lz) / ll - lz / ll; // 0 on flat
    const cav = Math.min(0, H[k] - Hb[k]) * cavity * 4;
    const sh = 1 + lam * bake * 2.2 + cav + (ao ? (ao[k] - 1) : 0);
    aimg.data[k * 4] = clamp01(alb[k * 3] * sh) * 255; aimg.data[k * 4 + 1] = clamp01(alb[k * 3 + 1] * sh) * 255; aimg.data[k * 4 + 2] = clamp01(alb[k * 3 + 2] * sh) * 255; aimg.data[k * 4 + 3] = 255;
    const rv = clamp01(rough[k]) * 255; rimg.data[k * 4] = rv; rimg.data[k * 4 + 1] = rv; rimg.data[k * 4 + 2] = rv; rimg.data[k * 4 + 3] = 255;
  }
  const mk = (img, srgb) => {
    const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
  };
  return { key, size: N, map: mk(aimg, true), normalMap: mk(nimg, false), roughnessMap: mk(rimg, false), canvas: null };
}
function boxBlur(A, N, r) {
  const tmp = new Float32Array(N * N), out = new Float32Array(N * N), w = 2 * r + 1;
  for (let y = 0; y < N; y++) { let s = 0; for (let i = -r; i <= r; i++) s += A[y * N + wrap(i, N)]; for (let x = 0; x < N; x++) { tmp[y * N + x] = s / w; s += A[y * N + wrap(x + r + 1, N)] - A[y * N + wrap(x - r, N)]; } }
  for (let x = 0; x < N; x++) { let s = 0; for (let i = -r; i <= r; i++) s += tmp[wrap(i, N) * N + x]; for (let y = 0; y < N; y++) { out[y * N + x] = s / w; s += tmp[wrap(y + r + 1, N) * N + x] - tmp[wrap(y - r, N) * N + x]; } }
  return out;
}
// crack mask: random walks drawn with canvas, read back as Float32
function crackMask(N, n, R, { len = .12, width = 1.2 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    let x = R() * N, y = R() * N, a = R() * 6.283; const steps = 4 + Math.floor(R() * 6); const seg = len * N / steps;
    g.lineWidth = width * (N / 512) * (.6 + R() * .8);
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < steps; s++) { a += (R() - .5) * 1.4; x += Math.cos(a) * seg; y += Math.sin(a) * seg; g.lineTo(x, y);
      if (R() < .3) { g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineWidth *= .7; } }
    g.stroke();
  }
  const d = g.getImageData(0, 0, N, N).data; const m = new Float32Array(N * N); for (let i = 0; i < m.length; i++) m[i] = d[i * 4] / 255; return m;
}
const cache = new Map();
function cached(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); }
const keyOf = (name, o) => name + JSON.stringify(o);
function jitterColor(c, R, dl, dh = 0) { // c sRGB array -> jittered (lightness & small hue shift toward warm/cool)
  const l = 1 + (R() - .5) * 2 * dl, h = (R() - .5) * 2 * dh;
  return [c[0] * l * (1 + h), c[1] * l, c[2] * l * (1 - h)];
}

// ============ STONE WALL (castle ashlar, irregular widths, ink outlines) ============
export function stoneWall(o = {}) {
  o = { size: 1024, base: '#8E8A96', base2: '#A49C92', mortar: '#4B4652', ink: '#2A2230', rows: 8, colsMin: 3, colsMax: 5, gap: 5,
    jitL: .12, jitH: .05, line: 2.4, bevel: 10, grime: .35, moss: 0, cracks: 8, chips: 90, seed: 11, rough: .85, ...o };
  return cached(keyOf('stone', o), () => {
    const N = o.size, R = rng(o.seed);
    const hs = splitN(N, o.rows, .18, R);
    const rows = hs.map(h => { const k = R.int(o.colsMin, o.colsMax); return { h, items: splitN(N, k, .35, R), off: Math.floor(R() * N) }; });
    const L = layout(N, rows, o.gap);
    const b1 = hex(o.base), b2 = hex(o.base2), mo = hex(o.mortar), ink = hex(o.ink);
    const bc = L.blocks.map(() => { const t = R(); const c = [b1[0] + (b2[0] - b1[0]) * t, b1[1] + (b2[1] - b1[1]) * t, b1[2] + (b2[2] - b1[2]) * t]; return { c: jitterColor(c, R, o.jitL, o.jitH), hv: R(), dark: R() < .12 ? .78 : 1 }; });
    const n1 = fbm(N, 8, 5, R), n2 = fbm(N, 32, 3, R), streak = fbm(N, 6, 4, R, { sx: 4, sy: .5 }), big = fbm(N, 2, 3, R), edgeN = fbm(N, 24, 2, R);
    const cr = crackMask(N, o.cracks, R, { len: .05, width: .9 });
    const chipM = new Float32Array(N * N); for (let i = 0; i < o.chips; i++) { const cx = R() * N, cy = R() * N, rr = (1 + R() * 3) * N / 512; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y) / rr; if (d < 1) chipM[wrap(Math.floor(cy) + y, N) * N + wrap(Math.floor(cx) + x, N)] = Math.max(chipM[wrap(Math.floor(cy) + y, N) * N + wrap(Math.floor(cx) + x, N)], 1 - d); } }
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N);
    const sc = N / 1024, line = o.line * sc * 2, bev = o.bevel * sc * 2;
    for (let k = 0; k < N * N; k++) {
      const id = L.id[k]; const d = L.dist[k] + (edgeN[k] - .5) * 6 * sc; // irregular, chipped edges
      let r, g, b, h, ro;
      if (id >= 0 && d > 0) {
        const B = bc[id]; const sh = (.82 + .36 * n1[k]) * B.dark * (.94 + .12 * n2[k]);
        r = B.c[0] * sh; g = B.c[1] * sh; b = B.c[2] * sh;
        h = .55 + .3 * sstep(0, bev, d) + (n1[k] - .5) * .25 + B.hv * .08;
        ro = o.rough - .1 * n2[k];
        // ink outline just inside the edge
        const il = 1 - sstep(line * .5, line * 1.6, d);
        r += (ink[0] - r) * il * .85; g += (ink[1] - g) * il * .85; b += (ink[2] - b) * il * .85;
        // chips & cracks
        const ch = chipM[k] * (n2[k] > .45 ? 1 : 0); h -= ch * .25; r *= 1 - ch * .35; g *= 1 - ch * .35; b *= 1 - ch * .3;
        const c = cr[k]; h -= c * .3; r += (ink[0] - r) * c * .9; g += (ink[1] - g) * c * .9; b += (ink[2] - b) * c * .9;
      } else { // mortar
        const sh = .8 + .4 * n2[k]; r = mo[0] * sh; g = mo[1] * sh; b = mo[2] * sh; h = .2 + .1 * n2[k]; ro = 1;
        const il = sstep(-line * 1.5, 0, d); r += (ink[0] - r) * il * .6; g += (ink[1] - g) * il * .6; b += (ink[2] - b) * il * .6;
      }
      // grime: vertical streaks + large patches (soot/damp)
      const gr = sstep(.5, .8, streak[k]) * o.grime + sstep(.55, .85, big[k]) * o.grime * .8;
      r *= 1 - gr * .45; g *= 1 - gr * .42; b *= 1 - gr * .35;
      if (o.moss) { const m = sstep(.62, .8, big[k] * .6 + n1[k] * .4) * o.moss; r += (.33 - r) * m * .5; g += (.42 - g) * m * .5; b += (.22 - b) * m * .5; }
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = b; H[k] = h; Rg[k] = ro;
    }
    return finish(N, 'stone', H, A, Rg, { normalStrength: 2.2, bake: .45, cavity: .6 });
  });
}

// ============ BRICK WALL (regular running bond) ============
export function brickWall(o = {}) {
  o = { size: 512, base: '#9A4A35', base2: '#B86A4A', mortar: '#B8AE9C', ink: '#3A1E16', rows: 16, cols: 4, gap: 5, line: 1.6, bevel: 5, grime: .3, soot: 0, seed: 21, ...o };
  return cached(keyOf('brick', o), () => {
    const N = o.size, R = rng(o.seed); const h = N / o.rows, w = N / o.cols;
    const rows = []; for (let i = 0; i < o.rows; i++) rows.push({ h: Math.round((i + 1) * h) - Math.round(i * h), items: splitN(N, o.cols, .04, R), off: Math.round(i % 2 ? w / 2 : 0) + R.int(-3, 3), cr: 3 });
    const L = layout(N, rows, o.gap);
    const b1 = hex(o.base), b2 = hex(o.base2), mo = hex(o.mortar), ink = hex(o.ink);
    const bc = L.blocks.map(() => { const t = R(); return jitterColor([b1[0] + (b2[0] - b1[0]) * t, b1[1] + (b2[1] - b1[1]) * t, b1[2] + (b2[2] - b1[2]) * t], R, .1, .04); });
    const n1 = fbm(N, 16, 4, R), n2 = fbm(N, 64, 2, R), big = fbm(N, 2, 3, R), streak = fbm(N, 6, 3, R, { sx: 3, sy: .5 });
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N); const sc = N / 512;
    for (let k = 0; k < N * N; k++) {
      const id = L.id[k], d = L.dist[k] + (n2[k] - .5) * 2.5 * sc; let r, g, b, hh, ro;
      if (id >= 0 && d > 0) { const c = bc[id], s = .8 + .4 * n1[k]; r = c[0] * s; g = c[1] * s; b = c[2] * s; hh = .6 + .3 * sstep(0, o.bevel * sc, d) + (n1[k] - .5) * .2; ro = .9;
        const il = 1 - sstep(o.line * sc * .5, o.line * sc * 1.6, d); r += (ink[0] - r) * il * .8; g += (ink[1] - g) * il * .8; b += (ink[2] - b) * il * .8;
      } else { const s = .85 + .3 * n2[k]; r = mo[0] * s; g = mo[1] * s; b = mo[2] * s; hh = .25; ro = 1; }
      const gr = sstep(.5, .8, streak[k]) * o.grime + sstep(.5, .9, big[k]) * o.soot; r *= 1 - gr * .5; g *= 1 - gr * .5; b *= 1 - gr * .45;
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = b; H[k] = hh; Rg[k] = ro;
    }
    return finish(N, 'brick', H, A, Rg, { normalStrength: 2, bake: .4 });
  });
}

// ============ MARBLE FLOOR (checker / plain tiles with veins, glossy) ============
export function marbleFloor(o = {}) {
  o = { size: 1024, tiles: 4, colors: ['#D9CFC0', '#5E4A44'], vein: ['#9A8A80', '#2E2420'], ink: '#2A2024', checker: true, gap: 3, line: 1.6,
    veinK: 1, rough: .28, roughVar: .25, wear: .3, seed: 31, ...o };
  return cached(keyOf('marble', o), () => {
    const N = o.size, R = rng(o.seed); const t = N / o.tiles;
    const rows = []; for (let i = 0; i < o.tiles; i++) rows.push({ h: Math.round((i + 1) * t) - Math.round(i * t), items: splitN(N, o.tiles, 0, R), off: 0, cr: 2 });
    const L = layout(N, rows, o.gap);
    const C = o.colors.map(hex), VC = o.vein.map(hex), ink = hex(o.ink);
    const tl = L.blocks.map((b, i) => { const ci = o.checker ? ((i % o.tiles) + Math.floor(i / o.tiles)) % 2 : 0; return { ci, c: jitterColor(C[ci], R, .05, .02), ox: R() * N, oy: R() * N, ang: R() * 3.14, f: R.range(5, 9) }; });
    const warp = fbm(N, 4, 5, R), fine = fbm(N, 32, 3, R), cloud = fbm(N, 6, 4, R), scuff = fbm(N, 8, 4, R, { sx: 3, sy: 1 });
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N);
    const sc = N / 1024;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x, id = L.id[k], d = L.dist[k];
      let r, g, b, h, ro;
      if (id >= 0 && d > 0) {
        const T = tl[id]; const ca = Math.cos(T.ang), sa = Math.sin(T.ang);
        const u = (x * ca + y * sa) / N, v = warp[wrap(Math.floor(x + T.ox), N) * 0 + wrap(Math.floor(y + T.oy), N) * N + wrap(Math.floor(x + T.ox), N)];
        const s = Math.abs(Math.sin((u * T.f + v * 2.2 * o.veinK) * Math.PI));
        const vein = ((1 - sstep(0, .035, s)) * .85 + (1 - sstep(0, .3, s)) * .22) * sstep(.35, .6, fine[k] * .5 + cloud[k] * .5 + .1);
        const vc = VC[T.ci];
        const cl = .9 + .2 * cloud[wrap(Math.floor(y + T.oy), N) * N + wrap(Math.floor(x + T.ox), N)];
        r = T.c[0] * cl; g = T.c[1] * cl; b = T.c[2] * cl;
        const vk = clamp01(vein * (.6 + .5 * fine[k])); r += (vc[0] - r) * vk; g += (vc[1] - g) * vk; b += (vc[2] - b) * vk;
        h = .7 + .2 * sstep(0, 6 * sc, d) - vk * .03;
        ro = o.rough + o.roughVar * sstep(.45, .8, scuff[k]) + vk * .05;
        const il = 1 - sstep(o.line * sc * .5, o.line * sc * 1.8, d); r += (ink[0] - r) * il * .7; g += (ink[1] - g) * il * .7; b += (ink[2] - b) * il * .7;
        const w = sstep(.55, .85, scuff[k]) * o.wear; r = r * (1 - w * .15) + w * .03; g = g * (1 - w * .15) + w * .03; b = b * (1 - w * .15) + w * .03;
      } else { r = ink[0] * 1.3; g = ink[1] * 1.3; b = ink[2] * 1.3; h = .4; ro = .9; }
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = b; H[k] = h; Rg[k] = ro;
    }
    return finish(N, 'marble', H, A, Rg, { normalStrength: 1.2, bake: .2, cavity: .3 });
  });
}

// ============ WOOD PLANKS ============
export function woodPlanks(o = {}) {
  o = { size: 512, base: '#7A5234', base2: '#9A6A42', dark: '#3E2614', ink: '#2A1A10', planks: 6, segs: 2, gap: 3, line: 1.6, grain: 1, knots: 5, nails: true, vertical: false, rough: .72, worn: .25, seed: 41, ...o };
  return cached(keyOf('wood', o), () => {
    const N = o.size, R = rng(o.seed);
    const hs = splitN(N, o.planks, .08, R);
    const rows = hs.map(h => ({ h, items: splitN(N, o.segs, .3, R), off: Math.floor(R() * N), cr: 2 }));
    const L = layout(N, rows, o.gap);
    const b1 = hex(o.base), b2 = hex(o.base2), dk = hex(o.dark), ink = hex(o.ink);
    const pc = L.blocks.map(() => { const t = R(); return { c: jitterColor([b1[0] + (b2[0] - b1[0]) * t, b1[1] + (b2[1] - b1[1]) * t, b1[2] + (b2[2] - b1[2]) * t], R, .1, .05), ph: R() * 50, f: R.range(10, 20) }; });
    const gw = fbm(N, 4, 4, R, { sx: .25, sy: 2 }), fineS = fbm(N, 64, 2, R, { sx: .08, sy: 1 }), wear = fbm(N, 4, 4, R);
    const kn = []; for (let i = 0; i < o.knots; i++) kn.push([R() * N, R() * N, R.range(6, 14) * N / 512]);
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N); const sc = N / 512;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x, id = L.id[k], d = L.dist[k]; let r, g, b, h, ro;
      if (id >= 0 && d > 0) {
        const P = pc[id]; let yy = L.ly[k] * 1 + gw[k] * .35 * o.grain;
        // knots: radial distortion of grain
        let kd = 0; for (const [kx, ky, kr] of kn) { const dx = (wrap(x - kx + N / 2, N) - N / 2), dy = (wrap(y - ky + N / 2, N) - N / 2) * 2.2; const dd = Math.hypot(dx, dy); if (dd < kr * 4) { yy += kr / (dd + kr) * .12 * Math.sign(dy || 1); kd = Math.max(kd, 1 - sstep(kr * .3, kr, dd)); } }
        const ring = Math.abs(Math.sin((yy * P.f + P.ph) * Math.PI)); const rl = 1 - sstep(0, .35, ring);
        const fs = fineS[k];
        let s = .88 + .18 * fs - rl * .22 * o.grain;
        r = P.c[0] * s; g = P.c[1] * s; b = P.c[2] * s;
        r += (dk[0] - r) * kd * .8; g += (dk[1] - g) * kd * .8; b += (dk[2] - b) * kd * .8;
        h = .6 + .25 * sstep(0, 4 * sc, d) - rl * .06 - kd * .05 + (fs - .5) * .05;
        ro = o.rough + rl * .1;
        const il = 1 - sstep(o.line * sc * .5, o.line * sc * 1.7, d); r += (ink[0] - r) * il * .85; g += (ink[1] - g) * il * .85; b += (ink[2] - b) * il * .85;
        if (o.nails) { const ex = Math.min(L.lx[k], 1 - L.lx[k]) * (L.blocks[id].w); const ny = Math.abs(L.ly[k] - .5) * L.blocks[id].h; for (const ys of [.25, -.25]) { const dd = Math.hypot(ex - 9 * sc, (L.ly[k] - .5 - ys) * L.blocks[id].h); if (dd < 2.2 * sc) { r = ink[0] * 1.4; g = ink[1] * 1.4; b = ink[2] * 1.4; h += .1; } } }
        const w = sstep(.55, .8, wear[k]) * o.worn; r += (r * 1.25 - r) * w; g += (g * 1.2 - g) * w; b += (b * 1.1 - b) * w; ro += w * .1;
      } else { r = ink[0]; g = ink[1]; b = ink[2]; h = .2; ro = 1; }
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = b; H[k] = h; Rg[k] = ro;
    }
    const set = finish(N, 'wood', H, A, Rg, { normalStrength: 1.8, bake: .3 });
    if (o.vertical) for (const t of [set.map, set.normalMap, set.roughnessMap]) { t.rotation = Math.PI / 2; t.center.set(.5, .5); }
    return set;
  });
}

// ============ PLASTER / STUCCO ============
export function plaster(o = {}) {
  o = { size: 512, base: '#C9B79A', base2: '#B09C80', ink: '#3A2A20', cracks: 4, grime: .4, bottomGrime: 0, patches: .3, rough: .92, seed: 51, ...o };
  return cached(keyOf('plaster', o), () => {
    const N = o.size, R = rng(o.seed); const b1 = hex(o.base), b2 = hex(o.base2), ink = hex(o.ink);
    const n1 = fbm(N, 4, 5, R), n2 = fbm(N, 48, 2, R), streak = fbm(N, 6, 4, R, { sx: 4, sy: .5 }), patch = fbm(N, 3, 4, R);
    const cr = crackMask(N, o.cracks, R, { len: .15, width: .7 });
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x; const t = n1[k]; let r = b1[0] + (b2[0] - b1[0]) * t, g = b1[1] + (b2[1] - b1[1]) * t, b = b1[2] + (b2[2] - b1[2]) * t;
      const s = .92 + .16 * n2[k]; r *= s; g *= s; b *= s;
      // exposed-stone patches where plaster fell off
      const p = sstep(.68, .72, patch[k]) * o.patches; r *= 1 - p * .3; g *= 1 - p * .32; b *= 1 - p * .3;
      const gr = sstep(.5, .8, streak[k]) * o.grime + o.bottomGrime * sstep(.6, 1, y / N) * (.6 + .4 * n2[k]); r *= 1 - gr * .4; g *= 1 - gr * .4; b *= 1 - gr * .35;
      const c = cr[k]; r += (ink[0] - r) * c * .85; g += (ink[1] - g) * c * .85; b += (ink[2] - b) * c * .85;
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = b; H[k] = .5 + (n1[k] - .5) * .3 + (n2[k] - .5) * .15 - p * .15 - c * .2; Rg[k] = o.rough;
    }
    return finish(N, 'plaster', H, A, Rg, { normalStrength: 1.5, bake: .3, cavity: .4 });
  });
}

// ============ METAL (iron / steel / brass) ============
export function metal(o = {}) {
  o = { size: 512, base: '#8A8F96', ink: '#22252A', brushed: 1, scratches: 60, rust: .2, rustColor: '#7A3E1C', rivets: true, panels: 2, rough: .38, seed: 61, ...o };
  return cached(keyOf('metal', o), () => {
    const N = o.size, R = rng(o.seed); const b = hex(o.base), ink = hex(o.ink), rc = hex(o.rustColor);
    const br = fbm(N, 64, 2, R, { sx: .04, sy: 1 }), n1 = fbm(N, 4, 4, R), rust = fbm(N, 6, 5, R);
    const sc = crackMask(N, o.scratches, R, { len: .1, width: .5 });
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N); const P = N / o.panels; const s2 = N / 512;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x; const s = .85 + .2 * n1[k] + (br[k] - .5) * .15 * o.brushed; let r = b[0] * s, g = b[1] * s, bb = b[2] * s; let h = .5 + (br[k] - .5) * .05 * o.brushed, ro = o.rough + (br[k] - .5) * .2;
      const scr = sc[k]; r += (1 - r) * scr * .25; g += (1 - g) * scr * .25; bb += (1 - bb) * scr * .25; h -= scr * .05; ro -= scr * .1;
      const ru = sstep(.6, .75, rust[k]) * o.rust * 2; r += (rc[0] - r) * ru; g += (rc[1] - g) * ru; bb += (rc[2] - bb) * ru; ro += ru * .5; h += ru * .05;
      if (o.panels > 1) { const ex = Math.min(x % P, P - x % P), ey = Math.min(y % P, P - y % P), e = Math.min(ex, ey); if (e < 2 * s2) { r = ink[0]; g = ink[1]; bb = ink[2]; h = .3; }
        else if (o.rivets) { const rx = Math.min(ex, ey) === ex ? ex : ey; const along = (rx === ex ? y : x) % (P / 6); const dd = Math.hypot(rx - 9 * s2, along - P / 12); if (dd < 4 * s2) { h += .3 * (1 - dd / (4 * s2)); const l = 1 + .3 * (1 - dd / (4 * s2)); r *= l; g *= l; bb *= l; } if (Math.abs(dd - 4 * s2) < 1 * s2) { r = ink[0]; g = ink[1]; bb = ink[2]; } } }
      A[k * 3] = r; A[k * 3 + 1] = g; A[k * 3 + 2] = bb; H[k] = h; Rg[k] = ro;
    }
    return finish(N, 'metal', H, A, Rg, { normalStrength: 2, bake: .3 });
  });
}

// ============ FABRIC (woven cloth) ============
export function fabric(o = {}) {
  o = { size: 512, base: '#9E1F2A', threads: 96, stripes: null, stripeColor: '#E3A93A', fuzz: .5, folds: .25, rough: .95, seed: 71, ...o };
  return cached(keyOf('fabric', o), () => {
    const N = o.size, R = rng(o.seed); const b = hex(o.base), sc = hex(o.stripeColor);
    const n1 = fbm(N, 64, 3, R), fold = fbm(N, 2, 3, R, { sx: 3, sy: .5 }), n2 = fbm(N, 8, 3, R);
    const H = new Float32Array(N * N), A = new Float32Array(N * N * 3), Rg = new Float32Array(N * N); const f = o.threads / N * Math.PI;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x; const wx = Math.sin(x * f * 2), wy = Math.sin(y * f * 2); const over = (Math.floor(x * f * 2 / Math.PI) + Math.floor(y * f * 2 / Math.PI)) % 2;
      const weave = over ? Math.abs(wy) : Math.abs(wx);
      let s = .8 + .25 * weave + (n1[k] - .5) * .25 * o.fuzz + (fold[k] - .5) * o.folds + (n2[k] - .5) * .1;
      let c = b; if (o.stripes) { const u = (x / N * o.stripes) % 1; if (u < .12) c = sc; }
      A[k * 3] = c[0] * s; A[k * 3 + 1] = c[1] * s; A[k * 3 + 2] = c[2] * s; H[k] = .5 + weave * .2 + (fold[k] - .5) * .4; Rg[k] = o.rough;
    }
    return finish(N, 'fabric', H, A, Rg, { normalStrength: 1.4, bake: .2, cavity: .2 });
  });
}

// ---------- applying ----------
export function applyTex(mat, set, { normalScale = .8, roughness = 1, metalness = null, tint = '#ffffff', envMapIntensity = null } = {}) {
  mat.map = set.map; mat.normalMap = set.normalMap; mat.roughnessMap = set.roughnessMap;
  mat.normalScale = new THREE.Vector2(normalScale, normalScale); mat.roughness = roughness; mat.color.set(tint);
  if (metalness !== null) mat.metalness = metalness; if (envMapIntensity !== null) mat.envMapIntensity = envMapIntensity;
  mat.needsUpdate = true; return mat;
}
// rescale UVs so 1 texture tile = `mpt` metres (works for Plane/Box/RoundedBox/Cylinder/any: box-projected fallback)
export function worldUV(target, mpt = 2, { offset = [0, 0] } = {}) {
  const geo = target.isMesh ? target.geometry : target; if (geo.userData.worldUV === mpt) return geo;
  if (target.isMesh && geo.userData.worldUV !== undefined) { target.geometry = geo.clone(); return worldUV(target, mpt, { offset }); }
  const p = geo.parameters || {}, uv = geo.attributes.uv; if (!uv) return geo;
  if (geo.type === 'PlaneGeometry') { for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * p.width / mpt + offset[0], uv.getY(i) * p.height / mpt + offset[1]); }
  else if (geo.type === 'CylinderGeometry') { const c = Math.PI * (p.radiusTop + p.radiusBottom); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(c / mpt)) + offset[0], uv.getY(i) * p.height / mpt + offset[1]); }
  else { // box projection by dominant normal
    const pos = geo.attributes.position, nor = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i)); let u, v;
      if (nx >= ny && nx >= nz) { u = pos.getZ(i); v = pos.getY(i); } else if (ny >= nz) { u = pos.getX(i); v = pos.getZ(i); } else { u = pos.getX(i); v = pos.getY(i); }
      uv.setXY(i, u / mpt + offset[0], v / mpt + offset[1]);
    }
  }
  uv.needsUpdate = true; geo.userData.worldUV = mpt; return geo;
}
// rules: [{ test(mesh, mat) -> bool, set: TexSet | () => TexSet, mpt, normalScale, roughness, metalness, tint, clone: true }]
export function retexture(root, rules) {
  const done = new Map(); let n = 0;
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    for (let ri = 0; ri < rules.length; ri++) {
      const r = rules[ri]; if (!r.test(o, o.material)) continue;
      const set = typeof r.set === 'function' ? r.set() : r.set;
      let m = done.get(o.material.uuid + '#' + ri);
      if (!m) { m = r.clone === false ? o.material : o.material.clone(); applyTex(m, set, r); done.set(o.material.uuid + '#' + ri, m); }
      o.material = m; if (r.mpt) worldUV(o, r.mpt); n++; break;
    }
  });
  return n;
}
export function clearCache() { cache.clear(); }
