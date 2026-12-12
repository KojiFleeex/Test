// S5a – "Next, a cut in your left side."
// Sheet folded down to the hips, Norm's bare torso (accountant belly). On his left flank (+X) a dashed marker line
// "CUT HERE ✂". Fast ease-out push from a high 3/4 view (from the feet) onto the flank; an obsidian knife drops in and
// slices along the line on "cut" (SFX 331 = local 12); a thin glossy red line opens behind it, blood beads well up.
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Studio } from '../core/Studio';
import { CamKey, V3, clamp01, kf, rng } from '../core/cam';
import { Badge, LyingHead, M, Table } from '../core/Norm';
import { canvasTex, fbm, lin, noiseTex } from '../core/tex';
import { sweepGeo } from '../props/organs_anatomy';

const Z0 = 0.1, Z1 = 1.02, L = Z1 - Z0;
const gauss = (x: number) => Math.exp(-x * x);
const prof = (z: number, keys: [number, number][]) => kf(z, keys.map(([a, b]) => [a, b, 'inout'] as [number, number, 'inout']));
const A = (z: number) => prof(z, [[0.1, 0.055], [0.17, 0.075], [0.28, 0.205], [0.42, 0.195], [0.62, 0.178], [0.8, 0.185], [1.02, 0.19]]);
const B = (z: number) => prof(z, [[0.1, 0.042], [0.17, 0.05], [0.28, 0.092], [0.42, 0.108], [0.6, 0.104], [0.74, 0.118], [0.88, 0.1], [1.02, 0.095]]);

/** torso surface point for length z and angle th (0 = +X side, PI/2 = top) */
function torso(z: number, th: number, out = new THREE.Vector3()) {
  const a = A(z), b = B(z), c = b * 0.95;
  const co = Math.cos(th), si = Math.sin(th);
  const x = a * Math.sign(co) * Math.pow(Math.abs(co), 0.8);
  let y = si >= 0 ? c + b * Math.pow(si, 0.9) : Math.max(0.001, c + 0.95 * b * si);
  if (si > 0) {
    y += 0.012 * gauss((z - 0.36) / 0.07) * gauss((Math.abs(x) - 0.085) / 0.05) * si; // pecs
    y += 0.02 * gauss((z - 0.72) / 0.11) * gauss(x / 0.13) * si;                      // belly
    y -= 0.007 * gauss(Math.hypot(x, (z - 0.75)) / 0.009);                           // navel
    y -= 0.002 * Math.max(0, Math.sin(z * 120)) * gauss((z - 0.42) / 0.08) * gauss((Math.abs(x) - 0.14) / 0.04); // ribs hint
  }
  return out.set(x, y, z);
}
function torsoN(z: number, th: number) {
  const e = 0.002;
  const p0 = torso(z, th), pz = torso(z + e, th), pt = torso(z, th + e);
  return new THREE.Vector3().subVectors(pt, p0).cross(new THREE.Vector3().subVectors(pz, p0)).normalize();
}
// the cut line on the left flank
const LZ0 = 0.5, LZ1 = 0.76;
const lineTh = (s: number) => 0.74 - 0.08 * s;
const lineP = (s: number) => torso(LZ0 + (LZ1 - LZ0) * s, lineTh(s));
const lineN = (s: number) => torsoN(LZ0 + (LZ1 - LZ0) * s, lineTh(s));
const U = (th: number) => 1 - th / (Math.PI * 2);
const CV = (z: number) => (z - Z0) / L; // canvas y fraction

