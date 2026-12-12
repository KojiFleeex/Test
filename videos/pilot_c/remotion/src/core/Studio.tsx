// The shared "Norm Films" studio: deep teal void with a glow behind the subject (complementary to warm skin/organs),
// warm key + cool fill + cyan rim, soft shadows, AO, DOF that follows the camera's look point, bloom, AgX, vignette.
// Usage inside a scene:
//   <Studio cam={[{f:0,pos:[..],look:[..],fov:30},{f:40,pos:..,look:..}]}> ...meshes... </Studio>
import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { continueRender, delayRender, getInputProps, useCurrentFrame } from 'remotion';
const DBG = getInputProps() as { nopost?: boolean };
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer, Bloom, DepthOfField, N8AO, ToneMapping, Vignette, Noise, BrightnessContrast, HueSaturation } from '@react-three/postprocessing';
import { ToneMappingMode, BlendFunction } from 'postprocessing';
import { applyCam, camAt, CamKey } from './cam';
import { W, H } from '../shots';
import { lin } from './tex';

export type StudioProps = {
  cam: CamKey[];
  children?: React.ReactNode;
  /** handheld amount (0 = locked off, 1 = default) */
  sway?: number;
  seed?: number;
  /** DOF: 0 = off. ~2-4 close-ups, 1 for wides */
  bokeh?: number;
  /** depth of field range as a fraction of camera distance (default .15) */
  focusRange?: number;
  /** override the focus point (world) instead of the camera's look point */
  focus?: [number, number, number];
  /** overall exposure multiplier */
  exposure?: number;
  /** glow centre height on screen (0 = bottom, 1 = top), default .55 */
  glowY?: number;
  /** floor: true = dark teal studio floor at y = floorY */
  floor?: boolean;
  floorY?: number;
  /** extra light multipliers */
  keyLight?: number; fill?: number; rim?: number;
  /** direction the key light comes from (world, will be normalised) */
  keyDir?: [number, number, number];
  ao?: number;
  bloom?: number;
  saturation?: number;
  contrast?: number;
};

// sRGB values of the Blender teal void (#010a0d bottom, glow (0.06,0.33,0.36) lin, top (0.01,0.06,0.075) lin)
function bgTexture(glowY: number) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480;
  const g = c.getContext('2d')!;
  const lg = g.createLinearGradient(0, 0, 0, 480);
  lg.addColorStop(0, '#0d3a43');
  lg.addColorStop(Math.max(0.05, 1 - glowY - 0.25), '#1f6a72');
  lg.addColorStop(1 - glowY, '#46a1a7');
  lg.addColorStop(Math.min(0.95, 1 - glowY + 0.3), '#14505a');
  lg.addColorStop(1, '#03141a');
  g.fillStyle = lg; g.fillRect(0, 0, 270, 480);
  const rg = g.createRadialGradient(135, 480 * (1 - glowY), 30, 135, 240, 330);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.25)'); rg.addColorStop(1, 'rgba(0,0,0,0.75)');
  g.fillStyle = rg; g.fillRect(0, 0, 270, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const Rig: React.FC<{ cam: CamKey[]; sway: number; seed: number; glowY: number; exposure: number }> = ({ cam, sway, seed, glowY, exposure }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const bg = useMemo(() => bgTexture(glowY), [glowY]);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.background = bg;
    scene.environment = env;
    (scene as any).environmentIntensity = 0.32;
    gl.toneMappingExposure = exposure;
  }, [scene, bg, env, gl, exposure]);
  useLayoutEffect(() => { applyCam(camera as THREE.PerspectiveCamera, cam, f, sway, seed); }, [camera, cam, f, sway, seed]);
  return null;
};

/** Suspense fallback INSIDE the R3F tree: blocks the screenshot while GLB/textures load (R3F suspends in its own root). */
const Loading: React.FC = () => {
  useEffect(() => { const h = delayRender('three.js assets'); return () => continueRender(h); }, []);
  return null;
};

/** Holds Remotion's screenshot until three.js has actually drawn this frame (demand frameloop renders on the next rAF). */
const FrameSync: React.FC = () => {
  const f = useCurrentFrame();
  const { invalidate } = useThree();
  const pending = useRef<number | null>(null);
  useLayoutEffect(() => {
    const h = delayRender('three.js frame ' + f);
    pending.current = h;
    invalidate();
    const done = () => { if (pending.current === h) { pending.current = null; continueRender(h); } };
    const t = setTimeout(done, 8000);
    return () => { clearTimeout(t); done(); };
  }, [f, invalidate]);
  useFrame(() => {
    const h = pending.current;
    if (h === null) return;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (pending.current === h) { pending.current = null; continueRender(h); } }));
  });
  return null;
};

