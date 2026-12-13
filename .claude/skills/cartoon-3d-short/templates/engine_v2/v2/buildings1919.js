// buildings1919.js - 1919 Boston North End kit for diorama stories: brick tenement rows with shop fronts, stoops, sash
// windows, cornices and iron fire escapes; wooden freight sheds / warehouses; an engine house; a classical courthouse;
// a riveted tank skin. Everything is MERGED per material (one draw call per material per builder), textured with
// procedural canvas maps (brick + mortar + bump, planks, tar, shingles, ashlar) whose UVs are in metres (box-mapped),
// mipmapped + anisotropic. Large faces sit behind details via polygonOffset, so far views (800 u) do not z-fight.
// Conventions: metres, ground y = 0, builder origin = ground centre, front = +Z. Deterministic from `seed`.
import * as THREE from "three";
import { rng } from "./props.js";

const PI = Math.PI;
let ANISO = 8;
/** call once with renderer.capabilities.getMaxAnisotropy() if you like (default 8) */
export function setAnisotropy(n) { ANISO = n; for (const t of _tex.values()) { t.anisotropy = n; t.needsUpdate = true; } }

// =====================================================================================================================
// textures (canvas, cached). UVs are metres, so each texture's repeat = 1 / (tile size in metres)
const _tex = new Map();
function ctex(key, w, h, tile, draw, srgb = true) {
  let t = _tex.get(key); if (t) return t;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d");
  draw(x, w, h);
  t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
  if (tile) t.repeat.set(1 / tile[0], 1 / tile[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  _tex.set(key, t); return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function speckle(x, W, H, R, n, cols, s0 = 1, s1 = 3) { for (let i = 0; i < n; i++) { x.fillStyle = cols[Math.floor(R() * cols.length)]; const s = s0 + R() * (s1 - s0); x.fillRect(R() * W, R() * H, s, s); } }

const BRICK = {
  red: { h: 9, s: 48, l: 37, lv: 7, hv: 5, mortar: "#b9ae9d", seed: 11 },
  brown: { h: 15, s: 34, l: 29, lv: 6, hv: 4, mortar: "#a1968a", seed: 12 },
  buff: { h: 33, s: 38, l: 60, lv: 7, hv: 4, mortar: "#d6cdbd", seed: 13 },
  paint: { h: 36, s: 22, l: 76, lv: 2.5, hv: 3, mortar: "#c4b9a6", seed: 14 },
  fire: { h: 5, s: 55, l: 35, lv: 6, hv: 4, mortar: "#c2b8a8", seed: 15 },
};
const BRICK_TILE = [2.4, 2.64];   // 8 bricks x 24 courses: brick 0.30 x 0.11 m (diorama-chunky)
function brickTex(kind, bump) {
  const P = BRICK[kind];
  return ctex(`brick_${kind}_${bump ? "b" : "a"}`, 1024, 1024, BRICK_TILE, (x, W, H) => {
    const R = rng(P.seed), rows = 24, bw = W / 8, rh = H / rows, g = 3.2;
    x.fillStyle = bump ? "#303030" : P.mortar; x.fillRect(0, 0, W, H);
    if (!bump) speckle(x, W, H, rng(99), 9000, ["rgba(0,0,0,0.10)", "rgba(255,255,255,0.12)"], 1, 2.5);
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * bw / 2 + (R() - 0.5) * 6;
      for (let j = 0; j < 8; j++) {
        const dark = R() < 0.07, burnt = R() < 0.05, l = P.l + R.s(P.lv) - (dark ? 8 : 0), hh = P.h + R.s(P.hv), ss = P.s + R.s(6);
        const bl = (200 + R() * 40) | 0, pts = [];
        for (let k = 0; k < 7; k++) pts.push([R() * (bw - 10), R() * (rh - 8), 2 + R() * 5, R()]);
        for (const sx of [0, -W, W]) {
          const bx = j * bw + off + sx, by = r * rh;
          if (bx > W || bx + bw < 0) continue;
          if (bump) {
            x.fillStyle = `rgb(${bl},${bl},${bl})`; x.fillRect(bx + g, by + g, bw - 2 * g, rh - 2 * g);
            x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(bx + g, by + rh - g - 3, bw - 2 * g, 3);
            for (const [px, py, s, v] of pts) { x.fillStyle = v < 0.5 ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.2)"; x.fillRect(bx + 5 + px, by + 4 + py, s, s * 0.7); }
          } else {
            x.fillStyle = hsl(hh, ss, l); x.fillRect(bx + g, by + g, bw - 2 * g, rh - 2 * g);
            const gr = x.createLinearGradient(0, by, 0, by + rh); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(0,0,0,0.16)");
            x.fillStyle = gr; x.fillRect(bx + g, by + g, bw - 2 * g, rh - 2 * g);
            if (burnt) { x.fillStyle = "rgba(40,20,20,0.35)"; x.fillRect(bx + bw * 0.6, by + g, bw * 0.4 - g, rh - 2 * g); }
            for (const [px, py, s, v] of pts) { x.fillStyle = v < 0.5 ? hsl(hh, ss, l - 9, 0.6) : hsl(hh + 4, ss, l + 8, 0.5); x.fillRect(bx + 5 + px, by + 4 + py, s, s * 0.7); }
          }
        }
      }
    }
    if (!bump) { const R2 = rng(5); for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(30,20,15,${0.03 + R2() * 0.05})`; x.beginPath(); x.ellipse(R2() * W, R2() * H, 40 + R2() * 120, 30 + R2() * 90, 0, 0, 7); x.fill(); } }
  }, !bump);
}
const PLANK_TILE = [2.4, 2.4];
function plankTex(bump) {
  return ctex(`plank_${bump ? "b" : "a"}`, 512, 512, PLANK_TILE, (x, W, H) => {
    const R = rng(21), n = 8, bw = W / n;
    x.fillStyle = bump ? "#202020" : "#3a2f26"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const l = 52 + R.s(9), bx = i * bw, cut = R() * H;
      for (const [y0, y1] of [[0, cut], [cut, H]]) {
        const ll = l + R.s(4);
        x.fillStyle = bump ? `rgb(${200 + R() * 30 | 0},${200},${200})` : hsl(30 + R.s(5), 14 + R.s(4), ll); x.fillRect(bx + 2, y0 + 1, bw - 4, y1 - y0 - 2);
        for (let k = 0; k < 9; k++) { const gx = bx + 5 + R() * (bw - 10); x.strokeStyle = bump ? "rgba(0,0,0,0.25)" : hsl(28, 18, ll - 12, 0.5); x.lineWidth = 0.8 + R() * 1.2; x.beginPath(); x.moveTo(gx, y0); for (let y = y0; y < y1; y += 20) x.lineTo(gx + Math.sin(y * 0.03 + k) * 2, y); x.stroke(); }
        if (R() < 0.5) { const kx = bx + 8 + R() * (bw - 16), ky = y0 + R() * (y1 - y0); x.fillStyle = bump ? "rgba(0,0,0,0.5)" : hsl(25, 25, ll - 20, 0.8); x.beginPath(); x.ellipse(kx, ky, 3, 6, 0, 0, 7); x.fill(); }
        x.fillStyle = bump ? "#303030" : "rgba(0,0,0,0.35)"; x.fillRect(bx, y0, bw, 2);
        if (!bump) { x.fillStyle = "#2a221c"; x.fillRect(bx + bw / 2 - 1, y0 + 12, 3, 3); x.fillRect(bx + bw / 2 - 1, y1 - 14, 3, 3); }   // nail heads
      }
    }
    if (!bump) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,0.03)"); g.addColorStop(1, "rgba(0,0,0,0.08)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  }, !bump);
}
function tarTex() {
  return ctex("tar", 512, 512, [4, 4], (x, W, H) => {
    const R = rng(31); x.fillStyle = "#5c5853"; x.fillRect(0, 0, W, H);
    // rolled roofing strips (1 m wide) with lapped seams, each strip a slightly different age
    for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(${R() < 0.5 ? "35,33,31" : "125,118,108"},${0.06 + R() * 0.1})`; x.fillRect(0, i * H / 4, W, H / 4); }
    for (let i = 0; i < 900; i++) { const px = R() * W, py = R() * H, r = 1 + R() * 7; x.fillStyle = `rgba(${R() < 0.5 ? "25,24,22" : "140,132,120"},${0.04 + R() * 0.08})`; x.beginPath(); x.ellipse(px, py, r * (1 + R() * 3), r, R() * 3, 0, 7); x.fill(); }
    speckle(x, W, H, R, 9000, ["rgba(0,0,0,0.18)", "rgba(210,200,180,0.14)"], 1, 2);
    for (let i = 0; i < 4; i++) { const y = i * H / 4; x.fillStyle = "rgba(15,14,13,0.5)"; x.fillRect(0, y, W, 4); x.fillStyle = "rgba(160,150,135,0.2)"; x.fillRect(0, y + 4, W, 2);
      for (let k = 0; k < 6; k++) { x.strokeStyle = "rgba(20,18,16,0.45)"; x.lineWidth = 2; x.beginPath(); let px = R() * W; x.moveTo(px, y); for (let t = 0; t < 8; t++) { px += R.s(14); x.lineTo(px, y + t * 9); } x.stroke(); } }   // tar patches along the laps
  });
}
function shingleTex(bump) {
  return ctex(`shingle_${bump ? "b" : "a"}`, 512, 512, [2.4, 2.4], (x, W, H) => {
    const R = rng(41), rows = 10, rh = H / rows;
    x.fillStyle = bump ? "#202020" : "#2a2c2e"; x.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) { let bx = (r % 2) * 20 - 40; while (bx < W) { const sw = 30 + R() * 34, l = 34 + R.s(7);
      for (const sx of [0, W]) { if (bump) { x.fillStyle = `rgb(${180 + R() * 50 | 0},200,200)`; x.fillRect(bx - sx + 2, r * rh, sw - 3, rh - 2); x.fillStyle = "rgba(0,0,0,0.4)"; x.fillRect(bx - sx + 2, r * rh + rh - 6, sw - 3, 4); }
        else { x.fillStyle = hsl(200 + R.s(15), 6 + R() * 6, l + 12); x.fillRect(bx - sx + 2, r * rh, sw - 3, rh - 2); x.fillStyle = "rgba(0,0,0,0.25)"; x.fillRect(bx - sx + 2, r * rh + rh - 6, sw - 3, 4); } }
      bx += sw; } }
    if (!bump) speckle(x, W, H, R, 2500, ["rgba(255,255,255,0.08)", "rgba(90,110,70,0.12)"], 1, 3);
  }, !bump);
}
function stoneTex(bump) {
  return ctex(`stone_${bump ? "b" : "a"}`, 512, 512, [3, 3], (x, W, H) => {
    const R = rng(51); x.fillStyle = bump ? "#9a9a9a" : "#e9e3d6"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { x.fillStyle = bump ? `rgba(${R() < 0.5 ? "0,0,0" : "255,255,255"},0.05)` : `rgba(${R() < 0.5 ? "120,110,95" : "255,250,240"},${0.015 + R() * 0.03})`; x.beginPath(); x.ellipse(R() * W, R() * H, 4 + R() * 24, 3 + R() * 16, R() * 3, 0, 7); x.fill(); }
    speckle(x, W, H, R, 9000, bump ? ["rgba(0,0,0,0.3)"] : ["rgba(90,80,70,0.18)", "rgba(255,255,255,0.2)"], 1, 2);
  }, !bump);
}
function ashlarTex(bump) {
  return ctex(`ashlar_${bump ? "b" : "a"}`, 512, 512, [3.2, 3.2], (x, W, H) => {
    const R = rng(61), rows = 6, rh = H / rows;
    x.fillStyle = bump ? "#2a2a2a" : "#a59d8e"; x.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) { const off = (r % 2) * 80; for (let bx = -160 + off; bx < W; bx += 160) for (const sx of [0]) {
      const l = 82 + R.s(4); x.fillStyle = bump ? `rgb(${190 + R() * 40 | 0},200,200)` : hsl(40 + R.s(5), 14, l); x.fillRect(bx + 3, r * rh + 3, 154, rh - 6);
      if (!bump) { x.fillStyle = "rgba(0,0,0,0.06)"; x.fillRect(bx + 3, r * rh + rh - 12, 154, 9); } } }
    if (!bump) speckle(x, W, H, R, 4000, ["rgba(80,70,60,0.15)", "rgba(255,255,255,0.2)"], 1, 2);
  }, !bump);
}
// awning stripe atlas: 4 bands (v quarters) - red/cream, green/cream, blue/cream, ochre/brown
const AWN = [["#b8322a", "#efe4c8"], ["#2f6a46", "#efe4c8"], ["#2e4f7e", "#ece6d6"], ["#c98a2e", "#6a3a22"]];
function awningTex() {
  return ctex("awning", 512, 512, null, (x, W, H) => {
    AWN.forEach(([a, b], i) => { const y0 = (3 - i) * H / 4; for (let k = 0; k < 12; k++) { x.fillStyle = k % 2 ? b : a; x.fillRect(k * W / 12, y0, W / 12 + 1, H / 4); }
      const g = x.createLinearGradient(0, y0, 0, y0 + H / 4); g.addColorStop(0, "rgba(0,0,0,0.12)"); g.addColorStop(1, "rgba(255,255,255,0.05)"); x.fillStyle = g; x.fillRect(0, y0, W, H / 4); });
    speckle(x, W, H, rng(3), 3000, ["rgba(0,0,0,0.12)"], 1, 2);
  });
}

