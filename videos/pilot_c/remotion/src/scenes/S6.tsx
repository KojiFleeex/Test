// S6 – "But the heart stays, because they believed it did the thinking."
// Close on Norm's opened chest: his anatomical heart beats (lub-dub on the heartbeat SFX from abs 455, every 17 f).
// Push in on "stays", then on "believed" an ease-out pull back + tilt up as thought bubbles rise out of the heart:
// small bubble (pop 44), cloud with spinning gears (pop 55), glowing light bulb (pop 66, "thinking").
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table, LyingHead, Sheet, Badge } from '../core/Norm';
import { CamKey, camAt, V3 } from '../core/cam';
import { localWord } from '../shots';
import { AnatomicalHeart, heartbeat } from '../props/heart_model';
import { OpenChest, CHEST, domeY } from '../props/heart_chest';
import { ThoughtBubbles } from '../props/heart_bubbles';

const HEART_SCALE = 0.058;

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const stays = localWord('S6', 'stays');       // ~9
  const believed = localWord('S6', 'believed'); // ~43
  const hy = domeY(CHEST.holeX, CHEST.holeZ);
  const H: V3 = [CHEST.holeX + 0.008, hy + 0.004, CHEST.holeZ + 0.005];
  const cam: CamKey[] = [
    { f: 0, pos: [0.32, 0.53, 0.86], look: [H[0], H[1] - 0.01, H[2] + 0.03], fov: 30 },
    { f: stays + 2, pos: [0.22, 0.43, 0.73], look: [H[0], H[1] - 0.01, H[2] + 0.03], fov: 30, ease: 'out' },
    { f: believed - 2, pos: [0.205, 0.415, 0.71], look: [H[0], H[1] - 0.008, H[2] + 0.03], fov: 30, ease: 'linear' },
    { f: believed + 8, pos: [0.31, 0.44, 0.98], look: [0.05, 0.215, 0.37], fov: 36, ease: 'outExpo' },
    { f: 69, pos: [0.3, 0.435, 0.95], look: [0.05, 0.217, 0.37], fov: 35, ease: 'linear' },
  ];
  const c = camAt(cam, f);
  const hb = heartbeat(f, 2, 17);
  const thump = 1 + 0.06 * hb.pulse;
  return (
    <Studio cam={cam} bokeh={2.2} focus={f < believed + 4 ? undefined : H} focusRange={0.35} keyDir={[0.8, 2.4, 1.6]} rim={1.1} saturation={0.22}>
      <Table />
      <LyingHead />
      <OpenChest />
      {/* sheet pulled down to the waist */}
      <group position={[0, 0, 0.616]} scale={[1, 1, 0.648]}><Sheet /></group>
      <Badge position={[0.07, 0.168, 0.92]} rotation={[-Math.PI / 2, 0, 0.35]} lanyard={false} />
      <group position={H} rotation={[-Math.PI / 2 + 0.35, 0.15, 0]} scale={HEART_SCALE * thump}>
        <AnatomicalHeart pulse={hb.pulse} atrial={hb.atrial} />
      </group>
      <ThoughtBubbles f={f} origin={[H[0], H[1] + 0.05, H[2]]} camPos={c.pos} size={0.5}
        t={{ b1: 44, b2: 47, cloud: 55, bulb: 66 }} />
    </Studio>
  );
};
