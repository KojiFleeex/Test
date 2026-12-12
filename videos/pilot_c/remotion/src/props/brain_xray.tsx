// Cleaner X-ray skin for S3a: front faces only, alpha driven by fresnel so the head reads as a glowing silhouette
// (the core xray material is double sided and shows ear/nostril interiors as clutter).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { HeadMesh, HEAD_Y } from '../core/Norm';
import { lin } from '../core/tex';

export function xrayMat(opts: { base?: number; rim?: number; tint?: THREE.Color } = {}) {
  const base = opts.base ?? 0.05, rim = opts.rim ?? 0.75;
  const m = new THREE.MeshPhysicalMaterial({
    color: opts.tint ?? lin(0.75, 0.9, 0.95), roughness: 0.25, transparent: true, depthWrite: false, side: THREE.FrontSide,
    clearcoat: 0.6, clearcoatRoughness: 0.2,
  });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float xfr = 1.0 - abs(dot(normalize(vViewPosition), normal));
      float xa = mix(${base.toFixed(3)}, ${rim.toFixed(3)}, pow(xfr, 2.2));
      outgoingLight += vec3(0.45, 0.8, 0.9) * pow(xfr, 3.0) * 0.6;
      gl_FragColor = vec4(outgoingLight, xa);
    `);
  };
  return m;
}

export const XrayHead: React.FC<{ base?: number; rim?: number }> = ({ base, rim }) => {
  const mat = useMemo(() => xrayMat({ base, rim }), [base, rim]);
  return (
    <group position={[0, HEAD_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <HeadMesh material={mat} xray={false} />
    </group>
  );
};
