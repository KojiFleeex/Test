// Props for S1 + S2: bronze embalming hook, deformable lying head (nostril flare), Egyptian set dressing
// (hieroglyph stele, canopic jars, wall torch). All pure functions of their props (no state, no randomness).
import React, { useMemo } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import { staticFile } from 'remotion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HEAD_H, HEAD_Y, M } from '../core/Norm';
import { lin, noiseTex, fbm } from '../core/tex';
import { rng } from '../core/cam';

// ---------------------------------------------------------------------------------------------------------------
// Head geometry facts (upright head space: face +Z, crown +Y, centred, height HEAD_H), measured from the GLB:
// nose tip (-0.003, 0.033, 0.078). Right nostril (camera +X side) opening approx NOSTRIL below.
export const NOSTRIL_UP: [number, number, number] = [0.0055, 0.028, 0.0712];
/** direction pointing OUT of the nostril (upright space): down toward the lip and forward */
export const NOSTRIL_OUT_UP: [number, number, number] = [0.1, -0.78, 0.62];
/** upright head space -> world for the lying head (LyingHead: rotation x = -90deg at (0, HEAD_Y, 0)) */
export const upToWorld = (v: [number, number, number]): [number, number, number] => [v[0], HEAD_Y + v[2], -v[1]];
export const dirToWorld = (v: [number, number, number]): [number, number, number] => [v[0], v[2], -v[1]];

// ---------------------------------------------------------------------------------------------------------------
/** Bronze brain hook. Local space: the TIP is at the origin, the shaft runs along +Y (length `len`), handle at the end. */
export const BrainHook: React.FC<{ len?: number; roll?: number; clip?: THREE.Plane }> = ({ len = 0.36, roll = 0, clip }) => {
  const { gl } = useThree();
  gl.localClippingEnabled = true;
  const { tipGeo, shaftGeo, mat, handleMat } = useMemo(() => {
    const r = 0.0013;
    // small curled tip: from the shaft start down to a hooked end
    const pts = [
      new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(0, 0.018, 0), new THREE.Vector3(0.001, 0.009, 0),
      new THREE.Vector3(0.005, 0.002, 0), new THREE.Vector3(0.011, 0.001, 0), new THREE.Vector3(0.0145, 0.0065, 0), new THREE.Vector3(0.0125, 0.0115, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    const tipGeo = new THREE.TubeGeometry(curve, 48, r, 10, false);
    const shaftGeo = new THREE.CylinderGeometry(r, r * 1.25, 1, 12, 1);
    const mat = M.bronze();
    mat.roughness = 0.32;
    mat.roughnessMap = noiseTex('hookrough', 256, 41, 12, [1, 6], 1.4);
    mat.color = lin(0.72, 0.45, 0.2);
    const handleMat = M.bronze();
    handleMat.color = lin(0.55, 0.33, 0.14); handleMat.roughness = 0.45;
    return { tipGeo, shaftGeo, mat, handleMat };
  }, []);
  mat.clippingPlanes = clip ? [clip] : null;
  mat.clipShadows = true;
  const shaftLen = len - 0.03 - 0.1;
  return (
    <group rotation={[0, roll, 0]}>
      <mesh geometry={tipGeo} material={mat} castShadow />
      <mesh geometry={shaftGeo} material={mat} position={[0, 0.03 + shaftLen / 2, 0]} scale={[1, shaftLen, 1]} castShadow />
      {/* handle: collar, grip with rings, end knob */}
      <group position={[0, 0.03 + shaftLen, 0]}>
        <mesh material={handleMat} position={[0, 0.006, 0]} castShadow><cylinderGeometry args={[0.0045, 0.0025, 0.012, 16]} /></mesh>
        <mesh material={handleMat} position={[0, 0.055, 0]} castShadow><cylinderGeometry args={[0.0058, 0.0052, 0.088, 18]} /></mesh>
        {[0.018, 0.034, 0.05, 0.066, 0.082].map((y) => (
          <mesh key={y} material={mat} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.0059, 0.0012, 8, 20]} />
          </mesh>
        ))}
        <mesh material={mat} position={[0, 0.102, 0]} castShadow><sphereGeometry args={[0.0075, 16, 12]} /></mesh>
      </group>
    </group>
  );
};