// ---------------------------------------------------------------- painted signs (one atlas, 2 cols x 16 rows, 8:1 cells)
export const SHOP_SIGNS = [
  "GROCERIES", "FRUIT & VEGETABLES", "BAKERY", "PASTRY · CAFFÈ", "MEAT MARKET", "DRY GOODS", "BARBER SHOP", "TAILOR",
  "SHOES REPAIRED", "HARDWARE", "DRUG STORE", "WINES & OILS", "FISH MARKET", "STEAMSHIP TICKETS", "CIGARS · TOBACCO", "LAUNDRY",
  "SALOON", "COAL & ICE", "DELICATESSEN", "MACARONI", "CHEESE · SALAMI", "PRINTER", "FURNITURE", "COFFEE & TEA",
];
const SIGN_OWNERS = ["F. ROSSI", "LOMBARDI BROS.", "G. CARUSO", "A. FERRANTE", "M. DONATO", "P. GALLO", "S. MARINO", "J. BIANCHI", "R. ESPOSITO", "C. RICCI", "T. CONTI", "V. DE LUCA"];
const SIGN_STYLE = [["#1f3a2c", "#e7c35a"], ["#1b1b1e", "#e9d9a8"], ["#5a1e1a", "#f0dfae"], ["#1e2b44", "#f2ead4"], ["#e8dcc0", "#2a2118"], ["#2d4a3a", "#f4f0e2"]];
const SPECIAL = { "ENGINE 31": 24, "COURT HOUSE": 25, "WHARF STORAGE CO.": 26, "FREIGHT SHED": 27, "N. E. PRODUCE": 28, "MOLASSES": 29, "HAY · GRAIN · FEED": 30, "STABLES": 31 };
function signTex() {
  return ctex("signs", 2048, 2048, null, (x, W, H) => {
    const cw = W / 2, ch = H / 16, R = rng(71);
    const cell = (i, txt, bg, fg, sub, opt = {}) => {
      const cx = (i % 2) * cw, cy = Math.floor(i / 2) * ch;
      x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip();
      x.fillStyle = bg; x.fillRect(cx, cy, cw, ch);
      if (!opt.flat) { x.strokeStyle = fg; x.lineWidth = 4; x.strokeRect(cx + 10, cy + 10, cw - 20, ch - 20); x.lineWidth = 1.5; x.strokeRect(cx + 18, cy + 18, cw - 36, ch - 36); }
      x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
      let fs = 76; x.font = `bold ${fs}px Georgia, 'Times New Roman', serif`; const tw = x.measureText(txt).width, maxw = sub ? cw * 0.62 : cw * 0.86;
      const sx = Math.min(1, maxw / tw);
      x.save(); x.translate(sub ? cx + cw * 0.6 : cx + cw / 2, cy + ch / 2 + 4); x.scale(sx, 1); x.fillText(txt, 0, 0); x.restore();
      if (sub) { x.font = `italic bold 40px Georgia, serif`; const s2 = Math.min(1, cw * 0.24 / x.measureText(sub).width); x.save(); x.translate(cx + cw * 0.16, cy + ch / 2 + 2); x.scale(s2, 1); x.fillText(sub, 0, 0); x.restore(); }
      // weathering
      for (let k = 0; k < 300; k++) { x.fillStyle = `rgba(${R() < 0.5 ? "0,0,0" : "255,255,255"},${0.03 + R() * 0.06})`; x.fillRect(cx + R() * cw, cy + R() * ch, 2 + R() * 10, 1 + R() * 3); }
      x.restore();
    };
    for (let i = 0; i < 24; i++) { const [bg, fg] = SIGN_STYLE[i % SIGN_STYLE.length]; cell(i, SHOP_SIGNS[i], bg, fg, i % 3 === 1 ? null : SIGN_OWNERS[i % SIGN_OWNERS.length]); }
    cell(24, "ENGINE 31", "#5a1c16", "#f1d98e"); cell(25, "COURT HOUSE", "#ddd3bf", "#5a5246", null, { flat: true });
    cell(26, "WHARF STORAGE CO.", "#7a7466", "#f2ecdc", null, { flat: true }); cell(27, "FREIGHT SHED  No. 2", "#6e5a44", "#f0e6cc", null, { flat: true });
    cell(28, "N. E. PRODUCE", "#2a3a2c", "#efe2b4"); cell(29, "MOLASSES", "#3a2a1c", "#f0e4c8", null, { flat: true }); cell(30, "HAY · GRAIN · FEED", "#e2d6b8", "#4a2a1a"); cell(31, "STABLES", "#2a2a2a", "#e8dcc0");
  });
}
function signRect(i) { const u = (i % 2) / 2, v = 1 - (Math.floor(i / 2) + 1) / 16; return [u + 0.004, v + 0.004, u + 0.5 - 0.004, v + 1 / 16 - 0.004]; }

// =====================================================================================================================
// materials (shared). vertexColors carry per-house tint; walls are pushed back with polygonOffset so trims always win.
const _mat = new Map();
function std(key, o, back = false) {
  let m = _mat.get(key); if (m) return m;
  m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  if (back) { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 4; }
  _mat.set(key, m); return m;
}
const MATS = {
  b_red: () => std("b_red", { map: brickTex("red"), bumpMap: brickTex("red", 1), bumpScale: 2.5, roughness: 0.9 }, true),
  b_brown: () => std("b_brown", { map: brickTex("brown"), bumpMap: brickTex("brown", 1), bumpScale: 2.5, roughness: 0.9 }, true),
  b_buff: () => std("b_buff", { map: brickTex("buff"), bumpMap: brickTex("buff", 1), bumpScale: 2.5, roughness: 0.9 }, true),
  b_paint: () => std("b_paint", { map: brickTex("paint"), bumpMap: brickTex("paint", 1), bumpScale: 2.0, roughness: 0.85 }, true),
  b_fire: () => std("b_fire", { map: brickTex("fire"), bumpMap: brickTex("fire", 1), bumpScale: 2.5, roughness: 0.9 }, true),
  wood: () => std("wood", { map: plankTex(), bumpMap: plankTex(1), bumpScale: 2.0, roughness: 0.88 }, true),
  woodT: () => std("woodT", { map: plankTex(), bumpMap: plankTex(1), bumpScale: 1.5, roughness: 0.85 }),          // trim-level planks (doors)
  stone: () => std("stone", { map: stoneTex(), bumpMap: stoneTex(1), bumpScale: 0.8, roughness: 0.85 }),
  stoneW: () => std("stoneW", { map: stoneTex(), bumpMap: stoneTex(1), bumpScale: 0.8, roughness: 0.88 }, true),
  ashlar: () => std("ashlar", { map: ashlarTex(), bumpMap: ashlarTex(1), bumpScale: 2.0, roughness: 0.9 }, true),
  paint: () => std("paint", { roughness: 0.55 }),
  glass: () => std("glass", { color: "#ffffff", roughness: 0.12, metalness: 0.55 }, true),
  lit: () => std("lit", { color: "#ffe9bd", roughness: 0.4, emissive: new THREE.Color("#ffb85a"), emissiveIntensity: 0.75 }, true),
  cloth: () => std("cloth", { roughness: 0.95 }, true),
  iron: () => std("iron", { roughness: 0.55, metalness: 0.45 }),
  tar: () => std("tar", { map: tarTex(), roughness: 0.95 }, true),
  shingle: () => std("shingle", { map: shingleTex(), bumpMap: shingleTex(1), bumpScale: 2.0, roughness: 0.85 }),
  awn: () => std("awn", { map: awningTex(), roughness: 0.9, side: THREE.DoubleSide }),
  sign: () => { const m = std("sign", { map: signTex(), roughness: 0.7 }); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; return m; },
  metal: () => std("metal", { roughness: 0.35, metalness: 0.9 }),
};
const GRIME = new Set(["b_red", "b_brown", "b_buff", "b_paint", "b_fire", "wood", "stoneW", "ashlar"]);

