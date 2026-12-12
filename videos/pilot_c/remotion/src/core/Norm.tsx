// Norm on the embalming table + shared props.
// World layout (metres, Y up): table top surface at y = 0, Norm lies on his back along +Z:
// head centred at (0, HEAD_Y, 0) face pointing up (+Y), crown toward -Z; body/sheet from z = 0.12 to z = 1.75.
import React, { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { staticFile } from 'remotion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { lin, linenTex, noiseTex, labelTex } from './tex';

export const HEAD_H = 0.24;          // head height (chin -> crown), like the Blender version
export const HEAD_Y = 0.085;         // head centre above the table top when lying
export const TABLE = { w: 0.62, len: 2.3, thick: 0.14, z0: -0.35 };

export const M = {
  skin: () => new THREE.MeshPhysicalMaterial({ color: '#f2d2c0', roughness: 0.5, sheen: 0.4, sheenColor: lin(0.9, 0.35, 0.3), sheenRoughness: 0.5, clearcoat: 0.08, clearcoatRoughness: 0.5 }),
  linen: () => new THREE.MeshStandardMaterial({ color: lin(0.62, 0.50, 0.35), roughness: 0.92, bumpMap: linenTex([14, 14]), bumpScale: 0.18 }),
  stone: () => new THREE.MeshStandardMaterial({ color: lin(0.42, 0.29, 0.17), roughness: 0.82, bumpMap: noiseTex('stone', 512, 3, 10, [2, 2], 1.6), bumpScale: 1.2 }),
  bronze: () => new THREE.MeshPhysicalMaterial({ color: lin(0.80, 0.52, 0.24), metalness: 1, roughness: 0.28, clearcoat: 0.3 }),
  blood: () => new THREE.MeshPhysicalMaterial({ color: lin(0.30, 0.008, 0.01), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.2 }),
  ceramic: () => new THREE.MeshPhysicalMaterial({ color: lin(0.62, 0.52, 0.38), roughness: 0.55, clearcoat: 0.2, bumpMap: noiseTex('cer', 256, 9, 6, [2, 2]), bumpScale: 0.3 }),
};

/** the scanned head (LeePerrySmith, CC-BY 3.0 Infinite-Realities). Upright: face +Z, crown +Y, centred, height HEAD_H. */
export const HeadMesh: React.FC<{ material?: THREE.Material; xray?: boolean }> = ({ material, xray }) => {
  const gltf = useLoader(GLTFLoader, staticFile('LeePerrySmith.glb'));
  const [map, nrm] = useLoader(THREE.TextureLoader, [staticFile('Map-COL.jpg'), staticFile('Infinite-Level_02_Tangent_SmoothUV.jpg')]);
  const { geo, mat } = useMemo(() => {
    let g: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((o: any) => { if (o.isMesh && !g) g = o.geometry; });
    const geo = (g as unknown as THREE.BufferGeometry).clone();
    geo.computeBoundingBox();
    const bb = geo.boundingBox!; const c = bb.getCenter(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z);
    const s = HEAD_H / (bb.max.y - bb.min.y); geo.scale(s, s, s);
    map.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshPhysicalMaterial({
      map, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.52,
      sheen: 0.35, sheenColor: lin(0.85, 0.3, 0.25), sheenRoughness: 0.45, clearcoat: 0.06, clearcoatRoughness: 0.45,
    });
    return { geo, mat };
  }, [gltf, map, nrm]);
  const xmat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: lin(0.85, 0.75, 0.68), transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide }), []);
  return <mesh geometry={geo} material={xray ? xmat : (material ?? mat)} castShadow={!xray} receiveShadow />;
};

/** lying head (face up, crown toward -Z) at the table origin */
export const LyingHead: React.FC<{ xray?: boolean; tilt?: number }> = ({ xray, tilt = 0 }) => (
  <group position={[0, HEAD_Y, 0]} rotation={[-Math.PI / 2 + tilt, 0, 0]}>
    <HeadMesh xray={xray} />
  </group>
);

export const Table: React.FC = () => {
  const geo = useMemo(() => new RoundedBoxGeometry(TABLE.w, TABLE.thick, TABLE.len, 4, 0.02), []);
  const mat = useMemo(M.stone, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} position={[0, -TABLE.thick / 2, TABLE.z0 + TABLE.len / 2]} castShadow receiveShadow />
      {/* plinth */}
      <mesh material={mat} position={[0, -0.5, TABLE.z0 + TABLE.len / 2]} castShadow receiveShadow>
        <boxGeometry args={[TABLE.w * 0.8, 0.8, TABLE.len * 0.85]} />
      </mesh>
    </group>
  );
};

/** linen sheet covering the body (a soft rounded mound) */
export const Sheet: React.FC<{ material?: THREE.Material }> = ({ material }) => {
  const geo = useMemo(() => {
    const g = new RoundedBoxGeometry(0.5, 0.16, 1.62, 6, 0.07);
    const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // chest higher than legs, shoulders taper at the head end, gentle folds
      const zz = (v.z + 0.81) / 1.62; // 0 at head end .. 1 at feet
      const h = 1 - 0.35 * Math.max(0, zz - 0.45);
      if (v.y > 0) v.y *= h;
      v.x *= 1 - 0.18 * Math.max(0, zz - 0.5) + 0.02 * Math.sin(v.z * 23);
      v.y += 0.006 * Math.sin(v.x * 40 + v.z * 9) * (v.y > 0 ? 1 : 0);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => material ?? M.linen(), [material]);
  return <mesh geometry={geo} material={mat} position={[0, 0.08, 0.13 + 0.81]} castShadow receiveShadow />;
};

/** "NORM – ACCOUNTS" ID badge with blue lanyard, lying on the chest */
export const Badge: React.FC<{ position?: [number, number, number]; rotation?: [number, number, number]; lanyard?: boolean }> =
  ({ position = [0, 0.166, 0.42], rotation = [-Math.PI / 2 + 0.12, 0, 0.05], lanyard = true }) => {
  const tex = useMemo(() => labelTex('badge', 512, 340, (g) => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 512, 340);
    g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, 512, 70);
    g.fillStyle = '#ffffff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('STAFF', 256, 50);
    g.fillStyle = '#c9c2b4'; g.fillRect(30, 100, 150, 190);
    g.fillStyle = '#8f8676'; g.beginPath(); g.arc(105, 170, 42, 0, 7); g.fill(); g.fillRect(55, 220, 100, 70);
    g.fillStyle = '#1b1b1b'; g.textAlign = 'left'; g.font = '900 92px Arial Black, Arial'; g.fillText('NORM', 200, 200);
    g.font = 'bold 40px Arial'; g.fillStyle = '#555'; g.fillText('ACCOUNTS', 204, 256);
  }), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[0.1, 0.066, 0.002]} />
        <meshPhysicalMaterial attach="material" map={tex} roughness={0.35} clearcoat={0.6} />
      </mesh>
      {lanyard && [-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.035, 0.11, -0.004]} rotation={[0, 0, s * 0.32]} castShadow>
          <boxGeometry args={[0.014, 0.2, 0.0015]} />
          <meshStandardMaterial color={lin(0.12, 0.3, 0.75)} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

/** everything for the table shots: table + sheet + head + badge */
export const NormOnTable: React.FC<{ xray?: boolean; badge?: boolean; sheet?: boolean }> = ({ xray, badge = true, sheet = true }) => (
  <group>
    <Table />
    {sheet && <Sheet />}
    <LyingHead xray={xray} />
    {badge && <Badge />}
  </group>
);
