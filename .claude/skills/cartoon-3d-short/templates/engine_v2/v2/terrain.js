// v2 TERRAIN: stylised "game-engine" landscapes (Segment-Zero-style shorts), plain three.js r170.
//  makeTerrain   -> smooth FBM heightfield, flats, carved path corridors, procedural per-pixel texturing
//  scatterGrass  -> dense instanced curved blades with wind (update(t)), distance thinning
//  scatterTrees  -> instanced pine / broadleaf / snowpine / poplar, soft layered shapes, shadows
//  makeRidges    -> distant mountain silhouettes fading into haze (aerial perspective)
//  scatterRocks  -> instanced displaced boulders
// Everything is deterministic from `seed`; animation only via update(t) with ABSOLUTE time (Remotion-safe).
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { createNoise2D, createNoise3D } from "simplex-noise";

// ------------------------------------------------------------------ utils
export function mulberry32(a) {
  a = (a * 2654435761) >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const glv = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const KIND = { road: 1, rail: 2, dirt: 3 };

/** sRGB palettes per biome (grass = blade base/mid/tip). Grass blades and ground share them so they blend. */
export const BIOMES = {
  meadow: { grass: ["#1b3a0c", "#3f8a1c", "#b2d24c"], ground: ["#2f5a16", "#4f8a26", "#8ea83e"], dirt: "#7a5b3b", rock: ["#6b665c", "#9a9384"], verge: "#5d9a30" },
  farmland: { grass: ["#24421a", "#5a9431", "#c4d06a"], ground: ["#3f7322", "#62a034", "#a2b04c"], dirt: "#8a6a45", rock: ["#6d6658", "#9b9282"], verge: "#5fa035",
    crops: ["#d9b046", "#cfa85c", "#bf9440", "#78a836", "#a8c447", "#9c7748"], border: "#4f8a2c" },
  snow: { grass: ["#3d4a3a", "#7d8a6a", "#c9cfb8"], ground: ["#f2f5fc", "#d7dff2", "#b8c3e4"], dirt: "#8f8ca6", rock: ["#3f4560", "#7d85a6"], verge: "#e6ecf8" },
  desert: { grass: ["#5a5a2a", "#a39a52", "#d9cf8f"], ground: ["#d6ae74", "#e6c590", "#c59660"], dirt: "#b38a5a", rock: ["#8f4c30", "#c98a5c"], verge: "#d4b07a" },
};

// ------------------------------------------------------------------ GLSL helpers (shared)
const GLSL_NOISE = /* glsl */ `
float tH2(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float tN2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(tH2(i),tH2(i+vec2(1,0)),u.x), mix(tH2(i+vec2(0,1)),tH2(i+vec2(1,1)),u.x), u.y); }
float tF2(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*tN2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(11.3,7.7); a*=.5;} return s/0.9375; }
float tH3(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float tN3(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
  return mix(mix(mix(tH3(i),tH3(i+vec3(1,0,0)),u.x), mix(tH3(i+vec3(0,1,0)),tH3(i+vec3(1,1,0)),u.x),u.y),
             mix(mix(tH3(i+vec3(0,0,1)),tH3(i+vec3(1,0,1)),u.x), mix(tH3(i+vec3(0,1,1)),tH3(i+vec3(1,1,1)),u.x),u.y), u.z); }
// box-filtered line of half width hw at x=0 (fw = pixel footprint): crisp near, energy-preserving far
float boxLine(float x, float hw, float fw){ float e=max(fw,1e-4); return clamp((min(x+hw, e*.5) - max(x-hw, -e*.5))/e, 0., 1.); }
`;

// ------------------------------------------------------------------ height functions
function makeHeightFn(biome, seed, H, size) {
  const R = mulberry32(seed * 9973 + 7);
  const n1 = createNoise2D(R), n2 = createNoise2D(R), n3 = createNoise2D(R);
  const fbm = (n, x, z, o) => { let a = 0.5, s = 0, f = 1, nm = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, z * f); nm += a; a *= 0.5; f *= 2.03; } return s / nm; };
  const ridged = (n, x, z, o) => { let a = 0.5, s = 0, f = 1, nm = 0; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(n(x * f + i * 7.1, z * f)); v *= v; s += a * v; nm += a; a *= 0.5; f *= 2.1; } return s / nm; };
  const half = size / 2;
  const terrace = (h, step, k) => { const q = h / step, fl = Math.floor(q); return lerp(h, (fl + sstep(0.5, 1, q - fl)) * step, k); };
  switch (biome) {
    case "farmland":
      return (x, z) => {
        const d = Math.hypot(x, z);
        return H * (0.2 * fbm(n1, x / 420, z / 420, 4) + 0.05 * fbm(n2, x / 90, z / 90, 3)) +
          H * 0.5 * sstep(half * 0.6, half * 0.98, d) * (0.25 + 0.75 * ridged(n3, x / 260, z / 260, 4));
      };
    case "snow":
      return (x, z) => {
        const d = Math.hypot(x, z), m = sstep(half * 0.1, half * 0.62, d);
        let h = H * 0.22 * fbm(n1, x / 170, z / 170, 4) + H * 3.4 * m * (0.15 + ridged(n3, x / 210, z / 210, 5)) * (0.7 + 0.3 * fbm(n2, x / 400, z / 400, 2));
        return terrace(h, 6.5, 0.7 * m);
      };
    case "desert":
      return (x, z) => {
        const d = Math.hypot(x, z), m = sstep(half * 0.3, half * 0.85, d);
        let dune = 1 - Math.abs(Math.sin((x * 0.8 + z * 0.6) / 34 + 2.6 * fbm(n1, x / 220, z / 220, 3)));
        dune = Math.pow(dune, 1.6);
        let h = H * (0.18 * dune + 0.12 * fbm(n2, x / 300, z / 300, 3));
        const mesa = H * 2.6 * m * sstep(0.4, 0.55, 0.5 + 0.5 * fbm(n3, x / 160, z / 160, 4));
        return h + terrace(mesa, 7, 0.85);
      };
    default: // meadow
      return (x, z) => {
        const d = Math.hypot(x, z);
        return H * (0.42 * fbm(n1, x / 230, z / 230, 5) + 0.1 * fbm(n2, x / 60, z / 60, 3)) +
          H * 1.7 * sstep(half * 0.38, half * 0.95, d) * (0.15 + ridged(n3, x / 280, z / 280, 4));
      };
  }
}

// ------------------------------------------------------------------ paths (densified, smoothed elevation)
function buildPath(p, hFn) {
  const kind = p.kind || "road";
  const width = p.width ?? (kind === "road" ? 7 : kind === "rail" ? 3.2 : 3);
  const hw = width / 2, step = p.step ?? 2;
  const pts = p.points.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, "centripetal") : new THREE.LineCurve3(pts[0], pts[1]);
  const n = Math.max(2, Math.ceil(curve.getLength() / step)) + 1;
  const sp = curve.getSpacedPoints(n - 1);
  const X = new Float32Array(n), Z = new Float32Array(n), Y = new Float32Array(n), S = new Float32Array(n), TX = new Float32Array(n), TZ = new Float32Array(n);
  for (let i = 0; i < n; i++) { X[i] = sp[i].x; Z[i] = sp[i].z; Y[i] = p.y ?? hFn(X[i], Z[i]); if (i) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); }
  if (p.y === undefined) { // smooth the elevation profile so the corridor is a gentle grade, not following every bump
    const win = Math.max(1, Math.round((p.smooth ?? 36) / step));
    let tmp = new Float32Array(n);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -win; k <= win; k++) { const j = clamp(i + k, 0, n - 1); s += Y[j]; c++; } tmp[i] = s / c; }
      Y.set(tmp);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; TX[i] = dx / l; TZ[i] = dz / l;
  }
  const core = hw + (kind === "road" ? 1.8 : kind === "rail" ? 2.4 : 0.3);
  return { kind, kindId: KIND[kind] || 3, hw, width, X, Z, Y, S, TX, TZ, n, core, shoulder: p.blend ?? 12,
    sink: kind === "dirt" ? 0.04 : 0.1, reach: Math.max(core + (p.blend ?? 12), 26), opts: p };
}