// =====================================================================================================================
// Kit: collects transformed geometry per material and builds one merged mesh per material.
const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
const UBOX = new THREE.BoxGeometry(1, 1, 1), UPLANE = new THREE.PlaneGeometry(1, 1);
const _geo = new Map(); const GC = (k, f) => { let g = _geo.get(k); if (!g) _geo.set(k, g = f()); return g; };
export class Kit {
  constructor() { this.B = new Map(); this.F = new THREE.Matrix4(); this.st = []; }
  push(m) { this.st.push(this.F.clone()); this.F.multiply(m); return this; }
  pop() { this.F = this.st.pop(); return this; }
  /** uv: undefined = box-mapped metres; [u0,v0,u1,v1] = remap the geometry's own 0..1 uvs */
  add(k, geo, local, col, uv) {
    let b = this.B.get(k); if (!b) this.B.set(k, b = { p: [], n: [], u: [], c: [], i: [], v: 0 });
    const m = _m.multiplyMatrices(this.F, local); _nm.getNormalMatrix(m);
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, base = b.v;
    if (col === undefined || col === null) _c.setRGB(1, 1, 1); else if (col.isColor) _c.copy(col); else _c.set(col);
    const grime = GRIME.has(k);
    for (let j = 0; j < P.count; j++) {
      _v.fromBufferAttribute(P, j).applyMatrix4(m); _n.fromBufferAttribute(N, j).applyMatrix3(_nm).normalize();
      b.p.push(_v.x, _v.y, _v.z); b.n.push(_n.x, _n.y, _n.z);
      if (uv) { b.u.push(uv[0] + U.getX(j) * (uv[2] - uv[0]), uv[1] + U.getY(j) * (uv[3] - uv[1])); }
      else { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z);
        if (ay > ax && ay > az) b.u.push(_v.x, _v.z); else if (ax > az) b.u.push(_v.z, _v.y); else b.u.push(_v.x, _v.y); }
      const gk = grime ? 0.8 + 0.2 * Math.min(1, Math.max(0, _v.y / 2.2)) : 1;
      b.c.push(_c.r * gk, _c.g * gk, _c.b * gk);
    }
    if (geo.index) { const I = geo.index.array; for (let j = 0; j < I.length; j++) b.i.push(I[j] + base); }
    else for (let j = 0; j < P.count; j++) b.i.push(j + base);
    b.v += P.count; return this;
  }
  /** axis box of size w,h,d centred at x,y,z (optional rotation rx,ry,rz) */
  box(k, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0, uv) {
    if (w <= 0 || h <= 0 || d <= 0) return this;
    _l.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(w, h, d));
    return this.add(k, UBOX, _l, col, uv);
  }
  /** box spanning from point a to point b (thickness w x h) */
  beam(k, a, b, w, h, col) {
    const d = _v.subVectors(b, a), L = d.length(); _q.setFromUnitVectors(_n.set(0, 0, 1), d.normalize());
    _l.compose(_p.addVectors(a, b).multiplyScalar(0.5), _q, _s.set(w, h, L));
    return this.add(k, UBOX, _l, col);
  }
  geo(k, geo, x, y, z, col, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, uv) {
    _l.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    return this.add(k, geo, _l, col, uv);
  }
  cyl(k, rt, rb, h, seg, x, y, z, col, rx = 0, rz = 0) { return this.geo(k, GC(`cy${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), x, y, z, col, rx, 0, rz); }
  build(parent, { cast = true } = {}) {
    const out = [];
    for (const [k, b] of this.B) {
      if (!b.v) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.v > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1));
      g.computeBoundingSphere(); g.computeBoundingBox();
      const me = new THREE.Mesh(g, MATS[k]()); me.castShadow = cast && !["glass", "lit", "cloth", "sign"].includes(k); me.receiveShadow = true; me.name = "b1919_" + k;
      parent.add(me); out.push(me);
    }
    this.B.clear(); return out;
  }
}
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const RY = (a) => new THREE.Matrix4().makeRotationY(a);

// ---------------------------------------------------------------- shared shapes
const shapeGeo = (key, pts, depth, holes = []) => GC(key, () => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -depth / 2); return g;
});
/** semicircular arch ring (radius ri..ro) as extruded shape, springing at y=0 */
const archRing = (ri, ro, depth) => GC(`ar${ri},${ro},${depth}`, () => {
  const s = new THREE.Shape(); s.moveTo(ro, 0); s.absarc(0, 0, ro, 0, PI, false); s.lineTo(-ri, 0); s.absarc(0, 0, ri, PI, 0, true); s.lineTo(ro, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g;
});
/** wall fill between a rectangle [-r..r]x[0..r+top] and a semicircle of radius r */
const archSpandrel = (r, top, depth) => GC(`as${r},${top},${depth}`, () => {
  const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, r + top); s.lineTo(r, r + top); s.lineTo(r, 0); s.absarc(0, 0, r, 0, PI, false);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g;
});
const halfDisc = (r) => GC(`hd${r}`, () => new THREE.CircleGeometry(r, 20, 0, PI));
/** fluted, tapered column shaft (open cylinder) */
const flutedShaft = (r, h, flutes = 20) => GC(`fl${r},${h},${flutes}`, () => {
  const g = new THREE.CylinderGeometry(r, r, h, flutes * 6, 6, true), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), t = y / h + 0.5;
    const f = 0.5 + 0.5 * Math.cos(flutes * a), k = (1 - 0.13 * t * t) * (1 - 0.1 * Math.pow(f, 0.6)); P.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals(); return g;
});
/** jack-arch (flat splayed lintel): bottom width bw, top width tw, height h */
const jackArch = (bw, tw, h, d) => shapeGeo(`ja${bw},${tw},${h},${d}`, [[-bw / 2, 0], [bw / 2, 0], [tw / 2, h], [-tw / 2, h]], d);

// ---------------------------------------------------------------- wall with rectangular holes (face plane z=0, outward +Z)
function wallWithHoles(K, k, col, xL, xR, y0, y1, t, holes) {
  const xs = new Set([xL, xR]), ys = new Set([y0, y1]);
  for (const h of holes) { xs.add(Math.max(xL, Math.min(xR, h[0]))); xs.add(Math.max(xL, Math.min(xR, h[1]))); ys.add(Math.max(y0, Math.min(y1, h[2]))); ys.add(Math.max(y0, Math.min(y1, h[3]))); }
  const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
  for (let j = 0; j < Y.length - 1; j++) {
    const ya = Y[j], yb = Y[j + 1], ym = (ya + yb) / 2; if (yb - ya < 1e-4) continue;
    let run = null;
    const flush = () => { if (run) K.box(k, run[1] - run[0], yb - ya, t, (run[0] + run[1]) / 2, ym, -t / 2, col); run = null; };
    for (let i = 0; i < X.length - 1; i++) {
      const xa = X[i], xb = X[i + 1], xm = (xa + xb) / 2; if (xb - xa < 1e-4) continue;
      const hole = holes.some((h) => xm > h[0] && xm < h[1] && ym > h[2] && ym < h[3]);
      if (hole) flush(); else if (run) run[1] = xb; else run = [xa, xb];
    }
    flush();
  }
}

// ---------------------------------------------------------------- palettes
const TRIM = ["#efe8d8", "#e9e1cc", "#f4f0e6", "#2f4a3a", "#5a3a2a", "#e2d6b8", "#3b4148"];
const DOORC = ["#2f4a3a", "#5a2220", "#2a2a2e", "#4a3424", "#22344a", "#6a4a2a"];
const CORN = ["#3f4b40", "#5a4636", "#77705f", "#d9cfb8", "#2f3a44", "#6b3a2e", "#8a8578", "#e8e0cc"];
const STONEC = ["#ddd0b6", "#cdbd9f", "#8a5a48", "#bdb3a2", "#e6dcc6"];
const CLOTH = ["#efe6cf", "#e8dcb4", "#d9c48a", "#c9b27a", "#f4efe4", "#b8c4a8", "#d8a878"];
const SHOPC = ["#2f4a3a", "#5a2220", "#1f2a3a", "#4a3424", "#6a5a3a", "#2d3c30", "#7a2a22", "#e6dcc4"];
const jit = (R, hex, l = 0.08) => { const c = new THREE.Color(hex); const k = 1 + R.s(l); return c.multiplyScalar(k); };
const white = (R, l = 0.08) => new THREE.Color(1, 1, 1).multiplyScalar(1 + R.s(l));

// ---------------------------------------------------------------- window parts (in a facade frame: face z = 0, outward +Z)
/** sash window filling hole [x-ww/2, x+ww/2] x [y0, y1] */
function sash(K, x, y0, y1, ww, c) {
  const R = c.R, h = y1 - y0, lit = R() < c.lit, gk = lit ? "lit" : "glass", gc = lit ? null : new THREE.Color().setHSL(0.58 + R.s(0.03), 0.18, 0.2 + R() * 0.12);
  const shade = R() < 0.42 ? 0.18 + R() * 0.42 : 0, cur = !shade && R() < 0.3, cc = jit(R, R.pick(CLOTH), 0.05);
  let gy1 = y1;
  if (shade) { const sy = y1 - h * shade; K.box("cloth", ww, y1 - sy, 0.03, x, (sy + y1) / 2, -0.2, cc); gy1 = sy; }
  if (cur) { const cw = ww * 0.24; for (const s of [-1, 1]) K.box("cloth", cw, gy1 - y0, 0.03, x + s * (ww / 2 - cw / 2), (y0 + gy1) / 2, -0.2, cc); K.box(gk, ww - 2 * cw, gy1 - y0, 0.03, x, (y0 + gy1) / 2, -0.2, gc); }
  else K.box(gk, ww, gy1 - y0, 0.03, x, (y0 + gy1) / 2, -0.2, gc);
  const fw = 0.08, fc = c.trimC, open = R() < 0.15 ? 0.25 : 0;    // a few lower sashes pushed up
  for (const s of [-1, 1]) K.box("paint", fw, h, 0.09, x + s * (ww / 2 - fw / 2), (y0 + y1) / 2, -0.13, fc);
  K.box("paint", ww, fw, 0.09, x, y1 - fw / 2, -0.13, fc); K.box("paint", ww, fw + 0.02, 0.09, x, y0 + fw / 2, -0.13, fc);
  const my = y0 + h * (0.5 + open * 0.4);
  K.box("paint", ww - 2 * fw, 0.07, 0.07, x, my, -0.14, fc);
  if (c.muntin) { K.box("paint", 0.035, y1 - my, 0.05, x, (my + y1) / 2, -0.16, fc); if (c.muntin > 1) K.box("paint", 0.035, my - y0, 0.05, x, (my + y0) / 2, -0.16, fc); }
  if (open) K.box("paint", ww - 2 * fw, 0.06, 0.06, x, y0 + h * 0.3, -0.155, fc);
  // sill
  K.box("stone", ww + 0.26, 0.1, 0.38, x, y0 - 0.05, -0.11, c.stoneC);
  // head
  if (c.lintel === "flat") { K.box("stone", ww + 0.34, 0.26, 0.1, x, y1 + 0.13, -0.02, c.stoneC); K.box("stone", 0.2, 0.32, 0.13, x, y1 + 0.15, -0.005, c.stoneC); }
  else if (c.lintel === "jack") { K.geo(c.bk, jackArch(ww + 0.12, ww + 0.5, 0.32, 0.1), x, y1, -0.02, c.archC); K.box("stone", 0.2, 0.36, 0.14, x, y1 + 0.17, -0.0, c.stoneC); }
  else if (c.lintel === "seg") { K.geo(c.bk, GC(`seg${ww}`, () => { const r = ww * 0.95, R2 = r + 0.3, xo = ww / 2 + 0.18, a0 = Math.asin(Math.min(0.99, xo / R2)), s = new THREE.Shape();
      s.moveTo(-(ww / 2 + 0.06), 0); s.lineTo(ww / 2 + 0.06, 0); s.lineTo(xo, 0.2);
      for (let i = 0; i <= 10; i++) { const a = a0 - (2 * a0 * i) / 10; s.lineTo(R2 * Math.sin(a), 0.2 + R2 * (Math.cos(a) - Math.cos(a0))); }
      s.lineTo(-(ww / 2 + 0.06), 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); g.translate(0, 0, -0.05); return g; }), x, y1, -0.02, c.archC);
    K.box("stone", 0.18, 0.4, 0.13, x, y1 + 0.22, 0.0, c.stoneC); }
  else { // hood on brackets (cast-iron / brownstone)
    const hc = c.hoodC ?? c.stoneC;
    K.box("stone", ww + 0.3, 0.3, 0.1, x, y1 + 0.17, -0.02, c.stoneC);
    K.box("stone", ww + 0.56, 0.1, 0.3, x, y1 + 0.37, 0.07, hc); K.box("stone", ww + 0.48, 0.06, 0.22, x, y1 + 0.3, 0.05, hc);
    for (const s of [-1, 1]) K.box("stone", 0.1, 0.34, 0.2, x + s * (ww / 2 + 0.2), y1 + 0.16, 0.06, hc);
    if (c.ped) K.geo("stone", shapeGeo(`ped${ww}`, [[-(ww / 2 + 0.3), 0], [ww / 2 + 0.3, 0], [0, 0.32]], 0.24), x, y1 + 0.42, 0.07, hc);
  }
}
/** panelled door with transom in hole [x-dw/2,x+dw/2] x [y0, y1] */
function door(K, x, y0, y1, dw, c, { transom = 0.45, glassUpper = false } = {}) {
  const dc = c.doorC, dh = y1 - y0 - transom;
  K.box("paint", dw + 0.02, 0.6, 0.02, x, y1 - 0.3, -0.32, "#1c1814");   // reveal backing
  K.box("paint", dw - 0.12, dh - 0.06, 0.06, x, y0 + dh / 2, -0.24, dc);
  if (glassUpper) { K.box("glass", dw - 0.36, dh * 0.42, 0.03, x, y0 + dh * 0.7, -0.205, "#3a4a58"); K.box("paint", dw - 0.3, dh * 0.38, 0.04, x, y0 + dh * 0.25, -0.2, jit(c.R, dc, 0.1)); }
  else for (const sy of [0.28, 0.72]) for (const s of [-1, 1]) K.box("paint", (dw - 0.36) / 2, dh * 0.34, 0.03, x + s * (dw - 0.12) / 4, y0 + dh * sy, -0.2, jit(c.R, dc, 0.12));
  K.box("metal", 0.06, 0.06, 0.06, x + dw / 2 - 0.2, y0 + dh * 0.48, -0.18, "#d8b060");
  for (const s of [-1, 1]) K.box("paint", 0.07, y1 - y0, 0.1, x + s * (dw / 2 - 0.035), (y0 + y1) / 2, -0.1, c.trimC);
  if (transom > 0) { K.box("paint", dw, 0.08, 0.1, x, y1 - transom, -0.1, c.trimC); K.box(c.R() < 0.3 ? "lit" : "glass", dw - 0.1, transom - 0.08, 0.03, x, y1 - transom / 2 + 0.04, -0.2, "#3a4a5a"); K.box("paint", dw, 0.07, 0.1, x, y1 - 0.035, -0.1, c.trimC); }
  K.box("stone", dw + 0.1, 0.08, 0.42, x, y0 - 0.04, -0.12, c.stoneC);   // threshold
}
/** iron fire escape on facade, spanning x0..x1, platforms at floor levels ys (top of slab) */
function fireEscape(K, x0, x1, ys, c) {
  const ir = c.ironC, D = 1.05, W = x1 - x0, xm = (x0 + x1) / 2;
  ys.forEach((y, k) => {
    K.box("iron", W, 0.05, D, xm, y, D / 2 + 0.02, ir);
    for (let s = 0; s < 5; s++) K.box("iron", W, 0.03, 0.05, xm, y + 0.04, 0.12 + s * (D - 0.2) / 4, ir);
    for (const yy of [0.98, 0.5, 0.14]) { K.box("iron", W, 0.04, 0.04, xm, y + yy, D, ir); for (const s of [x0, x1]) K.box("iron", 0.04, 0.04, D, s, y + yy, D / 2, ir); }
    for (let xx = x0; xx <= x1 + 1e-3; xx += W / Math.round(W / 0.34)) K.box("iron", 0.025, 0.98, 0.025, xx, y + 0.49, D, ir);
    for (const s of [x0, x1]) { K.box("iron", 0.025, 0.98, 0.025, s, y + 0.49, D / 2, ir); K.beam("iron", new THREE.Vector3(s + (s === x0 ? 0.1 : -0.1), y - 0.55, 0.02), new THREE.Vector3(s + (s === x0 ? 0.1 : -0.1), y - 0.02, D * 0.85), 0.04, 0.04, ir); }
    // stair up to the next platform (alternating direction), drop ladder below the first
    const ny = ys[k + 1];
    if (ny !== undefined) { const dir = k % 2 ? -1 : 1, ax = xm - dir * (W / 2 - 0.35), bx = xm + dir * (W / 2 - 0.85);
      const a = new THREE.Vector3(ax, y + 0.05, D * 0.55), b = new THREE.Vector3(bx, ny + 0.05, D * 0.55);
      for (const dz of [-0.28, 0.28]) K.beam("iron", a.clone().setZ(D * 0.55 + dz), b.clone().setZ(D * 0.55 + dz), 0.04, 0.12, ir);
      const n = Math.round((ny - y) / 0.24); for (let i = 1; i < n; i++) { const p = a.clone().lerp(b, i / n); K.box("iron", 0.16, 0.025, 0.56, p.x, p.y, p.z, ir); }
      K.beam("iron", a.clone().add(new THREE.Vector3(0, 0.9, 0.3)), b.clone().add(new THREE.Vector3(0, 0.9, 0.3)), 0.03, 0.03, ir); }
    if (k === 0) { const lx = x1 - 0.45; for (const dx of [-0.2, 0.2]) K.box("iron", 0.04, 1.9, 0.04, lx + dx, y - 0.9, D - 0.1, ir); for (let i = 1; i < 7; i++) K.box("iron", 0.4, 0.03, 0.03, lx, y - i * 0.27, D - 0.1, ir); }
  });
}

// =====================================================================================================================
// ROW HOUSE (tenement). Built into a Kit in the current frame. Returns {w, H(top of parapet)}
function rowHouseInto(K, o = {}) {
  const R = rng(o.seed ?? 1);
  const w = o.w ?? 7.5, d = o.d ?? 9, floors = o.floors ?? (3 + Math.floor(R() * 2.6));
  const brick = o.brick ?? R.pick(["red", "red", "red", "brown", "brown", "buff", "paint"]);
  const gh = 3.5, fh = 2.75, H = gh + (floors - 1) * fh, par = 0.95;
  const ncol = Math.max(2, Math.min(4, Math.round(w / 2.3))), ww = Math.min(1.05, (w / ncol) * 0.52);
  const cols = []; for (let i = 0; i < ncol; i++) cols.push(-w / 2 + (i + 0.5) * w / ncol);
  const c = {
    R, lit: o.lit ?? 0.05, bk: "b_" + brick, bcol: white(R, 0.09), trimC: jit(R, R.pick(TRIM), 0.04), stoneC: jit(R, R.pick(STONEC), 0.05),
    cornC: jit(R, R.pick(CORN), 0.05), doorC: R.pick(DOORC), hoodC: null, ironC: new THREE.Color("#2a2b2e").multiplyScalar(1 + R.s(0.2)),
    lintel: o.lintel ?? R.pick(["flat", "flat", "jack", "jack", "seg", "hood"]), muntin: R.pick([0, 1, 1, 2]), ped: R() < 0.4,
  };
  if (R() < 0.3) c.hoodC = c.cornC;
  c.archC = brick === "paint" ? c.bcol : new THREE.Color(1, 1, 1).multiplyScalar(0.78 + R() * 0.12);
  const shop = o.shop ?? R() < 0.6, escFront = o.fireEscape ?? (floors >= 3 && R() < 0.42), corn = o.cornice ?? (R() < 0.68 ? "bracket" : "corbel");
  const upperRows = []; for (let k = 1; k < floors; k++) upperRows.push(gh + (k - 1) * fh + 0.75);
  const wh = 1.55;

  // ---------------- FRONT facade
  K.push(T(0, 0, d / 2));
  { const holes = [];
    for (const y0 of upperRows) for (const x of cols) holes.push([x - ww / 2, x + ww / 2, y0, y0 + wh]);
    let doorX = 0;
    if (shop) holes.push([-w / 2 + 0.35, w / 2 - 0.35, 0, gh - 0.05]);
    else { doorX = ncol % 2 ? 0 : cols[R() < 0.5 ? 0 : ncol - 1]; holes.push([doorX - 0.58, doorX + 0.58, 0.62, 3.25]);
      for (const x of cols) if (Math.abs(x - doorX) > 1.0) holes.push([x - ww / 2, x + ww / 2, 1.15, 1.15 + wh]); }
    wallWithHoles(K, c.bk, c.bcol, -w / 2, w / 2, 0, H + par, 0.3, holes);
    for (const y0 of upperRows) for (const x of cols) sash(K, x, y0, y0 + wh, ww, c);
    if (shop) shopFront(K, -w / 2 + 0.35, w / 2 - 0.35, gh, c, o);
    else {
      for (const x of cols) if (Math.abs(x - doorX) > 1.0) { sash(K, x, 1.15, 1.15 + wh, ww, c); K.box("iron", ww * 0.85, 0.32, 0.05, x, 0.3, 0.01, "#1d1d20"); }
      // granite base course, door surround + stoop with iron railings
      K.box("stoneW", w, 0.6, 0.06, 0, 0.3, 0.03, c.stoneC);
      door(K, doorX, 0.62, 3.25, 1.16, c);
      for (const s of [-1, 1]) K.box("stone", 0.22, 2.7, 0.14, doorX + s * 0.7, 0.62 + 1.35, 0.03, c.stoneC);
      K.box("stone", 1.8, 0.3, 0.16, doorX, 3.42, 0.04, c.stoneC); K.box("stone", 2.0, 0.1, 0.32, doorX, 3.62, 0.1, c.stoneC);
      K.box("stoneW", 1.7, 0.62, 0.85, doorX, 0.31, 0.43, c.stoneC);
      for (let i = 0; i < 2; i++) K.box("stoneW", 1.7, 0.41 - i * 0.2, 0.33, doorX, (0.41 - i * 0.2) / 2, 0.85 + 0.165 + i * 0.33, c.stoneC);
      for (const s of [-1, 1]) { const px = doorX + s * 0.8;
        K.box("iron", 0.05, 0.95, 0.05, px, 0.62 + 0.47, 0.82, c.ironC); K.box("iron", 0.05, 1.0, 0.05, px, 0.5, 1.48, c.ironC);
        K.beam("iron", new THREE.Vector3(px, 1.58, 0.82), new THREE.Vector3(px, 1.0, 1.48), 0.05, 0.05, c.ironC);
        K.beam("iron", new THREE.Vector3(px, 1.58, 0.06), new THREE.Vector3(px, 1.58, 0.82), 0.05, 0.05, c.ironC);
        for (const t of [0.33, 0.66]) K.box("iron", 0.025, 0.9, 0.025, px, 0.62 + 0.45 - t * 0.6, 0.82 + t * 0.66, c.ironC); }
      if (R() < 0.6) K.box("stone", w, 0.16, 0.1, 0, gh - 0.05, 0.04, c.stoneC);   // belt course
    }
    if (R() < 0.45) for (const y0 of upperRows) K.box("stone", w, 0.12, 0.08, 0, y0 - 0.16, 0.03, c.stoneC);   // sill courses
    cornice(K, w, H, par, corn, c);
    if (escFront) fireEscape(K, cols[0] - ww / 2 - 0.3, cols[Math.min(1, ncol - 1)] + ww / 2 + 0.3, upperRows.map((y) => y - 0.72), c);
    // downspout at the party wall
    if (R() < 0.7) { const sx = (R() < 0.5 ? -1 : 1) * (w / 2 - 0.12); K.cyl("iron", 0.06, 0.06, H + 0.3, 6, sx, (H + 0.3) / 2, 0.12, "#4a4a48"); K.box("iron", 0.2, 0.25, 0.24, sx, H + 0.25, 0.12, "#4a4a48"); }
  }
  K.pop();

  // ---------------- BACK facade (rear yards face the cross street): plain sashes, door, corbel cornice, fire escape
  K.push(RY(PI).multiply(T(0, 0, d / 2)));
  { const holes = [], bdoor = cols[R() < 0.5 ? 0 : ncol - 1];
    for (const y0 of upperRows) for (const x of cols) holes.push([x - ww / 2, x + ww / 2, y0, y0 + wh]);
    holes.push([bdoor - 0.5, bdoor + 0.5, 0.25, 2.65]);
    for (const x of cols) if (x !== bdoor) holes.push([x - ww / 2, x + ww / 2, 1.0, 1.0 + wh]);
    wallWithHoles(K, c.bk, c.bcol, -w / 2, w / 2, 0, H + par, 0.3, holes);
    const cb = { ...c, lintel: c.lintel === "hood" ? "flat" : c.lintel };
    for (const y0 of upperRows) for (const x of cols) sash(K, x, y0, y0 + wh, ww, cb);
    for (const x of cols) if (x !== bdoor) sash(K, x, 1.0, 1.0 + wh, ww, cb);
    door(K, bdoor, 0.25, 2.65, 1.0, cb, { transom: 0.3 }); K.box("stoneW", 1.3, 0.25, 0.5, bdoor, 0.125, 0.25, c.stoneC);
    cornice(K, w, H, par, "corbel", c);
    if (floors >= 3 && R() < 0.7) fireEscape(K, -w / 2 + 0.4, w / 2 - 0.4, upperRows.map((y) => y - 0.72), c);
  }
  K.pop();

  // ---------------- side walls, roof, parapet coping, chimneys, skylight, bulkhead
  for (const s of [-1, 1]) K.box(c.bk, 0.3, H + par, d - 0.6, s * (w / 2 - 0.15), (H + par) / 2, 0, c.bcol);
  K.box("tar", w - 0.6, 0.2, d - 0.6, 0, H + 0.1, 0, white(R, 0.1));
  for (const s of [-1, 1]) { K.box("stone", w, 0.08, 0.38, 0, H + par + 0.04, s * (d / 2 - 0.15), c.stoneC); K.box("stone", 0.36, 0.08, d - 0.7, s * (w / 2 - 0.15), H + par + 0.04, 0, c.stoneC); }
  const nCh = 1 + (R() < 0.5 ? 1 : 0);
  for (let i = 0; i < nCh; i++) { const s = i ? -1 : (R() < 0.5 ? -1 : 1), cz = R.r(-d / 2 + 1.2, d / 2 - 1.2), ch = 1.2 + R() * 1.3, cw = 0.6 + R() * 0.5;
    K.box(c.bk, 0.85, ch, cw, s * (w / 2 - 0.45), H + par + ch / 2 - 0.1, cz, c.bcol); K.box("stone", 1.0, 0.12, cw + 0.15, s * (w / 2 - 0.45), H + par + ch - 0.04, cz, c.stoneC);
    const np = 1 + Math.floor(R() * 3); for (let p = 0; p < np; p++) K.cyl("paint", 0.1, 0.13, 0.42, 8, s * (w / 2 - 0.45) + (p - (np - 1) / 2) * 0.24, H + par + ch + 0.2, cz, jit(R, "#b0603c", 0.1)); }
  if (R() < 0.55) { const sx = R.r(-w / 2 + 1.5, w / 2 - 1.5), sz = R.r(-1.5, 1.5);
    K.box("paint", 1.3, 0.35, 1.0, sx, H + 0.38, sz, c.cornC);
    for (const s of [-1, 1]) K.box("glass", 1.3, 0.04, 0.62, sx, H + 0.72, sz + s * 0.26, "#8fa0a8", s * 0.55, 0, 0); K.box("paint", 1.34, 0.06, 0.06, sx, H + 0.86, sz, c.cornC); }
  if (R() < 0.4) { const bx = R.r(-w / 2 + 1.2, w / 2 - 1.2), bz = -d / 2 + 1.6; K.box("paint", 1.0, 1.4, 1.4, bx, H + 0.9, bz, jit(R, "#6a6458", 0.1)); K.box("tar", 1.15, 0.1, 1.55, bx, H + 1.65, bz); K.box("paint", 0.7, 1.1, 0.04, bx, H + 0.75, bz + 0.71, c.doorC); }
  return { w, H: H + par, floors };
}
function shopFront(K, a, b, gh, c, o) {
  const R = c.R, sc = jit(R, R.pick(SHOPC), 0.05), sh = gh - 0.7, mid = (a + b) / 2, W = b - a, lit = R() < 0.25;
  const dw = 1.05, dx = W > 5.5 && R() < 0.5 ? mid : (R() < 0.5 ? a + 0.4 + dw / 2 : b - 0.4 - dw / 2);
  K.box("paint", W, gh, 0.02, mid, gh / 2, -0.34, "#2a231e");                                     // dark interior
  for (const s of [a + 0.16, b - 0.16]) { K.box("paint", 0.32, sh + 0.05, 0.16, s, (sh + 0.05) / 2, 0.0, sc); K.box("paint", 0.42, 0.16, 0.24, s, sh - 0.05, 0.02, jit(R, sc, 0.15)); K.box("stone", 0.4, 0.14, 0.22, s, 0.07, 0.02, c.stoneC); }
  // display windows (left/right of the door)
  const spans = [[a + 0.32, dx - dw / 2 - 0.04], [dx + dw / 2 + 0.04, b - 0.32]].filter(([p, q]) => q - p > 0.3);
  for (const [p, q] of spans) { const L = q - p, m = (p + q) / 2;
    K.box("paint", L, 0.55, 0.12, m, 0.275, -0.1, jit(R, sc, 0.1)); K.box("paint", L - 0.2, 0.32, 0.03, m, 0.275, -0.03, jit(R, sc, 0.2));
    K.box(lit ? "lit" : "glass", L, sh - 0.55 - 0.55, 0.03, m, (0.55 + sh - 0.55) / 2, -0.19, lit ? null : "#3a4a56");
    K.box("paint", L, 0.08, 0.14, m, 0.58, -0.1, sc); K.box("paint", L, 0.08, 0.1, m, sh - 0.55, -0.12, sc);
    const nm = Math.max(1, Math.round(L / 1.2)); for (let i = 1; i < nm; i++) K.box("paint", 0.06, sh - 0.6, 0.1, p + (i * L) / nm, sh / 2, -0.14, sc);
    // goods on display shelves (little coloured blocks behind the glass)
    if (!lit) for (let i = 0; i < Math.floor(L / 0.35); i++) if (R() < 0.7) K.box("paint", 0.22, 0.12 + R() * 0.25, 0.04, p + 0.2 + i * 0.35, 0.62 + 0.1, -0.205, new THREE.Color().setHSL(R(), 0.4, 0.45)); }
  // transom band
  K.box(lit ? "lit" : "glass", W - 0.64, 0.42, 0.03, mid, sh - 0.27, -0.19, lit ? null : "#4a5a66");
  for (let x = a + 0.32; x < b - 0.3; x += 0.42) K.box("paint", 0.04, 0.42, 0.06, x, sh - 0.27, -0.15, sc);
  K.box("paint", W - 0.64, 0.08, 0.12, mid, sh - 0.03, -0.11, sc);
  door(K, dx, 0, sh - 0.55, dw, { ...c, doorC: sc }, { transom: 0, glassUpper: true });
  // fascia sign board + cornice
  const sy0 = sh + 0.04, sy1 = gh - 0.12, si = o.sign ?? Math.floor(R() * SHOP_SIGNS.length);
  K.box("paint", W + 0.1, sy1 - sy0 + 0.12, 0.12, mid, (sy0 + sy1) / 2, 0.0, sc);
  K.box("sign", W - 0.3, sy1 - sy0 - 0.06, 0.02, mid, (sy0 + sy1) / 2, 0.065, null, 0, 0, 0, signRect(si));
  K.box("paint", W + 0.5, 0.12, 0.38, mid, gh - 0.02, 0.12, jit(R, c.cornC, 0.05)); K.box("paint", W + 0.3, 0.08, 0.24, mid, gh - 0.11, 0.07, jit(R, c.cornC, 0.05));
  // striped awning (rolled out) on iron arms
  if (R() < (o.awning ?? 0.65)) {
    const band = Math.floor(R() * 4), out = 1.5 + R() * 0.3, drop = 0.75, L = Math.hypot(out, drop), ang = Math.atan2(drop, out), aw = W - 0.15;
    const uvr = [0, (3 - band) / 4 + 0.01, 1, (4 - band) / 4 - 0.01];
    K.box("awn", aw, 0.03, L, mid, sh - 0.05 - drop / 2, out / 2 + 0.06, null, ang, 0, 0, uvr);
    K.box("awn", aw, 0.3, 0.025, mid, sh - 0.05 - drop - 0.14, out + 0.06, null, 0, 0, 0, uvr);
    for (const s of [-1, 1]) K.beam("iron", new THREE.Vector3(mid + s * (aw / 2 - 0.1), sh - 0.6, 0.02), new THREE.Vector3(mid + s * (aw / 2 - 0.1), sh - 0.05 - drop, out), 0.03, 0.03, "#2a2a2c");
    K.box("iron", aw, 0.08, 0.08, mid, sh - 0.02, 0.08, "#2a2a2c");
  }
}
function cornice(K, w, H, par, type, c) {
  const R = c.R;
  if (type === "bracket") {
    const cc = c.cornC;
    K.box("paint", w, 0.6, 0.1, 0, H + 0.32, 0.05, cc); K.box("paint", w, 0.08, 0.2, 0, H + 0.04, 0.08, jit(R, cc, 0.1));
    const nb = Math.max(3, Math.round(w / 0.85)); for (let i = 0; i <= nb; i++) { const x = -w / 2 + 0.12 + (i * (w - 0.24)) / nb; K.box("paint", 0.16, 0.55, 0.42, x, H + 0.35, 0.2, cc); K.box("paint", 0.16, 0.12, 0.2, x, H + 0.08, 0.14, cc); }
    if (R() < 0.6) for (let x = -w / 2 + 0.25; x < w / 2 - 0.2; x += 0.22) K.box("paint", 0.1, 0.1, 0.1, x, H + 0.6, 0.14, cc);   // dentils
    K.box("paint", w, 0.18, 0.62, 0, H + 0.74, 0.3, cc); K.box("paint", w, 0.07, 0.5, 0, H + 0.865, 0.24, jit(R, cc, 0.1));
  } else {   // corbelled brick
    for (let i = 0; i < 3; i++) K.box(c.bk, w, 0.11, 0.06 + i * 0.07, 0, H + 0.1 + i * 0.11, (0.06 + i * 0.07) / 2, c.bcol);
    for (let x = -w / 2 + 0.2; x < w / 2 - 0.1; x += 0.36) K.box(c.bk, 0.16, 0.22, 0.22, x, H + 0.5, 0.11, c.bcol);
    K.box(c.bk, w, 0.11, 0.27, 0, H + 0.67, 0.135, c.bcol); K.box("stone", w, 0.1, 0.36, 0, H + par + 0.0, 0.06, c.stoneC);
  }
}

/** one tenement as its own Group (merged). opts: w, d, floors, brick ('red'|'brown'|'buff'|'paint'), shop, sign, seed, lit */
export function rowHouse(opts = {}) {
  const g = new THREE.Group(); g.name = "rowHouse"; const K = new Kit(); const info = rowHouseInto(K, opts); K.build(g); g.userData = info; return g;
}

/** a whole block row along X, merged (≈ 15 draw calls for the row). Adds to `world` and returns the group.
 *  opts: z (row centre), facing (+1 front faces +Z, -1 faces -Z), x0, x1 (world), gaps [[xa,xb],...] world, d depth, seed,
 *  minW/maxW house widths, lit (fraction of lit windows), shop (probability),
 *  floors: optional (worldX) => storeys (3..5) or undefined (random) - e.g. keep camera sight lines clear */
export function houseRow(world, { x0 = -110, x1 = 110, z = 0, facing = 1, gaps = [], d = 9, seed = 1, minW = 6.2, maxW = 9.0, lit = 0.05, shop = 0.6, endSigns = true, floors } = {}) {
  const g = new THREE.Group(); g.name = "houseRow"; g.position.set(0, 0, z); g.rotation.y = facing > 0 ? 0 : PI;
  const K = new Kit(), R = rng(seed);
  // free segments in world x, then convert to row-local x (row-local x = facing * world x)
  let segs = [[x0, x1]];
  for (const [a, b] of gaps) segs = segs.flatMap(([s, e]) => (b <= s || a >= e) ? [[s, e]] : [[s, a], [b, e]].filter(([p, q]) => q - p > 0.5));
  const houses = [];
  for (const [s, e] of segs) {
    const L = e - s; if (L < minW * 0.7) continue;
    const n = Math.max(1, Math.round(L / ((minW + maxW) / 2))), ws = []; for (let i = 0; i < n; i++) ws.push(minW + R() * (maxW - minW));
    const sum = ws.reduce((p, q) => p + q, 0); let x = s;
    const hs = [];
    for (let i = 0; i < n; i++) { const w = (ws[i] * L) / sum, xc = x + w / 2; x += w;
      const lx = facing > 0 ? xc : -xc;
      K.push(T(lx, 0, 0)); const info = rowHouseInto(K, { w: w - 0.002, d, seed: seed * 1000 + houses.length * 7 + 3, lit, shop: R() < shop, floors: floors?.(xc) }); K.pop();
      hs.push({ lx, w, ...info }); houses.push(hs[hs.length - 1]); }
    // painted ghost sign on an exposed end wall
    if (endSigns) for (const [hh, side] of [[hs[0], -1], [hs[hs.length - 1], 1]]) { if (R() < 0.6 && hh.H > 9) {
      const sx = hh.lx + side * facing * (hh.w / 2 + 0.002), si = 24 + [4, 6, 7][Math.floor(R() * 3)];
      K.box("sign", 0.01, 1.4, Math.min(d - 1.5, 7.5), sx, hh.H - 2.2, 0, new THREE.Color(0.85, 0.85, 0.85), 0, 0, 0, signRect(R() < 0.5 ? si : Math.floor(R() * 24))); } }
  }
  K.build(g); g.userData.houses = houses; world?.add(g);
  return g;
}

// =====================================================================================================================
// WOODEN WAREHOUSE / FREIGHT SHED (gable roof, plank walls, sliding loading doors on a dock). Long axis X, doors on +Z.
export function warehouse({ w = 30, d = 14, h = 6.5, pitch = 24, seed = 3, sign = "WHARF STORAGE CO.", wood = "#b9a58a", trim = "#e8dfc8", roof = "shingle", dock = true, doors } = {}) {
  const g = new THREE.Group(); g.name = "warehouse"; const K = new Kit(), R = rng(seed);
  const wc = jit(R, wood, 0.04), tc = new THREE.Color(trim), pr = (pitch * PI) / 180, rise = (d / 2) * Math.tan(pr), dk = dock ? 1.1 : 0;
  // stone foundation + dock
  const fz = dock ? 0.7 : 0.3; K.box("ashlar", w + 0.3, fz, d + 0.3, 0, fz / 2, 0, "#cfc6b4");
  if (dock) { K.box("wood", w, 0.18, 2.2, 0, dk, d / 2 + 1.1, jit(R, "#9a8466", 0.05)); for (let x = -w / 2 + 0.3; x < w / 2; x += 2.0) for (const zz of [d / 2 + 0.3, d / 2 + 2.0]) K.box("wood", 0.25, dk, 0.25, x, dk / 2, zz, "#6a5640");
    K.box("wood", w, 0.25, 0.12, 0, dk - 0.2, d / 2 + 2.22, "#7a6650"); for (let i = 0; i < 4; i++) K.box("stoneW", 2.2, 0.27 * (i + 1), 0.4, w / 2 - 1.5, 0.135 * (i + 1), d / 2 + 2.4 + (3 - i) * 0.4, "#c9c0ae"); }
  // walls (front with loading doors, back with windows), gables with windows
  const nd = doors ?? Math.max(1, Math.floor(w / 7)), dW = 3.0, dH = 3.6, dy = dk;
  const front = []; for (let i = 0; i < nd; i++) front.push(-w / 2 + ((i + 0.5) * w) / nd);
  const c = { R, lit: 0.0, trimC: tc, stoneC: new THREE.Color("#d8d0c0"), cornC: tc, doorC: "#5a3a2a", lintel: "flat", muntin: 2, bk: "wood", archC: wc };
  for (const [side, ops] of [[0, front], [PI, null]]) {
    K.push(RY(side).multiply(T(0, 0, d / 2)));
    const holes = [], wins = [];
    if (ops) for (const x of ops) holes.push([x - dW / 2, x + dW / 2, dy, dy + dH]);
    else for (let x = -w / 2 + 2.5; x < w / 2 - 1.5; x += 4.2) { holes.push([x - 0.5, x + 0.5, 2.4, 3.8]); wins.push(x); }
    wallWithHoles(K, "wood", wc, -w / 2, w / 2, fz, h, 0.2, holes);
    for (const x of wins) sash(K, x, 2.4, 3.8, 1.0, c);
    if (ops) for (const x of ops) {   // sliding plank door, Z-braced, on a rail; one left half-open
      const open = R() < 0.35 ? 1.2 : 0;
      K.box("paint", dW, dH, 0.02, x, dy + dH / 2, -0.18, "#1e1a16");
      K.box("woodT", dW, dH, 0.08, x + open, dy + dH / 2, 0.1, jit(R, "#8a6a4a", 0.08));
      for (const yy of [0.3, dH / 2, dH - 0.3]) K.box("woodT", dW - 0.1, 0.2, 0.05, x + open, dy + yy, 0.16, jit(R, "#7a5a3a", 0.08));
      K.beam("woodT", new THREE.Vector3(x + open - dW / 2 + 0.2, dy + 0.4, 0.16), new THREE.Vector3(x + open + dW / 2 - 0.2, dy + dH / 2 - 0.1, 0.16), 0.18, 0.05, jit(R, "#7a5a3a", 0.08));
      K.beam("woodT", new THREE.Vector3(x + open - dW / 2 + 0.2, dy + dH / 2 + 0.1, 0.16), new THREE.Vector3(x + open + dW / 2 - 0.2, dy + dH - 0.4, 0.16), 0.18, 0.05, jit(R, "#7a5a3a", 0.08));
      K.box("iron", dW * 2 + 0.2, 0.1, 0.1, x + dW / 2, dy + dH + 0.1, 0.12, "#2a2a2c");
      K.box("paint", dW + 0.3, 0.14, 0.12, x, dy + dH + 0.3, 0.06, tc);
    }
    for (const s of [-1, 1]) K.box("paint", 0.2, h - fz, 0.24, s * (w / 2 - 0.1), (h + fz) / 2, 0.02, tc);   // corner boards
    K.box("paint", w, 0.25, 0.2, 0, h - 0.12, 0.02, tc);
    K.pop();
  }
  for (const s of [-1, 1]) {   // gable ends (side walls + triangle) with a hay door and a hoist beam
    K.push(RY(s * PI / 2).multiply(T(0, 0, w / 2)));
    wallWithHoles(K, "wood", wc, -d / 2, d / 2, fz, h, 0.2, [[-0.6, 0.6, h + 0.2, h + 1.8], [-d / 4 - 0.5, -d / 4 + 0.5, 2.4, 3.8], [d / 4 - 0.5, d / 4 + 0.5, 2.4, 3.8]]);
    K.geo("wood", shapeGeo(`gab${d},${rise}`, [[-d / 2, 0], [d / 2, 0], [0, rise]], 0.2), 0, h, -0.1, wc);
    for (const x of [-d / 4, d / 4]) sash(K, x, 2.4, 3.8, 1.0, c);
    K.box("woodT", 1.2, 1.6, 0.06, 0, h + 1.0, -0.12, "#6a4a32"); K.box("paint", 1.4, 0.1, 0.12, 0, h + 1.85, 0.0, tc);
    if (s > 0) K.box("woodT", 0.2, 0.2, 1.4, 0, h + 2.25, 0.6, "#5a4030");
    for (const side of [-1, 1]) K.beam("paint", new THREE.Vector3(side * (d / 2 + 0.55), h - 0.25, 0.12), new THREE.Vector3(0, h + rise + 0.12, 0.12), 0.32, 0.12, tc);   // barge boards
    if (sign && s > 0) K.box("sign", Math.min(d * 0.7, 9), 0.8, 0.02, 0, h - 0.9, 0.04, null, 0, 0, 0, signRect(SPECIAL[sign] ?? 26));
    K.pop();
  }
  // roof: two sloped decks with overhang, ridge cap, ridge vent cupola
  const run = d / 2 + 0.6, sl = run / Math.cos(pr), rk = roof === "tar" ? "tar" : "shingle";
  for (const s of [-1, 1]) { const cz = s * (run / 2), cy = h + rise - (run / 2) * Math.tan(pr) + 0.12;
    K.box(rk, w + 1.0, 0.14, sl, 0, cy, cz, white(R, 0.06), s * pr, 0, 0);
    K.box("paint", w + 1.0, 0.22, 0.08, 0, cy - (run / 2) * Math.tan(pr) - 0.05, s * (run + 0.02), tc); }
  K.box("paint", w + 1.0, 0.16, 0.5, 0, h + rise + 0.18, 0, "#4a4a48");
  { const cw = Math.min(4, w * 0.15); K.box("wood", cw, 1.0, 1.6, 0, h + rise + 0.6, 0, wc); for (let x = -cw / 2 + 0.25; x < cw / 2; x += 0.3) for (const s of [-1, 1]) K.box("paint", 0.05, 0.7, 0.06, x, h + rise + 0.6, s * 0.81, tc);
    for (const s of [-1, 1]) K.box(rk, cw + 0.4, 0.08, 1.3, 0, h + rise + 1.3, s * 0.5, null, s * 0.6, 0, 0); }
  // long sign board on the front eave wall
  if (sign) K.box("sign", Math.min(w * 0.6, 16), 1.0, 0.02, 0, h - 0.8, d / 2 + 0.06, null, 0, 0, 0, signRect(SPECIAL[sign] ?? 26));
  K.build(g); return g;
}
/** small freight/storage shed - a warehouse without the dock */
export function shed({ w = 16, d = 10, h = 5.2, seed = 4, sign = "FREIGHT SHED", wood = "#a89272", roof = "shingle" } = {}) {
  return warehouse({ w, d, h, seed, sign, wood, roof, dock: false, pitch: 28, doors: Math.max(1, Math.floor(w / 8)) });
}

// =====================================================================================================================
// ENGINE HOUSE: 3 storeys of red brick, two arched apparatus doors, signboard, bracketed cornice, hose tower (+Z front)
export function firehouse({ w = 13, d = 11, floors = 3, name = "ENGINE 31", seed = 31, tower = true } = {}) {
  const g = new THREE.Group(); g.name = "firehouse"; const K = new Kit(), R = rng(seed);
  const gh = 6.0, fh = 3.0, H = gh + (floors - 1) * fh, par = 1.0;
  const c = { R, lit: 0.1, bk: "b_fire", bcol: white(R, 0.03), trimC: new THREE.Color("#efe8d8"), stoneC: new THREE.Color("#ded3bd"), cornC: new THREE.Color("#3a3f3a"), doorC: "#a8261e", ironC: new THREE.Color("#262628"), lintel: "hood", muntin: 2, ped: true, archC: new THREE.Color(0.8, 0.8, 0.8) };
  const ri = 1.75, dxs = [-w / 4, w / 4], dy = 3.0;    // arch spring height
  const upper = []; for (let k = 1; k < floors; k++) upper.push(gh + (k - 1) * fh + 0.8);
  const cols = [-w / 2 + w / 8, -w / 8 * 1.0, w / 8, w / 2 - w / 8];
  K.push(T(0, 0, d / 2));
  { const holes = []; for (const x of dxs) holes.push([x - ri - 0.32, x + ri + 0.32, 0, dy + ri + 0.4]);
    for (const y0 of upper) for (const x of cols) holes.push([x - 0.5, x + 0.5, y0, y0 + 1.7]);
    wallWithHoles(K, c.bk, c.bcol, -w / 2, w / 2, 0, H + par, 0.35, holes);
    for (const x of dxs) {
      K.geo(c.bk, archSpandrel(ri + 0.32, 0.08, 0.35), x, dy, -0.175, c.bcol);
      K.box(c.bk, 0.32, dy, 0.35, x - ri - 0.16, dy / 2, -0.175, c.bcol); K.box(c.bk, 0.32, dy, 0.35, x + ri + 0.16, dy / 2, -0.175, c.bcol);
      K.geo("stone", archRing(ri, ri + 0.34, 0.22), x, dy, 0.03, c.stoneC); K.box("stone", 0.4, 0.5, 0.26, x, dy + ri + 0.15, 0.05, c.stoneC);
      for (const s of [-1, 1]) { K.box("stone", 0.5, 0.3, 0.3, x + s * (ri + 0.1), dy - 0.1, 0.03, c.stoneC); K.box("stoneW", 0.4, dy - 0.25, 0.12, x + s * (ri + 0.12), (dy - 0.25) / 2, 0.02, c.stoneC); }
      K.geo("glass", halfDisc(ri - 0.02), x, dy, -0.25, "#3a4a58"); for (let i = 1; i < 6; i++) { const a = (i / 6) * PI; K.box("paint", 0.05, ri, 0.05, x + Math.cos(a) * ri / 2, dy + Math.sin(a) * ri / 2, -0.22, c.trimC, 0, 0, a - PI / 2); }
      // two-leaf red doors with glazed upper panels
      for (const s of [-1, 1]) { const lx = x + s * ri / 2;
        K.box("paint", ri - 0.04, dy, 0.08, lx, dy / 2, -0.26, c.doorC);
        K.box("glass", ri - 0.4, dy * 0.32, 0.03, lx, dy * 0.72, -0.21, "#3a4a58");
        for (let k = 0; k < 3; k++) K.box("paint", 0.04, dy * 0.32, 0.04, lx - (ri - 0.4) / 2 + ((k + 1) * (ri - 0.4)) / 4, dy * 0.72, -0.19, "#f2e8d0");
        for (const yy of [0.22, 0.48]) K.box("paint", ri - 0.4, dy * 0.2, 0.03, lx, dy * yy, -0.21, "#8a1c16");
        K.box("metal", 0.08, 0.35, 0.06, x + s * 0.12, dy * 0.48, -0.2, "#d8b060"); }
      K.box("stone", 2 * ri + 0.6, 0.12, 0.6, x, 0.06, 0.1, c.stoneC);
    }
    // central pier with a lamp, sign band, upper windows with pedimented hoods
    K.box("stone", w, 0.9, 0.16, 0, gh - 0.35, 0.06, c.stoneC); K.box("stone", w + 0.2, 0.14, 0.34, 0, gh + 0.15, 0.14, c.stoneC);
    K.box("sign", w * 0.58, 0.66, 0.02, 0, gh - 0.35, 0.15, null, 0, 0, 0, signRect(24));
    for (const y0 of upper) for (const x of cols) sash(K, x, y0, y0 + 1.7, 1.0, c);
    cornice(K, w, H, par, "bracket", c);
    K.cyl("metal", 0.08, 0.08, 0.6, 8, 0, 3.6, 0.35, "#2a2a2a"); K.box("lit", 0.32, 0.45, 0.32, 0, 4.0, 0.45, null);   // lamp on the pier
    K.box("paint", 0.9, 0.4, 0.08, 0, dy + ri + 0.2 - 0.2, 0.08, "#2a2a2a"); K.box("sign", 2.2, 0.45, 0.02, 0, H + par + 0.4, 0.25, null, 0, 0, 0, signRect(24));
    K.box("stone", 2.6, 0.7, 0.3, 0, H + par + 0.4, 0.08, c.stoneC);  // name plaque gable
  }
  K.pop();
  for (const [a, dist, len] of [[PI, d / 2, w], [PI / 2, w / 2, d], [-PI / 2, w / 2, d]]) {
    K.push(RY(a).multiply(T(0, 0, dist)));
    const holes = []; const n = Math.max(2, Math.round(len / 3)); const xs = []; for (let i = 0; i < n; i++) xs.push(-len / 2 + (i + 0.5) * len / n);
    for (const y0 of [1.6, ...upper]) for (const x of xs) holes.push([x - 0.45, x + 0.45, y0, y0 + 1.6]);
    wallWithHoles(K, c.bk, c.bcol, -len / 2 + (a === PI ? 0 : 0.35), len / 2 - (a === PI ? 0 : 0.35), 0, H + par, 0.35, holes);
    for (const y0 of [1.6, ...upper]) for (const x of xs) sash(K, x, y0, y0 + 1.6, 0.9, { ...c, lintel: "jack" });
    cornice(K, len - (a === PI ? 0 : 0.7), H, par, "corbel", c);
    K.pop();
  }
  K.box("tar", w - 0.6, 0.2, d - 0.6, 0, H + 0.1, 0);
  // hose-drying tower at the back corner with louvres, pyramid roof and a bell
  if (tower) { const tx = w / 2 - 1.7, tz = -d / 2 + 1.7, tw = 3.2, th = H + 6.5;
    for (const a of [0, PI / 2, PI, -PI / 2]) { K.push(T(tx, 0, tz).multiply(RY(a)).multiply(T(0, 0, tw / 2)));
      wallWithHoles(K, c.bk, c.bcol, -tw / 2, tw / 2, H, th, 0.3, [[-0.6, 0.6, th - 2.6, th - 0.6]]);
      for (let k = 0; k < 6; k++) K.box("paint", 1.2, 0.08, 0.3, 0, th - 2.4 + k * 0.32, -0.15, "#e8e0cc", -0.5, 0, 0);
      K.box("stone", 1.5, 0.12, 0.3, 0, th - 2.65, 0.0, c.stoneC);
      K.box("stone", tw + 0.3, 0.3, 0.3, 0, th + 0.1, 0.0, c.stoneC);
      K.pop(); }
    K.geo("shingle", GC("pyr", () => { const p = new THREE.ConeGeometry(1, 1, 4, 1); p.rotateY(PI / 4); return p; }), tx, th + 1.45, tz, "#cfd4d8", 0, 0, 0, 2.6, 2.4, 2.6);
    K.cyl("metal", 0.05, 0.05, 1.2, 6, tx, th + 3.0, tz, "#c8a050"); K.geo("metal", GC("ball", () => new THREE.SphereGeometry(0.16, 10, 8)), tx, th + 3.6, tz, "#d8b060"); }
  K.build(g); return g;
}

// =====================================================================================================================
// COURTHOUSE: podium + steps, hexastyle portico of fluted Doric columns, entablature with inscription, pediment,
// pilastered body with tall pedimented windows, hipped roof and a small domed cupola. Front +Z.
export function courthouse({ w = 22, d = 14, seed = 7, cupola = true } = {}) {
  const g = new THREE.Group(); g.name = "courthouse"; const K = new Kit(), R = rng(seed);
  const st = new THREE.Color("#e6dfcf"), st2 = new THREE.Color("#d6cdb8"), dark = new THREE.Color("#c4baa4");
  const pod = 1.4, colH = 7.6, ent = 1.5, bodyD = d - 4.6, bz = -d / 2 + bodyD / 2, porchZ = bz + bodyD / 2, nC = 6, cs = 3.3, cr = 0.5;
  const top = pod + colH + ent;
  // podium (ashlar) + front steps with cheek blocks
  K.box("ashlar", w, pod, d, 0, pod / 2, 0, st2); K.box("stone", w + 0.3, 0.16, d + 0.3, 0, pod + 0.02, 0, st);
  K.box("stone", w + 0.4, 0.3, d + 0.4, 0, 0.15, 0, dark);
  const ns = 5, rs = pod / ns, tr = 0.42, sw = cs * (nC - 1) + 1.6;
  for (let i = 0; i < ns; i++) K.box("stone", sw, rs * (i + 1), tr + 0.002, 0, (rs * (i + 1)) / 2, d / 2 + (ns - i - 0.5) * tr, i % 2 ? st : st2);
  for (const s of [-1, 1]) { K.box("ashlar", 1.0, pod + 0.4, ns * tr + 0.2, s * (sw / 2 + 0.5), (pod + 0.4) / 2, d / 2 + (ns * tr) / 2, st2); K.box("stone", 1.2, 0.18, ns * tr + 0.4, s * (sw / 2 + 0.5), pod + 0.48, d / 2 + (ns * tr) / 2, st);
    K.cyl("metal", 0.07, 0.07, 1.6, 8, s * (sw / 2 + 0.5), pod + 1.35, d / 2 + ns * tr - 0.2, "#2a2a2a"); K.geo("lit", GC("lglobe", () => new THREE.SphereGeometry(0.28, 12, 10)), s * (sw / 2 + 0.5), pod + 2.35, d / 2 + ns * tr - 0.2); }
  // body with pilasters and tall windows, rusticated base course
  const bw = w - 1.0;
  K.push(T(0, 0, bz + bodyD / 2));
  { const holes = [], wx = []; const nb = 5; for (let i = 0; i < nb; i++) wx.push(-bw / 2 + ((i + 0.5) * bw) / nb);
    for (const x of wx) holes.push(Math.abs(x) < 1 ? [x - 0.9, x + 0.9, pod, pod + 4.2] : [x - 0.65, x + 0.65, pod + 1.0, pod + 4.0]);
    for (const x of wx) if (Math.abs(x) > 1) holes.push([x - 0.55, x + 0.55, pod + 5.0, pod + 6.6]);
    wallWithHoles(K, "ashlar", st2, -bw / 2, bw / 2, pod, top, 0.4, holes);
    const c = { R, lit: 0.0, trimC: new THREE.Color("#3a3f3a"), stoneC: st, cornC: st, lintel: "hood", muntin: 2, ped: true };
    for (const x of wx) { if (Math.abs(x) < 1) { door(K, x, pod, pod + 4.2, 1.8, { ...c, doorC: "#4a3020", R }, { transom: 1.0 }); K.box("stone", 2.4, 0.4, 0.2, x, pod + 4.45, 0.05, st); }
      else { sash(K, x, pod + 1.0, pod + 4.0, 1.3, c); sash(K, x, pod + 5.0, pod + 6.6, 1.1, { ...c, lintel: "flat" }); } }
    for (let i = 0; i <= 5; i++) { const x = -bw / 2 + (i * bw) / 5; K.box("stone", 0.6, top - pod - 0.6, 0.16, x, (top + pod - 0.6) / 2, 0.06, st); }
  }
  K.pop();
  for (const [a, dist, len] of [[PI, -bz + bodyD / 2, bw], [PI / 2, bw / 2, bodyD], [-PI / 2, bw / 2, bodyD]]) {
    K.push(T(0, 0, bz).multiply(RY(a)).multiply(T(0, 0, a === PI ? bodyD / 2 : bw / 2)));
    const holes = [], n = Math.max(2, Math.round(len / 3.6)); const xs = []; for (let i = 0; i < n; i++) xs.push(-len / 2 + (i + 0.5) * len / n);
    for (const x of xs) holes.push([x - 0.6, x + 0.6, pod + 1.0, pod + 4.0], [x - 0.5, x + 0.5, pod + 5.0, pod + 6.6]);
    wallWithHoles(K, "ashlar", st2, -len / 2 + (a === PI ? 0 : 0.4), len / 2 - (a === PI ? 0 : 0.4), pod, top, 0.4, holes);
    for (const x of xs) { sash(K, x, pod + 1.0, pod + 4.0, 1.2, { R, lit: 0, trimC: new THREE.Color("#3a3f3a"), stoneC: st, cornC: st, lintel: "flat", muntin: 2 }); sash(K, x, pod + 5.0, pod + 6.6, 1.0, { R, lit: 0, trimC: new THREE.Color("#3a3f3a"), stoneC: st, cornC: st, lintel: "flat", muntin: 2 }); }
    K.pop();
  }
  // portico: columns (base, fluted shaft, echinus + abacus)
  const pz = porchZ + 2.3, sh = flutedShaft(cr, colH - 0.9, 20);
  for (let i = 0; i < nC; i++) { const x = (i - (nC - 1) / 2) * cs;
    K.box("stone", 1.3, 0.22, 1.3, x, pod + 0.11, pz, st); K.geo("stone", GC("ctorus", () => new THREE.TorusGeometry(cr + 0.05, 0.1, 8, 28).rotateX(PI / 2)), x, pod + 0.3, pz, st);
    K.geo("stone", sh, x, pod + 0.4 + (colH - 0.9) / 2, pz, st);
    K.cyl("stone", cr * 0.88 + 0.05, cr * 0.88, 0.12, 24, x, pod + colH - 0.44, pz, st);
    K.cyl("stone", cr + 0.25, cr * 0.9, 0.3, 24, x, pod + colH - 0.25, pz, st);
    K.box("stone", 1.35, 0.2, 1.35, x, pod + colH - 0.0, pz, st); }
  // ceiling of the portico + entablature (architrave / frieze with inscription / cornice) around the porch block
  const pw = cs * (nC - 1) + 1.8, pd = pz - porchZ + 0.9, pcz = porchZ + pd / 2 - 0.3, ey = pod + colH + 0.1;
  K.box("stone", pw, 0.2, pd, 0, ey + 0.05, pcz, dark);
  K.box("stone", pw, 0.5, pd, 0, ey + 0.35, pcz, st); K.box("stone", pw + 0.2, 0.1, pd + 0.2, 0, ey + 0.62, pcz, st2);
  K.box("stoneW", pw, 0.6, pd, 0, ey + 0.97, pcz, st2);
  K.box("sign", pw * 0.6, 0.48, 0.02, 0, ey + 0.97, pcz + pd / 2 + 0.012, null, 0, 0, 0, signRect(25));
  for (let x = -pw / 2 + 0.4; x < pw / 2; x += 1.1) if (Math.abs(x) > pw * 0.31) K.box("stone", 0.32, 0.5, 0.06, x, ey + 0.97, pcz + pd / 2 + 0.03, st);   // triglyphs
  K.box("stone", pw + 0.7, 0.24, pd + 0.7, 0, ey + 1.38, pcz, st);
  for (let x = -pw / 2 - 0.2; x < pw / 2 + 0.3; x += 0.45) K.box("stone", 0.18, 0.14, 0.18, x, ey + 1.2, pcz + pd / 2 + 0.25, st);   // mutules
  // pediment: tympanum + raking cornices + acroteria
  const ph = 3.2, pw2 = pw + 0.7, py = ey + 1.5, rake = Math.atan2(ph, pw2 / 2), rl = Math.hypot(ph, pw2 / 2);
  K.geo("stoneW", shapeGeo(`tymp${pw2},${ph}`, [[-pw2 / 2 + 0.3, 0], [pw2 / 2 - 0.3, 0], [0, ph - 0.25]], pd - 0.4), 0, py, pcz - 0.2, st2);
  K.geo("stone", shapeGeo(`tymf${pw2},${ph}`, [[-pw2 / 2 + 0.9, 0.25], [pw2 / 2 - 0.9, 0.25], [0, ph - 0.7]], 0.1), 0, py, pcz + pd / 2 - 0.3, dark);
  K.geo("stone", GC("seal", () => new THREE.CylinderGeometry(0.7, 0.7, 0.14, 28).rotateX(PI / 2)), 0, py + 1.05, pcz + pd / 2 - 0.2, st);
  for (const s of [-1, 1]) { K.box("stone", rl + 0.3, 0.3, pd + 0.8, s * (pw2 / 4), py + ph / 2 + 0.05, pcz, st, 0, 0, -s * rake);
    K.box("stone", 0.6, 0.5, 0.6, s * (pw2 / 2 - 0.1), py + 0.4, pcz + pd / 2, st); }
  K.box("stone", 0.6, 0.6, 0.6, 0, py + ph + 0.4, pcz + pd / 2 - 0.1, st);
  // main block: cornice + attic + hipped slate roof + cupola
  K.box("stone", bw + 0.7, 0.3, bodyD + 0.7, 0, top + 0.05, bz, st); K.box("stoneW", bw, 0.9, bodyD, 0, top + 0.6, bz, st2); K.box("stone", bw + 0.4, 0.16, bodyD + 0.4, 0, top + 1.1, bz, st);
  K.geo("shingle", GC("hip", () => { const p = new THREE.ConeGeometry(1, 1, 4, 1); p.rotateY(PI / 4); return p; }), 0, top + 1.18 + 1.6, bz, "#9aa8b0", 0, 0, 0, bw * 0.7, 3.2, bodyD * 0.7);
  if (cupola) { const cy = top + 3.4;
    K.cyl("stone", 1.6, 1.7, 2.4, 16, 0, cy + 1.2, bz, st); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; K.box("stone", 0.25, 2.2, 0.25, Math.cos(a) * 1.72, cy + 1.2, bz + Math.sin(a) * 1.72, st); }
    K.cyl("stone", 1.95, 1.95, 0.25, 16, 0, cy + 2.5, bz, st);
    K.geo("metal", GC("dome", () => new THREE.SphereGeometry(1.75, 20, 10, 0, PI * 2, 0, PI / 2)), 0, cy + 2.62, bz, "#7aa894");
    K.cyl("metal", 0.05, 0.05, 1.4, 6, 0, cy + 4.9, bz, "#d8b060"); K.geo("metal", GC("ball", () => new THREE.SphereGeometry(0.16, 10, 8)), 0, cy + 5.6, bz, "#d8b060"); }
  K.build(g); return g;
}

// =====================================================================================================================
// TANK SKIN: riveted steel plates, horizontal + vertical seams, rust runs, painted "MOLASSES" band.
// tankSkin({N}) -> { map, bump, panelMaterial(i, base) }: panel i of N gets offset/repeat so the lettering wraps the tank.
export function tankSkin({ N = 12, rows = 7, text = "MOLASSES", color = "#8f969c", wordU = 0.5 } = {}) {
  const map = ctex(`tank_${N}_${text}_${wordU}`, 4096, 1024, null, (x, W, H) => {
    const R = rng(81); x.fillStyle = color; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${R() < 0.5 ? "60,64,70" : "200,205,210"},${0.03 + R() * 0.06})`; x.beginPath(); x.ellipse(R() * W, R() * H, 20 + R() * 120, 10 + R() * 60, 0, 0, 7); x.fill(); }
    const pw = W / (N * 2), ph = H / rows;
    for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < N * 2; c2++) { const off = (r % 2) * pw / 2, px = c2 * pw + off, py = r * ph;
      x.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "0,0,0"},${0.02 + R() * 0.04})`; x.fillRect(px, py, pw, ph);
      x.fillStyle = "rgba(40,44,50,0.55)"; x.fillRect(px, py, 3, ph); x.fillRect(px, py, pw, 4);
      x.fillStyle = "rgba(255,255,255,0.12)"; x.fillRect(px + 3, py + 4, pw, 2);
      for (let k = 0; k < 7; k++) { x.fillStyle = "rgba(50,54,60,0.7)"; x.beginPath(); x.arc(px + 8, py + 10 + (k * (ph - 20)) / 6, 2.6, 0, 7); x.fill(); x.beginPath(); x.arc(px + 10 + (k * (pw - 20)) / 6, py + 10, 2.6, 0, 7); x.fill(); } }
    for (let i = 0; i < 70; i++) { const sx = R() * W, w = 2 + R() * 6, L = 40 + R() * 260, y0 = (Math.floor(R() * rows)) * ph + 6; const g = x.createLinearGradient(0, y0, 0, y0 + L);
      g.addColorStop(0, "rgba(120,58,22,0.7)"); g.addColorStop(1, "rgba(120,58,22,0)"); x.fillStyle = g; x.fillRect(sx, y0, w, L); }
    // lettering band, wraps the whole circumference (text repeated twice)
    const by = H * 0.3, bh = H * 0.16; x.fillStyle = "rgba(240,236,224,0.92)"; x.fillRect(0, by, W, bh); x.fillStyle = "rgba(60,40,30,0.5)"; x.fillRect(0, by - 6, W, 4); x.fillRect(0, by + bh + 2, W, 4);
    x.fillStyle = "#3a2618"; x.font = `bold ${bh * 0.78}px Georgia, serif`; x.textAlign = "center"; x.textBaseline = "middle";
    for (const cx of [W * wordU]) { x.save(); x.translate(cx, by + bh / 2 + 4); x.scale(1.25, 1); x.font = `bold ${bh * 0.74}px Georgia, serif`; x.fillText(text, 0, 0); x.restore(); }
    for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${R() < 0.5 ? "90,60,40" : "255,255,255"},${0.05 + R() * 0.1})`; x.fillRect(R() * W, by + R() * bh, 2 + R() * 8, 1 + R() * 3); }
    for (let r = 0; r < rows; r++) { x.fillStyle = "rgba(40,44,50,0.55)"; x.fillRect(0, r * ph, W, 4); }
  });
  map.wrapS = THREE.ClampToEdgeWrapping;
  /** remap a panel geometry's 0..1 u to its slice of the wrap-around texture (call once per panel geometry) */
  const remapUV = (geo, i) => { const U = geo.attributes.uv; for (let k = 0; k < U.count; k++) U.setX(k, (i + U.getX(k)) / N); U.needsUpdate = true; return geo; };
  return { map, remapUV };
}
