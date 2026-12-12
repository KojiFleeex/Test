// Natron salt for S7: a granular stream pouring onto Norm and a heap (heightfield mound + thousands of instanced
// irregular crystals on its surface + a few twinkling glints). Pure function of the local frame `f`.
// World layout as in core/Norm.tsx: table top y = 0, head at z = 0 (face up), body toward +Z.
import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { rng, clamp01, easeOut } from '../core/cam';
import { lin, noiseTex } from '../core/tex';
import { fbm3 } from './heart_model';

export type PourTiming = { start: number; full: number; stop: number };
export const POUR: [number, number] = [0.0, 0.48]; // (x, z) where the stream hits

const sstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// lumpy value noise in -0.5..0.5 (no regular ripples)
const n2 = (x: number, z: number) => fbm3(x * 9 + 5, 0.37, z * 9, 3) - 0.5;

/** final mound height (body heap with a cone peak at the pour point, low collar around the head) */
export function finalH(x: number, z: number) {
  const px = Math.max(0, 1 - Math.pow(Math.abs(x) / 0.305, 2.2));
  const body = 0.235 * Math.pow(px, 0.55) * sstep(-0.05, 0.22, z) * (1 - sstep(1.5, 1.82, z));
  const d = Math.hypot(x - POUR[0], (z - POUR[1]) / 1.6);
  const peak = 0.11 * Math.pow(Math.max(0, 1 - d / 0.34), 1.3);
  const head = 0.11 * Math.pow(px, 0.6) * sstep(-0.3, -0.12, z) * (z < 0.1 ? 1 : 1 - sstep(0.1, 0.2, z));
  const h = Math.max(body + peak * px, head);
  return h > 0 ? h + (0.03 * n2(x, z) + 0.012 * n2(x * 3.1 + 1, z * 3.1)) * Math.min(1, h * 12) : 0;
}

/** heap height at time f: a growing cone from the pour point, capped by the final mound */
export function heapH(x: number, z: number, f: number, t: PourTiming) {
  const k = clamp01((f - t.start) / (t.full - t.start));
  if (k <= 0) return 0;
  const c = 0.15 + 1.3 * Math.pow(k, 1.15);
  const d = Math.hypot(x - POUR[0], (z - POUR[1]) / 1.5);
  const cone = c - 1.35 * d;
  const h = Math.min(finalH(x, z), cone);
  return h > 0.001 ? h : 0;
}

const GX = 0.62, GZ0 = -0.32, GZ1 = 1.84;
const NX = 100, NZ = 320;
const N_SURF = 6500, N_FALL = 2600, N_GLINT = 160;

