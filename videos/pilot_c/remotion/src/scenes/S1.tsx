// S1 – hook: "If you wake up on this table in ancient Egypt, you're about to lose your brain."
// Opens tight on Norm's sleeping face (bronze hook glinting out of focus in the foreground = curiosity gap),
// fast ease-out pull-out to a readable wide (stone table, canopic jars, hieroglyph stele, torch) landing on "Egypt",
// push back in on "lose", snap zoom onto the forehead on "brain".
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Badge } from '../core/Norm';
import { lin } from '../core/tex';
import { localWord } from '../shots';
import { CamKey, kf } from '../core/cam';
import { BrainHook, DarkTable, CanopicJar, DrapedSheet, LyingHeadFlare, Stele, Torch } from '../props/s1s2_props';

export const S1Set: React.FC<{ f: number }> = ({ f }) => {
  const sheetCol = useMemo(() => lin(0.34, 0.25, 0.15), []);
  return (
    <group>
      <DarkTable />
      <DrapedSheet color={sheetCol} />
      <LyingHeadFlare />
      <Badge position={[0.03, 0.174, 0.4]} rotation={[-Math.PI / 2 + 0.1, 0, 0.08]} lanyard={false} />
      {/* hook lying on the table beside the head */}
      <group position={[0.17, 0.0065, -0.24]} rotation={[0, 0.245, 0]}>
        <group rotation={[Math.PI / 2, 0, 0]}><BrainHook /></group>
      </group>
      {/* canopic jars at the head end */}
      <CanopicJar position={[-0.2, 0, -0.29]} scale={0.8} rotY={0.9} />
      <CanopicJar position={[0.04, 0, -0.32]} scale={0.72} rotY={1.4} />
      <Stele position={[-0.4, -0.9, -0.95]} rotation={[0, 0.5, 0]} w={0.5} h={1.35} tint={0.45} />
      <Torch position={[-0.5, 0.32, -0.55]} f={f} pole={0.97} />
    </group>
  );
};

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const egypt = localWord('S1', 'egypt');   // 42
  const lose = localWord('S1', 'lose');     // 75
  const brain = localWord('S1', 'brain');   // 84
  const cam: CamKey[] = [
    { f: 0, pos: [0.17, 0.33, 0.22], look: [0, 0.12, -0.01], fov: 30 },
    { f: 10, pos: [0.2, 0.35, 0.24], look: [0, 0.12, -0.01], fov: 30, ease: 'linear' },
    { f: egypt + 2, pos: [0.58, 1.18, 0.78], look: [-0.07, 0.03, -0.1], fov: 27, ease: 'out' },
    { f: lose - 2, pos: [0.48, 0.98, 0.64], look: [-0.06, 0.05, -0.08], fov: 27, ease: 'out' },
    { f: brain - 2, pos: [0.36, 0.42, 0.2], look: [0, 0.12, -0.02], fov: 30, ease: 'out' },
    { f: brain + 6, pos: [0.31, 0.4, 0.13], look: [0, 0.15, -0.05], fov: 15, ease: 'snap' },
    { f: 105, pos: [0.3, 0.39, 0.12], look: [0, 0.15, -0.05], fov: 14, ease: 'linear' },
  ];
  return (
    <Studio cam={cam} bokeh={kf(f, [[0, 4], [24, 1.5], [lose, 1.5], [brain + 4, 4]])}>
      <S1Set f={f} />
    </Studio>
  );
};
