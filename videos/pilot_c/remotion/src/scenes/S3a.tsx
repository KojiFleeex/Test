// S3a – "It cracks through a thin bone, and your brain comes out"
// X-ray head (transparent skin) with a wet brain inside. The hook tip punches the thin ethmoid plate behind the nose
// (crack flash on "cracks"), shatters it on "bone", stirs, then drags a torn brain chunk out through the nostril
// toward the camera with slime strands (lands on "brain" = last frame).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table, Sheet, HEAD_Y, M } from '../core/Norm';
import { XrayHead } from '../props/brain_xray';
import { CamKey, kf, rng } from '../core/cam';
import { localWord } from '../shots';
import { Brain, Piece, Strand, Drop, slimeMat, arc } from '../props/brain_tissue';

/** upright-head local -> world (head lies face up, crown toward -Z) */
const W = (x: number, y: number, z: number): THREE.Vector3Tuple => [x, HEAD_Y + z, -y];
const PLATE = new THREE.Vector3(...W(0, 0.046, 0.03));   // cribriform plate (thin bone behind the nose)
const NOSTRIL = new THREE.Vector3(...W(0, 0.022, 0.064));
const DIR = new THREE.Vector3(0.12, 1, 0.55).normalize();  // shaft direction, pointing out of the nose
const BRAIN_C: THREE.Vector3Tuple = [0, 0.066, 0.004];
   // brain centre (upright local)

const Hook: React.FC<{ tip: THREE.Vector3; roll: number }> = ({ tip, roll }) => {
  const mat = useMemo(() => {
    const m = M.bronze(); m.envMapIntensity = 2.2; m.roughness = 0.25; return m;
  }, []);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR), []);
  const L = 0.5;
  return (
    <group position={tip.toArray()} quaternion={q}>
      <group rotation={[0, roll, 0]}>
        <mesh material={mat} position={[0, L / 2 + 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.0024, 0.0024, L, 12]} />
        </mesh>
        {/* curled tip */}
        <mesh material={mat} position={[0.005, 0.006, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.005, 0.0018, 8, 20, Math.PI * 1.3]} />
        </mesh>
      </group>
    </group>
  );
};

/** small bone shards from the broken plate */
const Shards: React.FC<{ f: number; f0: number }> = ({ f, f0 }) => {
  const bone = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#efe3c8', roughness: 0.45, clearcoat: 0.4, emissive: new THREE.Color('#3a2a1a') }), []);
  const parts = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: 9 }, () => ({
      d: new THREE.Vector3(r() - 0.5, r() * 0.6 - 0.5, r() - 0.5).normalize().multiplyScalar(0.12 + r() * 0.12),
      s: 0.0012 + r() * 0.0018, rot: [r() * 6, r() * 6, r() * 6] as THREE.Vector3Tuple, sp: r() * 30,
    }));
  }, []);
  if (f < f0) return null;
  const t = (f - f0) / 24;
  const damp = (1 - Math.exp(-t * 5)) / 5; // drag-damped travel (inside tissue)
  return (
    <>
      {parts.map((p, i) => (
        <mesh key={i} material={bone}
          position={[PLATE.x + p.d.x * damp, PLATE.y + p.d.y * damp - 0.3 * t * t * 0.1, PLATE.z + p.d.z * damp]}
          rotation={[p.rot[0] + p.sp * t, p.rot[1], p.rot[2] + p.sp * t * 0.5]} scale={p.s}>
          <tetrahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  );
};

/** the intact plate: a thin bony sheet that gets crack lines, then vanishes when it shatters */
const Plate: React.FC<{ f: number; crack: number; shatter: number }> = ({ f, crack, shatter }) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#f0e4cc', roughness: 0.5, transparent: true, opacity: 0.75, emissive: new THREE.Color('#2a1d12'), side: THREE.DoubleSide }), []);
  const crackMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }), []);
  const lines = useMemo(() => { const r = rng(5); return Array.from({ length: 6 }, (_, i) => ({ a: (i / 6) * Math.PI * 2 + r() * 0.6, l: 0.007 + r() * 0.006 })); }, []);
  if (f >= shatter) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR);
  const c = f >= crack ? Math.min(1, (f - crack + 1) / 3) : 0;
  return (
    <group position={PLATE.toArray()} quaternion={q}>
      <mesh material={mat}><cylinderGeometry args={[0.009, 0.008, 0.0012, 20]} /></mesh>
      {c > 0 && lines.map((l, i) => (
        <mesh key={i} material={crackMat} position={[Math.cos(l.a) * l.l * c * 0.5, 0.0012, Math.sin(l.a) * l.l * c * 0.5]} rotation={[0, -l.a, 0]}>
          <boxGeometry args={[l.l * c, 0.0006, 0.0007]} />
        </mesh>
      ))}
    </group>
  );
};

