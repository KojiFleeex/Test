// Comic thought bubbles rising from the heart: two small bubbles, a cloud with spinning gears, a glowing light bulb.
// Pure function of the local frame. The cloud is billboarded toward the camera position passed in.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { lin } from '../core/tex';

/** elastic pop-in: 0 before f0, overshoots and settles at 1 */
export const pop = (f: number, f0: number, dur = 7) => {
  const x = (f - f0) / dur; if (x <= 0) return 0;
  return 1 - Math.exp(-4.5 * x) * Math.cos(8 * x);
};

function gearShape(teeth: number, r: number, depth: number, hole: number) {
  const s = new THREE.Shape(); const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2; const k = i % 4; const rr = k === 1 || k === 2 ? r + depth : r;
    const p = [Math.cos(a) * rr, Math.sin(a) * rr]; if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]);
  }
  const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
  return s;
}

export type BubbleTimes = { b1: number; b2: number; cloud: number; bulb: number };

export const ThoughtBubbles: React.FC<{ f: number; origin: [number, number, number]; camPos: [number, number, number]; t: BubbleTimes; size?: number }> =
  ({ f, origin, camPos, t, size = 1 }) => {
  const R = useMemo(() => {
    const white = new THREE.MeshPhysicalMaterial({ color: lin(0.92, 0.94, 0.95), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: lin(0.6, 0.9, 1), emissive: lin(0.5, 0.55, 0.56), emissiveIntensity: 0.25 });
    const gearG = new THREE.ExtrudeGeometry(gearShape(10, 0.026, 0.008, 0.008), { depth: 0.008, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 4 });
    gearG.center();
    const gearG2 = new THREE.ExtrudeGeometry(gearShape(7, 0.017, 0.007, 0.006), { depth: 0.008, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 4 });
    gearG2.center();
    const metal = new THREE.MeshPhysicalMaterial({ color: lin(0.75, 0.45, 0.15), metalness: 1, roughness: 0.3, clearcoat: 0.4 });
    const metal2 = new THREE.MeshPhysicalMaterial({ color: lin(0.25, 0.3, 0.33), metalness: 1, roughness: 0.35, clearcoat: 0.4 });
    const glass = new THREE.MeshPhysicalMaterial({ color: lin(1, 0.85, 0.4), emissive: lin(1, 0.75, 0.25), emissiveIntensity: 0, roughness: 0.1, clearcoat: 1 });
    const base = new THREE.MeshPhysicalMaterial({ color: lin(0.6, 0.6, 0.62), metalness: 1, roughness: 0.3 });
    // cloud puffs (in cloud-local space, facing +Z)
    const puffs: [number, number, number, number][] = [[0, 0, 0, 0.075]];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; puffs.push([Math.cos(a) * 0.085, Math.sin(a) * 0.058, -0.01, 0.042 + 0.01 * Math.sin(i * 2.3)]); }
    return { white, gearG, gearG2, metal, metal2, glass, base, puffs };
  }, []);
  // rise + wobble after appearing
  const rise = (f0: number, sp: number) => Math.max(0, f - f0) * sp;
  const wob = (f0: number, a: number) => Math.sin((f - f0) * 0.35) * a;
  const o = origin;
  const s1 = pop(f, t.b1, 6), s2 = pop(f, t.b2, 6), sc = pop(f, t.cloud, 8), sb = pop(f, t.bulb, 6);
  const cloudPos = new THREE.Vector3(o[0] + 0.1 * size, o[1] + 0.19 * size + rise(t.cloud, 0.0008), o[2] - 0.06 * size);
  // billboard toward the camera
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...camPos), cloudPos, new THREE.Vector3(0, 1, 0)));
  const spin = Math.max(0, f - t.cloud) * 0.18;
  const glow = f >= t.bulb ? Math.min(1, (f - t.bulb) / 3) : 0;
  R.glass.emissiveIntensity = 2.2 * glow; // eslint-disable-line react-hooks/immutability
  return (
    <group>
      {s1 > 0 && <mesh material={R.white} position={[o[0] + 0.035 * size + wob(t.b1, 0.004), o[1] + 0.1 * size + rise(t.b1, 0.0006), o[2] - 0.03 * size]} scale={0.017 * size * s1} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>}
      {s2 > 0 && <mesh material={R.white} position={[o[0] + 0.065 * size + wob(t.b2, 0.005), o[1] + 0.19 * size + rise(t.b2, 0.0006), o[2] - 0.065 * size]} scale={0.03 * size * s2} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>}
      {sc > 0 && (
        <group position={cloudPos} quaternion={q} scale={size * sc}>
          {R.puffs.map((p, i) => (
            <mesh key={i} material={R.white} position={[p[0], p[1], p[2]]} scale={[p[3], p[3], p[3] * 0.55]} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>
          ))}
          <mesh geometry={R.gearG} material={R.metal} position={[-0.03, 0.006, 0.045]} rotation={[0, 0, spin]} />
          <mesh geometry={R.gearG2} material={R.metal2} position={[0.024, -0.016, 0.047]} rotation={[0, 0, -spin * 10 / 7 + 0.2]} />
          {sb > 0 && (
            <group position={[0.05, 0.075, 0.06]} scale={sb} rotation={[0, 0, -0.25]}>
              <mesh material={R.glass} position={[0, 0.02, 0]}><sphereGeometry args={[0.03, 32, 24]} /></mesh>
              <mesh material={R.base} position={[0, -0.016, 0]}><cylinderGeometry args={[0.013, 0.012, 0.022, 20]} /></mesh>
              {[0, 1, 2, 3, 4].map((i) => {
                const a = Math.PI / 2 + (i - 2) * 0.6;
                return <mesh key={i} material={R.glass} position={[Math.cos(a) * 0.052, 0.02 + Math.sin(a) * 0.052, 0]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, Math.max(0.01, glow), 1]}><boxGeometry args={[0.004, 0.018, 0.004]} /></mesh>;
              })}
            </group>
          )}
        </group>
      )}
    </group>
  );
};