export const NatronPile: React.FC<{ f: number; t: PourTiming }> = ({ f, t }) => {
  const R = useMemo(() => {
    const g = new THREE.PlaneGeometry(GX, GZ1 - GZ0, NX, NZ);
    g.rotateX(-Math.PI / 2); g.translate(0, 0, (GZ0 + GZ1) / 2);
    const col = new Float32Array(g.attributes.position.count * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const salt = new THREE.MeshStandardMaterial({ vertexColors: true, color: lin(0.6, 0.58, 0.53), roughness: 0.85,
      bumpMap: noiseTex('saltgrain', 512, 61, 64, [6, 18], 2.2), bumpScale: 2.2 });
    // crystal: irregular low-poly chunk
    const cg = new THREE.IcosahedronGeometry(1, 0);
    { const p = cg.attributes.position as THREE.BufferAttribute; const r = rng(77);
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.7 + 0.5 * r()), p.getY(i) * (0.6 + 0.5 * r()), p.getZ(i) * (0.7 + 0.5 * r()));
      cg.computeVertexNormals(); }
    const cm = new THREE.MeshPhysicalMaterial({ color: lin(0.62, 0.6, 0.54), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, flatShading: true });
    const surf = new THREE.InstancedMesh(cg, cm, N_SURF); surf.castShadow = true; surf.receiveShadow = true;
    const fall = new THREE.InstancedMesh(cg, cm, N_FALL); fall.castShadow = true;
    const glintM = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.9, 3.6) });
    const glint = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), glintM, N_GLINT);
    const r = rng(1234);
    const sp = Array.from({ length: N_SURF }, () => ({ x: (r() - 0.5) * GX * 0.98, z: GZ0 + r() * (GZ1 - GZ0), s: 0.0022 + 0.0045 * r() * r(), ax: r() * 6, ay: r() * 6, az: r() * 6, c: 0.8 + 0.3 * r() }));
    const fp = Array.from({ length: N_FALL }, () => ({ ph: r(), a: r() * Math.PI * 2, rr: Math.sqrt(r()), s: 0.002 + 0.003 * r(), sp: 0.85 + 0.3 * r(), ax: r() * 6, ay: r() * 6 }));
    const gp = Array.from({ length: N_GLINT }, () => ({ i: Math.floor(r() * N_SURF), ph: r() * 40, per: 9 + r() * 14 }));
    sp.forEach((p, i) => surf.setColorAt(i, new THREE.Color(p.c, p.c * 0.99, p.c * 0.95)));
    return { g, salt, surf, fall, glint, sp, fp, gp };
  }, []);

  useLayoutEffect(() => {
    const { g, surf, fall, glint, sp, fp, gp } = R;
    // heap surface
    const pos = g.attributes.position as THREE.BufferAttribute; const col = g.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h = heapH(x, z, f, t);
      pos.setY(i, h > 0 ? h : -0.004);
      const v = 0.8 + 0.2 * (0.5 + n2(x * 0.4, z * 0.4)) + 0.25 * n2(x * 3, z * 3) - 0.3 * (1 - sstep(0, 0.05, h));
      col.setXYZ(i, v * 1.0, v * 0.97, v * 0.9);
    }
    pos.needsUpdate = true; col.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    // crystals on the heap
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < N_SURF; i++) {
      const p = sp[i]; const h = heapH(p.x, p.z, f, t);
      if (h < 0.006) { surf.setMatrixAt(i, zero); continue; }
      q.setFromEuler(e.set(p.ax, p.ay, p.az)); v.set(p.x, h + p.s * 0.3, p.z); s.setScalar(p.s * Math.min(1, h * 40));
      surf.setMatrixAt(i, m.compose(v, q, s));
    }
    surf.instanceMatrix.needsUpdate = true;
    // falling stream
    const T = 13; const top = 1.5;
    for (let i = 0; i < N_FALL; i++) {
      const p = fp[i];
      const tau = (((f - t.start) / (T / p.sp) + p.ph) % 1 + 1) % 1;
      const emit = f - tau * (T / p.sp);
      if (emit < t.start - T || emit > t.stop) { fall.setMatrixAt(i, zero); continue; }
      const land = Math.max(0.17, heapH(POUR[0], POUR[1], f, t)); // heap top, or the sheet before the heap shows
      const y = top - (top - land) * tau * tau;
      if (y < land) { fall.setMatrixAt(i, zero); continue; }
      const rad = (0.008 + 0.03 * tau * tau) * p.rr;
      v.set(POUR[0] + Math.cos(p.a) * rad, y, POUR[1] + Math.sin(p.a) * rad);
      q.setFromEuler(e.set(p.ax + f * 0.3, p.ay + f * 0.2, 0)); s.setScalar(p.s);
      fall.setMatrixAt(i, m.compose(v, q, s));
    }
    fall.instanceMatrix.needsUpdate = true;
    // twinkling glints on random heap crystals
    for (let i = 0; i < N_GLINT; i++) {
      const gi = gp[i]; const p = sp[gi.i]; const h = heapH(p.x, p.z, f, t);
      const tw = Math.max(0, Math.sin(((f + gi.ph) / gi.per) * Math.PI * 2)); const k = Math.pow(tw, 8);
      if (h < 0.01 || k < 0.02) { glint.setMatrixAt(i, zero); continue; }
      v.set(p.x, h + p.s * 0.9, p.z); q.setFromEuler(e.set(0, f * 0.1 + i, 0)); s.set(0.0012 * k, 0.005 * k, 0.0012 * k);
      glint.setMatrixAt(i, m.compose(v, q, s));
    }
    glint.instanceMatrix.needsUpdate = true;
  }, [R, f, t]);

  return (
    <group>
      <mesh geometry={R.g} material={R.salt} castShadow receiveShadow />
      <primitive object={R.surf} />
      <primitive object={R.fall} />
      <primitive object={R.glint} />
    </group>
  );
};

/** small helper so scenes can ease things on the pour */
export const pourProgress = (f: number, t: PourTiming) => easeOut(clamp01((f - t.start) / (t.full - t.start)));
