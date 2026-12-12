// Norm's bare, opened chest for S6: skin dome over the torso with an elliptical opening (alpha cut-out),
// fleshy rim, dark cavity bowl, cut rib ends. World layout as in core/Norm.tsx (table top y = 0, head at z = 0).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { M } from '../core/Norm';
import { canvasTex, lin, noiseTex } from '../core/tex';
import { fbm3 } from './heart_model';

export const CHEST = { cz: 0.44, hw: 0.23, hl: 0.32, h: 0.15, holeX: 0.015, holeZ: 0.40, holeA: 0.088, holeB: 0.112 };

/** torso dome height at (x, z) */
export function domeY(x: number, z: number) {
  const u = Math.min(1, Math.abs(x) / CHEST.hw), w = Math.min(1, Math.abs(z - CHEST.cz) / CHEST.hl);
  const pec = 0.012 * Math.exp(-Math.pow((Math.abs(x) - 0.1) / 0.06, 2) - Math.pow((z - 0.3) / 0.07, 2));
  return CHEST.h * Math.sqrt(Math.max(0, 1 - Math.pow(u, 3.2))) * Math.sqrt(Math.max(0, 1 - Math.pow(w, 5))) + pec;
}

export const OpenChest: React.FC = () => {
  const P = useMemo(() => {
    const { hw, hl, cz } = CHEST;
    const g = new THREE.PlaneGeometry(hw * 2, hl * 2, 90, 120);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i) + cz; pos.setXYZ(i, x, domeY(x, z), z); }
    g.computeVertexNormals();
    // hole mask in plane UVs (u: x from -hw..hw, v = 1 at the head end z = cz - hl)
    const S = 512;
    const alpha = canvasTex('chesthole', S, (c) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); c.fillStyle = '#000'; c.beginPath();
      const u = (CHEST.holeX + hw) / (2 * hw), v = 1 - (CHEST.holeZ - (cz - hl)) / (2 * hl);
      c.ellipse(u * S, (1 - v) * S, (CHEST.holeA / (2 * hw)) * S, (CHEST.holeB / (2 * hl)) * S, 0, 0, Math.PI * 2); c.fill();
    });
    alpha.wrapS = alpha.wrapT = THREE.ClampToEdgeWrapping;
    const skin = M.skin(); skin.color = lin(0.62, 0.36, 0.26); skin.alphaMap = alpha; skin.alphaTest = 0.5; skin.side = THREE.DoubleSide;
    skin.bumpMap = noiseTex('skinpores', 512, 41, 40, [2, 2]); skin.bumpScale = 0.15;
    // rim along the hole edge, following the dome
    const rimPts: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2; const x = CHEST.holeX + Math.cos(a) * CHEST.holeA, z = CHEST.holeZ + Math.sin(a) * CHEST.holeB;
      rimPts.push(new THREE.Vector3(x, domeY(x, z) - 0.004, z));
    }
    const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 160, 0.006, 14, true);
    const flesh = new THREE.MeshPhysicalMaterial({ color: lin(0.32, 0.03, 0.03), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: lin(1, 0.5, 0.45), bumpMap: noiseTex('flesh', 256, 5, 12, [2, 2]), bumpScale: 0.5 });
    // cavity bowl (inside of a half ellipsoid), dark and wet
    const bowl = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const bcol = new Float32Array(bowl.attributes.position.count * 3); const bp = bowl.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bp.count; i++) { const n = fbm3(bp.getX(i) * 4, bp.getY(i) * 4, bp.getZ(i) * 4, 3); const c = lin(0.16, 0.012, 0.015).lerp(lin(0.45, 0.07, 0.06), n * 0.8); bcol.set([c.r, c.g, c.b], i * 3); }
    bowl.setAttribute('color', new THREE.BufferAttribute(bcol, 3));
    const cav = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.3, side: THREE.BackSide, bumpMap: noiseTex('flesh', 256, 5, 12, [2, 2]), bumpScale: 0.6 });
    // cut rib ends poking in from both sides of the opening
    const ribs: { p: [number, number, number]; r: number }[] = [];
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const z = CHEST.holeZ - 0.07 + k * 0.065; const ex = CHEST.holeA * Math.sqrt(Math.max(0, 1 - Math.pow((z - CHEST.holeZ) / CHEST.holeB, 2)));
      const x = CHEST.holeX + s * (ex - 0.004); ribs.push({ p: [x, domeY(x, z) - 0.012, z], r: s });
    }
    const bone = new THREE.MeshPhysicalMaterial({ color: lin(0.78, 0.66, 0.5), roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2, bumpMap: noiseTex('bone', 256, 8, 20, [1, 1]), bumpScale: 0.4 });
    return { g, skin, rim, flesh, bowl, cav, ribs, bone, neck: (() => { const m = M.skin(); m.color = lin(0.62, 0.36, 0.26); return m; })() };
  }, []);
  const hy = domeY(CHEST.holeX, CHEST.holeZ);
  return (
    <group>
      <mesh geometry={P.g} material={P.skin} castShadow receiveShadow />
      <mesh geometry={P.rim} material={P.flesh} castShadow receiveShadow />
      <mesh geometry={P.bowl} material={P.cav} position={[CHEST.holeX, hy - 0.01, CHEST.holeZ]} scale={[CHEST.holeA * 1.02, 0.11, CHEST.holeB * 1.02]} receiveShadow />
      {false && P.ribs.map((r, i) => (
        <mesh key={i} material={P.bone} position={r.p} rotation={[0, 0, Math.PI / 2 + r.r * 0.35]} castShadow receiveShadow>
          <capsuleGeometry args={[0.008, 0.018, 4, 10]} />
        </mesh>
      ))}
      {/* neck bridging head and torso */}
      <mesh position={[0, 0.055, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={P.neck} castShadow receiveShadow>
        <cylinderGeometry args={[0.052, 0.06, 0.14, 32]} />
      </mesh>
    </group>
  );
};