// spatial hash of path segments: nearest-segment queries in O(1)-ish
function pathIndex(paths, cell = 16) {
  const map = new Map();
  paths.forEach((P, pi) => {
    for (let i = 0; i < P.n - 1; i++) {
      const r = P.reach;
      const x0 = Math.floor((Math.min(P.X[i], P.X[i + 1]) - r) / cell), x1 = Math.floor((Math.max(P.X[i], P.X[i + 1]) + r) / cell);
      const z0 = Math.floor((Math.min(P.Z[i], P.Z[i + 1]) - r) / cell), z1 = Math.floor((Math.max(P.Z[i], P.Z[i + 1]) + r) / cell);
      for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
        const k = cx * 73856093 ^ cz * 19349663; let l = map.get(k); if (!l) map.set(k, (l = [])); l.push(pi, i);
      }
    }
  });
  const best = paths.map(() => ({ d: Infinity, sd: 0, y: 0, s: 0 }));
  /** returns per-path nearest info (shared objects, copy if you keep them) */
  return (x, z) => {
    for (const b of best) b.d = Infinity;
    const l = map.get(Math.floor(x / cell) * 73856093 ^ Math.floor(z / cell) * 19349663);
    if (l) for (let k = 0; k < l.length; k += 2) {
      const P = paths[l[k]], i = l[k + 1], b = best[l[k]];
      const ax = P.X[i], az = P.Z[i], ex = P.X[i + 1] - ax, ez = P.Z[i + 1] - az;
      const L2 = ex * ex + ez * ez || 1e-6; const t = clamp(((x - ax) * ex + (z - az) * ez) / L2, 0, 1);
      const px = x - ax - ex * t, pz = z - az - ez * t, d = Math.hypot(px, pz);
      if (d < b.d) { b.d = d; b.sd = Math.sign(ex * pz - ez * px) * d || d; b.y = lerp(P.Y[i], P.Y[i + 1], t); b.s = lerp(P.S[i], P.S[i + 1], t); }
    }
    return best;
  };
}

// generic sweep of a cross-section profile [[offset, dy], ...] along a path -> BufferGeometry (attr aRP = (offset, s))
function sweep(P, profile, closed = false, yOff = 0) {
  const m = profile.length, n = P.n, pos = new Float32Array(n * m * 3), rp = new Float32Array(n * m * 2), idx = [];
  for (let i = 0; i < n; i++) {
    const rx = -P.TZ[i], rz = P.TX[i];
    for (let k = 0; k < m; k++) {
      const [o, dy] = profile[k], v = i * m + k;
      pos[v * 3] = P.X[i] + rx * o; pos[v * 3 + 1] = P.Y[i] + dy + yOff; pos[v * 3 + 2] = P.Z[i] + rz * o;
      rp[v * 2] = o; rp[v * 2 + 1] = P.S[i];
    }
  }
  const K = closed ? m : m - 1;
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) {
    const k1 = (k + 1) % m, A = i * m + k, B = i * m + k1, Cc = (i + 1) * m + k, D = (i + 1) * m + k1;
    idx.push(A, B, Cc, B, D, Cc);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aRP", new THREE.BufferAttribute(rp, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ terrain material (procedural, per pixel)
function terrainShader(biome, pal) {
  const B = { meadow: 0, farmland: 1, snow: 2, desert: 3 }[biome] ?? 0;
  const crops = (pal.crops || []).map(glv);
  const rock = Array.isArray(pal.rock) ? pal.rock : [pal.rock, pal.rock];
  return /* glsl */ `
#define BIOME ${B}
varying vec3 vTW; varying vec3 vTN; varying vec4 vPath;
${GLSL_NOISE}
const vec3 G0 = ${glv(pal.ground[0])}, G1 = ${glv(pal.ground[1])}, G2 = ${glv(pal.ground[2])};
const vec3 DIRT = ${glv(pal.dirt)}, VERGE = ${glv(pal.verge)}, R0 = ${glv(rock[0])}, R1 = ${glv(rock[1])};
const vec3 GRAVEL = ${glv("#8a8479")};
#define FIELDS ${B === 0 && pal.fields ? 1 : 0}
${B === 1 || pal.fields ? crops.map((c, i) => `const vec3 CROP${i} = ${c};`).join("\n") + `\nconst vec3 BORDER = ${glv(pal.border)};` : ""}
${pal.fields ? `const float FR0 = ${(+pal.fields.r0).toFixed(1)}; const float FCELL = ${(+(pal.fields.cell || 1)).toFixed(2)};` : ""}
#if FIELDS == 1
vec3 patchwork(vec2 p, float fine, float fw, out float edgeOut){
  p /= FCELL;
  float ch = 150.0; float row = floor(p.y/ch);
  float cw = 45.0 + 60.0*tH2(vec2(row, 1.7));
  float qx = p.x + tH2(vec2(row, 3.7))*cw;
  float col = floor(qx/cw); vec2 cid = vec2(col, row);
  vec2 f = vec2(qx - col*cw, p.y - row*ch);
  float r1 = tH2(cid*1.37+0.5), r2 = tH2(cid*2.11+4.1), r3 = tH2(cid*0.73+9.2);
  vec3 crop = CROP0;
  if (r1 > 0.25) crop = CROP1; if (r1 > 0.42) crop = CROP2; if (r1 > 0.56) crop = CROP3; if (r1 > 0.72) crop = CROP4; if (r1 > 0.86) crop = CROP5;
  crop *= 0.9 + 0.2*tN2(p*0.04 + cid*7.0) + 0.1*(fine-0.5);
  float coord = f.x + (r2 - 0.5)*0.04*f.y; float per = 2.2 + r3*1.6;
  float sw = fwidth(coord)/per;
  crop *= 1.0 + (1.0 - smoothstep(0.06, 0.22, sw))*0.18*sin(coord/per*6.2832);
  float e = min(min(f.x, cw - f.x), min(f.y, ch - f.y));
  edgeOut = 1.0 - smoothstep(0.9, 2.2 + fw/FCELL, e + (fine-0.5)*0.6);
  return crop;
}
#endif

vec3 strata(vec3 w, float fw){             // layered rock: horizontal bands + grooves
  float y = w.y + (tF2(w.xz*0.02)-0.5)*10.0 + (tN2(w.xz*0.15)-0.5)*1.2;
  float band = fract(y/4.2);
  vec3 c = mix(R0, R1, 0.3 + 0.6*tH2(vec2(floor(y/4.2), 0.5)) );
  c *= 0.82 + 0.25*tN2(w.xz*0.4 + y);
  float groove = smoothstep(0.0, 0.08 + fw*0.3, band) * smoothstep(1.0, 0.9 - fw*0.3, band);
  return c * (0.7 + 0.3*groove) * (0.85 + 0.3*band);
}

vec3 terrainColor(vec3 w, vec3 n, vec4 P){
  vec2 p = w.xz;
  float fw = length(fwidth(p));                 // metres per pixel
  float fineA = 1.0 - smoothstep(0.15, 1.2, fw); // fine detail fades with distance (no shimmer)
  float fine = mix(0.5, tN2(p*1.7)*0.6 + tN2(p*5.3)*0.4, fineA);
  float big = tF2(p*0.011), mid = tF2(p*0.045+3.1);
  vec3 c;
#if BIOME == 0 || BIOME == 1
  c = mix(G0, G1, smoothstep(0.25, 0.75, big));
  c = mix(c, G2, smoothstep(0.55, 0.8, mid)*0.55);
  c *= 0.86 + 0.28*fine;
  #if BIOME == 0
  { vec2 wq = p*0.006 + vec2(tF2(p*0.004), tF2(p*0.004+5.2))*1.2;
    float pc = tF2(wq*1.0); float k = floor(pc*5.0); float e = fract(pc*5.0);
    vec3 pcol = mix(G1, G2, tH2(vec2(k, 2.0)));
    pcol = mix(pcol, G0*1.1, step(0.6, tH2(vec2(k, 5.0))));
    c = mix(c, pcol*(0.86 + 0.28*fine), 0.55 * smoothstep(0.0, 0.08, e) * smoothstep(1.0, 0.92, e));
  }
  float dp = smoothstep(0.64, 0.7, tF2(p*0.028+7.0) + (fine-0.5)*0.08);
  c = mix(c, DIRT*(0.85+0.3*fine), dp*0.9);
  #else
  { // patchwork fields with crop rows
    float ch = 150.0; float row = floor(p.y/ch);
    float cw = 45.0 + 60.0*tH2(vec2(row, 1.7));
    float qx = p.x + tH2(vec2(row, 3.7))*cw;
    float col = floor(qx/cw); vec2 cid = vec2(col, row);
    vec2 f = vec2(qx - col*cw, p.y - row*ch);
    float r1 = tH2(cid*1.37+0.5), r2 = tH2(cid*2.11+4.1), r3 = tH2(cid*0.73+9.2);
    vec3 crop = CROP0;
    if (r1 > 0.25) crop = CROP1; if (r1 > 0.42) crop = CROP2; if (r1 > 0.56) crop = CROP3; if (r1 > 0.72) crop = CROP4; if (r1 > 0.86) crop = CROP5;
    crop *= 0.9 + 0.2*tN2(p*0.04 + cid*7.0) + 0.1*(fine-0.5);
    float coord = f.x + (r2 - 0.5)*0.04*f.y; float per = 2.2 + r3*1.6;
    float sw = fwidth(coord)/per;
    float stripe = sin(coord/per*6.2832);
    float amp = (1.0 - smoothstep(0.06, 0.22, sw)) * (r1 > 0.56 && r1 < 0.86 ? 0.2 : 0.42);
    crop *= 1.0 + amp*stripe*0.5;
    float e = min(min(f.x, cw - f.x), min(f.y, ch - f.y));
    float edge = 1.0 - smoothstep(0.9, 2.2 + fw, e + (fine-0.5)*0.6);
    c = mix(crop, BORDER*(0.85+0.3*fine), edge);
  }
  #endif
  #if FIELDS == 1
  { float fm = smoothstep(FR0, FR0 + 40.0, length(p)) * smoothstep(0.86, 0.95, n.y);
    if (fm > 0.0) { float ed; vec3 cr = patchwork(p, fine, fw, ed); c = mix(c, mix(cr, BORDER*(0.85+0.3*fine), ed), fm); } }
  #endif
  float steep = smoothstep(0.84, 0.66, n.y + (fine-0.5)*0.06);
  c = mix(c, strata(w, fw)*vec3(1.0,0.97,0.92), steep);
#elif BIOME == 2
  c = mix(G0, G1, smoothstep(0.3, 0.8, big));
  c = mix(c, G2, smoothstep(0.6, 0.85, mid)*0.45);
  c *= 0.95 + 0.08*fine;
  float steep = smoothstep(0.8, 0.6, n.y + (tN2(p*0.15)-0.5)*0.16);
  c = mix(c, strata(w, fw), steep);
#else
  float rip = sin(dot(p, vec2(0.8, 0.6))*2.4 + tN2(p*0.08)*6.0);
  c = mix(G0, G1, smoothstep(0.3, 0.75, big));
  c = mix(c, G2, smoothstep(0.55, 0.8, mid)*0.6);
  c *= 1.0 + 0.06*rip*fineA + 0.08*(fine-0.5);
  float steep = smoothstep(0.82, 0.62, n.y);
  c = mix(c, strata(w, fw), steep);
#endif
  // ---- path corridors (signed distance is exact under linear interpolation)
  float d = vPath.y < 16.0 ? abs(vPath.x) : vPath.y;
  float hw = vPath.z; float kind = floor(vPath.w + 0.5);
  float jag = (fine-0.5)*0.5 + (tN2(p*0.35)-0.5)*0.9;
  if (kind == 1.0) {            // road: mown verge
    c = mix(c, VERGE*(0.85+0.3*fine), 1.0 - smoothstep(hw + 3.5, hw + 5.5, d + jag));
    c = mix(c, GRAVEL*(0.8+0.4*fine), 1.0 - smoothstep(hw + 0.9, hw + 1.4, d + jag*0.3));
  } else if (kind == 2.0) {     // rail: ballast spill, then verge
    c = mix(c, VERGE*(0.85+0.3*fine), (1.0 - smoothstep(hw + 3.0, hw + 5.0, d + jag)) * (BIOME == 2 ? 0.0 : 0.7));
    c = mix(c, GRAVEL*(0.7+0.5*fine), 1.0 - smoothstep(hw + 1.2, hw + 2.0, d + jag*0.5));
  } else if (kind == 3.0) {     // dirt track with wheel ruts and a grassy crown
    float m = 1.0 - smoothstep(hw*0.75, hw*1.08, d + jag*0.35);
    vec3 dc = DIRT * (0.85 + 0.3*fine);
    float rut = boxLine(abs(d - hw*0.48), 0.22, fwidth(d));
    dc *= 1.0 - 0.18*rut;
    dc = mix(dc, c*0.9, (1.0 - smoothstep(0.15, 0.35, d/hw)) * 0.45);
    c = mix(c, dc, m);
  }
  return c;
}
`;
}

function makeTerrainMaterial(biome, pal) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: biome === "snow" ? 0.8 : 0.95, metalness: 0 });
  const frag = terrainShader(biome, pal);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aPath; varying vec3 vTW; varying vec3 vTN; varying vec4 vPath;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvTW = (modelMatrix*vec4(transformed,1.0)).xyz; vTN = normalize(mat3(modelMatrix)*objectNormal); vPath = aPath;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\n" + frag)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = terrainColor(vTW, normalize(vTN), vPath);");
  };
  m.customProgramCacheKey = () => "terrain-" + biome;
  return m;
}

