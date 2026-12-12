// Norm as a mummy: procedural body (elliptic tube along +Z, same layout as NormOnTable: head at (0,HEAD_Y,0), feet toward +Z),
// wrapped with real overlapping linen ribbons (each a raised strip with darker edges + aged stains), the scanned head under
// shader-banded linen (face contours stay readable), crossed arms, loose strip ends, and the NORM – ACCOUNTS badge.
// Everything is a pure function of the props (no randomness at render time; rng is seeded).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { HeadMesh, HEAD_Y, Badge } from '../core/Norm';
import { lin, linenTex, canvasTex, fbm } from '../core/tex';
import { rng } from '../core/cam';

type Prof = [number, number, number, number][]; // [z, rx, ry, cy]
const sm = (x: number) => x * x * (3 - 2 * x);
function sample(p: Prof, z: number) {
  if (z <= p[0][0]) return { rx: p[0][1], ry: p[0][2], cy: p[0][3] };
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1];
    if (z <= b[0]) {
      const t = sm((z - a[0]) / (b[0] - a[0]));
      return { rx: a[1] + (b[1] - a[1]) * t, ry: a[2] + (b[2] - a[2]) * t, cy: a[3] + (b[3] - a[3]) * t };
    }
  }
  const l = p[p.length - 1];
  return { rx: l[1], ry: l[2], cy: l[3] };
}

// torso + legs bundle (z = neck .. toes), cy = centre height above the table top
export const BODY: Prof = [
  [0.04, 0.062, 0.055, 0.078],
  [0.13, 0.105, 0.065, 0.078],
  [0.23, 0.195, 0.088, 0.09],
  [0.38, 0.19, 0.1, 0.095],
  [0.60, 0.16, 0.088, 0.087],
  [0.84, 0.175, 0.085, 0.083],
  [1.08, 0.16, 0.078, 0.076],
  [1.30, 0.125, 0.066, 0.066],
  [1.54, 0.098, 0.056, 0.058],
  [1.63, 0.094, 0.062, 0.066],
  [1.69, 0.092, 0.088, 0.092],
  [1.74, 0.075, 0.08, 0.1],
  [1.775, 0.02, 0.025, 0.1],
];

// cheap deterministic stain noise (aged linen)
const stain = (x: number, y: number, z: number) =>
  0.5 + 0.25 * Math.sin(x * 23 + z * 7.1) * Math.sin(z * 17.3 + y * 11) + 0.25 * Math.sin(x * 61 + z * 43 + y * 29) * Math.sin(z * 5.3 - x * 9);

const BASE = new THREE.Color().setRGB(0.5, 0.35, 0.17, THREE.LinearSRGBColorSpace);