/** crack flash: bright bloom-y burst */
const Flash: React.FC<{ f: number; at: number; size?: number }> = ({ f, at, size = 0.02 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 2.2), transparent: true, toneMapped: false, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }), []);
  const t = f - at;
  if (t < 0 || t > 4) return null;
  const k = 1 - t / 4.5;
  mat.opacity = k;
  return (
    <mesh material={mat} position={PLATE.toArray()} scale={size * (0.4 + t * 0.35)}>
      <icosahedronGeometry args={[1, 1]} />
    </mesh>
  );
};

export const S3a: React.FC = () => {
  const f = useCurrentFrame();
  const crack = Math.max(0, localWord('S3a', 'cracks') - 1);   // ~1
  const bone = localWord('S3a', 'bone') - 2;                      // ~21

  const brain = localWord('S3a', 'brain', 1);                        // ~45 (last frame)

  // hook tip travel along DIR (negative = deeper)
  const push = kf(f, [[0, 0.006], [crack, -0.002, 'snap'], [bone - 4, 0.0], [bone, -0.012, 'snap'], [bone + 6, -0.016, 'out'], [30, -0.014], [brain, 0.11, 'inout']]);
  const stir = f > bone && f < 32 ? Math.sin((f - bone) * 0.9) * 0.004 * Math.min(1, (f - bone) / 3) : 0;
  const tip = PLATE.clone().addScaledVector(DIR, push).add(new THREE.Vector3(stir, 0, stir * 0.6));
  const roll = f * 0.12 + (f > bone ? (f - bone) * 0.5 : 0);

  // chunk caught on the hook: hidden in the brain until 28, then dragged out past the nostril toward camera
  const chunkOn = f >= 27;
  const chunkPos = tip.clone().addScaledVector(DIR, -0.012).add(new THREE.Vector3(0.004, 0, 0));
  const out = THREE.MathUtils.clamp((f - 36) / 9, 0, 1);
  const chunkScale = 0.55 + 0.45 * THREE.MathUtils.smoothstep(f, 27, 40);
  const slime = slimeMat();

  // brain jiggles on impacts
  const jig = (f >= crack ? Math.exp(-(f - crack) / 3) * Math.sin((f - crack) * 2.2) : 0) + (f >= bone ? Math.exp(-(f - bone) / 4) * Math.sin((f - bone) * 2) : 0);

  const cam: CamKey[] = [
    { f: 0, pos: [1.0, 0.12, 0.0], look: [0, 0.078, -0.05], fov: 15 },
    { f: bone, pos: [0.85, 0.115, -0.02], look: [0, 0.08, -0.05], fov: 14, ease: 'out' },
    { f: bone + 3, pos: [0.84, 0.115, -0.02], look: [0, 0.086, -0.048], fov: 11, ease: 'snap' },
    { f: 32, pos: [0.83, 0.12, -0.01], look: [0, 0.092, -0.042], fov: 11.5, ease: 'out' },
    { f: brain, pos: [0.78, 0.22, 0.1], look: [0.01, 0.16, -0.02], fov: 14, ease: 'inout' },
  ];

  // pulled-out piece and strands
  const outPos = chunkPos.clone();
  const drops = useMemo(() => { const r = rng(91); return Array.from({ length: 4 }, () => ({ t0: 38 + r() * 6, dx: (r() - 0.5) * 0.02, dz: (r() - 0.5) * 0.02 })); }, []);

  return (
    <Studio cam={cam} bokeh={1.4} focusRange={0.35} saturation={0.2} contrast={0.12} keyDir={[1.0, 2.0, 1.2]} rim={1.3} glowY={0.6}>
      <Table />
      <Sheet />
      <XrayHead />
      <group position={[0, HEAD_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Brain position={BRAIN_C} scale={[0.62 * (1 + jig * 0.012), 0.78 * (1 - jig * 0.015), 0.8]} />
      </group>
      <Plate f={f} crack={crack} shatter={bone} />
      <Shards f={f} f0={bone} />
      <Flash f={f} at={crack} size={0.0035} />
      <Flash f={f} at={bone} size={0.005} />
      <Hook tip={tip} roll={roll} />
      {chunkOn && (
        <>
          <Piece seed={12} size={0.016 * chunkScale} position={outPos.toArray()} rotation={[1.2 + f * 0.05, 0.6, 0.3 + f * 0.03]} />
          {/* strands back into the nostril */}
          {out > 0 && [0, 1, 2].map((i) => (
            <Strand key={i} a={[outPos.x - 0.004 + i * 0.004, outPos.y - 0.012, outPos.z - 0.003 * i]}
              b={[NOSTRIL.x + (i - 1) * 0.003, NOSTRIL.y + 0.002, NOSTRIL.z + 0.002 * i]} sag={0.004 + 0.004 * i} r={0.0009 + 0.0004 * i} mat={slime} />
          ))}
          {drops.map((d, i) => {
            if (f < d.t0) return null;
            const a = arc([outPos.x + d.dx, outPos.y - 0.014, outPos.z + d.dz], [outPos.x + d.dx * 2, outPos.y - 0.2, outPos.z + d.dz * 2], d.t0, d.t0 + 8, f);
            return <Drop key={i} position={a.pos} vel={a.vel} r={0.0022} />;
          })}
        </>
      )}
    </Studio>
  );
};