// ------------------------------------------------------------------ road / rail materials
function roadMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aRP; varying vec2 vRP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRP = aRP;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vRP; uniform float uHW;\n" + GLSL_NOISE)
      .replace("#include <color_fragment>", /* glsl */`#include <color_fragment>
      { float a = vRP.x, sl = vRP.y; float fa = fwidth(a), fs = fwidth(sl);
        float fineA = 1.0 - smoothstep(0.05, 0.6, length(vec2(fa, fs)));
        float g = mix(0.5, tN2(vec2(a, sl)*9.0)*0.5 + tN2(vec2(a, sl)*2.3)*0.5, fineA);
        vec3 asph = vec3(0.052, 0.054, 0.058) * (0.8 + 0.4*g);
        asph *= 0.9 + 0.2*tN2(vec2(a*0.25, sl*0.04));                                   // repair patches
        asph = mix(asph, asph*0.82, boxLine(a - 1.6*sign(a), 0.45, fa) * 0.6);           // wheel tracks darker
        float yl = max(boxLine(a - 0.14, 0.055, fa), boxLine(a + 0.14, 0.055, fa));
        float dash = step(0.45, fract(sl/9.0));
        float wl = boxLine(abs(a) - (uHW - 0.32), 0.07, fa);
        vec3 c = mix(asph, vec3(0.75, 0.52, 0.06), yl);
        c = mix(c, vec3(0.78), wl);
        float sh = smoothstep(uHW - 0.02, uHW + 0.05, abs(a));                         // gravel shoulder
        c = mix(c, vec3(0.32, 0.29, 0.25)*(0.7+0.6*g), sh);
        diffuseColor.rgb = c; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = 0.8;");
    s.uniforms.uHW = m.userData.uHW;
  };
  m.userData.uHW = { value: 3.5 };
  return m;
}
function gravelMaterial(tint = "#8b8478") {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(tint), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aRP; varying vec2 vRP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRP = aRP;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vRP;\n" + GLSL_NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec2 q = vRP*vec2(14.0, 14.0); float fa = length(fwidth(q)); float k = 1.0 - smoothstep(0.4, 2.0, fa);
        float g = mix(0.5, tN2(q)*0.65 + tN2(q*2.7)*0.35, k);
        diffuseColor.rgb *= 0.62 + 0.7*g; }`);
  };
  return m;
}