export const Lights: React.FC<{ key_?: number; fill?: number; rim?: number; keyDir?: [number, number, number]; target?: [number, number, number] }> =
  ({ key_ = 1, fill = 1, rim = 1, keyDir = [1.2, 2.2, 1.4], target = [0, 0, 0] }) => {
  const kd = new THREE.Vector3(...keyDir).normalize().multiplyScalar(3);
  const tgt = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...target); return o; }, [target[0], target[1], target[2]]);
  return (
    <>
      <primitive object={tgt} />
      <hemisphereLight args={[lin(0.10, 0.17, 0.19), lin(0.02, 0.05, 0.06), 0.9]} />
      <directionalLight position={[target[0] + kd.x, target[1] + kd.y, target[2] + kd.z]} target={tgt} intensity={3.2 * key_} color={lin(1, 0.9, 0.78)}
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={6}
        shadow-camera-left={-1.2} shadow-camera-right={1.2} shadow-camera-top={1.2} shadow-camera-bottom={-1.2} shadow-camera-near={0.1} shadow-camera-far={8} />
      <directionalLight position={[target[0] - 2.5, target[1] + 1.0, target[2] + 1.5]} target={tgt} intensity={0.45 * fill} color={lin(0.75, 0.88, 1)} />
      <directionalLight position={[target[0] - 0.5, target[1] + 1.4, target[2] - 3]} target={tgt} intensity={3.0 * rim} color={lin(0.65, 0.95, 1)} />
    </>
  );
};

// Floor fades out radially (alpha) so there is never a hard horizon line against the background.
function floorAlpha() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, '#fff'); rg.addColorStop(0.25, '#fff'); rg.addColorStop(0.75, '#000'); rg.addColorStop(1, '#000');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
export const Floor: React.FC<{ y?: number }> = ({ y = 0 }) => {
  const a = useMemo(floorAlpha, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow renderOrder={-1}>
      <circleGeometry args={[7, 96]} />
      <meshStandardMaterial color={lin(0.02, 0.11, 0.125)} roughness={0.55} alphaMap={a} transparent depthWrite={false} />
    </mesh>
  );
};

export const Studio: React.FC<StudioProps> = (p) => {
  const f = useCurrentFrame();
  const c = camAt(p.cam, f);
  const focus = p.focus ?? c.look;
  const dist = Math.hypot(c.pos[0] - focus[0], c.pos[1] - focus[1], c.pos[2] - focus[2]);
  const bokeh = p.bokeh ?? 2.5;
  return (
    <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} linear={false}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 35, near: 0.01, far: 60, position: [0, 1, 2] }}>
      <Suspense fallback={<Loading />}>
      <FrameSync />
      <Rig cam={p.cam} sway={p.sway ?? 1} seed={p.seed ?? 0} glowY={p.glowY ?? 0.55} exposure={p.exposure ?? 1} />
      <fog attach="fog" args={['#0f4a52', 4, 14]} />
      <Lights key_={p.keyLight} fill={p.fill} rim={p.rim} keyDir={p.keyDir} target={c.look} />
      {p.floor !== false && <Floor y={p.floorY ?? -0.9} />}
      {p.children}
      {!DBG.nopost && <EffectComposer multisampling={4} enableNormalPass={false}>
        <N8AO aoRadius={Math.max(0.05, dist * 0.12)} intensity={2.2 * (p.ao ?? 1)} distanceFalloff={0.5} quality="high" />
        {bokeh > 0 ? (
          <DepthOfField target={focus as any} worldFocusRange={dist * (p.focusRange ?? 0.15)} bokehScale={bokeh} />
        ) : <></>}
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={0.45 * (p.bloom ?? 1)} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <HueSaturation saturation={p.saturation ?? 0.12} />
        <BrightnessContrast contrast={p.contrast ?? 0.08} />
        <Vignette offset={0.32} darkness={0.55} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.25} />
      </EffectComposer>}
      </Suspense>
    </ThreeCanvas>
  );
};