/** Places the hook so its tip sits `depth` metres INSIDE along the axis from `entry` (world), shaft pointing along `out`. */
export const HookAt: React.FC<{ entry: [number, number, number]; out: [number, number, number]; depth: number; roll?: number; spin?: number }> =
  ({ entry, out, depth, roll = 0, spin = 0 }) => {
  const d = new THREE.Vector3(...out).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const p = new THREE.Vector3(...entry).addScaledVector(d, -depth);
  const e = new THREE.Euler().setFromQuaternion(q);
  // hide everything that is inside the nostril (the scanned head is a thin shell; a straight rod would poke out of the ala)
  const clip = useMemo(() => new THREE.Plane(), []);
  clip.setFromNormalAndCoplanarPoint(d, new THREE.Vector3(...entry).addScaledVector(d, -0.004));
  return (
    <group position={p.toArray()} rotation={e}>
      <group rotation={[0, spin, 0]}><BrainHook roll={roll} clip={clip} /></group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
/** Scanned head (same as core HeadMesh) with an optional nostril flare: `push` 0..1 = how much the hook stretches it. */
export const LyingHeadFlare: React.FC<{ push?: number }> = ({ push = 0 }) => {
  const gltf = useLoader(GLTFLoader, staticFile('LeePerrySmith.glb'));
  const [map, nrm] = useLoader(THREE.TextureLoader, [staticFile('Map-COL.jpg'), staticFile('Infinite-Level_02_Tangent_SmoothUV.jpg')]);
  const { geo, mat, base } = useMemo(() => {
    let g: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((o: any) => { if (o.isMesh && !g) g = o.geometry; });
    const geo = (g as unknown as THREE.BufferGeometry).clone();
    geo.computeBoundingBox();
    const bb = geo.boundingBox!; const c = bb.getCenter(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z);
    const s = HEAD_H / (bb.max.y - bb.min.y); geo.scale(s, s, s);
    geo.computeVertexNormals();
    map.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshPhysicalMaterial({
      map, normalMap: nrm, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.52,
      sheen: 0.35, sheenColor: lin(0.85, 0.3, 0.25), sheenRoughness: 0.45, clearcoat: 0.06, clearcoatRoughness: 0.45,
    });
    const base = Float32Array.from(geo.attributes.position.array as Float32Array);
    return { geo, mat, base };
  }, [gltf, map, nrm]);
  useMemo(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const E = new THREE.Vector3(...NOSTRIL_UP), A = new THREE.Vector3(...NOSTRIL_OUT_UP).normalize();
    const v = new THREE.Vector3(), rel = new THREE.Vector3(), perp = new THREE.Vector3();
    const R = 0.016;
    for (let i = 0; i < pos.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]);
      if (push > 0) {
        rel.subVectors(v, E);
        const r = rel.length();
        if (r < R) {
          const w = Math.pow(1 - r / R, 2) * push;
          const along = rel.dot(A);
          perp.copy(rel).addScaledVector(A, -along);
          const pl = perp.length();
          if (pl > 1e-5) v.addScaledVector(perp, (0.0028 * w) / pl); // nostril stretches open around the shaft
          v.addScaledVector(A, -0.0016 * w);                          // rim dragged inward with the hook
        }
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }, [geo, base, push]);
  return (
    <group position={[0, HEAD_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Egyptian set dressing
function glyphCanvas() {
  const W = 512, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const n = fbm(256, 77, 6, 5);
  // sandstone base with mottling
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = n[((y >> 2) % 256) * 256 + ((x >> 1) % 256)];
    const k = 0.78 + 0.35 * (v - 0.5);
    img.data.set([200 * k, 160 * k, 112 * k, 255], (y * W + x) * 4);
  }
  g.putImageData(img, 0, 0);
  const r = rng(5);
  g.strokeStyle = 'rgba(70,45,25,0.9)'; g.fillStyle = 'rgba(70,45,25,0.9)'; g.lineWidth = 7; g.lineCap = 'round';
  // column dividers
  g.lineWidth = 5; g.strokeRect(30, 40, W - 60, H - 80); g.lineWidth = 7;
  const glyphs: ((x: number, y: number) => void)[] = [
    (x, y) => { g.beginPath(); g.ellipse(x, y - 22, 14, 18, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y + 40); g.moveTo(x - 24, y + 6); g.lineTo(x + 24, y + 6); g.stroke(); }, // ankh
    (x, y) => { g.beginPath(); g.ellipse(x, y, 30, 13, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 6, y + 13); g.lineTo(x - 14, y + 38); g.moveTo(x + 8, y + 13); g.quadraticCurveTo(x + 30, y + 38, x + 18, y + 30); g.stroke(); }, // eye
    (x, y) => { for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x - 36 + i * 9, y - 14 + k * 14 + (i % 2 ? -6 : 6)); g.stroke(); } }, // water
    (x, y) => { g.beginPath(); g.moveTo(x - 30, y + 30); g.quadraticCurveTo(x - 10, y - 10, x + 6, y - 22); g.arc(x + 14, y - 26, 9, 3.3, 9); g.moveTo(x - 12, y + 6); g.lineTo(x + 24, y + 2); g.moveTo(x - 4, y + 10); g.lineTo(x - 8, y + 34); g.moveTo(x + 6, y + 8); g.lineTo(x + 6, y + 34); g.stroke(); }, // bird
    (x, y) => { g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }, // sun
    (x, y) => { g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x, y + 36); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 26, y - 24, x + 4, y - 6); g.stroke(); }, // reed
    (x, y) => { g.strokeRect(x - 30, y - 22, 60, 44); g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.stroke(); }, // house
  ];
  for (let col = 0; col < 3; col++) {
    const cx = [116, 268, 408][col];
    for (let y = 110; y < H - 60; y += 112) glyphs[Math.floor(r() * glyphs.length)](cx + (r() - 0.5) * 10, y);
  }
  return c;
}
let glyphMaps: { map: THREE.Texture; bump: THREE.Texture } | null = null;
const getGlyphMaps = () => {
  if (glyphMaps) return glyphMaps;
  const c = glyphCanvas();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bump = new THREE.CanvasTexture(c); bump.colorSpace = THREE.NoColorSpace;
  glyphMaps = { map, bump };
  return glyphMaps;
};

