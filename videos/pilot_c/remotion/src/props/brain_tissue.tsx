// Wet brain tissue for S3a/S3b/S4: whole brain (two hemispheres + cerebellum), torn pieces, slime strands,
// blood puddle, droplets, bronze bowl, wicker basket and small analytic "physics" helpers.
// Everything is deterministic (seeded noise) and built once per seed (module cache), animation is pure f(frame).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng, clamp01 } from '../core/cam';
import { canvasTex, fbm, lin, noiseTex } from '../core/tex';

// ---------------------------------------------------------------- noise
/** seeded 3D gradient (Perlin) noise, roughly -1..1 */
export function makeNoise(seed: number) {
  const r = rng(seed * 7919 + 13);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const p = new Uint8Array(512); for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h: number, x: number, y: number, z: number) => {
    const hh = h & 15; const u = hh < 8 ? x : y; const v = hh < 4 ? y : hh === 12 || hh === 14 ? x : z;
    return ((hh & 1) ? -u : u) + ((hh & 2) ? -v : v);
  };
  const L = (a: number, b: number, t: number) => a + t * (b - a);
  return (x: number, y: number, z: number) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return L(L(L(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u), L(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u), v),
      L(L(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u), L(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  };
}
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// colour ramp (linear RGB, from the Blender brain recipe, pushed a bit wetter / more saturated)
const C_FURROW = [0.09, 0.006, 0.01];
const C_MID = [0.42, 0.12, 0.12];
const C_RIDGE = [0.74, 0.42, 0.40];
const C_BLOOD = [0.28, 0.01, 0.015];
const C_TORN_A = [0.035, 0.002, 0.004];
const C_TORN_B = [0.16, 0.012, 0.016];
function gyriColor(d: number, blot: number, out: number[]) {
  d = Math.pow(d, 1.6);
  let c = d < 0.5 ? mix3(C_FURROW, C_MID, smooth(0, 0.5, d)) : mix3(C_MID, C_RIDGE, smooth(0.5, 1, d));
  c = mix3(c, C_BLOOD, 0.75 * smooth(0.25, 0.6, blot));
  out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
}
/** ridged gyri field: 0 in the furrow, 1 on the rounded gyrus. Domain warped so sulci meander. */
function gyri(n: (x: number, y: number, z: number) => number, x: number, y: number, z: number, freq: number, fine = 0.06) {
  const wx = x * freq, wy = y * freq, wz = z * freq;
  const k = 0.9;
  const qx = wx + k * n(wx * 0.5 + 11, wy * 0.5, wz * 0.5);
  const qy = wy + k * n(wx * 0.5, wy * 0.5 + 23, wz * 0.5);
  const qz = wz + k * n(wx * 0.5, wy * 0.5, wz * 0.5 + 37);
  return Math.abs(n(qx, qy, qz)) + fine * Math.abs(n(qx * 2.3, qy * 2.3, qz * 2.3));
}

function sphere(detail: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  return g;
}
/** spherical uv from direction (for the fine bump texture) */
function setUv(g: THREE.BufferGeometry, dirs: Float32Array) {
  const n = dirs.length / 3; const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = dirs[i * 3], y = dirs[i * 3 + 1], z = dirs[i * 3 + 2];
    uv[i * 2] = 0.5 + Math.atan2(z, x) / (2 * Math.PI); uv[i * 2 + 1] = 0.5 + Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ---------------------------------------------------------------- material
const matCache = new Map<string, THREE.Material>();
/** wet brain tissue: vertex-colour ramp + fine slimy bump, strong clear coat, reddish sheen, faint fake-SSS emissive */
export function tissueMat(kind: 'brain' | 'piece' = 'brain') {
  const k = 'tissue' + kind;
  if (matCache.has(k)) return matCache.get(k)! as THREE.MeshPhysicalMaterial;
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: kind === 'piece' ? 0.32 : 0.38, metalness: 0,
    clearcoat: 1, clearcoatRoughness: kind === 'piece' ? 0.12 : 0.06,
    sheen: 0.45, sheenColor: lin(0.9, 0.35, 0.35), sheenRoughness: 0.35,
    specularIntensity: 0.9, specularColor: lin(1, 0.85, 0.85),
    emissive: lin(0.05, 0.004, 0.006), emissiveIntensity: 1,
    envMapIntensity: 1.6,
  });
  matCache.set(k, m);
  return m;
}
export function slimeMat() {
  const k = 'slime';
  if (matCache.has(k)) return matCache.get(k)! as THREE.MeshPhysicalMaterial;
  const m = new THREE.MeshPhysicalMaterial({
    color: lin(0.55, 0.16, 0.16), roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.82,
    emissive: lin(0.1, 0.01, 0.01), sheen: 0.5, sheenColor: lin(1, 0.5, 0.5), envMapIntensity: 1.8,
  });
  matCache.set(k, m); return m;
}
export function bloodMat() {
  const k = 'blood';
  if (matCache.has(k)) return matCache.get(k)! as THREE.MeshPhysicalMaterial;
  const m = new THREE.MeshPhysicalMaterial({
    color: lin(0.07, 0.001, 0.003), roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.8,
    emissive: lin(0.025, 0.0, 0.0), envMapIntensity: 1.2,
  });
  matCache.set(k, m); return m;
}