function skinTex() {
  return canvasTex('torsoSkin', 2048, (g, S) => {
    const d = fbm(256, 51, 6, 5), d2 = fbm(256, 52, 40, 2);
    const img = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const n = d[((y >> 3) & 255) * 256 + ((x >> 3) & 255)], n2 = d2[((y >> 1) & 255) * 256 + ((x >> 1) & 255)];
      const k = (n - 0.5) * 1.6, f = (n2 - 0.5) * 0.25;
      img.data.set([205 + 30 * k + 30 * f, 128 + 22 * k + 22 * f, 96 + 14 * k + 18 * f, 255], (y * S + x) * 4);
    }
    g.putImageData(img, 0, 0);
    // marker: dashed line + CUT HERE + scissors (surgical-marker purple, slightly bleeding)
    const pts: [number, number][] = [];
    for (let i = 0; i <= 60; i++) { const s = i / 60; pts.push([U(lineTh(s)) * S, CV(LZ0 + (LZ1 - LZ0) * s) * S]); }
    g.strokeStyle = '#2a0f3c'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 15; g.setLineDash([46, 30]);
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.setLineDash([]);
    const [tx, ty] = pts[0];
    g.fillStyle = '#2a0f3c';
    g.save(); g.translate(tx - 175, ty - 22); g.rotate(-0.03);
    g.font = '900 64px "Arial Black", Arial'; g.textAlign = 'center';
    g.fillText('CUT HERE', 0, 0);
    g.restore();
    g.font = '90px "Segoe UI Symbol", "Segoe UI Emoji", Arial'; g.textAlign = 'center';
    g.save(); g.translate(tx + 6, ty - 6); g.rotate(Math.PI / 2 + 0.25); g.fillText('✂', 0, 30); g.restore();
    // arrow at the end
    const [ex, ey] = pts[60];
    g.lineWidth = 13; g.beginPath(); g.moveTo(ex - 26, ey - 34); g.lineTo(ex, ey + 4); g.lineTo(ex + 28, ey - 30); g.stroke();
  }, { srgb: true });
}

const Torso: React.FC = () => {
  const { geo, mat } = useMemo(() => {
    const nz = 180, nt = 160;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i <= nz; i++) {
      const z = Z0 + (L * i) / nz;
      for (let j = 0; j <= nt; j++) {
        const th = (j / nt) * Math.PI * 2;
        torso(z, th, v); pos.push(v.x, v.y, v.z); uv.push(U(th), 1 - (z - Z0) / L);
      }
    }
    const row = nt + 1;
    for (let i = 0; i < nz; i++) for (let j = 0; j < nt; j++) { const a = i * row + j, b = a + row; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({
      map: skinTex(), roughness: 0.52, bumpMap: noiseTex('pores', 512, 61, 96, [3, 3], 1.5), bumpScale: 0.25,
      sheen: 0.5, sheenColor: lin(0.9, 0.32, 0.25), sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.45, side: THREE.DoubleSide,
    });
    return { geo, mat };
  }, []);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};

const Arms: React.FC = () => {
  const { geos, mat } = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({ color: '#cf8a68', roughness: 0.52, sheen: 0.5, sheenColor: lin(0.9, 0.32, 0.25), bumpMap: noiseTex('pores', 512, 61, 96, [3, 3], 1.5), bumpScale: 0.2 });
    const geos = [1, -1].map((sx) => sweepGeo(new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.215, 0.075, 0.26), new THREE.Vector3(sx * 0.25, 0.05, 0.42), new THREE.Vector3(sx * 0.258, 0.042, 0.58),
      new THREE.Vector3(sx * 0.252, 0.035, 0.76), new THREE.Vector3(sx * 0.245, 0.03, 0.9),
    ]), 80, 24, (t) => (0.048 - 0.016 * t) * Math.sqrt(Math.min(1, t / 0.08)), [1, 0.85]));
    return { geos, mat };
  }, []);
  return <>{geos.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow receiveShadow />)}</>;
};

/** sheet folded down to the hips */
const HipSheet: React.FC = () => {
  const { geo, roll, mat } = useMemo(() => {
    const g = new RoundedBoxGeometry(0.6, 0.2, 0.92, 6, 0.07);
    const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const zz = (v.z + 0.46) / 0.92;
      if (v.y > 0) v.y *= 1 - 0.4 * zz;
      v.y += 0.008 * Math.sin(v.x * 30 + v.z * 11) * (v.y > 0 ? 1 : 0);
      v.x *= 1 - 0.15 * zz;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const roll = sweepGeo(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.31, 0.03, 0.9), new THREE.Vector3(-0.2, 0.2, 0.9), new THREE.Vector3(0, 0.225, 0.89), new THREE.Vector3(0.2, 0.2, 0.9), new THREE.Vector3(0.31, 0.03, 0.9)]),
      80, 20, (t) => 0.032 * (1 + 0.15 * Math.sin(t * 40)));
    return { geo: g, roll, mat: M.linen() };
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} position={[0, 0.1, 0.9 + 0.46]} castShadow receiveShadow />
      <mesh geometry={roll} material={mat} castShadow receiveShadow />
    </group>
  );
};