// ------------------------------------------------------------------ makeTerrain
export function makeTerrain(o = {}) {
  const { size = 800, seg = 400, seed = 1, biome = "meadow", height = 40, flat = [], paths = [], palette } = o;
  const pal = { ...BIOMES[biome] || BIOMES.meadow, ...(palette || {}) };
  const base = makeHeightFn(biome, seed, height, size);
  const flats = flat.map((f) => ({ ...f, h: f.y ?? base(f.x, f.z), blend: f.blend ?? Math.max(f.r * 0.8, 12) }));
  const hFlat = (x, z) => {
    let h = base(x, z);
    for (const f of flats) { const w = 1 - sstep(f.r, f.r + f.blend, Math.hypot(x - f.x, z - f.z)); if (w > 0) h = lerp(h, f.h, w); }
    return h;
  };
  const P = paths.map((p) => buildPath(p, hFlat));
  const query = pathIndex(P);

  const N1 = seg + 1, step = size / seg, half = size / 2, NV = N1 * N1;
  const Hs = new Float32Array(NV), pos = new Float32Array(NV * 3), aPath = new Float32Array(NV * 4), nrm = new Float32Array(NV * 3);
  for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) {
    const v = j * N1 + i, x = -half + i * step, z = -half + j * step;
    let h = hFlat(x, z), bd = Infinity, bsd = 20, bhw = 0, bk = 0;
    if (P.length) {
      const best = query(x, z);
      for (let k = 0; k < P.length; k++) {
        const b = best[k], Pk = P[k]; if (b.d === Infinity) continue;
        const w = 1 - sstep(Pk.core, Pk.core + Pk.shoulder, b.d);
        if (w > 0) h = lerp(h, b.y - Pk.sink * (1 - sstep(Pk.core - 0.5, Pk.core + 2, b.d)), w);
        if (b.d < bd) { bd = b.d; bsd = clamp(b.sd, -20, 20); bhw = Pk.hw; bk = Pk.kindId; }
      }
    }
    Hs[v] = h; pos[v * 3] = x; pos[v * 3 + 1] = h; pos[v * 3 + 2] = z;
    aPath[v * 4] = bd === Infinity ? 20 : bsd; aPath[v * 4 + 1] = Math.min(bd, 60); aPath[v * 4 + 2] = bhw; aPath[v * 4 + 3] = bk;
  }
  for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) {
    const v = j * N1 + i;
    const hx = Hs[j * N1 + Math.min(i + 1, seg)] - Hs[j * N1 + Math.max(i - 1, 0)];
    const hz = Hs[Math.min(j + 1, seg) * N1 + i] - Hs[Math.max(j - 1, 0) * N1 + i];
    const dx = (Math.min(i + 1, seg) - Math.max(i - 1, 0)) * step, dz = (Math.min(j + 1, seg) - Math.max(j - 1, 0)) * step;
    let nx = -hx / dx, ny = 1, nz = -hz / dz; const l = Math.hypot(nx, ny, nz); nrm[v * 3] = nx / l; nrm[v * 3 + 1] = ny / l; nrm[v * 3 + 2] = nz / l;
  }
  const index = new Uint32Array(seg * seg * 6); let q = 0;
  for (let j = 0; j < seg; j++) for (let i = 0; i < seg; i++) {
    const a = j * N1 + i, b = a + 1, c = a + N1, d = c + 1;
    index[q++] = a; index[q++] = c; index[q++] = b; index[q++] = b; index[q++] = c; index[q++] = d;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute("aPath", new THREE.BufferAttribute(aPath, 4));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  const mesh = new THREE.Mesh(geo, makeTerrainMaterial(biome, pal));
  mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = "terrain";

  const heightAt = (x, z) => {
    const fx = clamp((x + half) / step, 0, seg - 1e-4), fz = clamp((z + half) / step, 0, seg - 1e-4);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    const a = Hs[j * N1 + i], b = Hs[j * N1 + i + 1], c = Hs[(j + 1) * N1 + i], d = Hs[(j + 1) * N1 + i + 1];
    return u + w <= 1 ? a + (b - a) * u + (c - a) * w : d + (c - d) * (1 - u) + (b - d) * (1 - w);
  };
  const normalAt = (x, z, out = new THREE.Vector3()) => {
    const fx = clamp((x + half) / step, 0, seg - 1e-4), fz = clamp((z + half) / step, 0, seg - 1e-4);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    const vs = [j * N1 + i, j * N1 + i + 1, (j + 1) * N1 + i, (j + 1) * N1 + i + 1], ws = [(1 - u) * (1 - w), u * (1 - w), (1 - u) * w, u * w];
    out.set(0, 0, 0); for (let k = 0; k < 4; k++) out.x += nrm[vs[k] * 3] * ws[k], out.y += nrm[vs[k] * 3 + 1] * ws[k], out.z += nrm[vs[k] * 3 + 2] * ws[k];
    return out.normalize();
  };
  /** nearest path: { d, hw, kind, path } (d = Infinity when far from all paths) */
  const pathAt = (x, z) => {
    if (!P.length) return { d: Infinity, hw: 0, kind: null };
    const best = query(x, z); let r = { d: Infinity, hw: 0, kind: null };
    best.forEach((b, k) => { if (b.d < r.d) r = { d: b.d, hw: P[k].hw, kind: P[k].kind, s: b.s, y: b.y, path: k }; });
    return r;
  };
  const inFlat = (x, z, pad = 0) => flats.some((f) => Math.hypot(x - f.x, z - f.z) < f.r + pad);

  const group = new THREE.Group(); group.name = "terrainGroup"; group.add(mesh);
  for (const Pk of P) {
    if (Pk.kind === "road") {
      const hw = Pk.hw, prof = [[-hw - 1.1, -0.16], [-hw - 0.35, 0.02], [-hw, 0.05], [-hw * 0.5, 0.075], [0, 0.085], [hw * 0.5, 0.075], [hw, 0.05], [hw + 0.35, 0.02], [hw + 1.1, -0.16]];
      const rm = roadMaterial(); rm.userData.uHW.value = hw;
      const road = new THREE.Mesh(sweep(Pk, prof), rm); road.receiveShadow = true; road.name = "road";
      group.add(road);
    } else if (Pk.kind === "rail") {
      const hw = Pk.hw, top = 0.32;
      const bed = new THREE.Mesh(sweep(Pk, [[-hw - 1.3, -0.25], [-hw - 0.3, top - 0.03], [-hw + 0.1, top], [hw - 0.1, top], [hw + 0.3, top - 0.03], [hw + 1.3, -0.25]]), gravelMaterial(Pk.opts.ballast || "#8d877c"));
      bed.receiveShadow = true; bed.name = "railbed"; group.add(bed);
      const gauge = Pk.opts.gauge ?? 0.72, sl = Pk.opts.sleeper ?? 0.62;
      const total = Pk.S[Pk.n - 1], ns = Math.floor(total / sl);
      const sg = new THREE.BoxGeometry(hw * 2 - 0.5, 0.13, 0.24);
      const sm = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: new THREE.Color(Pk.opts.sleeperColor || "#4a3a2c"), roughness: 0.9 }), ns);
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
      let k = 0;
      for (let t = 0; t < ns; t++) {
        const s = (t + 0.5) * sl; let i = 0; while (i < Pk.n - 2 && Pk.S[i + 1] < s) i++;
        const f = (s - Pk.S[i]) / (Pk.S[i + 1] - Pk.S[i] || 1);
        V.set(lerp(Pk.X[i], Pk.X[i + 1], f), lerp(Pk.Y[i], Pk.Y[i + 1], f) + top + 0.05, lerp(Pk.Z[i], Pk.Z[i + 1], f));
        Q.setFromAxisAngle(up, Math.atan2(Pk.TX[i], Pk.TZ[i])); M.compose(V, Q, Sc); sm.setMatrixAt(k++, M);
      }
      sm.castShadow = true; sm.receiveShadow = true; sm.name = "sleepers"; group.add(sm);
      const railMat = new THREE.MeshStandardMaterial({ color: 0x8c9098, metalness: 0.75, roughness: 0.35 });
      for (const sgn of [-1, 1]) {
        const c = sgn * gauge, y0 = top + 0.115;
        const prof = [[c - 0.06, y0], [c + 0.06, y0], [c + 0.025, y0 + 0.04], [c + 0.025, y0 + 0.11], [c + 0.04, y0 + 0.125], [c + 0.04, y0 + 0.16], [c - 0.04, y0 + 0.16], [c - 0.04, y0 + 0.125], [c - 0.025, y0 + 0.11], [c - 0.025, y0 + 0.04]];
        const r = new THREE.Mesh(sweep(Pk, prof.reverse(), true), railMat); r.castShadow = true; r.receiveShadow = true; r.name = "rail"; group.add(r);
      }
    }
  }
  for (const Pk of P) if (Pk.opts.fence) group.add(makeFence(Pk, heightAt, Pk.opts.fence === true ? {} : Pk.opts.fence));
  return { mesh, group, heightAt, normalAt, pathAt, inFlat, paths: P, size, seed, biome, palette: pal, height };
}

