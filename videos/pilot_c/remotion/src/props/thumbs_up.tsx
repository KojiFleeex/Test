// Wrapped mummy hand giving a thumbs-up (running gag "It's fine."). Local space: forearm points down (-y),
// thumb up (+y), knuckles facing +z. ~real size (fist 8 cm). Pure function of props.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { agedLinenTex } from './mummy_wrap';
import { lin } from '../core/tex';

export const ThumbsUp: React.FC<{ pop?: number; wiggle?: number; arm?: number }> = ({ pop = 1, wiggle = 0, arm = 0.26 }) => {
  const mats = useMemo(() => {
    const tx = agedLinenTex().clone(); tx.repeat.set(2, 2); tx.needsUpdate = true;
    const a = new THREE.MeshStandardMaterial({ color: lin(0.42, 0.32, 0.2), map: tx, roughness: 0.95, bumpMap: tx, bumpScale: 0.4 });
    const b = new THREE.MeshStandardMaterial({ color: lin(0.32, 0.24, 0.14), map: tx, roughness: 0.95, bumpMap: tx, bumpScale: 0.4 });
    return { a, b };
  }, []);
  const geo = useMemo(() => ({
    fist: new RoundedBoxGeometry(0.078, 0.085, 0.072, 4, 0.024),
    band: new RoundedBoxGeometry(0.084, 0.016, 0.078, 3, 0.008),
    thumb: new THREE.CapsuleGeometry(0.0145, 0.04, 6, 14),
    knuckle: new THREE.CapsuleGeometry(0.0115, 0.05, 4, 10),
    arm: new THREE.CylinderGeometry(0.03, 0.036, 1, 18, 1),
    armBand: new THREE.TorusGeometry(0.034, 0.006, 6, 20),
  }), []);
  const s = Math.max(0.0001, pop);
  return (
    <group scale={s} rotation={[0, 0, wiggle * 0.12]}>
      <mesh geometry={geo.fist} material={mats.a} castShadow receiveShadow />
      {/* curled fingers: four rolls across the front */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} geometry={geo.knuckle} material={i % 2 ? mats.b : mats.a} position={[0.006, 0.028 - i * 0.02, 0.034]} rotation={[0, 0, Math.PI / 2]} castShadow />
      ))}
      {/* linen bands, slightly tilted */}
      <mesh geometry={geo.band} material={mats.b} position={[0, -0.03, 0]} rotation={[0, 0, 0.12]} castShadow />
      <mesh geometry={geo.band} material={mats.b} position={[0, 0.012, 0]} rotation={[0, 0, -0.08]} castShadow />
      {/* thumb up */}
      <mesh geometry={geo.thumb} material={mats.a} position={[-0.026, 0.068, 0.01]} rotation={[0, 0, 0.12]} castShadow />
      <mesh geometry={geo.band} material={mats.b} position={[-0.027, 0.062, 0.01]} scale={[0.36, 0.8, 0.42]} castShadow />
      {/* forearm */}
      <mesh geometry={geo.arm} material={mats.a} position={[0, -0.04 - arm / 2, -0.004]} scale={[1, arm, 1]} castShadow receiveShadow />
      {[0.07, 0.13, 0.19].filter((y) => y < arm).map((y, i) => (
        <mesh key={i} geometry={geo.armBand} material={mats.b} position={[0, -0.04 - y, -0.004]} rotation={[Math.PI / 2 + (i % 2 ? 0.15 : -0.12), 0, 0]} castShadow />
      ))}
    </group>
  );
};