// ---------------------------------------------------------------- whole brain
const geoCache = new Map<string, THREE.BufferGeometry>();
/** one hemisphere in "upright head" space (x right, y up, z face). side = +1 / -1. Metres. */
function hemisphereGeo(side: number, seed: number) {
  const key = `hemi${side}_${seed}`;
  if (geoCache.has(key)) return geoCache.get(key)!;
  const g = sphere(110);
  const n = makeNoise(seed + (side > 0 ? 1 : 2));
  const nb = makeNoise(seed + 50);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const cnt = pos.count; const col = new Float32Array(cnt * 3); const dirs = new Float32Array(cnt * 3);
  const c = [0, 0, 0];
  for (let i = 0; i < cnt; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    dirs.set([x, y, z], i * 3);
    // base shape: half-ellipsoid, flat medial face, frontal lobe rounded lower, flatter base, temporal bulge
    let rx = 0.036, ry = 0.046, rz = 0.068;
    const medial = x * side < 0;
    if (medial) rx *= 0.28;
    if (y < 0) ry *= 0.62 - 0.12 * Math.max(0, -z);           // flat base, occipital tucks
    if (z > 0) ry *= 1 - 0.18 * z * z;                           // front a bit lower
    const temporal = Math.exp(-((y + 0.45) ** 2) / 0.08 - ((z - 0.15) ** 2) / 0.15) * (medial ? 0 : 1);
    rx *= 1 + 0.22 * temporal;
    const lump = 1 + 0.04 * n(x * 1.5, y * 1.5, z * 1.5);
    let px = x * rx * lump, py = y * ry * lump, pz = z * rz * lump;
    // gyri / sulci (not on the medial face, which is hidden in the fissure)
    const gr = gyri(n, px * 80, py * 80, pz * 80, 1.0);
    const d = Math.sqrt(smooth(0.0, 0.42, gr));      // rounded sausage-like gyri
    const fold = medial ? 0.25 : 1;
    const depth = 0.005 * fold;
    // lateral (Sylvian) fissure: a deeper groove separating the temporal lobe
    const syl = medial ? 0 : Math.exp(-((y + 0.12 - 0.25 * z) ** 2) / 0.004) * smooth(-0.4, 0.2, z) * (1 - smooth(0.55, 0.8, z));
    const disp = -depth * (1 - d) - 0.004 * syl;
    px += x * disp; py += y * disp; pz += z * disp;
    pos.setXYZ(i, px + side * 0.0365, py, pz);
    const blot = 0.5 + 0.5 * nb(px * 30, py * 30, pz * 30);
    gyriColor(Math.min(smooth(0.0, 0.5, gr), 1 - 0.8 * syl), blot, c);
    col.set(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  setUv(g, dirs);
  g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
}
function cerebellumGeo(seed: number) {
  const key = 'cereb' + seed;
  if (geoCache.has(key)) return geoCache.get(key)!;
  const g = sphere(70); const n = makeNoise(seed + 9);
  const pos = g.attributes.position as THREE.BufferAttribute; const cnt = pos.count;
  const col = new Float32Array(cnt * 3); const dirs = new Float32Array(cnt * 3); const c = [0, 0, 0];
  for (let i = 0; i < cnt; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    dirs.set([x, y, z], i * 3);
    // fine parallel folia
    const s = Math.abs(Math.sin((y * 34 + 2.2 * n(x * 2.5, y * 2.5, z * 2.5)) ));
    const d = smooth(0.0, 0.5, s);
    const r = 1 - 0.02 * (1 - d) - 0.12 * Math.exp(-(x * x) / 0.01) * (y > 0 ? 1 : 0.3); // vermis notch
    pos.setXYZ(i, x * 0.05 * r, y * 0.022 * r, z * 0.03 * r);
    gyriColor(0.45 + 0.2 * d, 0.3, c); col.set(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); setUv(g, dirs); g.computeVertexNormals();
  geoCache.set(key, g); return g;
}

/** whole brain in upright-head space, origin = centre of the cerebrum. ~0.145 long, 0.15 wide. */
export const Brain: React.FC<{ seed?: number; scale?: number | THREE.Vector3Tuple; position?: [number, number, number]; rotation?: [number, number, number] }> =
  ({ seed = 3, scale = 1, position, rotation }) => {
  const mat = useMemo(() => tissueMat('brain'), []);
  const [l, r, cb] = useMemo(() => [hemisphereGeo(-1, seed), hemisphereGeo(1, seed), cerebellumGeo(seed)], [seed]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={l} material={mat} castShadow receiveShadow />
      <mesh geometry={r} material={mat} castShadow receiveShadow />
      <mesh geometry={cb} material={mat} position={[0, -0.026, -0.044]} rotation={[0.35, 0, 0]} scale={0.85} castShadow receiveShadow />
    </group>
  );
};

// ---------------------------------------------------------------- torn pieces
/** irregular torn chunk of brain: lumpy outer surface with gyri, 2-3 planar tear faces that are darker and fibrous.
 *  size = rough longest radius in metres. Centred at origin. */
export function pieceGeo(seed: number, size = 0.028) {
  const key = `piece${seed}_${size}`;
  if (geoCache.has(key)) return geoCache.get(key)!;
  const r = rng(seed * 31 + 7);
  const g = sphere(48);
  const n = makeNoise(seed);
  const nf = makeNoise(seed + 100);
  const rad = [size, size * (0.62 + 0.2 * r()), size * (0.5 + 0.2 * r())];
  const cuts: { n: THREE.Vector3; o: number }[] = [];
  const nc = 1 + Math.floor(r() * 2);
  for (let k = 0; k < nc; k++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    cuts.push({ n: v, o: 0.42 + 0.3 * r() });
  }
  const pos = g.attributes.position as THREE.BufferAttribute; const cnt = pos.count;
  const col = new Float32Array(cnt * 3); const dirs = new Float32Array(cnt * 3); const c = [0, 0, 0];
  const p = new THREE.Vector3();
  for (let i = 0; i < cnt; i++) {
    p.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    dirs.set([p.x, p.y, p.z], i * 3);
    // lumpy, non-spherical base
    const lump = 1 + 0.32 * n(p.x * 1.1 + 5, p.y * 1.1, p.z * 1.1) + 0.08 * n(p.x * 2.2, p.y * 2.2, p.z * 2.2 + 3);
    p.multiplyScalar(lump);
    let torn = 0;
    for (const cu of cuts) {
      const s = p.dot(cu.n) - cu.o;
      if (s > 0) { p.addScaledVector(cu.n, -s); torn = Math.max(torn, smooth(0, 0.08, s)); }
    }
    if (torn > 0) {
      // fibrous, pitted break face, pushed inward
      const fib = Math.abs(nf(p.x * 4, p.y * 4, p.z * 4)) * 0.18 + 0.03 * Math.abs(nf(p.x * 10, p.y * 10, p.z * 10));
      const dir = cuts.reduce((a, cu) => (p.dot(cu.n) - cu.o > -0.02 ? a.add(cu.n) : a), new THREE.Vector3()).normalize();
      p.addScaledVector(dir, -fib * torn);
      const t = 0.5 + 0.5 * nf(p.x * 6 + 3, p.y * 6, p.z * 6);
      const cc = mix3(C_TORN_A, C_TORN_B, t * 0.8);
      const edge = 1 - torn; const g2 = [0, 0, 0]; gyriColor(0.6, 0.5, g2);
      const m = mix3(cc, g2, edge * 0.6);
      col.set(m, i * 3);
    } else {
      const gr = gyri(n, p.x, p.y, p.z, 2.0, 0);
      const d = Math.pow(smooth(0.0, 0.5, gr), 0.7);
      p.multiplyScalar(1 - 0.13 * (1 - d));
      gyriColor(smooth(0.0, 0.5, gr), 0.5 + 0.5 * nf(p.x * 1.5, p.y * 1.5, p.z * 1.5), c);
      col.set(c, i * 3);
    }
    pos.setXYZ(i, p.x * rad[0], p.y * rad[1], p.z * rad[2]);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); setUv(g, dirs); g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
}

export type PieceProps = {
  seed: number; size?: number;
  position: THREE.Vector3Tuple; rotation?: THREE.Vector3Tuple;
  /** squash: <1 flattens along world Y (keeps volume) */
  squash?: number;
};
export const Piece: React.FC<PieceProps> = ({ seed, size = 0.028, position, rotation = [0, 0, 0], squash = 1 }) => {
  const geo = useMemo(() => pieceGeo(seed, size), [seed, size]);
  const mat = useMemo(() => tissueMat('piece'), []);
  const sx = 1 / Math.sqrt(Math.max(0.2, squash));
  return (
    <group position={position} scale={[sx, squash, sx]}>
      <mesh geometry={geo} material={mat} rotation={rotation} castShadow receiveShadow />
    </group>
  );
};

// ---------------------------------------------------------------- strands, drops, puddles
/** slime / tissue strand hanging between two points (quadratic sag), tapered by drawing two tubes */
export const Strand: React.FC<{ a: THREE.Vector3Tuple; b: THREE.Vector3Tuple; sag?: number; r?: number; mat?: THREE.Material }> =
  ({ a, b, sag = 0.01, r = 0.0011, mat }) => {
  const geo = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const M = A.clone().lerp(B, 0.5); M.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(A, M, B);
    const g = new THREE.TubeGeometry(curve, 24, r, 6, false);
    // taper in the middle (stretched slime)
    const p = g.attributes.position as THREE.BufferAttribute;
    const segs = 25, radial = 7;
    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1); const c = curve.getPoint(t); const k = 0.35 + 0.65 * Math.abs(2 * t - 1) ** 1.5;
      for (let j = 0; j < radial; j++) {
        const idx = i * radial + j; if (idx >= p.count) continue;
        p.setXYZ(idx, c.x + (p.getX(idx) - c.x) * k, c.y + (p.getY(idx) - c.y) * k, c.z + (p.getZ(idx) - c.z) * k);
      }
    }
    g.computeVertexNormals();
    return g;
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag, r]);
  const m = useMemo(() => mat ?? slimeMat(), [mat]);
  return <mesh geometry={geo} material={m} />;
};