// fence posts + 2 wires along both sides of a path. f = { offset (from edge, m), spacing, height, color, sides:[-1,1] }
function makeFence(Pk, heightAt, f = {}) {
  const off = Pk.hw + (f.offset ?? 4.5), sp = f.spacing ?? 4, ph = f.height ?? 1.25, total = Pk.S[Pk.n - 1], sides = f.sides ?? [-1, 1];
  const posts = [];
  for (const sg of sides) for (let s = 1; s < total - 1; s += sp) {
    let i = 0; while (i < Pk.n - 2 && Pk.S[i + 1] < s) i++;
    const t = (s - Pk.S[i]) / (Pk.S[i + 1] - Pk.S[i] || 1);
    const x = lerp(Pk.X[i], Pk.X[i + 1], t) - Pk.TZ[i] * off * sg, z = lerp(Pk.Z[i], Pk.Z[i + 1], t) + Pk.TX[i] * off * sg;
    posts.push([x, heightAt(x, z), z, sg]);
  }
  const g = new THREE.Group(); g.name = "fence";
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(f.color || "#6a5a48"), roughness: 0.9 });
  const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.065, ph, 6).translate(0, ph / 2 - 0.15, 0), mat, posts.length);
  const wireGeo = new THREE.BoxGeometry(0.018, 0.018, 1).translate(0, 0, 0.5);
  const wires = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  posts.forEach((p, i) => {
    Q.setFromAxisAngle(up, (i * 2.3) % 6.28); M.compose(V.set(p[0], p[1], p[2]), Q, S); pm.setMatrixAt(i, M);
    const q = posts[i + 1]; if (q && q[3] === p[3]) for (const hy of [ph * 0.55, ph * 0.85]) wires.push([p[0], p[1] + hy - 0.15, p[2], q[0], q[1] + hy - 0.15, q[2]]);
  });
  const wm = new THREE.InstancedMesh(wireGeo, new THREE.MeshStandardMaterial({ color: 0x55585c, metalness: 0.5, roughness: 0.5 }), wires.length);
  const A = new THREE.Vector3(), Bv = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  wires.forEach((w, i) => { A.set(w[0], w[1], w[2]); Bv.set(w[3], w[4], w[5]); const d = Bv.clone().sub(A); S.set(1, 1, d.length()); Q.setFromUnitVectors(Z, d.normalize()); M.compose(A, Q, S); wm.setMatrixAt(i, M); });
  S.set(1, 1, 1);
  for (const m of [pm, wm]) { m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); }
  return g;
}