/** carved sandstone stele with hieroglyph columns; base centre at `position` */
export const Stele: React.FC<{ position?: [number, number, number]; rotation?: [number, number, number]; w?: number; h?: number; tint?: number }> =
  ({ position = [0, -0.9, -0.8], rotation = [0, 0, 0], w = 0.62, h = 1.6, tint = 0.7 }) => {
  const mat = useMemo(() => {
    const { map, bump } = getGlyphMaps();
    return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 3, roughness: 0.88, color: new THREE.Color(tint, tint, tint) });
  }, [tint]);
  return (
    <group position={position} rotation={rotation}>
      <mesh material={mat} position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.08]} />
      </mesh>
      <mesh material={mat} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.35]} castShadow>
        <cylinderGeometry args={[w / 2, w / 2, 0.08, 40, 1, false, 0, Math.PI]} />
      </mesh>
    </group>
  );
};

/** canopic jar: squat alabaster body painted with a hieroglyph column, striped (nemes) human-head lid */
let stripeTex: THREE.Texture | null = null;
const getStripe = () => {
  if (stripeTex) return stripeTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#1d3f7a' : '#c89a3c'; g.fillRect(i * 16, 0, 16, 64); }
  stripeTex = new THREE.CanvasTexture(c); stripeTex.colorSpace = THREE.SRGBColorSpace; stripeTex.wrapS = THREE.RepeatWrapping;
  return stripeTex;
};
export const CanopicJar: React.FC<{ position?: [number, number, number]; scale?: number; rotY?: number }> = ({ position = [0, 0, 0], scale = 1, rotY = 0 }) => {
  const { body, lid, face, mat, lidMat, faceMat } = useMemo(() => {
    const prof = [[0, 0], [0.036, 0], [0.04, 0.006], [0.05, 0.04], [0.062, 0.1], [0.06, 0.13], [0.05, 0.155], [0.04, 0.165], [0.04, 0.17], [0, 0.17]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.LatheGeometry(prof, 48);
    // nemes headdress: flared dome
    const lp = [[0, 0], [0.047, 0], [0.05, 0.01], [0.046, 0.035], [0.036, 0.06], [0.02, 0.074], [0, 0.078]].map(([x, y]) => new THREE.Vector2(x, y));
    const lid = new THREE.LatheGeometry(lp, 48);
    const face = new THREE.SphereGeometry(0.026, 24, 16);
    const { map } = getGlyphMaps();
    const mat = new THREE.MeshPhysicalMaterial({ map, color: lin(0.95, 0.85, 0.7), roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3 });
    const lidMat = new THREE.MeshStandardMaterial({ map: getStripe(), roughness: 0.45, metalness: 0.15 });
    const faceMat = new THREE.MeshStandardMaterial({ color: lin(0.55, 0.3, 0.14), roughness: 0.5 });
    return { body, lid, face, mat, lidMat, faceMat };
  }, []);
  return (
    <group position={position} scale={scale} rotation={[0, rotY, 0]}>
      <mesh geometry={body} material={mat} castShadow receiveShadow />
      <mesh geometry={lid} material={lidMat} position={[0, 0.168, 0]} castShadow />
      {/* face of the lid (Imsety) */}
      <mesh geometry={face} material={faceMat} position={[0, 0.2, 0.026]} scale={[0.85, 1.05, 0.75]} castShadow />
    </group>
  );
};

/** wall torch: bracket + emissive flickering flame + warm point light (flicker from frame) */
export const Torch: React.FC<{ position: [number, number, number]; f: number; intensity?: number; pole?: number }> = ({ position, f, intensity = 1, pole = 0 }) => {
  const fl = 1 + 0.12 * Math.sin(f * 1.7) + 0.08 * Math.sin(f * 3.1 + 1) + 0.05 * Math.sin(f * 5.3 + 2);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: lin(0.16, 0.08, 0.04), roughness: 0.8 }), []);
  return (
    <group position={position}>
      <mesh material={wood} position={[0, -0.12, 0]} castShadow><cylinderGeometry args={[0.018, 0.012, 0.26, 10]} /></mesh>
      <mesh material={wood} position={[0, 0.0, 0]}><cylinderGeometry args={[0.03, 0.02, 0.04, 12]} /></mesh>
      {pole > 0 && <mesh material={wood} position={[0, -0.25 - pole / 2, 0]} castShadow><cylinderGeometry args={[0.014, 0.02, pole, 10]} /></mesh>}
      <mesh position={[0, 0.06, 0]} scale={[1, fl, 1]}>
        <coneGeometry args={[0.026, 0.11, 12]} />
        <meshBasicMaterial color={lin(6, 2.2, 0.5)} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.04, 0]} scale={[1, fl * 0.8, 1]}>
        <sphereGeometry args={[0.028, 12, 10]} />
        <meshBasicMaterial color={lin(8, 3.5, 0.9)} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.07, 0.05]} intensity={0.9 * fl * intensity} distance={3} decay={2} color={lin(1, 0.55, 0.22)} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------