/** obsidian flint knife, tip at origin, blade along +Y, flat face normal +Z, edges on ±X */
const Knife: React.FC = () => {
  const { blade, bmat, handle, hmat, cord, cmat } = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(0.022, 0.035, 0.02, 0.085); sh.lineTo(0.012, 0.13); sh.lineTo(-0.012, 0.13); sh.lineTo(-0.02, 0.085); sh.quadraticCurveTo(-0.022, 0.035, 0, 0);
    const blade = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0035, bevelSize: 0.006, bevelSegments: 1, curveSegments: 10 });
    blade.translate(0, 0, -0.0015);
    const bmat = new THREE.MeshPhysicalMaterial({ color: '#0c0b10', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.4, iridescenceIOR: 1.5,
      bumpMap: noiseTex('obsid', 256, 17, 5, [1, 1], 2.5), bumpScale: 0.8, flatShading: true });
    const handle = new THREE.CylinderGeometry(0.012, 0.014, 0.12, 24); handle.translate(0, 0.18, 0);
    const hmat = new THREE.MeshStandardMaterial({ color: lin(0.25, 0.12, 0.05), roughness: 0.6, bumpMap: noiseTex('wood', 256, 23, 3, [1, 8], 2), bumpScale: 0.6 });
    const cord = new THREE.TorusGeometry(0.0145, 0.0028, 8, 24);
    const cmat = new THREE.MeshStandardMaterial({ color: lin(0.3, 0.2, 0.1), roughness: 0.9 });
    return { blade, bmat, handle, hmat, cord, cmat };
  }, []);
  return (
    <group>
      <mesh geometry={blade} material={bmat} castShadow />
      <mesh geometry={handle} material={hmat} castShadow />
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} geometry={cord} material={cmat} position={[0, 0.127 + i * 0.0052, 0]} rotation={[Math.PI / 2, 0, 0.1]} castShadow />)}
    </group>
  );
};

/** opening wound: ribbon along the line up to sCut, width opens behind the knife */
const Cut: React.FC<{ sCut: number; open: number }> = ({ sCut, open }) => {
  const mats = useMemo(() => ({
    lip: new THREE.MeshPhysicalMaterial({ color: lin(0.45, 0.03, 0.03), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }),
    deep: new THREE.MeshPhysicalMaterial({ color: lin(0.09, 0.003, 0.004), roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide }),
  }), []);
  const geos = useMemo(() => {
    if (sCut <= 0.005) return null;
    const mk = (wMul: number, lift: number) => {
      const n = 80, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) {
        const s = (i / n) * sCut;
        const P = lineP(s), N = lineN(s), T = new THREE.Vector3().subVectors(lineP(Math.min(1, s + 0.01)), lineP(Math.max(0, s - 0.01))).normalize();
        const Bv = new THREE.Vector3().crossVectors(N, T).normalize();
        const behind = clamp01((sCut - s) / 0.18);
        const ends = Math.pow(Math.sin(Math.PI * clamp01(s / 1)), 0.35);
        const w = (0.0009 + 0.0022 * open * Math.pow(behind, 0.6)) * ends * wMul;
        for (const sd of [-1, 1]) { const q = P.clone().addScaledVector(Bv, sd * w).addScaledVector(N, lift); pos.push(q.x, q.y, q.z); }
      }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    };
    return { lip: mk(1.9, 0.0008), deep: mk(0.85, 0.0012) };
  }, [sCut, open]);
  if (!geos) return null;
  return (
    <group>
      <mesh geometry={geos.lip} material={mats.lip} />
      <mesh geometry={geos.deep} material={mats.deep} />
    </group>
  );
};