/** flattened irregular blood puddle (top at y = 0 local). radius in metres, grow 0..1 */
export const Puddle: React.FC<{ seed?: number; radius?: number; grow?: number; position?: THREE.Vector3Tuple; thick?: number }> =
  ({ seed = 1, radius = 0.04, grow = 1, position = [0, 0, 0], thick = 0.004 }) => {
  const geo = useMemo(() => {
    const n = makeNoise(seed + 300);
    const R = 24, A = 128; // rings, angular segments; polar grid with a single centre vertex (no pole fan artefacts)
    const pos: number[] = [0, 1, 0]; const idx: number[] = [];
    for (let i = 1; i <= R; i++) {
      const rho = i / R; const h = Math.sqrt(Math.max(0, 1 - Math.pow(rho, 8)));
      for (let j = 0; j < A; j++) {
        const a = (j / A) * Math.PI * 2;
        const rr = 1 + 0.22 * n(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0.5) + 0.08 * n(Math.cos(a) * 5, Math.sin(a) * 5, 2);
        pos.push(Math.cos(a) * rho * rr, h, Math.sin(a) * rho * rr);
      }
    }
    for (let j = 0; j < A; j++) idx.push(0, 1 + ((j + 1) % A), 1 + j);
    for (let i = 1; i < R; i++) for (let j = 0; j < A; j++) {
      const a0 = 1 + (i - 1) * A + j, a1 = 1 + (i - 1) * A + ((j + 1) % A), b0 = a0 + A, b1 = a1 + A;
      idx.push(a0, a1, b1, a0, b1, b0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [seed]);
  const s = Math.max(0.001, grow);
  return <mesh geometry={geo} material={bloodMat()} position={position} scale={[radius * s, thick * Math.min(1, s * 1.5), radius * s]} />;
};

/** blood / slime droplet stretched along its velocity */
export const Drop: React.FC<{ position: THREE.Vector3Tuple; vel?: THREE.Vector3Tuple; r?: number; mat?: THREE.Material }> =
  ({ position, vel = [0, -1, 0], r = 0.003, mat }) => {
  const v = new THREE.Vector3(...vel); const sp = v.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), sp > 1e-5 ? v.clone().normalize() : new THREE.Vector3(0, 1, 0));
  const st = 1 + Math.min(2.5, sp * 0.8);
  return (
    <mesh position={position} quaternion={q} scale={[r / Math.sqrt(st), r * st, r / Math.sqrt(st)]} material={mat ?? bloodMat()}>
      <sphereGeometry args={[1, 12, 10]} />
    </mesh>
  );
};

// ---------------------------------------------------------------- bowl + basket
/** bronze bowl, base at y = 0, rim radius ~0.1. Inner bottom at y = 0.008. */
export const BOWL = { rim: 0.1, h: 0.055, inner: 0.009 };
export const BronzeBowl: React.FC<{ position?: THREE.Vector3Tuple; rotation?: THREE.Vector3Tuple; quaternion?: THREE.Quaternion; children?: React.ReactNode }> =
  ({ position, rotation, quaternion, children }) => {
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.04, 0], [0.062, 0.006], [0.08, 0.02], [0.093, 0.037], [0.1, 0.052], [0.104, 0.056], [0.103, 0.06], [0.098, 0.059],
      [0.092, 0.05], [0.083, 0.035], [0.068, 0.02], [0.048, 0.011], [0.0, 0.009]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 96); g.computeVertexNormals(); return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: lin(0.78, 0.48, 0.2), metalness: 1, roughness: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.2,
    roughnessMap: noiseTex('bronzeR', 256, 21, 10, [2, 2], 1.4), bumpMap: noiseTex('bronzeB', 512, 22, 24, [3, 3], 1), bumpScale: 0.25,
    envMapIntensity: 2.4,
  }), []);
  return (
    <group position={position} rotation={rotation} quaternion={quaternion}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {children}
    </group>
  );
};

