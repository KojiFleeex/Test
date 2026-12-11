import { useMemo, useRef, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js';
import { EffectComposer, Bloom, DepthOfField, N8AO, ToneMapping, ChromaticAberration, Noise, Vignette, BrightnessContrast, HueSaturation } from '@react-three/postprocessing';
import { ToneMappingMode, BlendFunction } from 'postprocessing';
import scene from '../../shared/scene.json';

const W_TO_CD = 683 / (4 * Math.PI); // Blender-Watt -> three.js-Candela (wie glTF-Exporter)
const smooth = (x: number) => x * x * (3 - 2 * x);

function cameraAt(t: number) {
  const C = scene.camera;
  const z = C.z0 + (C.z1 - C.z0) * smooth(t / (scene.frames / scene.fps));
  return { x: C.swayX * Math.sin(t * 1.2), y: 0.08 * Math.sin(t * 0.9), z, roll: C.roll * Math.sin(t * 0.8) };
}

// Bikonkaves Profil (Evans-Fung) für LatheGeometry, Y = Scheibennormale
function rbcGeometry() {
  const { c0, c2, c4 } = scene.rbc;
  const steps = 40;
  const half: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const rho = Math.sin((i / steps) * Math.PI / 2);
    const h = 0.5 * Math.sqrt(Math.max(0, 1 - rho * rho)) * (c0 + c2 * rho ** 2 + c4 * rho ** 4);
    half.push([rho, Math.max(h, 0.004)]);
  }
  const pts = [
    ...half.map(([r, h]) => new THREE.Vector2(r, -h)),
    ...half.slice(0, -1).reverse().map(([r, h]) => new THREE.Vector2(r, h)),
  ];
  const g = new THREE.LatheGeometry(pts, 64);
  g.computeVertexNormals();
  return g;
}

function noiseTexture(size = 512) {
  const n = new SimplexNoise({ random: (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })() });
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // kachelbare 4D-Noise auf einem Torus
    const a = (x / size) * Math.PI * 2, b = (y / size) * Math.PI * 2;
    let v = 0, amp = 0.5, f = 1;
    for (let o = 0; o < 5; o++) { v += amp * n.noise4d(Math.cos(a) * f, Math.sin(a) * f, Math.cos(b) * f, Math.sin(b) * f); amp *= 0.5; f *= 2; }
    const c = Math.round((v * 0.5 + 0.5) * 255);
    data.set([c, c, c, 255], (y * size + x) * 4);
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

const Vessel: React.FC = () => {
  const geo = useMemo(() => {
    const T = scene.tube, len = T.zStart - T.zEnd;
    const g = new THREE.CylinderGeometry(T.radius, T.radius, len, 160, 320, true);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, (T.zStart + T.zEnd) / 2);
    const n = new SimplexNoise({ random: () => 0.42 });
    const p = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const d = 0.22 * (n.noise3d(v.x * 0.55, v.y * 0.55, v.z * 0.35) + 0.5 * n.noise3d(v.x * 1.4, v.y * 1.4, v.z * 1.1));
      const r = Math.hypot(v.x, v.y);
      p.setXY(i, v.x * (r + d) / r, v.y * (r + d) / r);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const bump = useMemo(() => { const t = noiseTexture(); t.repeat.set(6, 30); return t; }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshPhysicalMaterial color={scene.colors.wall} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.3}
        sheen={0.15} sheenColor="#ff8080" bumpMap={bump} bumpScale={0.25} side={THREE.BackSide} />
    </mesh>
  );
};

const Cells: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(rbcGeometry, []);
  const data = useMemo(() => scene.cells.map((c) => ({
    p0: new THREE.Vector3(...(c.pos as [number, number, number])),
    n0: new THREE.Vector3(...(c.normal as [number, number, number])).normalize(),
    ax: new THREE.Vector3(...(c.axis as [number, number, number])).normalize(),
    spin: c.spin, speed: c.speed, scale: c.scale,
  })), []);
  useLayoutEffect(() => {
    const m = ref.current!;
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), pos = new THREE.Vector3(), n = new THREE.Vector3(), s = new THREE.Vector3();
    const mat = new THREE.Matrix4();
    data.forEach((c, i) => {
      pos.copy(c.p0).setZ(c.p0.z + c.speed * t);
      n.copy(c.n0).applyAxisAngle(c.ax, c.spin * t);
      q.setFromUnitVectors(up, n);
      s.setScalar(c.scale);
      m.setMatrixAt(i, mat.compose(pos, q, s));
    });
    m.instanceMatrix.needsUpdate = true;
  }, [t, data]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, data.length]} castShadow receiveShadow>
      <meshPhysicalMaterial color={scene.colors.cell} roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.08}
        sheen={0.3} sheenColor="#ff8080" emissive="#3a0004" emissiveIntensity={0.6} />
    </instancedMesh>
  );
};

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera);
  const c = cameraAt(t);
  camera.position.set(c.x, c.y, c.z);
  camera.rotation.set(0, 0, c.roll);
  camera.updateMatrixWorld();
  return (
    <pointLight position={[c.x + 0.6, c.y + 0.9, c.z - 0.3]} color={scene.colors.key} intensity={320 * W_TO_CD * 0.005}
      decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.05} shadow-radius={6} />
  );
};

export const BloodScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const h = scene.cells[0];
  const heroZ = h.pos[2] + h.speed * t;
  const dofRef = useRef<any>(null);
  if (dofRef.current) dofRef.current.target = new THREE.Vector3(h.pos[0], h.pos[1], heroZ);

  return (
    <ThreeCanvas width={width} height={height} linear={false}
      camera={{ fov: scene.camera.fovY, near: 0.05, far: 120, position: [0, 0, scene.camera.z0] }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      onCreated={({ scene: s }) => { s.fog = new THREE.FogExp2(scene.colors.fog, 0.085); s.background = new THREE.Color(scene.colors.fog); }}>
      <hemisphereLight args={['#7a1010', '#200000', 0.35]} />
      <pointLight position={[0, 0, -26]} color={scene.colors.back} intensity={2200 * W_TO_CD * 0.008} decay={2}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.08} shadow-radius={10} />
      <Rig t={t} />
      <Vessel />
      <Cells t={t} />
      <EffectComposer multisampling={4} enableNormalPass={false}>
        <N8AO aoRadius={0.8} intensity={2.5} distanceFalloff={0.6} quality="high" />
        <DepthOfField ref={dofRef} target={[h.pos[0], h.pos[1], heroZ]} worldFocusRange={1.6} bokehScale={4} />
        <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.45} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <BrightnessContrast brightness={-0.02} contrast={0.22} />
        <HueSaturation saturation={0.35} />
        <ChromaticAberration offset={new THREE.Vector2(0.0012, 0.0008)} radialModulation modulationOffset={0.3} />
        <Vignette offset={0.25} darkness={0.75} />
        <Noise opacity={0.07} blendFunction={BlendFunction.OVERLAY} />
      </EffectComposer>
    </ThreeCanvas>
  );
};