/** ribbon around a tube profile. z(θ) = zc + tilt*cos(θ+ph); θ from th0..th1. off = radial lift. */
function ribbonGeo(p: Prof, zc: number, w: number, tilt: number, ph: number, off: number, tint: number, th0 = 0, th1 = Math.PI * 2, seg = 72) {
  const ws = 5;
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const th = th0 + (th1 - th0) * (i / seg);
    for (let j = 0; j <= ws; j++) {
      const v = j / ws, a = v * 2 - 1;
      const z = zc + tilt * Math.cos(th + ph) + a * w * 0.5;
      const s = sample(p, z);
      const bulge = 1 - a * a; // strip is thicker in the middle -> visible edges
      const o = off + 0.001 * bulge;
      const x = (s.rx + o) * Math.cos(th), y = s.cy + (s.ry + o) * Math.sin(th);
      pos.push(x, y, z);
      uv.push(th * (s.rx + s.ry) * 0.5 * 5, v * w * 5);
      const edge = 0.38 + 0.62 * Math.pow(bulge, 0.22);
      const st = 0.72 + 0.42 * stain(x, y, z);
      const k = edge * st * tint;
      col.push(BASE.r * k * 1.02, BASE.g * k, BASE.b * k * (0.9 + 0.1 * st));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ws; j++) {
    const a = i * (ws + 1) + j, b = a + ws + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** closed base tube for a profile (dark linen, seen in the gaps between ribbons) */
function tubeGeo(p: Prof, z0: number, z1: number, seg = 90, rad = 48) {
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const z = z0 + (z1 - z0) * (i / seg); const s = sample(p, z);
    for (let j = 0; j <= rad; j++) {
      const th = (j / rad) * Math.PI * 2;
      const x = s.rx * Math.cos(th), y = s.cy + s.ry * Math.sin(th);
      pos.push(x, y, z);
      uv.push(th * 0.15 * 5, z * 5);
      const k = 0.78 * (0.8 + 0.3 * stain(x, y, z));
      col.push(BASE.r * k, BASE.g * k, BASE.b * k);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** a full wrapped tube: base + overlapping ribbons from z0 to z1 */
function wrapGeos(p: Prof, z0: number, z1: number, step: number, seed: number, tiltAmp = 0.03, margin = 0) {
  const r = rng(seed);
  const out: THREE.BufferGeometry[] = [tubeGeo(p, z0, z1)];
  let n = 0;
  for (let z = z0 + margin + step * 0.5; z < z1 - margin - step * 0.3; z += step) {
    const w = step * (1.45 + 0.25 * r());
    const tilt = (n % 2 ? 1 : -1) * tiltAmp * (0.6 + 0.6 * r());
    out.push(ribbonGeo(p, z, w, tilt, r() * 6.28, 0.002 + 0.0022 * (n % 3), 0.86 + 0.24 * r()));
    n++;
  }
  return out;
}

/** aged linen colour map (sRGB, multiplies the vertex colours): threads along u, slubs, grime streaks, frayed spots */
export function agedLinenTex() {
  return canvasTex('mummyLinen', 512, (g, s) => {
    const d = fbm(s, 31, 8, 5), e = fbm(s, 47, 32, 3);
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const i = y * s + x;
      const wx = 0.5 + 0.5 * Math.sin((x / s) * Math.PI * 2 * 96);
      const wy = 0.5 + 0.5 * Math.sin((y / s) * Math.PI * 2 * 80 + 2 * Math.sin(x / 37));
      const weave = 0.55 * wx + 0.45 * wy;
      const streak = 0.5 + 0.5 * Math.sin((y / s) * Math.PI * 2 * 7 + 3 * d[i]);   // grime runs along the strip
      let v = 0.8 + 0.08 * weave + 0.22 * (e[i] - 0.5) - 0.22 * Math.max(0, d[i] - 0.55) * 3 - 0.08 * streak * d[i];
      v = Math.max(0.25, Math.min(1, v));
      const warm = 1 - 0.25 * Math.max(0, d[i] - 0.5); // stains go brown
      img.data.set([255 * v, 255 * v * (0.93 + 0.07 * warm), 255 * v * (0.8 + 0.2 * warm), 255], i * 4);
    }
    g.putImageData(img, 0, 0);
  }, { srgb: true, repeat: [1, 1] });
}

export const linenWrapMat = () => new THREE.MeshStandardMaterial({
  vertexColors: true, map: agedLinenTex(), roughness: 0.95, bumpMap: agedLinenTex(), bumpScale: 0.3, side: THREE.DoubleSide,
});

/** banded linen for the scanned head: object-space bands with darker overlap steps + relief normals */
function headWrapMat() {
  const tx = agedLinenTex().clone(); tx.repeat.set(5, 5); tx.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color: BASE.clone().multiplyScalar(0.8), map: tx, roughness: 0.95, bumpMap: linenTex([6, 6]), bumpScale: 0.3 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP;\nvarying vec3 vUpV;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;\nvUpV = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vOP;
varying vec3 vUpV;
float hsh(float n){ return fract(sin(n*127.1)*43758.5453); }
float bandCoord(vec3 p){
  // bands wound round the crown axis, alternately tilted toward the face / the back
  float a = p.y*46.0 + p.z*6.0*sin(p.y*20.0) + sin(p.x*25.0+p.y*9.0)*0.25;
  return a;
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float bc = bandCoord(vOP); float id = floor(bc); float f = fract(bc);
  float edge = (0.22 + 0.78*smoothstep(0.0, 0.22, f)) * (1.0 - 0.25*smoothstep(0.75, 1.0, f));
  float tint = 0.8 + 0.35*hsh(id);
  float st = 0.78 + 0.4*(0.5+0.5*sin(vOP.x*90.0+vOP.y*41.0)*sin(vOP.z*77.0-vOP.y*23.0));
  diffuseColor.rgb *= edge*tint*st; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float bc = bandCoord(vOP); float f = fract(bc);
  float slope = -(1.0 - smoothstep(0.0, 0.15, f)) * 1.6 + 0.25;
  normal = normalize(normal + vUpV * slope * 0.5); }`);
  };
  return m;
}

/** forearm / upper arm: wrapped capsule-ish tube from a to b (world, relative to mummy origin) */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r0: number; r1: number; seed: number; mat: THREE.Material }> = ({ a, b, r0, r1, seed, mat }) => {
  const { geos, quat } = useMemo(() => {
    const L = a.distanceTo(b);
    const p: Prof = [[0, 0.001, 0.001, 0], [0.012, r0 * 0.72, r0 * 0.68, 0], [0.04, r0, r0 * 0.92, 0], [L - 0.04, r1, r1 * 0.9, 0], [L - 0.012, r1 * 0.75, r1 * 0.68, 0], [L, 0.001, 0.001, 0]];
    const geos = wrapGeos(p, 0, L, 0.03, seed, 0.01, 0.042);
    const dir = b.clone().sub(a).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return { geos, quat };
  }, [a, b, r0, r1, seed]);
  return (
    <group position={a} quaternion={quat}>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow receiveShadow />)}
    </group>
  );
};

/** hanging loose strip end: starts on the body surface at (x,y,z) and drapes outward/down */
function looseStripGeo(start: THREE.Vector3, dir: THREE.Vector3, len: number, w: number, droop: number, curl: number, tint: number) {
  const seg = 24, ws = 3;
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  const side = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const c = start.clone().addScaledVector(dir, len * t);
    c.y -= droop * t * t;
    c.addScaledVector(side, curl * Math.sin(t * 3.0) * t);
    for (let j = 0; j <= ws; j++) {
      const a = j / ws * 2 - 1;
      const pnt = c.clone().addScaledVector(side, a * w * 0.5);
      pnt.y += 0.002 * Math.sin(t * 13 + a);
      pos.push(pnt.x, pnt.y, pnt.z);
      uv.push(t * len * 5, (a * 0.5 + 0.5) * w * 5);
      const k = tint * (0.7 + 0.3 * (1 - a * a)) * (1 - 0.25 * t);
      col.push(BASE.r * k, BASE.g * k, BASE.b * k);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ws; j++) {
    const a = i * (ws + 1) + j, b = a + ws + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** lanyard strap lying on the wrapped chest: from the badge clip up to the side of the neck */
function strapGeo(xs: number, xe: number, zs: number, ze: number) {
  const seg = 30, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, z = zs + (ze - zs) * t, xc = xs + (xe - xs) * sm(t);
    for (const a of [-1, 1]) {
      const x = xc + a * 0.0075; const sp = sample(BODY, z);
      const c = Math.max(-1, Math.min(1, x / (sp.rx + 0.012)));
      const y = sp.cy + (sp.ry + 0.012) * Math.sqrt(1 - c * c) + 0.002;
      pos.push(x, y, z);
    }
  }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export type MummyProps = {
  /** 0..1: the final strip being wrapped around the upper chest (1 = done) */
  finalWrap?: number;
  /** vertical squash for the comedic settle (1 = rest) */
  squash?: number;
  /** badge glint 0..1 (emissive flash) */
  glint?: number;
  badge?: boolean;
};

export const Mummy: React.FC<MummyProps> = ({ finalWrap = 1, squash = 1, glint = 0, badge = true }) => {
  const mat = useMemo(linenWrapMat, []);
  const hmat = useMemo(headWrapMat, []);
  const body = useMemo(() => wrapGeos(BODY, 0.05, 1.775, 0.044, 7, 0.05), []);
  const loose = useMemo(() => [
    looseStripGeo(new THREE.Vector3(0.19, 0.08, 0.92), new THREE.Vector3(1, -0.3, 0.1).normalize(), 0.16, 0.05, 0.07, 0.02, 0.95),
    looseStripGeo(new THREE.Vector3(-0.15, 0.06, 1.22), new THREE.Vector3(-1, -0.2, 0.25).normalize(), 0.13, 0.045, 0.05, -0.03, 0.85),
    looseStripGeo(new THREE.Vector3(0.09, 0.15, 1.7), new THREE.Vector3(0.6, 0.5, 0.6).normalize(), 0.09, 0.04, 0.03, 0.02, 1.0),
  ], []);
  // final strip: diagonal over the upper chest, grows around the body with finalWrap
  const fw = Math.max(0.001, Math.min(1, finalWrap));
  const fq = Math.round(fw * 40) / 40; // quantised so geometry is rebuilt only on change
  const finalGeo = useMemo(() => ribbonGeo(BODY, 1.0, 0.07, 0.045, 0.4, 0.0075, 1.32, Math.PI * 1.25 - Math.PI * 2.1 * fq, Math.PI * 1.25, 60), [fq]);
  const straps = useMemo(() => [strapGeo(0.0, 0.065, 0.265, 0.07), strapGeo(0.068, -0.055, 0.27, 0.07)], []);
  const arms = useMemo(() => ({
    // upper arms along the sides, forearms crossed over the chest (pharaoh pose)
    uL: [new THREE.Vector3(0.185, 0.09, 0.2), new THREE.Vector3(0.185, 0.1, 0.62)],
    uR: [new THREE.Vector3(-0.185, 0.09, 0.2), new THREE.Vector3(-0.185, 0.1, 0.62)],
    fL: [new THREE.Vector3(0.18, 0.14, 0.62), new THREE.Vector3(-0.1, 0.195, 0.41)],
    fR: [new THREE.Vector3(-0.18, 0.14, 0.62), new THREE.Vector3(0.1, 0.215, 0.44)],
  }), []);
  return (
    <group scale={[1, squash, 1 / Math.sqrt(squash)]}>
      {body.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow receiveShadow />)}
      <Limb a={arms.uL[0]} b={arms.uL[1]} r0={0.045} r1={0.04} seed={21} mat={mat} />
      <Limb a={arms.uR[0]} b={arms.uR[1]} r0={0.045} r1={0.04} seed={22} mat={mat} />
      <Limb a={arms.fL[0]} b={arms.fL[1]} r0={0.04} r1={0.034} seed={23} mat={mat} />
      <Limb a={arms.fR[0]} b={arms.fR[1]} r0={0.04} r1={0.034} seed={24} mat={mat} />
      {loose.map((g, i) => <mesh key={'l' + i} geometry={g} material={mat} castShadow receiveShadow />)}
      <mesh geometry={finalGeo} material={mat} castShadow receiveShadow />
      {/* head under the wraps: scanned head slightly inflated, banded linen shader */}
      <group position={[0, HEAD_Y + 0.012, -0.03]} rotation={[-Math.PI / 2, 0, 0]} scale={1.13}>
        <HeadMesh material={hmat} />
      </group>
      {badge && (
        <group>
          <Badge position={[0.035, 0.208, 0.29]} rotation={[-Math.PI / 2 + 0.18, 0, 0.12]} lanyard={false} />
          {straps.map((g, i) => <mesh key={'s' + i} geometry={g} castShadow receiveShadow>
            <meshStandardMaterial color={lin(0.1, 0.26, 0.7)} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>)}
          {glint > 0.001 && (
            <mesh position={[0.035, 0.2105, 0.29]} rotation={[-Math.PI / 2 + 0.18, 0, 0.12]}>
              <planeGeometry args={[0.104, 0.07]} />
              <meshBasicMaterial color={lin(4, 3.6, 2.8)} transparent opacity={glint * 0.3} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
};