function weaveTex() {
  return canvasTex('weave', 512, (g, s) => {
    const d = fbm(s, 41, 16, 3);
    const img = g.createImageData(s, s);
    const N = 16; // strips per tile
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const u = (x / s) * N, v = (y / s) * N;
      const iu = Math.floor(u), iv = Math.floor(v);
      const over = (iu + iv) % 2 === 0;
      const fu = u - iu, fv = v - iv;
      const h = over ? Math.sin(Math.PI * fv) * (0.6 + 0.4 * Math.sin(Math.PI * fu)) : Math.sin(Math.PI * fu) * (0.6 + 0.4 * Math.sin(Math.PI * fv));
      const val = Math.max(0, Math.min(255, 255 * (0.15 + 0.7 * h + 0.25 * (d[y * s + x] - 0.5))));
      img.data.set([val, val, val, 255], (y * s + x) * 4);
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [6, 2] });
}
/** wicker basket, base at y = 0, open top at y = 0.3, top radius 0.17 */
export const BASKET = { h: 0.3, rTop: 0.17, rBot: 0.13 };
export const Basket: React.FC<{ position?: THREE.Vector3Tuple }> = ({ position }) => {
  const geo = useMemo(() => {
    const pts = [[0, 0.006], [0.12, 0.004], [0.13, 0.02], [0.145, 0.12], [0.162, 0.25], [0.17, 0.3], [0.182, 0.312], [0.172, 0.322],
      [0.158, 0.3], [0.15, 0.25], [0.134, 0.12], [0.12, 0.03], [0, 0.026]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 80); g.computeVertexNormals(); return g;
  }, []);
  const mat = useMemo(() => {
    const t = weaveTex();
    return new THREE.MeshStandardMaterial({ color: lin(0.36, 0.2, 0.08), roughness: 0.8, bumpMap: t, bumpScale: 4, map: t, side: THREE.DoubleSide });
  }, []);
  return (
    <group position={position}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
    </group>
  );
};