const Beads: React.FC<{ f: number; sCut: number; t0: number }> = ({ f, sCut, t0 }) => {
  const mat = useMemo(() => M.blood(), []);
  const r = rng(99);
  const beads = Array.from({ length: 9 }, () => ({ s: 0.08 + r() * 0.84, side: r() < 0.5 ? -1 : 1, d: r() * 10, sz: 0.0035 + r() * 0.0035 }));
  return (
    <>{beads.map((b, i) => {
      if (b.s > sCut) return null;
      const g = clamp01((f - t0 - b.d - b.s * 8) / 8);
      if (g <= 0) return null;
      const P = lineP(b.s), N = lineN(b.s);
      const T = new THREE.Vector3().subVectors(lineP(b.s + 0.01), lineP(b.s - 0.01)).normalize();
      const Bv = new THREE.Vector3().crossVectors(N, T).normalize();
      const q = P.addScaledVector(Bv, b.side * 0.004).addScaledVector(N, 0.0005);
      return <mesh key={i} material={mat} position={q} scale={[b.sz * g, b.sz * 0.6 * g, b.sz * g]}><sphereGeometry args={[1, 14, 10]} /></mesh>;
    })}</>
  );
};

export const S5a: React.FC = () => {
  const f = useCurrentFrame();
  const SLICE0 = 11, SLICE1 = 22; // slice SFX at local 12
  const sCut = kf(f, [[SLICE0, 0], [SLICE1, 1, 'inout']]);
  const open = kf(f, [[SLICE0, 0], [SLICE1 + 6, 1, 'out']]);
  const P = lineP(0.5);
  const off = (d: V3): V3 => [P.x + d[0], P.y + d[1], P.z + d[2]];
  const cam: CamKey[] = [
    { f: 0, pos: off([0.42, 1.05, 0.95]), look: off([-0.12, -0.04, -0.26]), fov: 34 },
    { f: 11, pos: off([0.12, 0.6, 0.46]), look: off([-0.035, 0, 0.035]), fov: 32, ease: 'outExpo' },
    { f: 46, pos: off([0.09, 0.5, 0.38]), look: off([-0.03, 0, 0.045]), fov: 31, ease: 'linear' },
  ];

  // knife: drops in from upper right, hovers over the line start, slices, lifts out
  let s = 0, lift = 0;
  if (f < SLICE0) { s = 0; lift = 0.25 * Math.pow(1 - clamp01(f / SLICE0), 2) + 0.004 * (1 - clamp01((f - 8) / 3)); }
  else if (f <= SLICE1) { s = sCut; lift = 0; }
  else { s = 1 + 0.25 * clamp01((f - SLICE1) / 10); lift = 0.3 * Math.pow(clamp01((f - SLICE1) / 10), 1.6); }
  const sc = Math.min(1, s);
  const KP = lineP(sc), KN = lineN(sc);
  const T = new THREE.Vector3().subVectors(lineP(Math.min(1, sc + 0.02)), lineP(Math.max(0, sc - 0.02))).normalize();
  const al = 0.75; // blade tilt back against the travel direction
  const Y = KN.clone().multiplyScalar(Math.cos(al)).addScaledVector(T, -Math.sin(al)).normalize();
  const X = T.clone().multiplyScalar(Math.cos(al)).addScaledVector(KN, Math.sin(al)).normalize();
  const Zv = new THREE.Vector3().crossVectors(X, Y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zv));
  const kpos = KP.clone().addScaledVector(KN, -0.005 + (f <= SLICE1 ? lift : 0)).add(new THREE.Vector3(0, f > SLICE1 ? lift : 0, f > SLICE1 ? -lift : 0));

  return (
    <Studio cam={cam} seed={5} bokeh={1.6} focusRange={0.3} focus={[P.x, P.y, P.z]} keyDir={[1.4, 2.4, 1.0]} exposure={0.95}>
      <Table />
      <LyingHead />
      <Torso />
      <Arms />
      <HipSheet />
      <Badge position={[-0.02, 0.212, 0.42]} lanyard={false} />
      <Cut sCut={sCut} open={open} />
      <Beads f={f} sCut={sCut} t0={SLICE0} />
      <group position={kpos} quaternion={q}><Knife /></group>
    </Studio>
  );
};