// ------------------------------------------------------------------ area sampling (deterministic)
function areaSampler(terrain, area, R) {
  const half = terrain.size / 2 * 0.97;
  if (!area) area = { x0: -half, z0: -half, x1: half, z1: half };
  if (Array.isArray(area) || area.polygon) {
    const poly = Array.isArray(area) ? area : area.polygon;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const inside = (x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
    return () => { for (let k = 0; k < 64; k++) { const x = lerp(x0, x1, R()), z = lerp(z0, z1, R()); if (inside(x, z)) return [x, z]; } return null; };
  }
  if (area.r !== undefined) {
    const fo = area.falloff ?? 1, r0 = area.r0 ?? 0;   // falloff > 1 packs samples towards the centre (near-camera density)
    // optional sector: angle (radians, direction in xz: 0 = +X, PI/2 = +Z) and spread (full width, radians)
    const a0 = area.angle ?? 0, spr = area.spread ?? Math.PI * 2;
    return () => { const a = a0 + (R() - 0.5) * spr, r = r0 + (area.r - r0) * Math.pow(R(), 0.5 * fo); return [area.x + Math.cos(a) * r, area.z + Math.sin(a) * r]; };
  }
  return () => [lerp(area.x0, area.x1, R()), lerp(area.z0, area.z1, R())];
}

// ------------------------------------------------------------------ GRASS
/** dense instanced grass. count = blades; blades are grouped in clumps (`clump` per instance).
 *  area: {x,z,r,falloff,r0} disc | [[x,z],...] polygon | {x0,z0,x1,z1}. fadeFar: blades thin out and vanish towards this camera distance.
 *  returns Mesh with .update(t) */
export function scatterGrass(terrain, o = {}) {
  const { area, count = 150000, height = 0.35, width = 0.022, colors, wind = 1, seed = (terrain.seed || 1) * 31 + 5, clump = 8, segs = 4,
    fadeFar = 70, quality = 1, windDir = [0.8, 0.6], maxSlope = 0.72, avoidPaths = true, lean = 0.55 } = o;
  const R = mulberry32(seed);
  const pal = (colors || terrain.palette.grass).map((c) => new THREE.Color(c));
  // ---- clump geometry
  const vpb = segs * 2 + 1, nv = clump * vpb;
  const pos = new Float32Array(nv * 3), b0 = new Float32Array(nv * 4), b1 = new Float32Array(nv * 4), idx = [];
  for (let b = 0; b < clump; b++) {
    const ang = R() * Math.PI * 2, rr = Math.sqrt(R()) * 0.2 * (b ? 1 : 0.3);
    const ox = Math.cos(ang) * rr, oz = Math.sin(ang) * rr, yaw = R() * Math.PI * 2, hs = 0.55 + R() * 0.65, ln = 0.3 + R() * 0.7, rn = R();
    for (let v = 0; v < vpb; v++) {
      const k = b * vpb + v, row = v < segs * 2 ? v >> 1 : segs, side = v < segs * 2 ? (v & 1 ? 1 : -1) : 0;
      pos[k * 3] = ox; pos[k * 3 + 1] = (row / segs) * height; pos[k * 3 + 2] = oz;
      b0.set([ox, oz, yaw, hs], k * 4); b1.set([side, row / segs, ln, rn], k * 4);
    }
    const o0 = b * vpb;
    for (let r = 0; r < segs - 1; r++) { const a = o0 + r * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const a = o0 + (segs - 1) * 2; idx.push(a, a + 1, o0 + segs * 2);
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aB0", new THREE.BufferAttribute(b0, 4));
  geo.setAttribute("aB1", new THREE.BufferAttribute(b1, 4));
  geo.setIndex(idx);
  // ---- instances
  const want = Math.ceil((count * quality) / clump), sample = areaSampler(terrain, area, R);
  const iP = new Float32Array(want * 4), iQ = new Float32Array(want * 4), nrm = new THREE.Vector3();
  let n = 0;
  for (let tries = 0; n < want && tries < want * 4; tries++) {
    const s = sample(); if (!s) continue; const [x, z] = s;
    if (terrain.normalAt(x, z, nrm).y < maxSlope) continue;
    if (avoidPaths && terrain.pathAt) {
      const p = terrain.pathAt(x, z);
      if (p.d < p.hw + (p.kind === "road" ? 1.5 : p.kind === "rail" ? 2.2 : -0.2) + R() * 0.6) {
        if (!(p.kind === "dirt" && p.d < p.hw * 0.25 && R() < 0.5)) continue; // grassy crown on dirt tracks
      }
    }
    iP.set([x, terrain.heightAt(x, z) - 0.02, z, R() * Math.PI * 2], n * 4);
    iQ.set([0.75 + R() * 0.5, R(), R(), 0.6 + R() * 0.8], n * 4);
    n++;
  }
  geo.setAttribute("iP", new THREE.InstancedBufferAttribute(iP.subarray(0, n * 4), 4));
  geo.setAttribute("iQ", new THREE.InstancedBufferAttribute(iQ.subarray(0, n * 4), 4));
  geo.instanceCount = n;

  const U = {
    uTime: { value: 0 }, uWind: { value: wind === true ? 1 : wind === false ? 0 : wind }, uH: { value: 1 }, uW: { value: width }, uFar: { value: fadeFar },
    uWindDir: { value: new THREE.Vector2(...windDir).normalize() }, uLean: { value: lean },
    uC0: { value: pal[0] }, uC1: { value: pal[1] }, uC2: { value: pal[2] },
  };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", /* glsl */`#include <common>
attribute vec4 aB0; attribute vec4 aB1; attribute vec4 iP; attribute vec4 iQ;
uniform float uTime, uWind, uH, uW, uFar, uLean; uniform vec2 uWindDir; uniform vec3 uC0, uC1, uC2;
varying vec3 vGC; varying float vGT;`)
      .replace("#include <beginnormal_vertex>", /* glsl */`
  vec3 root = iP.xyz;
  float camD = distance(root, cameraPosition);
  float dens = 1.0 - smoothstep(uFar*0.25, uFar, camD);
  float keep = step(iQ.z, dens);
  float cy = cos(iP.w), sy = sin(iP.w);
  vec2 off = vec2(cy*aB0.x - sy*aB0.y, sy*aB0.x + cy*aB0.y);
  float th = aB0.z + iP.w; vec2 f = vec2(sin(th), cos(th)); vec2 sd = vec2(f.y, -f.x);
  float t = aB1.y;
  float H = 0.35 * uH * aB0.w * iQ.x * keep * ${(height / 0.35).toFixed(4)};
  float wdt = uW * (1.0 - t*0.85) * (1.0 + 2.2*camD/uFar) * keep * (0.8 + 0.4*aB1.w);
  float ph = uTime*1.9 + dot(root.xz, vec2(0.23, 0.17)) + aB1.w*1.5;
  float gust = 0.5 + 0.5*sin(uTime*0.6 - dot(root.xz, uWindDir)*0.05);
  float sway = (sin(ph)*0.6 + sin(ph*2.7 + 1.3)*0.25) * (0.4 + 0.6*gust) * uWind;
  vec2 lean2 = f * aB1.z * iQ.w * uLean + uWindDir * (0.45*gust + 0.25*sway) * uWind;
  float bend = clamp(length(lean2), 0.0, 1.3); vec2 bd = lean2 / max(bend, 1e-4);
  float hy = H * t * (1.0 - 0.38*bend*t);
  float hx = H * bend * t * t * 0.75;
  vec3 gp = root + vec3(off.x, 0.0, off.y) + vec3(sd.x, 0.0, sd.y) * aB1.x * wdt + vec3(bd.x, 0.0, bd.y) * hx + vec3(0.0, hy, 0.0);
  vec3 fn = vec3(f.x, 0.0, f.y); if (dot(fn.xz, cameraPosition.xz - root.xz) < 0.0) fn = -fn;
  vec3 objectNormal = normalize(fn*0.75 + vec3(0.0, 0.85, 0.0) - vec3(bd.x, 0.0, bd.y)*0.3*t);
  float cv = fract(iQ.y*7.31 + aB1.w*3.7);
  vec3 gc = mix(uC0, uC1, smoothstep(0.0, 0.6, t));
  gc = mix(gc, uC2, smoothstep(0.4, 1.0, t) * (0.15 + 0.85*iQ.y*aB1.w));
  gc *= mix(0.55, 1.0, smoothstep(0.0, 0.5, t));                 // self-shadowed base
  gc *= 0.62 + 0.62*cv*cv;
  gc = mix(gc, gc*vec3(1.12, 1.04, 0.62), step(0.82, cv)*0.6);   // a few dry, yellower blades
  gc = mix(gc, gc*vec3(0.8, 1.0, 1.0), step(cv, 0.15)*0.5);       // a few blue-green ones
  vGC = gc; vGT = t;`)
      .replace("#include <begin_vertex>", "vec3 transformed = gp;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGC; varying float vGT;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = vGC;")
      .replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("normal *= faceDirection;", ""))
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGC * 0.07 * vGT;");
  };
  mat.customProgramCacheKey = () => "grass-v2-" + height;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.name = "grass";
  mesh.uniforms = U;
  mesh.update = (t) => { U.uTime.value = t; };
  return mesh;
}

// ------------------------------------------------------------------ TREE geometry builders
function withColor(g, fn) {
  g.deleteAttribute("uv");
  const p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), col, i); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
function trunkGeo(r0, r1, h, R, bend = 0.15, color = "#5a4030") {
  const g = new THREE.CylinderGeometry(r1, r0, h, 9, 5); g.translate(0, h / 2 - 0.3, 0);
  const p = g.attributes.position, bx = (R() - 0.5) * bend, bz = (R() - 0.5) * bend;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + bx * y * y / h); p.setZ(i, p.getZ(i) + bz * y * y / h); }
  g.computeVertexNormals();
  const c0 = new THREE.Color(color);
  return withColor(g, (x, y, z, c) => c.copy(c0).multiplyScalar(0.8 + 0.25 * Math.sin(y * 3 + x * 9)));
}

function pineTier(R, n3, Rr, h, y0, snow, cols) {
  const A = 32, S = snow ? [0, 0.07, 0.17, 0.3, 0.46, 0.66, 0.84] : [0, 0.1, 0.25, 0.45, 0.7];
  const pos = [], col = [], idx = [], c = new THREE.Color(), ph = R() * 10, k1 = 8 + Math.floor(R() * 5);
  const push = (x, y, z, cc) => { pos.push(x, y, z); col.push(cc.r, cc.g, cc.b); return pos.length / 3 - 1; };
  for (let r = 0; r < S.length; r++) {
    const s = S[r];
    for (let a = 0; a < A; a++) {
      const ang = (a / A) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
      const sp = Math.sin(ang * k1 + ph), jag = 0.2 * Math.sign(sp) * Math.pow(Math.abs(sp), 0.6) + 0.08 * Math.sin(ang * 19 + ph * 2.1) + 0.12 * n3(ca * 1.3, sa * 1.3, y0 * 0.4);
      const rad = Rr * Math.pow(1 - s, 1.3) * (1 + jag * (1 - s));
      let y = y0 + h * s - (1 - s) * Math.max(0, sp) * h * 0.12;
      const nz = n3(ca * 2.2, sa * 2.2, y0 + 3.3);
      c.copy(cols.dark).lerp(cols.light, clamp(0.2 + s * 0.55 + nz * 0.25, 0, 1));
      if (snow) {
        const m = sstep(0.1, 0.2, s + 0.07 * Math.sin(ang * 5 + ph) + 0.06 * nz - 0.06 * Math.max(0, sp)) * sstep(-0.7, -0.3, nz);
        c.lerp(cols.snow, m); y += m * 0.08;
      }
      push(ca * rad, y, sa * rad, c);
    }
  }
  c.copy(snow ? cols.snow : cols.light);
  const apex = push(0, y0 + h, 0, c);
  for (let r = 0; r < S.length - 1; r++) for (let a = 0; a < A; a++) {
    const A0 = r * A + a, B0 = r * A + (a + 1) % A, C0 = (r + 1) * A + a, D0 = (r + 1) * A + (a + 1) % A;
    idx.push(A0, C0, B0, B0, C0, D0);
  }
  const L = (S.length - 1) * A;
  for (let a = 0; a < A; a++) idx.push(L + a, apex, L + (a + 1) % A);
  // underside (dark, slightly concave)
  const u0 = pos.length / 3;
  c.copy(cols.dark).multiplyScalar(0.55);
  for (let a = 0; a < A; a++) push(pos[a * 3] * 0.97, pos[a * 3 + 1] - 0.02, pos[a * 3 + 2] * 0.97, c);
  const uc = push(0, y0 + h * 0.25, 0, c);
  for (let a = 0; a < A; a++) idx.push(u0 + a, u0 + (a + 1) % A, uc);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function pineGeo(R, n3, snow, kind) {
  const H = 9 + R() * 4, trunkH = H * 0.14, tiers = 8 + Math.floor(R() * 3);
  const cols = { dark: new THREE.Color(snow ? "#1d3b2c" : "#1f3d24"), light: new THREE.Color(snow ? "#3f7357" : "#4b7f3a"), snow: new THREE.Color("#f3f6ff") };
  const parts = [];
  const R0 = (2.4 + R() * 0.6) * (kind === "slim" ? 0.75 : 1);
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1);
    const rr = lerp(R0, 0.45, Math.pow(t, 0.9)) * (0.9 + R() * 0.2);
    const h = lerp(2.4, 1.5, t);
    const y0 = trunkH + t * (H - trunkH - 1.5);
    parts.push(pineTier(R, n3, rr, h, y0, snow, cols));
  }
  return { foliage: mergeGeometries(parts), trunk: trunkGeo(0.32, 0.14, trunkH + 2.5, R, 0.05, "#4f3a2a") };
}

function blobCrown(R, n3, center, radii, nb, cols, opt = {}) {
  const parts = [], c = new THREE.Color(), cv = new THREE.Vector3(...center);
  for (let b = 0; b < nb; b++) {
    let dir, r;
    if (b === 0) { dir = new THREE.Vector3(0, 0, 0); r = 0.62; }
    else {
      const a = R() * Math.PI * 2, y = lerp(-0.35, 0.95, R());
      dir = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)).multiplyScalar(0.6 + R() * 0.15);
      r = 0.36 + R() * 0.2;
    }
    const bc = new THREE.Vector3(dir.x * radii[0], dir.y * radii[1], dir.z * radii[2]).add(cv);
    const rr = r * Math.min(radii[0], radii[1]) * (opt.blobScale || 1);
    let g = new THREE.IcosahedronGeometry(rr, opt.detail ?? 3);
    g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g);
    const p = g.attributes.position, hue = (R() - 0.5) * 0.06, lit = 0.85 + R() * 0.3;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const nn = v.clone().normalize();
      const w = v.clone().add(bc);
      const d = n3(w.x * 0.55, w.y * 0.55, w.z * 0.55) * 0.22 + n3(w.x * 1.6, w.y * 1.6, w.z * 1.6) * 0.12 + Math.abs(n3(w.x * 3.4, w.y * 3.4, w.z * 3.4)) * 0.1;
      v.addScaledVector(nn, d * rr).multiply(new THREE.Vector3(1, opt.squash ?? 0.88, 1)).add(bc);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    // soft "cloud" normals: blend towards the crown-centre direction (light wraps the whole canopy)
    const nA = g.attributes.normal, cn = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); cn.copy(v).sub(cv).multiply(new THREE.Vector3(1 / radii[0], 1 / radii[1], 1 / radii[2])).normalize();
      const gn = new THREE.Vector3().fromBufferAttribute(nA, i).lerp(cn, 0.55).normalize(); nA.setXYZ(i, gn.x, gn.y, gn.z);
    }
    withColor(g, (x, y, z, cc) => {
      const up = clamp((y - cv.y) / radii[1] * 0.5 + 0.5, 0, 1);
      const out = clamp(Math.hypot(x - cv.x, (y - cv.y) * 0.8, z - cv.z) / Math.max(radii[0], radii[1]), 0, 1.2);
      cc.copy(cols.dark).lerp(cols.mid, clamp(up * 0.9 + out * 0.35 - 0.15, 0, 1)).lerp(cols.light, clamp((up - 0.55) * 1.6 * out, 0, 1));
      cc.offsetHSL(hue, 0, 0).multiplyScalar(lit);
    });
    parts.push(g);
  }
  return mergeGeometries(parts);
}

function broadleafGeo(R, n3, poplar = false) {
  if (poplar) {
    const H = 11 + R() * 3, cols = { dark: new THREE.Color("#264a1c"), mid: new THREE.Color("#4f8a2e"), light: new THREE.Color("#9fc25a") };
    return { foliage: blobCrown(R, n3, [0, H * 0.55, 0], [1.5, H * 0.42, 1.5], 12, cols, { detail: 2, squash: 1, blobScale: 2.6 }), trunk: trunkGeo(0.25, 0.12, H * 0.5, R, 0.05) };
  }
  const cols = { dark: new THREE.Color("#2a4d1c"), mid: new THREE.Color("#4f8c2c"), light: new THREE.Color("#a8c95c") };
  const cy = 2.6 + R() * 0.7, cr = 3.3 + R() * 0.8;
  const trunk = [trunkGeo(0.45, 0.24, cy + 2.2, R, 0.25, "#6b5440")];
  for (let b = 0; b < 4; b++) { // branches into the crown
    const a = (b / 4) * Math.PI * 2 + R(), len = 1.6 + R() * 0.6;
    const g = new THREE.CylinderGeometry(0.06, 0.14, len, 6, 1); g.translate(0, len / 2, 0);
    g.rotateZ(0.6 + R() * 0.2); g.rotateY(a); g.translate(0, cy - 0.2, 0);
    trunk.push(withColor(g, (x, y, z, c) => c.set("#5b4331")));
  }
  trunk.forEach((g) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); });
  return { foliage: blobCrown(R, n3, [0, cy + cr * 0.62, 0], [cr, cr * 0.75, cr], 20, cols, { detail: 2, blobScale: 0.85 }), trunk: mergeGeometries(trunk) };
}

function foliageMaterial(freq = 2.4, bump = 0.55) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLP = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLP;\n" + GLSL_NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 lq = vLP*${freq.toFixed(2)}; float ln = tN3(lq), ln2 = tN3(lq*2.3+7.1);
      diffuseColor.rgb *= 0.62 + 0.7*(ln*0.55 + ln2*0.45);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      normal = normalize(normal + (vec3(ln, ln2, tN3(lq*1.7+3.3)) - 0.5) * ${bump.toFixed(2)});`);
  };
  m.customProgramCacheKey = () => "foliage-" + freq + "-" + bump;
  return m;
}

/** instanced trees. kind: pine | broadleaf | snowpine | poplar. area as scatterGrass, or points:[[x,z,scale?],...].
 *  returns Group (userData.positions = placed [x,y,z,scale]) */
export function scatterTrees(terrain, o = {}) {
  const { kind = "pine", count = 60, area, minDist = 6, seed = (terrain.seed || 1) * 17 + 3, variants = 3, scale = [0.8, 1.25], points, maxSlope = 0.72, pathMargin = 3, avoidFlat = true } = o;
  const R = mulberry32(seed + kind.length * 101), n3 = createNoise3D(mulberry32(seed + 999));
  // ---- placement
  const placed = [];
  if (points) for (const p of points) placed.push([p[0], terrain.heightAt(p[0], p[1]), p[1], p[2] ?? lerp(scale[0], scale[1], R())]);
  else {
    const sample = areaSampler(terrain, area, R), cell = minDist, grid = new Map(), nrm = new THREE.Vector3();
    const key = (x, z) => Math.floor(x / cell) + "," + Math.floor(z / cell);
    for (let t = 0; placed.length < count && t < count * 40; t++) {
      const s = sample(); if (!s) continue; const [x, z] = s;
      if (terrain.normalAt(x, z, nrm).y < maxSlope) continue;
      if (terrain.pathAt) { const p = terrain.pathAt(x, z); if (p.d < p.hw + pathMargin) continue; }
      if (avoidFlat && terrain.inFlat && terrain.inFlat(x, z, 2)) continue;
      let ok = true; const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
      for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1 && ok; j++) for (const q of grid.get(cx + i + "," + (cz + j)) || []) if (Math.hypot(q[0] - x, q[2] - z) < minDist) { ok = false; break; }
      if (!ok) continue;
      const e = [x, terrain.heightAt(x, z), z, lerp(scale[0], scale[1], R())];
      placed.push(e); const k = key(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(e);
    }
  }
  // ---- geometry variants
  const vars = [];
  for (let v = 0; v < variants; v++) {
    vars.push(kind === "pine" ? pineGeo(R, n3, false, v === 2 ? "slim" : "") : kind === "snowpine" ? pineGeo(R, n3, true, v === 2 ? "slim" : "") : broadleafGeo(R, n3, kind === "poplar"));
  }
  const isPine = kind === "pine" || kind === "snowpine";
  const fMat = foliageMaterial(isPine ? 3.2 : 3.0, isPine ? 0.35 : 0.75), bMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  const group = new THREE.Group(); group.name = "trees-" + kind;
  const buckets = vars.map(() => []);
  placed.forEach((p, i) => buckets[Math.floor(R() * variants) % variants].push(p));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  vars.forEach((vg, vi) => {
    const list = buckets[vi]; if (!list.length) return;
    const fm = new THREE.InstancedMesh(vg.foliage, fMat, list.length), tm = new THREE.InstancedMesh(vg.trunk, bMat, list.length);
    list.forEach((p, i) => {
      const sc = p[3];
      Q.setFromAxisAngle(up, R() * Math.PI * 2); V.set(p[0], p[1] - 0.15 * sc, p[2]); S.set(sc * (0.92 + R() * 0.16), sc, sc * (0.92 + R() * 0.16));
      M.compose(V, Q, S); fm.setMatrixAt(i, M); tm.setMatrixAt(i, M);
      { const lit = 0.88 + R() * 0.24, hh = (R() - 0.5) * 0.12; col.setRGB(lit * (1 + hh), lit, lit * (1 - hh)); } fm.setColorAt(i, col);
    });
    for (const m of [fm, tm]) { m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); }
  });
  group.userData.positions = placed;
  return group;
}