// ---------------------------------------------------------------- analytic physics
/** ballistic arc from p0 (at frame f0) to p1 (at frame f1) under gravity g (m/s^2), fps 24 */
export function arc(p0: THREE.Vector3Tuple, p1: THREE.Vector3Tuple, f0: number, f1: number, f: number, g = 9.8) {
  const T = (f1 - f0) / 24; const t = Math.max(0, Math.min(T, (f - f0) / 24));
  const v0 = [(p1[0] - p0[0]) / T, (p1[1] - p0[1] + 0.5 * g * T * T) / T, (p1[2] - p0[2]) / T];
  return {
    pos: [p0[0] + v0[0] * t, p0[1] + v0[1] * t - 0.5 * g * t * t, p0[2] + v0[2] * t] as THREE.Vector3Tuple,
    vel: [v0[0], v0[1] - g * t, v0[2]] as THREE.Vector3Tuple,
  };
}
/** squash after an impact at frame fi: 1 before, dips to 1-amt then damped wobble */
export function splat(f: number, fi: number, amt = 0.45, settle = 0.8) {
  if (f < fi) return 1;
  const t = (f - fi) / 24;
  return 1 - amt * Math.exp(-t * 9) * Math.cos(t * 38) * (1 - settle) - amt * settle * (1 - Math.exp(-t * 30)) * 0.5;
}
/** small damped bounce height after an impact */
export function bounce(f: number, fi: number, h = 0.01, k = 7, w = 26) {
  if (f < fi) return 0;
  const t = (f - fi) / 24; return h * Math.abs(Math.sin(t * w)) * Math.exp(-t * k);
}