/** Draped linen sheet over a body proxy (chest, belly, legs, toes), hanging over the table sides. Replaces the block Sheet. */
export const DrapedSheet: React.FC<{ color?: THREE.Color }> = ({ color }) => {
  const { geo, mat } = useMemo(() => {
    const SX = 0.8, SZ = 1.78, NX = 64, NZ = 150, z0 = 0.055;
    const g = new THREE.PlaneGeometry(SX, SZ, NX, NZ);
    g.rotateX(-Math.PI / 2); // plane in XZ, y up
    g.translate(0, 0, z0 + SZ / 2);
    const ell = (x: number, z: number, cx: number, cz: number, rx: number, rz: number, h: number) => {
      const d = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
      return d >= 1 ? 0 : h * Math.sqrt(1 - d);
    };
    const body = (x: number, z: number) => Math.max(
      ell(x, z, 0, 0.36, 0.22, 0.26, 0.17),      // chest
      ell(x, z, 0, 0.15, 0.27, 0.13, 0.155),     // shoulders (covers the scan's shoulder stump)
      ell(x, z, 0, 0.62, 0.19, 0.2, 0.135),      // belly
      ell(x, z, 0, 0.86, 0.2, 0.14, 0.125),      // hips
      ell(x, z, -0.085, 1.2, 0.08, 0.4, 0.105),  // legs
      ell(x, z, 0.085, 1.2, 0.08, 0.4, 0.105),
      ell(x, z, -0.08, 1.66, 0.055, 0.07, 0.17), // toes up
      ell(x, z, 0.08, 1.66, 0.055, 0.07, 0.17),
    );
    // height field on the grid, then blur = drape
    const hx = NX + 1, hz = NZ + 1;
    let Hf = new Float32Array(hx * hz);
    for (let j = 0; j < hz; j++) for (let i = 0; i < hx; i++) {
      const x = -SX / 2 + (i / NX) * SX, z = z0 + (j / NZ) * SZ;
      const tableEdge = Math.abs(x) > 0.31 ? -0.14 * Math.min(1, (Math.abs(x) - 0.31) / 0.06) : 0;
      Hf[j * hx + i] = Math.max(body(x, z), 0) + 0.012 + tableEdge;
    }
    for (let pass = 0; pass < 6; pass++) {
      const o = new Float32Array(Hf.length);
      for (let j = 0; j < hz; j++) for (let i = 0; i < hx; i++) {
        let s = 0, n = 0;
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
          const ii = Math.min(hx - 1, Math.max(0, i + di)), jj = Math.min(hz - 1, Math.max(0, j + dj));
          s += Hf[jj * hx + ii]; n++;
        }
        o[j * hx + i] = Math.max(s / n, Hf[j * hx + i] * 0.85);
      }
      Hf = o;
    }
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k);
      const i = Math.round(((x + SX / 2) / SX) * NX), j = Math.round(((z - z0) / SZ) * NZ);
      let y = Hf[j * hx + i];
      // folds: diagonal ripples, stronger on the sides where the cloth sags
      const side = Math.min(1, Math.abs(x) / 0.3);
      y += 0.006 * side * Math.sin(z * 38 + x * 14) + 0.003 * Math.sin(z * 71 - x * 30);
      // folded hem at the top edge
      if (z < z0 + 0.04) y += 0.008 * (1 - (z - z0) / 0.04);
      p.setY(k, y);
    }
    g.computeVertexNormals();
    const mat = M.linen();
    mat.side = THREE.DoubleSide;
    if (color) mat.color = color;
    return { geo: g, mat };
  }, [color]);
  const roll = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const x = -0.34 + (i / 20) * 0.68, u = x / 0.3;
      pts.push(new THREE.Vector3(x, 0.095 + 0.035 * Math.max(0, 1 - u * u) - (Math.abs(x) > 0.3 ? (Math.abs(x) - 0.3) * 1.5 : 0), 0.098 + 0.025 * u * u));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.036, 16, false);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {/* rolled-over top hem: hides the scan's neck cut and the sheet's open edge */}
      <mesh geometry={roll} material={mat} scale={[1, 1, 1]} castShadow receiveShadow />
    </group>
  );
};

/** the stone embalming table, darker basalt-brown version (core Table is too light against the face in close-ups) */
export const DarkTable: React.FC = () => {
  const { top, mat } = useMemo(() => {
    const top = new THREE.BoxGeometry(0.62, 0.14, 2.3);
    const mat = M.stone(); mat.color = lin(0.17, 0.11, 0.07); mat.roughness = 0.75;
    return { top, mat };
  }, []);
  return (
    <group>
      <mesh geometry={top} material={mat} position={[0, -0.07, -0.35 + 1.15]} castShadow receiveShadow />
      <mesh material={mat} position={[0, -0.5, -0.35 + 1.15]} castShadow receiveShadow><boxGeometry args={[0.5, 0.8, 1.95]} /></mesh>
    </group>
  );
};