// ------------------------------------------------------------------ ROCKS
export function scatterRocks(terrain, o = {}) {
  const { count = 40, area, size = [0.4, 2.2], seed = (terrain.seed || 1) * 7 + 1, color = "#8a8478", variants = 4, sink = 0.3 } = o;
  const R = mulberry32(seed), n3 = createNoise3D(R), sample = areaSampler(terrain, area, R);
  const geos = [];
  for (let v = 0; v < variants; v++) {
    let g = new THREE.IcosahedronGeometry(1, 3); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g);
    const p = g.attributes.position, sy = 0.5 + R() * 0.35, ph = R() * 50;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const d = 1 + n3(x * 0.9 + ph, y * 0.9, z * 0.9) * 0.3 + n3(x * 2.5, y * 2.5 + ph, z * 2.5) * 0.1;
      p.setXYZ(i, x * d, Math.max(y * d * sy, -0.2), z * d);
    }
    g.computeVertexNormals();
    const c0 = new THREE.Color(color);
    withColor(g, (x, y, z, c) => c.copy(c0).multiplyScalar(0.75 + 0.3 * (y + 0.5) + 0.15 * n3(x * 3, y * 3, z * 3)));
    geos.push(g);
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const group = new THREE.Group(); group.name = "rocks";
  const lists = geos.map(() => []);
  for (let k = 0; k < count; k++) {
    const s = sample(); if (!s) continue; const [x, z] = s;
    if (terrain.pathAt) { const p = terrain.pathAt(x, z); if (p.d < p.hw + 1.5) continue; }
    lists[k % variants].push([x, terrain.heightAt(x, z), z, lerp(size[0], size[1], Math.pow(R(), 2))]);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  geos.forEach((g, vi) => {
    const L = lists[vi]; if (!L.length) return;
    const m = new THREE.InstancedMesh(g, mat, L.length);
    L.forEach((p, i) => { E.set((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.3); Q.setFromEuler(E); V.set(p[0], p[1] - sink * p[3], p[2]); S.set(p[3] * (0.8 + R() * 0.5), p[3], p[3] * (0.8 + R() * 0.5)); M.compose(V, Q, S); m.setMatrixAt(i, M); });
    m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); group.add(m);
  });
  return group;
}

