// "DAY n" flip counter card for S7 (papyrus-coloured tablet, billboarded to the camera).
// Counts 1 -> 40 between `count0` and `count1`, the "DAYS" label slams in at `days`.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp01, easeInOut, V3 } from '../core/cam';
import { labelTex, lin } from '../core/tex';
import { pop } from './heart_bubbles';

const dayTex = (n: number, label: boolean) => labelTex(`natronday${n}${label ? 'L' : ''}`, 512, 400, (g) => {
  g.fillStyle = '#e9d6a8'; g.fillRect(0, 0, 512, 400);
  // papyrus fibres
  for (let i = 0; i < 90; i++) { const y = (i * 37) % 400; g.fillStyle = `rgba(120,85,40,${0.05 + ((i * 13) % 7) / 70})`; g.fillRect(0, y, 512, 1 + (i % 3)); }
  g.strokeStyle = '#6b3d1a'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 372);
  g.textAlign = 'center'; g.fillStyle = '#3a1d0c';
  g.font = '900 210px Arial Black, Arial'; g.fillText(String(n), 256, label ? 225 : 270);
  if (label) { g.fillStyle = '#b3261e'; g.font = '900 96px Arial Black, Arial'; g.fillText('DAYS', 256, 345); }
  else { g.font = 'bold 60px Arial'; g.fillStyle = '#6b3d1a'; g.fillText('DAY', 256, 95); }
});

export const DayCounter: React.FC<{ f: number; pos: V3; camPos: V3; appear: number; count0: number; count1: number; days: number; size?: number }> =
  ({ f, pos, camPos, appear, count0, count1, days, size = 0.12 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(1, 0.78, 0.06, 3, 0.03), []);
  const side = useMemo(() => new THREE.MeshPhysicalMaterial({ color: lin(0.45, 0.3, 0.14), roughness: 0.6 }), []);
  const face = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: 0.3, map: dayTex(1, false) }), []);
  const s = pop(f, appear, 7);
  if (s <= 0) return null;
  const k = clamp01((f - count0) / (count1 - count0));
  const n = Math.max(1, Math.round(1 + 39 * easeInOut(k)));
  const label = f >= days;
  face.map = dayTex(n, label); // eslint-disable-line react-hooks/immutability
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...camPos), new THREE.Vector3(...pos), new THREE.Vector3(0, 1, 0)));
  // flip wobble while counting, slam on "DAYS"
  const flip = k > 0 && k < 1 ? Math.sin(f * 2.4) * 0.25 : 0;
  const slam = label ? 1 + 0.25 * Math.exp(-(f - days) / 2) : 1;
  return (
    <group position={pos} quaternion={q} scale={size * s * slam}>
      <group rotation={[flip, 0, 0]}>
        <mesh geometry={geo} material={[side, side, side, side, face, side]} castShadow />
      </group>
    </group>
  );
};