// ------------------------------------------------------------------ RIDGES (far mountain silhouettes)
const RIDGE_VS = /* glsl */ `
attribute float aT; attribute float aL;
varying vec3 vN; varying float vT; varying float vL; varying vec3 vP;
void main(){ vN = normalize(mat3(modelMatrix)*normal); vT = aT; vL = aL; vP = position;
  gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); }`;
const RIDGE_FS = /* glsl */ `
uniform vec3 uColor, uColor2, uHaze, uSnow, uSunDir, uSunCol; uniform float uSnowLine, uLayers, uHazeNear, uHazeFar, uBaseHaze;
varying vec3 vN; varying float vT; varying float vL; varying vec3 vP;
${GLSL_NOISE}
void main(){
  vec3 n = normalize(vN);
  float lam = max(dot(n, uSunDir), 0.0);
  float lf = vL / max(uLayers - 1.0, 1.0);
  vec3 base = mix(uColor, uColor2, lf);
  float gully = tN2(vP.xz*0.02 + vP.y*0.03);
  float sl = length(uSunCol); float amb = 0.55 * clamp(sl * sl * 1.4, 0.08, 1.0);   // night: hills darken with the (moon) sun
  vec3 c = base * (amb + 0.75*lam*uSunCol*clamp(sl, 0.2, 1.0)) * (0.85 + 0.3*gully);
  float sn = smoothstep(uSnowLine - 0.06, uSnowLine + 0.02, vT + (tN2(vP.xz*0.03)-0.5)*0.25 + n.y*0.12 - 0.06);
  c = mix(c, uSnow * (0.62 + 0.55*lam), sn);
  float haze = mix(uHazeNear, uHazeFar, lf) + (1.0 - smoothstep(0.0, 0.8, vT)) * uBaseHaze;
  gl_FragColor = vec4(mix(c, uHaze, clamp(haze, 0.0, 1.0)), 1.0);
}`;

/** rings of distant mountains. opts: layers, color (near layer), color2 (far layer), haze (fog/sky colour),
 *  distance (first ring radius, m), height (first ring peak height), snowLine (0..1 of local height, >1 = none),
 *  center [x,z], y (base elevation), look (Look instance: pulls haze colour + sun), follow (ring follows camera xz).
 *  returns Group with .update(camera) */
export function makeRidges(o = {}) {
  const { layers = 3, color = "#5d7186", color2, haze, distance = 700, height, snowLine = 2, center = [0, 0], y = -20, seed = 3, look, follow = false, segments = 720, rows = 14, sharp = 0.3, round = false } = o;   // round: soft rolling hills instead of ridged peaks
  const R = mulberry32(seed * 131 + 17), n2 = createNoise2D(R), n3 = createNoise3D(R);
  const H0 = height ?? distance * 0.11;
  const pos = [], t = [], L = [], idx = [];
  for (let l = 0; l < layers; l++) {
    const rad = distance * (1 + l * 0.38), Hl = H0 * (1 + l * 0.55), ph = l * 17.3, v0 = pos.length / 3;
    const fr = 2.2 + l * 0.6;
    for (let r = 0; r <= rows; r++) {
      const tt = r / rows;
      for (let a = 0; a < segments; a++) {
        const ang = (a / segments) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        let rid = 0, amp = 0.5, f = fr, nm = 0;
        for (let k = 0; k < (round ? 2 : 4); k++) { const nz = n2(ca * f + ph + k * 3.1, sa * f - ph); let v = round ? 0.5 + 0.5 * nz : 1 - Math.abs(nz); v = Math.pow(v, round ? 1.0 : 1.2 + sharp); rid += amp * v; nm += amp; amp *= 0.45; f *= 2.05; }
        rid /= nm;
        const top = Hl * (0.18 + 0.95 * rid) * (0.65 + 0.35 * (0.5 + 0.5 * n2(ca * 0.8 + ph, sa * 0.8)));
        const yy = y + tt * (top - y) ;
        const gull = n3(ca * 9 + ph, sa * 9, tt * 2.5) * Hl * 0.08 * tt;
        const rr = rad - (1 - tt) * Hl * 1.6 + gull;
        pos.push(center[0] + ca * rr, yy, center[1] + sa * rr); t.push(clamp((yy - y) / (Hl - y), 0, 1)); L.push(l);
      }
    }
    for (let r = 0; r < rows; r++) for (let a = 0; a < segments; a++) {
      const A0 = v0 + r * segments + a, B0 = v0 + r * segments + (a + 1) % segments, C0 = A0 + segments, D0 = B0 + segments;
      idx.push(A0, B0, C0, B0, D0, C0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(t, 1));
  g.setAttribute("aL", new THREE.Float32BufferAttribute(L, 1));
  g.setIndex(idx); g.computeVertexNormals();
  // the ring faces the centre: flip normals inward for lighting
  const nA = g.attributes.normal;
  const hazeCol = new THREE.Color(haze || (look ? look.p.fog : "#c3d8ee"));
  const U = {
    uColor: { value: new THREE.Color(color) }, uColor2: { value: new THREE.Color(color2 || color).lerp(hazeCol, color2 ? 0 : 0.35) },
    uHaze: { value: hazeCol }, uSnow: { value: new THREE.Color("#f4f6ff") }, uSunDir: { value: new THREE.Vector3(0.4, 0.6, 0.3).normalize() },
    uSunCol: { value: new THREE.Color(1, 1, 1) }, uSnowLine: { value: snowLine }, uLayers: { value: layers },
    uHazeNear: { value: o.hazeNear ?? 0.45 }, uHazeFar: { value: o.hazeFar ?? 0.78 }, uBaseHaze: { value: o.baseHaze ?? 0.9 },
  };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: RIDGE_VS, fragmentShader: RIDGE_FS, fog: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = "ridges"; mesh.userData.noAO = true;
  const group = new THREE.Group(); group.add(mesh); group.name = "ridges";
  group.uniforms = U;
  group.update = (camera) => {
    if (look) { look.sunDir(U.uSunDir.value); U.uSunCol.value.copy(look.sun.color).multiplyScalar(Math.min(1.2, look.sun.intensity / 3)); if (!haze) U.uHaze.value.set(look.p.fog); }
    if (follow && camera) group.position.set(camera.position.x, 0, camera.position.z);
  };
  group.update();
  return group;
}
